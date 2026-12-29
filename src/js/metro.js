// Central stations of the Athens metro, so that a long walk becomes a short ride. Positions: OpenStreetMap.
import { dist } from './geo.js';
export const ST = {
  thi: [37.97677, 23.72033, ['Thiseio', 'תיסיו', 'ثيسيو', 'Θησείο']], mon: [37.9761, 23.72563, ['Monastiraki', 'מונסטיראקי', 'موناستيراكي', 'Μοναστηράκι']], omo: [37.98437, 23.72768, ['Omonia', 'אומוניה', 'أومونيا', 'Ομόνοια']], vic: [37.99307, 23.73027, ['Victoria', 'ויקטוריה', 'فيكتوريا', 'Βικτώρια']], att: [37.99952, 23.72284, ['Attiki', 'אטיקי', 'أتيكي', 'Αττική']],
  met: [37.98585, 23.72138, ['Metaxourgeio', 'מטקסורגיו', 'ميتاكسورغيو', 'Μεταξουργείο']], pan: [37.98036, 23.73302, ['Panepistimio', 'פנפיסטימיו', 'بانيبيستيميو', 'Πανεπιστήμιο']], syn: [37.9755, 23.7354, ['Syntagma', 'סינטגמה', 'سينتاغما', 'Σύνταγμα']], akr: [37.96886, 23.72953, ['Akropoli', 'אקרופולי', 'أكروبولي', 'Ακρόπολη']],
  ker: [37.97874, 23.71096, ['Kerameikos', 'קרמיקוס', 'كيراميكوس', 'Κεραμεικός']], eva: [37.97613, 23.7471, ['Evangelismos', 'אוונגליסמוס', 'إيفانغيليسموس', 'Ευαγγελισμός']],
};
/** gap: minutes to the next station. ends: what the signs say in each direction. */
export const LINES = { 1: { s: ['thi', 'mon', 'omo', 'vic', 'att'], ends: ['Piraeus', 'Kifissia'], el: ['Πειραιάς', 'Κηφισιά'] }, 2: { s: ['att', '', 'met', 'omo', 'pan', 'syn', 'akr'], ends: ['Anthoupoli', 'Elliniko'], el: ['Ανθούπολη', 'Ελληνικό'] }, 3: { s: ['ker', 'mon', 'syn', 'eva'], ends: ['Dimotiko Theatro', 'Airport'], el: ['Δημοτικό Θέατρο', 'Αεροδρόμιο'] } };
const hop = (l, a, b) => { const s = LINES[l].s, i = s.indexOf(a), j = s.indexOf(b); return i < 0 || j < 0 || i === j ? null : { line: +l, from: a, to: b, n: Math.abs(i - j), dir: j > i ? 1 : 0 }; };
/** The quickest ride between two stations with at most one change. 2 min a station, 5 for the first train, 5 for a change. */
export function ride(a, b) {
  const o = []; for (const l in LINES) { const h = hop(l, a, b); if (h) o.push([h]); } for (const l in LINES) for (const m in LINES) if (l !== m) for (const c of LINES[l].s) if (c && c !== a && c !== b) { const x = hop(l, a, c), y = hop(m, c, b); if (x && y) o.push([x, y]); }
  return o.map(legs => ({ legs, mins: legs.reduce((t, h) => t + h.n * 2 + 5, 0) })).sort((x, y) => x.mins - y.mins)[0] || null;
}
/** Best metro trip between two places, or null. walk(a, b) gives minutes on foot. No single walk may reach the limit. */
export function trip(a, b, walk, limit, shut = []) {
  const close = p => Object.entries(ST).filter(([k, s]) => !shut.includes(k) && dist(p, { lat: s[0], lon: s[1] }) < limit * 75).map(([k, s]) => ({ k, m: walk(p, { lat: s[0], lon: s[1] }) })).filter(x => x.m < limit), A = close(a), B = close(b); let best = null;
  for (const x of A) for (const y of B) { if (x.k === y.k) continue; const r = ride(x.k, y.k); if (!r) continue; const w = x.m + y.m, cost = r.mins + w * 1.6; if (!best || cost < best.cost) best = { cost, legs: r.legs, walk1: x.m, walk2: y.m, walk: w, mins: r.mins + w }; }
  return best;
}
/** Stations and hours to avoid: trains stop early on 31 December, and Syntagma can be closed for the concert. */
export const rules = (date, leave, arrive) => { const t = leave || arrive || '12:00'; if (t < '06:00') return null; if (date?.endsWith('-12-31')) { if (leave && leave >= '21:30') return null; if (t >= '18:00') return ['syn']; } return []; };
