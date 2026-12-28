// A soft music-box tune written for this app, made from sine waves on the phone. No recording, no licence needed.
const NOTE = { C3: 130.81, E3: 164.81, F2: 87.31, G2: 98, A2: 110, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880 };
const BARS = [['C3', 'C4 G4 E5 G4 C5 G4 E5 G5'], ['A2', 'A4 E4 C5 E4 A4 C5 E5 C5'], ['F2', 'F4 A4 C5 A4 F4 C5 A5 C5'], ['G2', 'G4 B4 D5 B4 G4 D5 G5 D5'], ['C3', 'E5 C5 G4 C5 E5 G5 E5 C5'], ['A2', 'C5 A4 E4 A4 C5 E5 A5 E5'], ['F2', 'A4 C5 F4 C5 A4 G4 A4 C5'], ['G2', 'D5 B4 G4 B4 D5 G5 D5 B4']], STEP = .34;
export const LOOP = BARS.length * 8 * STEP;
/** One loop, mono, seamless: note tails that pass the end continue at the start. */
export function tune(rate) {
  const n = Math.round(LOOP * rate), out = new Float32Array(n); const ring = (f, at, len, g, bell) => { const a = Math.round(at * rate), m = Math.round(len * rate); for (let i = 0; i < m; i++) { const s = i / rate, env = Math.min(1, s / .008) * Math.exp(-s * (bell ? 3.1 : 1.3)) * Math.min(1, (m - i) / (rate * .05)); out[(a + i) % n] += g * env * (Math.sin(6.28318 * f * s) + (bell ? .28 * Math.sin(6.28318 * f * 3 * s) * Math.exp(-s * 6) : .2 * Math.sin(6.28318 * f * 2 * s))); } };
  BARS.forEach(([b, m], i) => { ring(NOTE[b], i * 8 * STEP, 2.6, .17); ring(NOTE[b] * 1.5, (i * 8 + 4) * STEP, 1.6, .08); m.split(' ').forEach((x, j) => ring(NOTE[x], (i * 8 + j) * STEP, 1.5, j % 4 ? .13 : .18, true)); }); return out;
}
export function player() {
  let c = null, g = null, src = null, want = true, low = false; const set = () => g?.gain.setTargetAtTime(want ? low ? .12 : .7 : 0, c.currentTime, .3);
  return { on() { try { c = new (window.AudioContext || window.webkitAudioContext)(); const b = c.createBuffer(1, Math.round(LOOP * c.sampleRate), c.sampleRate); b.getChannelData(0).set(tune(c.sampleRate).subarray(0, b.length)); g = c.createGain(); g.gain.value = 0; g.connect(c.destination); src = c.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g); src.start(); c.resume?.(); set(); } catch { c = null; } }, toggle() { want = !want; if (c) { c.resume?.(); set(); } return want; }, duck(v) { low = v; if (c) set(); }, stop() { c?.close().catch(() => { }); c = g = null; } };
}
