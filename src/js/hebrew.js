// Hebrew names for places on the map. Well-known names come from the list; the rest are written phonetically from the Latin spelling.
const KNOWN = Object.fromEntries(`Athens=אתונה|Plaka=פלאקה|Monastiraki=מונסטיראקי|Monastiràki=מונסטיראקי|Psyri=פסירי|Psyrri=פסירי|Anafiotika=אנאפיוטיקה|Omonia=אומוניה|Omonoia=אומוניה|Syntagma=סינטגמה|Syntagmatos=סינטגמה|Thisio=תיסיו|Thiseio=תיסיו|Kolonaki=קולונאקי|Exarcheia=אקסרכיה|Koukaki=קוקאקי|Makrygianni=מקריאני|Gkazi=גאזי|Mets=מטס|Pangrati=פנגרטי|Kypseli=קיפסלי|Nea Kypseli=נאה קיפסלי|Neos Kosmos=נאוס קוסמוס|Petralona=פטרלונה|Ano Petralona=פטרלונה עילית|Lower Petralona=פטרלונה תחתית|Lycabettus=ליקביטוס|Lykavittos=ליקביטוס|Metaxourgeio=מטקסורגיו|Keramikos=קרמיקוס|Kerameikos=קרמיקוס|Akropoli=אקרופולי|Filopappou=פילופאפו|Neapoli=נאפולי|Rouf=רוף|Votanikos=בוטניקוס|Kallithea=קליתאה|Evangelismos=אוונגליסמוס|Panepistimio=פנאפיסטימיו|Akadimia=אקדימיה|Viktoria=ויקטוריה|Victoria=ויקטוריה|Zappeion=זאפיון|Dafni=דפני|Unknown Soldier's Square=כיכר החייל האלמוני|Larissa Station (OSE)=תחנת הרכבת לאריסה|Stathmos Larisis=תחנת לאריסה|Ermou=ארמו|Stadiou=סטדיו|Panepistimiou=פנאפיסטימיו|Akadimias=אקדימיאס|Athinas=אתינאס|Mitropoleos=מיטרופולאוס|Aiolou=אאולו|Adrianou=אדריאנו|Patision=פטיסיון|Peiraios=פיראוס|Alexandras=אלכסנדרס|Dionysiou Areopagitou=דיוניסיו אראופגיטו|Apostolou Pavlou=אפוסטולו פאבלו|Vasilissis Amalias=וסיליסיס אמליאס|Vasilissis Sofias=וסיליסיס סופיאס|Vasilissis Olgas=וסיליסיס אולגס|Vasileos Konstantinou=וסילאוס קונסטנטינו|Andrea Syngrou=אנדראה סינגרו|Syngrou=סינגרו|Evripidou=אווריפידו|Sokratous=סוקרטוס|Karaiskaki=קראיסקאקי|Marikas Kotopouli=מריקאס קוטופולי|Kydathinaion=קידתינאון|Filellinon=פילהלינון|Fokionos Negri=פוקיונוס נגרי|Ippokratous=היפוקרטוס|Solonos=סולונוס|Skoufa=סקופה|Tsakalof=צקאלוף|Marni=מארני`.split('|').map(x => x.split('=')));
const WORD = { agiou: 'איו', agias: 'איאס', agios: 'איוס', agia: 'איה', ano: 'אנו', kato: 'קאטו', nea: 'נאה', kai: 'קאי', street: '', 'str.': '', square: '', plateia: '', platia: '', 'pl.': '' };
const TWO = { ou: 'ו', ai: 'א', ei: 'י', oi: 'י', yi: 'י', th: 'ת', ch: 'ח', ps: 'פס', gk: 'ג', mp: 'מפ', nt: 'נט', ts: 'צ', tz: 'ג׳', ph: 'פ' };
const ONE = { a: 'א', b: 'ב', c: 'ק', d: 'ד', e: '', f: 'פ', g: 'ג', h: 'ה', i: 'י', j: 'ג׳', k: 'ק', l: 'ל', m: 'מ', n: 'נ', o: 'ו', p: 'פ', q: 'ק', r: 'ר', s: 'ס', t: 'ט', u: 'ו', v: 'ב', w: 'ו', x: 'קס', y: 'י', z: 'ז' };
const START = { e: 'א', i: 'אי', y: 'אי', o: 'או', u: 'או', ou: 'או', ei: 'אי', oi: 'אי', ai: 'א', v: 'ו' }, END = { e: 'ה', a: 'ה', m: 'ם', n: 'ן', f: 'ף' };
function word(w) {
  const l = w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); if (l in WORD) return WORD[l]; if (!/[a-z]/.test(l)) return w;
  let o = '';
  for (let i = 0; i < l.length;) {
    const two = l.slice(i, i + 2), k = two in TWO ? two : l[i], start = i === 0, prevVowel = i > 0 && /[aeiouy]/.test(l[i - 1]); i += k.length; const end = i === l.length || !/[a-z]/.test(l[i]);
    o += start && k in START ? START[k] : end && !start && k in END ? END[k] : k === 'e' && prevVowel ? 'א' : TWO[k] ?? ONE[k] ?? k;
  }
  return o.replace(/([^\u05d0])\1+/g, '$1');
}
const memo = new Map();
export function heb(name) {
  if (!name || !/[A-Za-z]/.test(name)) return name || ''; if (memo.has(name)) return memo.get(name);
  let r = KNOWN[name];
  if (!r) { const sq = /\b(plate?ia|square|pl\.)(?=\s|$)/i.test(name), core = name.replace(/\b(plate?ia|square|pl\.|street|str\.|suburb|district)(?=\s|$)/gi, '').trim(); r = (sq ? 'כיכר ' : '') + (KNOWN[core] || core.split(/([\s/,()-]+)/).map(x => /[A-Za-z]/.test(x) ? word(x) : x).join('')).trim(); }
  memo.set(name, r); return r;
}
/** Opening hours as written in OpenStreetMap, with Hebrew day names. */
export const hebHours = s => String(s).replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off|closed)\b/g, d => ({ Mo: 'ב׳', Tu: 'ג׳', We: 'ד׳', Th: 'ה׳', Fr: 'ו׳', Sa: 'שבת', Su: 'א׳', PH: 'חגים', off: 'סגור', closed: 'סגור' })[d]);
