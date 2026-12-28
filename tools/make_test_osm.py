#!/usr/bin/env python3
"""Writes a small SYNTHETIC street grid for automated tests. It is not a map of Athens."""
import sys
o = ['<osm version="0.6">']; n = 0; ways = []; wid = 0
def node(lat, lon, tags={}):
    global n; n += 1
    o.append(f'<node id="{n}" version="1" lat="{lat:.6f}" lon="{lon:.6f}">' + ''.join(f'<tag k="{k}" v="{v}"/>' for k, v in tags.items()) + '</node>'); return n
def way(refs, tags):
    global wid; wid += 1
    ways.append(f'<way id="{wid}" version="1">' + ''.join(f'<nd ref="{r}"/>' for r in refs) + ''.join(f'<tag k="{k}" v="{v}"/>' for k, v in tags.items()) + '</way>')
G = [[node(37.966 + i * .001, 23.722 + j * .0013) for j in range(14)] for i in range(14)]
for i in range(14):
    way(G[i], {'highway': 'residential' if i % 4 else 'primary', 'name': f'Test Row {i}'})
    way([G[k][i] for k in range(14)], {'highway': 'steps' if i == 5 else 'residential', 'name': f'Οδός Τεστ {i}', 'name:en': f'Test Column {i}'})
for i in range(13):
    for j in range(13):
        a, b = 37.9662 + i * .001, 23.7223 + j * .0013
        r = [node(a, b), node(a, b + .0007), node(a + .0006, b + .0007), node(a + .0006, b)]
        way(r + [r[0]], {'building': 'yes', 'building:levels': str(2 + (i * j) % 6)} if (i, j) != (6, 6) else {'leisure': 'park', 'name': 'Test Park'})
for k, t in enumerate([{'amenity': 'pharmacy', 'name': 'Φαρμακείο Τεστ', 'name:en': 'Test Pharmacy'}, {'amenity': 'cafe', 'name': 'Test Café'}, {'amenity': 'restaurant', 'name': 'Test Taverna'}, {'railway': 'station', 'name': 'Test Station'}]):
    node(37.9705 + k * .001, 23.7285 + k * .001, t)
way([node(37.9705, 23.7270), node(37.9707, 23.7272)], {'highway': 'footway', 'name': 'Isolated courtyard'})
c = [node(37.95, 23.55), node(37.94, 23.65), node(37.90, 23.72), node(37.85, 23.80), node(37.75, 23.85)]
way(c, {'natural': 'coastline'})   # land on the left
open(sys.argv[1], 'w').write('\n'.join(o + ways + ['</osm>']))
