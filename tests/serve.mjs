// Minimal static server with Range support, like GitHub Pages. Usage: node tests/serve.mjs [dir] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
export const stats = { ranges: 0, failAfter: Infinity };
export const serve = (dir, port, base = '/AthensLive2027') => new Promise(ok => { const s = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!p.startsWith(base + '/')) { r.writeHead(404); return r.end(); } p = path.join(dir, path.normalize(p.slice(base.length))); if (p.endsWith('/')) p += 'index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } const b = fs.readFileSync(p), h = { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'accept-ranges': 'bytes' }, m = /bytes=(\d+)-(\d+)/.exec(q.headers.range || '');
  if (m) { if (++stats.ranges > stats.failAfter) return q.socket.destroy(); const c = b.subarray(+m[1], +m[2] + 1); r.writeHead(206, { ...h, 'content-length': c.length, 'content-range': `bytes ${m[1]}-${+m[1] + c.length - 1}/${b.length}` }); return r.end(c); } r.writeHead(200, h); r.end(b); }).listen(port, () => ok(s)); });
if (process.argv[1]?.endsWith('serve.mjs')) { await serve(process.argv[2] || 'dist', +(process.argv[3] || 8080)); console.log(`http://localhost:${process.argv[3] || 8080}/AthensLive2027/`); }
