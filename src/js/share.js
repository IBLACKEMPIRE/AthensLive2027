// The plan as an ordinary message, for someone who does not use the app.
const W = { trip: ['Our trip to Athens', 'הטיול שלנו באתונה', 'رحلتنا إلى أثينا', 'Το ταξίδι μας στην Αθήνα'], map: ['Map', 'מפה', 'خريطة', 'Χάρτης'] }, LG = ['en', 'he', 'ar', 'el'], LOC = ['en-GB', 'he-IL', 'ar-u-nu-latn', 'el-GR'];
const EMO = { coffee: '☕', utensils: '🍽️', bed: '🛏️', 'car-taxi-front': '🚕', luggage: '🧳', plane: '✈️', house: '🏠', 'paw-print': '🦒', mountain: '⛰️', fish: '🐠', 'ferris-wheel': '🎡', 'cake-slice': '🍰', snowflake: '⛸️', sailboat: '⛵', gift: '🎁', 'tree-pine': '🎄' };
/** days: dates; plan: items; place: id -> place; notes: with the explanations. */
export function dayText({ days, plan, place, lang, notes }) {
  const i = Math.max(0, LG.indexOf(lang)), pick = x => Array.isArray(x) ? x[i] || x[0] : x || '', rtl = i === 1 || i === 2, R = rtl ? '\u200f' : '', out = [];
  for (const d of days) {
    const l = plan.filter(a => a.date === d).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')); if (!l.length) continue;
    out.push(`${R}📅 ${new Intl.DateTimeFormat(LOC[i], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00Z'))}`);
    for (const a of l) {
      const p = place(a.place), x = [`${R}${a.done ? '✅' : EMO[a.icon] || '•'} ${a.time ? `\u2066${a.time}\u2069 ` : ''}${pick(a.title)}`];
      if (p?.eat) x.push(`${R}📍 \u2066${p.addr}\u2069`, `${R}📞 \u2066${p.phone}\u2069`); if (notes && a.note) x.push(R + pick(a.note)); if (p) x.push(`${R}${W.map[i]}: https://maps.google.com/?q=${p.lat},${p.lon}`); out.push(x.join('\n'));
    }
  }
  return `${R}${W.trip[i]}\n\n${out.join('\n\n')}`;
}
