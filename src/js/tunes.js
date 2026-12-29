// Music for the slideshow and the film: openly licensed recordings, the app's own music box, or a file from the phone.
import * as db from './store.js'; import INFO from '../../assets/music.json'; import { tune, LOOP } from './music.js';
export const TUNES = [
  ['gymnopedie', ['Satie: Gymnopédie No. 1', 'סאטי: ז׳ימנופדי מס׳ 1', 'ساتي: جيمنوبيدي رقم 1', 'Σατί: Γυμνοπαιδία αρ. 1']], ['nocturne', ['Chopin: Nocturne in E-flat', 'שופן: נוקטורן במי במול', 'شوبان: نوكتورن', 'Σοπέν: Νυχτερινό']], ['canon', ['Pachelbel: Canon in D', 'פכלבל: קנון ברה מז׳ור', 'باخلبل: كانون', 'Πάχελμπελ: Κανόνας']],
  ['silent', ['Silent Night', 'לילה שקט (Silent Night)', 'ليلة صامتة', 'Άγια Νύχτα']], ['holy', ['O Holy Night', 'הו לילה קדוש (O Holy Night)', 'يا ليلة مقدسة', 'Ω Άγια Νύχτα']], ['jingle', ['Jingle Bells, calm', 'ג׳ינגל בלס, רגוע', 'جنغل بيلز، هادئة', 'Jingle Bells, ήρεμο']], ['merry', ['We Wish You a Merry Christmas', 'We Wish You a Merry Christmas', 'نتمنى لكم ميلاداً مجيداً', 'We Wish You a Merry Christmas']],
  ['sugarplum', ['Tchaikovsky: Sugar Plum Fairy (The Nutcracker)', 'צ׳ייקובסקי: פיית הסוכר (מפצח האגוזים)', 'تشايكوفسكي: كسارة البندق', 'Τσαϊκόφσκι: Καρυοθραύστης']], ['auld', ['Auld Lang Syne (New Year)', 'Auld Lang Syne (שיר השנה החדשה)', 'أولد لانغ ساين (رأس السنة)', 'Auld Lang Syne (Πρωτοχρονιά)']],
].filter(x => INFO[x[0]]);
export const info = id => INFO[id], credit = id => INFO[id] ? `${INFO[id].title}, ${INFO[id].author}, ${INFO[id].license}` : '';
export async function blobOf(id) { let b = await db.get('files', 'mu/' + id); if (b) return b; if (id === 'own') throw new Error('gone'); const r = await fetch(`music/${id}.m4a`).catch(() => null); if (!r?.ok) throw new Error('net'); b = await r.blob(); await db.put('files', 'mu/' + id, b).catch(() => { }); return b; }
/** One channel at the wanted rate, ready to loop. null: no music. */
export async function samples(id, rate) {
  if (id === 'none') return null; if (id === 'box') return tune(rate); const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, rate), raw = await (await blobOf(id)).arrayBuffer(), a = await new Promise((ok, no) => c.decodeAudioData(raw, ok, no)), n = a.numberOfChannels, k = a.sampleRate / rate, m = Math.floor(a.length / k), out = new Float32Array(m), ch = Array.from({ length: Math.min(2, n) }, (_, i) => a.getChannelData(i)); let top = .01;
  for (let i = 0; i < m; i++) { let s = 0; for (const d of ch) s += d[Math.floor(i * k)]; out[i] = s / ch.length; if (Math.abs(out[i]) > top) top = Math.abs(out[i]); } const g = Math.min(2.5, .8 / top); for (let i = 0; i < m; i++) out[i] *= g; return out;
}
/** Plays in the page. Call start() straight from a tap: phones allow sound only then. */
export function player() {
  let c = null, g = null, want = true, low = false; const set = () => g?.gain.setTargetAtTime(want ? low ? .12 : .75 : 0, c.currentTime, .3);
  return { start(id) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } /* iPhone: play even with the silent switch on */ try { c = new (window.AudioContext || window.webkitAudioContext)(); c.resume?.(); g = c.createGain(); g.gain.value = 0; g.connect(c.destination); } catch { c = null; return Promise.resolve(); } const me = c; return samples(id, c.sampleRate).then(d => { if (!d || c !== me) return; const b = c.createBuffer(1, d.length, c.sampleRate); b.getChannelData(0).set(d); const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); set(); return true; }); }, toggle() { want = !want; if (c) { c.resume?.(); set(); } return want; }, duck(v) { low = v; if (c) set(); }, stop() { c?.close().catch(() => { }); c = g = null; } };
}
