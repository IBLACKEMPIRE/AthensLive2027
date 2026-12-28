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
    const p = place(a.place), here = p ? { lat: p.lat, lon: p.lon, id: p.id } : home && a.icon === 'bed' ? home : null;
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
