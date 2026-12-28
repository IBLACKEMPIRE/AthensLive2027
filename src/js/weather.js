// Daily forecast for Athens. Sources are tried in order; each returns { src, ts, days: [{ d, c, hi, lo, r, mm }] }.
// c is a WMO weather code, r the chance of rain in % (null when the source has none), mm the expected rain.
const LAT = 37.98, LON = 23.73, TZ = 'Europe/Athens';
export const MET = `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${LAT}&lon=${LON}`;
const OM = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=${encodeURIComponent(TZ)}&forecast_days=10`;
const local = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' });
const code = s => /thunder/.test(s) ? 95 : /snow|sleet/.test(s) ? 73 : /heavyrain/.test(s) ? 65 : /lightrain/.test(s) ? 61 : /rain/.test(s) ? 63 : /^fog/.test(s) ? 45 : /^cloudy/.test(s) ? 3 : /^partly/.test(s) ? 2 : /^fair/.test(s) ? 1 : 0;

export function fromMet(j) {
  const ts = j.properties.timeseries, by = new Map();
  ts.forEach((x, i) => {
    const p = Object.fromEntries(local.formatToParts(new Date(x.time)).map(q => [q.type, q.value])), d = `${p.year}-${p.month}-${p.day}`, h = +p.hour;
    const gap = i + 1 < ts.length ? (new Date(ts[i + 1].time) - new Date(x.time)) / 36e5 : 6, n = gap <= 1 && x.data.next_1_hours || x.data.next_6_hours, long = n === x.data.next_6_hours;
    const o = by.get(d) || { d, first: h, last: h, t: [], mm: 0, r: null, day: [], all: [] }; by.set(d, o); o.last = h; o.t.push(x.data.instant.details.air_temperature);
    if (!n) return; const q = n.details || {}, c = code(n.summary?.symbol_code || '');
    if (long) for (const k of ['air_temperature_max', 'air_temperature_min']) if (isFinite(q[k])) o.t.push(q[k]);
    o.mm += q.precipitation_amount || 0; if (isFinite(q.probability_of_precipitation)) o.r = Math.max(o.r ?? 0, Math.round(q.probability_of_precipitation)); o.all.push(c); if (h >= 7 && h <= 19) o.day.push(c);
  });
  const days = [...by.values()].filter(o => o.last >= 14 && o.all.length).map(o => {
    const l = o.day.length ? o.day : o.all, wet = Math.max(...o.all), n = {}; l.forEach(c => { n[c] = (n[c] || 0) + 1; });
    return { d: o.d, c: o.mm >= 1 ? wet : +Object.entries(n).filter(([c]) => +c < 50).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] || 0, hi: Math.max(...o.t), lo: Math.min(...o.t), r: o.r, mm: Math.round(o.mm * 10) / 10, ...(o.first >= 12 ? { part: true } : {}) };
  });
  if (!days.length) throw new Error('empty'); return { src: 'met', ts: Date.now(), days };
}
export function fromOpenMeteo({ daily: y }) {
  return { src: 'om', ts: Date.now(), days: y.time.map((d, i) => ({ d, c: y.weather_code[i], hi: y.temperature_2m_max[i], lo: y.temperature_2m_min[i], r: y.precipitation_probability_max?.[i] ?? null, mm: y.precipitation_sum?.[i] ?? 0 })) };
}
/** Keeps this morning's figures for a day whose forecast now covers only the evening. */
export function merge(old, now) {
  const days = now.days.map(x => { const o = x.part && old?.days?.find(y => y.d === x.d); const { part, ...y } = x; return o ? { ...o, hi: Math.max(o.hi, x.hi), lo: Math.min(o.lo, x.lo) } : y; }); return { ...now, days };
}
async function get(u) { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
export async function forecast(old) {
  for (const f of [async () => fromMet(await get(MET)), async () => fromOpenMeteo(await get(OM))]) try { return merge(old, await f()); } catch { }
  const w = await get('weather.json'); if (!w?.days?.length || (old && old.ts >= w.ts)) throw new Error('none'); return w;
}
