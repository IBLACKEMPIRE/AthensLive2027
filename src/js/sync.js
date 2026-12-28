// Family group: chat, locations and trip changes between phones. Everything is encrypted on the phone (AES-256-GCM).
// Public Nostr relays (NIP-01, app data kind 30078 of NIP-78) keep and pass on the encrypted text. They never get the key.
// Every message goes to all relays, so the group keeps working when one of them is down.
import { schnorr } from '@noble/curves/secp256k1.js';
import * as db from './store.js'; import { S, migrate } from './store.js';
const RELAYS = ['wss://relay.damus.io', 'wss://relay.primal.net', 'wss://relay.ditto.pub', 'wss://nos.lol'], KIND = 30078, KEEP = 14 * 86400, enc = new TextEncoder(), dec = new TextDecoder(), PART = 12000, MAX = 40;
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const hex = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const rnd = n => b64(crypto.getRandomValues(new Uint8Array(n))).replace(/[-_]/g, 'x');
const squeeze = async (u, S_) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S_('gzip'))).arrayBuffer());
export const newKey = () => b64(crypto.getRandomValues(new Uint8Array(32)));
export const isKey = k => /^[\w-]{43}$/.test(k || '');
export async function open(key) {
  const raw = enc.encode(key), h = async p => new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array([...enc.encode(p), ...raw])));
  const sk = await h('sign:'), pk = hex(schnorr.getPublicKey(sk)), k = await crypto.subtle.importKey('raw', await h('key:'), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { pk,
    /** A signed relay event. tag names the slot: a newer event with the same tag replaces the older one. */
    async event(content, tag, at = Math.floor(Date.now() / 1000)) { const e = { pubkey: pk, created_at: at, kind: KIND, tags: [['d', tag], ['expiration', String(at + KEEP)]], content }, id = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])))); return { id: hex(id), ...e, sig: hex(schnorr.sign(id, sk)) }; },
    async seal(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), z = await squeeze(enc.encode(JSON.stringify(o)), CompressionStream), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, z)), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); const s = b64(u), n = Math.ceil(s.length / PART); if (n > MAX) throw new Error('tooBig'); return Array.from({ length: n }, (_, i) => `${o.id}.${i}.${n}.${s.slice(i * PART, (i + 1) * PART)}`); },
    async unseal(s) { const u = un64(s), z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12)); return JSON.parse(dec.decode(await squeeze(new Uint8Array(z), DecompressionStream))); } };
}

// ---- the shared part of the trip, one entry per item; the newest change to an item wins
const LISTS = ['plan', 'check', 'meeting', 'expenses', 'members', 'contacts', 'flights', 'photos', 'shared'], ONE = ['hotel', 'rate', 'target', 'booked'], OK = new RegExp(`^(?:(${LISTS.join('|')})/[\\w-]{1,40}|o/(${ONE.join('|')}))$`);
export const flat = s => { const o = {}; for (const l of LISTS) for (const x of s[l]) o[`${l}/${x.id}`] = JSON.stringify(x); for (const k of ONE) o['o/' + k] = JSON.stringify(s[k] ?? null); return o; };
/** Entries that changed since the last look. Updates base and times. */
export function changes(s, f, now) {
  const cur = flat(s), out = []; const add = (k, j) => { f.base[k] = j; f.t[k] = now; out.push([k, now, j == null ? null : JSON.parse(j)]); };
  for (const k in cur) if (f.base[k] !== cur[k]) add(k, cur[k]); for (const k in f.base) if (f.base[k] != null && !(k in cur)) add(k, null); return out;
}
const num = x => { if (x && 'lat' in x) { x.lat = x.lat == null ? null : +x.lat; x.lon = x.lon == null ? null : +x.lon; } return x; };
const at = x => /^20\d\d-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d$/.test(x), hs = a => Array.isArray(a) && a.length > 0 && a.length < 200 && a.every(x => /^[0-9a-f]{64}$/.test(x));
/** Album entries and shared documents from other phones must have the right shape. */
export const okItem = (l, v) => l === 'photos' ? at(v.at) && isKey(v.k) && hs(v.tp) && hs(v.fp) && /^(image|video)\/[\w.+-]{1,40}$/.test(v.ty) && !(v.c && typeof v.c !== 'string') : l === 'shared' ? isKey(v.k) && hs(v.fp) && typeof v.name === 'string' && /^[\w.+-]{1,40}\/[\w.+-]{1,80}$/.test(v.type) : true;
export function merge(s, f, ops) {
  let n = 0;
  for (const [k, t, v] of ops) {
    if (!OK.test(k) || !(t > (f.t[k] || 0)) || t > Date.now() + 864e5) continue; const [l, id] = k.split('/');
    if (l === 'o') { if (v != null && typeof v !== (id === 'target' ? 'number' : 'object')) continue; if (v == null && id !== 'target') continue; s[id] = num(v); }
    else if (v == null) s[l] = s[l].filter(x => x.id !== id); else { if (typeof v !== 'object' || v.id !== id || (l === 'expenses' && !(v.amount > 0 && Array.isArray(v.who))) || !okItem(l, v)) continue; num(v); const i = s[l].findIndex(x => x.id === id); i < 0 ? s[l].push(v) : s[l][i] = v; }
    f.t[k] = t; f.base[k] = v == null ? null : JSON.stringify(v); n++;
  }
  return n;
}

// ---- the live group on this phone
export let F = null; let box = null, socks = [], on = {}, parts = new Map(), flushing = false, timer = null, answers = new Set(), hidAt = 0; export let state = 'off';
const keep = () => db.put('kv', 'fam', structuredClone(F)), set = x => { if (state !== x) { state = x; on.state?.(); } }, now = () => (F.clock = Math.max(Date.now(), (F.clock || 0) + 1));
const fresh = key => ({ v: 2, key, dev: rnd(6), base: flat(S), t: {}, msgs: [], out: [], ids: [], last: 0, seen: 0, live: false, joining: false, hi: 0, clock: 0 });
export async function boot(h) { on = h; F = (await db.get('kv', 'fam')) || null; if (F && F.v !== 2) { F.v = 2; F.last = 0; F.ids = []; await keep(); } if (F) await connect(); addEventListener('online', () => F && connect()); addEventListener('offline', () => F && set('wait')); document.addEventListener('visibilitychange', () => { if (document.hidden) hidAt = Date.now(); else if (F && (Date.now() - hidAt > 15000 || !up())) connect(); }); }
/** Start a group from the trip on this phone. */
export async function create() { F = fresh(newKey()); await keep(); await connect(); await snap(true); }
/** full: take the whole trip from the group. origin: the trip file both phones started from, so that later edits on this phone are sent too. */
export async function join(key, { full = false, origin } = {}) {
  if (!isKey(key)) throw new Error('badKey'); if (F?.key === key) { if (origin) await connect(); return; }
  F = fresh(key); if (origin) F.base = flat(migrate(origin)); F.joining = full; await keep(); await connect(); if (origin) await changed(true);
}
export async function leave() { F = null; box = null; drop(); clearTimeout(timer); await db.del('kv', 'fam'); set('off'); }
let line = Promise.resolve(); const queue = m => { const f = F; line = line.then(() => F === f && got(m)).catch(x => console.warn('group', x.message)); return line; };
const up = () => socks.some(s => s.ok), drop = () => { const l = socks; socks = []; for (const s of l) { clearTimeout(s.again); s.ws?.close(); } };
async function connect() {
  const f = F; box = await open(f.key); if (F !== f) return; drop(); parts.clear(); if (!navigator.onLine) return set('wait'); set('wait');
  socks = (globalThis.__relay || RELAYS).map(url => ({ url, wait: 2000, acks: new Map() })); socks.forEach(dial);
}
function dial(s) {
  if (!socks.includes(s) || !navigator.onLine) return; let old = []; const w = s.ws = new WebSocket(s.url), retry = () => { if (s.ws !== w) return; s.ok = false; s.ws = null; for (const a of s.acks.values()) a(false); s.acks.clear(); if (!socks.includes(s)) return; if (!up()) set('wait'); s.again = setTimeout(() => dial(s), document.hidden ? 60000 : s.wait); s.wait = Math.min(60000, s.wait * 2); };
  w.onopen = () => w.send(JSON.stringify(['REQ', 'fam', { kinds: [KIND], authors: [box.pk], limit: 500, ...(F?.last ? { since: Math.floor(F.last / 1000) - 900 } : {}) }]));
  w.onmessage = m => {
    let d; try { d = JSON.parse(m.data); } catch { return; } if (!socks.includes(s)) return;
    if (d[0] === 'EVENT' && d[2]?.pubkey === box.pk) old ? old.push(d[2]) : queue(d[2]);
    if (d[0] === 'EOSE') { const l = old || []; old = null; l.sort((a, b) => a.created_at - b.created_at).forEach(queue); s.ok = true; s.wait = 2000; line.then(() => { if (!socks.includes(s)) return; set('on'); flush(); if (F.joining && Date.now() - F.hi > 15000) hello(); }); }
    if (d[0] === 'OK') { s.acks.get(d[1])?.(!!d[2]); s.acks.delete(d[1]); }
    if (d[0] === 'CLOSED') w.close();
  };
  w.onclose = retry; w.onerror = () => w.close();
}
/** True once at least one relay has stored the event. */
const publish = e => new Promise(ok => { const l = socks.filter(s => s.ok); let left = l.length; if (!left) return ok(false); const end = setTimeout(() => ok(false), 9000); for (const s of l) { s.acks.set(e.id, v => { if (v) { clearTimeout(end); ok(true); } else if (!--left) { clearTimeout(end); ok(false); } }); try { s.ws.send(JSON.stringify(['EVENT', e])); } catch { } } });
async function snap(full, re = '') { const ops = Object.keys(F.base).filter(k => full || F.t[k]).map(k => [k, F.t[k] || 1, F.base[k] == null ? null : JSON.parse(F.base[k])]); await post({ k: 'snap', id: rnd(9), re, full: !!full, ops, msgs: F.msgs.slice(-40), locs: S.locs }); }
/** Leaves a complete copy with the relays, so that someone invited can join while the other phones are closed. */
export async function offer() { if (!F || F.joining) return; await changed(true); await snap(true); }
async function hello() { F.hi = Date.now(); const id = rnd(9); F.hid = id; await post({ k: 'hi', id, full: !!F.joining }); }
async function got(m) {
  if (!F) return; const [, id, i, n, d] = /^(\w+)\.(\d+)\.(\d+)\.([\w-]+)$/.exec(m.content || '') || []; if (!id || F.ids.includes(id) || +n > MAX) return;
  let p = parts.get(id); if (!p) parts.set(id, p = []); p[+i] = d; if (p.filter(Boolean).length < +n) return; parts.delete(id);
  let o; try { o = await box.unseal(p.join('')); } catch { return; } if (o.id !== id) return; F.ids.push(id); F.ids = F.ids.slice(-500); F.last = Math.max(F.last, Math.min((m.created_at || 0) * 1000, Date.now())); F.clock = Math.max(F.clock, Math.min(+o.t || 0, Date.now() + 6e4));
  await take(o); await keep();
}
const who = x => S.members.some(m => m.id === x) ? x : '';
const addMsg = m => { if (!m || typeof m.text !== 'string' || F.msgs.some(x => x.id === m.id)) return false; F.msgs.push({ id: String(m.id), text: m.text.slice(0, 1000), from: String(m.from || ''), dev: String(m.dev || ''), t: +m.t || 0, ...(isFinite(m.lat) && m.lat ? { lat: +m.lat, lon: +m.lon } : {}), ...(m.sos ? { sos: 1 } : {}) }); F.msgs.sort((a, b) => a.t - b.t); F.msgs = F.msgs.slice(-300); return true; };
const addLoc = (id, l) => { if (!who(id) || !isFinite(l?.lat) || !isFinite(l?.lon) || (S.locs[id]?.ts || 0) >= +l.ts) return false; S.locs[id] = { lat: +l.lat, lon: +l.lon, acc: +l.acc || 0, ts: +l.ts }; return true; };
async function take(o) {
  const mine = o.dev === F.dev;
  if (o.k === 'msg') { if (addMsg(o) && !mine) on.msg?.(F.msgs.find(x => x.id === o.id)); return; }
  if (mine) return;
  if (o.k === 'loc') { if (addLoc(o.from, o)) { await db.save(); on.change?.('loc'); } return; }
  if (o.k === 'set') { if (F.joining) return; await changed(true); if (merge(S, F, o.ops)) { await db.save(); on.change?.('set'); } return; }
  if (o.k === 'hi') { const f = F; if (F.joining || Date.now() - o.t > 432e5) return; setTimeout(async () => { if (F !== f || answers.has(o.id)) return; await changed(true); await snap(o.full, o.id); }, 600 + Math.random() * 3000); return; }
  if (o.k === 'snap') {
    answers.add(o.re); if (F.joining && !o.full) return; let n = 0;
    if (F.joining) { for (const l of LISTS) S[l] = []; F.base = {}; F.t = {}; F.joining = false; n = 1; } else await changed(true);
    n += merge(S, F, o.ops); for (const m of o.msgs || []) addMsg(m); for (const [k, l] of Object.entries(o.locs || {})) addLoc(k, l); if (!member(S.me)) S.me = ''; await db.save(); on.change?.(n === 0 ? 'chat' : 'snap');
  }
}
const member = id => S.members.some(m => m.id === id);
async function post(o) { o = { t: now(), dev: F.dev, from: S.me, ...o }; const b = await box.seal(o); F.ids.push(o.id); F.out.push({ id: o.id, b, k: o.k }); if (o.k === 'loc') F.out = F.out.filter(x => x.k !== 'loc' || x.id === o.id); await keep(); flush(); return o; }
async function flush() {
  if (flushing || !F?.out.length || !up()) return; flushing = true; clearTimeout(timer); const f = F, b = box; let ok = true;
  try { while (ok && F === f && F.out.length) { const x = F.out[0]; while (ok && x.b.length) { ok = await publish(await b.event(x.b[0], x.k === 'loc' ? `loc-${f.dev}` : x.b[0].split('.', 2).join('.'))); if (ok) x.b.shift(); } if (!ok || F !== f) break; F.out = F.out.filter(y => y !== x); await keep(); on.sent?.(); } }
  catch (e) { ok = false; console.warn('group', e.message); } finally { flushing = false; }
  if (F === f) { set(ok ? up() ? 'on' : 'wait' : 'busy'); if (!ok) timer = setTimeout(flush, 15000); }
}
let deb = null;
/** Call after the trip was saved. Sends what changed on this phone. */
export async function changed(nowPlease) {
  clearTimeout(deb); if (!F || F.joining) return; if (!nowPlease) { deb = setTimeout(() => changed(true).catch(console.error), 1200); return; }
  const ops = changes(S, F, now()); if (ops.length) await post({ k: 'set', id: rnd(9), ops });
}
export async function say(text, extra = {}) { const m = await post({ k: 'msg', id: rnd(9), text, ...extra }); addMsg(m); await keep(); }
export async function where(p) { F.sentAt = Date.now(); F.sentPos = { lat: p.lat, lon: p.lon }; S.locs[S.me] = { lat: p.lat, lon: p.lon, acc: p.acc, ts: p.ts }; await post({ k: 'loc', id: rnd(9), lat: p.lat, lon: p.lon, acc: p.acc, ts: p.ts }); }
export const waiting = id => F?.out.some(x => x.id === id), unread = () => F ? F.msgs.filter(m => m.t > F.seen && m.dev !== F.dev).length : 0;
export async function read() { if (!F) return; F.seen = Math.max(F.seen, F.msgs.at(-1)?.t || 0); await keep(); }
export async function live(v) { F.live = v; await keep(); }
