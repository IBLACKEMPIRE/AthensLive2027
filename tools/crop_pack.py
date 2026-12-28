#!/usr/bin/env python3
"""Crop a built map pack to central Athens for the single-file prototype: crop_pack.py packdir outdir"""
import sys, os, gzip, json, math, numpy as np
from pmtiles.reader import Reader, MmapSource, all_tiles
from pmtiles.writer import Writer
from pmtiles.tile import zxy_to_tileid
src, out = sys.argv[1:3]; W, S, E, N = 23.704, 37.962, 23.757, 38.006; os.makedirs(out, exist_ok=True)
def xy(lon, lat, z):
    n = 2 ** z; r = math.radians(lat); return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(r)) / math.pi) / 2 * n)
with open(f'{src}/athens.pmtiles', 'rb') as f, open(f'{out}/athens.pmtiles', 'wb') as o:
    r = Reader(MmapSource(f)); h = r.header(); w = Writer(o)
    for (z, x, y), d in all_tiles(r.get_bytes):
        a, b = xy(W, N, z), xy(E, S, z)
        if a[0] <= x <= b[0] and a[1] <= y <= b[1]: w.write_tile(zxy_to_tileid(z, x, y), d)
    w.finalize({k: h[k] for k in ('tile_type', 'tile_compression', 'min_lon_e7', 'min_lat_e7', 'max_lon_e7', 'max_lat_e7', 'center_zoom', 'center_lon_e7', 'center_lat_e7') if k in h}, r.metadata())
raw = gzip.decompress(open(f'{src}/graph.bin.gz', 'rb').read()); _, n, e, s = np.frombuffer(raw, '<i4', 4); p = 16
def take(c):
    global p; a = np.frombuffer(raw, '<i4', c, p); p += c * 4; return a
nodes = take(n * 2).reshape(-1, 2); ed = take(e * 6).reshape(6, -1).T; sh = take(s * 2).reshape(-1, 2); names = json.loads(raw[p:])
ins = (nodes[:, 0] > S * 1e6) & (nodes[:, 0] < N * 1e6) & (nodes[:, 1] > W * 1e6) & (nodes[:, 1] < E * 1e6); nn, nid, E2, S2, nm, ni = [], {}, [], [], [''], {'': 0}
def node(i):
    if i not in nid: nid[i] = len(nn); nn.append(nodes[i])
    return nid[i]
for i in np.nonzero(ins[ed[:, 0]] & ins[ed[:, 1]])[0]:
    a, b, l, m, st, o = ed[i]; q = names[m]
    if q not in ni: ni[q] = len(nm); nm.append(q)
    E2.append((node(a), node(b), l, ni[q], st, len(S2))); S2.extend(sh[o:(ed[i + 1][5] if i + 1 < e else s)])
A = lambda x, k: np.array(x, '<i4').reshape(-1, k)
g = np.array([0x31474c41, len(nn), len(E2), len(S2)], '<i4').tobytes() + A(nn, 2).tobytes() + A(E2, 6).T.tobytes() + A(S2, 2).tobytes() + json.dumps(nm, ensure_ascii=False).encode()
open(f'{out}/graph.bin.gz', 'wb').write(gzip.compress(g, 9)); P = [x for x in json.loads(gzip.decompress(open(f'{src}/pois.json.gz', 'rb').read())) if S < x[3] < N and W < x[4] < E]
open(f'{out}/pois.json.gz', 'wb').write(gzip.compress(json.dumps(P, ensure_ascii=False).encode(), 9))
m = json.load(open(f'{src}/manifest.json')); m['bbox'] = [W, S, E, N]; m['files'] = [{'name': x, 'size': os.path.getsize(f'{out}/{x}'), 'sha256': ''} for x in ('athens.pmtiles', 'graph.bin.gz', 'pois.json.gz')]; json.dump(m, open(f'{out}/manifest.json', 'w')); print(m['files'], len(nn), len(P))
