/* 🎒 תרגולי כיתה ג (לפי מה שכיתה ג באמת דורשת – ראו reports/תרגולי אופק ורמת כיתה ג.md):
   ריצת השומר (שטף קריאה), בלש האותיות (כתיב לפי שורש), קו הזמן (מספרים עד 10,000), כרטיס הגיבור (טקסט מידע),
   ומסלול כיתה ג (שארית, שרשרת, שעון, היקף, עודף, מצא את הטעות, פיסוק).
   כאן רק לוגיקה ונתונים – המסכים במנוע. */

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const NIK = /[֑-ׇ]/g;
export const plainHe = s => String(s || '').replace(NIK, '');
const DAY = 86400000;
export const dayStr = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const weekNo = (t = Date.now()) => Math.floor((t / DAY + 3) / 7);

/* ================= 🏃 ריצת השומר: קריאה בקול מול השיא של עצמו ================= */
/** מילים מתוך שורות של סיפור (עם ניקוד), בלי סימני פיסוק בקצוות */
export function splitWords(text) {
  return String(text || '').split(/\s+/).map(w => w.trim()).filter(w => /[א-ת]/.test(w));
}
/** קטע של 30–50 מילים, שנגמר בסוף משפט */
export function runPassage(lines, min = 30, max = 50) {
  const ws = splitWords(lines.join(' '));
  if (ws.length <= max) return ws;
  let end = Math.min(ws.length, max);
  for (let i = Math.min(ws.length, max); i >= min; i--) if (/[.!?…"]$/.test(ws[i - 1])) { end = i; break; }
  return ws.slice(0, end);
}
/** מילים נכונות לדקה */
export const wcpm = (words, wrong, sec) => Math.round(Math.max(0, words - wrong) * 60 / Math.max(5, sec));
export function runState(S) {
  if (!S.g3run) S.g3run = { best: 0, runs: [], tests: [], day: '' };
  return S.g3run;
}
/** רשימת מילים למבחן 45 השניות: מילים קצרות-בינוניות מתוך הסיפורים, בלי כפילויות */
export function testWords(lines, n = 60) {
  const seen = new Set(), out = [];
  for (const w of shuffle(splitWords(lines.join(' ')).map(w => w.replace(/^[^א-ת]+|[^ְ-ׇא-ת]+$/g, '')))) {
    const p = plainHe(w); if (p.length < 2 || p.length > 7 || seen.has(p) || /[^א-ת]/.test(p)) continue;
    seen.add(p); out.push(w); if (out.length >= n) break;
  }
  return out;
}
export const testDue = St => !St.tests.length || Date.now() - St.tests[St.tests.length - 1].t > 6 * DAY;

/* ================= 🕵️ בלש האותיות ================= */
/** אותיות סופיות → רגילות */
const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
/** מפרק מילה מנוקדת לאשכולות: [אות + הסימנים שלה] */
export function clusters(w) {
  const out = [];
  for (const ch of String(w)) { if (/[֑-ׇ]/.test(ch) && out.length) out[out.length - 1] += ch; else out.push(ch); }
  return out;
}
/** האות שבמקום at (סופרים רק אותיות), בלי ניקוד */
export function letterAt(w, at) { const L = clusters(w).filter(c => /[א-ת]/.test(c[0])); return L[at] ? FIN[L[at][0]] || L[at][0] : ''; }
/** HTML של מילה עם חור במקום at. האות החסרה – בלי הסימנים שלה (דגש ונקודת שין מסגירים את התשובה) */
export function blankHTML(w, at, fill = '') {
  let li = -1;
  return clusters(w).map(c => {
    if (!/[א-ת]/.test(c[0])) return c;
    li++; if (li !== at) return c;
    return `<span class="sp-hole ${fill ? 'filled' : ''}">${fill || '?'}</span>`;
  }).join('');
}
export const SP_GROUPS_FALLBACK = { 'טת': ['ט', 'ת'], 'כח': ['כ', 'ח'], 'סש': ['ס', 'ש'], 'אהע': ['א', 'ה', 'ע'], 'קכ': ['ק', 'כ'], 'בו': ['ב', 'ו'] };
/** מילה שההורה כתב במשימת הדף → פריט לבלש (האות הראשונה שיש לה "תאומה") */
export function paperItem(f, groups = SP_GROUPS_FALLBACK) {
  const w = f.n || f.w, L = clusters(w).filter(c => /[א-ת]/.test(c[0]));
  const order = ['טת', 'סש', 'כח', 'קכ', 'אהע', 'בו'];
  for (let i = 0; i < L.length; i++) {
    const ch = FIN[L[i][0]] || L[i][0];
    if (ch === 'ו' && (/ֹ|ּ/.test(L[i]) || i === L.length - 1)) continue;   // ו שהיא תנועה – לא תאומה של ב
    if (ch === 'ש' && /ׁ/.test(L[i])) continue;                                     // שׁ (שין) – לא נשמעת כמו ס
    if (ch === 'כ' && /ּ/.test(L[i]) && i > 0) { /* כּ באמצע – תאומה של ק */ }
    const g = order.find(k => groups[k].includes(ch) && !(k === 'כח' && /ּ/.test(L[i])) && !(k === 'קכ' && ch === 'כ' && !/ּ/.test(L[i])));
    if (g) return { w, at: i, g, fam: [], root: '', paper: true, key: 'p:' + plainHe(w) };
  }
  return null;
}
export function spellState(S) {
  if (!S.g3spell) S.g3spell = { w: {}, rounds: 0, n: 0, ok: 0, g: {} };
  return S.g3spell;
}
/** הזוג של השבוע (מתחלף כל שבוע) */
export const weekGroup = (keys) => keys[weekNo() % keys.length];
/** סבב: קודם מילים שהגיע זמנן לחזור (טעות → אחרי יומיים, אחר כך שבוע), מילים מהדף של ההורה, ואחר כך מהזוג של השבוע */
export function spellRound(St, SPELL, paper = [], n = 6, groups = SP_GROUPS_FALLBACK) {
  const now = Date.now(), keyOf = x => x.key || plainHe(x.w), out = [], seen = new Set();
  const add = x => { const k = keyOf(x); if (!x || seen.has(k) || out.length >= n) return; seen.add(k); out.push(x); };
  const all = [...paper.map(f => paperItem(f, groups)).filter(Boolean), ...SPELL];
  all.filter(x => { const r = St.w[keyOf(x)]; return r && r.due && r.due <= now; }).sort((a, b) => St.w[keyOf(a)].due - St.w[keyOf(b)].due).forEach(add);
  paper.map(f => paperItem(f, groups)).filter(Boolean).filter(x => !St.w[keyOf(x)]).forEach(add);
  const g = weekGroup(Object.keys(groups));
  shuffle(SPELL.filter(x => x.g === g && !St.w[keyOf(x)])).forEach(add);
  shuffle(SPELL.filter(x => !St.w[keyOf(x)])).forEach(add);
  shuffle(SPELL).forEach(add);
  return shuffle(out);
}
/** תוצאה של מילה: נכון בניסיון ראשון → חוזרת בעוד שבוע (ואם כבר הצליח פעמיים – בעוד שבועיים). טעות → בעוד יומיים */
export function spellNote(St, item, first) {
  const k = item.key || plainHe(item.w), r = St.w[k] = St.w[k] || { n: 0, ok: 0, box: 0 };
  r.n++; St.n++; if (first) { r.ok++; St.ok++; r.box = Math.min(3, r.box + 1); } else r.box = 0;
  r.due = Date.now() + [2, 7, 14, 30][r.box] * DAY;
  const G = St.g[item.g] = St.g[item.g] || { n: 0, ok: 0 }; G.n++; if (first) G.ok++;
}

/* ================= ✖️ לוח הכפל החכם ================= */
/** רמז מלבן מחולק: 7×8 = 7×5 + 7×3 */
export function areaSplit(a, b) {
  const [r, c] = a >= b ? [b, a] : [a, b];   // שורות = הקטן
  const c1 = c >= 6 ? 5 : Math.ceil(c / 2), c2 = c - c1;
  return { r, c, c1, c2, p1: r * c1, p2: r * c2 };
}
export const needsArea = (a, b) => Math.max(a, b) >= 6 && Math.min(a, b) >= 3;
/** משפחת תרגילים: 6, 8, 48 */
export const family = (a, b) => [`${a} × ${b} = ${a * b}`, `${b} × ${a} = ${a * b}`, `${a * b} ÷ ${a} = ${b}`, `${a * b} ÷ ${b} = ${a}`];

/* ================= 📏 קו הזמן ================= */
/** ציר מתאים לאירועים: עד 2,100 לשנים, עד 10,000 ל"לפני X שנים" או לשנה העברית */
export const axisOf = ev => (ev.ago || ev.big ? { lo: 0, hi: 10000, step: 1000 } : ev.y < 1000 ? { lo: 0, hi: 2100, step: 100 } : { lo: 1000, hi: 2100, step: 100 });
export const valOf = ev => ev.ago || ev.y;
/** כמה קרוב צריך ללחוץ: 4% מהציר */
export const nearEnough = (ev, v) => { const A = axisOf(ev); return Math.abs(v - valOf(ev)) <= (A.hi - A.lo) * 0.04; };
export function timeState(S) {
  if (!S.g3time) S.g3time = { placed: [], rounds: 0, ok: 0, n: 0 };
  return S.g3time;
}
const PV = ['אֲלָפִים', 'מֵאוֹת', 'עֲשָׂרוֹת', 'יְחִידוֹת'];
/** שאלות מספר על שנים: הפרש, ערך הספרה, פירוק, "3 מאות ועוד 25 עשרות" */
export function timeQs(evs, n = 3) {
  const ys = evs.filter(e => e.y && !e.big), out = [];
  const gens = [
    () => { const [a, b] = shuffle(ys).slice(0, 2).sort((x, y) => x.y - y.y); if (!a || a.y === b.y) return null;
      return { k: 'diff', e: `${a.e}→${b.e}`, q: `"${a.t}" – בִּשְׁנַת ${a.y}. "${b.t}" – בִּשְׁנַת ${b.y}. כַּמָּה שָׁנִים עָבְרוּ בֵּינֵיהֶם?`, answer: b.y - a.y,
        hint: (() => { const m = b.y - a.y < 100 ? 10 : 100, s = Math.ceil(a.y / m) * m; return s > a.y && s < b.y ? `${b.y} − ${a.y}. אֶפְשָׁר בִּקְפִיצוֹת: מִ־${a.y} עַד ${s} (${s - a.y}), וּמִשָּׁם עַד ${b.y} (${b.y - s}). עַכְשָׁו חַבֵּר.` : `${b.y} − ${a.y}. אֶפְשָׁר בִּמְאֻנָּךְ.`; })() }; },
    () => { const e = pick(ys), i = R(0, 3), d = Math.floor(e.y / [1000, 100, 10, 1][i]) % 10;
      return { k: 'digit', e: e.e, q: `${e.t} – בִּשְׁנַת ${e.y}. כַּמָּה ${PV[i]} יֵשׁ בַּמִּסְפָּר ${e.y}? (רַק הַסִּפְרָה)`, answer: d, hint: `${e.y} = ${[1000, 100, 10, 1].map((m, j) => `${Math.floor(e.y / m) % 10} ${PV[j]}`).join(', ')}` }; },
    () => { const th = R(2, 9), h = R(2, 9), t = R(2, 9), u = R(2, 9), v = th * 1000 + h * 100 + t * 10 + u;
      return { k: 'build', e: '🧱', q: `${th} ${PV[0]}, ${h} ${PV[1]}, ${t} ${PV[2]} וְ־${u} ${PV[3]}. אֵיזֶה מִסְפָּר זֶה?`, answer: v, hint: `${th}×1000 + ${h}×100 + ${t}×10 + ${u}` }; },
    () => { const h = R(1, 8), t = R(11, 49), v = h * 100 + t * 10;   // בסגנון ראמ"ה: יותר מ־9 עשרות
      return { k: 'mixed', e: '🧠', q: `${h} מֵאוֹת וְעוֹד ${t} עֲשָׂרוֹת. כַּמָּה זֶה?`, answer: v, hint: `${t} עֲשָׂרוֹת = ${t * 10}. וְ־${h} מֵאוֹת = ${h * 100}. עַכְשָׁו חַבֵּר.` }; },
    () => { const e = pick(ys), add = pick([10, 100, 1000]);
      return { k: 'jump', e: e.e, q: `${e.t} – בִּשְׁנַת ${e.y}. אֵיזוֹ שָׁנָה תִּהְיֶה אַחֲרֵי ${add} שָׁנִים?`, answer: e.y + add, hint: `${e.y} + ${add}: רַק סִפְרָה אַחַת מִשְׁתַּנָּה!` }; },
  ];
  let guard = 0;
  while (out.length < n && guard++ < 40) { const q = pick(gens)(); if (q && !out.some(o => o.k === q.k)) out.push(q); }
  return out;
}

/* ================= 🃏 כרטיס הגיבור ================= */
/** מפרק טקסט עם {חורים} לחלקים */
export function cardParts(text) {
  const parts = [], blanks = []; let m, last = 0; const re = /\{([^}]+)\}/g;
  while ((m = re.exec(text))) { if (m.index > last) parts.push({ s: text.slice(last, m.index) }); parts.push({ b: blanks.length }); blanks.push(m[1]); last = re.lastIndex; }
  if (last < text.length) parts.push({ s: text.slice(last) });
  return { parts, blanks };
}
export const LINK_WORDS = ['כִּי', 'לָכֵן', 'אֲבָל', 'אַחַר כָּךְ', 'בִּגְלַל', 'וְאָז', 'כְּדֵי', 'לַמְרוֹת', 'גַּם'];
/** בדיקת כרטיס שכתב: כותרת, 3 משפטים, ומילת קישור */
export function checkCard(title, body) {
  const b = plainHe(body).replace(/\s+/g, ' ').trim(), sent = b.split(/[.!?]+/).map(s => s.trim()).filter(s => s.split(' ').filter(Boolean).length >= 2);
  const link = LINK_WORDS.map(plainHe).some(l => new RegExp(`(^|[\\s,])[וב]?${l}([\\s,.!?]|$)`).test(' ' + b + ' '));
  return { title: plainHe(title).trim().length >= 2, sent: sent.length, link, words: b ? b.split(' ').length : 0, ok: plainHe(title).trim().length >= 2 && sent.length >= 3 && link };
}
export function cardState(S) {
  if (!S.g3card) S.g3card = { done: {}, n: 0 };
  return S.g3card;
}

/* ================= 🎒 מסלול כיתה ג: שאלות קצרות מכל הנושאים של השנה ================= */
const NAMES = ['שׁוֹמֵר', 'יוּבַל', 'מַרְקוֹ', 'הָרִיֶּט', 'לֵאוֹנַרְדוֹ'];
const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
export const G3_KINDS = {
  rem: { e: '📦', name: 'תֵּבַת הַשְּׁאֵרִית' },
  chain: { e: '🚂', name: 'רַכֶּבֶת הַשַּׁרְשֶׁרֶת' },
  clock: { e: '⏰', name: 'שְׁעוֹן הַמִּשְׁמֶרֶת' },
  fence: { e: '🏰', name: 'גֶּדֶר הַמִּבְצָר' },
  change: { e: '🪙', name: 'עֹדֶף בַּחֲנוּת' },
  oops: { e: '🔍', name: 'מְצָא אֶת הַטָּעוּת' },
  punct: { e: '❝', name: 'הַדִּיאָלוֹג שֶׁאִבֵּד סִימָנִים' },
};
/** כל שאלה: { k, q, answer (מספר) | options+ans, hint, eq? } */
export const G3_GEN = {
  rem() {
    const d = R(3, 9), q = R(3, 9), r = R(1, d - 1), n = d * q + r;
    return pick([
      { k: 'rem', q: `${n} מַטְבְּעוֹת מִתְחַלְּקִים שָׁוֶה בְּשָׁוֶה בֵּין ${d} שׁוֹמְרִים. כַּמָּה מַטְבְּעוֹת נִשְׁאָרִים בַּתֵּבָה?`, answer: r, hint: `כַּמָּה פְּעָמִים ${d} נִכְנָס בְּ־${n}? ${d} × ${q} = ${d * q}. וּמָה נִשְׁאַר עַד ${n}?`, eq: `${n} ÷ ${d}` },
      { k: 'rem', q: `${n} מַטְבְּעוֹת מִתְחַלְּקִים שָׁוֶה בְּשָׁוֶה בֵּין ${d} שׁוֹמְרִים. כַּמָּה מַטְבְּעוֹת מְקַבֵּל כָּל שׁוֹמֵר?`, answer: q, hint: `מָה הַכְּפוּלָה שֶׁל ${d} הֲכִי קְרוֹבָה לְ־${n}, בְּלִי לַעֲבֹר אוֹתוֹ?`, eq: `${n} ÷ ${d}` },
    ]);
  },
  chain() {
    const a = R(2, 9), b = R(2, 9), m = a * b, c = R(1, Math.min(9, m - 1)), mm = m - c;
    const divs = [2, 3, 4, 5, 6, 7, 8, 9].filter(x => mm % x === 0 && mm / x <= 20);
    const d = divs.length ? pick(divs) : 1, end = mm / d;
    if (Math.random() < .3) return { k: 'chain', q: `הָרַכֶּבֶת עָבְרָה בַּתַּחֲנוֹת: × ${b}, אַחַר כָּךְ − ${c}${d > 1 ? `, אַחַר כָּךְ ÷ ${d}` : ''} – וְהִגִּיעָה עִם ${end}. עִם אֵיזֶה מִסְפָּר הִיא יָצְאָה? (עוֹבְדִים אָחוֹרָה!)`, answer: a, hint: `מַתְחִילִים מֵהַסּוֹף: ${end}${d > 1 ? ` × ${d} = ${mm}` : ''}, וְאָז ${mm} + ${c} = ${m}, וְאָז ${m} ÷ ${b}.`, eq: `? → ${end}` };
    return { k: 'chain', q: `הָרַכֶּבֶת יוֹצֵאת עִם ${a}. בַּתַּחֲנָה הָרִאשׁוֹנָה × ${b}, בַּשְּׁנִיָּה − ${c}${d > 1 ? `, וּבַשְּׁלִישִׁית ÷ ${d}` : ''}. עִם כַּמָּה הִיא מַגִּיעָה?`, answer: end, hint: `צַעַד צַעַד: ${a} × ${b} = ${m}. אַחַר כָּךְ ${m} − ${c}${d > 1 ? `, וְאַחַר כָּךְ ÷ ${d}` : ''}.`, eq: `${a} → ×${b} → −${c}${d > 1 ? ` → ÷${d}` : ''}` };
  },
  clock() {
    const st = R(7, 17) * 60 + pick([0, 10, 15, 20, 30, 40, 45, 50]), dur = pick([25, 35, 45, 50, 75, 80, 95, 105]), en = st + dur;
    if (Math.random() < .5) return { k: 'clock', q: `הַמִּשְׁמֶרֶת שֶׁל ${pick(NAMES)} הִתְחִילָה בְּ־${hhmm(st)} וְנִמְשְׁכָה ${dur} דַּקּוֹת. בְּאֵיזוֹ שָׁעָה הִיא נִגְמְרָה?`, opts: shuffle([...new Set([hhmm(en), hhmm(en + 10), hhmm(en - 10), hhmm(st + dur % 60)])]).slice(0, 4), answerS: hhmm(en), hint: dur >= 60 ? `${dur} דַּקּוֹת = שָׁעָה וְ־${dur - 60} דַּקּוֹת. קֹדֶם מוֹסִיפִים שָׁעָה, וְאַחַר כָּךְ אֶת הַדַּקּוֹת.` : `שָׁעָה = 60 דַּקּוֹת. מִ־${hhmm(st)} עַד ${hhmm(Math.ceil((st + 1) / 60) * 60)} יֵשׁ ${Math.ceil((st + 1) / 60) * 60 - st} דַּקּוֹת. כַּמָּה נִשְׁאַר?` };
    return { k: 'clock', q: `הַשּׁוֹמֵר יָצָא לַשְּׁמִירָה בְּ־${hhmm(st)} וְחָזַר בְּ־${hhmm(en)}. כַּמָּה דַּקּוֹת הוּא שָׁמַר?`, answer: dur, hint: `קְפֹץ עַד הַשָּׁעָה הָעֲגֻלָּה הַבָּאָה (${hhmm(Math.ceil((st + 1) / 60) * 60)}), וְאָז הָלְאָה.` };
  },
  fence() {
    const a = R(2, 9), b = R(2, 9);
    return pick([
      { k: 'fence', q: `מִבְצָר בְּצוּרַת מַלְבֵּן: אֹרֶךְ ${a} מֶטֶר וְרֹחַב ${b} מֶטֶר. כַּמָּה מֶטֶר גָּדֵר צָרִיךְ מִסָּבִיב (הַהֶקֵּף)?`, answer: 2 * (a + b), hint: `מִסָּבִיב יֵשׁ 4 צְלָעוֹת: ${a} + ${b} + ${a} + ${b}.`, rect: [a, b] },
      { k: 'fence', q: `חָצֵר בְּצוּרַת מַלְבֵּן: ${a} מֶטֶר עַל ${b} מֶטֶר. כַּמָּה מַרְצָפוֹת שֶׁל מֶטֶר עַל מֶטֶר צָרִיךְ לְכַסּוֹת אוֹתָהּ (הַשֶּׁטַח)?`, answer: a * b, hint: `${a} שׁוּרוֹת שֶׁל ${b} מַרְצָפוֹת – זֶה כֶּפֶל!`, rect: [a, b] },
      { k: 'fence', q: `לְמִבְצָר רִבּוּעִי יֵשׁ צֶלַע שֶׁל ${a + 1} מֶטֶר. מָה הַהֶקֵּף שֶׁלּוֹ?`, answer: 4 * (a + 1), hint: `לְרִבּוּעַ יֵשׁ 4 צְלָעוֹת שָׁווֹת.`, rect: [a + 1, a + 1] },
    ]);
  },
  change() {
    const p = R(12, 88), pay = p > 50 ? 100 : pick([50, 100]);
    const c = R(3, 9), k = R(3, 6), tot = c * k, pay2 = tot <= 20 ? 20 : tot <= 50 ? 50 : 100;
    return Math.random() < .6
      ? { k: 'change', q: `${pick(NAMES)} קָנָה מַפָּה בְּ־${p} שְׁקָלִים וְשִׁלֵּם בִּשְׁטָר שֶׁל ${pay}. כַּמָּה עֹדֶף הוּא קִבֵּל?`, answer: pay - p, hint: `מִ־${p} קְפֹץ לָעֲשָׂרָה הַבָּאָה (${Math.ceil(p / 10) * 10}), וּמִשָּׁם עַד ${pay}.` }
      : { k: 'change', q: `מַחְבֶּרֶת עוֹלָה ${c} שְׁקָלִים. ${pick(NAMES)} קָנָה ${k} מַחְבָּרוֹת וְשִׁלֵּם ${pay2} שְׁקָלִים. כַּמָּה עֹדֶף הוּא קִבֵּל?`, answer: pay2 - tot, hint: `קֹדֶם כַּמָּה עָלוּ כָּל הַמַּחְבָּרוֹת: ${k} × ${c}. אַחַר כָּךְ – כַּמָּה חָסֵר עַד ${pay2}.` };
  },
  oops() {
    const a = R(320, 980), b = R(115, a - 100), right = a - b;
    const wrongs = [right + 10, right - 10, right + 100].filter(w => w > 0 && w !== right);
    const shown = pick(wrongs);
    return { k: 'oops', q: `הַמּוֹחֵק פָּתַר תַּרְגִּיל – וְטָעָה! ${a} − ${b} = ${shown}. מָה הַתְּשׁוּבָה הַנְּכוֹנָה?`, answer: right, hint: `בְּדֹק: ${shown} + ${b} = ${shown + b}, וְלֹא ${a}. אֵיפֹה הוּא שָׁכַח לִפְרֹט (אוֹ פָּרַט סְתָם)?`, vert: [a, b, shown] };
  },
  punct() {
    const D = [
      ['מִי שָׁם', '?'], ['זֶה אֲנִי, יוּבַל', '!'], ['אֵיפֹה הַנּוֹצָה הַשְּׁחֹרָה', '?'], ['הִנֵּה הִיא, עַל הַשֻּׁלְחָן', '.'],
      ['זְהִירוּת, הַמּוֹחֵק מִתְקָרֵב', '!'], ['לְאָן הוּא בָּרַח', '?'], ['הַסֵּפֶר שׁוּב שָׁלֵם', '.'], ['אֵיזֶה כֵּיף, הִצַּלְנוּ אֶת הַדַּף', '!'],
      ['מָתַי נִפָּגֵשׁ שׁוּב', '?'], ['מָחָר בַּבֹּקֶר, לְיַד הַסִּפְרִיָּה', '.'],
    ];
    const [s, m] = pick(D);
    return { k: 'punct', q: `אֵיזֶה סִימָן חָסֵר בְּסוֹף הַמִּשְׁפָּט? "${s}_"`, opts: ['.', '?', '!', ','], answerS: m, hint: m === '?' ? 'זֹאת שְׁאֵלָה – מִישֶׁהוּ מְחַכֶּה לִתְשׁוּבָה.' : m === '!' ? 'אוֹמְרִים אֶת זֶה בְּהִתְרַגְּשׁוּת, אוֹ בִּצְעָקָה.' : 'סְתָם מְסַפְּרִים מַשֶּׁהוּ, בְּשֶׁקֶט.' };
  },
};
export function g3State(S) {
  if (!S.g3mix) S.g3mix = { k: {}, rounds: 0 };
  return S.g3mix;
}
/** סבב של 6: נושא שעוד לא נוסה או החלש ביותר – ראשון */
export function g3Round(St, n = 6) {
  const ks = Object.keys(G3_GEN), rate = k => { const r = St.k[k]; return !r || !r.n ? -1 : r.ok / r.n; };
  const order = shuffle(ks).sort((a, b) => rate(a) - rate(b)), out = [];
  for (let i = 0; i < n; i++) out.push(G3_GEN[order[i % order.length]]());
  return out;
}
export function g3Note(St, k, first) { const r = St.k[k] = St.k[k] || { n: 0, ok: 0 }; r.n++; if (first) r.ok++; }

/* ================= 📊 להורה: איפה הוא עומד מול כיתה ג ================= */
/** 0 = עוד לא, 1 = בדרך, 2 = יציב */
export const lvl3 = (n, ok, minN = 6) => (!n || n < 3 ? 0 : ok / n >= .85 && n >= minN ? 2 : ok / n >= .5 ? 1 : 0);
