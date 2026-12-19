/* 📚 חשבון לפי תוכנית הלימודים של משרד החינוך: נושאים לכל כיתה (א–ו), ולכל נושא מחולל תרגילים ב־3 דרגות.
   תרגיל: { eq | text, answer, opts?, dec?, missing?, hint, topic }
   - opts: בוחרים תשובה (שברים, השוואה, כן/לא, שארית). answer = המחרוזת הנכונה.
   - dec: תשובה עשרונית (במקלדת יש נקודה).
   - שבר נכתב "3/4", ומספר מעורב "1 2/3" – המשחק מצייר אותם כשבר אמיתי.
   מעקב: S.curr.t[id] = { n, ok, w: [8 האחרונים, 1 = נכון בניסיון ראשון] } → "שולט" = לפחות 6 תשובות ו־80% נכון. */
import { orderProblem, placeProblem, makeProblem } from './practice.js';
/** "הַ" הַיְּדִיעָה לְפִי הָאוֹת: הָעֲשָׂרוֹת, הָאֲלָפִים – אֲבָל הַמֵּאוֹת, הַיְּחִידוֹת */
const theP = w => ({ 'מֵאוֹת': 'הַמֵּאוֹת', 'יְחִידוֹת': 'הַיְּחִידוֹת', 'מֵאוֹת אֲלָפִים': 'מְאוֹת הָאֲלָפִים', 'עֲשָׂרוֹת אֲלָפִים': 'עַשְׂרוֹת הָאֲלָפִים' })[w] || (/^[אע]/.test(w) ? 'הָ' + w : 'הַ' + w);

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => a / gcd(a, b) * b;
export const fmt = n => (Math.abs(n) >= 1000 ? n.toLocaleString('en-US') : String(n));   // 4,372 / 12,500
const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; if (d === 1) return String(n); if (n > d) return `${Math.floor(n / d)} ${n % d}/${d}`; return `${n}/${d}`; };
const frRaw = (n, d) => `${n}/${d}`;
/** אפשרויות: הנכונה + מסיחים שונים, מעורבבים */
const choose = (right, wrongs, extra = {}) => {
  const seen = new Set([right]), w = [];
  for (const x of wrongs) if (x != null && !seen.has(String(x))) { seen.add(String(x)); w.push(String(x)); }
  return { opts: shuffle([String(right), ...w.slice(0, 3)]), answer: String(right), ...extra };
};
const near = (n, ...ds) => ds.map(d => n + d).filter(x => x >= 0);
const dec = (x, p = 2) => Math.round(x * 10 ** p) / 10 ** p;
const decStr = x => String(dec(x, 3));

/* ---------------- כיתה א׳ ---------------- */
function g1_n100(d) {
  const k = R(1, 4);
  if (k === 1) { const n = d >= 2 ? R(1, 9) * 10 + 9 : R(10, 97); return { text: `אֵיזֶה מִסְפָּר בָּא מִיָּד אַחֲרֵי ${n}?`, answer: n + 1, hint: 'מוֹסִיפִים 1. מָה קוֹרֶה כְּשֶׁיֵּשׁ 9 בַּיְּחִידוֹת?' }; }
  if (k === 2) { const n = d >= 2 ? R(2, 9) * 10 : R(12, 98); return { text: `אֵיזֶה מִסְפָּר בָּא מִיָּד לִפְנֵי ${n}?`, answer: n - 1, hint: 'מוֹרִידִים 1.' }; }
  if (k === 3) { const t = R(1, 9), u = d >= 3 ? R(0, 9) : R(1, 9); return { text: `${t} עֲשָׂרוֹת וְ־${u} יְחִידוֹת – אֵיזֶה מִסְפָּר זֶה?`, answer: t * 10 + u, hint: 'כּוֹתְבִים קֹדֶם אֶת הָעֲשָׂרוֹת וְאַחֲרֵיהֶן אֶת הַיְּחִידוֹת.' }; }
  const a = R(11, 99); let b = d >= 3 ? Math.floor(a / 10) * 10 + R(0, 9) : R(11, 99); if (R(1, 6) === 1) b = a;
  return { eq: `${a} □ ${b}`, missing: true, q: 'אֵיזֶה סִימָן מַתְאִים?', ...choose(a > b ? '>' : a < b ? '<' : '=', ['<', '>', '=']), hint: 'מַשְׁוִים קֹדֶם אֶת הָעֲשָׂרוֹת. הַפֶּה שֶׁל הַסִּימָן פָּתוּחַ לַמִּסְפָּר הַגָּדוֹל.', sym: true };
}
function g1_add20(d) {
  if (d === 1) { if (R(0, 1)) { const a = R(1, 9), b = R(1, 10 - a); return { eq: `${a} + ${b}`, answer: a + b, hint: 'סוֹפְרִים קָדִימָה מֵהַמִּסְפָּר הַגָּדוֹל.' }; }
    const a = R(4, 10), b = R(1, a - 1); return { eq: `${a} − ${b}`, answer: a - b, hint: 'סוֹפְרִים אֲחוֹרָה.' }; }
  if (d === 2) { if (R(0, 1)) { const a = R(6, 9), b = R(11 - a, 9); return { eq: `${a} + ${b}`, answer: a + b, hint: `קֹדֶם מַשְׁלִימִים לְ־10: ${a} + ${10 - a} = 10, וְעוֹד ${a + b - 10}.` }; }
    const a = R(11, 18), b = R(a - 9, 9); return { eq: `${a} − ${b}`, answer: a - b, hint: `קֹדֶם יוֹרְדִים לְ־10: ${a} − ${a - 10} = 10, וְעוֹד ${b - (a - 10)} לְמַטָּה.` }; }
  const b = R(3, 9), s = R(b + 3, 20); return { eq: `□ + ${b} = ${s}`, missing: true, answer: s - b, hint: `כַּמָּה צָרִיךְ לְהוֹסִיף לְ־${b} כְּדֵי לְהַגִּיעַ לְ־${s}?` };
}
function g1_add100(d) {
  if (d === 1) { const a = R(1, 8), b = R(1, 9 - a); return R(0, 1) ? { eq: `${a * 10} + ${b * 10}`, answer: (a + b) * 10, hint: `${a} עֲשָׂרוֹת וְעוֹד ${b} עֲשָׂרוֹת.` } : { eq: `${(a + b) * 10} − ${b * 10}`, answer: a * 10, hint: 'מְחַסְּרִים עֲשָׂרוֹת מֵעֲשָׂרוֹת.' }; }
  if (d === 2) { const t = R(2, 8), u = R(1, 7), b = R(1, 9 - u); return R(0, 1) ? { eq: `${t * 10 + u} + ${b}`, answer: t * 10 + u + b, hint: 'מְחַבְּרִים רַק אֶת הַיְּחִידוֹת – הָעֲשָׂרוֹת נִשְׁאָרוֹת.' } : { eq: `${t * 10 + u} + ${b * 10 > 90 - t * 10 ? 10 : b * 10}`, answer: t * 10 + u + (b * 10 > 90 - t * 10 ? 10 : b * 10), hint: 'מְחַבְּרִים רַק אֶת הָעֲשָׂרוֹת.' }; }
  const t1 = R(2, 6), t2 = R(1, 8 - t1), u1 = R(1, 8), u2 = R(0, 9 - u1);
  return R(0, 1) ? { eq: `${t1 * 10 + u1} + ${t2 * 10 + u2}`, answer: (t1 + t2) * 10 + u1 + u2, hint: 'עֲשָׂרוֹת עִם עֲשָׂרוֹת, יְחִידוֹת עִם יְחִידוֹת.' }
    : { eq: `${(t1 + t2) * 10 + u1 + u2} − ${t2 * 10 + u2}`, answer: t1 * 10 + u1, hint: 'עֲשָׂרוֹת מֵעֲשָׂרוֹת, יְחִידוֹת מִיְּחִידוֹת.' };
}
const W1 = [
  ['בַּסַּל הָיוּ {a} תַּפּוּחִים. אִמָּא הוֹסִיפָה עוֹד {b}. כַּמָּה תַּפּוּחִים יֵשׁ עַכְשָׁו?', '+'],
  ['עַל הָעֵץ יָשְׁבוּ {a} צִפּוֹרִים. {b} צִפּוֹרִים עָפוּ. כַּמָּה צִפּוֹרִים נִשְׁאֲרוּ?', '-'],
  ['לְדָנָה יֵשׁ {a} מַדְבֵּקוֹת וּלְיוֹסִי יֵשׁ {b}. כַּמָּה מַדְבֵּקוֹת יֵשׁ לִשְׁנֵיהֶם יַחַד?', '+'],
  ['בַּכִּתָּה יֵשׁ {a} יְלָדִים. {b} יְלָדִים יָצְאוּ לַחָצֵר. כַּמָּה נִשְׁאֲרוּ בַּכִּתָּה?', '-'],
];
function g1_word(d) {
  const [t, op] = pick(W1);
  let a, b; if (d === 1) { a = R(3, 9); b = op === '+' ? R(1, 10 - Math.min(a, 9)) || 1 : R(1, a - 1); }
  else if (d === 2) { a = op === '+' ? R(6, 12) : R(11, 20); b = op === '+' ? R(3, 20 - a) : R(2, a - 3); }
  else { a = op === '+' ? R(2, 6) * 10 : R(5, 9) * 10; b = op === '+' ? R(1, 3) * 10 : R(1, 4) * 10; }
  return { text: t.replace('{a}', a).replace('{b}', b), answer: op === '+' ? a + b : a - b, hint: op === '+' ? 'מוֹסִיפִים – אָז זֶה חִבּוּר.' : 'מַשֶּׁהוּ הָלַךְ – אָז זֶה חִסּוּר.' };
}

/* כפל וחילוק ראשונים (עד 20): קבוצות שוות וחלוקה שווה */
function g1_groups(d) {
  const g = R(2, d === 1 ? 3 : 5), k = pick([2, 3, 4, 5].filter(x => g * x <= 20));
  if (d <= 2) return { text: `יֵשׁ ${g} קְבוּצוֹת, וּבְכָל קְבוּצָה ${k} כַּדּוּרִים. כַּמָּה כַּדּוּרִים יֵשׁ בְּסַךְ הַכֹּל?`, answer: g * k, hint: `סוֹפְרִים ${g} פְּעָמִים ${k}: ${[...Array(g)].map(() => k).join(' + ')}.` };
  return { text: `${g * k} מַדְבֵּקוֹת מְחַלְּקִים בְּשָׁוֶה לְ־${g} יְלָדִים. כַּמָּה מַדְבֵּקוֹת יְקַבֵּל כָּל יֶלֶד?`, answer: k, hint: 'נוֹתְנִים לְכָל יֶלֶד אַחַת בְּכָל סִבּוּב, עַד שֶׁנִּגְמָר.' };
}

/* ---------------- כיתה ב׳ ---------------- */
function g2_add100(d) {
  if (d === 1) { const a = R(2, 8) * 10 + R(5, 9), b = R(10 - (a % 10), 9); return { eq: `${a} + ${b}`, answer: a + b, hint: `קֹדֶם מַשְׁלִימִים לָעֲשָׂרָה הַבָּאָה: ${a} + ${10 - (a % 10)} = ${a + 10 - (a % 10)}.` }; }
  if (d === 2) { const a = R(15, 69), b = R(12, 99 - a); return { eq: `${a} + ${b}`, answer: a + b, hint: 'עֲשָׂרוֹת עִם עֲשָׂרוֹת, יְחִידוֹת עִם יְחִידוֹת – וְאִם יֵשׁ יוֹתֵר מִ־10 יְחִידוֹת, עֲשָׂרָה עוֹבֶרֶת.' }; }
  const a = R(41, 95), b = R(12, a - 8); return { eq: `${a} − ${b}`, answer: a - b, hint: `אֶפְשָׁר בִּשְׁנֵי צְעָדִים: קֹדֶם ${a} − ${Math.floor(b / 10) * 10}, וְאַחַר כָּךְ עוֹד ${b % 10}.` };
}
function g2_add1000(d) {
  if (d === 1) { const a = R(1, 7), b = R(1, 9 - a); return R(0, 1) ? { eq: `${a * 100} + ${b * 100}`, answer: (a + b) * 100, hint: `${a} מֵאוֹת וְעוֹד ${b} מֵאוֹת.` } : { eq: `${(a + b) * 100} − ${a * 100}`, answer: b * 100, hint: 'מֵאוֹת מִמֵּאוֹת.' }; }
  if (d === 2) { const a = R(110, 780), b = pick([R(1, 9) * 10, R(1, 2) * 100]); return R(0, 1) && a + b < 1000 ? { eq: `${a} + ${b}`, answer: a + b, hint: 'מְחַבְּרִים רַק אֶת הַסִּפְרָה הַמַּתְאִימָה.' } : { eq: `${a + b} − ${b}`, answer: a, hint: 'מְחַסְּרִים רַק אֶת הַסִּפְרָה הַמַּתְאִימָה.' }; }
  const a = R(120, 560), b = R(110, 999 - a); return R(0, 1) ? { eq: `${a} + ${b}`, answer: a + b, hint: 'כּוֹתְבִים אֶחָד מֵעַל הַשֵּׁנִי וּמְחַבְּרִים מִיָּמִין: יְחִידוֹת, עֲשָׂרוֹת, מֵאוֹת.' } : { eq: `${a + b} − ${b}`, answer: a, hint: 'כּוֹתְבִים אֶחָד מֵעַל הַשֵּׁנִי וּמְחַסְּרִים מִיָּמִין.' };
}
function g2_mul(d) {
  if (d === 3) { const t = pick([2, 3, 4, 5, 10]), b = R(2, 10); return { eq: `${[...Array(Math.min(b, 5))].map(() => t).join(' + ')}${b > 5 ? ' + …' : ''}`, text: `${b} פְּעָמִים ${t} – כַּמָּה זֶה?`, answer: t * b, hint: `${b} קְבוּצוֹת, וּבְכָל קְבוּצָה ${t}.` }; }
  const t = d === 1 ? pick([2, 5, 10]) : pick([3, 4]), b = R(1, 10);
  return R(0, 1) ? { eq: `${t} × ${b}`, answer: t * b, hint: `סוֹפְרִים בִּקְפִיצוֹת שֶׁל ${t}: ${[...Array(Math.min(b, 4))].map((_, i) => t * (i + 1)).join(', ')}…` } : { eq: `${b} × ${t}`, answer: t * b, hint: `${b} פְּעָמִים ${t} – זֶה כְּמוֹ ${t} פְּעָמִים ${b}.` };
}
function g2_div(d) {
  const b = d === 1 ? pick([2, 5, 10]) : d === 2 ? pick([2, 3, 4, 5]) : R(2, 6), q = R(2, d === 1 ? 6 : 10);
  if (d === 1) return { text: `${b * q} עוּגִיּוֹת מְחַלְּקִים בְּשָׁוֶה לְ־${b} יְלָדִים. כַּמָּה עוּגִיּוֹת יְקַבֵּל כָּל יֶלֶד?`, answer: q, hint: `נוֹתְנִים לְכָל יֶלֶד אַחַת בְּכָל סִבּוּב – אוֹ חוֹשְׁבִים: ${b} כָּפוּל כַּמָּה שָׁוֶה ${b * q}?` };
  return { eq: `${b * q} ÷ ${b}`, answer: q, hint: `חוֹשְׁבִים: ${b} כָּפוּל כַּמָּה שָׁוֶה ${b * q}?` };
}
const W2 = [
  ['בְּכָל קֻפְסָה יֵשׁ {b} עֶפְרוֹנוֹת. כַּמָּה עֶפְרוֹנוֹת יֵשׁ בְּ־{a} קֻפְסָאוֹת?', (a, b) => a * b, 'כָּל קֻפְסָה – אוֹתוֹ מִסְפָּר. זֶה כֶּפֶל.'],
  ['בַּסִּפְרִיָּה הָיוּ {c} סְפָרִים. הַיְּלָדִים שָׁאֲלוּ {d}. כַּמָּה סְפָרִים נִשְׁאֲרוּ?', (a, b, c, d) => c - d, 'לָקְחוּ מֵהַסְּפָרִים – זֶה חִסּוּר.'],
  ['בַּבֹּקֶר נִמְכְּרוּ {c} כַּרְטִיסִים וּבָעֶרֶב עוֹד {d}. כַּמָּה כַּרְטִיסִים נִמְכְּרוּ בְּכָל הַיּוֹם?', (a, b, c, d) => c + d, 'בֹּקֶר וְעֶרֶב יַחַד – זֶה חִבּוּר.'],
];
function g2_word(d) {
  const [t, f, h] = pick(W2), a = R(2, d >= 2 ? 6 : 4), b = pick(d === 1 ? [2, 5, 10] : [2, 3, 4, 5, 10]), c = R(d >= 3 ? 120 : 40, d >= 3 ? 600 : 95), dd = R(d >= 3 ? 30 : 11, Math.floor(c * .6));
  return { text: t.replace('{a}', a).replace('{b}', b).replace('{c}', c).replace('{d}', dd), answer: f(a, b, c, dd), hint: h };
}

/* חצי ורבע */
function g2_half(d) {
  const w = d === 1 ? 'חֲצִי' : pick(['חֲצִי', 'רֶבַע']), p = w === 'חֲצִי' ? 2 : 4, q = R(2, d === 3 ? 10 : 6);
  if (d === 3 && R(0, 1)) return { eq: `${frRaw(1, 2)} □ ${frRaw(1, 4)}`, missing: true, q: 'אֵיזֶה סִימָן מַתְאִים?', ...choose('>', ['<', '>', '=']), sym: true, hint: 'אִם מְחַלְּקִים עוּגָה לִשְׁנַיִם – כָּל חֵלֶק גָּדוֹל יוֹתֵר מֵאֲשֶׁר כְּשֶׁמְּחַלְּקִים לְאַרְבָּעָה.' };
  return { text: `כַּמָּה זֶה ${w} מִ־${p * q}?`, answer: q, hint: `${w} = מְחַלְּקִים לְ־${p} חֲלָקִים שָׁוִים.` };
}

/* ---------------- כיתה ג׳ ---------------- */
const PL4 = ['אֲלָפִים', 'מֵאוֹת', 'עֲשָׂרוֹת', 'יְחִידוֹת'];
function g3_n10k(d) {
  const n = R(1000, 9999), ds = String(n).split('').map(Number), k = R(1, d >= 2 ? 5 : 3);
  if (k === 1) { const x = [R(1, 9), R(0, 9), d >= 2 ? 0 : R(1, 9), R(0, 9)]; return { text: `${x[0]} ${PL4[0]}, ${x[1]} ${PL4[1]}, ${x[2]} ${PL4[2]} וְ־${x[3]} ${PL4[3]} – אֵיזֶה מִסְפָּר זֶה?`, answer: +x.join(''), hint: 'כּוֹתְבִים סִפְרָה לְכָל מָקוֹם: אֲלָפִים, מֵאוֹת, עֲשָׂרוֹת, יְחִידוֹת. אֵין? כּוֹתְבִים 0.' }; }
  if (k === 2) { const i = R(0, 3); return { text: `מָה סִפְרַת ${theP(PL4[i])} בַּמִּסְפָּר ${fmt(n)}?`, answer: ds[i], hint: 'מִיָּמִין לִשְׂמֹאל: יְחִידוֹת, עֲשָׂרוֹת, מֵאוֹת, אֲלָפִים.', digit: true }; }
  if (k === 3) { const m = R(1, 8) * 1000 + pick([999, 990, 900]); return { text: `אֵיזֶה מִסְפָּר בָּא מִיָּד אַחֲרֵי ${fmt(m)}?`, answer: m + 1, hint: 'מוֹסִיפִים 1 – וּבוֹדְקִים מָה קוֹרֶה לְכָל הַ־9.' }; }
  if (k === 4) { const b = n + pick([-1, 1]) * pick([1, 10, 100, 1000]); return { eq: `${fmt(n)} □ ${fmt(b)}`, missing: true, q: 'אֵיזֶה סִימָן מַתְאִים?', ...choose(n > b ? '>' : '<', ['<', '>', '=']), sym: true, hint: 'מַשְׁוִים מִשְּׂמֹאל: קֹדֶם הָאֲלָפִים, אַחַר כָּךְ הַמֵּאוֹת…' }; }
  const add = pick([10, 100, 1000]), m = R(1000, 8800); return { eq: `${fmt(m)} + ${fmt(add)}`, answer: m + add, hint: `רַק סִפְרַת ${add === 10 ? 'הָעֲשָׂרוֹת' : add === 100 ? 'הַמֵּאוֹת' : 'אֲלָפִים'} עוֹלָה בְּאֶחָד.` };
}
function g3_add10k(d) {
  if (d === 1) { const a = R(1, 6) * 1000 + R(1, 9) * 100, b = R(1, 2) * 1000 + R(1, 9) * 100; return R(0, 1) ? { eq: `${fmt(a)} + ${fmt(b)}`, answer: a + b, hint: 'אֲלָפִים עִם אֲלָפִים, מֵאוֹת עִם מֵאוֹת.' } : { eq: `${fmt(a + b)} − ${fmt(b)}`, answer: a, hint: 'אֲלָפִים מֵאֲלָפִים, מֵאוֹת מִמֵּאוֹת.' }; }
  if (d === 2) { const a = R(1200, 6800), b = R(150, 999); return R(0, 1) ? { eq: `${fmt(a)} + ${b}`, answer: a + b, hint: 'בִּמְאֻנָּךְ: יְחִידוֹת מִתַּחַת לִיחִידוֹת, וּמְחַבְּרִים מִיָּמִין.' } : { eq: `${fmt(a)} − ${b}`, answer: a - b, hint: 'בִּמְאֻנָּךְ: מְחַסְּרִים מִיָּמִין, וְאִם חָסֵר – פּוֹרְטִים עֲשָׂרָה.' }; }
  const a = R(3000, 9800), b = R(1100, a - 500); return R(0, 1) && a + b < 10000 ? { eq: `${fmt(a)} + ${fmt(b)}`, answer: a + b, hint: 'בִּמְאֻנָּךְ, מִיָּמִין לִשְׂמֹאל – וְלֹא לִשְׁכֹּחַ אֶת מָה שֶׁעוֹבֵר.' } : { eq: `${fmt(a)} − ${fmt(b)}`, answer: a - b, hint: 'בִּמְאֻנָּךְ, מִיָּמִין לִשְׂמֹאל – וּפוֹרְטִים כְּשֶׁחָסֵר.' };
}
function g3_times(d) {
  const a = d === 1 ? pick([2, 3, 4, 5, 10]) : R(3, 9), b = R(2, 10);
  if (d === 3 && R(0, 1)) return { eq: `□ × ${a} = ${a * b}`, missing: true, answer: b, hint: `${a} כָּפוּל כַּמָּה שָׁוֶה ${a * b}?` };
  return { eq: `${a} × ${b}`, answer: a * b, hint: `${b} פְּעָמִים ${a}. אֶפְשָׁר לְהַתְחִיל מִמָּה שֶׁאַתָּה יוֹדֵעַ: ${a} × ${b - 1} = ${a * (b - 1)}, וְעוֹד ${a}.` };
}
function g3_mul(d) {
  if (d === 1) { const a = R(2, 99), m = pick([10, 100]); return { eq: `${a} × ${m}`, answer: a * m, hint: m === 10 ? 'כֶּפֶל בְּ־10: מוֹסִיפִים 0 מִיָּמִין.' : 'כֶּפֶל בְּ־100: מוֹסִיפִים שְׁנֵי אַפְסִים.' }; }
  if (d === 2) { const t = R(2, 9), b = R(2, 9); return { eq: `${t * 10} × ${b}`, answer: t * 10 * b, hint: `${t} × ${b} = ${t * b}, וְעַכְשָׁו כָּפוּל 10.` }; }
  const a = R(12, 48), b = R(3, 9); return { eq: `${a} × ${b}`, answer: a * b, hint: `מְפָרְקִים: ${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b}, וְ־${a % 10} × ${b} = ${(a % 10) * b}. מְחַבְּרִים.` };
}
const remTxt = (q, r) => (r ? `${q} (שְׁאֵרִית ${r})` : String(q));
function g3_divr(d) {
  const b = R(2, d === 1 ? 5 : 9), q = R(2, 9);
  if (d === 1) return { eq: `${b * q} ÷ ${b}`, answer: q, hint: `${b} כָּפוּל כַּמָּה שָׁוֶה ${b * q}?` };
  const r = R(1, b - 1), a = b * q + r;
  return { eq: `${a} ÷ ${b}`, ...choose(remTxt(q, r), [remTxt(q + 1, r), remTxt(q, (r % (b - 1)) + 1 === r ? r + 1 : (r % (b - 1)) + 1), remTxt(q - 1, r + b < 10 ? r + b : r), remTxt(q, 0)]),
    hint: `מָה הַמִּסְפָּר הֲכִי קָרוֹב לְ־${a} (וְלֹא יוֹתֵר) בְּלוּחַ שֶׁל ${b}? ${b} × ${q} = ${b * q}. כַּמָּה חָסֵר עַד ${a}?` };
}
const g3_order = d => orderProblem(d + 2);
const PARTS = [[2, 'חֲצִי'], [4, 'רֶבַע'], [3, 'שְׁלִישׁ'], [5, 'חֲמִישִׁית'], [10, 'עֲשִׂירִית']];
function g3_frac(d) {
  if (d <= 2) { const [p, w] = d === 1 ? pick(PARTS.slice(0, 2)) : pick(PARTS), q = R(2, 10); return { text: `כַּמָּה זֶה ${w} מִ־${p * q}?`, answer: q, hint: `${w} = מְחַלְּקִים לְ־${p} חֲלָקִים שָׁוִים: ${p * q} ÷ ${p}.` }; }
  if (R(0, 1)) { const a = pick([2, 3, 4, 5, 6, 8]), b = pick([2, 3, 4, 5, 6, 8].filter(x => x !== a)); return { eq: `${frRaw(1, a)} □ ${frRaw(1, b)}`, missing: true, q: 'אֵיזֶה סִימָן מַתְאִים?', ...choose(a < b ? '>' : '<', ['<', '>', '=']), sym: true, hint: 'כְּכָל שֶׁמְּחַלְּקִים לְיוֹתֵר חֲלָקִים – כָּל חֵלֶק קָטָן יוֹתֵר.' }; }
  const p = pick([3, 4, 5]), k = R(2, p - 1), q = R(2, 6); return { text: `כַּמָּה זֶה ${frRaw(k, p)} מִ־${p * q}?`, answer: k * q, hint: `קֹדֶם חֵלֶק אֶחָד: ${p * q} ÷ ${p} = ${q}. וְעַכְשָׁו ${k} חֲלָקִים כָּאֵלֶּה.` };
}
const g3_word = d => makeProblem(d + 2, true);

/* ---------------- כיתה ד׳ ---------------- */
const PL7 = ['מֵאוֹת אֲלָפִים', 'עֲשָׂרוֹת אֲלָפִים', 'אֲלָפִים', 'מֵאוֹת', 'עֲשָׂרוֹת', 'יְחִידוֹת'];
function g4_nbig(d) {
  const n = R(100000, 999999), ds = String(n).split('').map(Number), k = R(1, 4);
  if (k === 1) { const i = R(0, d >= 2 ? 2 : 1); return { text: `מָה סִפְרַת ${theP(PL7[i])} בַּמִּסְפָּר ${fmt(n)}?`, answer: ds[i], hint: 'מִיָּמִין: יְחִידוֹת, עֲשָׂרוֹת, מֵאוֹת – וְאָז אוֹתוֹ דָּבָר בָּאֲלָפִים.', digit: true }; }
  if (k === 2) { const b = n + pick([-1, 1]) * pick([10, 1000, 10000]); return { eq: `${fmt(n)} □ ${fmt(b)}`, missing: true, q: 'אֵיזֶה סִימָן מַתְאִים?', ...choose(n > b ? '>' : '<', ['<', '>', '=']), sym: true, hint: 'מַשְׁוִים סִפְרָה סִפְרָה מִשְּׂמֹאל.' }; }
  if (k === 3) { const m = Math.round(n / 1000) * 1000; return { text: `עַגֵּל אֶת ${fmt(n)} לָאֶלֶף הַקָּרוֹב.`, ...choose(fmt(m), [fmt(m + 1000), fmt(m - 1000), fmt(Math.floor(n / 100) * 100)]), hint: 'מִסְתַּכְּלִים עַל סִפְרַת הַמֵּאוֹת: 5 וּמַעְלָה – מְעַגְּלִים לְמַעְלָה.' }; }
  const t = R(10, 99), h = R(0, 9); return { text: `${t} אֲלָפִים וְ־${h} מֵאוֹת – אֵיזֶה מִסְפָּר זֶה?`, answer: t * 1000 + h * 100, hint: `${t} אֲלָפִים = ${fmt(t * 1000)}.` };
}
function g4_mul(d) {
  if (d === 1) { const a = R(23, 98), b = R(3, 9); return { eq: `${a} × ${b}`, answer: a * b, hint: `מְפָרְקִים: ${Math.floor(a / 10) * 10} × ${b} וְ־${a % 10} × ${b}, וּמְחַבְּרִים.` }; }
  if (d === 2) { const a = R(112, 489), b = R(2, 7); return { eq: `${a} × ${b}`, answer: a * b, hint: 'כֶּפֶל בִּמְאֻנָּךְ: יְחִידוֹת, עֲשָׂרוֹת, מֵאוֹת – וְלֹא לִשְׁכֹּחַ מָה שֶׁעוֹבֵר.' }; }
  const a = R(13, 68), b = R(12, 39); return { eq: `${a} × ${b}`, answer: a * b, hint: `${a} × ${b} = ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10}.` };
}
function g4_div(d) {
  const b = R(2, 9);
  if (d === 1) { const q = R(11, 24); return { eq: `${b * q} ÷ ${b}`, answer: q, hint: `מְפָרְקִים: ${b * 10} ÷ ${b} = 10, וּמָה שֶׁנִּשְׁאַר: ${b * q - b * 10} ÷ ${b}.` }; }
  if (d === 2) { const q = R(25, 140); return { eq: `${b * q} ÷ ${b}`, answer: q, hint: 'חִלּוּק אָרֹךְ: מִשְּׂמֹאל – כַּמָּה פְּעָמִים נִכְנָס, כּוֹפְלִים, מְחַסְּרִים וּמוֹרִידִים אֶת הַסִּפְרָה הַבָּאָה.' }; }
  const q = R(15, 99), r = R(1, b - 1); return { eq: `${b * q + r} ÷ ${b}`, ...choose(remTxt(q, r), [remTxt(q + 1, r), remTxt(q - 1, r), remTxt(q, 0)]), hint: `${b} × ${q} = ${b * q}. כַּמָּה נִשְׁאַר?` };
}
const RULE = { 2: 'סִפְרַת הַיְּחִידוֹת זוּגִית', 5: 'סִפְרַת הַיְּחִידוֹת 0 אוֹ 5', 10: 'סִפְרַת הַיְּחִידוֹת 0', 3: 'סְכוּם הַסְּפָרוֹת מִתְחַלֵּק בְּ־3', 9: 'סְכוּם הַסְּפָרוֹת מִתְחַלֵּק בְּ־9' };
function g4_divis(d) {
  const k = d === 1 ? pick([2, 5, 10]) : d === 2 ? 3 : pick([3, 9]);
  const yes = R(0, 1), n = yes ? k * R(12, 199) : (() => { let x; do { x = R(100, 999); } while (x % k === 0); return x; })();
  return { text: `הַאִם ${n} מִתְחַלֵּק בְּ־${k} (בְּלִי שְׁאֵרִית)?`, ...choose(n % k === 0 ? 'כֵּן' : 'לֹא', ['כֵּן', 'לֹא']), hint: `הַסִּימָן: ${RULE[k]}.`, yn: true };
}
function g4_fraceq(d) {
  const b = pick([2, 3, 4, 5]), a = R(1, b - 1), m = R(2, 4);
  if (d === 1) return { eq: `${frRaw(a, b)} = □/${b * m}`, missing: true, answer: a * m, hint: `הַמְּכַנֶּה גָּדַל פִּי ${m} – אָז גַּם הַמּוֹנֶה.` };
  if (d === 2) { const den = pick([5, 6, 7, 8, 9]), x = R(1, den - 1); let y = R(1, den - 1); if (y === x) y = x === 1 ? 2 : x - 1; return { eq: `${frRaw(x, den)} □ ${frRaw(y, den)}`, missing: true, q: 'אֵיזֶה סִימָן מַתְאִים?', ...choose(x > y ? '>' : '<', ['<', '>', '=']), sym: true, hint: 'אוֹתוֹ מְכַנֶּה – מִי שֶׁהַמּוֹנֶה שֶׁלּוֹ גָּדוֹל יוֹתֵר, גָּדוֹל יוֹתֵר.' }; }
  return { eq: `${frRaw(a * m, b * m)} = ?`, q: 'צַמְצֵם אֶת הַשֶּׁבֶר', ...choose(fr(a, b), [frRaw(a * m - 1 > 0 ? a * m - 1 : a * m + 1, b * m), frRaw(a, b * m), frRaw(a * m, b), frRaw(b, a)]), hint: `מְחַלְּקִים אֶת הַמּוֹנֶה וְאֶת הַמְּכַנֶּה בְּ־${m}.` };
}
function g4_fracadd(d) {
  const den = pick([5, 6, 7, 8, 9, 10]), a = R(1, den - 2), b = R(1, d === 3 ? den - 1 : den - 1 - a);
  if (d === 2 && a > b) return { eq: `${frRaw(a, den)} − ${frRaw(b, den)}`, ...choose(fr(a - b, den), [frRaw(a - b, den * 2), frRaw(a + b, den), frRaw(a - b + 1, den)]), hint: 'אוֹתוֹ מְכַנֶּה: מְחַסְּרִים רַק אֶת הַמּוֹנִים.' };
  return { eq: `${frRaw(a, den)} + ${frRaw(b, den)}`, ...choose(fr(a + b, den), [frRaw(a + b, den * 2), frRaw(a + b + 1, den), fr(a + b - 1, den), frRaw(a + b, den + den)]), hint: 'אוֹתוֹ מְכַנֶּה: מְחַבְּרִים רַק אֶת הַמּוֹנִים. הַמְּכַנֶּה נִשְׁאָר.' };
}
function g4_mixed(d) {
  const den = pick([2, 3, 4, 5, 6]), w = R(1, 4), n = R(1, den - 1);
  if (d <= 2) return { eq: `${frRaw(w * den + n, den)} = ?`, q: 'כְּתֹב כְּמִסְפָּר מְעֹרָב', ...choose(`${w} ${n}/${den}`, [`${w + 1} ${n}/${den}`, `${w} ${Math.max(1, (n + 1) % den)}/${den}`, `${w - 1 > 0 ? w - 1 : w + 2} ${n}/${den}`]), hint: `כַּמָּה פְּעָמִים ${den} נִכְנָס בְּ־${w * den + n}? זֶה הַשָּׁלֵם, וְהַשְּׁאֵרִית – הַמּוֹנֶה.` };
  return { eq: `${w} ${n}/${den} = □/${den}`, missing: true, answer: w * den + n, hint: `כָּל שָׁלֵם = ${den}/${den}. ${w} × ${den} + ${n}.` };
}
function g4_area(d) {
  const a = R(3, 12), b = R(2, 9);
  if (d === 1) return { text: `לְמַלְבֵּן אֹרֶךְ ${a} ס"מ וְרֹחַב ${b} ס"מ. מָה הַשֶּׁטַח שֶׁלּוֹ (בְּסַמ"ר)?`, answer: a * b, hint: 'שֶׁטַח מַלְבֵּן = אֹרֶךְ × רֹחַב.' };
  if (d === 2) return { text: `לְמַלְבֵּן אֹרֶךְ ${a} ס"מ וְרֹחַב ${b} ס"מ. מָה הַהֶקֵּף שֶׁלּוֹ (בְּס"מ)?`, answer: 2 * (a + b), hint: 'הֶקֵּף = סְכוּם כָּל הַצְּלָעוֹת: (אֹרֶךְ + רֹחַב) × 2.' };
  return R(0, 1) ? { text: `שֶׁטַח מַלְבֵּן הוּא ${a * b} סַמ"ר, וְהָאֹרֶךְ שֶׁלּוֹ ${a} ס"מ. מָה הָרֹחַב?`, answer: b, hint: `אֹרֶךְ × רֹחַב = שֶׁטַח, אָז ${a * b} ÷ ${a}.` } : { text: `לְרִבּוּעַ צֶלַע שֶׁל ${b} ס"מ. מָה הַשֶּׁטַח שֶׁלּוֹ?`, answer: b * b, hint: 'צֶלַע × צֶלַע.' };
}

/* ---------------- כיתה ה׳ ---------------- */
function g5_fracadd(d) {
  const pairs = d === 1 ? [[2, 4], [3, 6], [2, 6], [4, 8], [5, 10]] : [[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 8]];
  const [x, y] = pick(pairs), a = R(1, x - 1), b = R(1, y - 1), L = lcm(x, y), sum = a * L / x + b * L / y, sub = d === 3 && a * L / x > b * L / y;
  const v = sub ? a * L / x - b * L / y : sum;
  return { eq: `${frRaw(a, x)} ${sub ? '−' : '+'} ${frRaw(b, y)}`, ...choose(fr(v, L), [frRaw(sub ? Math.abs(a - b) || 1 : a + b, x + y), fr(v + 1, L), frRaw(sub ? Math.abs(a - b) || 1 : a + b, L)]), hint: `קֹדֶם מְכַנֶּה מְשֻׁתָּף: ${L}. ${frRaw(a, x)} = ${frRaw(a * L / x, L)}, ${frRaw(b, y)} = ${frRaw(b * L / y, L)}.` };
}
function g5_fracmul(d) {
  const den = pick([2, 3, 4, 5, 6, 8]), a = pick([...Array(den - 1)].map((_, i) => i + 1).filter(x => gcd(x, den) === 1));
  if (d <= 2) { const w = den * R(1, d === 1 ? 3 : 6); return { eq: `${frRaw(a, den)} × ${w}`, answer: a * w / den, hint: `${frRaw(a, den)} מִ־${w}: ${w} ÷ ${den} = ${w / den}, וְכָפוּל ${a}.` }; }
  const w = R(2, 7); return { eq: `${frRaw(a, den)} × ${w}`, ...choose(fr(a * w, den), [frRaw(a * w, den * w), frRaw(a, den * w), fr(a + w, den)]), hint: 'כּוֹפְלִים רַק אֶת הַמּוֹנֶה. אִם יוֹצֵא שֶׁבֶר גָּדוֹל מִשָּׁלֵם – הוֹפְכִים לְמִסְפָּר מְעֹרָב.' };
}
function g5_dec(d) {
  if (d === 1) { const a = R(1, 99) / 100, b = R(1, 9) / 10; return { eq: `${a} □ ${b}`, missing: true, q: 'אֵיזֶה סִימָן מַתְאִים?', ...choose(a > b ? '>' : a < b ? '<' : '=', ['<', '>', '=']), sym: true, hint: 'מַשְׁוִים קֹדֶם אֶת הָעֲשִׂירִיּוֹת (הַסִּפְרָה הָרִאשׁוֹנָה אַחֲרֵי הַנְּקֻדָּה).' }; }
  const p = d === 2 ? 1 : 2, a = R(11, 99 * (p === 2 ? 10 : 1)) / 10 ** p, b = R(1, 9 * (p === 2 ? 10 : 1)) / 10 ** p;
  return R(0, 1) ? { eq: `${a} + ${b}`, answer: dec(a + b, p), dec: true, hint: 'כּוֹתְבִים נְקֻדָּה מִתַּחַת לִנְקֻדָּה, וּמְחַבְּרִים כְּרָגִיל.' } : { eq: `${dec(a + b, p)} − ${b}`, answer: a, dec: true, hint: 'נְקֻדָּה מִתַּחַת לִנְקֻדָּה, וּמְחַסְּרִים כְּרָגִיל.' };
}
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
function g5_factors(d) {
  if (d === 1) { const p = pick(PRIMES.slice(2)), c = [pick([9, 15, 21, 25, 27, 33]), pick([12, 14, 16, 18, 20, 22]), pick([1, 35, 39, 49])]; return { text: 'אֵיזֶה מִסְפָּר רִאשׁוֹנִי? (מִתְחַלֵּק רַק בְּ־1 וּבְעַצְמוֹ)', ...choose(p, c), hint: 'בּוֹדְקִים: הַאִם יֵשׁ לוֹ עוֹד מְחַלֵּק – 2? 3? 5? 7?' }; }
  const pairs = [[4, 6], [6, 8], [3, 4], [6, 9], [4, 10], [8, 12], [10, 15], [6, 10]], [a, b] = pick(pairs);
  if (d === 2) return { text: `מָה הַכְּפוּלָה הַמְּשֻׁתֶּפֶת הַקְּטַנָּה בְּיוֹתֵר שֶׁל ${a} וְשֶׁל ${b}?`, answer: lcm(a, b), hint: `כּוֹתְבִים כְּפוּלוֹת שֶׁל ${b}: ${b}, ${2 * b}, ${3 * b}… הָרִאשׁוֹנָה שֶׁמִּתְחַלֶּקֶת גַּם בְּ־${a}.` };
  const m = pick([2, 3, 4, 6]), x = m * pick([2, 3, 5]), y = m * pick([7, 4, 5].filter(v => gcd(v, x / m) === 1)); return { text: `מָה הַמְּחַלֵּק הַמְּשֻׁתָּף הַגָּדוֹל בְּיוֹתֵר שֶׁל ${x} וְשֶׁל ${y}?`, answer: gcd(x, y), hint: `רוֹשְׁמִים אֶת הַמְּחַלְּקִים שֶׁל ${x}, וּבוֹדְקִים מִי הַגָּדוֹל שֶׁמְּחַלֵּק גַּם אֶת ${y}.` };
}
function g5_area(d) {
  const b = 2 * R(2, 9), h = R(3, 10);
  if (d === 1) return { text: `לְמַקְבִּילִית בָּסִיס ${b} ס"מ וְגֹבַהּ ${h} ס"מ. מָה הַשֶּׁטַח?`, answer: b * h, hint: 'שֶׁטַח מַקְבִּילִית = בָּסִיס × גֹּבַהּ.' };
  if (d === 2) return { text: `לִמְשֻׁלָּשׁ בָּסִיס ${b} ס"מ וְגֹבַהּ ${h} ס"מ. מָה הַשֶּׁטַח?`, answer: b * h / 2, hint: 'שֶׁטַח מְשֻׁלָּשׁ = בָּסִיס × גֹּבַהּ ÷ 2 (חֲצִי מַקְבִּילִית).' };
  const a = R(4, 9), c = R(2, a - 1); return { text: `לִמְשֻׁלָּשׁ יְשַׁר זָוִית נִצָּבִים שֶׁל ${2 * a} ס"מ וְ־${c} ס"מ. מָה הַשֶּׁטַח?`, answer: a * c, hint: 'בִּמְשֻׁלָּשׁ יְשַׁר זָוִית – נִצָּב אֶחָד הוּא הַבָּסִיס וְהַשֵּׁנִי הַגֹּבַהּ.' };
}

/* ---------------- כיתה ו׳ ---------------- */
function g6_decmul(d) {
  if (d === 1) { const a = R(11, 999) / 100, m = pick([10, 100]), mul = R(0, 1); return mul ? { eq: `${a} × ${m}`, answer: dec(a * m), dec: true, hint: `כֶּפֶל בְּ־${m}: הַנְּקֻדָּה זָזָה ${m === 10 ? 'מָקוֹם אֶחָד' : 'שְׁנֵי מְקוֹמוֹת'} יָמִינָה.` } : { eq: `${a} ÷ ${m}`, answer: dec(a / m, 4), dec: true, hint: `חִלּוּק בְּ־${m}: הַנְּקֻדָּה זָזָה ${m === 10 ? 'מָקוֹם אֶחָד' : 'שְׁנֵי מְקוֹמוֹת'} שְׂמֹאלָה.` }; }
  if (d === 2) { const a = R(11, 49) / 10, b = R(2, 9); return R(0, 1) ? { eq: `${a} × ${b}`, answer: dec(a * b), dec: true, hint: `מְחַשְּׁבִים ${Math.round(a * 10)} × ${b}, וְאָז מַחְזִירִים סִפְרָה אַחַת אַחֲרֵי הַנְּקֻדָּה.` } : { eq: `${dec(a * b)} ÷ ${b}`, answer: a, dec: true, hint: 'מְחַלְּקִים כְּרָגִיל, וְשׁוֹמְרִים אֶת הַנְּקֻדָּה בְּאוֹתוֹ מָקוֹם.' }; }
  const a = R(2, 9) / 10, b = R(2, 9) / 10; return { eq: `${a} × ${b}`, answer: dec(a * b), dec: true, hint: `${Math.round(a * 10)} × ${Math.round(b * 10)} = ${Math.round(a * b * 100)}, וּבַתּוֹצָאָה שְׁתֵּי סְפָרוֹת אַחֲרֵי הַנְּקֻדָּה.` };
}
function g6_pct(d) {
  if (d === 1) { const p = pick([10, 50, 25]), n = p === 25 ? 4 * R(3, 30) : p === 50 ? 2 * R(5, 60) : 10 * R(3, 50); return { text: `כַּמָּה זֶה ${p}% מִ־${n}?`, answer: n * p / 100, hint: p === 10 ? '10% = עֲשִׂירִית: מְחַלְּקִים בְּ־10.' : p === 50 ? '50% = חֲצִי.' : '25% = רֶבַע: מְחַלְּקִים בְּ־4.' }; }
  if (d === 2) { const p = pick([20, 30, 40, 75, 5]), n = 20 * R(2, 25); return { text: `כַּמָּה זֶה ${p}% מִ־${n}?`, answer: n * p / 100, hint: `קֹדֶם 1% אוֹ 10%: 10% מִ־${n} = ${n / 10}. וְעַכְשָׁו ${p}%.` }; }
  const price = 20 * R(3, 30), p = pick([10, 20, 25, 50]); return { text: `מְחִיר שֶׁל מִשְׂחָק: ${price} ₪. יֵשׁ הֲנָחָה שֶׁל ${p}%. כַּמָּה מְשַׁלְּמִים?`, answer: price - price * p / 100, hint: `קֹדֶם הַהֲנָחָה: ${p}% מִ־${price}. אַחַר כָּךְ מוֹרִידִים אוֹתָהּ מֵהַמְּחִיר.` };
}
function g6_ratio(d) {
  const a = R(1, 4), b = R(a + 1, 6), k = R(2, d === 1 ? 5 : 9);
  if (d === 3) return { text: `בַּכִּתָּה ${(a + b) * k} יְלָדִים. הַיַּחַס בֵּין בָּנִים לְבָנוֹת הוּא ${a}:${b}. כַּמָּה בָּנוֹת?`, answer: b * k, hint: `יֵשׁ ${a + b} חֲלָקִים. כָּל חֵלֶק = ${(a + b) * k} ÷ ${a + b}.` };
  return { text: `הַיַּחַס בֵּין כַּדּוּרִים אֲדֻמִּים לִכְחֻלִּים הוּא ${a}:${b}. יֵשׁ ${a * k} אֲדֻמִּים. כַּמָּה כְּחֻלִּים?`, answer: b * k, hint: `${a * k} ÷ ${a} = ${k}. אָז הַכְּחֻלִּים: ${b} × ${k}.` };
}
function g6_fracops(d) {
  const a = R(1, 4), b = R(a + 1, 6), c = R(1, 4), e = R(c + 1, 7);
  if (d <= 2) return { eq: `${frRaw(a, b)} × ${frRaw(c, e)}`, ...choose(fr(a * c, b * e), [fr(a + c, b + e), frRaw(a * c, b + e), fr(a * e, b * c)]), hint: 'מוֹנֶה כָּפוּל מוֹנֶה, מְכַנֶּה כָּפוּל מְכַנֶּה – וּמְצַמְצְמִים.' };
  return { eq: `${frRaw(a, b)} ÷ ${frRaw(c, e)}`, ...choose(fr(a * e, b * c), [fr(a * c, b * e), fr(b * c, a * e), fr(a + e, b + c)]), hint: 'חִלּוּק בְּשֶׁבֶר = כֶּפֶל בַּהוֹפְכִי שֶׁלּוֹ.' };
}
function g6_vol(d) {
  const a = R(2, d === 1 ? 5 : 10), b = R(2, d === 1 ? 5 : 8), c = R(2, 6);
  if (d === 3) return { text: `נֶפַח תֵּבָה הוּא ${a * b * c} סמ"ק. הָאֹרֶךְ ${a} ס"מ וְהָרֹחַב ${b} ס"מ. מָה הַגֹּבַהּ?`, answer: c, hint: `${a * b * c} ÷ (${a} × ${b}).` };
  return { text: `לְתֵבָה אֹרֶךְ ${a} ס"מ, רֹחַב ${b} ס"מ וְגֹבַהּ ${c} ס"מ. מָה הַנֶּפַח (בְּסמ"ק)?`, answer: a * b * c, hint: 'נֶפַח תֵּבָה = אֹרֶךְ × רֹחַב × גֹּבַהּ.' };
}
function g6_avg(d) {
  const n = d === 1 ? 3 : d === 2 ? 4 : 5, avg = R(d === 1 ? 4 : 20, d === 1 ? 20 : 90), xs = Array.from({ length: n }, () => avg);
  for (let i = 0; i < n - 1; i++) { const s = R(1, d === 1 ? 3 : 12); xs[i] += s; xs[i + 1] -= s; }
  return { text: `מָה הַמְּמֻצָּע שֶׁל הַמִּסְפָּרִים: ${shuffle(xs).join(', ')}?`, answer: avg, hint: `מְחַבְּרִים אֶת כֻּלָּם, וּמְחַלְּקִים בְּ־${n}.` };
}

/* ---------------- הנושאים לפי כיתה (הסדר = הסדר שבו לומדים) ---------------- */
export const MT = {
  g1_n100: { g: 1, name: 'מִסְפָּרִים עַד 100', gen: g1_n100 },
  g1_add20: { g: 1, name: 'חִבּוּר וְחִסּוּר עַד 20', gen: g1_add20 },
  g1_add100: { g: 1, name: 'חִבּוּר וְחִסּוּר עֲשָׂרוֹת עַד 100', gen: g1_add100 },
  g1_groups: { g: 1, name: 'כֶּפֶל וְחִלּוּק רִאשׁוֹנִים (עַד 20)', gen: g1_groups },
  g1_word: { g: 1, name: 'בְּעָיוֹת מִלּוּלִיּוֹת', gen: g1_word },
  g2_add100: { g: 2, name: 'חִבּוּר וְחִסּוּר עַד 100 עִם הֲמָרָה', gen: g2_add100 },
  g2_n1000: { g: 2, name: 'מִסְפָּרִים עַד 1,000', gen: d => placeProblem(d + 1) },
  g2_add1000: { g: 2, name: 'חִבּוּר וְחִסּוּר עַד 1,000', gen: g2_add1000 },
  g2_mul: { g: 2, name: 'כֶּפֶל: 2, 5, 10 (וְגַם 3, 4)', gen: g2_mul },
  g2_div: { g: 2, name: 'חִלּוּק לַחֲלָקִים שָׁוִים', gen: g2_div },
  g2_half: { g: 2, name: 'חֲצִי וָרֶבַע', gen: g2_half },
  g2_word: { g: 2, name: 'בְּעָיוֹת מִלּוּלִיּוֹת', gen: g2_word },
  g3_n10k: { g: 3, name: 'מִסְפָּרִים עַד 10,000', gen: g3_n10k },
  g3_add10k: { g: 3, name: 'חִבּוּר וְחִסּוּר בִּמְאֻנָּךְ', gen: g3_add10k },
  g3_times: { g: 3, name: 'לוּחַ הַכֶּפֶל', gen: g3_times },
  g3_mul: { g: 3, name: 'כֶּפֶל בְּ־10, בַּעֲשָׂרוֹת וּבְחַד־סִפְרָתִי', gen: g3_mul },
  g3_divr: { g: 3, name: 'חִלּוּק עִם שְׁאֵרִית', gen: g3_divr },
  g3_order: { g: 3, name: 'סֵדֶר פְּעֻלּוֹת', gen: g3_order },
  g3_frac: { g: 3, name: 'שְׁבָרִים פְּשׁוּטִים', gen: g3_frac },
  g3_word: { g: 3, name: 'בְּעָיוֹת דּוּ־שְׁלַבִּיּוֹת', gen: g3_word },
  g4_nbig: { g: 4, name: 'מִסְפָּרִים גְּדוֹלִים וְעִגּוּל', gen: g4_nbig },
  g4_mul: { g: 4, name: 'כֶּפֶל בִּמְאֻנָּךְ', gen: g4_mul },
  g4_div: { g: 4, name: 'חִלּוּק אָרֹךְ', gen: g4_div },
  g4_divis: { g: 4, name: 'סִימָנֵי הִתְחַלְּקוּת', gen: g4_divis },
  g4_fraceq: { g: 4, name: 'שְׁבָרִים שְׁקוּלִים וְהַשְׁוָאָה', gen: g4_fraceq },
  g4_fracadd: { g: 4, name: 'חִבּוּר וְחִסּוּר שְׁבָרִים (אוֹתוֹ מְכַנֶּה)', gen: g4_fracadd },
  g4_mixed: { g: 4, name: 'מִסְפָּרִים מְעֹרָבִים', gen: g4_mixed },
  g4_area: { g: 4, name: 'הֶקֵּף וְשֶׁטַח שֶׁל מַלְבֵּן', gen: g4_area },
  g5_fracadd: { g: 5, name: 'חִבּוּר וְחִסּוּר שְׁבָרִים (מְכַנִּים שׁוֹנִים)', gen: g5_fracadd },
  g5_fracmul: { g: 5, name: 'כֶּפֶל שֶׁבֶר בְּמִסְפָּר שָׁלֵם', gen: g5_fracmul },
  g5_dec: { g: 5, name: 'מִסְפָּרִים עֶשְׂרוֹנִיִּים', gen: g5_dec },
  g5_factors: { g: 5, name: 'רִאשׁוֹנִיִּים, מְחַלְּקִים וּכְפוּלוֹת', gen: g5_factors },
  g5_area: { g: 5, name: 'שֶׁטַח מְשֻׁלָּשׁ וּמַקְבִּילִית', gen: g5_area },
  g5_avg: { g: 5, name: 'מְמֻצָּע', gen: g6_avg },
  g6_decmul: { g: 6, name: 'כֶּפֶל וְחִלּוּק עֶשְׂרוֹנִיִּים', gen: g6_decmul },
  g6_pct: { g: 6, name: 'אֲחוּזִים', gen: g6_pct },
  g6_ratio: { g: 6, name: 'יַחַס', gen: g6_ratio },
  g6_fracops: { g: 6, name: 'כֶּפֶל וְחִלּוּק שְׁבָרִים', gen: g6_fracops },
  g6_vol: { g: 6, name: 'נֶפַח תֵּבָה', gen: g6_vol },
};
/* 🗓️ מתי בשנה לומדים כל נושא (0 = ספטמבר, 1 = סוף השנה) – כדי שבתחילת כיתה ג' לא יקבל את מה שלומדים בסוף ג' */
export const WHEN = {
  g1_add20: 0, g1_word: .15, g1_n100: .4, g1_add100: .65, g1_groups: .8,
  g2_add100: 0, g2_n1000: .25, g2_word: .3, g2_add1000: .45, g2_mul: .55, g2_div: .7, g2_half: .8,
  g3_n10k: 0, g3_times: .05, g3_add10k: .15, g3_word: .3, g3_mul: .4, g3_divr: .55, g3_order: .65, g3_frac: .8,
  g4_nbig: 0, g4_mul: .2, g4_div: .35, g4_divis: .45, g4_fraceq: .55, g4_fracadd: .7, g4_mixed: .8, g4_area: .9,
  g5_fracadd: 0, g5_fracmul: .25, g5_factors: .35, g5_dec: .5, g5_area: .7, g5_avg: .85,
  g6_fracops: 0, g6_decmul: .2, g6_ratio: .4, g6_pct: .55, g6_vol: .8,
};
export const topicsOf = g => Object.keys(MT).filter(k => MT[k].g === g).sort((a, b) => (WHEN[a] ?? 0) - (WHEN[b] ?? 0));
export const clampGrade = g => Math.max(1, Math.min(6, +g || 3));
/** איפה אנחנו בשנת הלימודים: 1 בספטמבר = 0, 20 ביוני = 1. בחופש הגדול – סוף השנה */
export function yearPos(d = new Date()) {
  const m = d.getMonth(); if (m === 6 || m === 7) return 1;
  const y = m >= 8 ? d.getFullYear() : d.getFullYear() - 1, start = new Date(y, 8, 1), end = new Date(y + 1, 5, 20);
  return Math.max(0, Math.min(1, (d - start) / (end - start)));
}
export const yearLabel = p => (p < .34 ? 'תחילת' : p < .67 ? 'אמצע' : 'סוף');
/** הנושא כבר נלמד בכיתה (בערך) עד עכשיו? */
export const expectedNow = (id, pos = yearPos()) => (WHEN[id] ?? 0) <= pos + .08;

/* ---------------- מעקב ובחירה ---------------- */
export const currState = S => (S.curr = S.curr && S.curr.t ? S.curr : { t: {} });
const st = (C, id) => C.t[id] || { n: 0, ok: 0, w: [], lv: 1 };
const rate = s => (s.w.length ? s.w.reduce((a, b) => a + b, 0) / s.w.length : 0);
/** 'new' | 'practice' | 'good' (שולט: 6+ תשובות אחרונות, 80%+, וכבר לא ברמה הקלה) */
export function topicStatus(C, id) { const s = st(C, id); return !s.n ? 'new' : s.w.length >= 6 && rate(s) >= 0.8 && (s.lv ?? 2) >= 2 ? 'good' : 'practice'; }
/** 📈 רמה לכל נושא – מתחילים תמיד בקל (1), עולים לאט: 4 הצלחות ברצף → רמה 2, עוד 5 → רמה 3. שתי טעויות ברצף → יורדים */
export const topicLevel = (C, id) => Math.max(1, Math.min(3, st(C, id).lv || 1));
/** תשובה בנושא. מחזיר 'mastered' כשהנושא עבר עכשיו ל"שולט" */
export function noteMath(C, id, first) {
  if (!MT[id]) return null;
  const before = topicStatus(C, id), s = (C.t[id] = { ...st(C, id) }); if (!s.lv) s.lv = s.w.length >= 6 && rate(s) >= 0.8 ? 2 : 1;   // נתונים ישנים: מי שכבר שלט – נשאר שולט
  s.n++; if (first) s.ok++; s.w = [...s.w, first ? 1 : 0].slice(-8); s.at = Date.now();
  if (first) { s.run = (s.run || 0) + 1; s.miss = 0; if (s.lv < 3 && s.run >= (s.lv === 1 ? 4 : 5)) { s.lv++; s.run = 0; } }
  else { s.run = 0; s.miss = (s.miss || 0) + 1; if (s.miss >= 2 && s.lv > 1) { s.lv--; s.miss = 0; } }
  return before !== 'good' && topicStatus(C, id) === 'good' ? 'mastered' : null;
}
/** סוף סבב: סבב קשה (2 ומטה) → הסבב הבא מתחיל בקל, עם יותר חזרה על מה שכבר מצליח */
export function noteRound(C, score) { C.soft = score <= 2 ? 2 : Math.max(0, (C.soft || 0) - 1); }
export function gradeProgress(C, g, pos = yearPos()) {
  const ts = topicsOf(clampGrade(g)), exp = ts.filter(id => expectedNow(id, pos) || topicStatus(C, id) !== 'new');
  return { done: ts.filter(id => topicStatus(C, id) === 'good').length, all: ts.length, now: exp.length };
}
/** הנושאים לעבוד עליהם, לפי הסדר:
    1. מה שההורה סימן ("לומדים עכשיו בכיתה")
    2. בתחילת השנה – חזרה על הנושאים של סוף השנה הקודמת שעוד לא יושבים
    3. הנושאים של הכיתה שכבר נלמדו עד עכשיו בשנה ועוד לא בשליטה
    4. ורק אז – נושאים שעוד לא הגיעו אליהם בכיתה (מתקדם) */
export function frontier(C, g, now, pos = yearPos()) {
  const G = clampGrade(g), ts = topicsOf(G), open = id => topicStatus(C, id) !== 'good';
  const warm = pos < .2 && G > 1 ? topicsOf(G - 1).filter(id => (WHEN[id] ?? 0) >= .5 && open(id) && ((C.t[id] || {}).n || 0) < 12).slice(-2) : [];
  const cur = ts.filter(id => expectedNow(id, pos) && open(id)), ahead = ts.filter(id => !expectedNow(id, pos) && open(id));
  return [...new Set([...(now && MT[now] && open(now) ? [now] : []), ...warm, ...cur, ...ahead])];
}
const answered = C => Object.values(C.t).reduce((a, s) => a + (s.n || 0), 0);
/** סבב של n תרגילים. מתחילים בהצלחה: הילד חדש או שהסבב הקודם היה קשה → יותר חזרה על מה שקל לו, ותרגיל חדש אחד–שניים */
export function roundTopics(C, g, n = 5, now, pos = yearPos()) {
  const G = clampGrade(g), fr0 = frontier(C, G, now, pos), ts = topicsOf(G), done = [...ts, ...(G > 1 ? topicsOf(G - 1) : [])].filter(id => topicStatus(C, id) === 'good');
  const prev = G > 1 ? topicsOf(G - 1) : [], easy = done.length ? done : prev.length ? prev.slice(0, 3) : [fr0[0] || ts[0]];
  const main = fr0.length ? fr0.slice(0, 2) : ts.filter(id => expectedNow(id, pos));
  const soft = answered(C) < 10 || (C.soft || 0) > 0;
  const out = [];
  if (soft) { for (let i = 0; i < n; i++) out.push(i < 2 ? main[0] || ts[0] : pick(easy)); return shuffle(out); }
  for (let i = 0; i < n - 1; i++) out.push(i < 2 || main.length < 2 ? main[0] : main[i % main.length]);
  if (fr0[2]) out[n - 2] = fr0[2];                                              // הצצה לנושא הבא
  out.push(done.length && R(0, 1) ? pick(done) : prev.length ? pick(prev) : pick(main));   // חזרה
  return shuffle(out);
}
export function topicProblem(C, id) {
  const T = MT[id], p = T.gen(topicLevel(C, id));
  return { hint: 'קְרָא שׁוּב לְאַט, וְחַשֵּׁב שָׁלָב אַחֲרֵי שָׁלָב.', ...p, topic: id };
}
/** תרגיל אחד לפרק: מהנושא הפתוח של הכיתה (בתוך סיפור – תמיד ברמה הקלה של הנושא, כדי לא לשבור את הקצב) */
export function episodeProblem(C, g, now) { const f = frontier(C, g, now); const id = f[0] || pick(topicsOf(clampGrade(g))); return { hint: 'קְרָא שׁוּב לְאַט, וְחַשֵּׁב שָׁלָב אַחֲרֵי שָׁלָב.', ...MT[id].gen(Math.max(1, topicLevel(C, id) - 1)), topic: id }; }
export const answerOk = (q, val) => (q.opts ? val === q.answer : q.dec ? Math.abs(parseFloat(val) - q.answer) < 1e-6 : +val === q.answer);
/** שמות הנושאים לאזור ההורים – בכתיב מלא (בלי ניקוד) */
export const MT_PARENT = {
  g1_n100: 'מספרים עד 100', g1_add20: 'חיבור וחיסור עד 20', g1_add100: 'חיבור וחיסור עשרות עד 100', g1_groups: 'כפל וחילוק ראשונים (עד 20)', g1_word: 'בעיות מילוליות',
  g2_add100: 'חיבור וחיסור עד 100 עם המרה', g2_n1000: 'מספרים עד 1,000', g2_add1000: 'חיבור וחיסור עד 1,000 (במאונך)', g2_mul: 'כפל: 2, 5, 10 (וגם 3, 4)', g2_div: 'חילוק לחלקים שווים', g2_half: 'חצי ורבע', g2_word: 'בעיות מילוליות',
  g3_n10k: 'מספרים עד 10,000', g3_add10k: 'חיבור וחיסור במאונך', g3_times: 'לוח הכפל – הושלם וגובש', g3_mul: 'כפל ב־10, בעשרות ובחד־ספרתי', g3_divr: 'חילוק עם שארית', g3_order: 'סדר פעולות', g3_frac: 'שברים פשוטים', g3_word: 'בעיות דו־שלביות',
  g4_nbig: 'מספרים עד מיליון ועיגול', g4_mul: 'כפל במאונך (גם דו־ספרתי)', g4_div: 'חילוק ארוך', g4_divis: 'סימני התחלקות', g4_fraceq: 'שברים שקולים והשוואה', g4_fracadd: 'חיבור וחיסור שברים (אותו מכנה)', g4_mixed: 'מספרים מעורבים', g4_area: 'היקף ושטח של מלבן',
  g5_fracadd: 'חיבור וחיסור שברים (מכנים שונים)', g5_fracmul: 'כפל שבר במספר שלם', g5_dec: 'מספרים עשרוניים', g5_factors: 'ראשוניים, מחלקים וכפולות', g5_area: 'שטח משולש ומקבילית', g5_avg: 'ממוצע',
  g6_decmul: 'כפל וחילוק עשרוניים', g6_pct: 'אחוזים', g6_ratio: 'יחס', g6_fracops: 'כפל וחילוק שברים', g6_vol: 'נפח תיבה',
};
