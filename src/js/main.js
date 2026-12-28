import { t, L, lang, setLang, guessLang, locale, LANGS } from './i18n.js';
import * as db from './store.js'; import { S } from './store.js';
import { forecast } from './weather.js';
import { dayStops, dayLegs, gmapsDay, COLORS } from './tour.js';
import { ABOUT } from './about.js';
import { heb, hebHours } from './hebrew.js';
import { PLACES, MARKETS, TRANSPORT, FESTIVE, PHRASES, DATES, TRIP, uid, colour, defaults, DAYS, MOOD } from './seed.js';
import { dist, bearing, fmtDist, progress, search, parseLoc, settle, zoned } from './geo.js';
import ICONS from 'virtual:icons'; import CREDITS from '../../assets/photos.json';
const M = () => import('./map.js');
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS['map-pin']}</svg>`;
const ltr = s => `<bdi dir="ltr">${h(s)}</bdi>`;
const PH = new Set(Object.keys(CREDITS)), pic = (id, alt = '', c = '') => PH.has(id) ? `<img class="${c}" src="photos/${id}.webp" alt="${h(alt)}" loading="lazy" decoding="async">` : '', thumb = id => `<img class="th" src="photos/${id}-s.webp" alt="" loading="lazy" decoding="async">`;
const TINT = { coffee: 'a', utensils: 'a', 'cake-slice': 'a', bed: 'b', moon: 'b', plane: 'c', 'plane-landing': 'c', 'plane-takeoff': 'c', luggage: 'c', 'car-taxi-front': 'd', 'train-front': 'd', bus: 'd', footprints: 'e', blocks: 'e', trees: 'e' }, dot = (i, c) => `<span class="dot ${c || TINT[i] || 'g'}">${ic(i)}</span>`;
const aPhoto = a => PH.has(a.place) ? a.place : ({ utensils: 'food', coffee: a.time > '14' ? 'cocoa' : '', 'cake-slice': 'sweets' })[a.icon] || '';
const applyTheme = () => { const n = S.theme === 'night' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = n ? 'night' : 'light'; };
const place = id => PLACES.find(p => p.id === id), member = id => S.members.find(m => m.id === id);
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let route = ['home'], tour = null, wxBusy = false, day = null, mapmod = null, pos = null, posErr = '', heading = null, nav = null, cat = '', pick = null, installEvt = null, dl = null, poi = null, mapErr = '', shellReady = false;

// ---- dates. Plan times are wall-clock times in Athens.
const nowParts = () => { const f = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TRIP.tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).map(p => [p.type, p.value])); return { d: `${f.year}-${f.month}-${f.day}`, t: `${f.hour}:${f.minute}` }; };
const dfmt = (d, o) => d ? new Intl.DateTimeFormat(locale(), { ...o, timeZone: 'UTC' }).format(new Date(d.slice(0, 10) + 'T12:00Z')) : '';
const full = d => dfmt(d, { weekday: 'long', day: 'numeric', month: 'long' });
const ago = ts => { const m = Math.max(0, Math.round((Date.now() - ts) / 6e4)); return t('ago', { t: m < 60 ? `${m} ${t('minutes')}` : m < 2880 ? `${Math.round(m / 60)} ${t('hours')}` : `${Math.round(m / 1440)} ${t('days')}` }); };
const stamp = ts => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ts);
const money = (v, c = 'EUR') => new Intl.NumberFormat(locale(), { style: 'currency', currency: c, maximumFractionDigits: v % 1 ? 2 : 0 }).format(v);
const tzOf = code => code?.toUpperCase() === 'TLV' ? 'Asia/Jerusalem' : TRIP.tz;
const dayPlan = d => S.plan.filter(a => a.date === d).sort((a, b) => (a.time || '00').localeCompare(b.time || '00'));
const mb = n => `${(n / 1048576).toFixed(n > 1e8 ? 0 : 1)} ${lang === 'he' ? 'מ״ב' : 'MB'}`;
const far = m => lang === 'he' ? h(fmtDist(m, true)) : ltr(fmtDist(m));
const mins = n => `<span>${n}&nbsp;${t('minutes')}</span>`;
const city = c => (lang === 'he' && { TLV: 'תל אביב', ATH: 'אתונה' }[c?.toUpperCase()]) || c;

// ---- small UI helpers
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3800); }
function sheet(title, body, foot = '') {
  const d = document.createElement('dialog'); d.className = 'sheet';
  d.innerHTML = `<form method="dialog" novalidate><header><h2>${h(title)}</h2><button type="button" class="ib" data-x aria-label="${t('close')}">${ic('x')}</button></header><div class="sb">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</form>`;
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); d.showModal(); return d;
}
const ask = (q, yes, danger) => new Promise(ok => { const d = sheet(q, '', `<button type="button" class="btn ghost" data-x>${t('cancel')}</button><button type="button" class="btn ${danger ? 'red' : ''}" data-y>${yes}</button>`); let r = false; d.classList.add('ask'); $('[data-y]', d).onclick = () => { r = true; d.close(); }; d.addEventListener('close', () => ok(r)); });
const fld = (k, label, v = '', type = 'text', extra = '') => `<label class="f"><span>${label}</span><input name="${k}" type="${type}" value="${h(v)}" ${extra}></label>`;
const sel = (k, label, v, o) => `<label class="f"><span>${label}</span><select name="${k}">${o.map(([a, b]) => `<option value="${h(a)}" ${a === v ? 'selected' : ''}>${h(b)}</option>`).join('')}</select></label>`;
/** Form in a sheet. Resolves with the values, 'delete', or null. */
const form = (title, body, { del, check } = {}) => new Promise(ok => {
  const d = sheet(title, body, `${del ? `<button type="button" class="btn ghost redt" data-del>${ic('trash-2')}${t('delete')}</button>` : ''}<button type="submit" class="btn">${t('save')}</button>`); let r = null;
  $('form', d).addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target), v = Object.fromEntries(f); v._ = f; const bad = check?.(v); if (bad) { const i = $(`[name="${bad}"]`, d); i?.focus(); i?.closest('.f')?.classList.add('bad'); toast(t('required')); return; } r = v; d.close(); });
  $('[data-del]', d)?.addEventListener('click', async () => { if (await ask(t('confirmDelete'), t('delete'), true)) { r = 'delete'; d.close(); } });
  d.addEventListener('close', () => ok(r));
});
const pickFile = accept => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; if (accept) i.accept = accept; i.style.display = 'none'; document.body.append(i); i.onchange = () => { ok(i.files[0]); i.remove(); }; i.oncancel = () => { ok(null); i.remove(); }; i.click(); });
async function give(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
const commit = async () => { try { await db.save(); } catch { toast(t('error')); } render(); };
const go = r => { location.hash = '/' + r; };
const ext = (u, l, i = 'external-link', c = 'btn ghost') => `<a class="${c}" href="${h(u)}" target="_blank" rel="noopener">${ic(i)}<span>${l}</span></a>`;
const gmaps = p => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
const head = (title, right = '', photo = '') => `<header class="top"><button class="ib flip" data-a="back" aria-label="${t('back')}">${ic('chevron-left')}</button><h1>${title}</h1>${right || '<span class="ib"></span>'}</header>${photo ? `<div class="ban">${pic(photo)}</div>` : ''}`;
const lights = () => `<svg class="gar" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q50 34 100 8T200 8T300 8T400 4" fill="none" stroke="#0b2a24" stroke-width="1.6"/></svg><div class="bulbs" aria-hidden="true">${Array.from({ length: 13 }, (_, i) => `<i style="--i:${i};--y:${[4, 15, 19, 9, 10, 18, 15, 7, 13, 19, 12, 9, 6][i]}px"></i>`).join('')}</div>`;
const snow = () => `<div class="snow" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--d:${9 + (i * 5) % 9}s;--w:${-(i * 7) % 16}s;--s:${2 + (i * 3) % 4}px"></i>`).join('')}</div>`;
const empty = (i, m, b = '') => `<div class="empty">${ic(i)}<p>${m}</p>${b}</div>`;

// ---- screens
const V = {
  home() {
    const n = nowParts(), inTrip = n.d >= TRIP.start && n.d <= TRIP.end, d = inTrip ? n.d : TRIP.start, list = dayPlan(d).filter(a => !a.done && (!inTrip || !a.time || a.time >= n.t)).slice(0, 4);
    const hr = +n.t.slice(0, 2), [gr, k] = n.d === '2027-01-01' ? ['Καλή χρονιά', 'gy'] : hr < 12 ? ['Καλημέρα', 'gm'] : hr < 17 ? ['Καλό απόγευμα', 'ga'] : ['Καλησπέρα', 'ge'], who = S.me ? L(member(S.me)?.name) : '', w = S.weather?.days?.find(x => x.d === d) || S.weather?.days?.[0];
    const tiles = [['flights', 'plane', 'c'], ['hotel', 'hotel', 'b'], ['documents', 'file-text', 'g'], ['budget', 'wallet', 'e'], ['places', 'landmark', 'a'], ['transport', 'train-front', 'd'], ['phrasebook', 'languages', 'c'], ['emergency', 'siren', 'r']], nx = list[0], np = nx && (place(nx.place) || null), cd = count(n);
    return `<section class="hero">${pic('acropolis-night', '', 'hi').replace('loading="lazy"', 'fetchpriority="high"')}${snow()}${lights()}<div class="ht"><p class="logo">${lang === 'he' ? 'אתונה <b>לייב</b>' : 'ATHENS <b>LIVE</b>'}</p><h1><bdi${lang === 'he' ? '' : ' lang="el"'}>${lang === 'he' ? t(k) : gr}${who ? `, ${h(who)}` : ''}!</bdi></h1><p>${lang === 'el' || lang === 'he' ? t('tagline') : t(k) + ' · ' + t('tagline')}</p></div>${w ? `<a class="hw" href="#/weather">${ic(wxi(w.c))}${ltr(Math.round(w.hi) + '°')}</a>` : ''}</section>
    ${cd}${!installed() && !S.installSeen ? installCard() : ''}
    ${nx ? `<section class="next"><button class="np" data-a="open" data-id="${nx.id}">${pic(aPhoto(nx) || DAYS[d][0], '')}<span class="nt"><small>${inTrip ? t('upNext') : `${t('firstUp')} · ${dfmt(d, { weekday: 'short', day: 'numeric', month: 'short' })}`}</small><b>${h(L(nx.title))}</b>${nx.time ? `<em>${ltr(nx.time)}</em>` : ''}</span></button>${list.length > 1 ? `<div class="nl">${list.slice(1).map(item).join('')}</div>` : ''}<a class="all" href="#/trip/${d}">${t('plan')}${ic('chevron-right', 'flip')}</a></section>` : ''}
    <div class="sh"><h2>${t('week')}</h2><a href="#/trip">${t('seeAll')}</a></div><div class="car">${DATES.map((x, i) => `<a class="dc ${x < n.d ? 'past' : ''}" href="#/trip/${x}">${pic(DAYS[x][0])}<span><small>${dfmt(x, { weekday: 'short', day: 'numeric', month: 'short' })}</small><b>${h(L(DAYS[x][1]))}</b></span></a>`).join('')}</div>
    <div class="sh"><h2>${t('festive')}</h2><a href="#/festive">${t('seeAll')}</a></div><div class="car mk">${MARKETS.map(m => { const p = place(m.place); return `<a class="mc2" href="#/festive">${pic(m.photo || m.place)}<b>${h(L(m.name || p.name))}</b></a>`; }).join('')}</div>
    <div class="sh"><h2>${t('essentials')}</h2></div><nav class="tiles">${tiles.map(([k, i, c]) => `<a href="#/${k}">${dot(i, c)}<span>${t(k)}</span></a>`).join('')}</nav>`;
  },
  trip(d) {
    const n = nowParts(); day = DATES.includes(d) ? d : day || (DATES.includes(n.d) ? n.d : DATES[0]); const l = dayPlan(day);
    return `<header class="top"><h1>${t('trip')}</h1><button class="ib" data-a="ics" aria-label="${t('calendar')}">${ic('calendar-plus')}</button><button class="ib gold" data-a="edit" aria-label="${t('add')}">${ic('plus')}</button></header>
    <div class="days" role="tablist">${DATES.map(x => `<a role="tab" aria-selected="${x === day}" href="#/trip/${x}" class="${x === day ? 'on' : ''}"><small>${dfmt(x, { weekday: 'short' })}</small><b>${dfmt(x, { day: 'numeric' })}</b><small>${dfmt(x, { month: 'short' })}</small></a>`).join('')}</div>
    <div class="db">${pic(DAYS[day][0])}<div><small>${t('tripDay', { n: DATES.indexOf(day) + 1 })} · ${full(day)}</small><h2>${h(L(DAYS[day][1]))}</h2>${l.length ? `<p><i><b style="width:${l.filter(a => a.done).length / l.length * 100}%"></b></i>${t('progress', { a: l.filter(a => a.done).length, b: l.length })}</p>` : ''}</div></div>${dayCard(day)}<section class="card list tl">${l.length ? l.map(item).join('') : empty('calendar-x', t('nothing'))}</section><section class="card list"><div class="row"><h2>${ic('list-checks')}${t('todo')}</h2><button class="ib gold" data-a="chk" data-day="${day}" aria-label="${t('add')}: ${t('todo')}">${ic('plus')}</button></div>${S.check.filter(c => c.date === day).map(ckItem).join('')}</section><button class="btn wide ghost" data-a="edit">${ic('plus')}${t('add')}</button>`;
  },
  flights() {
    return head(t('flights'), '', 'airport') + S.flights.map(f => { const lead = f.dep && new Date(zoned(f.dep, tzOf(f.from)) - 108e5);
      return `<section class="card fl"><div class="row"><h2>${ic(f.dir === 'outbound' ? 'plane-takeoff' : 'plane-landing')}${t(f.dir)}</h2><button class="ib" data-a="flight" data-id="${f.id}" aria-label="${t('edit')}">${ic('pencil')}</button></div>
      <div class="legs" dir="${lang === 'he' ? 'rtl' : 'ltr'}"><div><b>${h(city(f.from))}</b><strong>${f.dep ? f.dep.slice(11) : '–'}</strong><small>${dfmt(f.dep, { weekday: 'short', day: 'numeric', month: 'short' })}</small></div>${ic('plane', lang === 'he' ? 'flip' : '')}<div><b>${h(city(f.to))}</b><strong>${f.arr ? f.arr.slice(11) : '–'}</strong><small>${dfmt(f.arr, { weekday: 'short', day: 'numeric', month: 'short' })}</small></div></div>
      <dl><dt>${t('flightNo')}</dt><dd>${f.no ? ltr(f.no) : t('notSet')}</dd><dt>${t('bookingCode')}</dt><dd>${f.ref ? ltr(f.ref) : t('notSet')}</dd>${lead ? `<dt>${t('beAtAirport')}</dt><dd>${ltr(new Intl.DateTimeFormat('en-GB', { timeZone: tzOf(f.from), hour: '2-digit', minute: '2-digit' }).format(lead))}</dd>` : ''}</dl></section>`; }).join('') + `<p class="note">${t('localTimes')}</p>`;
  },
  hotel() {
    const x = S.hotel, v = (a, l) => a ? (l ? ltr(a) : h(a)) : `<span class="dim">${t('notSet')}</span>`;
    return head(t('hotel'), `<button class="ib" data-a="hotel" aria-label="${t('edit')}">${ic('pencil')}</button>`, 'omonoia') + `<section class="card"><h2 class="big">${v(x.name)}</h2><dl><dt>${t('address')}</dt><dd><bdi>${v(x.address)}</bdi></dd><dt>${t('phone')}</dt><dd>${v(x.phone, 1)}</dd><dt>${t('bookingCode')}</dt><dd>${v(x.ref, 1)}</dd><dt>${t('checkin')}</dt><dd>${full(x.checkin)}</dd><dt>${t('checkout')}</dt><dd>${full(x.checkout)}</dd><dt>${t('location')}</dt><dd>${x.lat ? ltr(`${x.lat.toFixed(5)}, ${x.lon.toFixed(5)}`) : t('notSet')}</dd></dl>${x.note ? `<h3>${t('notes')}</h3><p class="pre">${h(L(x.note))}</p>` : ''}
      <div class="btns">${x.address ? `<button class="btn" data-a="driver">${ic('car-taxi-front')}${t('showDriver')}</button>` : ''}${x.phone ? `<a class="btn ghost" href="tel:${h(x.phone.replace(/[^+\d]/g, ''))}">${ic('phone')}${t('call')}</a>` : ''}${x.lat ? `<button class="btn ghost" data-a="walk" data-lat="${x.lat}" data-lon="${x.lon}" data-n="${h(x.name || t('hotel'))}">${ic('footprints')}${t('walk')}</button>` : ''}<button class="btn ghost" data-a="pickhotel">${ic('map-pin')}${t('pickOnMap')}</button><button class="btn ghost" data-a="hotelhere">${ic('locate-fixed')}${t('useMyLocation')}</button></div></section>`;
  },
  async documents() {
    const l = (await db.all('docs')).sort((a, b) => b.ts - a.ts);
    return head(t('documents'), `<button class="ib gold" data-a="adddoc" aria-label="${t('addDoc')}">${ic('plus')}</button>`) + (l.length ? `<section class="card list">${l.map(d => `<div class="li"><button class="lb" data-a="opendoc" data-id="${d.id}">${ic(d.type.startsWith('image/') ? 'image' : 'file-text')}<span><b>${h(d.name)}</b><small>${mb(d.size)} · ${stamp(d.ts)}</small></span></button><button class="ib" data-a="deldoc" data-id="${d.id}" aria-label="${t('delete')} ${h(d.name)}">${ic('trash-2')}</button></div>`).join('')}</section>` : `<section class="card">${empty('file-text', t('noDocs'))}</section>`) + `<button class="btn wide" data-a="adddoc">${ic('upload')}${t('addDoc')}</button><p class="note">${t('docsNote')}</p>`;
  },
  budget() {
    const sum = S.expenses.reduce((s, e) => s + (eur(e) ?? 0), 0), un = S.expenses.some(e => eur(e) == null), tr = settle(S.members, S.expenses, eur), nm = id => h(L(member(id)?.name));
    const left = S.target ? S.target - sum : null, cats = Object.entries(S.expenses.reduce((o, e) => (o[e.cat] = (o[e.cat] || 0) + (eur(e) ?? 0), o), {})).sort((a, b) => b[1] - a[1]);
    return head(t('budget'), `<button class="ib gold" data-a="exp" aria-label="${t('add')}">${ic('plus')}</button>`) + `<section class="card"><div class="sum"><div><span>${t('spent')}</span><strong>${money(sum)}</strong>${S.rate.v ? `<small>${money(sum * S.rate.v, 'ILS')}</small>` : ''}</div>${left != null ? `<div><span>${left < 0 ? t('over') : t('left')}</span><strong class="${left < 0 ? 'redt' : 'greent'}">${money(Math.abs(left))}</strong></div>` : ''}<div><span>${t('perPerson')}</span><strong>${money(Math.round(sum / Math.max(1, S.members.length) * 100) / 100)}</strong></div></div>
      ${un ? `<p class="warn">${t('rateNone')}</p>` : ''}${cats.map(([c, v]) => `<div class="bar"><span>${t('c_' + c)}</span><i><b style="width:${sum ? v / sum * 100 : 0}%"></b></i><em>${money(v)}</em></div>`).join('')}<div class="btns"><button class="btn ghost" data-a="target">${t('target')}</button><button class="btn ghost" data-a="rate">${S.rate.v ? ltr(`€1 = ₪${S.rate.v}`) : t('rate')}</button></div>${S.rate.v ? `<p class="note">${t('updated', { t: stamp(S.rate.ts) })}</p>` : ''}</section>
      ${S.expenses.length ? `<section class="card"><h2>${t('balances')}</h2>${tr.length ? tr.map(x => `<div class="row pad"><span>${t('owes', { a: nm(x.from), b: nm(x.to) })}</span><b>${money(Math.round(x.v * 100) / 100)}</b></div>`).join('') : `<p class="dim">${t('settled')}</p>`}</section>` : ''}
      <section class="card list">${S.expenses.length ? [...S.expenses].reverse().map(e => `<button class="lb li" data-a="exp" data-id="${e.id}">${ic({ food: 'utensils', transport: 'bus', tickets: 'ticket', hotel: 'bed', shopping: 'shopping-bag' }[e.cat] || 'wallet')}<span><b>${h(e.title) || t('c_' + e.cat)}</b><small>${dfmt(e.date, { day: 'numeric', month: 'short' })} · ${nm(e.by)}</small></span><b>${money(e.amount, e.cur)}</b></button>`).join('') : empty('wallet', t('noExp'))}</section>`;
  },
  places() { return head(t('places')) + PLACES.slice().sort((a, b) => S.favs.includes(b.id) - S.favs.includes(a.id)).map(p => info(p, p.info, p)).join('') + `<p class="note">${t('checked')}</p>`; },
  transport() { return head(t('transport'), '', 'metro') + TRANSPORT.map(x => info(x, x.text)).join('') + `<p class="note">${t('checked')}</p>`; },
  async festive() {
    let g = null; if (S.hotel.lat) try { mapmod ||= await M(); if (mapmod.pack || await mapmod.openPack()) g = await mapmod.loadGraph(); } catch { }
    const l = MARKETS.map(m => { const p = place(m.place), at = p || m, r = g && g.route(S.hotel, at); return { m, p: { ...at, name: m.name || p.name }, text: m.text || p.info, w: r ? r.mins : null }; }), when = m => S.plan.find(a => a.place === m.place && m.place)?.date;
    if (g) l.sort((a, b) => (a.w ?? 999) - (b.w ?? 999));
    return head(t('festive')) + l.map(({ m, p, text, w }) => info({ icon: m.icon, place: m.place, name: p.name, photo: m.photo || m.place, url: m.text ? '' : p.url, src: m.src || p.src }, text, p, [w != null ? w <= 45 ? t('fromHotel', { m: w }) : t('farHotel') : '', when(m) ? t('inPlan', { d: dfmt(when(m), { weekday: 'short', day: 'numeric', month: 'short' }) }) : ''])).join('') + `<h2 class="dh">${t('events')}</h2>` + FESTIVE.map(x => info(x, x.text, place(x.place))).join('') + `<p class="note">${t('checked')}</p>`; },
  phrasebook() { const k = { en: 2, he: 3, ar: 4, el: 2 }[lang]; return head(t('phrasebook'), '', 'plaka') + `<section class="card list">${PHRASES.map((p, i) => `<div class="ph"><div><b>${h(p[k])}</b><strong lang="el" dir="ltr">${h(p[0])}</strong>${lang === 'he' ? `<small>${h(p[5])}</small>` : `<small dir="ltr">${h(p[1])}</small>`}</div><button class="ib" data-a="say" data-i="${i}" aria-label="${t('listen')}: ${h(p[k])}">${ic('volume-2')}</button></div>`).join('')}</section>`; },
  emergency() {
    const n = [['ambulance', '166'], ['police', '100'], ['fire', '199'], ['touristPolice', '1571'], ['poison', '+302107793777', '210 779 3777'], ['embassy', '+302106705500', '210 670 5500']];
    return head(t('emergency')) + `<a class="sosb" href="tel:112">${ic('phone')}<span>${t('call112')}</span></a><p class="note">${t('sosNote')}</p>
      <section class="card"><h2>${t('yourPosition')}</h2>${pos ? `<p class="coord" dir="ltr">${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)}</p><p class="dim">${t('accuracy', { m: far(pos.acc) })} · ${ago(pos.ts)}</p>` : `<p class="dim">${h(posErr || t('gpsWait'))}</p>`}<div class="btns"><button class="btn ghost" data-a="gps">${ic('locate-fixed')}${t('refresh')}</button><button class="btn ghost" data-a="shareloc">${ic('share-2')}${t('shareLoc')}</button></div></section>
      <section class="card list">${n.map(([k, x, d]) => `<a class="lb li" href="tel:${x}">${ic('phone')}<span><b>${t(k)}</b></span><b class="num">${ltr(d || x)}</b></a>`).join('')}<a class="lb li" href="https://wa.me/306944271668" target="_blank" rel="noopener">${ic('message-circle')}<span><b>${t('embassyAfter')}</b></span><b class="num">${ltr('+30 694 427 1668')}</b></a></section>
      <section class="card list"><div class="row"><h2>${t('contacts')}</h2><button class="ib gold" data-a="contact" aria-label="${t('add')}">${ic('plus')}</button></div>${S.contacts.map(c => `<div class="li"><a class="lb" href="tel:${h(c.phone.replace(/[^+\d]/g, ''))}">${ic('user')}<span><b>${h(c.name)}</b><small>${ltr(c.phone)}</small></span></a><button class="ib" data-a="contact" data-id="${c.id}" aria-label="${t('edit')} ${h(c.name)}">${ic('pencil')}</button></div>`).join('') || `<p class="dim pad">${t('notSet')}</p>`}</section>
      <button class="btn wide ghost" data-a="nearhosp">${ic('hospital')}${t('c2_hospital')}</button>`;
  },
  weather() {
    const w = S.weather, today = nowParts().d, days = (w?.days || []).filter(x => x.d >= today), wet = x => [x.r != null && x.r > 0 ? `${t('rain')} ${ltr(x.r + '%')}` : '', x.mm >= .1 ? `${x.r ? '' : t('rain') + ' '}${lang === 'he' ? `${x.mm} מ״מ` : ltr(`${x.mm} mm`)}` : ''].filter(Boolean).join(' · ') || t('noRain');
    return head(t('weather'), `<button class="ib" data-a="wx" aria-label="${t('refresh')}">${ic('rotate-ccw')}</button>`) + (days.length ? `<section class="card list">${days.map(x => `<div class="li wxl">${ic(wxi(x.c))}<span><b>${dfmt(x.d, { weekday: 'long', day: 'numeric', month: 'short' })}</b><small>${wet(x)}</small></span><b>${ltr(`${Math.round(x.lo)}–${Math.round(x.hi)}°C`)}</b></div>`).join('')}</section><p class="note">${t('updated', { t: stamp(w.ts) })} · ${w.src === 'met' ? `<a href="https://www.met.no/en" target="_blank" rel="noopener">${t('metNo')}</a>` : '<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>'} · CC BY 4.0</p>` : `<section class="card">${empty('cloud-sun', t('noWeather'), `<button class="btn" data-a="wx">${t('refresh')}</button>`)}</section>`);
  },
  checklist() { const g = [['', S.check.filter(c => !c.date)], ...DATES.map(d => [d, S.check.filter(c => c.date === d)])].filter(x => x[1].length); return head(t('checklist'), `<button class="ib gold" data-a="chk" aria-label="${t('add')}">${ic('plus')}</button>`) + g.map(([d, l]) => `${d ? `<h2 class="dh">${full(d)}</h2>` : ''}<section class="card list">${l.map(ckItem).join('')}</section>`).join(''); },
  async family() {
    return `<header class="top"><h1>${t('family')}</h1><button class="ib gold" data-a="member" aria-label="${t('addMember')}">${ic('plus')}</button></header>
      <div class="btns two"><button class="btn" data-a="shareloc">${ic('share-2')}${t('shareLoc')}</button><button class="btn ghost" data-a="qr">${ic('qr-code')}${t('shareQR')}</button></div><button class="btn wide ghost" data-a="receive">${ic('map-pin')}${t('receive')}</button>
      <section class="card list">${S.members.map(m => { const l = S.locs[m.id], mine = m.id === S.me, x = mine && pos ? pos : l; return `<div class="li"><button class="lb" data-a="member" data-id="${m.id}"><i class="av" style="--c:${h(m.color)}">${h([...L(m.name)][0] || '?')}</i><span><b>${h(L(m.name))}${mine ? ` (${t('me')})` : ''}</b><small>${x ? `${x.ts ? ago(x.ts) : ''}${!mine && (!x.ts || Date.now() - x.ts > 9e5) ? ` · ${t('old')}` : ''}${!mine && pos ? ` · ${far(dist(pos, x))}` : ''}` : t('noLoc')}</small></span></button>${x ? `<button class="ib" data-a="see" data-lat="${x.lat}" data-lon="${x.lon}" aria-label="${t('showMap')}">${ic('map')}</button>` : ''}${m.phone ? `<a class="ib" href="tel:${h(m.phone.replace(/[^+\d]/g, ''))}" aria-label="${t('call')} ${h(L(m.name))}">${ic('phone')}</a>` : ''}</div>`; }).join('')}</section><p class="note">${t('familyNote')}</p>
      <section class="card list"><h2>${t('meeting')}</h2>${S.meeting.map(m => `<div class="li"><button class="lb" data-a="walk" data-lat="${m.lat}" data-lon="${m.lon}" data-n="${h(m.name)}">${ic('flag')}<span><b>${h(m.name)}</b><small>${m.time ? ltr(m.time) : ''}</small></span></button><button class="ib" data-a="meet" data-id="${m.id}" aria-label="${t('edit')} ${h(m.name)}">${ic('pencil')}</button></div>`).join('') || `<p class="dim pad">${t('noMeeting')}</p>`}</section>`;
  },
  more() { return `<header class="top"><h1>${t('more')}</h1></header><nav class="tiles big3">${[['flights', 'plane', 'c'], ['hotel', 'hotel', 'b'], ['documents', 'file-text', 'g'], ['budget', 'wallet', 'e'], ['places', 'landmark', 'a'], ['festive', 'tree-pine', 'e'], ['transport', 'train-front', 'd'], ['phrasebook', 'languages', 'c'], ['weather', 'cloud-sun', 'a'], ['checklist', 'list-checks', 'g'], ['offline', 'download', 'd'], ['settings', 'settings', 'b'], ['emergency', 'siren', 'r']].map(([k, i, c]) => `<a href="#/${k}">${dot(i, c)}<span>${t(k)}</span></a>`).join('')}</nav>`; },
  credits() { return head(t('credits')) + `<p class="note">${t('creditsNote')}</p><section class="card list">${Object.entries(CREDITS).map(([k, c]) => `<div class="li cr">${thumb(k)}<span dir="ltr"><a href="${h(c.source)}" target="_blank" rel="noopener">${h(c.title.replace(/\.\w+$/, ''))}</a><small>${h(c.author)} · ${c.licenseUrl ? `<a href="${h(c.licenseUrl)}" target="_blank" rel="noopener">${h(c.license)}</a>` : h(c.license)}</small></span></div>`).join('')}</section>`; },
  async offline() {
    const m = mapmod ||= await M(), p = await m.openPack(), part = await m.partial(), e = await navigator.storage?.estimate?.().catch(() => null);
    return head(t('offline')) + `<section class="card"><div class="st">${ic(shellReady ? 'check' : 'download', shellReady ? 'greent' : '')}<b>${t(shellReady ? 'appReady' : 'appNotReady')}</b></div><div class="st">${ic(p ? 'check' : 'map', p ? 'greent' : '')}<div><b>${t(p ? 'mapReady' : 'mapMissing')}</b>${p ? `<small>${mb(p.files.reduce((s, f) => s + f.size, 0))} · ${dfmt(p.built, { day: 'numeric', month: 'short', year: 'numeric' })}</small>` : ''}</div></div><p class="dim">${t('coverage')}</p>${dlBox(p, part)}</section>${e ? `<p class="note">${t('storageUsed')}: ${ltr(mb(e.usage || 0))}</p>` : ''}<p class="note">${t('aboutText')}</p>`;
  },
  settings() {
    return head(t('settings')) + `<section class="card">${`<label class="f"><span>${t('language')}</span><select data-c="lang">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label class="f"><span>${t('look')}</span><select data-c="theme">${['light', 'night', 'auto'].map(k => `<option value="${k}" ${k === S.theme ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></label>`}</section>
      <section class="card"><h2>${t('backup')}</h2><p class="dim">${t('backupNote')}</p><div class="btns"><button class="btn" data-a="import">${ic('upload')}${t('import')}</button><button class="btn ghost" data-a="export">${ic('download')}${t('export')}</button></div></section>
      <section class="card"><h2>${t('calendar')}</h2><p class="dim">${t('calendarNote')}</p><div class="btns"><button class="btn ghost" data-a="ics">${ic('calendar-plus')}${t('calendar')}</button></div></section>${installed() ? '' : installCard(true)}
      <section class="card"><h2>${t('about')}</h2><p class="dim">${t('aboutText')}</p><div class="btns"><a class="btn ghost" href="#/credits">${ic('image')}${t('credits')}</a><a class="btn ghost" href="licenses.txt" target="_blank">${lang === 'he' ? 'רישיונות' : 'Licences'}</a><button class="btn ghost redt" data-a="reset">${t('reset')}</button></div></section>`;
  },
};
const ckItem = c => `<div class="li"><label class="ck"><input type="checkbox" data-c="check" data-id="${c.id}" ${c.done ? 'checked' : ''}><span>${h(L(c.title))}</span></label><button class="ib" data-a="chk" data-id="${c.id}" aria-label="${t('edit')} ${h(L(c.title))}">${ic('pencil')}</button></div>`;
const eur = e => e.cur === 'EUR' ? e.amount : S.rate.v ? e.amount / S.rate.v : null;
const freshWx = () => { if (navigator.onLine && (!S.weather || Date.now() - S.weather.ts > 108e5)) A.wx(); };
const wxi = c => c === 0 ? 'sun' : c <= 2 ? 'cloud-sun' : c <= 3 ? 'cloud' : c <= 48 ? 'cloud-fog' : c >= 95 ? 'cloud-lightning' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snowflake' : 'cloud-rain';
const item = a => { const p = aPhoto(a); return `<div class="it ${a.done ? 'done' : ''}"><time>${a.time ? ltr(a.time) : '·'}</time>${p ? (ABOUT[a.place]?.v ? `<span class="tv">${thumb(p)}${ic('play')}</span>` : thumb(p)) : dot(a.icon)}<button class="lb" data-a="open" data-id="${a.id}"><b>${h(L(a.title))}</b>${a.note ? `<small>${h(L(a.note))}</small>` : ''}</button><button class="tick" role="checkbox" aria-checked="${!!a.done}" aria-label="${t('done')}: ${h(L(a.title))}" data-a="done" data-id="${a.id}">${ic('check')}</button></div>`; };
const EMBED = true, ytUrl = v => `https://www.youtube.com/watch?v=${v}`, ytLink = (v, txt) => `<a class="play" href="${ytUrl(v)}" target="_blank" rel="noopener">${ic('play')}<span>${txt}</span></a>`;
const stopsOf = d => dayStops(dayPlan(d), S.hotel, place, { arrival: d === TRIP.start, departure: d === TRIP.end });
const stopName = s => s.hotel ? (s.end ? t('backTo') : S.hotel.name || t('hotel')) : L(place(s.id).name), stopColor = (s, i) => s.hotel ? '#35C997' : COLORS[Math.max(0, i - 1) % COLORS.length];
const tourPins = stops => { const seen = []; return stops.map((s, i) => ({ s, i })).filter(({ s }) => { const o = seen.find(x => dist(x, s) < 60); if (o) return false; seen.push(s); return true; }).map(({ s, i }) => ({ lat: s.lat, lon: s.lon, id: s.id, label: stopName(s), html: s.hotel ? ic('bed') : `<span>${stops.filter(x => x.n && dist(x, s) < 60).map(x => x.n).join('·')}</span>`, color: stopColor(s, i), cls: 'num' })); };
const legText = l => l.ride ? `${ic('car-taxi-front')}<span>${t('byRide')} · ${t('airLine', { d: far(l.dist) })}</span>` : `${ic('footprints')}<span>${l.exact ? '' : '≈ '}${mins(l.mins)} · ${far(l.dist)}${l.mins > 28 ? ` · ${t('orRide')}` : ''}</span>`;
const stopList = (stops, legs) => `<ol class="stops">${stops.map((s, i) => `${i ? `<li class="leg" style="--c:${legs[i - 1].color}">${legText(legs[i - 1])}</li>` : ''}<li class="stop"><i style="--c:${stopColor(s, i)}">${s.hotel ? ic('bed') : s.n}</i><span><b>${h(stopName(s))}</b>${s.items.length && !s.hotel ? `<small>${h(L(s.items[0].title))}</small>` : ''}</span>${s.time ? `<time>${ltr(s.time)}</time>` : ''}</li>`).join('')}</ol>`;
const walkSum = legs => { const w = legs.filter(l => !l.ride), d = w.reduce((a, l) => a + l.dist, 0); return w.length ? t('walkSum', { d: far(d), m: w.reduce((a, l) => a + l.mins, 0) }) : ''; };
const dayCard = d => { const s = stopsOf(d); return s.length < 2 ? '' : `<section class="card dm"><h2>${ic('map')}${t('dayMap')}</h2><div id="dmap" class="dmap" data-a="tour" data-day="${d}"></div><div id="dlist">${dayInfo(s, dayLegs(s, null))}</div><div class="btns"><button class="btn" data-a="tour" data-day="${d}">${ic('map')}${t('bigMap')}</button>${ext(gmapsDay(s), t('gmaps'), 'navigation')}</div></section>`; };
const dayInfo = (s, legs) => `<p class="dim">${walkSum(legs)}</p><details${$('#dlist details')?.open ? ' open' : ''}><summary>${t('dayStops')}</summary>${stopList(s, legs)}${legs.some(l => l.ride) ? `<p class="note">${t('dashNote')}</p>` : ''}</details>`;
/** Fills in the map and the real walking times after the day page is on screen. */
async function fillDay() {
  const host = $('#dmap'), d = day; if (!host) return; mapmod ||= await M(); const pack = mapmod.pack || await mapmod.openPack(); if (!host.isConnected) return;
  if (!pack) { host.removeAttribute('data-a'); host.innerHTML = `<div class="dneed">${ic('map')}<p>${t('dayMapNeed')}</p><a class="btn" href="#/offline">${ic('download')}${t('getMap')}</a></div>`; return; }
  const s = stopsOf(d), g = await mapmod.loadGraph(), legs = dayLegs(s, g, S.avoidSteps); if (!host.isConnected) return;
  $('#dlist').innerHTML = dayInfo(s, legs); const theme = document.documentElement.dataset.theme;
  try { await mapmod.dayMap(host, JSON.stringify([d, lang, theme, S.avoidSteps, s.map(x => [x.lat, x.lon, x.n])]), lang, theme !== 'night', legs, tourPins(s)); } catch (e) { console.error(e); host.remove(); }
}
const film = (p, photo) => { const v = ABOUT[p?.id]?.v; return photo || v ? `<figure class="sf ${v ? 'vid' : ''}">${photo ? pic(photo) : ''}${v ? !EMBED ? ytLink(v[0], `${t('openYT')} · ${ltr(v[2])}`) : `<button type="button" class="play" data-a="film" data-v="${v[0]}" aria-label="${t('playVideo')}">${ic('play')}<span>${t('video')} · ${ltr(v[2])}</span></button>` : MOOD.includes(photo) ? `<figcaption>${t('illusP')}</figcaption>` : ''}</figure>${v ? `<p class="note yt">${t('videoBy', { c: `<bdi>${h(v[1])}</bdi>` })} <a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">${t('openYT')}</a></p>` : ''}` : ''; };
const facts = p => { const b = ABOUT[p.id]; return `${b ? `<h3>${ic('landmark')}${t('aboutPlace')}</h3><p>${h(L(b.a))}</p><div class="tip"><b>${ic('sparkles')}${t('kidsTip')}</b><p>${h(L(b.k))}</p></div>` : ''}<h3>${ic('clock')}${t('practical')}</h3><p>${h(L(p.info))}</p><p class="note">${t('checked')}</p>`; };
const goBtns = p => `<button type="button" class="btn" data-a="walk" data-lat="${p.lat}" data-lon="${p.lon}" data-n="${h(L(p.name))}">${ic('footprints')}${t('walk')}</button>${ext(gmaps(p), t('drive'), 'car-taxi-front')}${p.url ? ext(p.url, t('website')) : ''}`;
const info = (x, text, p, tags = []) => `<section class="card pl">${PH.has(x.photo || x.id) ? `<figure>${pic(x.photo || x.id, MOOD.includes(x.photo || x.id) ? '' : L(x.name))}${MOOD.includes(x.photo || x.id) ? `<figcaption>${t('illusP')}</figcaption>` : ''}</figure>` : ''}<div class="row"><h2>${ic(x.icon)}${h(L(x.name))}</h2>${x.id ? `<button class="ib ${S.favs.includes(x.id) ? 'gold' : ''}" data-a="fav" data-id="${x.id}" aria-pressed="${S.favs.includes(x.id)}" aria-label="${t('favourite')}">${ic('star')}</button>` : ''}</div>${tags.some(Boolean) ? `<p class="tags">${tags.filter(Boolean).map(x => `<span>${x}</span>`).join('')}</p>` : ''}${(([, one, rest]) => `<p>${h(one)}</p><div class="btns">${p ? `<button class="btn" data-a="walk" data-lat="${p.lat}" data-lon="${p.lon}" data-n="${h(L(p.name))}">${ic('footprints')}${t('walk')}</button>${ABOUT[x.id || x.place] ? `<button class="btn ghost" data-a="place" data-id="${x.id || x.place}">${ic(ABOUT[x.id || x.place].v ? 'play' : 'landmark')}${t(ABOUT[x.id || x.place].v ? 'videoInfo' : 'aboutPlace')}</button>` : ''}${ext(gmaps(p), t('gmaps'), 'navigation')}` : ''}</div>${rest || x.id || x.url || x.src ? `<details><summary>${t('moreInfo')}</summary>${rest ? `<p>${h(rest)}</p>` : ''}<div class="btns">${x.id ? `<button class="btn ghost" data-a="plan" data-id="${x.id}">${ic('calendar-plus')}${t('addToPlan')}</button>` : ''}${x.url ? ext(x.url, t('website')) : ''}${x.src && x.src !== x.url ? ext(x.src, t('source'), 'file-text') : ''}</div></details>` : ''}`)(/^(.+?\.)\s+(.+)$/s.exec(L(text)) || [0, L(text), ''])}</section>`;
const installCard = all => `<section class="card inst"><h2>${ic('download')}${t('installT')}</h2><p class="dim">${t(IOS ? 'installIOS' : 'installAndroid')}</p><div class="btns">${installEvt ? `<button class="btn" data-a="install">${t('install')}</button>` : ''}${all ? '' : `<button class="btn ghost" data-a="noinst">${t('later')}</button>`}</div></section>`;
const dlBox = (p, part) => dl != null ? `<div class="prog" role="progressbar" aria-valuenow="${dl}" aria-valuemin="0" aria-valuemax="100"><i style="width:${dl}%"></i></div><p id="dlp">${t('downloading', { p: dl })}</p>` : `<div class="btns"><button class="btn ${p ? 'ghost' : ''}" data-a="dl">${ic('download')}${p ? t('refresh') : part ? t('resume') : t('download')}</button>${p ? `<button class="btn ghost" data-a="delmap">${ic('trash-2')}${t('deleteMap')}</button>` : ''}</div>${mapErr ? `<p class="warn">${h(mapErr)}</p>` : ''}`;
function count(n) {
  const f = S.flights[0], at = f?.dep ? zoned(f.dep, tzOf(f.from)) : zoned(TRIP.start + 'T00:00', TRIP.tz), ms = at - Date.now();
  if (n.d > TRIP.end) return `<section class="count"><b>${t('tripOver')}</b></section>`;
  if (ms <= 0) return DATES.includes(n.d) ? `<section class="count"><b>${t('tripDay', { n: DATES.indexOf(n.d) + 1 })}</b></section>` : '';
  const m = Math.floor(ms / 6e4); return `<section class="count"><span>${t(f?.dep ? 'nextFlight' : 'countdown')}</span><div>${[[Math.floor(m / 1440), 'days'], [Math.floor(m / 60) % 24, 'hours'], [m % 60, 'minutes']].map(([v, k]) => `<p><b>${v}</b><small>${t(k)}</small></p>`).join('')}</div></section>`;
}

// ---- rendering
let rid = 0;
async function render() {
  const my = ++rid, [v, arg] = route, isMap = v === 'map', sc = scrollY; $('#mapv').hidden = !isMap; app.hidden = isMap;
  document.querySelectorAll('#tabs a').forEach(a => { const on = a.dataset.v === v || (a.dataset.v === 'more' && !['home', 'trip', 'map', 'family'].includes(v)); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); $('span', a).textContent = t(a.dataset.v); });
  if (isMap) { mapmod?.dropMini(); return showMap(); }
  const html = await (V[v] || V.home)(arg); if (my !== rid) return; app.innerHTML = html; app.className = 'v-' + v; if (render.last === route.join()) scrollTo(0, sc); else { scrollTo(0, 0); render.last = route.join(); } $('.days .on')?.scrollIntoView({ inline: 'center', block: 'nearest' }); if (v === 'trip') fillDay(); else mapmod?.dropMini();
}
async function onHash() {
  const x = location.hash;
  if (x.startsWith('#loc=')) { history.replaceState(null, '', '#/family'); route = ['family']; await render(); gotLoc(parseLoc(x)); return; }
  route = (x.replace(/^#\//, '') || 'home').split('/'); if (!V[route[0]] && route[0] !== 'map') route = ['home']; document.querySelectorAll('dialog').forEach(d => d.close()); render();
}

// ---- location
let watch = null;
function gps(hi = true) {
  if (!navigator.geolocation) { posErr = t('gpsFail'); return; }
  if (watch != null) navigator.geolocation.clearWatch(watch);
  watch = navigator.geolocation.watchPosition(p => { const f = !pos; pos = { lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy), ts: p.timestamp }; if (p.coords.heading != null && p.coords.speed > .7) heading = p.coords.heading; posErr = ''; onPos(f); }, e => { posErr = t(e.code === 1 ? 'gpsOff' : 'gpsFail'); if (e.code === 1) watch = null; onPos(); }, { enableHighAccuracy: hi, maximumAge: 5000, timeout: 30000 });
}
const once = () => new Promise(ok => { if (pos && Date.now() - pos.ts < 3e4) return ok(pos); if (!navigator.geolocation) { toast(t('gpsFail')); return ok(null); } toast(t('gpsWait')); navigator.geolocation.getCurrentPosition(p => { pos = { lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy), ts: p.timestamp }; ok(pos); }, e => { toast(t(e.code === 1 ? 'gpsOff' : 'gpsFail')); ok(null); }, { enableHighAccuracy: true, timeout: 25000, maximumAge: 1e4 }); });
let compassOn = false;
async function compass() {
  if (compassOn || !window.DeviceOrientationEvent) return; try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch { return; }
  compassOn = true; let last = 0; const f = e => { const a = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null); if (a == null || Date.now() - last < 150) return; last = Date.now(); heading = (a + (screen.orientation?.angle || 0)) % 360; if (route[0] === 'map') mapmod?.me(pos && mapmod.inside(pos) ? pos : null, heading); };
  addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', f);
}
function onPos(first) {
  if (route[0] === 'emergency' && (first || posErr)) render();
  if (route[0] !== 'map' || !mapmod?.map) return; const inA = pos && mapmod.inside(pos); mapmod.me(inA ? pos : null, heading);
  if (first && inA && !nav && !pick && !poi && !tour) mapmod.fly(pos, 16); if (nav?.on && inA) step(); else status();
}

// ---- map screen
const mv = $('#mapv');
async function showMap() {
  mapmod ||= await M(); const p = mapmod.pack || await mapmod.openPack();
  if (!p) { const part = await mapmod.partial(); mv.innerHTML = `<div class="mempty">${empty('map', t('mapMissing') + '<br><small>' + t('coverage') + '</small>')}${dlBox(null, part)}</div>`; return; }
  if (!$('#mcan')) {
    mapmod.relang();
    mv.innerHTML = `<div id="mcan"></div><div class="ms"><label class="mq">${ic('search')}<input id="mq" type="search" enterkeyhint="search" autocomplete="off" placeholder="${t('searchMap')}" aria-label="${t('searchMap')}"></label><div class="chips" id="chips"></div></div>
      <div class="mc"><button class="ib" data-a="north" aria-label="${t('north')}">${ic('compass')}</button><button class="ib" data-a="d3" aria-label="${t('threeD')}">${ic('box')}</button><button class="ib" data-a="zin" aria-label="${t('zoomIn')}">${ic('plus')}</button><button class="ib" data-a="zout" aria-label="${t('zoomOut')}">${ic('minus')}</button><button class="ib cy" data-a="me" aria-label="${t('recenter')}">${ic('locate-fixed')}</button></div><div id="mp" class="mp" aria-live="polite"></div>`;
    let q; $('#mq').addEventListener('input', () => { clearTimeout(q); q = setTimeout(find, 160); }); chips();
    try { await mapmod.show($('#mcan'), lang, document.documentElement.dataset.theme !== 'night', { onTap: tapMap, onHold: p => meet(null, p), onMove: () => { if (nav) nav.follow = false; } }); } catch (e) { console.error(e); mv.innerHTML = `<div class="mempty">${empty('map', t(/WebGL/i.test(e.message) ? 'noGL' : 'error'))}</div>`; return; }
    if (tour) mapmod.drawTour(tour.legs, true);
  } else mapmod.map?.resize();
  if (cat && !poi && !nav && !pick) find(); else { pins(); panel(); } if (watch == null) gps(); else onPos();
}
const chips = () => { $('#chips').innerHTML = ['food', 'cafe', 'transit', 'pharmacy', 'market', 'playground', 'toilets', 'money', 'hospital', 'sight', 'shop'].map(c => `<button data-a="cat" data-k="${c}" aria-pressed="${cat === c}" class="${cat === c ? 'on' : ''}">${t('c2_' + c)}</button>`).join(''); };
const PI = { food: 'utensils', cafe: 'coffee', transit: 'train-front', pharmacy: 'pill', market: 'shopping-basket', playground: 'blocks', toilets: 'toilet', money: 'banknote', hospital: 'hospital', sight: 'landmark', shop: 'store', police: 'shield', taxi: 'car-taxi-front', hotel: 'hotel', park: 'trees' };
function pins(extra = []) {
  if (tour && !extra.length) { mapmod.markers(tourPins(tour.stops), x => select({ lat: x.lat, lon: x.lon, name: x.label, sub: x.id ? L(place(x.id).info) : '' })); return; }
  const l = PLACES.map(p => ({ ...p, label: L(p.name), html: ic(p.icon) }));
  if (S.hotel.lat) l.push({ lat: S.hotel.lat, lon: S.hotel.lon, label: S.hotel.name || t('hotel'), html: ic('bed'), color: '#35C997' });
  for (const m of S.meeting) l.push({ ...m, label: m.name, html: ic('flag'), color: '#35C997' });
  for (const m of S.members) { const x = S.locs[m.id]; if (x && m.id !== S.me) l.push({ lat: x.lat, lon: x.lon, label: `${L(m.name)}${x.ts ? ` · ${ago(x.ts)}` : ''}`, html: h([...L(m.name)][0] || '?'), color: m.color, cls: 'av' + (!x.ts || Date.now() - x.ts > 9e5 ? ' stale' : '') }); }
  mapmod.markers([...(extra.length ? extra : l)], x => select({ lat: x.lat, lon: x.lon, name: x.label, sub: x.info ? L(x.info) : x.sub || '' }));
}
const near = () => pos && mapmod.inside(pos) ? pos : (() => { const c = mapmod.map.getCenter(); return { lat: c.lat, lon: c.lng }; })();
const pname = p => (lang === 'he' && ['street', 'area', 'transit'].includes(p[2]) && p[1] ? `${heb(p[1])} (${p[1]})` : '') || (lang === 'el' ? p[0] : p[1] || p[0]) || t('c2_' + p[2]);
async function find() {
  const q = $('#mq').value; poi = null; if (!q.trim() && !cat) { pins(); return panel(); }
  const r = search(await mapmod.loadPois(), q, cat, near()); const own = q.trim() && !cat ? PLACES.filter(p => p.name.some(n => n.toLowerCase().includes(q.trim().toLowerCase()))).map(p => [L(p.name), '', 'sight', p.lat, p.lon]) : [], all = [...own, ...r].slice(0, 40);
  pins(all.filter(p => p[2] !== 'street').slice(0, 25).map(p => ({ lat: p[3], lon: p[4], label: pname(p), sub: sub(p), html: ic(PI[p[2]] || 'map-pin'), color: '#00C8F5' })));
  find.r = all; $('#mp').innerHTML = `<div class="res">${all.length ? all.map((p, i) => `<button class="lb li" data-a="res" data-i="${i}">${ic(PI[p[2]] || 'map-pin')}<span><b>${h(pname(p))}</b><small>${h(sub(p))}</small></span><small>${far(dist(near(), { lat: p[3], lon: p[4] }))}</small></button>`).join('') : `<p class="dim pad">${t('noResults')}</p>`}</div>`;
}
const sub = p => [t('c2_' + p[2]), lang === 'he' && p[5] ? hebHours(p[5]) : p[5], p[6]].filter(Boolean).join(' · ');
function select(p) { poi = p; nav = null; mapmod.drawRoute(null); mapmod.fly(p, 16); panel(); }
function tapMap(p) {
  if (pick) { const f = pick; pick = null; f(p); return; } if (nav?.on) return; if (poi) { poi = null; nav = null; mapmod.drawRoute(null); panel(); } $('#mq').blur();
}
const status = () => { const e = $('#gst'); if (e) e.innerHTML = gpsText(); };
const gpsText = () => pos ? mapmod.inside(pos) ? t('accuracy', { m: far(pos.acc) }) : t('outside') : h(posErr || t('gpsWait'));
const sname = s => { const [en, el] = (s.name || '').split('|'); return h((lang === 'el' ? el || en : lang === 'he' && en ? `${heb(en)} (${en})` : en) || t('unnamed')); };
const say = s => t(s.turn, { s: sname(s) }), TI = { t_left: 'corner-up-left', t_right: 'corner-up-right', t_straight: 'arrow-up', t_start: 'arrow-up', t_back: 'rotate-ccw' };
function panel() {
  const e = $('#mp'); if (!e) return; mv.classList.toggle('nav', !!nav?.on);
  if (pick) e.innerHTML = `<div class="pc"><b>${t('tapMap')}</b><div class="btns"><button class="btn ghost" data-a="unpick">${t('cancel')}</button></div></div>`;
  else if (nav?.on) {
    const r = nav.r, g = nav.g || { at: 0, left: r.dist }, i = Math.max(0, r.steps.findIndex(s => s.at > g.at + 4)), nx = r.steps[i], last = !nx || nx.at <= g.at + 4, to = last ? g.left : nx.at - g.at;
    e.innerHTML = `<div class="pc nv">${nav.end ? `<h2>${ic('flag')}${t('t_arrive')}</h2>` : `<div class="turn">${ic(last ? 'flag' : TI[nx.turn], 'xl')}<div><strong>${far(to)}</strong><span>${last ? h(nav.name) : say(nx)}</span></div></div>`}<div class="row"><span>${far(g.left)} · ${mins(Math.max(1, Math.round(g.left / 69)))}</span><span id="gst" class="dim">${gpsText()}</span></div><div class="btns"><button class="btn red" data-a="stop">${t('stop')}</button><button class="btn ghost" data-a="voice" aria-pressed="${S.voice}">${ic(S.voice ? 'volume-2' : 'volume-x')}${t('voice')}</button></div></div>`;
  } else if (nav) {
    const r = nav.r; e.innerHTML = `<div class="pc"><div class="row"><h2>${h(nav.name)}</h2><button class="ib" data-a="clear" aria-label="${t('close')}">${ic('x')}</button></div>${r ? `<p class="big2">${mins(r.mins)} · ${far(r.dist)}${r.stairs ? ` · <span class="orange">${t('steps')}</span>` : ''}</p>${nav.sim ? `<p class="warn">${t('fromSyntagma')}</p>` : ''}<label class="ck"><input type="checkbox" data-c="steps" ${S.avoidSteps ? 'checked' : ''}><span>${t('avoidSteps')}</span></label><details><summary>${t('directions')}</summary><ol class="steps">${r.steps.map(s => `<li>${ic(TI[s.turn])}<span>${say(s)}</span><small>${far(s.len)}</small></li>`).join('')}<li>${ic('flag')}<span>${h(nav.name)}</span></li></ol></details>` : `<p class="warn">${t('noRoute')}</p>`}<div class="btns">${r && !nav.sim ? `<button class="btn cyb" data-a="start">${ic('navigation')}${t('start')}</button>` : ''}${ext(gmaps(nav.to), t('drive'), 'car-taxi-front')}</div><small class="dim">${t('walkOnly')}</small></div>`;
  } else if (poi) e.innerHTML = `<div class="pc"><div class="row"><h2>${h(poi.name)}</h2><button class="ib" data-a="clear" aria-label="${t('close')}">${ic('x')}</button></div>${poi.sub ? `<p class="dim clamp">${h(poi.sub)}</p>` : ''}<div class="btns"><button class="btn cyb" data-a="walk" data-lat="${poi.lat}" data-lon="${poi.lon}" data-n="${h(poi.name)}">${ic('footprints')}${t('walk')}</button>${ext(gmaps(poi), t('gmaps'), 'navigation')}<button class="btn ghost" data-a="meethere">${ic('flag')}${t('addMeeting')}</button></div></div>`;
  else if (tour) e.innerHTML = `<div class="pc tp"><div class="row"><h2>${dfmt(tour.day, { weekday: 'long', day: 'numeric', month: 'short' })}</h2><button class="ib" data-a="untour" aria-label="${t('close')}">${ic('x')}</button></div><p class="dim">${walkSum(tour.legs)}</p>${stopList(tour.stops, tour.legs)}</div>`;
  else e.innerHTML = `<div class="pill" id="gst">${gpsText()}</div>`;
}
async function walk(to, name) {
  poi = null; if (route[0] !== 'map') { go('map'); await new Promise(r => setTimeout(r, 30)); await showMap(); } if (!mapmod.pack) return; if (!mapmod.map) return;
  const g = await mapmod.loadGraph(), ok = pos && mapmod.inside(pos), from = ok ? pos : place('syntagma');
  nav = { to, name, sim: !ok, r: g.route(from, to, { avoidSteps: S.avoidSteps }), on: false }; mapmod.drawRoute(nav.r); panel();
}
let lock = null, spoke = '';
const speak = s => { if (!S.voice || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(s.replace(/<[^>]+>/g, '')); u.lang = locale().slice(0, 5); speechSynthesis.cancel(); speechSynthesis.speak(u); };
const wake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { } };
function step() {
  const p = progress(nav.r, pos); nav.g = p; if (nav.follow !== false) mapmod.fly(pos, 17.2, { pitch: 50, bearing: heading ?? mapmod.map.getBearing() });
  if (p.left < 18 && p.off < Math.max(30, Math.min(60, pos.acc))) { if (!nav.end) { nav.end = true; speak(t('t_arrive')); } }
  else if (p.off > Math.max(35, pos.acc * 1.3)) { nav.miss = (nav.miss || 0) + 1; if (nav.miss >= 3) { const r = mapmod.graph.route(pos, nav.to, { avoidSteps: S.avoidSteps }); nav.miss = 0; if (r) { nav.r = r; nav.g = progress(r, pos); mapmod.drawRoute(r, false); toast(t('rerouting')); } } } else nav.miss = 0;
  const s = nav.r.steps.find(s => s.at > nav.g.at + 4); if (s && s.at - nav.g.at < 45 && spoke !== nav.r.dist + '/' + s.at) { spoke = nav.r.dist + '/' + s.at; speak(say(s).replace(/&#39;/g, "'").replace(lang === 'he' ? / \([^)]*\)/g : /$^/, '')); } panel();
}
function stopNav() { nav = null; lock?.release?.(); lock = null; mapmod.drawRoute(null); mapmod.map?.easeTo({ pitch: 0, bearing: 0, duration: 0 }); panel(); }

// ---- sharing positions
const locText = p => { const n = S.me ? L(member(S.me)?.name) : '', code = `AL1|${n.replace(/\|/g, ' ').slice(0, 40)}|${p.lat.toFixed(5)}|${p.lon.toFixed(5)}|${p.acc}|${Math.round(p.ts / 1000)}`; return { code, link: `${location.origin}${location.pathname}#loc=${encodeURIComponent(code)}`, text: `${t('hereMsg')}${n ? ` · ${n}` : ''} · ${stamp(p.ts)}\nhttps://maps.google.com/?q=${p.lat.toFixed(5)},${p.lon.toFixed(5)}` }; };
async function whoami() { if (member(S.me)) return true; const v = await form(t('me'), sel('id', t('name'), S.members[0]?.id, S.members.map(m => [m.id, L(m.name)]))); if (!v) return false; S.me = v.id; await commit(); return true; }
async function gotLoc(l) {
  if (!l) return toast(t('badLoc')); const g = S.members.find(m => L(m.name) === l.name || (Array.isArray(m.name) && m.name.includes(l.name)));
  const v = await form(l.name || t('receive'), `<p class="dim">${ltr(`${l.lat.toFixed(5)}, ${l.lon.toFixed(5)}`)}${l.ts ? ` · ${ago(l.ts)}` : ''}</p>` + sel('id', t('name'), g?.id || S.members[0]?.id, S.members.map(m => [m.id, L(m.name)]))); if (!v) return;
  const old = S.locs[v.id]; if (!old || !old.ts || !l.ts || l.ts >= old.ts) S.locs[v.id] = { lat: l.lat, lon: l.lon, acc: l.acc, ts: l.ts }; toast(t('locationSaved')); commit();
}
async function meet(id, p) {
  const m = S.meeting.find(x => x.id === id); const v = await form(t('meeting'), fld('name', t('name'), m?.name || '', 'text', 'maxlength="60"') + fld('time', t('time'), m?.time || '', 'time'), { del: !!m, check: v => !v.name.trim() && 'name' });
  if (!v) return; if (v === 'delete') S.meeting = S.meeting.filter(x => x !== m); else if (m) Object.assign(m, { name: v.name, time: v.time }); else S.meeting.push({ id: uid(), name: v.name, time: v.time, lat: p.lat, lon: p.lon }); await commit(); if (route[0] === 'map') pins();
}

// ---- documents
async function openDoc(id) {
  const d = await db.get('docs', id); if (!d) return; const s = sheet(d.name, `<div class="doc"><p class="dim">…</p></div>`, `<button type="button" class="btn ghost" data-sh>${ic('share-2')}${t('shareFile')}</button>`); s.classList.add('tall'); $('[data-sh]', s).onclick = () => give(d.blob, d.name); const box = $('.doc', s);
  if (d.type.startsWith('image/')) { const u = URL.createObjectURL(d.blob); const i = new Image(); i.alt = d.name; i.onerror = () => { box.innerHTML = `<p class="warn">${t('cantOpen')}</p>`; }; i.src = u; box.replaceChildren(i); s.addEventListener('close', () => URL.revokeObjectURL(u)); }
  else if (d.type === 'application/pdf' || /\.pdf$/i.test(d.name)) try {
    const pdf = await import('pdfjs-dist/legacy/build/pdf.min.mjs'); pdf.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', document.baseURI).href; const doc = await pdf.getDocument({ data: await d.blob.arrayBuffer(), isEvalSupported: false }).promise; box.innerHTML = '';
    for (let n = 1; n <= Math.min(doc.numPages, 40) && s.open; n++) { const pg = await doc.getPage(n), w = Math.min(1600, box.clientWidth * Math.min(3, devicePixelRatio || 1)), vp = pg.getViewport({ scale: w / pg.getViewport({ scale: 1 }).width }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${d.name} ${n}/${doc.numPages}`); box.append(c); await pg.render({ canvasContext: c.getContext('2d'), canvas: c, viewport: vp }).promise; }
  } catch (e) { console.error(e); box.innerHTML = `<p class="warn">${t('cantOpen')}</p>`; }
  else if (d.type.startsWith('text/')) { const p = document.createElement('pre'); p.textContent = await d.blob.text(); box.replaceChildren(p); } else box.innerHTML = `<p class="warn">${t('cantOpen')}</p>`;
}
function ics() {
  const e = s => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), z = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''), fold = l => { const o = []; let c = '', n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { o.push(c); c = ' '; n = 1; } c += ch; n += b; } return [...o, c].join('\r\n'); };
  const ev = (id, title, a, b, loc, note) => ['BEGIN:VEVENT', `UID:${id}@athens-live`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(a)}`, `DTEND:${z(b)}`, `SUMMARY:${e(title)}`, ...(loc ? [`LOCATION:${e(loc)}`] : []), ...(note ? [`DESCRIPTION:${e(note)}`] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Athens Live', 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT'];
  const l = S.plan.filter(a => a.time && a.icon !== 'plane').flatMap(a => { const s = zoned(`${a.date}T${a.time}`, a.tz || TRIP.tz); return ev(a.id, L(a.title), s, s + 36e5, a.place ? L(place(a.place)?.name) : '', L(a.note)); });
  for (const f of S.flights) if (f.dep && f.arr) l.push(...ev(f.id, `${f.no} ${f.from}–${f.to}`.trim(), zoned(f.dep, tzOf(f.from)), zoned(f.arr, tzOf(f.to)), f.from, ''));
  give(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Athens Live//EN', 'CALSCALE:GREGORIAN', ...l, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar' }), 'athens-plan.ics');
}

// ---- actions
const num = s => { const v = parseFloat(String(s).replace(',', '.')); return v > 0 && isFinite(v) ? v : null; };
const A = {
  back() { history.length > 1 ? history.back() : go('home'); }, ics,
  async done(d) { const a = S.plan.find(x => x.id === d.id); a.done = !a.done; if (a.done && dayPlan(a.date).every(x => x.done)) toast(t('allDone')); commit(); },
  open({ id }) { const a = S.plan.find(x => x.id === id), p = place(a.place); sheet(L(a.title), `${film(p, aPhoto(a))}<p class="big2">${full(a.date)}${a.time ? ` · ${ltr(a.time)}` : ''}</p>${a.note ? `<p>${h(L(a.note))}</p>` : ''}${p ? facts(p) : ''}<div class="btns">${p ? goBtns(p) : ''}<button type="button" class="btn ghost" data-a="edit" data-id="${id}">${ic('pencil')}${t('edit')}</button></div>`); },
  place({ id }) { const p = place(id); sheet(L(p.name), `${film(p, PH.has(id) ? id : '')}${facts(p)}<div class="btns">${goBtns(p)}<button type="button" class="btn ghost" data-a="plan" data-id="${id}">${ic('calendar-plus')}${t('addToPlan')}</button></div>`); },
  film({ v }) { const box = [...document.querySelectorAll('dialog .sf.vid')].pop(); if (navigator.onLine === false) { box.querySelector('.play span').textContent = t('vidNet'); return; } const f = document.createElement('iframe'), photo = box.querySelector('img'); document.addEventListener('securitypolicyviolation', e => { if (/^frame-src|^child-src/.test(e.effectiveDirective) && f.isConnected) { box.classList.remove('on'); box.innerHTML = ytLink(v, t('openYT')); if (photo) box.prepend(photo); } }, { once: true }); f.src = `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&playsinline=1&rel=0&hl=${lang}`; f.title = t('video'); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; box.classList.add('on'); box.replaceChildren(f); },
  async edit({ id }) {
    const a = S.plan.find(x => x.id === id); const v = await form(a ? t('edit') : t('newItem'), fld('title', t('title'), L(a?.title), 'text', 'maxlength="120"') + `<div class="g2">${sel('date', t('date'), a?.date || day || DATES[0], DATES.map(d => [d, dfmt(d, { weekday: 'short', day: 'numeric', month: 'short' })]))}${fld('time', t('time'), a?.time || '', 'time')}</div>` + sel('place', t('place'), a?.place || '', [['', t('none')], ...PLACES.map(p => [p.id, L(p.name)])]) + `<label class="f"><span>${t('notes')}</span><textarea name="note" rows="4" maxlength="1000">${h(L(a?.note))}</textarea></label>`, { del: !!a, check: v => !v.title.trim() && 'title' });
    if (!v) return; if (v === 'delete') S.plan = S.plan.filter(x => x !== a);
    else { const o = { date: v.date, time: v.time, place: v.place, title: a && v.title === L(a.title) ? a.title : v.title.trim(), note: a && v.note === L(a.note) ? a.note : v.note.trim() }; a ? Object.assign(a, o) : S.plan.push({ id: uid(), icon: place(v.place)?.icon || 'map-pin', done: false, ...o }); day = v.date; if (route[0] === 'trip' && route[1] !== day) { await db.save(); return go('trip/' + day); } } commit();
  },
  async plan({ id }) { const p = place(id), v = await form(L(p.name), sel('date', t('date'), day || DATES[0], DATES.map(d => [d, full(d)])) + fld('time', t('time'), '', 'time')); if (!v || v === 'delete') return; S.plan.push({ id: uid(), date: v.date, time: v.time, icon: p.icon, title: p.name, place: id, note: '', done: false }); await db.save(); go('trip/' + v.date); },
  fav({ id }) { S.favs = S.favs.includes(id) ? S.favs.filter(x => x !== id) : [...S.favs, id]; commit(); },
  async flight({ id }) { const f = S.flights.find(x => x.id === id), v = await form(t(f.dir), fld('no', t('flightNo'), f.no, 'text', 'dir="ltr" maxlength="12"') + `<div class="g2">${fld('from', t('from'), f.from, 'text', 'dir="ltr" maxlength="3"')}${fld('to', t('to'), f.to, 'text', 'dir="ltr" maxlength="3"')}</div>` + fld('dep', t('departs'), f.dep, 'datetime-local') + fld('arr', t('arrives'), f.arr, 'datetime-local') + fld('ref', t('bookingCode'), f.ref, 'text', 'dir="ltr" maxlength="12" autocomplete="off"')); if (!v) return; delete v._; Object.assign(f, v, { from: v.from.toUpperCase(), to: v.to.toUpperCase() }); commit(); },
  async hotel() { const x = S.hotel, v = await form(t('hotel'), fld('name', t('name'), x.name) + fld('address', t('address'), x.address) + fld('phone', t('phone'), x.phone, 'tel', 'dir="ltr"') + fld('ref', t('bookingCode'), x.ref, 'text', 'dir="ltr" autocomplete="off"') + `<div class="g2">${fld('checkin', t('checkin'), x.checkin, 'date')}${fld('checkout', t('checkout'), x.checkout, 'date')}</div><label class="f"><span>${t('notes')}</span><textarea name="note" rows="5" maxlength="1500">${h(L(x.note))}</textarea></label>`); if (!v) return; delete v._; v.note = v.note.replace(/\r/g, '') === L(x.note) ? x.note : v.note.trim(); Object.assign(x, v); commit(); },
  driver() { const s = sheet(t('showDriver'), `<div class="drv"><p lang="el">Σε αυτή τη διεύθυνση, παρακαλώ</p><strong>${h(S.hotel.name)}</strong><strong dir="auto">${h(S.hotel.address)}</strong>${S.hotel.phone ? `<p dir="ltr">${h(S.hotel.phone)}</p>` : ''}</div>`); s.classList.add('tall'); },
  async hotelhere() { const p = await once(); if (p) { S.hotel.lat = p.lat; S.hotel.lon = p.lon; toast(t('locationSaved')); commit(); } },
  pickhotel() { pick = async p => { S.hotel.lat = p.lat; S.hotel.lon = p.lon; await db.save(); toast(t('locationSaved')); go('hotel'); }; nav = poi = null; go('map'); }, unpick() { pick = null; history.back(); },
  async adddoc() { const f = await pickFile('application/pdf,image/*,text/plain'); if (!f) return; try { const id = uid(); await db.put('docs', id, { id, name: f.name, type: f.type || 'application/octet-stream', size: f.size, ts: Date.now(), blob: new Blob([await f.arrayBuffer()], { type: f.type }) }); navigator.storage?.persist?.(); } catch { toast(t('error')); } render(); },
  opendoc: d => openDoc(d.id), async deldoc({ id }) { if (await ask(t('confirmDelete'), t('delete'), true)) { await db.del('docs', id); render(); } },
  async exp({ id }) {
    const e = S.expenses.find(x => x.id === id), who = new Set(e?.who || S.members.map(m => m.id)); const v = await form(t('budget'), `<div class="g2">${fld('amount', t('amount'), e?.amount || '', 'text', 'inputmode="decimal" dir="ltr"')}${sel('cur', t('currency'), e?.cur || 'EUR', [['EUR', '€ EUR'], ['ILS', '₪ ILS']])}</div>` + fld('title', t('title'), e?.title || '', 'text', 'maxlength="80"') + `<div class="g2">${sel('cat', t('category'), e?.cat || 'food', ['food', 'transport', 'tickets', 'hotel', 'shopping', 'other'].map(c => [c, t('c_' + c)]))}${fld('date', t('date'), e?.date || nowParts().d, 'date')}</div>` + sel('by', t('paidBy'), e?.by || S.me || S.members[0]?.id, S.members.map(m => [m.id, L(m.name)])) + `<fieldset class="f"><legend>${t('forWhom')}</legend>${S.members.map(m => `<label class="ck"><input type="checkbox" name="who" value="${m.id}" ${who.has(m.id) ? 'checked' : ''}><span>${h(L(m.name))}</span></label>`).join('')}</fieldset>`, { del: !!e, check: v => !num(v.amount) ? 'amount' : !v._.getAll('who').length && 'who' });
    if (!v) return; if (v === 'delete') S.expenses = S.expenses.filter(x => x !== e); else { const o = { amount: Math.round(num(v.amount) * 100) / 100, cur: v.cur, title: v.title.trim(), cat: v.cat, date: v.date, by: v.by, who: v._.getAll('who') }; e ? Object.assign(e, o) : S.expenses.push({ id: uid(), ...o }); } commit();
  },
  async target() { const v = await form(t('target'), fld('v', t('amount'), S.target || '', 'text', 'inputmode="decimal" dir="ltr"')); if (v) { S.target = num(v.v); commit(); } },
  async rate() { const p = form(t('rate'), fld('v', t('rate'), S.rate.v || '', 'text', 'inputmode="decimal" dir="ltr"') + `<button type="button" class="btn ghost" id="gr">${ic('download')}${t('getRate')}</button><p class="note">frankfurter.dev · ECB</p>`); $('#gr').onclick = async () => { try { const r = await (await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=ILS')).json(); if (!(r.rates?.ILS > 0)) throw 0; $('dialog [name=v]').value = r.rates.ILS.toFixed(3); } catch { toast(t('needNet')); } }; const v = await p; if (v) { const n = num(v.v); S.rate = { v: n, ts: n ? Date.now() : 0 }; commit(); } },
  say({ i }) { const vs = speechSynthesis?.getVoices() || [], g = vs.find(v => /^el/i.test(v.lang)); if (!window.speechSynthesis || (vs.length && !g)) return toast(t('noVoice')); const u = new SpeechSynthesisUtterance(PHRASES[i][0]); u.lang = 'el-GR'; if (g) u.voice = g; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); },
  gps() { gps(); render(); },
  async contact({ id }) { const c = S.contacts.find(x => x.id === id), v = await form(t('contacts'), fld('name', t('name'), c?.name || '') + fld('phone', t('phone'), c?.phone || '', 'tel', 'dir="ltr"'), { del: !!c, check: v => !v.name.trim() ? 'name' : !/\d{3}/.test(v.phone) && 'phone' }); if (!v) return; if (v === 'delete') S.contacts = S.contacts.filter(x => x !== c); else c ? Object.assign(c, { name: v.name, phone: v.phone }) : S.contacts.push({ id: uid(), name: v.name, phone: v.phone }); commit(); },
  async nearhosp() { cat = 'hospital'; go('map'); await new Promise(r => setTimeout(r, 30)); await showMap(); if (mapmod.map) { chips(); find(); } },
  async wx(d) {
    if (d && navigator.onLine === false) return toast(t('needNet')); if (wxBusy) return; wxBusy = true; if (d) toast(t('wxLoad'));
    try { S.weather = await forecast(S.weather); await db.save(); if (['home', 'weather'].includes(route[0]) && !$('dialog')) render(); if (d) toast(t('wxOk')); } catch { if (d) toast(t('wxFail')); } finally { wxBusy = false; }
  },
  async chk({ id, day: dd }) { const c = S.check.find(x => x.id === id), v = await form(t('checklist'), fld('title', t('title'), L(c?.title)), { del: !!c, check: v => !v.title.trim() && 'title' }); if (!v) return; if (v === 'delete') S.check = S.check.filter(x => x !== c); else if (c) { if (v.title !== L(c.title)) c.title = v.title; } else S.check.push({ id: uid(), title: v.title, done: false, ...(dd ? { date: dd } : {}) }); commit(); },
  async member({ id }) { const m = member(id), v = await form(m ? L(m.name) : t('addMember'), fld('name', t('name'), L(m?.name), 'text', 'maxlength="40"') + sel('kind', t('category'), m?.kind || 'adult', [['adult', t('adult')], ['child', t('child')]]) + fld('phone', t('phone'), m?.phone || '', 'tel', 'dir="ltr"') + `<label class="ck"><input type="checkbox" name="me" ${m && S.me === m.id ? 'checked' : ''}><span>${t('me')}</span></label>`, { del: !!m && S.members.length > 1 && !S.expenses.some(e => e.by === id || e.who.includes(id)), check: v => !v.name.trim() && 'name' }); if (!v) return; if (v === 'delete') { S.members = S.members.filter(x => x !== m); delete S.locs[id]; if (S.me === id) S.me = ''; } else { const o = { name: m && v.name === L(m.name) ? m.name : v.name.trim(), kind: v.kind, phone: v.phone }; const x = m || { id: uid(), color: colour(S.members.length) }; Object.assign(x, o); if (!m) S.members.push(x); if (v.me) S.me = x.id; else if (S.me === x.id) S.me = ''; } commit(); },
  async shareloc() { if (!await whoami()) return; const p = await once(); if (!p) return; const x = locText(p), text = `${x.text}\n\nAthens Live: ${x.link}`; if (navigator.share) { try { await navigator.share({ text }); } catch { } } else { await navigator.clipboard?.writeText(text); toast(t('copied')); } if (route[0] !== 'map') render(); },
  async qr() { if (!await whoami()) return; const p = await once(); if (!p) return; const q = (await import('qrcode-generator')).default(0, 'M'); q.addData(locText(p).link); q.make(); const s = sheet(t('hereMsg'), `<div class="qr">${q.createSvgTag({ cellSize: 6, margin: 4, scalable: true })}</div><p class="dim">${stamp(p.ts)} · ${t('accuracy', { m: far(p.acc) })}</p>`); },
  receive() { const s = sheet(t('receive'), `<div class="btns"><button type="button" class="btn" id="scn">${ic('scan-line')}${t('scan')}</button></div><video id="cam" playsinline muted hidden></video><label class="f"><span>${t('paste')}</span><textarea id="pst" rows="4"></textarea></label>`, `<button type="button" class="btn" id="psb">${t('save')}</button>`); let st; const end = () => st?.getTracks().forEach(x => x.stop()); s.addEventListener('close', end);
    $('#psb', s).onclick = () => { const l = parseLoc($('#pst', s).value); if (!l) return toast(t('badLoc')); s.close(); gotLoc(l); };
    $('#scn', s).onclick = async () => { try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { return toast(t('error')); } const v = $('#cam', s), qr = (await import('jsqr')).default, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); v.hidden = false; v.srcObject = st; await v.play(); const f = () => { if (!s.open) return; if (v.videoWidth) { const k = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const r = qr(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height), l = r && parseLoc(r.data); if (l) { s.close(); return gotLoc(l); } } setTimeout(f, 200); }; f(); }; },
  meet: d => meet(d.id), async see({ lat, lon }) { go('map'); await new Promise(r => setTimeout(r, 30)); await showMap(); if (mapmod.map) mapmod.fly({ lat: +lat, lon: +lon }, 16.5); },
  meethere() { meet(null, poi); }, walk: d => { document.querySelectorAll('dialog').forEach(x => x.close()); return walk({ lat: +d.lat, lon: +d.lon }, d.n); },
  cat({ k }) { cat = cat === k ? '' : k; $('#mq').value = ''; nav = null; mapmod.drawRoute(null); chips(); find(); }, res({ i }) { const p = find.r[i]; document.activeElement?.blur(); select({ lat: p[3], lon: p[4], name: pname(p), sub: sub(p) }); },
  async tour({ day: d }) {
    mapmod ||= await M(); if (!(mapmod.pack || await mapmod.openPack())) return go('offline'); const stops = stopsOf(d), legs = dayLegs(stops, await mapmod.loadGraph(), S.avoidSteps); poi = nav = null; cat = ''; tour = { day: d, stops, legs };
    go('map'); await new Promise(r => setTimeout(r, 30)); await showMap(); if (!mapmod.map) return; $('#mq').value = ''; chips(); mapmod.drawRoute(null); pins(); panel(); mapmod.drawTour(legs, true);
  },
  untour() { tour = null; mapmod.drawTour(null); pins(); panel(); },
  clear() { poi = nav = null; mapmod.drawRoute(null); if ($('#mq').value || cat) find(); else { pins(); panel(); } },
  north() { mapmod.map.easeTo({ bearing: 0, pitch: 0 }); }, d3() { const m = mapmod.map; m.easeTo(m.getPitch() > 20 ? { pitch: 0 } : { pitch: 58, zoom: Math.max(15.6, m.getZoom()) }); }, zin() { mapmod.map.zoomIn(); }, zout() { mapmod.map.zoomOut(); },
  me() { compass(); if (nav) nav.follow = true; if (watch == null) gps(); if (pos && mapmod.inside(pos)) mapmod.fly(pos, 16.5); else toast(pos ? t('outside') : posErr || t('gpsWait')); },
  start() { compass(); nav.on = true; nav.follow = true; nav.g = progress(nav.r, pos); wake(); mapmod.markers([{ ...nav.to, label: nav.name, html: ic('flag'), color: '#35C997' }], () => { }); step(); }, stop() { stopNav(); pins(); }, voice() { S.voice = !S.voice; db.save(); panel(); },
  async dl() { if (dl != null) return; mapErr = ''; dl = 0; await render(); let last = -1; const up = p => { if (p === last) return; last = dl = p; const b = $('.prog i'), x = $('#dlp'); if (b) b.style.width = p + '%'; if (x) x.textContent = t('downloading', { p }); }; try { mapmod ||= await M(); await mapmod.download(up); if ($('#mcan')) mv.innerHTML = ''; toast(t('mapReady')); } catch (e) { console.error(e); mapErr = t(['noSpace', 'mapUnavailable', 'downloadFailed', 'checksumFailed'].includes(e.message) ? e.message : navigator.onLine ? 'error' : 'needNet', { s: mb(e.size || 0) }); if (!navigator.onLine) mapErr = t('needNet'); } dl = null; render(); },
  async delmap() { if (await ask(t('confirmDelete'), t('delete'), true)) { await mapmod.removePack(); mv.innerHTML = ''; render(); } },
  async import() { const f = await pickFile(); if (!f) return; try { const x = await db.readTrip(await f.text(), async () => { const v = await form(t('passwordNeeded'), fld('p', t('password').replace(/\s*\(.*\)/, ''), '', 'password', 'autocomplete="off"')); return v ? v.p : null; }); if (!x || !await ask(t('replaceQ'), t('import'))) return; await db.applyTrip(x); applyTheme(); toast(t('imported')); location.hash === '#/home' ? render() : go('home'); } catch (e) { toast(t(['badFile', 'wrongPassword'].includes(e.message) ? e.message : 'error')); } },
  async export() { const v = await form(t('export'), fld('p', t('password'), '', 'password', 'autocomplete="new-password"') + `<label class="ck"><input type="checkbox" name="docs"><span>${t('withDocs')}</span></label>`); if (!v) return; give(new Blob([await db.exportTrip(v.p, !!v.docs)], { type: 'application/json' }), 'athens-trip.json'); },
  async reset() { if (!await ask(t('resetQ'), t('reset'), true)) return; await db.clear('docs'); const l = S.lang; await db.replace({ ...defaults(), lang: l }); go('home'); },
  noinst() { S.installSeen = true; commit(); }, async install() { installEvt?.prompt(); installEvt = null; render(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; e.preventDefault(); if (b.dataset.a === 'edit') b.closest('dialog')?.close(); Promise.resolve(A[b.dataset.a]?.(b.dataset)).catch(x => { console.error(x); toast(t('error')); }); });
document.addEventListener('change', e => { const c = e.target.dataset.c; if (c === 'check') { S.check.find(x => x.id === e.target.dataset.id).done = e.target.checked; db.save(); } if (c === 'steps') { S.avoidSteps = e.target.checked; db.save(); walk(nav.to, nav.name); } if (c === 'theme') { S.theme = e.target.value; applyTheme(); mapmod?.relang(); mv.innerHTML = ''; db.save(); } if (c === 'lang') { S.lang = e.target.value; setLang(S.lang); mapmod?.relang(); mv.innerHTML = ''; net(); commit(); } });
addEventListener('hashchange', onHash); addEventListener('online', () => { net(); freshWx(); }); addEventListener('offline', net); function net() { $('#net').hidden = navigator.onLine; $('#net').innerHTML = ic('wifi-off') + t('offlineNow'); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (['home', 'settings'].includes(route[0])) render(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (nav?.on) wake(); if (route[0] === 'home') render(); } });
setInterval(() => { if (route[0] === 'home' && document.visibilityState === 'visible' && !$('dialog')) render(); }, 60000);

(async () => {
  try { await db.load(); } catch (e) { console.error(e); toast('Storage unavailable'); }
  applyTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme); setLang(S.lang || guessLang()); $('#tabs').querySelectorAll('a').forEach(a => a.insertAdjacentHTML('afterbegin', ic({ home: 'house', trip: 'calendar-clock', map: 'map', family: 'users', more: 'ellipsis' }[a.dataset.v]))); net(); await onHash();
  if ('serviceWorker' in navigator) { const had = !!navigator.serviceWorker.controller; const r = await navigator.serviceWorker.register('sw.js').catch(() => null); if (r) { navigator.serviceWorker.ready.then(() => { shellReady = true; if (route[0] === 'offline') render(); }); const bar = w => { if (!w || !had) return; const f = () => { if (w.state === 'installed') { const u = $('#upd'); u.hidden = false; u.innerHTML = `<span>${t('newVersion')}</span><button class="btn">${t('reload')}</button>`; $('button', u).onclick = () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload()); w.postMessage('go'); }; } }; f(); w.addEventListener('statechange', f); }; bar(r.waiting); r.addEventListener('updatefound', () => bar(r.installing)); } }
  freshWx(); document.addEventListener('visibilitychange', () => document.hidden || freshWx());
})();
