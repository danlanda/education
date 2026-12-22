/* 🏙️ עִיר מִשֶּׁלִּי – המשחקונים (הדלק של העיר).
   כל משחקון: 6 פריטים (בהדרכה 3), כדקה וחצי, משוב מיידי, קומבו. נותן מוצרים גם עם טעויות.
   כיתה ג׳: חשבון, ישר המספרים, קריאה, מערכים, איות. גן: ספירה, יותר/פחות, אות ראשונה, דפוסים – הכול מוקרא ובתמונות.
   המודול לא נוגע במצב השמור: הוא רק מחזיר { correct, total, combo, golden } ל־city.js. */

import { makeProblem, orderProblem } from './practice.js';
import { KLETTERS, LETTER_ORDER, NUM } from './kinder-data.js';
import { READ_WORDS, sameSound } from './kreading.js';
import { SPELL, SPELL_GROUPS } from './g3spell.js';
import { readTier, pickRead, sentences } from './cityread.js';

export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NIK = /[\u0591-\u05C7]/g;
const bare = w => String(w).replace(NIK, '');
const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const NUM_M = ['אֶפֶס', 'אֶחָד', 'שְׁנַיִם', 'שְׁלוֹשָׁה', 'אַרְבָּעָה', 'חֲמִשָּׁה', 'שִׁשָּׁה', 'שִׁבְעָה', 'שְׁמוֹנָה', 'תִּשְׁעָה', 'עֲשָׂרָה'];
/** "שָׁלוֹשׁ כִּכָּרוֹת" / "שְׁנֵי זְרָעִים" / "כִּכָּר אַחַת" */
export const cnt = (n, f, one, many) => n === 1 ? `${one} ${f ? 'אַחַת' : 'אֶחָד'}` : n === 2 ? `${f ? 'שְׁתֵּי' : 'שְׁנֵי'} ${many}` : n <= 10 ? `${(f ? NUM : NUM_M)[n]} ${many}` : `${n} ${many}`;
/** רמז לבדיקות אוטומטיות בלבד (לא מוצג) */
const tHint = (G, o) => { G.body.dataset.ans = JSON.stringify(o); };
const dots = n => `<span class="cy-dots">${'<i></i>'.repeat(n)}</span>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------- מאגרי תוכן ---------- */
const PIC_WORDS = KLETTERS.flatMap(L => L.words.map(([w, e]) => ({ w, e, l: L.l })))
  .concat(READ_WORDS.filter(([w]) => !['שָׁר', 'קָר', 'אַבָּא', 'אִמָּא', 'סַבָּא', 'כַּלָּה', 'נָמָל', 'שַׁבָּת', 'תָּמָר', 'דִּירָה'].includes(w)).map(([w, e]) => ({ w, e, l: bare(w)[0] })))
  .filter((x, i, a) => a.findIndex(y => y.w === x.w) === i);
const CLUES = [
  ['לֶחֶם', '🍞', 'אוֹפִים אוֹתוֹ בַּתַּנּוּר, וּמְמָרְחִים עָלָיו חֶמְאָה.'],
  ['מִטְרִיָּה', '☂️', 'פּוֹתְחִים אוֹתָהּ כְּשֶׁיּוֹרֵד גֶּשֶׁם.'],
  ['שָׁעוֹן', '⏰', 'הוּא מַרְאֶה לָנוּ מָה הַשָּׁעָה.'],
  ['מַפְתֵּחַ', '🔑', 'פּוֹתְחִים אִתּוֹ אֶת הַדֶּלֶת.'],
  ['רַכֶּבֶת', '🚂', 'יֵשׁ לָהּ קְרוֹנוֹת, וְהִיא נוֹסַעַת עַל פַּסִּים.'],
  ['כַּדּוּר', '⚽', 'הוּא עָגֹל, וּבוֹעֲטִים בּוֹ בַּמִּגְרָשׁ.'],
  ['סֵפֶר', '📕', 'יֵשׁ בּוֹ דַּפִּים, וְכָתוּב בּוֹ סִפּוּר.'],
  ['גְּלִידָה', '🍦', 'הִיא קָרָה וּמְתוּקָה, וְאוֹכְלִים אוֹתָהּ בַּקַּיִץ.'],
  ['יָרֵחַ', '🌙', 'הוּא מֵאִיר בַּשָּׁמַיִם בַּלַּיְלָה.'],
  ['נֵר', '🕯️', 'מַדְלִיקִים אוֹתוֹ, וְהוּא נוֹתֵן אוֹר קָטָן.'],
  ['דְּבוֹרָה', '🐝', 'הִיא מְזַמְזֶמֶת וְעוֹשָׂה דְּבַשׁ.'],
  ['פִּיל', '🐘', 'יֵשׁ לוֹ חֶדֶק אָרֹךְ וְאָזְנַיִם גְּדוֹלוֹת.'],
  ['צָב', '🐢', 'הוּא הוֹלֵךְ לְאַט, וְהַבַּיִת שֶׁלּוֹ עַל הַגַּב.'],
  ['קֶשֶׁת', '🌈', 'הִיא מוֹפִיעָה בַּשָּׁמַיִם אַחֲרֵי הַגֶּשֶׁם, וְיֵשׁ בָּהּ הַרְבֵּה צְבָעִים.'],
  ['טִיל', '🚀', 'הוּא טָס מַהֵר מְאוֹד, עַד הֶחָלָל.'],
  ['לִימוֹן', '🍋', 'הוּא צָהֹב וְחָמוּץ.'],
  ['חָתוּל', '🐱', 'הוּא אוֹמֵר מְיָאוּ וְאוֹהֵב לִשְׁתּוֹת חָלָב.'],
  ['שֶׁמֶשׁ', '☀️', 'הִיא חַמָּה וּמְאִירָה בַּיּוֹם.'],
  ['גָּמָל', '🐫', 'יֵשׁ לוֹ דַּבֶּשֶׁת, וְהוּא הוֹלֵךְ בַּמִּדְבָּר.'],
  ['עוּגָה', '🎂', 'שָׂמִים עָלֶיהָ נֵרוֹת בְּיוֹם הֻלֶּדֶת.'],
  ['דָּג', '🐟', 'הוּא שׂוֹחֶה בַּמַּיִם, וְיֵשׁ לוֹ סְנַפִּירִים.'],
  ['מְכוֹנִית', '🚗', 'יֵשׁ לָהּ אַרְבָּעָה גַּלְגַּלִּים וְהֶגֶה.'],
];
/* אותיות שנראות דומה – למכתבים בדואר (גן, רמות גבוהות) */
const LOOK = { 'ב': 'כ', 'כ': 'ב', 'ד': 'ר', 'ר': 'ד', 'ה': 'ח', 'ח': 'ה', 'ו': 'ז', 'ז': 'ו', 'ג': 'נ', 'נ': 'ג', 'ס': 'ט', 'ט': 'ס', 'מ': 'ט', 'ע': 'צ', 'צ': 'ע', 'ת': 'ח', 'ש': 'צ', 'י': 'ו', 'פ': 'כ', 'ק': 'ה', 'ל': 'ך', 'א': 'צ' };
const letterName = l => (KLETTERS.find(x => x.l === l) || { name: l }).name;
const SPELL_OK = SPELL.map(s => { const b = bare(s.w); const ch = FINAL[b[s.at]] || b[s.at]; return { ...s, ch }; })
  .filter(s => SPELL_GROUPS[s.g] && SPELL_GROUPS[s.g].includes(s.ch));

/** מילה מנוקדת עם אות אחת חסרה */
function blankWord(w, at) {
  const parts = []; for (const c of w) { if (/[\u05D0-\u05EA]/.test(c) || !parts.length) parts.push(c); else parts[parts.length - 1] += c; }
  return parts.map((p, i) => i === at ? '<b class="cy-blank">?</b>' : esc(p)).join('');
}

/* ---------- שאלות חשבון למאפייה ---------- */
/* בעיות מילוליות קצרות – הילד קורא בעצמו. 🔊 מופיע רק אחרי טעות ראשונה (עזרה). {a} {b} {c} = מספרים */
const WQ = {
  add: ['בַּבֹּקֶר אָפִינוּ {a} לַחְמָנִיּוֹת, וּבַצָּהֳרַיִם עוֹד {b}. כַּמָּה לַחְמָנִיּוֹת אָפִינוּ?', 'בַּמַּחְסָן יֵשׁ {a} קְרָשִׁים. הֵבֵאנוּ עוֹד {b}. כַּמָּה קְרָשִׁים יֵשׁ עַכְשָׁו?'],
  sub: ['הָיוּ {a} עוּגִיּוֹת. מָכַרְנוּ {b}. כַּמָּה עוּגִיּוֹת נִשְׁאֲרוּ?', 'בָּעִיר גָּרִים {a} אֲנָשִׁים. {b} נָסְעוּ לַטִּיּוּל. כַּמָּה נִשְׁאֲרוּ בָּעִיר?'],
  mul: ['בְּכָל תַּבְנִית יֵשׁ {a} לַחְמָנִיּוֹת. כַּמָּה לַחְמָנִיּוֹת יֵשׁ בְּ־{b} תַּבְנִיּוֹת?', 'לְכָל עֲגָלָה יֵשׁ {a} גַּלְגַּלִּים. כַּמָּה גַּלְגַּלִּים יֵשׁ לְ־{b} עֲגָלוֹת?'],
  div: ['{a} תַּפּוּחִים מְחַלְּקִים שָׁוֶה בְּשָׁוֶה לְ־{b} סַלִּים. כַּמָּה תַּפּוּחִים בְּכָל סַל?'],
  full: ['יֵשׁ {a} בֵּיצִים. בְּכָל קַרְטוֹן נִכְנָסוֹת {b}. כַּמָּה קַרְטוֹנִים מְלֵאִים יִהְיוּ?'],
  left: ['יֵשׁ {a} כִּכָּרוֹת. בְּכָל סַל שָׂמִים {b}. כַּמָּה כִּכָּרוֹת יִשָּׁאֲרוּ בַּחוּץ?'],
  cars: ['{a} יְלָדִים נוֹסְעִים לַטִּיּוּל. בְּכָל מְכוֹנִית יֵשׁ מָקוֹם לְ־{b}. כַּמָּה מְכוֹנִיּוֹת צָרִיךְ?'],
  two1: ['קָנִינוּ {b} שַׂקִּים, בְּכָל שַׂק {c} קִילוֹ קֶמַח, וְעוֹד {a} קִילוֹ. כַּמָּה קִילוֹ קֶמַח יֵשׁ?'],
  two2: ['הָיוּ {a} לַחְמָנִיּוֹת. מָכַרְנוּ {b} שַׂקִּיּוֹת, {c} בְּכָל שַׂקִּית. כַּמָּה לַחְמָנִיּוֹת נִשְׁאֲרוּ?'],
  half: ['כַּמָּה זֶה חֲצִי מִ־{a}?'], quarter: ['כַּמָּה זֶה רֶבַע מִ־{a}?'],
};
const wfill = (k, o) => pick(WQ[k]).replace(/\{(\w)\}/g, (_, x) => o[x]);
const W = (k, o, answer) => ({ text: wfill(k, o), answer, word: 1 });
/** חיבור תלת־ספרתי עם המרה (נשיאה) */
function add3(lo = 125, hi = 689) { for (let g = 0; g < 40; g++) { const a = rnd(lo, hi), b = rnd(105, 999 - a); if (b >= 100 && (a % 10 + b % 10 >= 10 || (a % 100) + (b % 100) >= 100)) return [a, b]; } return [358, 276]; }
/** חיסור תלת־ספרתי עם פריטה */
function sub3(lo = 302, hi = 985, zero = false) { for (let g = 0; g < 40; g++) { const a = zero ? rnd(2, 9) * 100 + pick([0, 0, rnd(1, 9) * 10]) : rnd(lo, hi), b = rnd(108, a - 40); if (b > 100 && a % 10 < b % 10) return [a, b]; } return [503, 168]; }
function mathQ(L, easy) {
  if (easy) { const a = rnd(2, 5); return pick([{ eq: `${a} + ${a}`, answer: a + a }, { eq: `2 × ${a}`, answer: 2 * a }, { eq: `10 + ${a}`, answer: 10 + a }]); }
  if (L <= 1) { if (Math.random() < .5) { const a = rnd(3, 12), b = rnd(2, 20 - a); return { eq: `${a} + ${b}`, answer: a + b }; } const a = rnd(8, 20), b = rnd(2, a - 1); return { eq: `${a} − ${b}`, answer: a - b }; }
  if (L === 2) {
    const k = rnd(1, 3);
    if (k === 1) { const t = pick([2, 5, 10]), b = rnd(1, 10); return Math.random() < .5 ? { eq: `${t} × ${b}`, answer: t * b } : { eq: `${b} × ${t}`, answer: t * b }; }
    if (k === 2) { const a = rnd(2, 7) * 10 + rnd(0, 9), b = rnd(1, 2) * 10 + rnd(1, 9); return { eq: `${a} + ${b}`, answer: a + b }; }
    const a = rnd(5, 9) * 10 + rnd(0, 9), b = rnd(1, 4) * 10 + rnd(1, 9); return { eq: `${a} − ${b}`, answer: a - b };
  }
  const r = Math.random();
  if (L === 3) {   // כיתה ג׳: לוח הכפל, חילוק, דו־ספרתי × חד־ספרתי, מאות עם המרה, בעיות מילוליות
    if (r < .22) { const a = rnd(3, 10), b = rnd(3, 10); return { eq: `${a} × ${b}`, answer: a * b }; }
    if (r < .36) { const b = rnd(3, 10), q = rnd(3, 10); return { eq: `${b * q} ÷ ${b}`, answer: q }; }
    if (r < .52) { const a = rnd(12, 39), b = rnd(2, 5); return { eq: `${a} × ${b}`, answer: a * b }; }
    if (r < .66) { const [a, b] = add3(); return { eq: `${a} + ${b}`, answer: a + b }; }
    if (r < .8) { const [a, b] = sub3(); return { eq: `${a} − ${b}`, answer: a - b }; }
    const k = pick(['add', 'sub', 'mul', 'div', 'full', 'left']);
    if (k === 'add') { const [a, b] = add3(120, 560); return W(k, { a, b }, a + b); }
    if (k === 'sub') { const [a, b] = sub3(310, 900); return W(k, { a, b }, a - b); }
    if (k === 'mul') { const a = rnd(4, 9), b = rnd(3, 9); return W(k, { a, b }, a * b); }
    if (k === 'div') { const b = rnd(3, 8), q = rnd(3, 9); return W(k, { a: b * q, b }, q); }
    const b = rnd(3, 6), a = b * rnd(3, 8) + rnd(1, b - 1);
    return k === 'full' ? W(k, { a, b }, Math.floor(a / b)) : W(k, { a, b }, a % b);
  }
  if (L === 4) {
    if (r < .18) { const a = rnd(13, 49), b = rnd(3, 9); return { eq: `${a} × ${b}`, answer: a * b }; }
    if (r < .3) { const b = rnd(4, 12), q = rnd(4, 12); return { eq: `${b * q} ÷ ${b}`, answer: q }; }
    if (r < .42) { const [a, b] = add3(230, 760); return { eq: `${a} + ${b}`, answer: a + b }; }
    if (r < .54) { const [a, b] = sub3(400, 990, Math.random() < .4); return { eq: `${a} − ${b}`, answer: a - b }; }
    if (r < .64) { const p = orderProblem(3); return { eq: p.eq, answer: p.answer }; }
    if (r < .72) { const b = rnd(3, 9), q = rnd(4, 12); return { eq: `${b} × □ = ${b * q}`, answer: q }; }
    const k = pick(['full', 'left', 'cars', 'mul', 'sub', 'two1']);
    if (k === 'mul') { const a = rnd(12, 25), b = rnd(3, 6); return W(k, { a, b }, a * b); }
    if (k === 'sub') { const [a, b] = sub3(400, 950, true); return W(k, { a, b }, a - b); }
    if (k === 'two1') { const b = rnd(3, 6), c = rnd(4, 9), a = rnd(5, 30); return W(k, { a, b, c }, b * c + a); }
    const b = rnd(3, 8), a = b * rnd(4, 9) + rnd(1, b - 1);
    return W(k, { a, b }, k === 'full' ? Math.floor(a / b) : k === 'left' ? a % b : Math.ceil(a / b));
  }
  if (L === 5) {
    if (r < .18) { const a = rnd(24, 99), b = rnd(3, 9); return { eq: `${a} × ${b}`, answer: a * b }; }
    if (r < .3) { const [a, b] = sub3(500, 999, true); return { eq: `${a} − ${b}`, answer: a - b }; }
    if (r < .42) { const p = orderProblem(4); return { eq: p.eq, answer: p.answer }; }
    if (r < .52) { const b = rnd(6, 12), q = rnd(6, 12); return { eq: `□ ÷ ${b} = ${q}`, answer: b * q }; }
    if (r < .6) { const p = makeProblem(5); if (p.eq) return { eq: p.eq, answer: p.answer }; }
    const k = pick(['two1', 'two2', 'cars', 'left', 'full', 'add']);
    if (k === 'two1') { const b = rnd(4, 9), c = rnd(6, 12), a = rnd(10, 60); return W(k, { a, b, c }, b * c + a); }
    if (k === 'two2') { const b = rnd(3, 8), c = rnd(4, 12), a = b * c + rnd(10, 90); return W(k, { a, b, c }, a - b * c); }
    if (k === 'add') { const [a, b] = add3(300, 800); return W(k, { a, b }, a + b); }
    const b = rnd(4, 9), a = b * rnd(5, 12) + rnd(1, b - 1);
    return W(k, { a, b }, k === 'full' ? Math.floor(a / b) : k === 'left' ? a % b : Math.ceil(a / b));
  }
  // 6: אתגר – תלת־ספרתי × חד־ספרתי, אלפים, שברים של כמות, בעיות בשני שלבים
  if (r < .2) { const a = rnd(105, 325), b = rnd(2, 6); return { eq: `${a} × ${b}`, answer: a * b }; }
  if (r < .34) { const a = rnd(11, 29) * 50 + rnd(0, 9) * 5, b = rnd(150, 875); return Math.random() < .5 ? { eq: `${a} + ${b}`, answer: a + b } : { eq: `${a + b} − ${b}`, answer: a }; }
  if (r < .46) { const p = orderProblem(5); return { eq: p.eq, answer: p.answer }; }
  if (r < .58) { const k = pick(['half', 'quarter']), a = (k === 'half' ? 2 : 4) * rnd(6, 25); return W(k, { a }, k === 'half' ? a / 2 : a / 4); }
  const k = pick(['two1', 'two2', 'cars', 'left']);
  if (k === 'two1') { const b = rnd(6, 12), c = rnd(7, 12), a = rnd(20, 90); return W(k, { a, b, c }, b * c + a); }
  if (k === 'two2') { const b = rnd(5, 9), c = rnd(6, 12), a = b * c + rnd(20, 120); return W(k, { a, b, c }, a - b * c); }
  const b = rnd(6, 12), a = b * rnd(6, 12) + rnd(1, b - 1);
  return W(k, { a, b }, k === 'cars' ? Math.ceil(a / b) : a % b);
}
export { mathQ };
function distract(ans, n, eq = '') {
  const s = new Set([ans]); const out = [];
  const m = /^(\d+) × (\d+)$/.exec(eq);
  const cands = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ...(ans >= 100 ? [ans + 100, ans - 100, ans + 9, ans - 11] : []), m ? +m[1] * (+m[2] + 1) : ans + 3, m ? +m[1] * (+m[2] - 1) : ans - 3, m ? (+m[1] + 1) * +m[2] : ans + 5,
    ans > 9 ? +String(ans).split('').reverse().join('') : ans + 4]);
  for (const c of cands) { if (out.length >= n) break; if (c >= 0 && !s.has(c)) { s.add(c); out.push(c); } }
  while (out.length < n) { const c = ans + rnd(-9, 9); if (c >= 0 && !s.has(c)) { s.add(c); out.push(c); } }
  return out;
}

/* ======================================================================
   המסגרת: כותרת, טיימר, התקדמות, קומבו, תוצאה
   ====================================================================== */
export const GAME_INFO = {
  bake: { name: 'מֵרוֹץ הַתַּנּוּר', icon: '🍞', time: 75, extra: 60,
    how: ['גַּע בַּכִּכָּר עִם הַתְּשׁוּבָה הַנְּכוֹנָה, וְהִיא תִּכָּנֵס לַתַּנּוּר!', 'שִׂים בַּתַּנּוּר כִּכָּרוֹת – בְּדִיּוּק כַּמָּה שֶׁמְּבַקְּשִׁים!'] },
  saw: { name: 'הַמַּסּוֹר', icon: '🪵', time: 85, extra: 15,
    how: ['עֲצֹר אֶת הַמַּסּוֹר בְּדִיּוּק בַּמָּקוֹם הַנָּכוֹן עַל יְשַׁר הַמִּסְפָּרִים!', 'בְּחַר אֶת הָעֵצִים הַנְּכוֹנִים, וְהַמַּסּוֹר יַחְתֹּךְ אוֹתָם לִקְרָשִׁים!'] },
  shelf: { name: 'הַמַּדָּפִים', icon: '📚', time: 85,
    how: ['תְּפֹס אֶת הַסֵּפֶר שֶׁהַמִּלָּה עָלָיו מַתְאִימָה!', 'תְּפֹס אֶת הַסֵּפֶר עִם הָאוֹת הָרִאשׁוֹנָה שֶׁל הַתְּמוּנָה!'],
    howRead: 'קְרָא אֶת הַסִּפּוּר הַקָּצָר, וּבְחַר אֶת הַתְּשׁוּבָה הַנְּכוֹנָה. אֵין שָׁעוֹן – אֶפְשָׁר לִקְרֹא לְאַט.' },
  garden: { name: 'הַגִּנָּה', icon: '🥕', time: 95, extra: 30,
    how: ['שְׁתֹל בְּשׁוּרוֹת: גַּע בַּגֻּמָּה הָאַחֲרוֹנָה, וְהַשְּׁתִילִים יִמָּלְאוּ!', 'שְׁתֹל זְרָעִים בַּגִּנָּה, וּמָחָר הֵם יִגְדְּלוּ!'] },
  post: { name: 'הַדַּוָּר', icon: '✉️', time: 85,
    how: ['תְּפֹס אֶת הַמִּכְתָּב עִם הָאוֹת הַחֲסֵרָה!', 'תְּפֹס אֶת הַמִּכְתָּב עִם אוֹתָהּ אוֹת כְּמוֹ בַּשֶּׁלֶט!'] },
  water: { name: 'הַשְׁקָיָה מְהִירָה', icon: '💧', time: 60, extra: 30,
    how: ['פְּתֹר שְׁלוֹשָׁה תַּרְגִּילִים, וְהַשָּׂדֶה יִגְדַּל מַהֵר יוֹתֵר!', 'גַּע בַּמִּסְפָּר הַנָּכוֹן, וְהַשָּׂדֶה יִגְדַּל מַהֵר יוֹתֵר!'] },
};
/** המשחקונים שיש להם רמת מיומנות משלהם (ההשקיה משתמשת ברמת החשבון) */
export const SKILL_GAMES = ['bake', 'saw', 'shelf', 'garden', 'post'];
export const MAX_LVL = 6;

/**
 * מריץ משחקון.
 * opt: { root, key, kids, lvl, n, easy, T, say, sayI, sfx, reward(res) → {html}, onClose(res), onQuit(), grade, seen }
 * seen – מערך מזהי טקסטים שכבר נקראו בספרייה (נשמר במצב העיר)
 */
/** ספרייה, לא גן: הבנת הנקרא אמיתית (חוץ מכיתה א׳ בהתחלה – שם עוד מילה ותמונה) */
export const isReadMode = o => !o.kids && o.key === 'shelf' && !((o.grade ?? 3) <= 1 && (o.lvl || 1) <= 2);
export function runGame(opt) {
  const info = GAME_INFO[opt.key], kids = !!opt.kids, T = opt.T;
  const N = opt.n || 6;
  const readMode = isReadMode(opt), calm = readMode;   // קריאה – בלי שעון ובלי לחץ
  const el = document.createElement('div');
  el.className = 'cy-game cy-g-' + opt.key + (kids ? ' cy-gan' : '');
  el.innerHTML = `<div class="cy-gtop">
      <button class="cy-btn cy-x" data-g="quit" aria-label="${T('יְצִיאָה')}">✕</button>
      <div class="cy-gtitle">${info.icon} ${T(info.name)}</div>
      <div class="cy-gprog">${Array.from({ length: N }, () => `<i>${info.icon}</i>`).join('')}</div>
    </div>
    <div class="cy-timer${kids || calm ? ' cy-hide' : ''}"><i></i></div>
    <div class="cy-gbody"></div>
    <div class="cy-combo"></div>`;
  opt.root.appendChild(el);
  const body = el.querySelector('.cy-gbody'), bar = el.querySelector('.cy-timer i'), comboEl = el.querySelector('.cy-combo');
  const timers = new Set(); let rafs = new Set(); let ended = false, started = false, t0 = 0, answered = 0;
  const st = { idx: 0, correct: 0, combo: 0, maxCombo: 0, golden: 0, miss: 0 };
  const time = opt.easy ? 45 : info.time + (!kids && (opt.lvl || 1) >= 3 ? (info.extra || 0) : 0);
  const G = {
    body, kids, lvl: opt.lvl || 1, easy: !!opt.easy, T, sfx: opt.sfx, say: opt.say, sayI: opt.sayI, key: opt.key, readMode, seen: opt.seen || [], grade: opt.grade ?? 3,
    get idx() { return st.idx; }, get misses() { return st.miss; },
    after(ms, fn) { const id = setTimeout(() => { timers.delete(id); if (!ended) fn(); }, ms); timers.add(id); return id; },
    raf(fn) { const id = requestAnimationFrame(t => { rafs.delete(id); if (!ended) fn(t); }); rafs.add(id); return id; },
    alive: () => !ended,
    /** טעות בפריט הנוכחי. מחזיר true אם זו הטעות השנייה (צריך לגלות את התשובה) */
    miss() {
      st.miss++; answered++; st.combo = 0; comboEl.classList.remove('on'); opt.sfx('bad'); el.classList.remove('cy-shake'); void el.offsetWidth; el.classList.add('cy-shake');
      // לא בגן: 🔊 של עזרה מופיע רק אחרי טעות (הילד קורא קודם לבד)
      if (!kids) body.querySelectorAll('.cy-ear[data-help][hidden]').forEach(e => { e.hidden = false; });
      return st.miss >= 2;
    },
    /** סיום פריט: first = נכון בניסיון הראשון */
    done(first, gold) {
      if (ended) return; answered++;
      const slot = el.querySelectorAll('.cy-gprog i')[st.idx];
      if (slot) slot.className = first ? (gold ? 'gold' : 'ok') : 'meh';
      if (first) {
        st.correct++; st.combo++; st.maxCombo = Math.max(st.maxCombo, st.combo); if (gold) st.golden++;
        opt.sfx(st.combo >= 3 ? 'star' : 'ok');
        if (st.combo >= 2) { comboEl.textContent = `${T('קוֹמְבּוֹ')} ×${st.combo}!`; comboEl.classList.remove('on'); void comboEl.offsetWidth; comboEl.classList.add('on'); }
      }
      st.idx++; st.miss = 0;
      if (st.idx >= N) G.after(650, () => end()); else G.after(first ? 650 : 900, () => next());
    },
  };
  const game = GAMES[opt.key];
  function next() { body.innerHTML = ''; game.item(G); }
  function tick() {
    if (ended || !started) return;
    const left = Math.max(0, 1 - (performance.now() - t0) / 1000 / time);
    bar.style.width = (left * 100).toFixed(1) + '%';
    bar.classList.toggle('low', left < .25);
    if (left <= 0 && !kids && !calm) { end(); return; }
    G.after(250, tick);
  }
  function clear() { ended = true; timers.forEach(clearTimeout); timers.clear(); rafs.forEach(cancelAnimationFrame); rafs = new Set(); }
  function end(force) {
    if (ended) return;
    if (force != null) { st.correct = Math.max(0, Math.min(N, force)); st.idx = N; st.maxCombo = Math.max(st.maxCombo, st.correct); }
    clear();
    const res = { key: opt.key, correct: st.correct, total: N, combo: st.maxCombo, golden: st.golden, perfect: st.correct >= N, secs: Math.round((performance.now() - t0) / 1000) };
    const rw = opt.reward(res);
    const stars = res.perfect ? 3 : res.correct >= Math.ceil(N * 2 / 3) ? 2 : 1;
    el.querySelector('.cy-timer').classList.add('cy-hide');
    body.innerHTML = `<div class="cy-result">
        <div class="cy-stars">${[1, 2, 3].map(k => `<span class="${k <= stars ? 'on' : ''}" style="animation-delay:${k * .18}s">⭐</span>`).join('')}</div>
        <h2>${T(rw.title)}</h2>
        <div class="cy-rw">${rw.chips.map(c => `<span class="cy-chip" dir="ltr">${c}</span>`).join('')}</div>
        ${rw.line ? `<p class="cy-rline">${T(rw.line)}</p>` : ''}
        <button class="cy-btn cy-go cy-big" data-g="close">${T(rw.btn || 'לָעִיר')} ←</button>
      </div>`;
    opt.sfx(stars === 3 ? 'win' : 'chest');
    if (rw.say) opt.say(rw.say);
    el.querySelector('[data-g=close]').addEventListener('click', () => { opt.sfx('tap'); el.remove(); opt.onClose(res); });
  }
  function intro() {
    const how = readMode ? info.howRead : info.how[kids ? 1 : 0];
    body.innerHTML = `<div class="cy-intro"><div class="cy-intro-ic">${info.icon}</div><h2>${T(info.name)}</h2><p>${T(how)}${kids ? '' : ` <button class="cy-btn cy-ear cy-ear-in" data-g="ear" aria-label="${T('הַקְרָאָה')}">🔊</button>`}</p>
      <button class="cy-btn cy-go cy-big cy-blink" data-g="start">▶ ${T('מַתְחִילִים!')}</button></div>`;
    opt.sayI(how);   // בגן – מוקרא. בכיתה ג׳ – כתוב, ו־🔊 למי שרוצה
    const ear = body.querySelector('[data-g=ear]'); if (ear) ear.addEventListener('click', () => opt.say(how));
    body.querySelector('[data-g=start]').addEventListener('click', () => { opt.sfx('whoosh'); started = true; t0 = performance.now(); tick(); next(); });
  }
  el.querySelector('[data-g=quit]').addEventListener('click', () => {
    opt.sfx('tap');
    if (ended) { el.remove(); return; }
    if (!started || answered === 0) { clear(); el.remove(); opt.onQuit(); return; }
    end();
  });
  intro();
  return {
    el, end, get started() { return started; },
    finish(score) { if (!started) { started = true; t0 = performance.now(); } end(score); },
    destroy() { clear(); el.remove(); },
  };
}

/* ---------- כלים לבחירה מתוך כפתורים ---------- */
function choiceRow(G, opts, onPick, cls = '') {
  const row = document.createElement('div'); row.className = 'cy-choices ' + cls;
  opts.forEach((o, i) => {
    const b = document.createElement('button'); b.className = 'cy-btn cy-choice'; b.innerHTML = o.html; b.dataset.i = i; if (o.v != null) b.dataset.v = o.v;
    if (onPick) b.addEventListener('click', () => { if (row.dataset.lock) return; onPick(o, b, row); });
    row.appendChild(b);
  });
  return row;
}
/** בחירה רגילה עם ניסיון שני וגילוי. ok(o) → נכון? */
function pickFlow(G, row, ok, onRight, onReveal) {
  return (o, b) => {
    if (ok(o)) { row.dataset.lock = 1; b.classList.add('right'); onRight(b, !G.misses); return; }
    b.classList.add('wrong'); b.disabled = true;
    if (G.miss()) { row.dataset.lock = 1; const r = [...row.children].find((x, i) => ok({ ...row._opts[i], _i: i })); if (r) r.classList.add('right', 'reveal'); onReveal(r); }
  };
}
function flyTo(G, fromEl, toEl, html, cb) {
  const a = fromEl.getBoundingClientRect(), z = toEl.getBoundingClientRect(), host = G.body.getBoundingClientRect();
  const f = document.createElement('div'); f.className = 'cy-gfly'; f.innerHTML = html;
  f.style.left = (a.left - host.left + a.width / 2) + 'px'; f.style.top = (a.top - host.top + a.height / 2) + 'px';
  G.body.appendChild(f);
  const dx = z.left + z.width / 2 - (a.left + a.width / 2), dy = z.top + z.height / 2 - (a.top + a.height / 2);
  const an = f.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${dx * .5}px), calc(-50% + ${dy * .5 - 50}px)) scale(1.15)`, offset: .5 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5)`, opacity: .6 }], { duration: 560, easing: 'cubic-bezier(.4,0,.3,1)' });
  an.onfinish = () => { f.remove(); cb && cb(); };
}

/* ======================================================================
   1. 🍞 מֵרוֹץ הַתַּנּוּר
   ====================================================================== */
function ovenHTML(inner = '') { return `<div class="cy-oven"><div class="cy-oven-top"></div><div class="cy-oven-door"><div class="cy-oven-in">${inner}</div><span class="cy-fire"></span></div></div>`; }
function belt(G, loaves, speed, onTap) {
  const b = document.createElement('div'); b.className = 'cy-belt';
  const tr = document.createElement('div'); tr.className = 'cy-belt-track'; tr.style.animationDuration = speed + 's';
  const L = loaves.length < 6 ? [...loaves, ...loaves] : loaves, all = [...L, ...L];
  all.forEach((l, i) => {
    const btn = document.createElement('button'); btn.className = 'cy-loaf'; btn.innerHTML = `<span>${l.label ?? ''}</span>`; btn.dataset.v = l.v ?? '';
    btn.addEventListener('click', () => onTap(l, btn, i));
    tr.appendChild(btn);
  });
  b.appendChild(tr); return b;
}
const bake = {
  item(G) {
    if (G.kids) return G.lvl >= 3 && G.idx % 3 === 2 ? bake.addPic(G) : G.lvl >= 2 && G.idx % 3 === 1 ? bake.howMany(G) : bake.putN(G);
    const q = mathQ(G.lvl, G.easy);
    const opts = shuffle([q.answer, ...distract(q.answer, 3, q.eq || '')]);
    const qh = q.text ? `<div class="cy-q cy-wq"><span>${esc(G.T(q.text))}</span><button class="cy-btn cy-ear" data-help hidden aria-label="${G.T('הַקְרָאָה')}">🔊</button></div>`
      : `<div class="cy-q cy-eq" dir="ltr">${esc(q.eq)}${q.eq.includes('=') ? '' : ' = ?'}</div>`;
    G.body.innerHTML = `<div class="cy-bk">${qh}<div class="cy-bk-scene">${ovenHTML()}</div></div>`;
    tHint(G, { m: 'pick', v: q.answer, lvl: G.lvl, q: q.text || q.eq, word: !!q.text });
    // בעיה מילולית: קוראים לבד. 🔊 נפתח רק אחרי טעות ראשונה
    if (q.text) G.body.querySelector('.cy-ear').addEventListener('click', () => G.say(q.text));
    const solved = () => q.text ? `<span>${esc(G.T(q.text))}</span> <b dir="ltr">${q.answer}</b>` : `${esc(q.eq.replace('□', q.answer))}${q.eq.includes('=') ? '' : ' = ' + q.answer}`;
    const scene = G.body.querySelector('.cy-bk-scene'), oven = scene.querySelector('.cy-oven');
    let lock = false;
    const speed = G.easy ? 14 : q.text || q.answer >= 100 ? 18 : Math.max(10, 14 - G.lvl);
    const bl = belt(G, opts.map(v => ({ v, label: v })), speed, (l, btn) => {
      if (lock || btn.classList.contains('burnt')) return;
      if (l.v === q.answer) {
        lock = true; G.sfx('pop'); btn.classList.add('picked');
        flyTo(G, btn, oven, `<span class="cy-loaf-ic">🍞</span>`, () => { oven.classList.add('glow'); });
        G.body.querySelector('.cy-q').innerHTML = `${solved()} ✓`;
        G.body.querySelector('.cy-q').classList.add('ok');
        G.done(!G.misses);
      } else {
        bl.querySelectorAll(`.cy-loaf[data-v="${l.v}"]`).forEach(x => x.classList.add('burnt'));
        if (G.miss()) {
          lock = true; bl.querySelectorAll(`.cy-loaf[data-v="${q.answer}"]`).forEach(x => x.classList.add('reveal'));
          G.body.querySelector('.cy-q').innerHTML = solved();
          G.after(900, () => G.done(false));
        }
      }
    });
    scene.appendChild(bl);
  },
  putN(G) {
    const max = G.easy ? 2 : [3, 3, 5, 6, 8, 10, 10][G.lvl] || 5, n = rnd(G.lvl >= 3 ? 3 : 1, max);
    let c = 0, lock = false;
    G.body.innerHTML = `<div class="cy-bk cy-kid"><div class="cy-q cy-kq"><b>${n}</b>${dots(n)}<button class="cy-btn cy-ear" aria-label="${G.T('שׁוּב')}">🔊</button></div>
      <div class="cy-bk-scene">${ovenHTML('<div class="cy-oven-loaves"></div>')}</div>
      <button class="cy-btn cy-go cy-big cy-ready">🔔 ${G.T('מוּכָן!')}</button></div>`;
    tHint(G, { m: 'putn', v: n, lvl: G.lvl });
    const ask = () => G.sayI(`שִׂים בַּתַּנּוּר ${cnt(n, 1, 'כִּכָּר', 'כִּכָּרוֹת')}.`);
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const scene = G.body.querySelector('.cy-bk-scene'), oven = scene.querySelector('.cy-oven'), inOven = scene.querySelector('.cy-oven-loaves'), ready = G.body.querySelector('.cy-ready');
    const show = () => { inOven.innerHTML = '🍞'.repeat(c); };
    const bl = belt(G, Array.from({ length: 5 }, () => ({ label: '' })), 16, (l, btn) => {
      if (lock || c >= 10) return;
      c++; G.sfx('pop'); flyTo(G, btn, oven, '🍞', show); G.say(NUM[c] || String(c));
      ready.classList.add('cy-blink');
    });
    scene.appendChild(bl);
    ready.addEventListener('click', () => {
      if (lock) return;
      if (c === n) { lock = true; oven.classList.add('glow'); G.say('בְּדִיּוּק! ' + cnt(n, 1, 'כִּכָּר', 'כִּכָּרוֹת') + '.'); G.done(!G.misses); return; }
      const last = G.miss();
      if (last) { lock = true; c = n; show(); G.sayI(`צָרִיךְ ${cnt(n, 1, 'כִּכָּר', 'כִּכָּרוֹת')}. הִנֵּה!`); G.after(1500, () => G.done(false)); return; }
      if (c > n) { G.sayI(`יֵשׁ יוֹתֵר מִדַּי! צָרִיךְ ${cnt(n, 1, 'כִּכָּר', 'כִּכָּרוֹת')}. נַסֵּה שׁוּב.`); c = 0; show(); }
      else G.sayI(`עוֹד לֹא! צָרִיךְ ${cnt(n, 1, 'כִּכָּר', 'כִּכָּרוֹת')}.`);
    });
  },
  howMany(G) {
    const k = rnd(G.lvl >= 3 ? 3 : 1, [3, 4, 5, 6, 8, 10, 10][G.lvl] || 5);
    const opts = shuffle([k, ...shuffle([k - 1, k + 1, k + 2, k - 2].filter(x => x >= 1 && x <= 10)).slice(0, 2)]);
    G.body.innerHTML = `<div class="cy-bk cy-kid"><div class="cy-q cy-kq">❓<button class="cy-btn cy-ear">🔊</button></div><div class="cy-bk-scene cy-center">${ovenHTML(`<div class="cy-oven-loaves big">${'🍞'.repeat(k)}</div>`)}</div></div>`;
    tHint(G, { m: 'choice', v: k, lvl: G.lvl });
    const ask = () => G.sayI('כַּמָּה כִּכָּרוֹת יֵשׁ בַּתַּנּוּר?');
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const row = choiceRow(G, opts.map(v => ({ v, html: `<b>${v}</b>${dots(v)}` })), null, 'cy-nums');
    row._opts = opts.map(v => ({ v }));
    const flow = pickFlow(G, row, o => o.v === k, () => { G.say(`נָכוֹן! ${cnt(k, 1, 'כִּכָּר', 'כִּכָּרוֹת')}.`); G.body.querySelector('.cy-oven').classList.add('glow'); G.done(!G.misses); },
      () => { G.sayI(`יֵשׁ ${cnt(k, 1, 'כִּכָּר', 'כִּכָּרוֹת')}.`); G.after(1300, () => G.done(false)); });
    [...row.children].forEach((b, i) => b.addEventListener('click', () => { if (!row.dataset.lock && !b.disabled) flow(row._opts[i], b); }));
    G.body.querySelector('.cy-bk').appendChild(row);
  },
  /** גן, רמה 3+: חיבור וחיסור עד 10 בתמונות */
  addPic(G) {
    const sub = G.lvl >= 4 && Math.random() < .5;
    let a, b, ans;
    if (sub) { a = rnd(4, 10); b = rnd(1, Math.min(4, a - 1)); ans = a - b; } else { a = rnd(1, G.lvl >= 4 ? 6 : 4); b = rnd(1, Math.min(4, (G.lvl >= 4 ? 10 : 7) - a)); ans = a + b; }
    const opts = shuffle([ans, ...shuffle([ans - 1, ans + 1, ans + 2, ans - 2].filter(x => x >= 0 && x <= 10)).slice(0, 2)]);
    const pics = sub ? `<span class="cy-addp">${'<i>🍞</i>'.repeat(a - b)}${'<i class="gone">🍞</i>'.repeat(b)}</span><span class="cy-bird2">🐦</span>`
      : `<span class="cy-addp">${'<i>🍞</i>'.repeat(a)}</span><b>+</b><span class="cy-addp">${'<i>🥐</i>'.repeat(b)}</span>`;
    G.body.innerHTML = `<div class="cy-bk cy-kid"><div class="cy-q cy-kq">❓<button class="cy-btn cy-ear">🔊</button></div><div class="cy-addrow">${pics}</div></div>`;
    tHint(G, { m: 'choice', v: ans, lvl: G.lvl });
    const ask = () => G.sayI(sub ? `הָיוּ ${cnt(a, 1, 'כִּכָּר', 'כִּכָּרוֹת')}. הַצִּפּוֹר אָכְלָה ${cnt(b, 1, 'כִּכָּר', 'כִּכָּרוֹת')}. כַּמָּה נִשְׁאֲרוּ?` : `יֵשׁ ${cnt(a, 1, 'כִּכָּר', 'כִּכָּרוֹת')}, וְעוֹד ${cnt(b, 0, 'קְרוֹאָסוֹן', 'קְרוֹאָסוֹנִים')}. כַּמָּה מַאֲפִים יֵשׁ בְּיַחַד?`);
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const row = choiceRow(G, opts.map(v => ({ v, html: `<b>${v}</b>${dots(v)}` })), null, 'cy-nums');
    row._opts = opts.map(v => ({ v }));
    const flow = pickFlow(G, row, o => o.v === ans, () => { G.say(`נָכוֹן! ${sub ? `${a} פָּחוֹת ${b}` : `${a} וְעוֹד ${b}`} זֶה ${ans}.`); G.done(!G.misses); },
      () => { G.sayI(`${sub ? `${a} פָּחוֹת ${b}` : `${a} וְעוֹד ${b}`} זֶה ${ans}.`); G.after(1500, () => G.done(false)); });
    [...row.children].forEach((bb, i) => bb.addEventListener('click', () => { if (!row.dataset.lock && !bb.disabled) flow(row._opts[i], bb); }));
    G.body.querySelector('.cy-bk').appendChild(row);
  },
};

/* ======================================================================
   2. 🪚 הַמַּסּוֹר – ישר המספרים (גן: יותר / פחות, ארוך / קצר)
   ====================================================================== */
const FR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
function sawItem(L, easy) {
  if (easy) return { min: 0, max: 10, t: pick([5, 10, 2]), step: 1, lab: 1, tol: .06, sweep: 4.8 };
  if (L <= 1) return { min: 0, max: 10, t: rnd(1, 9), step: 1, lab: 1, tol: .045, sweep: 4.6 };
  if (L === 2) return { min: 0, max: 20, t: rnd(1, 19), step: 1, lab: 5, tol: .03, sweep: 4.4 };
  const k = rnd(1, 3);
  const K = { min: 0, max: 1000, step: 100, lab: 500 };
  if (L === 3) {   // כיתה ג׳: ישר המספרים עד 1000
    if (k === 1) return { ...K, tol: .035, sweep: 4.4, t: rnd(1, 19) * 50 };
    if (k === 2) { const a = rnd(1, 6) * 100, b = rnd(1, 3) * 100; return { ...K, tol: .035, sweep: 4.4, t: a + b, q: 'sum', a: [a, b] }; }
    return { min: 0, max: 100, step: 10, lab: 50, tol: .035, sweep: 4.2, t: rnd(11, 89) };
  }
  if (L === 4) {
    if (k === 1) return { ...K, tol: .03, sweep: 4.2, t: rnd(10, 99) * 10 };
    if (k === 2) { const a = rnd(1, 7) * 100, b = rnd(1, 9) * 10; return { ...K, tol: .03, sweep: 4.2, t: a + b, q: 'sum', a: [a, b] }; }
    const a = rnd(1, 9) * 100 + rnd(1, 9) * 10, b = Math.floor(a / 100) * 100 + (a % 10) * 10 + Math.floor(a % 100 / 10);
    return { ...K, tol: .03, sweep: 4, t: a !== b ? Math.max(a, b) : a, q: a !== b ? 'big' : '', a: [a, b] };
  }
  if (L === 5) {
    if (k === 1) { const h = rnd(1, 8) * 100; return { min: h, max: h + 100, step: 10, lab: 50, tol: .035, sweep: 4, t: h + rnd(3, 97) }; }
    if (k === 2) { const a = rnd(5, 9) * 100, b = rnd(1, 4) * 50; return { ...K, tol: .03, sweep: 3.9, t: a - b, q: 'dif', a: [a, b] }; }
    return { min: 0, max: 1, step: .25, lab: 1, tol: .04, sweep: 3.8, t: pick([.25, .5, .75]), frac: 1 };
  }
  if (k === 1) return { ...K, tol: .025, sweep: 3.6, t: rnd(2, 198) * 5 };
  if (k === 2) { const h = rnd(1, 8) * 100; return { min: h, max: h + 100, step: 10, lab: 50, tol: .03, sweep: 3.6, t: h + rnd(3, 97) }; }
  { const a = rnd(3, 9) * 100 + rnd(1, 9) * 10, b = rnd(1, 2) * 100 + rnd(1, 9) * 10; return { ...K, tol: .03, sweep: 3.6, t: a - b, q: 'dif', a: [a, b] }; }
}
const fmt = (v, it) => it.frac ? (FR[v] || String(v)) : String(v);
const saw = {
  item(G) {
    if (G.kids) return G.lvl >= 3 && G.idx % 3 === 2 ? saw.numCmp(G) : G.lvl >= 4 && G.idx % 3 === 1 ? saw.longer(G) : saw.piles(G);
    const it = sawItem(G.lvl, G.easy), pt = (it.t - it.min) / (it.max - it.min);
    const q = it.q === 'big' ? `${G.T('חֲתֹךְ בַּמִּסְפָּר הַגָּדוֹל:')} <b dir="ltr">${it.a[0]}</b> ${G.T('אוֹ')} <b dir="ltr">${it.a[1]}</b>`
      : it.q === 'sum' ? `${G.T('חֲתֹךְ בְּ־')}<b dir="ltr">${it.a[0]} + ${it.a[1]}</b>` : it.q === 'dif' ? `${G.T('חֲתֹךְ בְּ־')}<b dir="ltr">${it.a[0]} − ${it.a[1]}</b>` : `${G.T('חֲתֹךְ בְּ־')}<b dir="ltr">${fmt(it.t, it)}</b>`;
    let ticks = '';
    const nT = Math.round((it.max - it.min) / it.step);
    for (let k = 0; k <= nT; k++) {
      const v = +(it.min + k * it.step).toFixed(2), x = k / nT * 100;
      const lab = it.frac ? (v === 0 || v === 1) : k === 0 || k === nT || (Math.abs(v / it.lab - Math.round(v / it.lab)) < 1e-9);
      ticks += `<span class="cy-tick${lab ? ' lab' : ''}" style="left:${x}%">${lab ? `<em>${fmt(v, it)}</em>` : ''}</span>`;
    }
    G.body.innerHTML = `<div class="cy-sw"><div class="cy-q">${q}</div>
      <div class="cy-sw-line" dir="ltr"><div class="cy-sawbox"><div class="cy-saw"><svg viewBox="0 0 60 70" aria-hidden="true"><rect x="22" y="0" width="16" height="22" rx="5" fill="#ff6157" stroke="#2b1838" stroke-width="3"/><path d="M14 22 h32 v26 l-4 6 -4 -6 -4 6 -4 -6 -4 6 -4 -6 -4 6 -4 -6z" fill="#dfe7ef" stroke="#2b1838" stroke-width="3" stroke-linejoin="round"/><line x1="30" y1="58" x2="30" y2="70" stroke="#ff6157" stroke-width="3" stroke-dasharray="3 3"/></svg></div></div>
        <div class="cy-log"><i class="cy-log-end"></i><i class="cy-log-end r"></i><div class="cy-mark"></div><div class="cy-target"></div></div>
        <div class="cy-ticks">${ticks}</div></div>
      <button class="cy-btn cy-go cy-big cy-stop">🪚 ${G.T('עֲצֹר!')}</button></div>`;
    const sawEl = G.body.querySelector('.cy-sawbox'), line = G.body.querySelector('.cy-sw-line'), mark = G.body.querySelector('.cy-mark'), tgt = G.body.querySelector('.cy-target'), stopB = G.body.querySelector('.cy-stop');
    tHint(G, { m: 'saw', v: pt, tol: it.tol, lvl: G.lvl, max: it.max });
    let p = 0, dir = 1, last = 0, running = true, lock = false;
    const step = t => {
      if (!running) return;
      if (last) { p += dir * (t - last) / 1000 / it.sweep; if (p >= 1) { p = 1; dir = -1; } if (p <= 0) { p = 0; dir = 1; } }
      last = t; sawEl.style.left = (p * 100) + '%'; G.raf(step);
    };
    G.raf(step);
    const stop = () => {
      if (!running || lock) return;
      running = false; last = 0;
      const err = Math.abs(p - pt), v = it.min + p * (it.max - it.min);
      const shown = it.frac ? (Math.round(v * 100) / 100) : it.max - it.min >= 1000 ? Math.round(v / 10) * 10 : Math.round(v);
      mark.style.left = (p * 100) + '%'; mark.innerHTML = it.frac ? '' : `<em>${shown}</em>`; mark.className = 'cy-mark on';
      if (err <= it.tol) {
        lock = true; const gold = err <= it.tol / 2.5; G.sfx(gold ? 'magic' : 'ok');
        mark.classList.add('good'); line.classList.add('cut'); if (gold) mark.classList.add('gold');
        G.body.querySelector('.cy-q').innerHTML += ' ✓';
        G.after(500, () => G.done(!G.misses, gold));
      } else {
        mark.classList.add('bad'); tgt.style.left = (pt * 100) + '%'; tgt.innerHTML = `<em>${fmt(it.t, it)}</em>`; tgt.classList.add('on');
        if (G.miss()) { lock = true; G.after(1400, () => G.done(false)); return; }
        G.after(1300, () => { tgt.classList.remove('on'); mark.className = 'cy-mark'; running = true; G.raf(step); });
      }
    };
    stopB.addEventListener('click', stop);
    line.addEventListener('click', stop);
  },
  piles(G) {
    const max = G.easy ? 5 : [6, 6, 8, 8, 9, 10, 10][G.lvl] || 8, gap = G.easy ? 3 : [3, 3, 2, 1, 1, 1, 1][G.lvl] || 1;
    let a = rnd(1, max - gap), b = rnd(a + gap, max); if (Math.random() < .5) [a, b] = [b, a];
    const more = G.lvl <= 1 || G.easy || Math.random() < .5, ans = more ? Math.max(a, b) : Math.min(a, b);
    const pile = n => { let s = '', k = 0, row = 0; const per = [4, 3, 2, 1]; while (k < n) { const m = Math.min(per[row] || 1, n - k); s += `<div class="cy-pile-row">${'<i></i>'.repeat(m)}</div>`; k += m; row++; } return `<div class="cy-pile">${s}</div>`; };
    G.body.innerHTML = `<div class="cy-sw cy-kid"><div class="cy-q cy-kq">${more ? '🐘' : '🐭'} <span>${G.T(more ? 'יוֹתֵר' : 'פָּחוֹת')}</span><button class="cy-btn cy-ear">🔊</button></div></div>`;
    tHint(G, { m: 'choice', v: ans, lvl: G.lvl });
    const ask = () => G.sayI(more ? 'אֵיפֹה יֵשׁ יוֹתֵר בּוּלֵי עֵץ?' : 'אֵיפֹה יֵשׁ פָּחוֹת בּוּלֵי עֵץ?');
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const vals = [a, b];
    const row = choiceRow(G, vals.map(v => ({ v, html: pile(v) })), null, 'cy-piles');
    row._opts = vals.map(v => ({ v }));
    const flow = pickFlow(G, row, o => o.v === ans, b => { b.classList.add('sawing'); G.sfx('whoosh'); G.say(`נָכוֹן! כָּאן יֵשׁ ${more ? 'יוֹתֵר' : 'פָּחוֹת'}.`); G.done(!G.misses); },
      () => { G.sayI(more ? 'כָּאן יֵשׁ יוֹתֵר.' : 'כָּאן יֵשׁ פָּחוֹת.'); G.after(1300, () => G.done(false)); });
    [...row.children].forEach((b, i) => b.addEventListener('click', () => { if (!row.dataset.lock && !b.disabled) flow(row._opts[i], b); }));
    G.body.querySelector('.cy-sw').appendChild(row);
  },
  longer(G) {
    let a = rnd(2, 6), b = rnd(2, 6); while (Math.abs(a - b) < 2) b = rnd(2, 6);
    const long = Math.random() < .5, ans = long ? Math.max(a, b) : Math.min(a, b);
    G.body.innerHTML = `<div class="cy-sw cy-kid"><div class="cy-q cy-kq">${long ? '🦒' : '🐜'} <span>${G.T(long ? 'אָרֹךְ' : 'קָצָר')}</span><button class="cy-btn cy-ear">🔊</button></div></div>`;
    tHint(G, { m: 'choice', v: ans, lvl: G.lvl });
    const ask = () => G.sayI(long ? 'אֵיזֶה בּוּל עֵץ אָרֹךְ יוֹתֵר?' : 'אֵיזֶה בּוּל עֵץ קָצָר יוֹתֵר?');
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const vals = [a, b];
    const row = choiceRow(G, vals.map(v => ({ v, html: `<span class="cy-klog" style="width:${v * 15}%"></span>` })), null, 'cy-logs');
    row._opts = vals.map(v => ({ v }));
    const flow = pickFlow(G, row, o => o.v === ans, b => { b.classList.add('sawing'); G.sfx('whoosh'); G.say('נָכוֹן!'); G.done(!G.misses); }, () => G.after(1300, () => G.done(false)));
    [...row.children].forEach((b, i) => b.addEventListener('click', () => { if (!row.dataset.lock && !b.disabled) flow(row._opts[i], b); }));
    G.body.querySelector('.cy-sw').appendChild(row);
  },
  /** גן, רמה 3+: איזה מספר גדול יותר (עד 20) */
  numCmp(G) {
    const top = G.lvl >= 5 ? 20 : G.lvl >= 4 ? 15 : 10;
    let a = rnd(1, top), b = rnd(1, top); while (a === b) b = rnd(1, top);
    const big = Math.random() < .6, ans = big ? Math.max(a, b) : Math.min(a, b);
    G.body.innerHTML = `<div class="cy-sw cy-kid"><div class="cy-q cy-kq">${big ? '🐘' : '🐭'} <span>${G.T(big ? 'גָּדוֹל' : 'קָטָן')}</span><button class="cy-btn cy-ear">🔊</button></div></div>`;
    tHint(G, { m: 'choice', v: ans, lvl: G.lvl });
    const ask = () => G.sayI(big ? `אֵיזֶה מִסְפָּר גָּדוֹל יוֹתֵר: ${a} אוֹ ${b}?` : `אֵיזֶה מִסְפָּר קָטָן יוֹתֵר: ${a} אוֹ ${b}?`);
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const vals = [a, b];
    const row = choiceRow(G, vals.map(v => ({ v, html: `<b class="cy-bignum">${v}</b>` })), null, 'cy-piles');
    row._opts = vals.map(v => ({ v }));
    const flow = pickFlow(G, row, o => o.v === ans, bb => { bb.classList.add('sawing'); G.sfx('whoosh'); G.say(`נָכוֹן! ${ans} ${big ? 'גָּדוֹל' : 'קָטָן'} יוֹתֵר.`); G.done(!G.misses); },
      () => { G.sayI(`${ans} ${big ? 'גָּדוֹל' : 'קָטָן'} יוֹתֵר.`); G.after(1300, () => G.done(false)); });
    [...row.children].forEach((bb, i) => bb.addEventListener('click', () => { if (!row.dataset.lock && !bb.disabled) flow(row._opts[i], bb); }));
    G.body.querySelector('.cy-sw').appendChild(row);
  },
};

/* ======================================================================
   3+5. 📚 הַמַּדָּפִים / ✉️ הַדַּוָּר – תופסים את מה שנופל
   ====================================================================== */
function catcher(G, { prompt, ask, opts, kind, fall, onRight, onReveal }) {
  setTimeout(() => tHint(G, { m: 'catch', lvl: G.lvl }), 0);
  G.body.innerHTML = `<div class="cy-ct cy-ct-${kind}"><div class="cy-q cy-ctq">${prompt}${ask ? '<button class="cy-btn cy-ear">🔊</button>' : ''}</div>
    <div class="cy-fall"></div><div class="cy-shelfbar">${kind === 'env' ? '<span class="cy-mailbox">📮</span>' : ''}</div></div>`;
  if (ask) { ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask); }
  const area = G.body.querySelector('.cy-fall'), shelf = G.body.querySelector('.cy-shelfbar');
  let lock = false, wave = 0;
  const spawn = () => {
    if (lock || !G.alive()) return;
    wave++; area.innerHTML = '';
    const order = shuffle(opts.map((o, i) => i)), w = 100 / opts.length;
    let left = order.length;
    order.forEach((oi, col) => {
      const o = opts[oi], b = document.createElement('button');
      b.className = 'cy-faller ' + (kind === 'env' ? 'cy-env' : 'cy-book c' + (oi % 5)); b.innerHTML = `<span>${o.html}</span>`;
      b.style.left = `calc(${col * w + w / 2}% )`; b.style.animationDuration = fall + 's'; b.style.animationDelay = (col * .35 + Math.random() * .3).toFixed(2) + 's';
      b.dataset.ok = o.ok ? 1 : '';
      b.addEventListener('animationend', e => { if (e.animationName !== 'cy-fall') return; b.remove(); if (--left <= 0 && !lock) { G.sfx('whoosh'); G.after(200, spawn); } });
      b.addEventListener('click', () => {
        if (lock || b.classList.contains('wrong')) return;
        if (o.ok) {
          lock = true; const r = b.getBoundingClientRect(), ar = area.getBoundingClientRect();
          b.style.animation = 'none'; b.style.top = (r.top - ar.top) + 'px'; b.classList.add('caught');
          G.sfx('pop'); flyTo(G, b, shelf, b.innerHTML, () => shelf.insertAdjacentHTML('beforeend', `<i class="cy-onshelf ${kind}">${kind === 'env' ? '✉️' : ''}</i>`));
          b.style.visibility = 'hidden'; onRight(); G.done(!G.misses);
        } else {
          b.classList.add('wrong');
          if (G.miss()) {
            lock = true; area.querySelectorAll('.cy-faller').forEach(x => { const r = x.getBoundingClientRect(), ar = area.getBoundingClientRect(); x.style.animation = 'none'; x.style.top = Math.max(0, r.top - ar.top) + 'px'; if (x.dataset.ok) x.classList.add('reveal'); else x.classList.add('dim'); });
            onReveal && onReveal(); G.after(1500, () => G.done(false));
          }
        }
      });
      area.appendChild(b);
    });
  };
  spawn();
}
const shelfG = {
  item(G) {
    if (G.kids) return shelfG.letter(G);
    if (G.readMode) return shelfG.read(G);
    const L = G.easy ? 1 : G.lvl;
    if (L >= 4) {
      const pool = shuffle(CLUES), t = pool[0], ds = pool.slice(1, L >= 5 ? 4 : 3);
      const opts = shuffle([{ html: esc(t[0]), ok: 1 }, ...ds.map(d => ({ html: esc(d[0]) }))]);
      return catcher(G, { prompt: `<span class="cy-clue">${esc(t[2])}</span>`, opts, kind: 'book', fall: 8.5 - L * .5, onRight: () => { G.body.querySelector('.cy-ctq').innerHTML = `<span class="cy-pic">${t[1]}</span> ${esc(t[0])} ✓`; } });
    }
    const t = pick(PIC_WORDS);
    let ds;
    if (L === 1) ds = shuffle(PIC_WORDS.filter(x => x.l !== t.l && bare(x.w).length >= 2)).slice(0, 2);
    else { const same = shuffle(PIC_WORDS.filter(x => x.l === t.l && x.w !== t.w)); const other = shuffle(PIC_WORDS.filter(x => x.l !== t.l)); ds = [...same, ...other].slice(0, L >= 3 ? 3 : 2); if (L >= 3) ds = [...same.slice(0, 2), ...other].slice(0, 3); }
    const opts = shuffle([{ html: esc(t.w), ok: 1 }, ...ds.map(d => ({ html: esc(d.w) }))]);
    catcher(G, { prompt: `<span class="cy-pic">${t.e}</span>`, opts, kind: 'book', fall: 8.2 - L * .5, onRight: () => { G.body.querySelector('.cy-ctq').innerHTML = `<span class="cy-pic">${t.e}</span> ${esc(t.w)} ✓`; } });
  },
  /** 📖 הבנת הנקרא: פתק/סיפור קצר, שאלה, 3–4 תשובות. בלי שעון ובלי קול.
   *  טעות ראשונה → המשפט עם התשובה מודגש ו־🔊 מופיע. טעות שנייה → מראים את התשובה וממשיכים. */
  read(G) {
    const T = G.T, tier = readTier(G.lvl), it = pickRead(tier, G.seen), ss = sentences(it.t);
    const opts = shuffle([{ v: 0, a: it.a }, ...it.d.slice(0, 3).map((a, i) => ({ v: i + 1, a }))]);
    G.body.innerHTML = `<div class="cy-rd cy-rd-${tier}">
        <div class="cy-rnote"><p class="cy-rtext">${ss.map((s, i) => `<span class="cy-rs" data-s="${i}">${esc(T(s))}</span>`).join(' ')}</p></div>
        <div class="cy-rq"><span class="cy-rqi">❓</span><span class="cy-rqt">${esc(T(it.q))}</span><button class="cy-btn cy-ear" data-help hidden aria-label="${T('הַקְרָאָה')}">🔊</button></div>
        <p class="cy-rhint" hidden>💡 ${esc(T('הַתְּשׁוּבָה בַּמִּשְׁפָּט הַצָּהֹב. קְרָא אוֹתוֹ שׁוּב!'))}</p>
      </div>`;
    tHint(G, { m: 'choice', v: 0, lvl: G.lvl, tier, id: it.id });
    const rd = G.body.querySelector('.cy-rd'), sent = rd.querySelector(`.cy-rs[data-s="${it.h}"]`);
    rd.querySelector('.cy-ear').addEventListener('click', () => G.say(`${ss[it.h]} ${it.q}`));
    const row = choiceRow(G, opts.map(o => ({ v: o.v, html: esc(T(o.a)) })), (o, b) => {
      if (o.v === 0) {
        row.dataset.lock = 1; b.classList.add('right'); sent && sent.classList.add('ok'); rd.querySelector('.cy-rq').classList.add('ok');
        G.done(!G.misses); return;
      }
      b.classList.add('wrong'); b.disabled = true;
      sent && sent.classList.add('hl');
      if (G.miss()) {
        row.dataset.lock = 1; rd.querySelector('.cy-rhint').hidden = true;
        const r = row.querySelector('[data-v="0"]'); if (r) r.classList.add('right', 'reveal');
        G.after(2600, () => G.done(false)); return;
      }
      rd.querySelector('.cy-rhint').hidden = false;
      if (sent) sent.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 'cy-rchoices');
    rd.appendChild(row);
  },
  letter(G) {
    const size = [3, 3, 5, 8, 12, 22, 22][G.easy ? 1 : G.lvl] || 5;
    const pool = LETTER_ORDER.slice(0, size).filter(l => KLETTERS.some(k => k.l === l));
    const l = pick(pool), Lt = KLETTERS.find(k => k.l === l), [w, e] = pick(Lt.words);
    const nOpt = G.lvl <= 1 || G.easy ? 2 : 3;
    const ds = shuffle([...pool, ...LETTER_ORDER]).filter((x, i, a) => a.indexOf(x) === i && !sameSound(x, l)).slice(0, nOpt - 1);
    const opts = shuffle([{ html: l, ok: 1 }, ...ds.map(d => ({ html: d }))]);
    const ask = () => G.sayI(`${w}. בְּאֵיזוֹ אוֹת מַתְחִילָה הַמִּלָּה ${w}?`);
    catcher(G, { prompt: `<span class="cy-pic big">${e}</span>`, ask, opts, kind: 'book', fall: 10, onRight: () => G.say(`נָכוֹן! ${w} מַתְחִילָה בָּאוֹת ${Lt.name}.`), onReveal: () => G.sayI(`${w} מַתְחִילָה בָּאוֹת ${Lt.name}.`) });
  },
};
const post = {
  item(G) {
    if (G.kids) return post.sign(G);
    const L = G.easy ? 1 : G.lvl;
    const pool = SPELL_OK.filter(s => L >= 3 || s.g !== 'אהע');
    const s = pick(pool), opts = shuffle(SPELL_GROUPS[s.g].map(c => ({ html: c, ok: c === s.ch })));
    catcher(G, { prompt: `<span class="cy-word">${blankWord(s.w, s.at)}</span>`, opts, kind: 'env', fall: 9 - L * .5,
      onRight: () => { G.body.querySelector('.cy-ctq').innerHTML = `<span class="cy-word">${esc(s.w)}</span> ✓`; },
      onReveal: () => { G.body.querySelector('.cy-ctq').innerHTML = `<span class="cy-word">${esc(s.w)}</span><small class="cy-fam">${esc(G.T('כְּמוֹ:'))} ${esc(s.fam.slice(0, 2).join(', '))}</small>`; } });
  },
  sign(G) {
    const size = [3, 4, 6, 9, 13, 22, 22][G.easy ? 1 : G.lvl] || 6;
    const pool = LETTER_ORDER.slice(0, size), l = pick(pool), n = G.lvl <= 1 || G.easy ? 2 : G.lvl >= 4 ? 4 : 3;
    const ds = [];
    if (G.lvl >= 3 && LOOK[l] && LOOK[l] !== l && /[\u05D0-\u05EA]/.test(LOOK[l])) ds.push(LOOK[l]);
    for (const x of shuffle([...pool, ...LETTER_ORDER])) { if (ds.length >= n - 1) break; if (x !== l && !ds.includes(x)) ds.push(x); }
    const opts = shuffle([{ html: l, ok: 1 }, ...ds.slice(0, n - 1).map(d => ({ html: d }))]);
    const ask = () => G.sayI(`תְּפֹס אֶת הַמִּכְתָּב עִם הָאוֹת ${letterName(l)}, כְּמוֹ בַּשֶּׁלֶט שֶׁל הַבַּיִת.`);
    catcher(G, { prompt: `<span class="cy-sign"><span>🏠</span><b>${l}</b></span>`, ask, opts, kind: 'env', fall: 10, onRight: () => G.say(`נָכוֹן! ${letterName(l)}.`), onReveal: () => G.sayI(`זֹאת הָאוֹת ${letterName(l)}.`) });
  },
};

/* ======================================================================
   4. 🥕 הַגִּנָּה – שתילה בשורות = כפל כמערך (גן: ספירה ודפוסים)
   ====================================================================== */
function gardenItem(L, easy) {
  if (easy) return { m: 'build', r: 2, c: 3, R: 4, C: 5 };
  const dims = [[4, 4, 5, 5], [4, 4, 5, 5], [5, 5, 5, 6], [6, 8, 6, 8], [7, 9, 7, 9], [8, 10, 8, 10], [9, 10, 9, 10]][Math.min(6, L)];
  const [mr, mc, R, C] = dims;
  const r = rnd(L >= 3 ? 3 : 2, mr), c = rnd(L >= 3 ? 3 : 2, mc);
  const modes = L <= 1 ? ['count', 'build'] : L === 2 ? ['build', 'count', 'build'] : L === 3 ? ['build', 'count', 'div', 'div2'] : ['build', 'div', 'div2', 'rem', 'count'];
  const m = pick(modes);
  if (m === 'rem') { const rr = Math.min(r, R - 1), left = rnd(1, c - 1); return { m, r: rr, c, R, C, n: rr * c + left, left, ask: pick(['rows', 'left']) }; }
  return { m, r, c, R, C };
}
const garden = {
  item(G) {
    if (G.kids) { const m = G.lvl >= 3 && !G.easy ? pick(['plant', 'pattern', 'count']) : G.lvl >= 2 ? pick(['plant', 'count']) : 'plant'; return garden[m](G); }
    const it = gardenItem(G.lvl, G.easy), T = G.T;
    const q = it.m === 'build' ? `${T('שְׁתֹל')} <b>${it.r}</b> ${T('שׁוּרוֹת')}, <b>${it.c}</b> ${T('בְּכָל שׁוּרָה')}`
      : it.m === 'div' ? `${T('שְׁתֹל')} <b>${it.r * it.c}</b> ${T('שְׁתִילִים בְּ־')}<b>${it.r}</b> ${T('שׁוּרוֹת שָׁווֹת')}`
        : it.m === 'div2' ? `${T('שְׁתֹל')} <b>${it.r * it.c}</b> ${T('שְׁתִילִים')}, <b>${it.c}</b> ${T('בְּכָל שׁוּרָה')}`
          : it.m === 'rem' ? `<b>${it.n}</b> ${T('שְׁתִילִים')}, <b>${it.c}</b> ${T('בְּכָל שׁוּרָה.')} ${T(it.ask === 'rows' ? 'כַּמָּה שׁוּרוֹת מְלֵאוֹת?' : 'כַּמָּה שְׁתִילִים נִשְׁאָרִים בַּחוּץ?')}<button class="cy-btn cy-ear" data-help hidden aria-label="${T('הַקְרָאָה')}">🔊</button>`
          : `${T('כַּמָּה שְׁתִילִים יֵשׁ בַּגִּנָּה?')}`;
    G.body.innerHTML = `<div class="cy-gd"><div class="cy-q">${q}</div><div class="cy-grid" style="--C:${it.C};--R:${it.R}"></div><div class="cy-eqline" dir="ltr"></div></div>`;
    const grid = G.body.querySelector('.cy-grid'), eqLine = G.body.querySelector('.cy-eqline');
    const remAns = it.m === 'rem' ? (it.ask === 'rows' ? it.r : it.left) : 0;
    tHint(G, it.m === 'count' ? { m: 'choice', v: it.r * it.c, lvl: G.lvl } : it.m === 'rem' ? { m: 'choice', v: remAns, lvl: G.lvl } : { m: 'cell', v: [it.r - 1, it.c - 1], lvl: G.lvl });
    const cells = [];
    for (let r = 0; r < it.R; r++) for (let c = 0; c < it.C; c++) { const b = document.createElement('button'); b.className = 'cy-cell'; b.dataset.r = r; b.dataset.c = c; grid.appendChild(b); cells.push(b); }
    const fill = (rr, cc, cls = 'sprout') => cells.forEach(b => { const on = +b.dataset.r < rr && +b.dataset.c < cc; b.classList.toggle(cls, on); });
    if (it.m === 'rem') {
      const ear = G.body.querySelector('.cy-ear');   // לא מוקרא מעצמו – 🔊 אחרי טעות
      if (ear) ear.addEventListener('click', () => G.say(`${it.n} שְׁתִילִים, ${it.c} בְּכָל שׁוּרָה. ${it.ask === 'rows' ? 'כַּמָּה שׁוּרוֹת מְלֵאוֹת?' : 'כַּמָּה שְׁתִילִים נִשְׁאָרִים בַּחוּץ?'}`));
      const opts = shuffle([remAns, ...distract(remAns, 3).filter(x => x !== remAns)]).slice(0, 4);
      if (!opts.includes(remAns)) opts[0] = remAns;
      const row = choiceRow(G, opts.map(v => ({ v, html: `<b>${v}</b>` })), null, 'cy-nums');
      row._opts = opts.map(v => ({ v }));
      const show = () => { fill(it.r, it.c, 'grown'); cells.forEach(b => { if (+b.dataset.r === it.r && +b.dataset.c < it.left) b.classList.add('sprout'); }); eqLine.textContent = `${it.n} = ${it.r} × ${it.c} + ${it.left}`; };
      const flow = pickFlow(G, row, o => o.v === remAns, () => { show(); G.done(!G.misses); }, () => { show(); G.after(1600, () => G.done(false)); });
      [...row.children].forEach((b, i) => b.addEventListener('click', () => { if (!row.dataset.lock && !b.disabled) flow(row._opts[i], b); }));
      G.body.querySelector('.cy-gd').appendChild(row);
      return;
    }
    if (it.m === 'count') {
      fill(it.r, it.c); const ans = it.r * it.c;
      const opts = shuffle([ans, ...distract(ans, 3, `${it.r} × ${it.c}`)]);
      const row = choiceRow(G, opts.map(v => ({ v, html: `<b>${v}</b>` })), null, 'cy-nums');
      row._opts = opts.map(v => ({ v }));
      const flow = pickFlow(G, row, o => o.v === ans, () => { eqLine.textContent = `${it.r} × ${it.c} = ${ans}`; fill(it.r, it.c, 'grown'); G.done(!G.misses); },
        () => { eqLine.textContent = `${it.r} × ${it.c} = ${ans}`; G.after(1400, () => G.done(false)); });
      [...row.children].forEach((b, i) => b.addEventListener('click', () => { if (!row.dataset.lock && !b.disabled) flow(row._opts[i], b); }));
      G.body.querySelector('.cy-gd').appendChild(row);
      return;
    }
    let lock = false;
    grid.addEventListener('click', e => {
      const b = e.target.closest('.cy-cell'); if (!b || lock) return;
      const rr = +b.dataset.r + 1, cc = +b.dataset.c + 1; fill(rr, cc); G.sfx('pop');
      if (rr === it.r && cc === it.c) {
        lock = true; fill(rr, cc, 'grown');
        eqLine.textContent = it.m === 'build' ? `${it.r} × ${it.c} = ${it.r * it.c}` : it.m === 'div' ? `${it.r * it.c} ÷ ${it.r} = ${it.c}` : `${it.r * it.c} ÷ ${it.c} = ${it.r}`;
        G.done(!G.misses);
      } else {
        eqLine.innerHTML = `<span class="cy-bad">${rr} × ${cc} = ${rr * cc}</span>`;
        if (G.miss()) { lock = true; G.after(900, () => { fill(it.r, it.c); fill(it.r, it.c, 'grown'); eqLine.textContent = `${it.r} × ${it.c} = ${it.r * it.c}`; G.after(1300, () => G.done(false)); }); return; }
        G.after(1100, () => { if (!lock) { fill(0, 0); eqLine.textContent = ''; } });
      }
    });
  },
  plant(G) {
    const n = rnd(G.lvl >= 3 ? 3 : 1, G.easy ? 3 : [3, 3, 5, 6, 8, 9, 10][G.lvl] || 5);
    let c = 0, lock = false;
    G.body.innerHTML = `<div class="cy-gd cy-kid"><div class="cy-q cy-kq"><b>${n}</b>${dots(n)}<button class="cy-btn cy-ear">🔊</button></div><div class="cy-holes"></div>
      <button class="cy-btn cy-go cy-big cy-ready">💧 ${G.T('לְהַשְׁקוֹת')}</button></div>`;
    tHint(G, { m: 'plant', v: n, lvl: G.lvl });
    const ask = () => G.sayI(`שְׁתֹל ${cnt(n, 0, 'זֶרַע', 'זְרָעִים')}, וְאָז תַּשְׁקֶה.`);
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const holes = G.body.querySelector('.cy-holes'), ready = G.body.querySelector('.cy-ready');
    for (let k = 0; k < 10; k++) { const b = document.createElement('button'); b.className = 'cy-hole'; holes.appendChild(b); }
    holes.addEventListener('click', e => {
      const b = e.target.closest('.cy-hole'); if (!b || lock || b.classList.contains('seed')) return;
      b.classList.add('seed'); c++; G.sfx('pop'); G.say(NUM[c] || String(c)); ready.classList.add('cy-blink');
    });
    const reset = () => { holes.querySelectorAll('.seed').forEach(b => b.classList.remove('seed')); c = 0; };
    ready.addEventListener('click', () => {
      if (lock) return;
      if (c === n) { lock = true; holes.querySelectorAll('.seed').forEach(b => b.classList.add('grown')); G.sfx('magic'); G.say(`בְּדִיּוּק! ${cnt(n, 0, 'זֶרַע', 'זְרָעִים')}.`); G.done(!G.misses); return; }
      if (G.miss()) { lock = true; reset(); [...holes.children].slice(0, n).forEach(b => b.classList.add('seed', 'grown')); G.sayI(`צָרִיךְ ${cnt(n, 0, 'זֶרַע', 'זְרָעִים')}. הִנֵּה!`); G.after(1500, () => G.done(false)); return; }
      if (c > n) { G.sayI(`יוֹתֵר מִדַּי! צָרִיךְ ${cnt(n, 0, 'זֶרַע', 'זְרָעִים')}. נַסֵּה שׁוּב.`); reset(); }
      else G.sayI(`עוֹד לֹא! צָרִיךְ ${cnt(n, 0, 'זֶרַע', 'זְרָעִים')}.`);
    });
  },
  count(G) {
    const top = [4, 4, 6, 8, 12, 16, 20][G.lvl] || 5, k = rnd(Math.max(2, top - 8), top), fl = pick(['🌷', '🌻', '🌼']);
    const opts = shuffle([k, ...shuffle([k - 1, k + 1, k + 2].filter(x => x >= 1)).slice(0, 2)]);
    const rows = []; for (let x = 0; x < k; x += 5) rows.push(`<span>${fl.repeat(Math.min(5, k - x))}</span>`);
    G.body.innerHTML = `<div class="cy-gd cy-kid"><div class="cy-q cy-kq">❓<button class="cy-btn cy-ear">🔊</button></div><div class="cy-flowers${k > 10 ? ' rows' : ''}">${k > 10 ? rows.join('') : fl.repeat(k)}</div></div>`;
    tHint(G, { m: 'choice', v: k, lvl: G.lvl });
    const ask = () => G.sayI('כַּמָּה פְּרָחִים יֵשׁ בַּגִּנָּה?');
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const row = choiceRow(G, opts.map(v => ({ v, html: `<b>${v}</b>${v <= 10 ? dots(v) : ''}` })), null, 'cy-nums');
    row._opts = opts.map(v => ({ v }));
    const flow = pickFlow(G, row, o => o.v === k, () => { G.say(`נָכוֹן! ${cnt(k, 0, 'פֶּרַח', 'פְּרָחִים')}.`); G.done(!G.misses); }, () => { G.sayI(`יֵשׁ ${cnt(k, 0, 'פֶּרַח', 'פְּרָחִים')}.`); G.after(1300, () => G.done(false)); });
    [...row.children].forEach((b, i) => b.addEventListener('click', () => { if (!row.dataset.lock && !b.disabled) flow(row._opts[i], b); }));
    G.body.querySelector('.cy-gd').appendChild(row);
  },
  pattern(G) {
    const set = shuffle(['🌷', '🌻', '🍅', '🥕', '🌼']);
    const pat = G.lvl >= 5 ? [set[0], set[1], set[2]] : G.lvl >= 4 && Math.random() < .5 ? [set[0], set[1], set[1]] : [set[0], set[1]];
    const shown = Array.from({ length: pat.length * 2 + 1 }, (_, i) => pat[i % pat.length]), ans = pat[shown.length % pat.length];
    const opts = shuffle([...new Set([ans, ...pat, set[3]])]).slice(0, 3); if (!opts.includes(ans)) opts[0] = ans;
    G.body.innerHTML = `<div class="cy-gd cy-kid"><div class="cy-q cy-kq">🔁<button class="cy-btn cy-ear">🔊</button></div><div class="cy-pattern">${shown.map(x => `<span>${x}</span>`).join('')}<span class="cy-slot">?</span></div></div>`;
    tHint(G, { m: 'choice', v: ans, lvl: G.lvl });
    const ask = () => G.sayI('מָה בָּא אַחַר כָּךְ בַּשּׁוּרָה?');
    ask(); G.body.querySelector('.cy-ear').addEventListener('click', ask);
    const row = choiceRow(G, opts.map(v => ({ v, html: `<span class="cy-pic">${v}</span>` })), null, 'cy-nums');
    row._opts = opts.map(v => ({ v }));
    const slot = G.body.querySelector('.cy-slot');
    const flow = pickFlow(G, row, o => o.v === ans, () => { slot.textContent = ans; slot.classList.add('ok'); G.say('נָכוֹן!'); G.done(!G.misses); }, () => { slot.textContent = ans; G.after(1300, () => G.done(false)); });
    [...row.children].forEach((b, i) => b.addEventListener('click', () => { if (!row.dataset.lock && !b.disabled) flow(row._opts[i], b); }));
    G.body.querySelector('.cy-gd').appendChild(row);
  },
};

/* ======================================================================
   6. 💧 השקיה מהירה – שלושה תרגילים קצרים, והשדה גדל מהר יותר
   ====================================================================== */
const water = {
  item(G) {
    let q;
    if (G.kids) {
      if (G.lvl >= 3 && Math.random() < .5) { const a = rnd(1, 5), b = rnd(1, Math.min(5, 10 - a)); q = { pics: `${'💧'.repeat(a)} <b>+</b> ${'💧'.repeat(b)}`, answer: a + b, say: `${a} טִפּוֹת וְעוֹד ${b} טִפּוֹת. כַּמָּה טִפּוֹת יֵשׁ?` }; }
      else { const k = rnd(2, [5, 5, 6, 8, 10, 10, 10][G.lvl] || 6); q = { pics: '💧'.repeat(k), answer: k, say: 'כַּמָּה טִפּוֹת יֵשׁ?' }; }
    } else q = mathQ(Math.max(1, G.lvl), G.easy);
    const opts = shuffle([q.answer, ...distract(q.answer, 2, q.eq || '')]);
    const qh = G.kids ? `<div class="cy-q cy-kq">❓<button class="cy-btn cy-ear">🔊</button></div><div class="cy-drops">${q.pics}</div>`
      : q.text ? `<div class="cy-q cy-wq"><span>${esc(G.T(q.text))}</span><button class="cy-btn cy-ear" data-help hidden aria-label="${G.T('הַקְרָאָה')}">🔊</button></div>` : `<div class="cy-q cy-eq" dir="ltr">${esc(q.eq)}${q.eq.includes('=') ? '' : ' = ?'}</div>`;
    G.body.innerHTML = `<div class="cy-wt${G.kids ? ' cy-kid' : ''}">${qh}<div class="cy-sprout"><span>🌱</span></div></div>`;
    tHint(G, { m: 'choice', v: q.answer, lvl: G.lvl, q: q.text || q.eq || '' });
    const sayIt = q.say || q.text;
    // גן: מוקרא מיד. כיתה ג׳: קוראים לבד, ו־🔊 נפתח אחרי טעות ראשונה
    if (sayIt) { const ask = () => (G.kids ? G.sayI(sayIt) : G.say(sayIt)); if (G.kids) ask(); const e = G.body.querySelector('.cy-ear'); e && e.addEventListener('click', ask); }
    const sp = G.body.querySelector('.cy-sprout');
    const row = choiceRow(G, opts.map(v => ({ v, html: `<span class="cy-drop">💧</span><b>${v}</b>` })), null, 'cy-nums cy-wdrops');
    row._opts = opts.map(v => ({ v }));
    const flow = pickFlow(G, row, o => o.v === q.answer, () => { sp.classList.add('up'); sp.innerHTML = '<span>🌿</span>'; G.done(!G.misses); },
      () => G.after(1300, () => G.done(false)));
    [...row.children].forEach((bb, i) => bb.addEventListener('click', () => { if (!row.dataset.lock && !bb.disabled) flow(row._opts[i], bb); }));
    G.body.querySelector('.cy-wt').appendChild(row);
  },
};

const GAMES = { bake, saw, shelf: shelfG, garden, post, water };
