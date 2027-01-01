// Family group: chat, locations and trip changes between phones. Everything is encrypted on the phone (AES-256-GCM).
// Public Nostr relays (NIP-01, app data kind 30078 of NIP-78) keep and pass on the encrypted text. They never get the key.
// Every message goes to all relays, so the group keeps working when one of them is down.
import { schnorr } from '@noble/curves/secp256k1.js';
import * as db from './store.js'; import { S, migrate } from './store.js';
const RELAYS = ['wss://relay.damus.io', 'wss://relay.primal.net', 'wss://relay.ditto.pub', 'wss://nos.lol'], KIND = 30078, KEEP = 14 * 86400, enc = new TextEncoder(), dec = new TextDecoder(), PART = 12000, BIG = 28000, MAX = 60;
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
    async seal(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), z = await squeeze(enc.encode(JSON.stringify(o)), CompressionStream), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, z)), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); const s = b64(u), z1 = s.length > PART * 40 ? BIG : PART, n = Math.ceil(s.length / z1); if (n > MAX) throw new Error('tooBig'); return Array.from({ length: n }, (_, i) => `${o.id}.${i}.${n}.${s.slice(i * z1, (i + 1) * z1)}`); },
    async unseal(s) { const u = un64(s), z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12)); return JSON.parse(dec.decode(await squeeze(new Uint8Array(z), DecompressionStream))); } };
}

// ---- the shared part of the trip, one entry per item; the newest change to an item wins
const LISTS = ['plan', 'check', 'meeting', 'expenses', 'members', 'contacts', 'flights', 'photos', 'shared'], ONE = ['hotel', 'rate', 'target', 'booked'], OK = new RegExp(`^(?:(${LISTS.join('|')})/[\\w-]{1,40}|o/(${ONE.join('|')}))$`);
export const flat = s => { const o = {}; for (const l of LISTS) for (const x of s[l]) o[`${l}/${x.id}`] = JSON.stringify(x); for (const k of ONE) o['o/' + k] = JSON.stringify(s[k] ?? null); return o; };
/** Entries that changed since the last look. Updates base and times. */
export function changes(s, f, now) {
  const cur = flat(s), out = []; const add = (k, j) => { f.base[k] = j; f.t[k] = now; out.push([k, now, j == null ? null : JSON.parse(j)]); };
  for (const k in cur) if (f.base[k] !== cur[k] && !(f.base[k] === null && cur[k] === 'null')) add(k, cur[k]); for (const k in f.base) if (f.base[k] != null && !(k in cur)) add(k, null); return out;
}
const num = x => { if (x && 'lat' in x) { x.lat = x.lat == null ? null : +x.lat; x.lon = x.lon == null ? null : +x.lon; } return x; };
const at = x => /^20\d\d-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d$/.test(x), hs = a => Array.isArray(a) && a.length > 0 && a.length < 200 && a.every(x => /^[0-9a-f]{64}$/.test(x));
/** Album entries and shared documents from other phones must have the right shape. */
export const okItem = (l, v) => l === 'photos' ? at(v.at) && isKey(v.k) && hs(v.tp) && hs(v.fp) && /^(image|video)\/[\w.+-]{1,40}$/.test(v.ty) && !(v.c && typeof v.c !== 'string') : l === 'shared' ? isKey(v.k) && hs(v.fp) && typeof v.name === 'string' && /^[\w.+-]{1,40}\/[\w.+-]{1,80}$/.test(v.type) : true;
const eq = (a, b) => { const f = o => JSON.stringify(Object.keys(o).filter(k => k !== 'done').sort().map(k => [k, o[k]])); return f(a) === f(b); };
/** What a person who is not the manager may change. a: {id} or {mgr}; no a means a group without a manager. */
export function may(l, id, v, old, a) {
  if (!a || a.mgr) return true; if (l === 'o') return id !== 'hotel'; if (l === 'plan') return !!v && !!old && eq(v, old); if (l === 'flights' || l === 'members' || l === 'shared') return false;
  if (l === 'photos') return old ? old.by === a.id && (!v || v.by === a.id) : !!v && v.by === a.id; return true;
}
export function merge(s, f, ops, auth) {
  let n = 0;
  for (const [k, t, v] of ops) {
    if (!OK.test(k) || !(t > (f.t[k] || 0)) || t > Date.now() + 864e5) continue; const [l, id] = k.split('/'); if (!may(l, id, v, l === 'o' ? s[id] : s[l].find(x => x.id === id), auth)) continue;
    if (l === 'o') { if (v != null && typeof v !== (id === 'target' ? 'number' : 'object')) continue; if (v == null && id !== 'target') continue; s[id] = num(v); }
    else if (v == null) s[l] = s[l].filter(x => x.id !== id); else { if (typeof v !== 'object' || v.id !== id || (l === 'expenses' && !(v.amount > 0 && Array.isArray(v.who))) || !okItem(l, v)) continue; num(v); const i = s[l].findIndex(x => x.id === id); i < 0 ? s[l].push(v) : s[l][i] = v; }
    f.t[k] = t; f.base[k] = v == null && l !== 'o' ? null : JSON.stringify(v ?? null); n++;
  }
  return n;
}

// ---- the live group on this phone
export let F = null; let box = null, socks = [], on = {}, parts = new Map(), flushing = false, timer = null, answers = new Set(), hidAt = 0; export let state = 'off';
const keep = () => db.put('kv', 'fam', structuredClone(F)), set = x => { if (state !== x) { state = x; on.state?.(); } }, now = () => (F.clock = Math.max(Date.now(), (F.clock || 0) + 1));
const fresh = key => ({ v: 2, key, mail: [], dev: rnd(6), base: flat(S), t: {}, msgs: [], out: [], ids: [], last: 0, seen: 0, live: false, joining: false, hi: 0, clock: 0 });
export async function boot(h) { on = h; F = (await db.get('kv', 'fam')) || null; if (F && F.v !== 2) { F.v = 2; F.last = 0; F.ids = []; await keep(); } if (F) await connect(); addEventListener('online', () => F && connect()); addEventListener('offline', () => F && set('wait')); document.addEventListener('visibilitychange', () => { if (document.hidden) hidAt = Date.now(); else if (F && (Date.now() - hidAt > 15000 || !up())) connect(); }); }
/** Start a group from the trip on this phone. */
export async function create() { F = fresh(newKey()); await keep(); await connect(); await snap(true); }
/** full: take the whole trip from the group. origin: the trip file both phones started from, so that later edits on this phone are sent too. */
export async function join(key, { full = false, origin } = {}) {
  if (!isKey(key)) throw new Error('badKey'); if (F?.key === key) { if (origin) await connect(); return; }
  F = fresh(key); held = []; if (origin) F.base = flat(migrate(origin)); F.joining = full; await keep(); await connect(); if (origin) await changed(true);
}
export async function leave() { held = []; dbox = null; F = null; box = null; drop(); clearTimeout(timer); await db.del('kv', 'fam'); set('off'); }
let line = Promise.resolve(); const queue = m => { const f = F; line = line.then(() => F === f && got(m)).catch(x => console.warn('group', x.message)); return line; };
// ---- people and the manager. Each person signs what they send; the manager's signature is needed for the plan, flights, hotel, people and documents.
const sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))), un16 = s => Uint8Array.from(s.match(/../g) || [], x => parseInt(x, 16)), pubOf = sk => hex(schnorr.getPublicKey(un64(sk)));
export const normPhone = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '972' + d.slice(1); return d.length >= 9 && d.length <= 15 ? d : ''; };
/** A login name: an e-mail address or a phone number. */
export const normId = x => { const s = String(x || '').trim().toLowerCase(); return s.includes('@') ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : '' : normPhone(s); };
export const loginOf = m => normId(m?.email?.includes('@') ? m.email : m?.phone);
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; export const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const newCode = () => { let s = ''; while (s.length < 10) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 248) s += ABC[b % 31]; } return s; };
/** The address and key of a person's encrypted "door" on the relays. Slow on purpose, so that codes can't be tried in bulk. */
export async function doorKey(phone, code) { const k = await crypto.subtle.importKey('raw', enc.encode(normCode(code)), 'PBKDF2', false, ['deriveBits']); return b64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('athens-live-login:' + normId(phone)), iterations: 600000 }, k, 256))); }
export const managed = () => !!F?.mgr, boss = () => !F?.mgr || !!F.msk, auth = () => F?.mgr ? F.msk ? { mgr: 1, id: S.me } : { id: F.meId } : null;
let held = [], dbox = null, mailing = false;
const mail = (key, tag, o) => { F.mail = (F.mail || []).filter(x => x.key !== key || x.tag !== tag); F.mail.push({ key, tag, o: { id: rnd(9), t: now(), ...o } }); };
async function post2() { if (mailing || !F?.mail?.length || !up()) return; mailing = true; const f = F; try { for (const x of [...f.mail]) { const b = await open(x.key), body = await b.seal(x.o); let ok = true; for (const p of body) ok = ok && await publish(await b.event(p, x.tag, Math.floor(Math.max(Date.now(), x.o.t) / 1000))); if (F !== f) return; if (ok) { f.mail = f.mail.filter(y => y !== x); await keep(); } else break; } } finally { mailing = false; if (F === f && f.mail.length) setTimeout(post2, 8000); on.sent?.(); } }
const doorFor = (id, a) => mail(a.dk, 'door', { k: 'door', key: F.key, mgr: F.mgr, me: id, sk: a.sk, ...(id === S.me ? { msk: F.msk, acc: F.acc } : {}) });
async function rekey(key) { F.key = key; F.last = 0; F.ids = []; box = await open(key); for (const x of F.out) if (x.o) x.b = await seal(x.o); await keep(); }
const seal = async o => { if (!F.mgr) return box.seal(o); const j = JSON.stringify(o); return box.seal({ id: o.id, u: F.msk ? '*' : F.meId, j, g: hex(schnorr.sign(await sha(j), un64(F.msk || F.sk))) }); };
/** Turns phone login on. This phone becomes the manager; the old link stops working. */
export async function manage(preset) { await changed(true); const old = F.key; F.msk = newKey(); F.mgr = pubOf(F.msk); F.meId = S.me; F.acc = {}; F.out = []; mail(old, 'moved', { k: 'moved' }); await rekey(newKey()); await accounts('', preset); }
/** Brings the logins in line with the list of people. renew: id of a person who gets a new code. */
export async function accounts(renew, preset) {
  if (!F?.msk) return; let rot = false; const drop1 = id => { mail(F.acc[id].dk, 'door', { k: 'door', gone: 1 }); delete F.acc[id]; rot = true; }, made = [];
  for (const id of Object.keys(F.acc)) { const m = S.members.find(x => x.id === id); if (!m || loginOf(m) !== F.acc[id].phone || id === renew) drop1(id); }
  for (const m of S.members) { const ph = loginOf(m); if (!ph || F.acc[m.id]) { if (!F.acc[m.id]) delete m.pk; continue; } const code = m.id === S.me && preset || newCode(), sk = newKey(); F.acc[m.id] = { phone: ph, code, sk, dk: await doorKey(ph, code) }; m.pk = pubOf(sk); made.push(m.id); }
  if (!rot && !made.length) return; if (rot) await rekey(newKey()); const me = F.acc[S.me]; F.dk = me?.dk || ''; for (const id in F.acc) if (rot || made.includes(id) || id === S.me) doorFor(id, F.acc[id]);
  await db.save(); await keep(); await connect(); await changed(true); await offer();
}
const ask1 = (url, pk) => new Promise(ok => { let w, best = null; const end = v => { clearTimeout(c); try { w.close(); } catch { } ok(v); }, c = setTimeout(() => end(best ? [best] : null), 9000); try { w = new WebSocket(url); } catch { return end(null); } w.onopen = () => w.send(JSON.stringify(['REQ', 'door', { kinds: [KIND], authors: [pk], limit: 5 }])); w.onerror = () => end(null); w.onmessage = m => { let d; try { d = JSON.parse(m.data); } catch { return; } if (d[0] === 'EVENT' && d[2]?.pubkey === pk && (!best || d[2].created_at > best.created_at)) best = d[2]; if (d[0] === 'EOSE' || d[0] === 'CLOSED') end(best ? [best] : []); }; });
const readDoor = async (b, e) => { const o = await b.unseal(e.content.split('.').pop()); return o.k === 'door' ? o : null; };
export async function login(phone, code) {
  if (!normId(phone) || normCode(code).length !== 10) throw new Error('badLogin'); if (!navigator.onLine) throw new Error('needNet'); const dk = await doorKey(phone, code), b = await open(dk), r = await Promise.all((globalThis.__relay || RELAYS).map(u => ask1(u, b.pk))); let o = null;
  for (const e of r.flat().filter(Boolean)) try { const x = await readDoor(b, e); if (x && (!o || x.t > o.t)) o = x; } catch { } if (!o) throw new Error(r.some(Boolean) ? 'badLogin' : 'needNet'); if (o.gone) throw new Error('goneLogin'); if (!isKey(o.key)) throw new Error('badLogin');
  F = { ...fresh(o.key), mgr: o.mgr, sk: o.sk, meId: o.me, dk, doorT: o.t, ...(o.msk ? { msk: o.msk, acc: o.acc } : {}), joining: true }; S.me = o.me; held = []; await keep(); await connect();
}
async function door(e) {
  let o; try { o = await readDoor(dbox, e); } catch { return; } if (!o || !F || o.t <= (F.doorT || 0)) return; F.doorT = o.t; if (o.gone) { await leave(); on.gone?.(); return; }
  F.mgr = o.mgr; F.sk = o.sk; F.meId = o.me; if (o.msk) { F.msk = o.msk; F.acc = o.acc; } if (o.key === F.key) return keep();
  await rekey(o.key); const two = Date.now() - 1728e5, ops = Object.keys(F.t).filter(k => F.t[k] > two && !/^(members|flights|shared|o)\//.test(k)).map(k => [k, F.t[k], F.base[k] == null ? null : JSON.parse(F.base[k])]); await post({ k: 'set', id: rnd(9), ops }); await connect();
}
const up = () => socks.some(s => s.ok), drop = () => { const l = socks; socks = []; for (const s of l) { clearTimeout(s.again); s.ws?.close(); } };
const SLOTS = ['sa', 'sb'].flatMap(s => Array.from({ length: MAX }, (_, i) => `${s}.${i}`));
async function connect() {
  const f = F; box = await open(f.key); dbox = f.dk ? await open(f.dk) : null; if (F !== f) return; drop(); parts.clear(); if (!navigator.onLine) return set('wait'); set('wait');
  socks = (globalThis.__relay || RELAYS).map(url => ({ url, wait: 2000, acks: new Map() })); socks.forEach(dial);
}
function dial(s) {
  if (!socks.includes(s) || !navigator.onLine) return; let old = [], batch = { n: 0, min: Infinity }; const from = F?.last ? Math.floor(F.last / 1000) - 900 : 0, w = s.ws = new WebSocket(s.url), retry = () => { if (s.ws !== w) return; s.ok = false; s.ws = null; for (const a of s.acks.values()) a(false); s.acks.clear(); if (!socks.includes(s)) return; if (!up()) set('wait'); s.again = setTimeout(() => dial(s), document.hidden ? 60000 : s.wait); s.wait = Math.min(60000, s.wait * 2); };
  w.onopen = () => w.send(JSON.stringify(['REQ', 'fam', { kinds: [KIND], authors: [box.pk], limit: 500, ...(F?.last ? { since: Math.floor(F.last / 1000) - 900 } : {}) }, ...(dbox ? [{ kinds: [KIND], authors: [dbox.pk], limit: 2 }] : []), ...(F?.mgr && !F.last ? [{ kinds: [KIND], authors: [box.pk], '#d': SLOTS, limit: 2 * MAX }] : [])]));
  w.onmessage = m => {
    let d; try { d = JSON.parse(m.data); } catch { return; } if (!socks.includes(s)) return;
    if (d[0] === 'EVENT' && dbox && d[2]?.pubkey === dbox.pk) { const f = F; line = line.then(() => F === f && door(d[2])).catch(x => console.warn('door', x.message)); return; } if (d[0] === 'EVENT' && (d[1] === 'fam' ? old : d[1] === 'more')) { batch.n++; batch.min = Math.min(batch.min, d[2]?.created_at || 0); } if (d[0] === 'EVENT' && d[2]?.pubkey === box.pk) old ? old.push(d[2]) : queue(d[2]);
    if (d[0] === 'EOSE') { const { n, min } = batch; batch = { n: 0, min: Infinity }; if (n >= 300 && min > from && min !== s.min) { s.min = min; try { w.send(JSON.stringify(['REQ', 'more', { kinds: [KIND], authors: [box.pk], limit: 500, until: min, ...(from ? { since: from } : {}) }])); } catch { } } /* more than fits in one answer: ask for the older ones too */ if (d[1] === 'more') return; const l = old || []; old = null; l.sort((a, b) => a.created_at - b.created_at).forEach(queue); s.ok = true; s.wait = 2000; line.then(() => { if (!socks.includes(s)) return; set('on'); flush(); post2(); if (F.joining && Date.now() - F.hi > 15000) hello(); if (F.msk && Date.now() - (F.snapAt || 0) > 72e5) offer().catch(() => { }); }); }
    if (d[0] === 'OK') { s.acks.get(d[1])?.(!!d[2]); s.acks.delete(d[1]); }
    if (d[0] === 'CLOSED' && d[1] === 'fam') w.close();
  };
  w.onclose = retry; w.onerror = () => w.close();
}
/** True once at least one relay has stored the event. */
const publish = e => new Promise(ok => { const l = socks.filter(s => s.ok); let left = l.length; if (!left) return ok(false); const end = setTimeout(() => ok(false), 9000); for (const s of l) { s.acks.set(e.id, v => { if (v) { clearTimeout(end); ok(true); } else if (!--left) { clearTimeout(end); ok(false); } }); try { s.ws.send(JSON.stringify(['EVENT', e])); } catch { } } });
async function snap(full, re = '') { if (F.mgr) { if (!F.msk) return; F.out = F.out.filter(x => x.k !== 'snap'); F.slot = F.slot === 'sa' ? 'sb' : 'sa'; F.snapAt = Date.now(); } const ops = Object.keys(F.base).filter(k => full || F.t[k]).map(k => [k, F.t[k] || 1, F.base[k] == null ? null : JSON.parse(F.base[k])]); await post({ k: 'snap', id: rnd(9), re, full: !!full, ops, msgs: F.msgs.slice(-40), locs: S.locs }); }
/** Leaves a complete copy with the relays, so that someone invited can join while the other phones are closed. */
export async function offer() { if (!F || F.joining) return; await changed(true); await snap(true); }
async function hello() { if (F.mgr) return; F.hi = Date.now(); const id = rnd(9); F.hid = id; await post({ k: 'hi', id, full: !!F.joining }); }
async function got(m) {
  if (!F) return; const [, id, i, n, d] = /^(\w+)\.(\d+)\.(\d+)\.([\w-]+)$/.exec(m.content || '') || []; if (!id || F.ids.includes(id) || +n > MAX) return;
  let p = parts.get(id); if (!p) parts.set(id, p = []); p[+i] = d; if (p.filter(Boolean).length < +n) return; parts.delete(id);
  let o; try { o = await box.unseal(p.join('')); } catch { return; } if (o.id !== id) return; let au = null;
  if (F.mgr) { const pk = o.u === '*' ? F.mgr : S.members.find(x => x.id === o.u)?.pk; if (F.joining && !(o.u === '*' && JSON.parse(o.j).k === 'snap')) { parts.set(id, p); held.push(m); return; } /* all its parts stay, so that it can be read again */ let good = false; try { good = !!pk && schnorr.verify(un16(o.g), await sha(o.j), un16(pk)); } catch { } if (!good) return; au = o.u === '*' ? { mgr: 1 } : { id: o.u }; o = JSON.parse(o.j); if (o.id !== id) return; if (!au.mgr) o.from = au.id; }
  if (!F.mgr && F.joining && o.k === 'set') { parts.set(id, p); held.push(m); return; } // a change that came before the trip itself: read it again afterwards
  F.ids.push(id); F.ids = F.ids.slice(-500); F.last = Math.max(F.last, Math.min((m.created_at || 0) * 1000, Date.now())); F.clock = Math.max(F.clock, Math.min(+o.t || 0, Date.now() + 6e4));
  await take(o, au); await keep(); if (F && !F.joining && held.length) { const h = held.sort((a, b) => a.created_at - b.created_at); held = []; h.forEach(queue); }
}
const who = x => S.members.some(m => m.id === x) ? x : '';
const addMsg = m => { if (!m || typeof m.text !== 'string' || F.msgs.some(x => x.id === m.id)) return false; F.msgs.push({ id: String(m.id), text: m.text.slice(0, 1000), from: String(m.from || ''), dev: String(m.dev || ''), t: +m.t || 0, ...(isFinite(m.lat) && m.lat ? { lat: +m.lat, lon: +m.lon } : {}), ...(m.sos ? { sos: 1 } : {}) }); F.msgs.sort((a, b) => a.t - b.t); F.msgs = F.msgs.slice(-300); return true; };
const addLoc = (id, l) => { if (!who(id) || !isFinite(l?.lat) || !isFinite(l?.lon) || (S.locs[id]?.ts || 0) >= +l.ts) return false; S.locs[id] = { lat: +l.lat, lon: +l.lon, acc: +l.acc || 0, ts: +l.ts }; return true; };
const saw = o => { F.on ||= {}; const t = Math.min(+o.t || 0, Date.now()), p = F.on[o.from]; if (p && p.t >= t) return; F.on[o.from] = { t, ...(o.off ? { off: 1 } : {}) }; on.seen?.(); };
async function take(o, au) {
  const mine = o.dev === F.dev; if (o.k === 'moved') { if (!F.mgr) { await leave(); on.moved?.(); } return; }
  if (o.k === 'msg' && !mine && who(o.from)) saw(o);
  if (o.k === 'msg') { if (addMsg(o) && !mine) on.msg?.(F.msgs.find(x => x.id === o.id)); return; }
  if (o.from && who(o.from) && !mine && (o.k === 'on' || o.k === 'loc')) saw(o); if (mine) return; if (o.k === 'on') return;
  if (o.k === 'loc') { if (addLoc(o.from, o)) { await db.save(); on.change?.('loc'); } return; }
  if (o.k === 'set') { if (F.joining) return; await changed(true); if (merge(S, F, o.ops, au)) { await db.save(); on.change?.('set'); } return; }
  if (o.k === 'hi') { if (F.mgr) return; const f = F; if (F.joining || Date.now() - o.t > 432e5) return; setTimeout(async () => { if (F !== f || answers.has(o.id)) return; await changed(true); await snap(o.full, o.id); }, 600 + Math.random() * 3000); return; }
  if (o.k === 'snap') {
    if (F.mgr && !au?.mgr) return; answers.add(o.re); if (F.joining && !o.full) return; let n = 0;
    if (F.joining) { for (const l of LISTS) S[l] = []; F.base = {}; F.t = {}; F.joining = false; n = 1; } else await changed(true);
    n += merge(S, F, o.ops, au); if (F.mgr && !F.msk) S.me = F.meId; for (const m of o.msgs || []) addMsg(m); for (const [k, l] of Object.entries(o.locs || {})) addLoc(k, l); if (!member(S.me)) S.me = ''; await db.save(); on.change?.(n === 0 ? 'chat' : 'snap');
  }
}
const member = id => S.members.some(m => m.id === id);
async function post(o) { o = { t: now(), dev: F.dev, from: S.me, ...o }; const b = await seal(o); F.ids.push(o.id); F.out.push({ id: o.id, b, k: o.k, ...(F.mgr ? { o } : {}), ...(F.mgr && o.k === 'snap' ? { s: F.slot } : {}) }); if (o.k === 'loc') F.out = F.out.filter(x => x.k !== 'loc' || x.id === o.id); await keep(); flush(); return o; }
/** Relays keep the newest event of a slot by whole seconds, so two in one second must not share a time. */
const tags = new Map();
async function flush() {
  if (flushing || !F?.out.length || !up()) return; flushing = true; clearTimeout(timer); const f = F, b = box; let ok = true;
  try { while (ok && F === f && F.out.length) { const x = F.out[0]; while (ok && x.b.length) { const tag = x.k === 'loc' || x.k === 'on' ? `${x.k}-${f.dev}` : x.s ? `${x.s}.${x.b[0].split('.')[1]}` : x.b[0].split('.', 2).join('.'), at = Math.max(Math.floor(Date.now() / 1000), (tags.get(tag) || 0) + 1); tags.set(tag, at); ok = await publish(await b.event(x.b[0], tag, at)); if (ok) x.b.shift(); } if (!ok || F !== f) break; F.out = F.out.filter(y => y !== x); await keep(); on.sent?.(); } }
  catch (e) { ok = false; console.warn('group', e.message); } finally { flushing = false; }
  if (F === f) { set(ok ? up() ? 'on' : 'wait' : 'busy'); if (!ok) timer = setTimeout(flush, 15000); }
}
let deb = null;
/** Call after the trip was saved. Sends what changed on this phone. */
export async function changed(nowPlease) {
  clearTimeout(deb); if (!F || F.joining) return; if (!nowPlease) { deb = setTimeout(() => changed(true).catch(console.error), 1200); return; }
  const a = auth(), b0 = a && !a.mgr ? { ...F.base } : null, t0 = b0 && { ...F.t }; let ops = changes(S, F, now()), undone = false;
  if (b0) ops = ops.filter(([k, , v]) => { const [l, id] = k.split('/'), old = b0[k] != null ? JSON.parse(b0[k]) : undefined; if (may(l, id, v, old, a)) return true; undone = true; if (k in b0) F.base[k] = b0[k]; else delete F.base[k]; if (k in t0) F.t[k] = t0[k]; else delete F.t[k]; if (l === 'o') { if (old !== undefined) S[id] = old; } else { const i = S[l].findIndex(x => x.id === id); if (old === undefined) S[l].splice(i, 1); else i < 0 ? S[l].push(old) : S[l][i] = old; } return false; });
  if (ops.length) (F.todo ||= []).push(...ops); if (undone) { await db.save(); on.change?.('set'); } // stays with the group's record until it is in the outbox, so that closing the app at this moment loses nothing
  if (F.todo?.length) { const f = F, send = [...f.todo]; await post({ k: 'set', id: rnd(9), ops: send }); f.todo = f.todo.filter(x => !send.includes(x)); if (F === f) await keep(); }
}
/** Tells the others that this phone has the app open, or just closed it. Only the newest one is kept. */
export async function beat(off) { if (!F || F.joining || !up() || !S.me) return; F.out = F.out.filter(x => x.k !== 'on'); await post({ k: 'on', id: rnd(9), ...(off ? { off: 1 } : {}) }); }
export async function say(text, extra = {}) { const m = await post({ k: 'msg', id: rnd(9), text, ...extra }); addMsg(m); await keep(); }
export async function where(p) { F.sentAt = Date.now(); F.sentPos = { lat: p.lat, lon: p.lon }; S.locs[S.me] = { lat: p.lat, lon: p.lon, acc: p.acc, ts: p.ts }; await post({ k: 'loc', id: rnd(9), lat: p.lat, lon: p.lon, acc: p.acc, ts: p.ts }); }
export const waiting = id => F?.out.some(x => x.id === id), unread = () => F ? F.msgs.filter(m => m.t > F.seen && m.dev !== F.dev).length : 0;
export async function read() { if (!F) return; F.seen = Math.max(F.seen, F.msgs.at(-1)?.t || 0); await keep(); }
export async function live(v) { F.live = v; await keep(); }
