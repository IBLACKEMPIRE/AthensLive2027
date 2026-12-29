// Turns the album into one video file, on the phone. Uses the phone's own encoder (WebCodecs).
import { Output, Mp4OutputFormat, WebMOutputFormat, BufferTarget, CanvasSource, AudioSampleSource, AudioSample, canEncodeVideo, canEncodeAudio, Input, ALL_FORMATS, BlobSource, CanvasSink, AudioBufferSink } from 'mediabunny';
import { loadImg } from './media.js';
const W = 1280, H = 720, FPS = 25, FADE = .5, RATE = 48000, CLIP = 6;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
async function setup() {
  const v = { width: W, height: H, bitrate: 3.6e6 }, a = { numberOfChannels: 1, sampleRate: RATE, bitrate: 128000 }; if (typeof VideoEncoder === 'undefined') return null;
  if (await canEncodeVideo('avc', v) && !await canEncodeAudio('aac', a)) try { (await import('@mediabunny/aac-encoder')).registerAacEncoder(); } catch (e) { console.warn('aac', e.message); }
  if (await canEncodeVideo('avc', v)) return { v: 'avc', a: await canEncodeAudio('aac', a) ? 'aac' : await canEncodeAudio('opus', a) ? 'opus' : null, ext: 'mp4', type: 'video/mp4' };
  for (const c of ['vp9', 'vp8']) if (await canEncodeVideo(c, v)) return { v: c, a: await canEncodeAudio('opus', a) ? 'opus' : null, ext: 'webm', type: 'video/webm' }; return null;
}
const cover = (x, im, iw, ih, z = 1) => { const k = Math.max(W / iw, H / ih) * z; x.drawImage(im, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k); };
/** Blurred background without filters (Safari has none on canvas): shrink a lot, then enlarge. */
const back = im => { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, a = mk(32, 18), x = a.getContext('2d'), k = Math.max(32 / iw, 18 / ih); x.drawImage(im, (32 - iw * k) / 2, (18 - ih * k) / 2, iw * k, ih * k); const b = mk(160, 90), y = b.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, 160, 90); const c = mk(W, H), z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(b, 0, 0, W, H); z.fillStyle = '#06141f70'; z.fillRect(0, 0, W, H); return c; };
function text(x, s, y, px, w, col, rtl, max = W - 160) { x.font = `${w} ${px}px Rubik, Inter, system-ui, sans-serif`; while (px > 20 && x.measureText(s).width > max) x.font = `${w} ${px -= 3}px Rubik, Inter, system-ui, sans-serif`; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.fillStyle = col; x.fillText(s, W / 2, y); }
const base = x => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#14463B'); g.addColorStop(1, '#0b2a24'); x.fillStyle = g; x.fillRect(0, 0, W, H); const c = ['#F0C987', '#C5303C', '#FFFFFF', '#27CDF5']; for (let i = 0; i < 26; i++) { x.globalAlpha = .75; x.fillStyle = c[i % 4]; x.beginPath(); x.arc(25 + i * 50, 34 + Math.sin(i * .9) * 13, 6, 0, 7); x.fill(); } x.globalAlpha = 1; };
const card = (lines, rtl) => { const c = mk(W, H), x = c.getContext('2d'); base(x); if (lines.length === 3) { text(x, lines[0], 330, 200, 800, '#F0C987', rtl); text(x, lines[1], 440, 66, 700, '#fff', rtl); text(x, lines[2], 510, 38, 400, '#D9EFE3', rtl); } else { text(x, lines[0], 370, 96, 800, '#fff', rtl); if (lines[1]) text(x, lines[1], 450, 38, 400, '#F0C987', rtl); } return { dur: 2.4, draw: y => y.drawImage(c, 0, 0) }; };
function picture(im, th, n, cap, rtl) {
  const iw = im.naturalWidth, ih = im.naturalHeight, k = Math.min(W / iw, H / ih), s = Math.min(1, k * 1.12), f = mk(Math.round(iw * s), Math.round(ih * s)), fx = f.getContext('2d'); fx.imageSmoothingQuality = 'high'; fx.drawImage(im, 0, 0, f.width, f.height); const bg = back(im), full = iw / ih > 1.55 && iw / ih < 2.05, dur = 3.4;
  return { dur, draw(x, t) { const p = Math.min(1, t / dur), z = n % 2 ? 1 + .06 * p : 1.06 - .06 * p; if (full) cover(x, f, f.width, f.height, z); else { x.drawImage(bg, 0, 0); const q = Math.min(W / f.width, H / f.height) * (z - .02), w = f.width * q, h = f.height * q; x.drawImage(f, (W - w) / 2, (H - h) / 2, w, h); } caption(x, cap, rtl); }, end() { f.width = bg.width = 0; } };
}
const caption = (x, s, rtl) => { if (!s) return; const g = x.createLinearGradient(0, H - 150, 0, H); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000b'); x.fillStyle = g; x.fillRect(0, H - 150, W, 150); text(x, s, H - 42, 40, 600, '#fff', rtl); };
async function clip(b, cap, rtl) {
  const inp = new Input({ source: new BlobSource(b), formats: ALL_FORMATS }), v = await inp.getPrimaryVideoTrack(); if (!v || !await v.canDecode()) { inp.dispose?.(); throw new Error('codec'); }
  const t0 = await v.getFirstTimestamp(), dur = Math.max(1, Math.min(CLIP, await v.computeDuration() - t0)), sink = new CanvasSink(v, { width: W, height: H, fit: 'contain', poolSize: 3 }), it = sink.canvases(t0, t0 + dur + 1); let cur = (await it.next()).value, nx = (await it.next()).value, bg = null; if (!cur) throw new Error('codec');
  const last = mk(W, H), lx = last.getContext('2d'), put = c => { lx.fillStyle = '#06141f'; lx.fillRect(0, 0, W, H); lx.drawImage(c.canvas, 0, 0); }; put(cur); let snd = null;
  try { const a = await inp.getPrimaryAudioTrack(); if (a && await a.canDecode()) { snd = new Float32Array(Math.ceil(dur * RATE)); for await (const { buffer: q, timestamp: ts } of new AudioBufferSink(a).buffers(t0, t0 + dur)) { const d = q.getChannelData(0), k = q.sampleRate / RATE, o = Math.round((ts - t0) * RATE), m = Math.floor(d.length / k); for (let i = 0; i < m; i++) { const j = o + i; if (j >= 0 && j < snd.length) snd[j] = d[Math.floor(i * k)]; } } } } catch { snd = null; }
  return { dur, snd, async prep(t) { while (nx && nx.timestamp - t0 <= t) { cur = nx; put(cur); nx = (await it.next()).value; } }, draw(x) { x.drawImage(last, 0, 0); caption(x, cap, rtl); }, end() { it.return?.(); inp.dispose?.(); last.width = 0; } };
}
export async function film({ title, sub, end, seq, rtl, music, credit = '' }, up, stop) {
  const o = await setup(); if (!o) throw new Error('nofilm'); const out = new Output({ format: o.ext === 'mp4' ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(), target: new BufferTarget() }), cv = mk(W, H), x = cv.getContext('2d', { alpha: false }), vs = new CanvasSource(cv, { codec: o.v, bitrate: 3.6e6, keyFrameInterval: 2 }); out.addVideoTrack(vs, { frameRate: FPS }); let as = null; if (o.a) { as = new AudioSampleSource({ codec: o.a, bitrate: 128000 }); out.addAudioTrack(as); } await out.start();
  const loop = music || new Float32Array(RATE), all = [{ card: [title, sub] }, ...seq, { card: [end, credit] }]; let frame = 0, heard = 0, gain = 0, prev = null, n = 0;
  const load = async s => { if (s.card) return card(s.card, rtl); if (s.p.v) try { return await clip(s.b, s.p.c, rtl); } catch (e) { console.warn('clip', e.message); if (!s.th) return null; return picture(await loadImg(s.th), null, n, s.p.c, rtl); } try { return picture(await loadImg(s.b), null, n, s.p.c, rtl); } catch { return null; } };
  /** Music for the frames so far, quieter while a clip has its own sound. */
  const audio = async (sc, from, last) => { const to = Math.round(frame / FPS * RATE), m = to - heard; if (!as || m <= 0) return; const d = new Float32Array(m), s0 = Math.round(from / FPS * RATE); for (let i = 0; i < m; i++) { const at = heard + i, j = at - s0, c = sc.snd && j >= 0 && j < sc.snd.length ? sc.snd[j] * Math.min(1, j / 4800, (sc.snd.length - j) / 9600) : 0; gain += ((sc.snd ? .12 : last ? .62 * (1 - i / m) : .62) - gain) / 9000; d[i] = Math.max(-1, Math.min(1, loop[at % loop.length] * gain + c * .9)); } const q = new AudioSample({ data: d, format: 'f32-planar', numberOfChannels: 1, sampleRate: RATE, timestamp: heard / RATE }); await as.add(q); q.close(); heard = to; };
  try {
    for (const s of all) {
      const sc = await load(s); n++; if (!sc) continue; const fr = Math.round(sc.dur * FPS), from = frame; let pic = null; if (prev) { pic = mk(W, H); pic.getContext('2d').drawImage(cv, 0, 0); }
      for (let i = 0; i < fr; i++) { if (stop()) { await out.cancel(); return null; } const at = i / FPS; await sc.prep?.(at); x.globalAlpha = 1; sc.draw(x, at); if (pic && at < FADE) { x.globalAlpha = 1 - at / FADE; x.drawImage(pic, 0, 0); x.globalAlpha = 1; } await vs.add(frame / FPS, 1 / FPS); frame++; if (i % 25 === 24) { up((n - 1 + i / fr) / all.length); await new Promise(r => setTimeout(r, 0)); } }
      await audio(sc, from, s === all.at(-1)); sc.end?.(); if (pic) pic.width = 0; prev = sc; up(n / all.length);
    }
    await out.finalize(); return { blob: new Blob([out.target.buffer], { type: o.type }), ext: o.ext };
  } catch (e) { await out.cancel().catch(() => { }); throw e; }
}
