// The family album: adding, sharing, showing, slideshow and downloads. Shared items are in S.photos; items still on their way are in Q.
import { t, L, lang, locale } from './i18n.js';
import * as db from './store.js'; import { S } from './store.js';
import * as fam from './sync.js'; import * as media from './media.js'; import * as vault from './vault.js';
import { DATES, DAYS, TRIP } from './seed.js'; import * as tunes from './tunes.js';
let X, Q = [], busy = false, again = null, step = null, adding = null; const urls = new Map(), dead = new Set(), pulling = new Map();
const F = (id, k) => `ph/${k}/${id}`, item = id => S.photos.find(p => p.id === id) || Q.find(p => p.id === id), keepQ = () => db.put('kv', 'album', structuredClone(Q));
export const list = () => { const s = new Set(S.photos.map(p => p.id)); return [...S.photos, ...Q.filter(q => !s.has(q.id))].sort((a, b) => a.at.localeCompare(b.at) || (a.s || 0) - (b.s || 0) || a.id.localeCompare(b.id)); };
export const count = () => list().length;
export async function boot(x) { X = x; Q = (await db.get('kv', 'album')) || []; In = (await db.get('kv', 'albumIn')) || []; addEventListener('online', work); document.addEventListener('visibilitychange', () => { if (!document.hidden) { work(); make(); } }); setTimeout(() => { if (S.photos.length) fam.changed(); work(true); make(); orphans().catch(() => { }); }, 1500); setTimeout(() => care().catch(() => { }), 20000); setTimeout(() => pullDocs().catch(() => { }), 2500); }
/** Copies left behind by a crash. */
const orphans = async () => { const ids = new Set(In.map(I)); for (const k of await db.keys('files')) if (String(k).startsWith('in/') && !ids.has(k) && !taking) await db.del('files', k); };
export const clear = async () => { Q = []; In = []; pick = []; await db.del('kv', 'album'); await db.del('kv', 'albumIn'); for (const k of await db.keys('files')) if (/^(ph|in)\//.test(k)) await db.del('files', k); urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); };
const on = () => X.route() === 'album', msg = e => t({ net: 'needNet', gone: 'alGone', format: 'alFormat', nofilm: 'nofilm' }[e?.message] || 'error');

// ---- adding: chosen files -> copied into the app at once (In) -> made ready one by one -> sent one by one (Q).
// Everything is on the phone's disk from the start, so closing the app in the middle loses nothing; it goes on from the same place.
let In = [], pick = [], taking = false, making = false, done = 0, sum = null, lost = 0; const I = r => 'in/' + r.id, keepIn = () => db.put('kv', 'albumIn', structuredClone(In)), left = () => new Set([...pick, ...In, ...Q].map(x => x.id)).size, full$ = e => e?.name === 'QuotaExceededError';
const tally = () => sum ||= { ok: 0, fix: 0, dup: 0, bad: 0 }, sleep = ms => new Promise(r => setTimeout(r, ms));
/** cam: just taken with the phone's camera. The time is now, and the picture stays large, because the phone may not keep its own copy. There is no limit on how many files or how large. */
export async function add(files, cam) {
  if (!files.length) return; if (S.members.length && fam.F && !await X.whoami()) return; navigator.storage?.persist?.().catch(() => { }); if (location.hash !== '#/album') X.go('album');
  const now = Date.now(); if (!left()) done = 0; for (const [i, f] of files.entries()) pick.push({ id: `${now.toString(36)}-${i}-${Math.random().toString(36).slice(2, 7)}`, f, name: f.name, type: f.type, mod: f.lastModified, by: S.me, ...(cam ? { cam: now } : {}) });
  status(); await intake();
}
async function intake() {
  if (taking) return; taking = true;
  try {
    while (pick.length) {
      const r = pick[0], { f, ...m } = r; let full = false;
      try { await db.put('files', I(r), new Blob([f], { type: f.type })); In.push(m); pick.shift(); await keepIn(); } catch (e) { if (full$(e)) full = true; else { console.warn('intake', e.name, e.message); pick.shift(); tally().bad++; } }
      make(); if (!full) { for (const x of pick) delete x.no; continue; } pick.shift(); r.no = 1; pick.push(r); /* too large for now: the others first */ if (pick.every(x => x.no)) { if (await room(Math.min(...pick.map(x => x.f.size)))) for (const x of pick) delete x.no; else { lost = pick.length; pick = []; X.toast(t('alFull', { n: lost })); } }
    }
  } finally { taking = false; status(); }
}
/** Makes room by dropping files that are already safe on the servers; the small picture stays. Otherwise waits for the queue to move on. */
async function room(need) {
  let got = 0; if (navigator.onLine && fam.F) { const have = new Set(await db.keys('files')), wait = new Set(Q.map(q => q.id)), l = S.photos.filter(p => p.fp && !wait.has(p.id) && have.has(F(p.id, 'f'))).sort((a, b) => (a.by === S.me) - (b.by === S.me) || (b.n || 0) - (a.n || 0)); for (const p of l) { if (got > need * 2 + 2e7) break; if (!(await vault.copies(p.fp[0]) > 0 && await vault.copies(p.fp.at(-1)) > 0)) continue; await db.del('files', F(p.id, 'f')); got += p.n || 0; } }
  if (got) return true; const n = done; work(); for (let i = 0; i < 90 && (In.length > (making ? 1 : 0) || (Q.length && navigator.onLine && fam.F)); i++) { await sleep(2000); if (done > n) return true; } return false;
}
/** Makes the copied files ready: capture time, a copy to share, a small picture. One at a time, so that the phone keeps up. */
async function make() {
  if (making) return; making = true; let seen = 0;
  try {
    while (In.length) {
      const r = In[0]; adding = 1; status(); let stop = false;
      try {
        r.n = (r.n || 0) + 1; await keepIn(); const raw = await db.get('files', I(r)); if (!raw) throw new Error('gone'); const f = new File([raw], r.name, { type: r.type, lastModified: r.mod }), v = media.isVideo(f), id = await media.idOf(f), had = item(id);
        if (had) { if (!r.cam && await retime(had, f)) { tally().fix++; await db.save(); await keepQ(); fam.changed(); } else tally().dup++; done++; }
        else {
          const w = r.cam ? { at: media.athens(r.cam) } : await media.taken(f), m = r.n > 2 ? await media.asIs(f) : v ? await media.video(f) : await media.photo(f, w.at, r.cam ? 4096 : 2560).catch(e => { if (e.message !== 'format') throw e; return media.asIs(f); }); if (w.end && m.du) w.at = media.shift(w.at, -m.du);
          await db.put('files', F(id, 't'), m.thumb); await db.put('files', F(id, 'f'), m.full);
          Q.push({ id, by: r.by, at: w.at, s: media.serial(r.name), ...(w.est ? { est: 1 } : {}), ...(v ? { v: 1, du: m.du } : {}), ty: m.full.type, w: m.w, h: m.h, n: m.full.size, k: fam.newKey() }); await keepQ(); tally().ok++;
        }
        In = In.filter(x => x !== r); await keepIn(); await db.del('files', I(r)); if (on() && !document.querySelector('dialog') && (tally().ok < 4 || Date.now() - seen > 5000)) { seen = Date.now(); X.render(); } work();
      } catch (e) {
        console.warn('photo', e.name, e.message); if (e.name === 'QuotaExceededError') { r.n = 0; if (!await room(r.mod ? 5e7 : 5e7)) stop = true; }
        else if (e.message === 'gone' || r.n > 4) { In = In.filter(x => x !== r); await keepIn(); await db.del('files', I(r)); tally().bad++; } else if (In.length > 1) In.push(In.shift()); else await sleep(500);
      }
      if (stop) { X.toast(t('alRoom', { n: In.length })); setTimeout(() => make(), 60000); break; }
    }
  } finally { making = false; adding = null; }
  if (!In.length && !pick.length && sum) { const { ok, fix, dup, bad } = sum; sum = null; if (on() && !document.querySelector('dialog')) X.render(); X.toast([ok ? t('alAdded', { n: ok }) : '', fix ? t('alFixed', { n: fix }) : '', dup ? t('alDup', { n: dup }) : '', bad ? t('alBad', { n: bad }) : ''].filter(Boolean).join(' · ')); } status(); work();
}
/** Adding a picture again corrects its time, if the file knows better. A time set by hand stays. */
async function retime(p, f) {
  if (p.hand || !(fam.boss() || !p.by || p.by === S.me)) return false; const w = await media.taken(f); if (w.at === p.at && !!w.est === !!p.est || w.est && !(p.est && w.nm)) return false;
  p.at = w.at; p.s = media.serial(f.name); if (w.est) p.est = 1; else delete p.est; return true;
}
/** Sends waiting items one after another, photos before videos. A file that fails goes to the back and is tried again later, so it never holds up the others. The file goes first, so that nobody gets an entry without a picture. */
export async function work(fresh) {
  if (fresh === true || fresh?.type) for (const q of Q) delete q.wt;
  if (busy || !X || !fam.F || fam.F.joining || !navigator.onLine || !Q.length) return status(); busy = true; clearTimeout(again); let lock = null, fails = 0, told = Date.now(), news = 0; try { lock = await navigator.wakeLock?.request('screen'); } catch { }
  const tell = () => { if (news) { news = 0; told = Date.now(); fam.changed(true).catch(e => console.warn('tell', e.message)); } };
  try {
    while (Q.length && fam.F && navigator.onLine && fails < 4) {
      const ready = Q.filter(q => !(q.wt > Date.now())), q = ready.find(x => !x.v) || ready[0]; if (!q) break;
      try {
        if (fam.managed() && S.me && q.by !== S.me && !q.re) q.by = S.me; const f = await db.get('files', F(q.id, 'f')), th = await db.get('files', F(q.id, 't')); if (!f || !th) { Q = Q.filter(x => x !== q); await keepQ(); continue; }
        step = 0; status(); if (!q.tp) { q.tp = await vault.send(th, q.k, 't'); await keepQ(); }
        q.fp = await vault.send(f, q.k, 'f', { copies: q.v ? 1 : 2, have: q.fp || [], on: async (h, p) => { q.fp = h; step = p; status(); await keepQ(); if (q.v && p < 1 && Q.some(x => !x.v && !(x.wt > Date.now()))) throw new Error('yield'); } });
        if (!Q.includes(q)) { vault.erase([...q.tp, ...q.fp], q.k).catch(() => { }); continue; } // deleted meanwhile
        if (!fam.F) break; delete q.wt; delete q.x; Q = Q.filter(x => x !== q); if (!q.re && !S.photos.some(p => p.id === q.id)) S.photos.push({ ...q }); await db.save(); await keepQ(); fails = 0; done++; news++; step = null; if (on()) document.querySelector(`.ph[data-id="${q.id}"] .up`)?.remove(); if (news >= 8 || Date.now() - told > 15000) tell(); // several at once: fewer messages, nothing gets lost on the way
      } catch (e) { if (e.message === 'yield') continue; /* photos go in between; the video goes on from the same piece */ console.warn('upload', e.message); fails++; q.x = Math.min(8, (q.x || 0) + 1); q.wt = Date.now() + Math.min(3e4, 1500 * 2 ** q.x); await keepQ().catch(() => { }); }
    }
  } finally { tell(); busy = false; step = null; lock?.release().catch(() => { }); status(); clearTimeout(again); if (Q.length) again = setTimeout(work, Math.min(15000, Math.max(1500, Math.min(...Q.map(q => q.wt || 0)) - Date.now()))); }
}
const statusText = () => { const n = left(); return !n ? S.photos.length ? t('alSynced') : '' : !fam.F ? (In.length || pick.length) ? t('alPrep', { a: done + Q.length, b: done + n }) : t('alLocal') : !navigator.onLine ? t('alWait', { n }) : `${t('alSending', { a: done, b: done + n })}${step ? ` · ${Math.round(step * 100)}%` : ''}`; };
const bar = () => { const n = left(); return n && fam.F ? Math.round((done + (step || 0)) / (done + n) * 100) : -1; };
const status = () => { const e = document.querySelector('#alst'); if (e) e.textContent = statusText(); const b = document.querySelector('#albar'), v = bar(); if (b) { b.hidden = v < 0; b.firstElementChild.style.width = Math.max(2, v) + '%'; } };
/** Once a day: put back pictures that this phone has and the servers lost. */
async function care() {
  const last = (await db.get('kv', 'albumCare')) || { t: 0, i: 0 }; if (!fam.F || !navigator.onLine || Date.now() - last.t < 72e6 || !S.photos.length) return; const have = new Set(await db.keys('files')), l = S.photos.filter(p => have.has(F(p.id, 'f'))); let n = 0;
  for (let j = 0; j < Math.min(60, l.length); j++) { const p = l[(last.i + j) % l.length], c = await vault.copies(p.fp[0]), d = await vault.copies(p.tp[0]); if ((c === 0 || d === 0) && !Q.some(q => q.id === p.id)) { Q.push({ ...p, tp: undefined, fp: undefined, re: 1 }); n++; } }
  await db.put('kv', 'albumCare', { t: Date.now(), i: last.i + 60 }); if (n) { await keepQ(); work(); }
}

// ---- files on this phone, or from the servers
const blobOf = (p, k, on) => { const id = F(p.id, k); if (pulling.has(id)) return pulling.get(id); const j = (async () => { const b = await db.get('files', id); if (b) return b; if (!p[k + 'p'] || !navigator.onLine) throw new Error('net'); const r = await vault.fetchAll(p[k + 'p'], p.k, k, k === 't' ? 'image/jpeg' : p.ty, on); await db.put('files', id, r).catch(() => { }); return r; })().finally(() => pulling.delete(id)); pulling.set(id, j); return j; };
export const full = (p, on) => blobOf(p, 'f', on);
const thumbUrl = async p => { if (urls.has(p.id)) return urls.get(p.id); const u = URL.createObjectURL(await blobOf(p, 't')); urls.set(p.id, u); return u; };
let eye = null, line = [], run = 0;
const pump = () => { while (run < 6 && line.length) { const im = line.shift(), p = item(im.dataset.t); if (!p || !im.isConnected) continue; run++; thumbUrl(p).then(u => { im.src = u; dead.delete(p.id); }, () => { dead.add(p.id); im.closest('.ph')?.classList.add('off'); }).finally(() => { run--; pump(); }); } };
export function lazy(root) { eye?.disconnect(); eye = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { eye.unobserve(e.target); line.push(e.target); } pump(); }, { rootMargin: '600px' }); root.querySelectorAll('img[data-t]').forEach(i => i.src || eye.observe(i)); }

// ---- the page
const secs = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`, time = p => p.at.slice(11, 16), dayOf = p => p.at.slice(0, 10);
const days = () => { const o = {}; for (const p of list()) (o[dayOf(p)] ||= []).push(p); return Object.entries(o); };
const img = (p, c = '') => `<img class="${c}" data-t="${p.id}" ${urls.has(p.id) ? `src="${urls.get(p.id)}"` : ''} alt="" decoding="async">`;
const label = p => `${p.v ? t('video') : t('photo')}, ${X.full(dayOf(p))}, ${time(p)}${p.by ? `, ${X.name(p.by)}` : ''}`;
const cell = (p, c = '') => `<button class="ph ${c}" style="--r:${Math.min(2.2, Math.max(.6, (p.w || 4) / (p.h || 3))).toFixed(3)}" data-a="photo" data-id="${p.id}" aria-label="${X.h(label(p))}">${img(p)}${p.v ? `<span class="vd">${X.ic('play')}${p.du ? X.ltr(secs(p.du)) : ''}</span>` : ''}${Q.includes(p) ? `<span class="up">${X.ic('clock')}</span>` : ''}<span class="tm" dir="ltr">${p.est ? '≈' : ''}${time(p)}</span>${p.c ? `<span class="cp">${X.h(p.c)}</span>` : ''}</button>`;
export function view() {
  if (!X) return ''; // still starting; drawn right after
  const l = list(), nv = l.filter(p => p.v).length, ne = l.filter(p => p.est).length, cover = [...l].reverse().find(p => !p.v && p.w > p.h) || [...l].reverse().find(p => !p.v) || l.at(-1), addB = `<label class="btn addp">${X.ic('image-plus')}<span>${t('alAdd')}</span><input type="file" accept="image/*,video/*" multiple data-c="addphotos"></label><div class="cams">${[['image/*', 'camera', 'camPhoto'], ['video/*', 'video', 'camVideo']].map(([a, i, k]) => `<label class="btn ghost addp">${X.ic(i)}<span>${t(k)}</span><input type="file" accept="${a}" capture="environment" data-c="camera"></label>`).join('')}</div>`;
  if (!l.length) return X.head(t('album')) + `<section class="card alz"><div class="fan" aria-hidden="true">${['xmas-square', 'plaka', 'xmas-village'].map(x => `<i>${X.pic(x)}</i>`).join('')}</div><h2>${t('alEmpty')}</h2><p>${t('alIntro')}</p>${addB}<p class="note">${t('camNote')}</p><p class="note" id="alst">${statusText()}</p></section>${fam.F ? '' : X.groupCard()}`;
  return X.head(t('album')) + `<section class="alh">${cover ? img(cover) : ''}<div><h2>${t('alTitle')}</h2><p>${[t('alPhotos', { n: l.length - nv }), nv ? t('alVideos', { n: nv }) : ''].filter(Boolean).join(' · ')}</p></div></section>
    <div class="ala">${addB}<button class="btn ghost" data-a="slides">${X.ic('play')}${t('slides')}</button><button class="btn ghost" data-a="movie">${X.ic('film')}${t('movie')}</button><button class="btn ghost" data-a="getall">${X.ic('download')}${t('getAll')}</button></div><p class="note" id="alst" role="status">${statusText()}</p><div class="prog" id="albar" ${bar() < 0 ? 'hidden' : ''}><i style="width:${Math.max(2, bar())}%"></i></div>${ne ? `<p class="note">${t('alEst', { n: ne })}</p>` : ''}${fam.F ? '' : X.groupCard()}
    ${days().map(([d, ps]) => { const n = DATES.indexOf(d), big = ps.length > 3 && !ps[0].v && ps[0].w > ps[0].h * 1.2 ? ps[0] : null; /* large only when it is really the first */ return `<section class="ald"><header><b>${Number(d.slice(8))}</b><div><small>${n >= 0 ? `${t('tripDay', { n: n + 1 })} · ` : ''}${X.full(d)}</small><h2>${n >= 0 ? X.h(L(DAYS[d][1])) : X.full(d)}</h2></div><button class="ib" data-a="getday" data-day="${d}" aria-label="${t('saveDay')}: ${X.full(d)}">${X.ic('download')}</button></header><div class="wall">${big ? cell(big, 'wide1') : ''}${ps.filter(p => p !== big).map(p => cell(p)).join('')}</div></section>`; }).join('')}`;
}

// ---- one photo or video, full screen
const stage = c => { const d = document.createElement('dialog'); d.className = 'stage ' + c; document.body.append(d); d.addEventListener('close', () => d.remove()); d.showModal(); return d; };
export function open(id) {
  let l = list(), i = Math.max(0, l.findIndex(p => p.id === id)), url = '', gen = 0; const d = stage('view'), rtl = document.documentElement.dir === 'rtl'; d.innerHTML = `<div class="pic"></div><div class="tb"><button class="ib" data-q="x" aria-label="${t('close')}">${X.ic('x')}</button><p></p><button class="ib" data-q="save" aria-label="${t('saveOne')}">${X.ic('download')}</button><button class="ib" data-q="edit" aria-label="${t('edit')}">${X.ic('pencil')}</button><button class="ib" data-q="del" aria-label="${t('delete')}">${X.ic('trash-2')}</button></div><button class="ib nx prev flip" data-q="prev" aria-label="${t('prevP')}">${X.ic('chevron-left')}</button><button class="ib nx next flip" data-q="next" aria-label="${t('nextP')}">${X.ic('chevron-right')}</button><p class="cap" dir="auto"></p>`;
  const box = d.querySelector('.pic'), show = async () => {
    const p = l[i], g = ++gen; if (!p) return d.close(); const own = fam.boss() || p.by === S.me; for (const k of ['edit', 'del']) d.querySelector(`[data-q=${k}]`).hidden = !own; d.querySelector('.tb p').innerHTML = `<b>${X.full(dayOf(p))}</b><small>${X.ltr(time(p))}${p.est ? ` (${t('estT')})` : ''}${p.by ? ` · ${X.h(X.name(p.by))}` : ''}</small>`; d.querySelector('.cap').textContent = p.c || ''; box.innerHTML = '<span class="ld"></span>'; thumbUrl(p).then(u => { if (g === gen && !box.querySelector('.fin')) { box.innerHTML = `<img src="${u}" alt=""><span class="ld"></span>`; } }, () => { });
    try { const b = await full(p, x => { const e = box.querySelector('.ld'); if (g === gen && e && x < 1) e.textContent = Math.round(x * 100) + '%'; }); if (g !== gen || !d.open) return; const old = url; url = URL.createObjectURL(b); box.innerHTML = p.v ? `<video class="fin" src="${url}" controls playsinline autoplay loop></video>` : `<img class="fin" src="${url}" alt="${X.h(label(p))}">`; if (old) URL.revokeObjectURL(old); const v = box.querySelector('video'); v?.play().catch(() => { }); if (v) v.onerror = () => { if (g === gen) box.insertAdjacentHTML('beforeend', `<p class="er">${t('alNoPlay')}</p>`); }; const n = l[i + 1]; if (n && !n.v) full(n).catch(() => { }); }
    catch (e) { if (g === gen) { box.querySelector('.ld')?.remove(); box.insertAdjacentHTML('beforeend', `<p class="er">${msg(e)}</p>`); } }
  }, move = n => { if (l[i + n]) { i += n; show(); } };
  d.addEventListener('close', () => { gen++; if (url) URL.revokeObjectURL(url); }); d.addEventListener('keydown', e => { const f = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key]; if (f) move(f); });
  let x0 = 0, y0 = 0; box.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : NaN; y0 = e.touches[0].clientY; }, { passive: true }); box.addEventListener('touchend', e => { const c = e.changedTouches[0], x = c.clientX - x0, y = c.clientY - y0; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.4) move((x < 0) === !rtl ? 1 : -1); else if (y > 110 && Math.abs(x) < 60) d.close(); });
  d.onclick = async e => {
    const q = e.target.closest('[data-q]')?.dataset.q, p = l[i]; if (!q) return; if (q === 'x') d.close(); if (q === 'prev') move(-1); if (q === 'next') move(1);
    if (q === 'save') try { hand([new File([await full(p)], fname(p), { type: p.ty })]); } catch (x) { X.toast(msg(x)); }
    if (q === 'edit') { const v = await X.form(t('edit'), X.fld('c', t('caption'), p.c || '', 'text', 'maxlength="120"') + X.fld('at', t('takenAt'), p.at.slice(0, 16), 'datetime-local', 'required')); if (!v) return; const at = v.at + p.at.slice(16); if (v.at !== p.at.slice(0, 16) && media.isAt(at)) { p.at = at; delete p.est; p.hand = 1; } p.c = v.c.trim(); await db.save(); await keepQ(); fam.changed(); l = list(); i = l.findIndex(y => y.id === p.id); show(); if (on()) X.render(); }
    if (q === 'del') { if (!await X.ask(t('alDel'), t('delete'), true)) return; await remove(p); l = list(); i = Math.min(i, l.length - 1); if (on()) X.render(); show(); }
  }; show();
}
async function remove(p) { Q = Q.filter(q => q.id !== p.id); S.photos = S.photos.filter(x => x.id !== p.id); await keepQ(); await db.save(); fam.changed(); for (const k of 'tf') await db.del('files', F(p.id, k)); const u = urls.get(p.id); if (u) { urls.delete(p.id); setTimeout(() => URL.revokeObjectURL(u), 2000); } if (p.tp) vault.erase([...p.tp, ...(p.fp || [])], p.k).catch(() => { }); }

// ---- slideshow
/** Choose the music, with a short listen first. go(id, player) runs straight from the tap. */
async function pickMusic(title, yes, go) {
  let id = (await db.get('kv', 'music')) || 'gymnopedie', own = await db.get('kv', 'musicOwn'), pl = null, on = ''; const row = (k, n, s, play = true) => `<div class="li mu"><label class="ck"><input type="radio" name="mu" value="${k}" ${k === id ? 'checked' : ''}><span><b>${X.h(n)}</b>${s ? `<small dir="auto">${X.h(s)}</small>` : ''}</span></label>${play ? `<button type="button" class="ib" data-pl="${k}" aria-label="${t('listen')}: ${X.h(n)}">${X.ic('play')}</button>` : ''}</div>`;
  const body = () => tunes.TUNES.map(([k, n]) => row(k, L(n), tunes.info(k).author)).join('') + row('box', t('muBox'), '') + (own ? row('own', own, t('muMine')) : '') + row('none', t('muNone'), '', false), d = X.sheet(title, `<p class="must" id="must" role="status">${t('muTap')}</p><div class="mus">${body()}</div><label class="btn ghost addp wide">${X.ic('music')}<span>${t('muOwn')}</span><input type="file" accept="audio/*,.mp3,.m4a,.wav,.aac"></label><p class="note">${t('muNote')}</p>`, `<button type="button" class="btn" data-ok>${yes}</button>`); d.classList.add('tall');
  if (!d.querySelector('input:checked')) d.querySelector('input[type=radio]').checked = true; const say = k => { d.querySelector('#must').textContent = t(k); }, hush = () => { pl?.stop(); pl = null; on = ''; d.querySelectorAll('[data-pl]').forEach(b => { b.innerHTML = X.ic('play'); }); };
  d.addEventListener('close', hush); d.addEventListener('click', e => { const b = e.target.closest('[data-pl]'); if (!b) return; const k = b.dataset.pl, was = on; hush(); if (was === k) return say('muTap'); on = k; b.innerHTML = '<span class="ld2"></span>'; say('muLoad'); d.querySelector(`input[value="${k}"]`).checked = true; pl = tunes.player(); pl.start(k).then(() => { if (on !== k) return; b.innerHTML = X.ic('pause'); say('muPlay'); }, x => { if (on === k) hush(); say('muTap'); X.toast(msg(x)); }); });
  d.querySelector('input[type=file]').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 25e6) return X.toast(t('muBig')); hush(); try { await db.put('files', 'mu/own', new Blob([await f.arrayBuffer()], { type: f.type })); await tunes.samples('own', 44100); own = f.name.replace(/\.\w+$/, '').slice(0, 60); await db.put('kv', 'musicOwn', own); id = 'own'; d.querySelector('.mus').innerHTML = body(); } catch { own = null; await db.del('files', 'mu/own'); await db.del('kv', 'musicOwn'); X.toast(t('alFormat')); } };
  d.querySelector('[data-ok]').onclick = () => { const k = d.querySelector('input[name=mu]:checked')?.value || 'none'; hush(); db.put('kv', 'music', k); d.close(); go(k); };
}
export const slides = () => list().length ? pickMusic(t('slides'), t('startS'), show) : null;
async function show(mu) {
  const l = list(); const au = tunes.player(); au.start(mu).then(ok => { if (ok) X.toast(t('muVol')); }, e => X.toast(msg(e))); const d = stage('show'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; d.innerHTML = `<div class="ly"></div><div class="tb"><button class="ib" data-q="x" aria-label="${t('close')}">${X.ic('x')}</button><p></p><button class="ib" data-q="snd" aria-pressed="true" aria-label="${t('music')}">${X.ic('music')}</button><button class="ib" data-q="pp" aria-label="${t('pause')}">${X.ic('pause')}</button></div><i class="br"><b></b></i>`;
  const ly = d.querySelector('.ly'), seq = []; let day = ''; for (const p of l) { if (dayOf(p) !== day) seq.push({ day: day = dayOf(p) }); seq.push({ p }); }
  let i = -1, timer = null, paused = false, lock = null, open = true, made = []; try { lock = await navigator.wakeLock?.request('screen'); } catch { }
  if (!d.open) { au.stop(); return lock?.release(); } d.requestFullscreen?.().catch(() => { });
  const next = async () => {
    clearTimeout(timer); if (!open) return; i = (i + 1) % seq.length; const s = seq[i], my = i; d.querySelector('.br b').style.width = `${(i + 1) / seq.length * 100}%`; let e, ms = 4300;
    if (s.day) { const n = DATES.indexOf(s.day); e = document.createElement('div'); e.className = 'dcard'; e.innerHTML = `<b>${Number(s.day.slice(8))}</b><h2>${n >= 0 ? X.h(L(DAYS[s.day][1])) : ''}</h2><p>${X.full(s.day)}</p>`; ms = 2500; }
    else { let b; try { b = await Promise.race([full(s.p), new Promise((_, no) => setTimeout(no, s.p.v ? 25000 : 9000))]); } catch { try { b = await blobOf(s.p, 't'); } catch { return void (timer = setTimeout(next, 60)); } } if (!open || my !== i) return; const u = URL.createObjectURL(b); made.push(u); e = document.createElement('div'); e.className = 'fr'; const vid = b.type.startsWith('video/'); const th = urls.get(s.p.id); e.innerHTML = `${th ? `<img class="bg" src="${th}" alt="">` : ''}${vid ? `<video src="${u}" playsinline autoplay></video>` : `<img class="fg kb${i % 4}" src="${u}" alt="">`}<p class="cap">${s.p.c ? `<b dir="auto">${X.h(s.p.c)}</b>` : ''}<small>${X.ltr(time(s.p))}${s.p.by ? ` · ${X.h(X.name(s.p.by))}` : ''}</small></p>`; const v = e.querySelector('video'); if (v) { ms = 15000; au.duck(true); v.onended = () => { if (my === i && !paused) next(); }; v.onerror = () => { if (my === i) next(); }; v.play().catch(() => { v.muted = true; v.play().catch(() => { }); }); } else { au.duck(false); await e.querySelector('.fg').decode().catch(() => { }); } }
    if (!open || my !== i) return; ly.append(e); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('in'))); for (const o of [...ly.children].slice(0, -1)) setTimeout(() => o.remove(), still ? 0 : 1200); while (made.length > 4) { const u = made.shift(); setTimeout(() => URL.revokeObjectURL(u), 3000); } if (!paused) timer = setTimeout(next, ms);
  };
  d.addEventListener('close', () => { open = false; clearTimeout(timer); au.stop(); lock?.release().catch(() => { }); made.forEach(u => URL.revokeObjectURL(u)); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); });
  const pause = v => { paused = v; d.classList.toggle('pz', v); const b = d.querySelector('[data-q=pp]'); b.innerHTML = X.ic(v ? 'play' : 'pause'); b.setAttribute('aria-label', t(v ? 'resumeS' : 'pause')); const w = ly.lastElementChild?.querySelector('video'); if (v) { clearTimeout(timer); w?.pause(); } else if (w && !w.ended) { w.play().catch(() => { }); timer = setTimeout(next, 15000); } else timer = setTimeout(next, 1500); };
  d.onclick = e => { const q = e.target.closest('[data-q]')?.dataset.q; if (q === 'x') d.close(); else if (q === 'snd') { const v = au.toggle(); e.target.closest('button').setAttribute('aria-pressed', v); } else pause(!paused); }; next();
}

// ---- saving: single files, a day, everything
const safe = s => String(s || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-').slice(0, 24), fname = p => `${p.at.slice(0, 10)}_${p.at.slice(11).replace(/:/g, '-')}${p.by ? '_' + safe(X.name(p.by)) : ''}_${p.id.slice(-4)}.${p.v ? /webm/.test(p.ty) ? 'webm' : 'mp4' : { 'image/heic': 'heic', 'image/heif': 'heif', 'image/png': 'png', 'image/webp': 'webp' }[p.ty] || 'jpg'}`;
/** iPhone: the share sheet has "Save Image". Android: straight to the phone's downloads, which the gallery shows. */
async function hand(files) {
  if (X.IOS && navigator.canShare?.({ files })) try { await navigator.share({ files }); return; } catch (e) { if (e.name === 'AbortError') return; }
  for (const f of files) { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 12e4); await new Promise(r => setTimeout(r, files.length > 1 ? 450 : 0)); }
}
/** Progress sheet. job(setProgress, isCancelled) returns [{files, name}] ready to save, one button for each. */
export async function ready(title, note, job) {
  const d = X.sheet(title, `<p class="wt">${note}</p><div class="prog"><i style="width:0"></i></div><p class="pp" role="status"></p><div class="out btns"></div>`); let dead = false; d.addEventListener('close', () => { dead = true; }); let lock; try { lock = await navigator.wakeLock?.request('screen'); } catch { }
  try {
    const r = await job((p, s) => { if (dead) return; d.querySelector('.prog i').style.width = Math.round(p * 100) + '%'; d.querySelector('.pp').textContent = s || Math.round(p * 100) + '%'; }, () => dead); if (dead || !r) return; d.querySelector('.prog').remove(); d.querySelector('.wt').textContent = r.note || t(X.IOS ? 'rdyIOS' : 'rdyAnd'); d.querySelector('.pp').textContent = r.warn || ''; const o = d.querySelector('.out');
    if (r.video) { const u = URL.createObjectURL(r.video); o.insertAdjacentHTML('beforebegin', `<video class="mv" src="${u}" controls playsinline></video>`); d.addEventListener('close', () => URL.revokeObjectURL(u)); }
    for (const x of r.out) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.innerHTML = X.ic('download') + `<span>${X.h(x.name)}</span>`; b.onclick = () => hand(x.files).catch(() => X.toast(t('error'))); o.append(b); }
    if (r.video && navigator.canShare?.({ files: r.out[0].files })) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.innerHTML = X.ic('share-2') + t('share'); b.onclick = () => navigator.share({ files: r.out[0].files }).catch(() => { }); o.append(b); }
  } catch (e) { if (!dead) { console.error(e); d.querySelector('.prog')?.remove(); d.querySelector('.pp').textContent = msg(e); } } finally { lock?.release().catch(() => { }); }
}
async function gather(l, up, stop) { const out = []; let miss = 0, n = 0; for (const p of l) { if (stop()) return null; try { out.push({ p, b: await full(p) }); } catch { miss++; } up(++n / l.length, t('alGather', { a: n, b: l.length })); } if (!out.length) throw new Error('net'); return { out, miss }; }
export const getDay = d => ready(t('saveDay'), t('alKeepOpen'), async (up, stop) => { const g = await gather(list().filter(p => dayOf(p) === d), up, stop); if (!g) return; const f = g.out.map(({ p, b }) => new File([b], fname(p), { type: p.ty })), out = []; for (let i = 0; i < f.length; i += 20) out.push({ files: f.slice(i, i + 20), name: f.length > 20 ? t('partN', { a: i + 1, b: Math.min(i + 20, f.length) }) : t('saveN', { n: f.length }) }); return { out, warn: g.miss ? t('alMiss', { n: g.miss }) : '' }; });
export const getAll = () => ready(t('getAll'), t('alKeepOpen'), async (up, stop) => {
  const g = await gather(list(), (p, s) => up(p * .85, s), stop); if (!g) return; const MAX = 45e7, sets = [[]]; let sz = 0; for (const x of g.out) { if (sz + x.b.size > MAX && sets.at(-1).length) { sets.push([]); sz = 0; } sets.at(-1).push(x); sz += x.b.size; } const out = [];
  for (const [i, s] of sets.entries()) { if (stop()) return; const files = s.map(({ p, b }) => ({ name: `${dayOf(p)}/${fname(p)}`, blob: b, at: p.at })); files.unshift({ name: 'album.html', blob: page(s.map(x => x.p)), at: media.athens(Date.now()) }); const z = await media.zip(files, q => up(.85 + .15 * (i + q) / sets.length, t('packing'))), nm = `Athens-album${sets.length > 1 ? `-${i + 1}` : ''}.zip`; out.push({ files: [new File([z], nm, { type: 'application/zip' })], name: `${nm} · ${X.mb(z.size)}` }); }
  return { out, note: t(X.IOS ? 'zipIOS' : 'zipAnd'), warn: g.miss ? t('alMiss', { n: g.miss }) : '' };
});
/** album.html inside the ZIP: the same album, opens in any browser. */
function page(l) {
  const o = {}, e = X.h; for (const p of l) (o[dayOf(p)] ||= []).push(p); return new Blob([`<!doctype html><html lang="${lang}" dir="${document.documentElement.dir}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t('alTitle')}</title><style>body{margin:0;background:#EEF3F6;color:#1B2A36;font:17px/1.5 system-ui,sans-serif}header{background:#14463B;color:#fff;padding:56px 24px;text-align:center}h1{margin:0;font-size:40px}section{max-width:1200px;margin:auto;padding:28px 14px}h2{margin:0 0 14px;color:#A61E2E;font-size:28px}h2 small{display:block;color:#526472;font-size:16px;font-weight:400}.w{display:flex;flex-wrap:wrap;gap:8px}.w::after{content:"";flex-grow:9999}figure{margin:0;position:relative;flex:var(--r) 1 calc(var(--r)*230px)}figure>*:first-child{display:block;width:100%;height:100%;object-fit:cover;aspect-ratio:var(--r);border-radius:10px;background:#cfdddb}figcaption{position:absolute;inset:auto 0 0;padding:18px 12px 8px;color:#fff;background:linear-gradient(#0000,#000a);border-radius:0 0 10px 10px;font-size:14px}</style><header><h1>${t('alTitle')}</h1><p>${X.full(l[0].at.slice(0, 10))} – ${X.full(l.at(-1).at.slice(0, 10))}</p></header>${Object.entries(o).map(([d, ps]) => `<section><h2>${DAYS[d] ? e(L(DAYS[d][1])) : X.full(d)}<small>${X.full(d)}</small></h2><div class="w">${ps.map(p => { const f = `${d}/${encodeURIComponent(fname(p))}`; return `<figure style="--r:${((p.w || 4) / (p.h || 3)).toFixed(3)}">${p.v ? `<video src="${f}" controls preload="metadata"></video>` : `<a href="${f}" style="display:contents"><img src="${f}" loading="lazy" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px"></a>`}${p.c && !p.v ? `<figcaption>${e(p.c)}</figcaption>` : ''}</figure>`; }).join('')}</div></section>`).join('')}</html>`], { type: 'text/html' });
}
/** Spread evenly over the trip, so that a short film still shows every day. */
export const pickSome = (l, n) => l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor(i * l.length / n)]);
export async function movie() {
  const l = list(); if (!l.length) return; let n = 40; if (l.length > 40) { const v = await X.pickOne(t('movie'), t('movieLen'), [['40', t('movieS')], ['150', t('movieL')]]); if (!v) return; n = +v; }
  const pick = pickSome(l, n);
  return pickMusic(t('movie'), t('movie'), mu => ready(t('movie'), t('movieWait'), async (up, stop) => { const { film } = await import('./movie.js'), g = await gather(pick, (p, s) => up(p * .25, s), stop); if (!g) return; await document.fonts?.load('700 60px Rubik', 'א').catch(() => { });
    const seq = []; let d = ''; for (const { p, b } of g.out) { if (dayOf(p) !== d) { d = dayOf(p); const k = DATES.indexOf(d); seq.push({ card: [String(Number(d.slice(8))), k >= 0 ? L(DAYS[d][1]) : '', X.full(d)] }); } seq.push({ p, b, th: await blobOf(p, 't').catch(() => null) }); }
    const r = await film({ title: t('alTitle'), sub: `${X.full(l[0].at.slice(0, 10))} – ${X.full(l.at(-1).at.slice(0, 10))}`, end: t('theEnd'), music: await tunes.samples(mu, 48000).catch(() => { X.toast(t('muFail')); return null; }), credit: tunes.credit(mu) ? `♪ ${tunes.credit(mu)}` : '', seq, rtl: document.documentElement.dir === 'rtl' }, p => up(.25 + p * .75, t('movieP', { p: Math.round(p * 100) })), stop); if (!r) return; const nm = `Athens-film.${r.ext}`; return { video: r.blob, out: [{ files: [new File([r.blob], nm, { type: r.blob.type })], name: `${nm} · ${X.mb(r.blob.size)}` }], warn: g.miss ? t('alMiss', { n: g.miss }) : '' }; }));
}

// ---- documents that the family chose to share
export const unshared = async () => (await db.all('docs')).filter(d => !S.shared.some(x => x.id === d.id));
export async function shareDocs(l, on) { let n = 0; for (const d of l) { const k = fam.newKey(), fp = await vault.send(d.blob, k, 'd'); S.shared.push({ id: d.id, name: d.name, type: d.type, ts: d.ts, size: d.size, ...(d.cat ? { cat: d.cat } : {}), k, fp }); await db.save(); on?.(++n); } await fam.changed(true); }
export async function unshare(id) { const d = S.shared.find(x => x.id === id); if (!d) return; S.shared = S.shared.filter(x => x !== d); await db.save(); fam.changed(); vault.erase(d.fp, d.k).catch(() => { }); }
let pd = false;
export async function pullDocs() {
  if (pd || !fam.F || fam.F.joining) return; pd = true; let n = 0; try {
    const have = await db.all('docs'); for (const d of have) if (d.sh && !S.shared.some(x => x.id === d.id)) { await db.del('docs', d.id); n++; }
    for (const d of S.shared) if (!have.some(x => x.id === d.id) && navigator.onLine) try { const blob = await vault.fetchAll(d.fp, d.k, 'd', d.type); await db.put('docs', d.id, { id: d.id, name: d.name, type: d.type, ts: d.ts, size: d.size, ...(d.cat ? { cat: d.cat } : {}), sh: 1, blob }); n++; } catch (e) { console.warn('document', e.message); }
    if (n) X.docs(); } finally { pd = false; }
}
