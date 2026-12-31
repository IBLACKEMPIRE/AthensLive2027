// Encrypted storage for the family's photos, videos and shared documents.
// Files are encrypted on the phone (AES-256-GCM, a new key for each file) and only then sent to public Blossom servers (BUD-01, BUD-02, BUD-11).
// The key travels only inside the encrypted family group.
import { schnorr } from '@noble/curves/secp256k1.js';
const HOSTS = ['https://nostr.download', 'https://blossom.ditto.pub', 'https://files.sovbit.host', 'https://blossom.data.haus', 'https://blssm.us'], hosts = () => globalThis.__vault || HOSTS, en = new TextEncoder(), PIECE = 4e6, size = n => Math.max(PIECE, Math.ceil(n / 180)); // a very large video goes in larger pieces, so that its list of pieces stays short
const sha = async u => new Uint8Array(await crypto.subtle.digest('SHA-256', u)), hex = u => [...u].map(x => x.toString(16).padStart(2, '0')).join(''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const isHash = x => typeof x === 'string' && /^[0-9a-f]{64}$/.test(x);
const lim = async (u, o, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { ...o, signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); return { ok: r.ok, status: r.status, u: o.method === 'GET' && r.ok ? new Uint8Array(await r.arrayBuffer()) : null }; } finally { clearTimeout(t); } };
const aes = (k, use) => crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, [use]);
/** Every piece has its own number, so its nonce is never used twice with the same key. The same file always gives the same encrypted pieces. */
const nonce = async (k, slot, i) => (await sha(en.encode(`iv:${k}:${slot}:${i}`))).slice(0, 12);
async function pass(k, act, x, host) {
  const sk = await sha(en.encode('up:' + k)), pubkey = hex(schnorr.getPublicKey(sk)), now = Math.floor(Date.now() / 1000), e = { pubkey, created_at: now - 5, kind: 24242, tags: [['t', act], ['x', x], ['expiration', String(now + 900)], ['server', new URL(host).hostname]], content: act }, id = await sha(en.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])));
  return 'Nostr ' + btoa(JSON.stringify({ ...e, id: hex(id), sig: hex(schnorr.sign(id, sk)) }));
}
const bad = new Map(), ready = () => { const l = hosts(), ok = l.filter(s => !(bad.get(s) > Date.now())); return ok.length ? ok : l; };
async function store(k, ct, copies, again) {
  const x = hex(await sha(ct)); let n = 0;
  for (const s of ready()) { if (n >= copies) break; try { const r = await lim(s + '/upload', { method: 'PUT', body: ct, headers: { 'content-type': 'application/octet-stream', 'x-sha-256': x, authorization: await pass(k, 'upload', x, s) } }, 30000 + ct.length / 25); if (r.ok) n++; else bad.set(s, Date.now() + (r.status === 429 || r.status >= 500 ? 3e4 : 6e5)); } catch { bad.set(s, Date.now() + 6e4); } if (!navigator.onLine) break; }
  if (!n && !again && navigator.onLine) { await new Promise(r => setTimeout(r, 900)); return store(k, ct, copies, true); } // one quick second try
  if (!n) throw new Error('net'); return x;
}
/** Sends a file. have: pieces already sent (after an interruption). on(hashes) runs after every piece. */
export async function send(blob, k, slot, { copies = 2, have = [], on } = {}) {
  const key = await aes(k, 'encrypt'), P = size(blob.size), n = Math.max(1, Math.ceil(blob.size / P)), out = have.slice(0, n);
  for (let i = out.length; i < n; i++) { const p = await blob.slice(i * P, (i + 1) * P).arrayBuffer(); out.push(await store(k, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: await nonce(k, slot, i) }, key, p)), copies)); await on?.(out, out.length / n); } return out;
}
async function piece(x) { let miss = 0; const l = hosts(); for (const s of [...ready(), ...l].filter((s, i, a) => a.indexOf(s) === i)) try { const r = await lim(`${s}/${x}`, { method: 'GET' }, 90000); if (r.u && hex(await sha(r.u)) === x) return r.u; if (r.status === 404 || r.status === 410 || r.ok) miss++; } catch { } throw new Error(miss === l.length ? 'gone' : 'net'); }
export async function fetchAll(hashes, k, slot, type, on) { const key = await aes(k, 'decrypt'), out = []; for (let i = 0; i < hashes.length; i++) { out.push(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: await nonce(k, slot, i) }, key, await piece(hashes[i]))])); on?.((i + 1) / hashes.length); } return new Blob(out, { type }); }
/** How many servers still hold this piece; null when none could be asked. */
export async function copies(x) { let n = 0, said = 0; await Promise.all(hosts().map(async s => { try { const r = await lim(`${s}/${x}`, { method: 'HEAD' }, 15000); if (r.ok) n++, said++; else if (r.status === 404) said++; } catch { } })); return said ? n : null; }
export async function erase(hashes, k) { for (const x of hashes) await Promise.all(hosts().map(async s => lim(`${s}/${x}`, { method: 'DELETE', headers: { authorization: await pass(k, 'delete', x, s) } }, 15000).catch(() => { }))); }
