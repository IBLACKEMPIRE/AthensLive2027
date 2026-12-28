import { defaults, update } from './seed.js';
let dbp;
const open = () => dbp ??= new Promise((ok, no) => {
  const r = indexedDB.open('athens-live', 1);
  r.onupgradeneeded = () => { for (const s of ['kv', 'docs', 'files']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
  r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); };
});
async function tx(store, mode, fn) {
  const db = await open();
  return new Promise((ok, no) => {
    const x = db.transaction(store, mode), q = fn(x.objectStore(store));
    x.oncomplete = () => ok(q?.result); x.onerror = x.onabort = () => no(x.error || new Error('storage'));
  });
}
export const get = (s, k) => tx(s, 'readonly', o => o.get(k));
export const put = (s, k, v) => tx(s, 'readwrite', o => o.put(v, k));
export const del = (s, k) => tx(s, 'readwrite', o => o.delete(k));
export const keys = s => tx(s, 'readonly', o => o.getAllKeys());
export const all = s => tx(s, 'readonly', o => o.getAll());
export const clear = s => tx(s, 'readwrite', o => o.clear());

export let S = defaults();
/** Bring any saved or imported trip up to the current shape. Throws if it isn't one. */
export function migrate(x) {
  if (!x || x.app !== 'athens-live' || !(x.v >= 1) || x.v > 1) throw new Error('badFile');
  const d = defaults(), o = { ...d };
  for (const k in d) if (x[k] !== undefined && x[k] !== null && Array.isArray(d[k]) === Array.isArray(x[k])) o[k] = x[k];
  o.hotel = { ...d.hotel, ...x.hotel };
  const okDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '');
  o.plan = o.plan.filter(a => a && a.id && okDate(a.date)); o.members = o.members.filter(m => m && m.id); o.photos = o.photos.filter(p => p && p.id && okDate(String(p.at || '').slice(0, 10)) && p.k); o.shared = o.shared.filter(p => p && p.id && p.k);
  const ids = new Set(o.members.map(m => m.id));
  o.expenses = o.expenses.filter(e => e && e.amount > 0).map(e => ({ ...e, who: (e.who || []).filter(i => ids.has(i)), by: ids.has(e.by) ? e.by : o.members[0]?.id }));
  o.locs = Object.fromEntries(Object.entries(o.locs || {}).filter(([k, l]) => ids.has(k) && isFinite(l?.lat) && isFinite(l?.lon)));
  return update(o, x.rev || 0);
}
export async function load() { const s = await get('kv', 'state'); if (s) { S = migrate(s); if (s.rev !== S.rev) await put('kv', 'state', structuredClone(S)); } return S; }
let q = Promise.resolve();
export const save = () => (q = q.catch(() => {}).then(() => put('kv', 'state', structuredClone(S))));
export async function replace(x) { S = migrate(x); await save(); }

// ---- trip file, optionally encrypted (PBKDF2 + AES-256-GCM)
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const ITER = 600000;
async function key(pw, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function exportTrip(pw, withDocs) {
  const body = { ...structuredClone(S), me: '', docs: [] };
  if (withDocs) for (const d of await all('docs')) body.docs.push({ ...d, blob: undefined, data: b64(new Uint8Array(await d.blob.arrayBuffer())) });
  const txt = JSON.stringify(body);
  if (!pw) return txt;
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pw, salt), new TextEncoder().encode(txt));
  return JSON.stringify({ app: 'athens-live', enc: 1, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(c)) });
}
export async function readTrip(text, askPw) {
  let x; try { x = JSON.parse(text); } catch { throw new Error('badFile'); }
  if (x?.app !== 'athens-live') throw new Error('badFile');
  if (x.enc) {
    const pw = await askPw(); if (pw == null) return null;
    try { x = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(x.iv) }, await key(pw, un64(x.salt)), un64(x.data)))); } catch { throw new Error('wrongPassword'); }
  }
  migrate(x); return x;
}
export async function applyTrip(x, onlyDocs) {
  const lang = S.lang, seen = S.installSeen;
  for (const d of x.docs || []) if (d.id && d.data) await put('docs', d.id, { id: d.id, name: String(d.name), type: String(d.type), ts: d.ts, size: d.size, ...(d.cat ? { cat: String(d.cat) } : {}), blob: new Blob([un64(d.data)], { type: d.type }) });
  if (onlyDocs) return;
  await replace({ ...x, lang: lang || x.lang, installSeen: seen });
}
