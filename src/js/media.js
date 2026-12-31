// Photo and video files: when they were taken, smaller copies, thumbnails, and ZIP files. No network here.
import { TRIP } from './seed.js';
const td = new TextDecoder('latin1'), two = n => String(n).padStart(2, '0');
/** Wall-clock time in Athens, "YYYY-MM-DDTHH:MM:SS". */
export const athens = ms => { const f = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TRIP.tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).map(p => [p.type, p.value])); return `${f.year}-${f.month}-${f.day}T${f.hour}:${f.minute}:${f.second}`; };
export const isAt = s => typeof s === 'string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(s);
const parseStamp = (s, off) => { const m = /^(\d{4})[:-](\d\d)[:-](\d\d)[ T](\d\d):(\d\d):(\d\d)/.exec(s || ''); if (!m) return ''; const w = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}`; if (!isAt(w)) return ''; const o = /^([+-])(\d\d):?(\d\d)$/.exec(off || ''); return o ? athens(Date.parse(`${w}${o[1]}${o[2]}:${o[3]}`)) : w; };
/** The time a photo was taken, from its EXIF data (JPEG or HEIC), or ''. weak: also the time it was last edited. */
export function exifDate(u, weak = true) {
  for (let i = 0; i < u.length - 14; i++) {
    if (u[i] !== 0x45 || u[i + 1] !== 0x78 || u[i + 2] !== 0x69 || u[i + 3] !== 0x66 || u[i + 4] || u[i + 5]) continue; const b = i + 6, le = u[b] === 0x49 && u[b + 1] === 0x49; if (!le && !(u[b] === 0x4d && u[b + 1] === 0x4d)) continue;
    const v = new DataView(u.buffer, u.byteOffset + b, u.length - b);
    try {
      if (v.getUint16(2, le) !== 42) continue;
      const ifd = o => { const r = {}; const n = Math.min(v.getUint16(o, le), 200); for (let k = 0; k < n; k++) { const e = o + 2 + k * 12; r[v.getUint16(e, le)] = { t: v.getUint16(e + 2, le), n: v.getUint32(e + 4, le), e: e + 8 }; } return r; }, str = x => { if (!x || x.t !== 2 || x.n > 64) return ''; const o = x.n > 4 ? v.getUint32(x.e, le) : x.e; return td.decode(u.subarray(b + o, b + o + x.n)).replace(/\0.*$/s, ''); };
      const a = ifd(v.getUint32(4, le)), x = a[0x8769] ? ifd(v.getUint32(a[0x8769].e, le)) : {}; const r = parseStamp(str(x[0x9003]), str(x[0x9011])) || parseStamp(str(x[0x9004]), str(x[0x9012])) || (weak ? parseStamp(str(a[0x0132]), str(x[0x9010])) : ''); if (r) return r;
    } catch { }
  }
  return '';
}
/** The time a video was filmed, from the MP4/MOV header, or ''. read(from, to) returns bytes. */
export async function mp4Date(size, read, info = {}) {
  let o = 0;
  for (let n = 0; o + 16 <= size && n < 200; n++) {
    const u = await read(o, o + 16), v = new DataView(u.buffer, u.byteOffset, 16), ty = td.decode(u.subarray(4, 8)); let len = v.getUint32(0); if (len === 1) len = Number(v.getBigUint64(8)); if (len === 0) len = size - o; if (len < 8) return ''; if (n === 0 && !/^(ftyp|wide|mdat|moov|skip|free)$/.test(ty)) return '';
    if (ty === 'moov') {
      const m = await read(o, Math.min(size, o + Math.min(len, 24e6))), s = td.decode(m), q = /(20\d\d-\d\d-\d\d)T(\d\d:\d\d:\d\d)([+-]\d\d:?\d\d|Z)/.exec(s); if (q) return q[3] === 'Z' ? athens(Date.parse(q[0])) : parseStamp(`${q[1]} ${q[2]}`, q[3]);
      const i = s.indexOf('mvhd'); if (i < 0) return ''; const w = new DataView(m.buffer, m.byteOffset + i + 4), sec = w.getUint8(0) === 1 ? Number(w.getBigUint64(4)) : w.getUint32(4), ms = (sec - 2082844800) * 1000; info.end = 1; return ms > 9466848e5 && ms < Date.now() + 1728e5 ? athens(ms) : '';
    }
    o += len;
  }
  return '';
}
/** Capture time written as text inside the picture (XMP), or ''. */
export const xmpDate = u => { const q = /(?:DateTimeOriginal|DateCreated|CreateDate)[^\d<]{0,3}(?:<[^>]*>|>|=|")*\s*(20\d\d-\d\d-\d\d)T(\d\d:\d\d:\d\d)(?:\.\d+)?([+-]\d\d:?\d\d|Z)?/.exec(td.decode(u)); return q ? q[3] === 'Z' ? athens(Date.parse(`${q[1]}T${q[2]}Z`)) : parseStamp(`${q[1]} ${q[2]}`, q[3]) : ''; };
/** The time in a file name, as phones write it. est: only the day is known, or it is the time the file was sent. */
export function nameDate(name, mod = 0) {
  const s = String(name || ''), sent = /whatsapp|telegram|^photo_|^video_|^fb_img|^received|-WA\d/i.test(s), ok = at => isAt(at) && at <= athens(Date.now() + 864e5), out = (at, est) => ok(at) ? { at, nm: 1, ...(est ? { est: 1 } : {}) } : null;
  let m = /(?<!\d)(20\d\d)[-_.]?(\d\d)[-_.]?(\d\d)(?:[-_. ,T]|at)*(\d{1,2})[-_.:h]?(\d\d)[-_.:m]?(\d\d)\d*(?:\s*([AP])\.?M)?/i.exec(s);
  if (m) { const h = m[7] ? m[4] % 12 + (/p/i.test(m[7]) ? 12 : 0) : +m[4], w = `${m[1]}-${m[2]}-${m[3]}T${two(h)}:${m[5]}:${m[6]}`, r = out(/^PXL_/i.test(s) && isAt(w) ? athens(Date.parse(w + 'Z')) : w, sent); if (r) return r; }
  m = /(?<!\d)(1[5-9]\d{11})(?!\d)/.exec(s); if (m) { const r = out(athens(+m[1]), sent); if (r) return r; }
  m = /(?<!\d)(20\d\d)[-_.]?(\d\d)[-_.]?(\d\d)(?!\d)/.exec(s); if (!m) return null; const d = `${m[1]}-${m[2]}-${m[3]}`, f = mod ? athens(mod) : '', n = Number(/WA(\d+)/i.exec(s)?.[1] || 0) % 3600; return out(f.startsWith(d) ? f : `${d}T12:${two(Math.floor(n / 60))}:${two(n % 60)}`, true);
}
/** When it was really taken: camera data first, then the file name, then the file's own date (marked as an estimate). */
export async function taken(file) {
  const read = async (a, b) => new Uint8Array(await file.slice(a, b).arrayBuffer()), nm = nameDate(file.name, file.lastModified), late = athens(Date.now() + 864e5), good = x => isAt(x) && x <= late, vid = isVideo(file), info = {}; let at = '', weak = '';
  try { if (vid) at = await mp4Date(file.size, read, info); else { const u = await read(0, 3e6); at = exifDate(u, false) || xmpDate(u); weak = at ? '' : exifDate(u); } } catch { }
  if (good(at)) { if (!vid || !nm) return { at, ...(info.end ? { end: 1 } : {}) }; if (nm.est) return { at, est: 1 }; const gap = Date.parse(at + 'Z') - Date.parse(nm.at + 'Z'); return { at: gap > 0 && gap < 36e5 ? nm.at : at }; } // some phones write the end of the video in it, and the start in the name
  if (nm && !nm.est) return nm; if (good(weak)) return { at: weak }; return nm || { at: athens(file.lastModified || Date.now()), est: 1 };
}
/** The same clock time, some seconds later or earlier. */
export const shift = (at, s) => new Date(Date.parse(at + 'Z') + Math.round(s) * 1000).toISOString().slice(0, 19);
/** Order inside the same second: the number at the end of the file name. */
export const serial = name => { const d = String(name || '').replace(/\.\w+$/, '').replace(/\D/g, ''); return d ? Number(d.slice(-9)) : 0; };
export const isVideo = f => f.type.startsWith('video/') || /\.(mp4|mov|m4v|webm|3gp)$/i.test(f.name || '');
/** The same picture gives the same id, so that nobody's photo gets in twice. */
export async function idOf(file) { const n = 65536, a = await file.slice(0, n).arrayBuffer(), b = await file.slice(Math.max(n, file.size - n)).arrayBuffer(), u = new Uint8Array(a.byteLength + b.byteLength + 8); u.set(new Uint8Array(a)); u.set(new Uint8Array(b), a.byteLength); new DataView(u.buffer).setFloat64(u.length - 8, file.size); return 'p' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].slice(0, 12).map(x => two(x.toString(16))).join(''); }

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const jpeg = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('format')), 'image/jpeg', q));
const fit = (src, w, h, max) => { const k = Math.min(1, max / Math.max(w, h)), c = canvas(w * k, h * k), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); return c; };
export const loadImg = async blob => { const url = URL.createObjectURL(blob), im = new Image(); try { im.src = url; await im.decode(); return im; } catch { throw new Error('format'); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); } };
/** A file that this phone cannot open is still kept and shared exactly as it is, with a plain cover. */
export async function asIs(file) { const v = isVideo(file), c = canvas(480, v ? 270 : 360), x = c.getContext('2d'); x.fillStyle = '#14463B'; x.fillRect(0, 0, c.width, c.height); const ty = v ? /webm/.test(file.type) ? 'video/webm' : 'video/mp4' : /^image\/[\w.+-]{1,30}$/.test(file.type) ? file.type : /\.hei[cf]$/i.test(file.name || '') ? 'image/heic' : 'image/jpeg'; return { w: c.width, h: c.height, du: 0, full: new Blob([file], { type: ty }), thumb: await jpeg(c, .7) }; }
/** A shared copy (2560 px, location removed, date kept) and a thumbnail. */
export async function photo(file, at, max = 2560) { const im = await loadImg(file), w = im.naturalWidth, h = im.naturalHeight, big = fit(im, w, h, max), th = fit(big, big.width, big.height, 560), o = { w: big.width, h: big.height, full: await stampJpeg(await jpeg(big, .88), at), thumb: await jpeg(th, .74) }; big.width = th.width = 0; return o; }
export async function video(file) {
  const v = document.createElement('video'), url = URL.createObjectURL(file); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.style.cssText = 'position:fixed;width:2px;height:2px;opacity:.01;pointer-events:none;inset-inline-start:0;top:0'; document.body.append(v);
  const wait = (n, ms) => new Promise((ok, no) => { const c = setTimeout(() => no(new Error('time')), ms); v.addEventListener(n, () => { clearTimeout(c); ok(); }, { once: true }); v.addEventListener('error', () => { clearTimeout(c); no(new Error('format')); }, { once: true }); }), o = { w: 16, h: 9, du: 0, full: new Blob([file], { type: /webm/.test(file.type) ? 'video/webm' : 'video/mp4' }), thumb: null };
  try { const m = wait('loadedmetadata', 12000); v.src = url; v.load(); await m; o.w = v.videoWidth || 16; o.h = v.videoHeight || 9; o.du = isFinite(v.duration) ? Math.round(v.duration * 10) / 10 : 0; const s = wait('seeked', 9000); v.currentTime = Math.min(.6, o.du / 3 || .1); await s; await new Promise(r => setTimeout(r, 120)); const c = fit(v, o.w, o.h, 560); o.thumb = await jpeg(c, .74); } catch { }
  v.removeAttribute('src'); v.load(); v.remove(); URL.revokeObjectURL(url); if (!o.thumb) { const c = canvas(480, 270), x = c.getContext('2d'); x.fillStyle = '#14463B'; x.fillRect(0, 0, 480, 270); o.thumb = await jpeg(c, .7); } return o;
}
/** Puts the time the photo was taken back into the smaller JPEG, so that galleries sort it correctly. */
export async function stampJpeg(blob, at) {
  const u = new Uint8Array(await blob.arrayBuffer()); if (u[0] !== 0xff || u[1] !== 0xd8 || !isAt(at)) return blob; const s = at.replace(/-/g, ':').replace('T', ' ') + '\0', t = new Uint8Array(8 + 18 + 18 + 20), v = new DataView(t.buffer);
  t.set([0x4d, 0x4d, 0, 42, 0, 0, 0, 8]); v.setUint16(8, 1); v.setUint16(10, 0x8769); v.setUint16(12, 4); v.setUint32(14, 1); v.setUint32(18, 26); v.setUint16(26, 1); v.setUint16(28, 0x9003); v.setUint16(30, 2); v.setUint32(32, 20); v.setUint32(36, 44); for (let i = 0; i < 20; i++) t[44 + i] = s.charCodeAt(i);
  const n = t.length + 8, hd = new Uint8Array([0xff, 0xe1, n >> 8, n & 255, 0x45, 0x78, 0x69, 0x66, 0, 0]); return new Blob([u.subarray(0, 2), hd, t, u.subarray(2)], { type: 'image/jpeg' });
}

const T32 = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export const crc32 = (u, c = 0) => { c = ~c; for (let i = 0; i < u.length; i++) c = T32[(c ^ u[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
/** Stored (not compressed) ZIP. files: [{name, blob, at}]. Reads one file at a time. */
export async function zip(files, on) {
  const out = [], dir = []; let off = 0, n = 0; const en = new TextEncoder();
  for (const f of files) {
    let c = 0; for (let i = 0; i < f.blob.size; i += 8e6) c = crc32(new Uint8Array(await f.blob.slice(i, i + 8e6).arrayBuffer()), c);
    const nm = en.encode(f.name), [d, t] = (isAt(f.at) ? f.at : '2027-01-01T12:00:00').split('T'), [Y, M, D] = d.split('-').map(Number), [H, m, s] = t.split(':').map(Number), core = new Uint8Array(26), v = new DataView(core.buffer);
    v.setUint16(0, 20, true); v.setUint16(2, 0x800, true); v.setUint16(6, H << 11 | m << 5 | s >> 1, true); v.setUint16(8, (Y - 1980) << 9 | M << 5 | D, true); v.setUint32(10, c, true); v.setUint32(14, f.blob.size, true); v.setUint32(18, f.blob.size, true); v.setUint16(22, nm.length, true);
    out.push(new Uint8Array([0x50, 0x4b, 3, 4]), core, nm, f.blob); const e = new Uint8Array(16), w = new DataView(e.buffer); w.setUint32(10, off, true); // comment, disk, attributes, offset
    dir.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), core, e.subarray(0, 14), nm); off += 30 + nm.length + f.blob.size; on?.(++n / files.length);
  }
  const size = dir.reduce((a, x) => a + x.length, 0), end = new Uint8Array(22), v = new DataView(end.buffer); end.set([0x50, 0x4b, 5, 6]); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, off, true); return new Blob([...out, ...dir, end], { type: 'application/zip' });
}
