#!/usr/bin/env python3
"""Download the recordings in assets/music-sources.json from Wikimedia Commons. Only public domain, CC0 and CC BY are accepted.
fetch_music.py outdir -> outdir/<id>.m4a (at most 150 s, even loudness) + music.json (title, author, licence, source)"""
import json, re, subprocess, sys, time, urllib.parse, urllib.request, html, pathlib
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); src = json.load(open('assets/music-sources.json')); res = {}
def get(u):
    for k in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'AthensLive/2.4 (github.com/IBLACKEMPIRE/AthensLive2027)'}), timeout=120).read()
        except Exception as e: print('retry', e); time.sleep(8 * (k + 1))
    raise SystemExit('download failed: ' + u)
clean = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s or ''))).strip()
for k, t in src.items():
    time.sleep(20)
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': 2, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'titles': 'File:' + t}); i = json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'][0]['imageinfo'][0]; m = i['extmetadata']; lic = clean(m.get('LicenseShortName', {}).get('value'))
    ok = bool(re.match(r'^(public domain|cc0|cc by \d)', lic, re.I)); print(k, '|', lic, '|', clean(m.get('Artist', {}).get('value'))[:90], '|', clean(m.get('Credit', {}).get('value'))[:120], '|', ok)
    if not ok: continue
    raw = out / ('raw_' + k); raw.write_bytes(get(i['url'].split('?')[0])); d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw])); n = min(d, 150)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-t', str(n), '-af', f'loudnorm=I=-18:TP=-2,afade=t=in:d=0.6,afade=t=out:st={n - 4}:d=4', '-vn', '-map_metadata', '-1', '-ar', '44100', '-ac', '2', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', out / f'{k}.m4a']); raw.unlink()
    res[k] = {'title': re.sub(r'\.\w+$', '', t), 'author': clean(m.get('Artist', {}).get('value')), 'license': lic, 'licenseUrl': clean(m.get('LicenseUrl', {}).get('value')), 'source': i['descriptionurl'], 'seconds': round(n)}
json.dump(res, open(out / 'music.json', 'w'), ensure_ascii=False, indent=1)
