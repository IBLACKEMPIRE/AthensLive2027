// The stops of one day, in order, and how to get from each to the next.
import { dist } from './geo.js'; import { trip, rules, ST } from './metro.js';
export const COLORS = ['#C4212F', '#0B7A75', '#B8860B', '#6A3FB5', '#0077B6', '#D2601A'];
/** list: the day's plan in time order. Items without a place are skipped; a rest means the hotel. Days start and end at the hotel, except arrival and departure. */
export function dayStops(list, hotel, place, { arrival, departure } = {}) {
  const home = isFinite(hotel?.lat) && hotel.lat ? { lat: hotel.lat, lon: hotel.lon, hotel: true } : null, out = []; let taxi = false;
  const add = (at, a) => {
    const prev = out.at(-1);
    if (prev && dist(prev, at) < 60) { if (a && !prev.hotel) prev.items.push(a); if (a && !prev.time) prev.time = a.time || ''; }
    else out.push({ ...at, time: a?.time || '', items: a ? [a] : [], ride: taxi });
    taxi = false;
  };
  if (home && !arrival) add(home);
  for (const a of list) {
    const p = place(a.place), here = p ? { lat: p.lat, lon: p.lon, id: p.id } : home && (a.icon === 'bed' || a.id === 'm-coin' || (a.icon === 'luggage' && !arrival && !departure)) ? home : null;
    if (/^car-taxi/.test(a.icon)) { taxi = true; if (here) add(here); continue; }
    if (here) add(here, a);
  }
  if (home && !departure && out.length) { const was = out.length; add(home); if (out.length > was) out.at(-1).end = true; }
  let n = 0; for (const s of out) if (!s.hotel) s.n = ++n;
  return out;
}
/** Walks follow real streets when a network is given. A walk that would take `limit` minutes or more becomes a metro ride, or a taxi when the metro does not help. */
export function dayLegs(stops, graph, avoidSteps, { limit = 15, date = '' } = {}) {
  const foot = (a, b) => { const r = graph ? graph.route(a, b, { avoidSteps }) : null; return r || { dist: dist(a, b) * 1.3, mins: Math.max(1, Math.round(dist(a, b) * 1.3 / 69)), rough: true, pts: [a, b] }; };
  return stops.slice(1).map((b, i) => {
    const a = stops[i], direct = dist(a, b), base = { i, color: COLORS[i % COLORS.length] }, cab = x => ({ ...base, ride: true, dist: direct, mins: null, exact: false, pts: [a, b], ...x }); if (b.ride || direct > 6000 || a.id === 'lycabettus' || b.id === 'lycabettus') return cab(); // a steep hill: never on foot
    const w = direct < 3200 ? foot(a, b) : null; if (w && w.mins < limit) return { ...base, ride: false, dist: w.rough ? direct : w.dist, mins: w.mins, exact: !w.rough, pts: w.pts };
    if (limit <= 5) return cab(w ? { onFoot: w.mins } : {}); // easy days: a car to the door, no metro stairs
    const shut = rules(date, b.time ? '' : a.time, b.time), m = shut && trip(a, b, (x, y) => foot(x, y).mins, limit, shut), on = w ? { onFoot: w.mins } : {}; if (!m) return cab(on);
    const at = k => ({ lat: ST[k][0], lon: ST[k][1] }); return { ...base, ride: false, metro: m, ...on, dist: direct, walkDist: m.walk * 69, mins: m.mins, exact: false, pts: [a, at(m.legs[0].from), ...m.legs.map(h => at(h.to)), b] };
  });
}
/** Stops that are close together on foot belong to one group; a ride starts the next one. */
export function groups(stops, legs) { const out = [{ stops: [stops[0]], walk: 0, via: null }]; legs.forEach((l, i) => { const s = stops[i + 1]; if (l.ride || l.metro) out.push({ stops: [s], walk: 0, via: l }); else { out.at(-1).stops.push(s); out.at(-1).walk += l.mins; } }); return out; }
export const gmapsDay = stops => { const q = s => `${s.lat.toFixed(5)},${s.lon.toFixed(5)}`, mid = stops.slice(1, -1).slice(0, 9); return `https://www.google.com/maps/dir/?api=1&origin=${q(stops[0])}&destination=${q(stops.at(-1))}${mid.length ? '&waypoints=' + mid.map(q).join('%7C') : ''}`; };
const MOVE = /^(car-taxi|train-front|bus$)/, clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/** How to reach each item of the plan from the stop before it: item id (or 'end') -> leg, target and when to leave. Leaving time keeps 5 spare minutes and is rounded down to 5. */
export function hops(list, stops, legs) {
  const out = {};
  legs.forEach((l, i) => {
    const to = stops[i + 1], a = to.items[0], k = a ? list.findIndex(x => x.id === a.id) : list.length;
    if (!a && !to.end) return; if ((l.ride || l.metro) && list.slice(stops[i].items.length ? list.findIndex(x => x.id === stops[i].items.at(-1).id) + 1 : 0, k + 1).some(x => MOVE.test(x.icon))) return;
    const [h, m] = (a?.time || '').split(':').map(Number), at = h * 60 + m - (l.mins || 0) - 5;
    out[a ? a.id : 'end'] = { ...l, to, leave: a?.time && l.mins && at > 0 ? clock(Math.floor(at / 5) * 5) : '' };
  });
  return out;
}
