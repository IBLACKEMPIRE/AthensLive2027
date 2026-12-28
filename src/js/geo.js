import { heb } from './hebrew.js';
export const R = 111195, rad = Math.PI / 180;
export const dist = (a, b) => Math.hypot((a.lon - b.lon) * Math.cos((a.lat + b.lat) / 2 * rad), a.lat - b.lat) * R;
export const bearing = (a, b) => (Math.atan2((b.lon - a.lon) * Math.cos((a.lat + b.lat) / 2 * rad), b.lat - a.lat) / rad + 360) % 360;
export const fmtDist = (m, he) => m < 1000 ? `${m < 30 ? Math.round(m) : Math.round(m / 10) * 10} ${he ? 'מ׳' : 'm'}` : `${(m / 1000).toFixed(m < 1e4 ? 1 : 0)} ${he ? 'ק״מ' : 'km'}`;

/** Compact walking network read from graph.bin (layout in tools/build_map.py). */
export class Graph {
  constructor(buf) {
    const h = new Int32Array(buf, 0, 4); if (h[0] !== 0x31474c41) throw new Error('graph');
    const [, n, e, s] = h; this.n = n; this.e = e; this.sn = s; let o = 16;
    const take = c => { const a = new Int32Array(buf, o, c); o += c * 4; return a; };
    this.nodes = take(n * 2); this.a = take(e); this.b = take(e); this.len = take(e); this.name = take(e); this.steps = take(e); this.shp = take(e); this.shapes = take(s * 2);
    this.names = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o)));
    this.off = new Int32Array(n + 1);
    for (let i = 0; i < e; i++) { this.off[this.a[i] + 1]++; this.off[this.b[i] + 1]++; }
    for (let i = 0; i < n; i++) this.off[i + 1] += this.off[i];
    const p = this.off.slice(); this.adj = new Int32Array(e * 2);
    for (let i = 0; i < e; i++) { this.adj[p[this.a[i]]++] = i; this.adj[p[this.b[i]]++] = i; }
    // Snap only to the main connected network, never to an isolated indoor or courtyard path.
    const u = Int32Array.from({ length: n }, (_, i) => i), find = x => { while (u[x] !== x) x = u[x] = u[u[x]]; return x; };
    for (let i = 0; i < e; i++) u[find(this.a[i])] = find(this.b[i]);
    const size = new Int32Array(n); let main = 0; for (let i = 0; i < n; i++) { const r = find(i); if (++size[r] > size[main]) main = r; }
    this.main = new Uint8Array(e); for (let i = 0; i < e; i++) this.main[i] = find(this.a[i]) === main ? 1 : 0;
  }
  pt(i) { return { lat: this.nodes[i * 2] / 1e6, lon: this.nodes[i * 2 + 1] / 1e6 }; }
  line(e) {
    const r = [this.pt(this.a[e])], end = e + 1 < this.e ? this.shp[e + 1] : this.sn;
    for (let i = this.shp[e]; i < end; i++) r.push({ lat: this.shapes[i * 2] / 1e6, lon: this.shapes[i * 2 + 1] / 1e6 });
    r.push(this.pt(this.b[e])); return r;
  }
  /** Closest point on any walkable edge, or null if nothing is within max metres. */
  snap(p, max = 400) {
    const k = Math.cos(p.lat * rad) * R / 1e6, m = R / 1e6, px = p.lon * 1e6, py = p.lat * 1e6;
    let best = max * max, hit = null; const N = this.nodes, Sh = this.shapes;
    for (let e = 0; e < this.e; e++) {
      if (!this.main[e]) continue;
      const a = this.a[e] * 2, b = this.b[e] * 2, end = e + 1 < this.e ? this.shp[e + 1] : this.sn, reach = this.len[e] / 10 + max;
      let ax = (N[a + 1] - px) * k, ay = (N[a] - py) * m;
      if (Math.abs(ax) > reach || Math.abs(ay) > reach) continue;
      for (let i = this.shp[e], j = 0; i <= end; i++, j++) {
        const bx = ((i < end ? Sh[i * 2 + 1] : N[b + 1]) - px) * k, by = ((i < end ? Sh[i * 2] : N[b]) - py) * m;
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
        const x = ax + t * dx, y = ay + t * dy, d = x * x + y * y;
        if (d < best) { best = d; hit = { e, seg: j, lat: p.lat + y / m / 1e6, lon: p.lon + x / k / 1e6 }; }
        ax = bx; ay = by;
      }
    }
    if (hit) {
      const l = this.line(hit.e); hit.off = Math.sqrt(best); hit.da = 0;
      for (let i = 0; i < hit.seg; i++) hit.da += dist(l[i], l[i + 1]);
      hit.da += dist(l[hit.seg], hit); hit.db = Math.max(0, this.len[hit.e] / 10 - hit.da);
    }
    return hit;
  }
  /** A* on walking distance. Steps cost extra, and much more when avoidSteps is set. */
  route(from, to, { avoidSteps = false } = {}) {
    const s = this.snap(from), g = this.snap(to); if (!s || !g) return null;
    const w = e => this.len[e] / 10 * (this.steps[e] ? (avoidSteps ? 25 : 1.6) : 1);
    const part = (h, d) => d * (this.steps[h.e] ? (avoidSteps ? 25 : 1.6) : 1);
    const cost = new Float64Array(this.n).fill(Infinity), prev = new Int32Array(this.n).fill(-1);
    const heap = [], T = { lat: g.lat, lon: g.lon }, goal = -2;
    const push = (f, v) => { let i = heap.length; heap.push([f, v]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = [f, v]; };
    const pop = () => { const top = heap[0], x = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= x[0]) break; heap[i] = heap[c]; i = c; } heap[i] = x; } return top; };
    const relax = (v, c, e) => { if (c < cost[v]) { cost[v] = c; prev[v] = e; push(c + dist(this.pt(v), T), v); } };
    let end = Infinity, last = -1;
    if (s.e === g.e) { end = part(s, Math.abs(s.da - g.da)); push(end, goal); }
    relax(this.a[s.e], part(s, s.da), -1); relax(this.b[s.e], part(s, s.db), -1);
    while (heap.length) {
      const [f, v] = pop(); if (v === goal) { if (f > end + 1e-9) continue; break; }
      if (f > end) break; if (f > cost[v] + dist(this.pt(v), T) + 1e-6) continue;
      if (v === this.a[g.e] && cost[v] + part(g, g.da) < end) { end = cost[v] + part(g, g.da); last = v; push(end, goal); }
      if (v === this.b[g.e] && cost[v] + part(g, g.db) < end) { end = cost[v] + part(g, g.db); last = v; push(end, goal); }
      for (let i = this.off[v]; i < this.off[v + 1]; i++) { const e = this.adj[i]; relax(this.a[e] === v ? this.b[e] : this.a[e], cost[v] + w(e), e); }
    }
    if (end === Infinity) return null;
    // Pieces: [edge, points] in walking order.
    const cut = (h, node) => { const l = this.line(h.e), P = { lat: h.lat, lon: h.lon }; return node === 'a' ? [P, ...l.slice(0, h.seg + 1).reverse()] : [P, ...l.slice(h.seg + 1)]; };
    const parts = [];
    if (last === -1) {
      const l = this.line(s.e), f = s.da <= g.da, mid = f ? l.slice(s.seg + 1, g.seg + 1) : l.slice(g.seg + 1, s.seg + 1).reverse();
      parts.push([s.e, [{ lat: s.lat, lon: s.lon }, ...mid, T]]);
    } else {
      const chain = []; let v = last;
      while (prev[v] !== -1) { const e = prev[v], u = this.a[e] === v ? this.b[e] : this.a[e]; const l = this.line(e); chain.push([e, this.a[e] === u ? l : l.reverse()]); v = u; }
      const viaA = v === this.a[s.e] && Math.abs(cost[v] - part(s, s.da)) < 1e-6;
      parts.push([s.e, cut(s, viaA ? 'a' : 'b')], ...chain.reverse());
      const endA = last === this.a[g.e] && Math.abs(cost[last] + part(g, g.da) - end) < 1e-6;
      parts.push([g.e, cut(g, endA ? 'a' : 'b').reverse()]);
    }
    const pts = [], steps = []; let total = 0;
    for (const [e, l] of parts) {
      let d = 0; for (let i = 1; i < l.length; i++) d += dist(l[i - 1], l[i]);
      if (d < .5) continue;
      const nm = this.names[this.name[e]] || '', S = steps.at(-1), hd = bearing(l[0], l.find(p => dist(p, l[0]) > 8) || l.at(-1));
      let turn = S ? ((hd - S.out + 540) % 360) - 180 : 0;
      const out = bearing([...l].reverse().find(p => dist(p, l.at(-1)) > 8) || l[0], l.at(-1));
      if (S && S.name === nm && Math.abs(turn) < 50) { S.len += d; S.out = out; S.stairs ||= !!this.steps[e]; }
      else steps.push({ name: nm, at: total, len: d, out, stairs: !!this.steps[e], turn: !S ? 't_start' : Math.abs(turn) < 35 ? 't_straight' : Math.abs(turn) > 150 ? 't_back' : turn > 0 ? 't_right' : 't_left' });
      pts.push(...(pts.length ? l.slice(1) : l)); total += d;
    }
    if (!pts.length) pts.push({ lat: s.lat, lon: s.lon }, T);
    return { pts, steps, dist: total, mins: Math.max(1, Math.round(total / 1.15 / 60)), stairs: steps.some(x => x.stairs) };
  }
}
/** Progress along a route: metres travelled and metres off the line. */
export function progress(r, p) {
  let best = Infinity, at = 0, run = 0; const k = Math.cos(p.lat * rad) * R;
  for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i], ax = (a.lon - p.lon) * k, ay = (a.lat - p.lat) * R, dx = (b.lon - a.lon) * k, dy = (b.lat - a.lat) * R, l = Math.hypot(dx, dy);
    const t = l ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (l * l))) : 0, d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) { best = d; at = run + t * l; } run += l;
  }
  return { off: best, at, left: run - at };
}
const fold = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7]/g, '').toLowerCase().replace(/ς/g, 'σ');
export function search(pois, q, cat, near, max = 40) {
  const f = fold(q.trim()), r = [];
  for (const p of pois) {
    if (cat && p[2] !== cat) continue; let s = 0;
    if (f) { p.f ??= [fold(p[0]), fold(p[1]), ...(p[1] && ['street', 'area', 'transit'].includes(p[2]) ? [heb(p[1])] : [])]; const i = Math.min(...p.f.map(x => { const j = x.indexOf(f); return j < 0 ? 99 : j === 0 ? 0 : /\s/.test(x[j - 1]) ? 1 : 2; })); if (i === 99) continue; s = p.f.includes(f) ? -3e3 : i * 3e3; }
    r.push([s + (near ? dist(near, { lat: p[3], lon: p[4] }) : 0), p]);
  }
  return r.sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]);
}
/** Finds a position in an Athens Live message, a geo: link or a Google Maps link. */
export function parseLoc(txt) {
  const m = /AL1\|([^|]{0,60})\|(-?\d+\.\d+)\|(-?\d+\.\d+)\|(\d+)\|(\d+)/.exec((() => { try { return decodeURIComponent(txt); } catch { return txt; } })());
  let r = m && { name: m[1], lat: +m[2], lon: +m[3], acc: +m[4], ts: +m[5] * 1000 };
  if (!r) { const g = /(?:geo:|q=|@|ll=|destination=)(-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/.exec(txt); if (g) r = { name: '', lat: +g[1], lon: +g[2], acc: 0, ts: 0 }; }
  return r && Math.abs(r.lat) <= 90 && Math.abs(r.lon) <= 180 && r.ts < Date.now() + 6e5 ? r : null;
}
/** Net balances and the fewest simple transfers to settle them, in EUR. */
export function settle(members, expenses, eur) {
  const b = Object.fromEntries(members.map(m => [m.id, 0]));
  for (const e of expenses) { const v = eur(e); if (v == null || !e.who.length || !(e.by in b)) continue; b[e.by] += v; for (const w of e.who) b[w] -= v / e.who.length; }
  const pos = Object.entries(b).filter(x => x[1] > .005).sort((a, c) => c[1] - a[1]), neg = Object.entries(b).filter(x => x[1] < -.005).sort((a, c) => a[1] - c[1]), out = [];
  for (let i = 0, j = 0; i < pos.length && j < neg.length;) { const v = Math.min(pos[i][1], -neg[j][1]); if (v > .005) out.push({ from: neg[j][0], to: pos[i][0], v }); pos[i][1] -= v; neg[j][1] += v; if (pos[i][1] < .005) i++; if (neg[j][1] > -.005) j++; }
  return out;
}
/** Epoch ms for a wall-clock time in a zone, e.g. ('2026-12-29T12:50', 'Asia/Jerusalem'). */
export function zoned(s, tz) {
  const u = Date.parse(s + 'Z'); if (isNaN(u)) return NaN;
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(u).map(p => [p.type, p.value]));
  return u - (Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute) - u);
}
