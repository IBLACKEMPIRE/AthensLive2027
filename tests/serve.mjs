// Minimal static server with Range support, like GitHub Pages. Usage: node tests/serve.mjs [dir] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
export const stats = { ranges: 0, failAfter: Infinity };
/** A small copy of the ntfy.sh behaviour the app uses, for tests. */
const box = new Map(); export const relay = box;
async function fake(q, r) {
  const u = new URL(q.url, 'http://x'), [, , topic, sse] = u.pathname.split('/'), t = box.get(topic) || box.set(topic, { log: [], subs: new Set() }).get(topic);
  if (q.method === 'POST') { let b = ''; for await (const c of q) b += c; if (b.length > 4096) { r.writeHead(413); return r.end(); } const m = { id: String(t.log.length), time: Math.floor(Date.now() / 1000), event: 'message', message: b }; t.log.push(m); for (const x of t.subs) x.write(`data: ${JSON.stringify(m)}\n\n`); r.writeHead(200); return r.end('{}'); }
  if (sse === 'json') { const s = u.searchParams.get('since'); r.writeHead(200); return r.end(t.log.filter(m => s === 'all' || m.time >= +s).map(m => JSON.stringify(m)).join('\n') + '\n'); }
  if (sse && box.noStream) { r.writeHead(502); return r.end(); }
  if (sse) { r.writeHead(200, { 'content-type': 'text/event-stream' }); r.write('event: open\ndata: {}\n\n'); const s = u.searchParams.get('since'); for (const m of t.log) if (s === 'all' || m.time >= +s) r.write(`data: ${JSON.stringify(m)}\n\n`); t.subs.add(r); q.on('close', () => t.subs.delete(r)); }
}
export const serve = (dir, port, base = '/AthensLive2027') => new Promise(ok => { const s = http.createServer(async (q, r) => {
  if (q.url.startsWith('/relay/')) return fake(q, r);
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!p.startsWith(base + '/')) { r.writeHead(404); return r.end(); } p = path.join(dir, path.normalize(p.slice(base.length))); if (p.endsWith('/')) p += 'index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } const b = fs.readFileSync(p), h = { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'accept-ranges': 'bytes' }, m = /bytes=(\d+)-(\d+)/.exec(q.headers.range || '');
  if (m) { if (++stats.ranges > stats.failAfter) return q.socket.destroy(); const c = b.subarray(+m[1], +m[2] + 1); r.writeHead(206, { ...h, 'content-length': c.length, 'content-range': `bytes ${m[1]}-${+m[1] + c.length - 1}/${b.length}` }); return r.end(c); } r.writeHead(200, h); r.end(b); }).listen(port, () => ok(s)); });
if (process.argv[1]?.endsWith('serve.mjs')) { await serve(process.argv[2] || 'dist', +(process.argv[3] || 8080)); console.log(`http://localhost:${process.argv[3] || 8080}/AthensLive2027/`); }
