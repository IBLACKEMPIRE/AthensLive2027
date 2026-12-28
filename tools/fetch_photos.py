#!/usr/bin/env python3
"""Download openly licensed photos listed in assets/photo-sources.json from Wikimedia Commons.
fetch_photos.py outdir  ->  outdir/<id>.webp + manifest.json (source, author, licence, sha256)"""
import sys, json, re, html, io, hashlib, time, urllib.request, urllib.parse
from PIL import Image, ImageOps
out = sys.argv[1]; src = json.load(open('assets/photo-sources.json')); UA = {'User-Agent': 'AthensLive/1.0 (https://github.com/IBLACKEMPIRE/AthensLive2027)'}
def get(u):
    for i in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e: err = e; time.sleep(5 * (i + 1))
    raise err
OK = re.compile(r'^(CC0|CC BY(-SA)? \d|Public domain|Attribution)', re.I); text = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip(); man = {}
for k, t in src.items():
    try:
        q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': 2, 'titles': 'File:' + t, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 1280})
        i = json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'][0]['imageinfo'][0]; m = i['extmetadata']; lic = m['LicenseShortName']['value']
        assert OK.match(lic), lic
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(i['thumburl'])))).convert('RGB'); im.thumbnail((1280, 1280)); b = io.BytesIO(); im.save(b, 'WEBP', quality=74, method=6)
        open(f'{out}/{k}.webp', 'wb').write(b.getvalue()); man[k] = {'title': t, 'author': text(m.get('Artist', {}).get('value', 'Unknown'))[:90], 'license': lic, 'licenseUrl': m.get('LicenseUrl', {}).get('value', ''), 'source': i['descriptionurl'], 'w': im.width, 'h': im.height, 'sha256': hashlib.sha256(b.getvalue()).hexdigest(), 'changes': 'resized, converted to WebP'}
        print('ok', k, im.size, lic, len(b.getvalue()) // 1024, 'KB')
    except Exception as e: print('FAIL', k, repr(e)[:200])
    time.sleep(.4)
json.dump(man, open(f'{out}/manifest.json', 'w'), ensure_ascii=False, indent=1)
