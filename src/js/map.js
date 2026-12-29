import { heb } from './hebrew.js';
import * as ml from 'maplibre-gl';
import { PMTiles, Protocol } from 'pmtiles';
import { gunzipSync } from 'fflate';
import { Graph } from './geo.js';
import { get, put, del, keys } from './store.js';

const CHUNK = 4 * 1024 * 1024, BASE = new URL('map/', document.baseURI).href;
export let pack = null, graph = null, pois = [];

class BlobSource { constructor(b) { this.b = b; } getKey() { return 'athens'; } async getBytes(o, l) { return { data: await this.b.slice(o, o + l).arrayBuffer() }; } }
export const remoteManifest = async () => { const r = await fetch(BASE + 'manifest.json', { cache: 'no-store' }); if (!r.ok) throw new Error('mapUnavailable'); const m = await r.json(); if (!m.files) throw new Error('mapUnavailable'); return m; };
export async function openPack() { pack = await get('files', 'manifest') || null; return pack; }
export const partial = async () => (await keys('files')).some(k => String(k).startsWith('part/'));

/** Downloads in 4 MB pieces. Pieces already on the phone are kept, so an interrupted download resumes. */
export async function download(on) {
  const m = await remoteManifest(), total = m.files.reduce((s, f) => s + f.size, 0);
  const est = await navigator.storage?.estimate?.().catch(() => null);
  if (est?.quota && est.quota - est.usage < total * 2.2) throw Object.assign(new Error('noSpace'), { size: total * 2.2 });
  await navigator.storage?.persist?.().catch(() => {});
  const have = new Set(await keys('files'));
  for (const k of have) if (String(k).startsWith('part/') && !m.files.some(f => k.startsWith(`part/${f.sha256}/`))) await del('files', k);
  let done = 0; const out = [];
  for (const f of m.files) {
    const n = Math.ceil(f.size / CHUNK), parts = [];
    for (let i = 0; i < n; i++) {
      const k = `part/${f.sha256}/${i}`, a = i * CHUNK, z = Math.min(f.size, a + CHUNK) - 1; let buf = have.has(k) ? await get('files', k) : null;
      if (!buf) {
        const r = await fetch(`${BASE}${f.name}?v=${m.version}`, { headers: { Range: `bytes=${a}-${z}` } }).catch(() => { throw new Error('downloadFailed'); });
        if (!r.ok) throw new Error('downloadFailed');
        buf = await r.arrayBuffer().catch(() => { throw new Error('downloadFailed'); });
        if (r.status === 200 && buf.byteLength === f.size) buf = buf.slice(a, z + 1);
        if (buf.byteLength !== z - a + 1) throw new Error('downloadFailed');
        await put('files', k, buf);
      }
      parts.push(buf); done += buf.byteLength; on(Math.floor(done / total * 100));
    }
    const blob = new Blob(parts), h = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
    if ([...h].map(x => x.toString(16).padStart(2, '0')).join('') !== f.sha256) { for (let i = 0; i < n; i++) await del('files', `part/${f.sha256}/${i}`); throw new Error('checksumFailed'); }
    out.push([f.name, blob]);
  }
  for (const [n, b] of out) await put('files', n, b);
  await put('files', 'manifest', m); for (const k of await keys('files')) if (String(k).startsWith('part/')) await del('files', k);
  graph = null; pois = []; pack = m; if (map) { map.remove(); map = null; } return m;
}
export async function removePack() { for (const k of await keys('files')) if (!/^(ph|mu)\//.test(String(k))) await del('files', k); pack = graph = null; pois = []; map?.remove(); map = null; }
const unzip = async n => gunzipSync(new Uint8Array(await (await get('files', n)).arrayBuffer()));
export async function loadGraph() { if (!graph && pack) { const u = await unzip('graph.bin.gz'); graph = new Graph(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); } return graph; }
export async function loadPois() { if (!pois.length && pack) pois = JSON.parse(new TextDecoder().decode(await unzip('pois.json.gz'))); return pois; }

const Z = (...s) => ['interpolate', ['exponential', 1.6], ['zoom'], ...s];
const DAY = { bg: '#F3F1EC', green: '#CFE6C8', water: '#A9D6EC', path: '#A58F78', steps: '#D9793F', service: '#FFFFFF', street: '#FFFFFF', ped: '#F3DEDF', r3: '#FFF2C9', r2: '#FFD98C', r1: '#F6B95B', rail: '#8296A8', b0: '#E4DDD3', b1: '#D8CFC3', b2: '#C5BAAC', bo: .9, route: '#0077B6', me: '#0077B6', road: '#4A5560', place: '#1B2A36', halo: '#FFFFFF', light: '#ffffff' };
const NIGHT = { bg: '#101d2d', green: '#16362f', water: '#0a3350', path: '#6d86a0', steps: '#e08a5b', service: '#2a3e55', street: '#3a526d', ped: '#54627f', r3: '#4f6c8c', r2: '#8f8055', r1: '#b9985a', rail: '#7fa3c7', b0: '#22384f', b1: '#2d4763', b2: '#46658a', bo: .82, route: '#00C8F5', me: '#00C8F5', road: '#c9d6e4', place: '#F3F5F8', halo: '#0b1624', light: '#ffe6bd' };
const pairs = names => { const seen = new Set(), o = []; for (const n of names) if (n && !seen.has(n)) { seen.add(n); o.push(n, heb(n)); } return o; };
const label = o => ['match', ['get', 'en'], ...o, ['case', ['!=', ['get', 'en'], ''], ['get', 'en'], ['get', 'name']]];
const hebrewNames = async () => pairs((await loadPois()).filter(p => p[2] === 'street' || p[2] === 'area').map(p => p[1]));
function style(lang, day, he) {
  const C = day ? DAY : NIGHT;
  const nm = lang === 'el' ? ['get', 'name'] : he?.length ? label(he) : ['case', ['!=', ['get', 'en'], ''], ['get', 'en'], ['get', 'name']], src = 'a', B = ['literal', ['Rubik', 'Inter', 'sans-serif']];
  const road = (id, c, color, w, min, extra = {}) => ({ id, type: 'line', source: src, 'source-layer': 'roads', minzoom: min, filter: ['in', ['get', 'c'], ['literal', c]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w, 'line-opacity': ['case', ['==', ['get', 'tn'], 1], .4, 1], ...extra } });
  return { version: 8, sources: { [src]: { type: 'vector', url: 'pmtiles://athens', attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' } },
    light: { color: C.light, intensity: .35, position: [1.3, 210, 40] },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': C.bg } },
      { id: 'green', type: 'fill', source: src, 'source-layer': 'green', paint: { 'fill-color': C.green } },
      { id: 'water', type: 'fill', source: src, 'source-layer': 'water', paint: { 'fill-color': C.water } },
      road('path', [8], C.path, Z(14, .6, 18, 3), 14, { 'line-dasharray': [2, 1.6] }),
      road('steps', [9], C.steps, Z(14, 1, 18, 5), 14, { 'line-dasharray': [.6, .5] }),
      road('service', [6], C.service, Z(14, .6, 18, 7), 14), road('street', [5], C.street, Z(12, .4, 15, 2.6, 18, 15), 12), road('ped', [7], C.ped, Z(13, .8, 18, 12), 13),
      road('r3', [3, 4], C.r3, Z(10, .5, 14, 3, 18, 20), 9), road('r2', [2], C.r2, Z(8, .6, 14, 4, 18, 24), 8), road('r1', [1], C.r1, Z(8, .8, 14, 5, 18, 26), 6),
      { id: 'rail', type: 'line', source: src, 'source-layer': 'rail', paint: { 'line-color': C.rail, 'line-width': Z(10, .5, 16, 2), 'line-dasharray': [4, 2], 'line-opacity': .7 } },
      { id: 'bld', type: 'fill-extrusion', source: src, 'source-layer': 'buildings', minzoom: 14, paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'h'], 0, C.b0, 15, C.b1, 40, C.b2], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': C.bo } },
      { id: 'tour0', type: 'line', source: 'tour', filter: ['!', ['get', 'ride']], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.halo, 'line-width': Z(12, 6.5, 18, 14), 'line-opacity': .9 } },
      { id: 'tour1', type: 'line', source: 'tour', filter: ['!', ['get', 'ride']], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': Z(12, 4, 18, 9) } },
      { id: 'tour2', type: 'line', source: 'tour', filter: ['get', 'ride'], layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 3.5, 'line-dasharray': [2, 1.6] } },
      { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.route, 'line-width': Z(12, 4, 18, 10) } },
      { id: 'acc', type: 'fill', source: 'acc', paint: { 'fill-color': C.me, 'fill-opacity': .14, 'fill-outline-color': C.me } },
      { id: 'rl', type: 'symbol', source: src, 'source-layer': 'roads', minzoom: 14, filter: ['all', ['!=', ['get', 'name'], ''], ['<', ['get', 'c'], 9]], layout: { 'symbol-placement': 'line', 'text-field': nm, 'text-font': B, 'text-size': Z(14, 11, 18, 15) }, paint: { 'text-color': C.road, 'text-halo-color': C.halo, 'text-halo-width': 1.6 } },
      { id: 'pl', type: 'symbol', source: src, 'source-layer': 'places', filter: ['<=', ['get', 'rank'], ['+', ['zoom'], 1]], layout: { 'text-field': nm, 'text-font': B, 'text-size': 13, 'text-max-width': 7 }, paint: { 'text-color': C.place, 'text-halo-color': C.halo, 'text-halo-width': 1.8 } },
    ] };
}
const empty = { type: 'FeatureCollection', features: [] };
export let map = null; let marks = [], meM = null;
async function sources(lang, day) {
  const proto = new Protocol(); proto.add(new PMTiles(new BlobSource(await get('files', 'athens.pmtiles'))));
  try { ml.removeProtocol('pmtiles'); } catch { } ml.addProtocol('pmtiles', proto.tile); ml.setWorkerUrl(new URL('maplibre-gl-worker.mjs', document.baseURI).href);
  const st = style(lang, day, lang === 'he' ? await hebrewNames() : null); for (const s of ['route', 'acc', 'tour']) st.sources[s] = { type: 'geojson', data: empty };
  return st;
}
export async function show(el, lang, day, { onTap, onHold, onMove }) {
  if (map) { map.resize(); return map; }
  const st = await sources(lang, day);
  const [w, s, e, n] = pack.bbox;
  map = new ml.Map({ container: el, style: st, center: [23.7300, 37.9745], zoom: 14.6, maxZoom: 19, minZoom: 9.5, maxPitch: 65, maxBounds: [[w - .1, s - .1], [e + .1, n + .1]], attributionControl: { compact: false }, fadeDuration: 0 });
  let t, hold = false;
  const start = ev => { hold = false; clearTimeout(t); if ((ev.originalEvent.touches?.length || 1) === 1) t = setTimeout(() => { hold = true; onHold({ lat: ev.lngLat.lat, lon: ev.lngLat.lng }); }, 600); }, stop = () => clearTimeout(t);
  map.on('touchstart', start); map.on('mousedown', start); for (const x of ['touchend', 'touchmove', 'mouseup', 'mousemove', 'dragstart', 'zoomstart']) map.on(x, stop);
  map.on('click', ev => { if (!hold) onTap({ lat: ev.lngLat.lat, lon: ev.lngLat.lng }); });
  map.on('dragstart', () => onMove());
  await new Promise(ok => { map.once('load', ok); setTimeout(ok, 6000); });
  // Side streets missing from the search list get their Hebrew names once the walking network is in memory.
  if (lang === 'he') { const m = map; loadGraph().then(g => { if (g && map === m) m.setLayoutProperty('rl', 'text-field', label(pairs(g.names.map(n => n.split('|')[0])))); }).catch(() => {}); }
  return map;
}
export function markers(list, click) {
  marks.forEach(m => m.remove()); marks = []; if (!map) return;
  for (const x of list) {
    const d = document.createElement('button'); d.className = 'pin ' + (x.cls || ''); d.style.setProperty('--c', x.color || '#D9B66F'); d.setAttribute('aria-label', x.label); d.innerHTML = x.html;
    d.addEventListener('click', e => { e.stopPropagation(); click(x); }); marks.push(new ml.Marker({ element: d, anchor: 'bottom' }).setLngLat([x.lon, x.lat]).addTo(map));
  }
}
// ---- a whole day: one coloured line per hop, dashed where the family rides
const tourData = legs => ({ type: 'FeatureCollection', features: legs.map(l => ({ type: 'Feature', properties: { color: l.color, ride: l.ride || !!l.metro || !l.exact }, geometry: { type: 'LineString', coordinates: l.pts.map(p => [p.lon, p.lat]) } })) });
const around = legs => { const c = legs.flatMap(l => l.pts).map(p => [p.lon, p.lat]); return c.reduce((b, p) => b.extend(p), new ml.LngLatBounds(c[0], c[0])); };
export function drawTour(legs, fit) {
  if (!map) return; map.getSource('tour')?.setData(legs?.length ? tourData(legs) : empty);
  if (legs?.length && fit) map.fitBounds(around(legs), { padding: { top: 130, bottom: Math.round(innerHeight * .34) + 60, left: 60, right: 65 }, maxZoom: 16, duration: 0 });
}
let mini = null, miniKey = '';
export function dropMini() { mini?.remove(); mini = null; miniKey = ''; }
/** Still picture-like map inside the day page. It is kept while the page around it is redrawn. */
export async function dayMap(host, key, lang, day, legs, pins) {
  if (mini && miniKey === key) { host.replaceChildren(mini.getContainer()); mini.resize(); return; }
  dropMini(); miniKey = key; const st = await sources(lang, day); if (miniKey !== key || !host.isConnected) return; st.sources.tour.data = tourData(legs);
  const el = document.createElement('div'); el.className = 'dmc'; host.replaceChildren(el); const b = around(legs);
  mini = new ml.Map({ container: el, style: st, bounds: b, fitBoundsOptions: { padding: { top: 52, bottom: 26, left: 34, right: 34 }, maxZoom: 15.6 }, interactive: false, attributionControl: { compact: false }, fadeDuration: 0 });
  for (const x of pins) { const d = document.createElement('div'); d.className = 'pin ' + (x.cls || ''); d.style.setProperty('--c', x.color); d.innerHTML = x.html; new ml.Marker({ element: d, anchor: 'bottom' }).setLngLat([x.lon, x.lat]).addTo(mini); }
}
export function me(p, heading) {
  if (!map) return; if (!p) { meM?.remove(); meM = null; map.getSource('acc')?.setData(empty); return; }
  if (!meM || !meM.getElement().isConnected) { const d = document.createElement('div'); d.className = 'me'; d.innerHTML = '<i></i><b></b>'; meM = new ml.Marker({ element: d, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat([p.lon, p.lat]).addTo(map); }
  meM.setLngLat([p.lon, p.lat]); meM.getElement().classList.toggle('dir', heading != null); if (heading != null) meM.setRotation(heading);
  const k = Math.cos(p.lat * Math.PI / 180), r = p.acc / 111195, c = []; for (let i = 0; i <= 40; i++) { const a = i / 20 * Math.PI; c.push([p.lon + r * Math.cos(a) / k, p.lat + r * Math.sin(a)]); }
  map.getSource('acc')?.setData({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [c] } });
}
export function drawRoute(r, fit = true) {
  if (!map) return; const c = r?.pts.map(p => [p.lon, p.lat]);
  map.getSource('route')?.setData(c ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } } : empty);
  if (c && fit) { const b = c.reduce((b, p) => b.extend(p), new ml.LngLatBounds(c[0], c[0])); map.fitBounds(b, { padding: { top: 90, bottom: 260, left: 50, right: 70 }, maxZoom: 17, duration: reduce() ? 0 : 500 }); }
}
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fly = (p, zoom, more = {}) => map?.easeTo({ center: [p.lon, p.lat], ...(zoom ? { zoom: Math.max(zoom, map.getZoom()) } : {}), duration: reduce() ? 0 : 500, ...more });
export const inside = p => { const [w, s, e, n] = pack?.bbox || [23.6, 37.8, 24.03, 38.09]; return p.lon >= w && p.lon <= e && p.lat >= s && p.lat <= n; };
export function relang(l) { dropMini(); if (map) { map.remove(); map = null; } }
