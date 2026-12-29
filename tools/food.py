#!/usr/bin/env python3
"""food.py in.osm out.json: restaurants and quick food in central Athens, from OpenStreetMap (ODbL)."""
import json, re, sys, osmium
W, S, E, N = 23.655, 37.925, 23.80, 38.02; out, seen = [], set()
def add(t, la, lo):
    if t.get('amenity') not in ('restaurant', 'fast_food') or not t.get('name') or not (W <= lo <= E and S <= la <= N) or any(k.startswith('disused') for k in t): return
    k = (t['name'].lower(), round(la, 4), round(lo, 4))
    if k in seen: return
    seen.add(k); g = lambda *a: next((t[x].strip() for x in a if t.get(x, '').strip()), ''); r = {'n': t['name'][:70], 'la': round(la, 5), 'lo': round(lo, 5)}
    web = g('website', 'contact:website', 'url'); web = web if re.match(r'^https?://[^\s"<>]+$', web) else 'https://' + web if re.match(r'^[\w.-]+\.\w{2,}(/[^\s"<>]*)?$', web) else ''; menu = g('website:menu', 'menu:url'); st = ' '.join(x for x in (g('addr:street'), g('addr:housenumber')) if x)
    for key, v in (('e', g('name:en', 'int_name') if g('name:en', 'int_name') != t['name'] else ''), ('c', ';'.join(x.strip() for x in re.split('[;,]', g('cuisine')) if x.strip())[:90].lower()), ('h', g('opening_hours')[:160]), ('p', g('phone', 'contact:phone', 'contact:mobile').split(';')[0][:24]), ('w', web[:200]), ('m', menu[:200] if menu.startswith('http') else ''), ('a', st[:60]), ('q', 1 if t['amenity'] == 'fast_food' else 0),
        ('t', ''.join(c for c, ok in (('o', g('outdoor_seating') not in ('', 'no')), ('c', g('highchair') not in ('', 'no') or g('kids_area') not in ('', 'no')), ('v', g('diet:vegetarian') in ('yes', 'only') or g('diet:vegan') in ('yes', 'only')), ('w', g('wheelchair') == 'yes'), ('t', g('takeaway') in ('yes', 'only')), ('k', g('payment:cards', 'payment:credit_cards') == 'yes')) if ok))):
        if v: r[key] = v
    out.append(r)
fab = osmium.geom.WKBFactory(); import shapely
for o in osmium.FileProcessor(sys.argv[1]).with_locations().with_areas():
    if not o.tags or o.tags.get('amenity') not in ('restaurant', 'fast_food'): continue
    if o.is_node() and o.location.valid(): add(dict(o.tags), o.location.lat, o.location.lon)
    elif o.is_area():
        try: p = shapely.from_wkb(bytes.fromhex(fab.create_multipolygon(o))).representative_point(); add(dict(o.tags), p.y, p.x)
        except Exception: pass
out.sort(key=lambda r: (r['la'], r['lo'])); json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':')); print('food', len(out), {k: sum(k in r for r in out) for k in 'echpwmat'})
