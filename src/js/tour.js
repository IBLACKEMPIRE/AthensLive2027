// The stops of one day, in order, and how to get from each to the next.
import { dist } from './geo.js';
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
    const p = place(a.place), here = p ? { lat: p.lat, lon: p.lon, id: p.id } : home && (a.icon === 'bed' || (a.icon === 'luggage' && !arrival && !departure)) ? home : null;
    if (/^car-taxi/.test(a.icon)) { taxi = true; if (here) add(here); continue; }
    if (here) add(here, a);
  }
  if (home && !departure && out.length) { const was = out.length; add(home); if (out.length > was) out.at(-1).end = true; }
  let n = 0; for (const s of out) if (!s.hotel) s.n = ++n;
  return out;
}
/** Walks follow real streets when a network is given. Long hops, and hops the plan makes by taxi, are drawn as a dashed line. */
export function dayLegs(stops, graph, avoidSteps) {
  return stops.slice(1).map((b, i) => {
    const a = stops[i], direct = dist(a, b), ride = b.ride || direct > 2000, r = !ride && graph ? graph.route(a, b, { avoidSteps }) : null;
    return { i, ride, color: COLORS[i % COLORS.length], dist: r ? r.dist : direct, mins: r ? r.mins : ride ? null : Math.max(1, Math.round(direct * 1.3 / 69)), exact: !!r, pts: r ? r.pts : [a, b] };
  });
}
export const gmapsDay = stops => { const q = s => `${s.lat.toFixed(5)},${s.lon.toFixed(5)}`, mid = stops.slice(1, -1).slice(0, 9); return `https://www.google.com/maps/dir/?api=1&origin=${q(stops[0])}&destination=${q(stops.at(-1))}${mid.length ? '&waypoints=' + mid.map(q).join('%7C') : ''}`; };
const MOVE = /^(car-taxi|train-front|bus$)/, clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/** How to reach each item of the plan from the stop before it: item id (or 'end') -> leg, target and when to leave. Leaving time keeps 5 spare minutes and is rounded down to 5. */
export function hops(list, stops, legs) {
  const out = {};
  legs.forEach((l, i) => {
    const to = stops[i + 1], a = to.items[0], k = a ? list.findIndex(x => x.id === a.id) : list.length;
    if (!a && !to.end) return; if (l.ride && list.slice(stops[i].items.length ? list.findIndex(x => x.id === stops[i].items.at(-1).id) + 1 : 0, k + 1).some(x => MOVE.test(x.icon))) return;
    const [h, m] = (a?.time || '').split(':').map(Number), at = h * 60 + m - (l.mins || 0) - 5;
    out[a ? a.id : 'end'] = { ...l, to, leave: a?.time && l.mins && at > 0 ? clock(Math.floor(at / 5) * 5) : '' };
  });
  return out;
}
