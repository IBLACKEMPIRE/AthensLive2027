// Minimal static server with Range support, like GitHub Pages. Usage: node tests/serve.mjs [dir] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
export const stats = { ranges: 0, failAfter: Infinity };
/** A small Nostr relay for tests: checks signatures, stores events, replaces events with the same d tag. */
export const relay = { log: [], off: false };
/** A small Blossom server for tests: checks the signed permission and the hash. */
export const vault = { m: new Map(), off: false, flaky: 0, n: 0 };
async function vaultServe(q, r) {
  const { schnorr } = await import('@noble/curves/secp256k1.js'), { createHash } = await import('node:crypto'), un = h => Uint8Array.from(Buffer.from(h, 'hex')), sum = b => createHash('sha256').update(b).digest('hex'), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization', 'access-control-allow-methods': '*' }, end = (c, b) => { r.writeHead(c, H); r.end(b); };
  if (vault.off) return q.socket.destroy(); if (q.method === 'OPTIONS') return end(204); const x = q.url.split('/').pop(), ok = (act, hash) => { try { const e = JSON.parse(Buffer.from(q.headers.authorization.split(' ')[1], 'base64')), id = sum(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])); return id === e.id && e.kind === 24242 && schnorr.verify(un(e.sig), un(e.id), un(e.pubkey)) && e.tags.some(t => t[0] === 't' && t[1] === act) && e.tags.some(t => t[0] === 'x' && t[1] === hash) && e.pubkey; } catch { return false; } };
  if (q.method === 'PUT') { const c = []; for await (const b of q) c.push(b); if (vault.flaky && ++vault.n % vault.flaky === 0) return end(503); const b = Buffer.concat(c), h = sum(b), pk = ok('upload', h); if (!pk) return end(401); vault.m.set(h, { b, pk }); return end(200, JSON.stringify({ sha256: h })); }
  const v = vault.m.get(x); if (!v) return end(404); if (q.method === 'DELETE') { if (ok('delete', x) !== v.pk) return end(403); vault.m.delete(x); return end(204); } end(200, q.method === 'HEAD' ? undefined : v.b);
}
async function attach(server) {
  const { WebSocketServer } = await import('ws'), { schnorr } = await import('@noble/curves/secp256k1.js'), { createHash } = await import('node:crypto'), un = h => Uint8Array.from(Buffer.from(h, 'hex')), d = e => e.tags.find(t => t[0] === 'd')?.[1];
  const ws = new WebSocketServer({ noServer: true }), subs = new Map(), fits1 = (f, e) => f.kinds.includes(e.kind) && f.authors.includes(e.pubkey) && (!f.since || e.created_at >= f.since) && (!f['#d'] || f['#d'].includes(d(e))), fits = (l, e) => l.some(f => fits1(f, e));
  server.on('upgrade', (q, s, h) => { if (relay.off || !q.url.startsWith('/relay')) return s.destroy(); ws.handleUpgrade(q, s, h, c => { c.on('close', () => subs.delete(c)); c.on('message', m => { const [k, a, ...b] = JSON.parse(m);
    if (k === 'REQ') { subs.set(c, [a, b]); for (const e of [...relay.log].reverse()) if (fits(b, e)) c.send(JSON.stringify(['EVENT', a, e])); c.send(JSON.stringify(['EOSE', a])); }
    if (k === 'EVENT') { const id = createHash('sha256').update(JSON.stringify([0, a.pubkey, a.created_at, a.kind, a.tags, a.content])).digest('hex'), good = id === a.id && schnorr.verify(un(a.sig), un(a.id), un(a.pubkey)) && a.content.length < 40000; c.send(JSON.stringify(['OK', a.id, good, good ? '' : 'invalid'])); if (!good) return; relay.log = relay.log.filter(e => !(e.pubkey === a.pubkey && d(e) === d(a))); relay.log.push(a); for (const [x, [sid, f]] of subs) if (fits(f, a)) x.send(JSON.stringify(['EVENT', sid, a])); }
  }); }); });
}
export const serve = (dir, port, base = '/AthensLive2027') => new Promise(ok => { const s = http.createServer((q, r) => {
  if (q.url.startsWith('/vault')) return vaultServe(q, r).catch(e => { console.error(e); r.destroy(); });
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!p.startsWith(base + '/')) { r.writeHead(404); return r.end(); } p = path.join(dir, path.normalize(p.slice(base.length))); if (p.endsWith('/')) p += 'index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } const b = fs.readFileSync(p), h = { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'accept-ranges': 'bytes' }, m = /bytes=(\d+)-(\d+)/.exec(q.headers.range || '');
  if (m) { if (++stats.ranges > stats.failAfter) return q.socket.destroy(); const c = b.subarray(+m[1], +m[2] + 1); r.writeHead(206, { ...h, 'content-length': c.length, 'content-range': `bytes ${m[1]}-${+m[1] + c.length - 1}/${b.length}` }); return r.end(c); } r.writeHead(200, h); r.end(b); }).listen(port, () => attach(s).then(() => ok(s), () => ok(s))); });
if (process.argv[1]?.endsWith('serve.mjs')) { await serve(process.argv[2] || 'dist', +(process.argv[3] || 8080)); console.log(`http://localhost:${process.argv[3] || 8080}/AthensLive2027/`); }
