#!/usr/bin/env python3
"""Build the Athens Live offline map pack from an OpenStreetMap extract.

  python tools/build_map.py input.osm.pbf outdir

Writes athens.pmtiles (map), graph.bin.gz (walking network), pois.json.gz (search)
and manifest.json. Data (c) OpenStreetMap contributors, ODbL 1.0.
"""
import sys, os, json, unicodedata, gzip, hashlib, math, subprocess, tempfile, datetime
import numpy as np, osmium, shapely
from shapely.geometry import LineString, box, mapping, Point
from shapely.ops import polygonize, unary_union, linemerge

W, S, E, N = BBOX = (23.60, 37.80, 24.03, 38.09)
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
tmp = tempfile.mkdtemp()
frame = box(*BBOX)

NOWALK = {'motorway', 'motorway_link', 'trunk', 'trunk_link', 'construction', 'proposed', 'raceway', 'bus_guideway', 'abandoned', 'razed', 'platform', 'corridor', 'elevator', 'services', 'rest_area'}
CLASS = {'motorway': 1, 'motorway_link': 1, 'trunk': 1, 'trunk_link': 1, 'primary': 2, 'primary_link': 2, 'secondary': 3, 'secondary_link': 3,
         'tertiary': 4, 'tertiary_link': 4, 'residential': 5, 'unclassified': 5, 'living_street': 5, 'service': 6, 'pedestrian': 7,
         'footway': 8, 'path': 8, 'track': 8, 'cycleway': 8, 'steps': 9}
GREEN = {('leisure', 'park'), ('leisure', 'garden'), ('leisure', 'pitch'), ('landuse', 'forest'), ('landuse', 'grass'), ('landuse', 'recreation_ground'),
         ('natural', 'wood'), ('natural', 'scrub'), ('leisure', 'nature_reserve'), ('landuse', 'cemetery'), ('landuse', 'orchard'), ('landuse', 'vineyard')}

# Greek to Latin, close to ELOT 743 as used on Greek road signs.
PAIRS = {'ου': 'ou', 'αυ': 'av', 'ευ': 'ev', 'ηυ': 'iv', 'μπ': 'mp', 'ντ': 'nt', 'γγ': 'ng', 'γχ': 'nch', 'γξ': 'nx'}
ONE = dict(zip('αβγδεζηθικλμνξοπρσςτυφχψω', 'a v g d e z i th i k l m n x o p r s s t y f ch ps o'.split()))
def latin(name):
    if not any('\u0370' <= c <= '\u03ff' for c in name): return ''
    out, i = '', 0
    dia = lambda c: '\u0308' in unicodedata.normalize('NFD', c)
    base = lambda c: unicodedata.normalize('NFD', c)[0].lower()
    while i < len(name):
        c = name[i]; two = base(c) + base(name[i + 1]) if i + 1 < len(name) else ''
        start = i == 0 or not name[i - 1].isalpha()
        if two in PAIRS and not dia(name[i + 1]):
            r = PAIRS[two]; nxt = base(name[i + 2]) if i + 2 < len(name) else ''
            if r[-1] == 'v' and (nxt in 'θκξπσςτφχψ' or not nxt.isalpha()): r = r[0] + 'f'
            if two == 'μπ' and start: r = 'b'
            n = 2
        else: r, n = ONE.get(base(c), c), 1
        if c.isupper() and base(c) in ONE: r = r.upper() if n < len(name) - i and name[i + n].isupper() and len(r) > 1 else r[0].upper() + r[1:]
        out += r; i += n
    return out
def english(t): return t.get('name:en') or t.get('int_name') or latin(t.get('name', ''))

def poi_cat(t):
    a, s, to, r, h = (t.get(k) for k in ('amenity', 'shop', 'tourism', 'railway', 'historic'))
    l = t.get('leisure')
    if a in ('restaurant', 'fast_food', 'food_court'): return 'food'
    if a in ('cafe', 'ice_cream') or s in ('bakery', 'pastry', 'confectionery'): return 'cafe'
    if a == 'pharmacy': return 'pharmacy'
    if a in ('hospital', 'clinic', 'doctors') : return 'hospital'
    if a in ('atm', 'bank', 'bureau_de_change'): return 'money'
    if a == 'toilets': return 'toilets'
    if a == 'police': return 'police'
    if a == 'taxi': return 'taxi'
    if r in ('station', 'halt', 'tram_stop') or (r == 'subway_entrance' and t.get('name')) or t.get('station') == 'subway': return 'transit'
    if s in ('supermarket', 'convenience'): return 'market'
    if s: return 'shop'
    if l == 'playground': return 'playground'
    if l == 'park': return 'park'
    if to in ('hotel', 'hostel', 'apartment', 'guest_house'): return 'hotel'
    if to in ('museum', 'attraction', 'viewpoint', 'gallery', 'zoo', 'theme_park') or h or a in ('theatre', 'arts_centre', 'place_of_worship'): return 'sight'
    if t.get('aeroway') in ('aerodrome', 'terminal') or a == 'ferry_terminal': return 'transit'
    if l == 'marina' or t.get('place') in ('square', 'suburb', 'neighbourhood', 'quarter', 'town', 'village', 'city'): return 'area'

def height(t):
    for k, f in (('height', 1), ('building:levels', 3.1)):
        try: return round(float(str(t.get(k, '')).replace('m', '').split(';')[0]) * f, 1), 0
        except ValueError: pass
    return 10, 1            # 1 = height is an estimate

layers = {k: open(f'{tmp}/{k}.geojsonl', 'w') for k in ('water', 'green', 'buildings', 'roads', 'rail', 'places')}
def put(layer, geom, props, minz=0):
    layers[layer].write(json.dumps({'type': 'Feature', 'tippecanoe': {'minzoom': minz}, 'properties': props, 'geometry': mapping(geom)}, ensure_ascii=False) + '\n')

pois, seen, ways, coast, streets = [], set(), [], [], {}
def add_poi(t, lat, lon):
    c = poi_cat(t)
    if not c or not (W <= lon <= E and S <= lat <= N): return
    nm, en = t.get('name'), english(t)
    if not (nm or en):
        if c not in ('toilets', 'playground', 'pharmacy', 'money', 'taxi'): return
        nm = ''
    if nm == en: en = None
    key = (nm or en, c, round(lat, 3), round(lon, 3))
    if (nm or en) and key in seen: return
    seen.add(key)
    pois.append([nm or en, en or '', c, round(lat, 5), round(lon, 5), t.get('opening_hours', '')[:80], (t.get('phone') or t.get('contact:phone') or '')[:24]])

fab = osmium.geom.WKBFactory()
fp = osmium.FileProcessor(src).with_locations().with_areas()
for o in fp:
    t = dict(o.tags) if o.tags else {}
    if not t: continue
    if o.is_node():
        if o.location.valid(): add_poi(t, o.location.lat, o.location.lon)
        if t.get('place') and t.get('name') and W <= o.location.lon <= E and S <= o.location.lat <= N:
            r = {'city': 6, 'town': 9, 'suburb': 11, 'village': 11, 'quarter': 13, 'neighbourhood': 13, 'square': 15}.get(t['place'])
            if r: put('places', Point(o.location.lon, o.location.lat), {'name': t['name'], 'en': english(t), 'rank': r}, r)
    elif o.is_way():
        hw = t.get('highway'); rail = t.get('railway')
        if not (hw or rail in ('subway', 'rail', 'light_rail', 'tram') or t.get('natural') == 'coastline'): continue
        pts = [(n.ref, n.location.lon, n.location.lat) for n in o.nodes if n.location.valid()]
        if len(pts) < 2: continue
        line = LineString([p[1:] for p in pts])
        if t.get('natural') == 'coastline': coast.append(line)
        if not line.intersects(frame): continue
        if hw in CLASS:
            k = CLASS[hw]
            put('roads', line, {'c': k, 'name': t.get('name', ''), 'en': english(t), 'tn': int(t.get('tunnel') == 'yes')}, {1: 6, 2: 8, 3: 9, 4: 11, 5: 12, 6: 14, 7: 13, 8: 14, 9: 14}[k])
            if t.get('name'):           # the same name is reused across suburbs: keep one entry per ~1.5 km
                m = line.interpolate(.5, normalized=True); key = (t['name'], round(m.y / .0135), round(m.x / .017))
                if key not in streets and m.within(frame): streets[key] = [t['name'], english(t), 'street', round(m.y, 5), round(m.x, 5), '', '']
        elif rail and not hw:
            put('rail', line, {'k': rail, 'tn': int(t.get('tunnel') == 'yes')}, 10)
        if hw and hw not in NOWALK and t.get('area') != 'yes':
            foot, acc = t.get('foot'), t.get('access')
            if foot in ('no', 'private') or (acc in ('no', 'private') and foot not in ('yes', 'designated', 'permissive')): continue
            ways.append((pts, english(t) or t.get('name') or '', t.get('name') or '', 1 if hw == 'steps' else 0))
    elif o.is_area():
        green = any((k, t.get(k)) in GREEN for k in ('leisure', 'landuse', 'natural'))
        water = t.get('natural') == 'water' or t.get('waterway') == 'riverbank'
        bld = t.get('building') not in (None, 'no')
        c = poi_cat(t)
        if not (green or water or bld or c): continue
        try: g = shapely.from_wkb(bytes.fromhex(fab.create_multipolygon(o)))
        except Exception: continue
        if not g.intersects(frame): continue
        if bld:
            h, est = height(t); put('buildings', g, {'h': h, 'e': est}, 14)
        elif water: put('water', g, {}, 8)
        elif green: put('green', g, {}, 10)
        if c:
            p = g.representative_point(); add_poi(t, p.y, p.x)

# Sea: OSM coastlines run with land on the left and water on the right.
if coast:
    lines = unary_union([l.intersection(frame.buffer(.002)) for l in coast if l.intersects(frame)])
    merged = linemerge(lines) if lines.geom_type == 'MultiLineString' else lines
    segs = [g for g in getattr(merged, 'geoms', [merged]) if g.geom_type == 'LineString']
    for poly in polygonize(unary_union([frame.exterior] + segs)):
        votes = 0
        for s in segs:
            inter = poly.boundary.intersection(s)
            if inter.length < 1e-6: continue
            cs = list(s.coords)
            for (x1, y1), (x2, y2) in zip(cs[::max(1, len(cs) // 40)], cs[1::max(1, len(cs) // 40)]):
                d = math.hypot(x2 - x1, y2 - y1)
                if d == 0: continue
                q = Point((x1 + x2) / 2 + (y2 - y1) / d * 1e-5, (y1 + y2) / 2 - (x2 - x1) / d * 1e-5)
                l = Point((x1 + x2) / 2 - (y2 - y1) / d * 1e-5, (y1 + y2) / 2 + (x2 - x1) / d * 1e-5)
                votes += poly.contains(q); votes -= poly.contains(l)
        if votes > 0: put('water', poly, {}, 0)
for f in layers.values(): f.close()

# Walking graph: junctions are nodes, the points between them are edge shapes.
use = {}
for pts, *_ in ways:
    for i, p in enumerate(pts): use[p[0]] = use.get(p[0], 0) + (2 if i in (0, len(pts) - 1) else 1)
ids, nodes, edges, shapes, names, nidx = {}, [], [], [], [''], {'': 0}
def nid(p):
    if p[0] not in ids: ids[p[0]] = len(nodes); nodes.append((round(p[2] * 1e6), round(p[1] * 1e6)))
    return ids[p[0]]
def dist(a, b):
    k = math.cos(math.radians((a[2] + b[2]) / 2))
    return math.hypot((a[1] - b[1]) * k, a[2] - b[2]) * 111195
for pts, en, nm, steps in ways:
    label = nm if not en or en == nm else f'{en}|{nm}'
    if label not in nidx: nidx[label] = len(names); names.append(label)
    start, L = 0, 0.0
    for i in range(1, len(pts)):
        L += dist(pts[i - 1], pts[i])
        if use[pts[i][0]] > 1:
            a, b = nid(pts[start]), nid(pts[i])
            edges.append((a, b, max(1, round(L * 10)), nidx[label], steps, len(shapes)))
            shapes += [(round(p[2] * 1e6), round(p[1] * 1e6)) for p in pts[start + 1:i]]
            start, L = i, 0.0
hdr = np.array([0x31474c41, len(nodes), len(edges), len(shapes)], '<i4')
nj = json.dumps(names, ensure_ascii=False).encode()
raw = hdr.tobytes() + np.array(nodes, '<i4').reshape(-1, 2).tobytes() + np.array(edges, '<i4').reshape(-1, 6).T.tobytes() + np.array(shapes, '<i4').reshape(-1, 2).tobytes() + nj
open(f'{out}/graph.bin.gz', 'wb').write(gzip.compress(raw, 9, mtime=0))
open(f'{out}/pois.json.gz', 'wb').write(gzip.compress(json.dumps(pois + list(streets.values()), ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0))

args = ['tippecanoe', '-o', f'{out}/athens.pmtiles', '--force', '-Z8', '-z15', '--no-tile-size-limit', '--no-feature-limit', '--no-tiny-polygon-reduction',
        '--clip-bounding-box', ','.join(map(str, BBOX)), '--no-progress-indicator', '-n', 'Athens Live', '-A', '(c) OpenStreetMap contributors']
for k in layers:
    if os.path.getsize(f'{tmp}/{k}.geojsonl'): args += ['-L', f'{k}:{tmp}/{k}.geojsonl']
subprocess.run(args, check=True)

files = []
for f in ('athens.pmtiles', 'graph.bin.gz', 'pois.json.gz'):
    b = open(f'{out}/{f}', 'rb').read()
    files.append({'name': f, 'size': len(b), 'sha256': hashlib.sha256(b).hexdigest()})
json.dump({'version': hashlib.sha256(''.join(f['sha256'] for f in files).encode()).hexdigest()[:12], 'built': datetime.date.today().isoformat(), 'bbox': BBOX,
           'license': 'ODbL 1.0, (c) OpenStreetMap contributors', 'files': files,
           'stats': {'nodes': len(nodes), 'edges': len(edges), 'pois': len(pois), 'streets': len(streets)}}, open(f'{out}/manifest.json', 'w'), indent=1)
print(open(f'{out}/manifest.json').read())
