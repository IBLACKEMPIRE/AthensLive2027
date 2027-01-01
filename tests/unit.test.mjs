import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import zlib from 'node:zlib';
import { Graph, dist, search, parseLoc, settle, zoned, progress } from '../src/js/geo.js';
import { migrate } from '../src/js/store.js'; import { defaults, PLACES, PLAN, TRANSPORT, FESTIVE, CHECK, PHRASES, DATES, MARKETS, TODO } from '../src/js/seed.js'; import { STR } from '../src/js/i18n.js';
const dir = process.env.MAP || '/tmp/map', raw = zlib.gunzipSync(fs.readFileSync(dir + '/graph.bin.gz'));
const g = new Graph(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
// Reference answer: plain Dijkstra between graph nodes.
function dijkstra(a) { const d = new Float64Array(g.n).fill(Infinity), seen = new Uint8Array(g.n); d[a] = 0; for (;;) { let v = -1; for (let i = 0; i < g.n; i++) if (!seen[i] && (v < 0 || d[i] < d[v])) v = i; if (v < 0 || d[v] === Infinity) return d; seen[v] = 1; for (let i = g.off[v]; i < g.off[v + 1]; i++) { const e = g.adj[i], u = g.a[e] === v ? g.b[e] : g.a[e]; d[u] = Math.min(d[u], d[v] + g.len[e] / 10 * (g.steps[e] ? 1.6 : 1)); } } }
test('routes match a reference search and follow streets', () => {
  for (let k = 0; k < 40; k++) {
    const N = 196, a = (k * 37) % N, b = (k * 91 + 13) % N; if (a === b) continue; const r = g.route(g.pt(a), g.pt(b)), ref = dijkstra(a)[b];
    const cost = r.steps.reduce((s, x) => s + x.len * (x.stairs ? 1.6 : 1), 0); assert.ok(Math.abs(cost - ref) < 6, `${cost} vs ${ref}`);
    for (const p of r.pts) assert.ok(g.snap(p, 5), 'point is on a street');
    assert.ok(dist(r.pts[0], g.pt(a)) < 3 && dist(r.pts.at(-1), g.pt(b)) < 3);
  }
});
test('routes between points in the middle of streets', () => {
  const m = (e, f) => { const l = g.line(e); return { lat: l[0].lat + (l.at(-1).lat - l[0].lat) * f, lon: l[0].lon + (l.at(-1).lon - l[0].lon) * f }; };
  const same = g.route(m(3, .2), m(3, .8)); assert.ok(Math.abs(same.dist - g.len[3] / 10 * .6) < 3);
  const back = g.route(m(3, .8), m(3, .2)); assert.ok(Math.abs(back.dist - same.dist) < 1);
  for (let k = 0; k < 30; k++) { const A = m((k * 17) % 364, .3), B = m((k * 53 + 5) % 364, .7), r = g.route(A, B); let s = 0; for (let i = 1; i < r.pts.length; i++) s += dist(r.pts[i - 1], r.pts[i]); assert.ok(Math.abs(s - r.dist) < 2); assert.ok(r.dist >= dist(A, B) - 2); }
});
test('avoids steps when asked, and gives up far from streets', () => {
  const col = 23.722 + 5 * .0013, A = { lat: 37.9665, lon: col }, B = { lat: 37.9775, lon: col };
  assert.ok(g.route(A, B).stairs); const s = g.route({ lat: 37.967, lon: col }, { lat: 37.977, lon: col }, { avoidSteps: true }); assert.equal(s.stairs, false);
  assert.equal(g.route({ lat: 32, lon: 34.8 }, B), null);
});
test('isolated paths never trap a route', () => { const r = g.route(g.pt(0), { lat: 37.9706, lon: 23.7271 }); assert.ok(r && r.dist > 100); });
test('turn directions', () => { const r = g.route({ lat: 37.967, lon: 23.7225 }, { lat: 37.9705, lon: 23.722 + 3 * .0013 }); assert.ok(r.steps.length >= 2); const e = g.route({ lat: 37.967, lon: 23.7225 }, { lat: 37.9695, lon: 23.722 + 2 * .0013 }); assert.ok(['t_left', 't_right'].includes(e.steps[1].turn)); });
test('progress', () => { const r = g.route(g.pt(0), g.pt(30)); assert.ok(progress(r, r.pts[0]).at < 1); assert.ok(progress(r, r.pts.at(-1)).left < 1); });
test('search ignores accents and case', () => { const p = JSON.parse(zlib.gunzipSync(fs.readFileSync(dir + '/pois.json.gz'))); assert.equal(search(p, 'φαρμακειο')[0][1], 'Test Pharmacy'); assert.equal(search(p, 'test cafe')[0][2], 'cafe'); assert.ok(search(p, '', 'pharmacy').length === 1); });
test('received locations', () => { const n = Math.floor(Date.now() / 1000); const r = parseLoc(`x https://a/#loc=${encodeURIComponent(`AL1|Dana|37.97550|23.73480|12|${n}`)}`); assert.equal(r.name, 'Dana'); assert.equal(r.acc, 12); assert.equal(parseLoc('https://maps.google.com/?q=37.9755,23.7348').lat, 37.9755); assert.equal(parseLoc('hello'), null); assert.equal(parseLoc('AL1|a|97.1|23.1|1|1'), null); });
test('settling up', () => { const m = ['a', 'b', 'c'].map(id => ({ id })); const o = settle(m, [{ amount: 90, by: 'a', who: ['a', 'b', 'c'] }, { amount: 30, by: 'b', who: ['a', 'b', 'c'] }], e => e.amount); assert.deepEqual(o.map(x => [x.from, x.to, +x.v.toFixed(2)]), [['c', 'a', 40], ['b', 'a', 10]]); });
test('time zones', () => { assert.equal(zoned('2026-12-29T12:50', 'Asia/Jerusalem'), Date.UTC(2026, 11, 29, 10, 50)); assert.equal(zoned('2027-01-04T09:50', 'Europe/Athens'), Date.UTC(2027, 0, 4, 7, 50)); });
test('trip data checks', () => { assert.throws(() => migrate({})); assert.throws(() => migrate({ app: 'athens-live', v: 9 })); const d = migrate({ app: 'athens-live', v: 1, plan: [{ id: '1', date: 'bad' }], locs: { nobody: { lat: 1, lon: 1 } } }); assert.equal(d.plan.length, 0); assert.deepEqual(d.locs, {}); });
test('every text has four languages, every plan item is valid', () => {
  for (const k in STR) assert.equal(STR[k].filter(Boolean).length, 4, k);
  const four = x => assert.ok(Array.isArray(x) && x.length === 4 && x.every(Boolean), JSON.stringify(x).slice(0, 80));
  for (const p of PLACES) { four(p.name); four(p.info); } for (const p of [...TRANSPORT, ...FESTIVE]) { four(p.name); four(p.text); } CHECK.forEach(four); TODO.forEach(x => { assert.ok(DATES.includes(x[0])); four(x[1]); }); for (const m of MARKETS) { assert.ok(PLACES.some(p => p.id === m.place) || (m.lat && m.name)); if (m.name) four(m.name); if (m.text) four(m.text); } for (const d of DATES) { const T = PLAN.filter(a => a.date === d && a.time).map(a => a.time); assert.deepEqual(T, [...T].sort(), d); assert.equal(new Set(T).size, T.length); } PHRASES.forEach(p => assert.equal(p.length, 6));
  const ids = new Set(PLACES.map(p => p.id)); for (const a of PLAN) { four(a.title); if (a.note) four(a.note); assert.ok(!a.place || ids.has(a.place)); assert.ok(DATES.includes(a.date)); }
});
test('a saved trip loses the Acropolis morning once, and keeps everything else', () => {
  const A = (id, time, title, place = '') => ({ id, date: '2026-12-30', time, title: [title, 'x', 'x', 'x'], place }), x = { app: 'athens-live', v: 1, favs: ['acropolis', 'zoo'], check: [{ id: 'c', title: ['Acropolis tickets booked', 'x', 'x', 'x'] }, { id: 'k', title: 'Mine', done: true }],
    plan: [A('a', '08:00', 'Breakfast'), A('b', '08:50', 'Metro to the Acropolis'), A('c', '09:30', 'Acropolis', 'acropolis'), A('d', '11:30', 'Acropolis Museum', 'acropolis-museum'), A('e', '17:00', 'Christmas Village'), { ...A('f', '10:00', 'x'), title: 'My own' }] };
  const o = migrate(x), day = o.plan.map(a => Array.isArray(a.title) ? a.title[0] : a.title); assert.ok(!day.some(t => /Acropolis/.test(t))); assert.ok(day.includes('My own') && day.includes('Christmas Village')); assert.equal(day.filter(t => /^Breakfast/.test(t)).length, 1); assert.ok(o.plan.some(a => a.place === 'kypseli'));
  assert.deepEqual(o.favs, ['zoo']); assert.deepEqual(o.check.map(c => c.id), ['k', 'call-dinner', 'call-breakfast', 'call-sat', 'book-tuk', 'book-pita', 'buy-cards', 'buy-pita']); assert.equal(migrate(o).plan.length, o.plan.length);
});
test('Hebrew place names, and saved trips switch to Hebrew once', async () => {
  const { heb } = await import('../src/js/hebrew.js'); assert.equal(heb('Ermou'), 'ארמו'); assert.equal(heb('Omonoia Square'), 'כיכר אומוניה'); assert.ok(!/[A-Za-z]/.test(heb('Agiou Konstantinou')));
  const o = migrate({ app: 'athens-live', v: 1, rev: 1, lang: 'en', plan: [{ id: '1', date: '2027-01-03', title: ['SNFCC: x', 'ב־SNFCC', 'x', 'x'] }] }); assert.equal(o.lang, 'he'); assert.equal(o.plan[0].title[1], 'במרכז ניארכוס'); assert.equal(migrate({ ...o, lang: 'el' }).lang, 'el');
  assert.equal(search([['Ερμού', 'Ermou', 'street', 37.97, 23.73, '', '']], 'ארמו').length, 1);
});
test('every place in the plan has a description, and a video unless it is the airport', async () => {
  const { ABOUT } = await import('../src/js/about.js'); for (const p of PLACES) { const b = ABOUT[p.id]; assert.ok(b, p.id); for (const x of [b.a, b.k]) assert.ok(x.length === 4 && x.every(Boolean), p.id); if (b.v) assert.match(b.v[0], /^[\w-]{11}$/); }
  for (const a of PLAN) if (a.place && !['airport', 'planetarium', 'aquarium', 'illusions', 'santa-park', 'garden-play', 'motor', 'cook'].includes(a.place)) assert.ok(ABOUT[a.place].v, a.place);
});
test('weather: hourly and six-hourly steps become days', async () => {
  const { fromMet, fromOpenMeteo, merge } = await import('../src/js/weather.js'); const at = (time, T, one, six) => ({ time, data: { instant: { details: { air_temperature: T } }, ...(one ? { next_1_hours: { summary: { symbol_code: one[0] }, details: { precipitation_amount: one[1] } } } : {}), ...(six ? { next_6_hours: { summary: { symbol_code: six[0] }, details: { precipitation_amount: six[1], ...(six[2] ? { air_temperature_max: six[2] } : {}) } } } : {}) } });
  const w = fromMet({ properties: { timeseries: [at('2027-01-03T10:00:00Z', 13, ['fair_day', .2], ['rain', 9]), at('2027-01-03T11:00:00Z', 14, ['fair_day', .1], ['rain', 9]), at('2027-01-03T12:00:00Z', 14.7, null, ['lightrainshowers_day', 1.1, 15.5]), at('2027-01-03T22:00:00Z', 12, null, ['heavyrain', 15]), at('2027-01-04T06:00:00Z', 11, null, ['rain', 4]), at('2027-01-04T12:00:00Z', 12.4, null, ['rain', 5])] } });
  assert.deepEqual(w.days.map(x => [x.d, x.mm, x.hi, x.lo, x.c]), [['2027-01-03', 1.4, 15.5, 13, 61], ['2027-01-04', 24, 12.4, 11, 65]]); assert.equal(w.days[0].part, true);
  const m = merge({ days: [{ d: '2027-01-03', hi: 17, lo: 8, c: 1, mm: 0, r: 5 }] }, w); assert.equal(m.days[0].lo, 8); assert.equal(m.days[0].hi, 17);
  assert.throws(() => fromOpenMeteo({ error: true, reason: 'Daily API request limit exceeded.' }));
});
test('a day becomes stops and hops', async () => {
  const { dayStops, dayLegs, gmapsDay } = await import('../src/js/tour.js'); const at = { a: { id: 'a', lat: 37.9755, lon: 23.7348 }, b: { id: 'b', lat: 37.9766, lon: 23.73 }, far: { id: 'far', lat: 37.9364, lon: 23.9445 } }, place = id => at[id], hotel = { lat: 37.985, lon: 23.727 };
  const s = dayStops([{ time: '09:00', icon: 'coffee' }, { time: '10:00', icon: 'x', place: 'a' }, { time: '11:00', icon: 'x', place: 'a' }, { time: '14:00', icon: 'bed' }, { time: '16:30', icon: 'car-taxi-front' }, { time: '17:00', icon: 'x', place: 'b' }], hotel, place);
  assert.deepEqual(s.map(x => x.hotel ? 'H' : x.id + x.n), ['H', 'a1', 'H', 'b2', 'H']); assert.equal(s[1].items.length, 2); assert.equal(s[1].time, '10:00'); assert.equal(s.at(-1).end, true);
  assert.deepEqual(dayLegs(s, null).map(l => l.ride), [false, false, true, false]);
  const out = dayStops([{ time: '05:00', icon: 'bed' }, { time: '05:45', icon: 'car-taxi-front', place: 'far' }, { time: '06:50', icon: 'luggage', place: 'far' }], hotel, place, { departure: true }); assert.deepEqual(out.map(x => x.time), ['05:00', '06:50']); assert.equal(dayLegs(out, null)[0].ride, true);
  assert.match(gmapsDay(s), /origin=37\.98500,23\.72700&destination=37\.98500,23\.72700&waypoints=/); assert.equal(dayStops([], {}, place).length, 0);
});
test('taxi fares follow the official tariff and links carry the trip', async () => {
  const { fare, cars, uber, AIRPORT } = await import('../src/js/ride.js'), a = { lat: 37.985, lon: 23.727 }, b = { lat: 38.0011, lon: 23.7382, name: 'Open Market, Athens' };
  assert.deepEqual(fare(AIRPORT, a), { lo: 50, hi: 50, flat: true }); assert.equal(fare(a, AIRPORT, true).lo, 65); const f = fare(a, b), n = fare(a, b, true); assert.ok(f.lo === 4 && f.hi > f.lo && f.hi < 9 && n.hi >= f.hi); const z = fare(a, { lat: 37.9812, lon: 23.9074 }); assert.ok(!z.flat && z.lo > 15 && z.hi < 40);
  assert.deepEqual([1, 4, 5, 6, 9].map(cars), [1, 1, 2, 2, 3]); assert.match(uber(null, b), /pickup=my_location&dropoff\[latitude\]=38.0011&dropoff\[longitude\]=23.7382&dropoff\[nickname\]=Open%20Market%2C%20Athens$/);
});
test('booking list is complete in every language', async () => {
  const { BEFORE, FOOD, NOBOOK } = await import('../src/js/before.js'); for (const x of [...BEFORE.flatMap(b => [b.name, b.when, b.text]), ...FOOD.flatMap(f => [f.area, f.text]), NOBOOK]) assert.ok(x.length === 4 && x.every(Boolean)); assert.equal(new Set(BEFORE.map(b => b.id)).size, BEFORE.length);
});
test('airport ride: totals, trains and the saved plan', async () => {
  const { options, trains } = await import('../src/js/airport.js'), { update } = await import('../src/js/seed.js'), v = o => Object.fromEntries(o.map(x => [x.id, x.v]));
  assert.deepEqual(v(options(6)), { metro: 96, bus: 80.4, van: 164, taxi: 200 }); assert.equal(v(options(6, 2)).metro, 64); assert.equal(v(options(6, 2)).taxi, 200);
  assert.deepEqual(trains('15:45'), ['15:46', '16:22', '16:58']); assert.equal(trains('06:00')[0], '06:10'); assert.deepEqual(trains('23:30'), ['23:34']);
  const o = update({ plan: [{ id: 'x', date: '2026-12-29', time: '16:10', icon: 'car-taxi-front', title: ['Transfer to the hotel'], done: true }], check: [], favs: [] }, 2); assert.equal(o.plan[0].go, 'airport'); assert.equal(o.plan[0].time, '16:10'); assert.equal(o.plan[0].done, true); assert.equal(o.rev, 15);
});
test('walking rows: when to leave, and none after a taxi', async () => {
  const { dayStops, dayLegs, hops } = await import('../src/js/tour.js'), at = { a: { id: 'a', lat: 37.9755, lon: 23.7348 }, b: { id: 'b', lat: 37.9766, lon: 23.73 } }, hotel = { lat: 37.985, lon: 23.727 };
  const l = [{ id: '1', time: '10:00', icon: 'x', place: 'a' }, { id: '2', time: '12:00', icon: 'car-taxi-front' }, { id: '3', time: '12:30', icon: 'x', place: 'b' }, { id: '4', time: '19:30', icon: 'luggage' }], s = dayStops(l, hotel, i => at[i]), m = hops(l, s, dayLegs(s, null));
  assert.deepEqual(Object.keys(m).sort(), ['1', '4']); const [h, x] = m['1'].leave.split(':').map(Number), w = 600 - h * 60 - x; assert.ok(w >= m['1'].mins + 5 && w < m['1'].mins + 10); assert.equal(m['4'].to.hotel, true);
});
test('group: sealed messages, newest change wins, bad data ignored', async () => {
  const { open, newKey, isKey, changes, merge, flat } = await import('../src/js/sync.js'), { defaults } = await import('../src/js/seed.js'), k = newKey(), a = await open(k), b = await open(k), x = await open(newKey()); assert.ok(isKey(k)); assert.notEqual(a.pk, x.pk); assert.equal(a.pk, b.pk); const ev = await a.event('hi', 'd1', 1800000000); assert.match(ev.id, /^[0-9a-f]{64}$/); assert.match(ev.sig, /^[0-9a-f]{128}$/); assert.deepEqual(ev.tags[0], ['d', 'd1']);
  const m = { id: 'abc', text: 'שלום '.repeat(20), n: Array.from({ length: 2500 }, () => Math.random()) }, parts = await a.seal(m); assert.ok(parts.length > 1 && parts.every(p => p.length < 13000)); const raw = parts.map(p => p.split('.')[3]).join(''); assert.deepEqual(await b.unseal(raw), m); await assert.rejects(x.unseal(raw)); await assert.rejects(b.unseal('A' + raw.slice(1, -9) + 'AAAAAAAAA'));
  const s1 = defaults(), s2 = structuredClone(s1), f1 = { base: flat(s1), t: {} }, f2 = { base: flat(s2), t: {} }, id = s1.plan[0].id, now = Date.now(); assert.equal(changes(s1, f1, now).length, 0);
  s1.plan[0].done = true; const o1 = changes(s1, f1, now); assert.equal(o1.length, 1); assert.equal(merge(s2, f2, o1), 1); assert.equal(s2.plan.find(p => p.id === id).done, true); assert.equal(changes(s2, f2, now + 1).length, 0);
  assert.equal(merge(s2, f2, [[`plan/${id}`, now - 5, { ...s1.plan[0], done: false }]]), 0); s2.plan = s2.plan.filter(p => p.id !== id); assert.equal(merge(s1, f1, changes(s2, f2, now + 9)), 1); assert.ok(!s1.plan.some(p => p.id === id));
  assert.equal(merge(s1, f1, [['me/x', now + 20, 'z'], ['plan/<b>', now + 20, {}], ['plan/ok', now + 20, { id: 'other' }], ['o/hotel', now + 20, null], ['plan/far', now + 9e9, { id: 'far' }]]), 0);
});

test('album: capture time from photos and videos, wherever the camera clock was', async () => {
  const { exifDate, mp4Date, isAt, crc32, zip } = await import('../src/js/media.js'), rd = f => new Uint8Array(fs.readFileSync(new URL('./media/' + f, import.meta.url)));
  assert.equal(exifDate(rd('p1.jpg')), '2026-12-29T16:10:05'); assert.equal(exifDate(rd('p5.jpg')), '2026-12-30T11:00:00'); assert.equal(exifDate(rd('p7.jpg')), '');
  const mp4 = f => { const u = rd(f); return mp4Date(u.length, async (a, b) => u.slice(a, b)); }; assert.equal(await mp4('v1.mp4'), '2026-12-30T14:00:00'); assert.equal(await mp4('v2.mp4'), '2026-12-31T20:15:00'); assert.equal(await mp4('p1.jpg'), '');
  assert.ok(isAt('2026-12-30T14:00:00') && !isAt('2026-13-30T14:00:00') && !isAt('x')); assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const z = new Uint8Array(await (await zip([{ name: 'א/1.txt', blob: new Blob(['hello']), at: '2026-12-30T14:00:00' }])).arrayBuffer()), { unzipSync } = await import('fflate'); assert.equal(new TextDecoder().decode(unzipSync(z)['א/1.txt']), 'hello');
});
test('album: entries from other phones are checked before they are kept', async () => {
  const { okItem, newKey } = await import('../src/js/sync.js'), h = 'a'.repeat(64), p = { at: '2026-12-30T14:00:00', k: newKey(), tp: [h], fp: [h], ty: 'image/jpeg' };
  assert.ok(okItem('photos', p)); for (const x of [{ ...p, fp: ['../x'] }, { ...p, ty: 'text/html' }, { ...p, at: '"><b>' }, { ...p, k: 'x' }, { ...p, tp: undefined }]) assert.ok(!okItem('photos', x)); assert.ok(!okItem('shared', { k: p.k, fp: [h], name: 'a', type: '"x' }));
});

test('manager rules and phone numbers', async () => {
  const { may, normPhone, normCode, doorKey } = await import('../src/js/sync.js'), a = { id: 'm2' }, p = { id: 'x', title: ['a'], time: '10:00', done: false };
  assert.ok(may('plan', 'x', { ...p, done: true }, p, a)); assert.ok(!may('plan', 'x', { ...p, time: '11:00' }, p, a)); assert.ok(!may('plan', 'x', null, p, a)); assert.ok(!may('plan', 'y', p, undefined, a)); for (const l of ['flights', 'members', 'shared']) assert.ok(!may(l, 'x', {}, {}, a)); assert.ok(!may('o', 'hotel', {}, {}, a));
  assert.ok(may('photos', 'x', { by: 'm2' }, undefined, a) && may('photos', 'x', null, { by: 'm2' }, a) && !may('photos', 'x', null, { by: 'm3' }, a) && !may('photos', 'x', { by: 'm3' }, undefined, a)); assert.ok(may('plan', 'x', null, p, { mgr: 1 }) && may('plan', 'x', null, p, null));
  for (const x of ['050-1234567', '+972 50 123 4567', '00972501234567', '972501234567']) assert.equal(normPhone(x), '972501234567'); assert.equal(normPhone('123'), ''); assert.equal(await doorKey('0501234567', 'abcde-23456'), await doorKey('+972501234567', 'ABCDE 23456')); assert.notEqual(await doorKey('0501234567', 'ABCDE23456'), await doorKey('0501234568', 'ABCDE23456')); assert.equal(normCode(' ab-c1 '), 'ABC1');
});

test('an empty value does not bounce between phones', async () => { const { flat, changes, merge } = await import('../src/js/sync.js'), a = defaults(), b = structuredClone(a), fa = { base: {}, t: {} }, fb = { base: {}, t: {} }; const o = changes(a, fa, 1000); merge(b, fb, o); assert.equal(changes(b, fb, 2000).length, 0); assert.equal(changes(a, fa, 3000).length, 0); });

test('restaurants: opening hours and order', async () => {
  const { hours: o, near } = await import('../src/js/food.js'), H = 60; assert.deepEqual(o('Mo-Su 12:00-24:00', 2, 19 * H), { open: true, till: '00:00' }); assert.deepEqual(o('Mo-Sa 12:00-01:00; Su off', 0, 20), { open: true, till: '01:00' }); assert.equal(o('Mo-Sa 12:00-01:00; Su off', 0, 19 * H).open, false); assert.deepEqual(o('Tu,Th 13:00-16:00,19:00-23:00', 2, 17 * H), { open: false, from: '19:00' }); assert.equal(o('24/7', 1, 5).open, true); assert.equal(o('sunset-02:00', 1, 5), null); assert.equal(o('', 1, 5), null); assert.equal(o('Mo-Su,PH 11:00-23:00; Dec 25 off', 1, 700), null); assert.equal(o('Mo-Su,PH 11:00-23:00', 1, 700).open, true); assert.equal(o('Fr-Mo 10:00-12:00', 0, 660).open, true); assert.equal(o('Fr-Mo 10:00-12:00', 3, 660).open, false);
  const l = [{ n: 'A', la: 37.9851, lo: 23.7273, h: 'Mo-Su 08:00-10:00' }, { n: 'Taverna B', la: 37.9860, lo: 23.7273, c: 'greek', h: 'Mo-Su 12:00-23:00', t: 'c' }, { n: 'Pizza', la: 37.9855, lo: 23.7273, c: 'pizza' }], at = { lat: 37.9847, lon: 23.7273 }, r = near(l, at, 'all', false, { day: 2, min: 1140 }); assert.equal(r.top[0].n, 'Taverna B'); assert.ok(!r.top.some(x => x.n === 'A')); assert.deepEqual(r.all.map(x => x.n), ['A', 'Pizza', 'Taverna B']); assert.equal(near(l, at, 'pizza', false, { day: 2, min: 1140 }).n, 1); assert.equal(near(l, at, 'all', true, { day: 2, min: 1140 }).n, 1);
});

test('no walk reaches the limit: metro or taxi instead, with holiday rules', async () => {
  const { dayLegs, groups } = await import('../src/js/tour.js'), { ride, rules } = await import('../src/js/metro.js'), H = { lat: 37.9847, lon: 23.7273, hotel: true }, syn = { id: 's', lat: 37.9755, lon: 23.7348, time: '18:30' }, erm = { id: 'e', lat: 37.9766, lon: 23.73, time: '19:00' }, lyc = { id: 'lycabettus', lat: 37.9819, lon: 23.7431, time: '10:00' }, st = [H, syn, erm, { ...H, end: true }];
  const l = dayLegs(st, null, false, { limit: 15, date: '2026-12-29' }); assert.equal(l[0].metro.legs[0].line, 2); assert.equal(l[0].metro.legs[0].to, 'syn'); assert.ok(l[1].mins < 15 && !l[1].metro); for (const x of l) if (x.metro) assert.ok(x.metro.walk1 < 15 && x.metro.walk2 < 15); else if (!x.ride) assert.ok(x.mins < 15); assert.deepEqual(groups(st, l).map(g => g.stops.length).slice(0, 2), [1, 2]);
  assert.ok(dayLegs([H, lyc], null, false, { limit: 15 })[0].ride); const ny = dayLegs([H, { ...syn, time: '22:00' }, { ...H, end: true }], null, false, { limit: 15, date: '2026-12-31' }); assert.equal(ny[0].metro.legs[0].to, 'pan'); assert.ok(ny[1].ride); assert.equal(rules('2026-12-31', '23:30', ''), null); assert.equal(ride('omo', 'ker').legs.length, 2); assert.equal(ride('omo', 'vic').legs[0].dir, 1);
});

test('every meal has a place, own choices stay, no long walk to a meal', async () => {
  const { EATS, MEALS } = await import('../src/js/meals.js'), { update } = await import('../src/js/seed.js'), o = defaults(), old = { ...o, rev: 3, plan: o.plan.map((a, i) => ({ ...a })), check: [] }; const mk = (date, en, place = '', time = '13:00') => ({ id: date + en, date, time, icon: 'utensils', title: [en, en, en, en], place, note: '', done: false }); assert.equal(o.plan.filter(a => String(a.place).startsWith('eat-')).length, MEALS.length - 1); old.plan = [...MEALS.map(m => mk(m[0], m[1], '', m[4] || '13:00')), { ...mk('2027-01-01', 'x'), id: 'own', title: 'Our own dinner' }, mk('2027-01-02', 'Breakfast')]; update(old, 3); assert.equal(old.rev, 15); assert.equal(old.plan.filter(a => a.place.startsWith('eat-')).length, MEALS.length - 1); assert.equal(old.plan.find(a => a.id === 'own').title, 'Our own dinner'); assert.equal(old.check.length, 7); const again = structuredClone(old); update(again, 15); assert.deepEqual(again, old);
  for (const e of EATS) { assert.match(e.phone, /^\+30\d{10}$/); assert.match(e.alt[1], /^\+30\d{10}$/); assert.equal(e.order.length, 4); assert.ok(e.name[1]); }
});
test('easy days: by taxi to the door, no walk of 5 minutes, own changes and ticks stay', async () => {
  const { update } = await import('../src/js/seed.js'), { EATS } = await import('../src/js/meals.js'), { dayStops, dayLegs } = await import('../src/js/tour.js'), P = id => PLACES.find(p => p.id === id) || EATS.find(p => p.id === id), o = defaults(), H = { lat: 37.984, lon: 23.728 }; assert.equal(o.maxWalk, 5);
  for (const a of o.plan) assert.ok(!a.place || P(a.place), a.place); for (const p of ['garden-play', 'monastiraki', 'cook', 'syntagma']) assert.ok(o.plan.some(a => a.date > '2026-12-31' && a.place === p), p); assert.ok(!o.plan.some(a => ['planetarium', 'eat-roof', 'eat-gazohori', 'xmas-factory', 'zoo', 'aquarium', 'santa-park'].includes(a.place)));
  for (const d of ['2027-01-01', '2027-01-02', '2027-01-03']) { const l = o.plan.filter(a => a.date === d).sort((a, b) => a.time.localeCompare(b.time)); for (const g of dayLegs(dayStops(l, H, P), null, false, { date: d, limit: 5 })) assert.ok(!g.metro && (g.ride || g.mins < 5)); }
  const x = { plan: [{ id: 'a', date: '2027-01-02', time: '10:15', title: ['Attica Zoological Park', '', '', ''], place: 'zoo', done: true }, { id: 'b', date: '2027-01-01', time: '12:15', title: ['Stroll through Monastiraki and Plaka', '', '', ''], place: 'monastiraki' }, { id: 'c', date: '2027-01-01', time: '12:20', title: 'Ours', place: '' }], check: [], favs: [] }; update(x, 5); const ids = x.plan.map(a => a.id); assert.ok(ids.includes('a') && ids.includes('c') && !ids.includes('b')); assert.equal(new Set(ids).size, ids.length); assert.ok(ids.includes('m-pita') && !ids.includes('n-santa')); assert.equal(x.plan[0].place, 'zoo');
});
test('album: time from the file name when the camera data is gone', async () => {
  const { nameDate: n, taken, xmpDate, serial } = await import('../src/js/media.js'), rd = f => fs.readFileSync(new URL('./media/' + f, import.meta.url)), F = (b, name, type = 'image/jpeg', mod = Date.UTC(2026, 11, 30, 20)) => new File([b], name, { type, lastModified: mod });
  for (const [f, at, est] of [['20261230_143512.jpg', '2026-12-30T14:35:12'], ['IMG_20261230_143512_1.jpg', '2026-12-30T14:35:12'], ['PXL_20261230_123512123.jpg', '2026-12-30T14:35:12'], ['Screenshot_20261230-143512_Maps.png', '2026-12-30T14:35:12'], ['1798634112000.jpg', '2026-12-30T14:35:12'], ['WhatsApp Image 2026-12-30 at 2.35.12 PM.jpeg', '2026-12-30T14:35:12', 1], ['photo_2026-12-30_14-35-12.jpg', '2026-12-30T14:35:12', 1], ['IMG-20261230-WA0007.jpg', '2026-12-30T12:00:07', 1]]) { const r = n(f); assert.equal(r?.at, at, f); assert.equal(r.est, est, f); }
  for (const f of ['1000012345.jpg', 'IMG_1234.HEIC', 'image.jpg', '20991230_143512.jpg', '']) assert.equal(n(f), null, f);
  assert.deepEqual(await taken(F(rd('p1.jpg'), '20250101_000000.jpg')), { at: '2026-12-29T16:10:05' }); assert.equal((await taken(F(rd('p7.jpg'), '20261230_091500.jpg'))).at, '2026-12-30T09:15:00');
  const wa = await taken(F(rd('p7.jpg'), 'IMG-20261230-WA0001.jpg')); assert.deepEqual([wa.at, wa.est], ['2026-12-30T22:00:00', 1]); assert.equal((await taken(F(rd('v1.mp4'), '20261230_135800.mp4', 'video/mp4'))).at, '2026-12-30T13:58:00');
  assert.equal(xmpDate(new TextEncoder().encode('<x photoshop:DateCreated="2026-12-30T14:35:12+01:00">')), '2026-12-30T15:35:12'); assert.equal(xmpDate(new TextEncoder().encode('<xmp:CreateDate>2026-12-30T14:35:12</xmp:CreateDate>')), '2026-12-30T14:35:12'); assert.ok(serial('IMG_0010.jpg') > serial('IMG_0009.jpg'));
});
