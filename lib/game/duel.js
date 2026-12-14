/* ⚡ זירת הדו־קרב: ילד מול יריב (בוט עם שם ודמות) – מי עונה נכון ראשון.
   השאלות הן מה שלומדים עכשיו: לוח הכפל והחילוק, סדר פעולות, מספרים עד 1,000, ושאלות על הפרקים שכבר קרא.
   בגן: ספירה, איזה מספר גדול יותר, מה בא אחרי, חיבור קטן, ואיפה האות. הבוט מתאים את עצמו לילד (רמה 1–5). */
import { orderProblem, placeProblem } from './practice.js';
import { planToday, currentTable } from './times.js';

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** 3 תשובות מספריות: הנכונה + שתי טעויות "קרובות" (בלי כפילויות, בלי שליליים) */
export function numOptions(ans, alts, n = 3) {
  const set = new Set([ans]);
  for (const x of alts) if (Number.isInteger(x) && x >= 0 && x !== ans && set.size < n) set.add(x);
  let k = 1; while (set.size < n) { const x = ans + (k % 2 ? k : -k) * (ans > 20 ? 10 : 1); if (x >= 0) set.add(x); k++; }
  const options = shuffle([...set]);
  return { options: options.map(String), answer: options.indexOf(ans) };
}

/** חישוב "משמאל לימין" – הטעות הנפוצה בסדר פעולות (משמש כתשובה מטעה) */
function leftToRight(eq) {
  const t = eq.replace(/[()]/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').split(/\s+/);
  let v = +t[0];
  for (let i = 1; i < t.length; i += 2) { const o = t[i], n = +t[i + 1]; v = o === '+' ? v + n : o === '-' ? v - n : o === '*' ? v * n : v / n; }
  return Number.isInteger(v) ? v : null;
}

/** תרגיל כפל/חילוק. hard (רמת יריב 1–9): מרמה 4 – גם "כמה חסר?" (7 × ? = 56), מרמה 5 – 4 תשובות */
export function timesQ(T, hard = 3) {
  // ⚡ מהירות רק אחרי דיוק: בזירה שואלים קודם תרגילים שכבר יושבים (נענו נכון פעמיים ברצף)
  const p = planToday(), facts = (T && T.facts) || {};
  const known = Object.keys(facts).filter(k => (facts[k].streak || 0) >= 2).map(k => k.split('x').map(Number)).filter(([x, y]) => x >= 2 && y >= 2 && (!p || p.t.includes(x) || p.t.includes(y)));
  let t, b;
  if (known.length >= 6 && Math.random() < .8) { const [x, y] = pick(known); [t, b] = Math.random() < .5 ? [x, y] : [y, x]; }
  else { t = p ? pick(p.t) : currentTable(T) || R(2, 9); b = R(2, 10); }
  const no = hard >= 5 ? 4 : 3;
  const r = Math.random();
  if (hard >= 4 && r < .25) return { kind: 'miss', eq: `${t} × ? = ${t * b}`, noEq: true, ...numOptions(b, [b + 1, b - 1, b + 2, t], no) };
  if (r < .55 && r >= .25 || (hard < 4 && r < .35)) return { kind: 'div', eq: `${t * b} ÷ ${t}`, ...numOptions(b, [b + 1, b - 1, t, b + 2], no) };
  const [x, y] = Math.random() < .5 ? [t, b] : [b, t];
  return { kind: 'times', eq: `${x} × ${y}`, ...numOptions(t * b, [t * b + t, t * b - t, (t + 1) * b - 1, t * b + 1], no) };
}
function ordQ(lv, no = 3) {
  const p = orderProblem(lv), w = leftToRight(p.eq);
  return { kind: 'ord', eq: p.eq, ...numOptions(p.answer, [w, p.answer + 2, p.answer - 3, p.answer + 10], no) };
}
function pvQ(lv, no = 3) {
  const p = placeProblem(lv);
  const alts = p.digit ? [p.answer + 1, p.answer - 1, (p.answer + 5) % 10] : [p.answer + 10, p.answer - 10, p.answer + 1, p.answer - 1, p.answer + 100];
  return { kind: 'pv', q: p.text, eq: p.eq, ...numOptions(p.answer, alts, no) };
}
/** שאלת סיפור מהפרקים שכבר קרא (quiz של הפרק) – 3 תשובות */
export function storyQ(item, no = 3) {
  const opts = item.options.map((o, i) => ({ o, ok: i === item.answer }));
  const right = opts.find(x => x.ok), wrong = shuffle(opts.filter(x => !x.ok)).slice(0, no - 1);
  const options = shuffle([right, ...wrong]);
  return { kind: 'story', q: item.q, options: options.map(x => x.o), answer: options.findIndex(x => x.ok) };
}

/** שאלות לגור: 10 שאלות (אפשר פחות – n), מעורב – בלי אותו תרגיל פעמיים (גם לא 4×7 ו־7×4), ושאלות סיפור שלא היו בדו־קרבות האחרונים.
    hard = רמת היריב (1–9): ככל שהיא עולה – יותר תשובות לבחירה, סדר פעולות ומספרים קשים יותר, ו"כמה חסר?" */
const plainQ = s => String(s || '').replace(/[\u0591-\u05C7]/g, '').trim();
export function duelQuestions(T, lv, storyPool = [], seen = [], o = {}) {
  const n = o.n || 10, hard = o.hard || 3, no = hard >= 5 ? 4 : 3, olv = Math.max(3, Math.min(5, lv + (hard >= 6 ? 1 : 0)));
  const valid = storyPool.filter(s => s && s.q && Array.isArray(s.options) && s.options.length >= 2 && Number.isInteger(s.answer));
  const uniq = valid.filter((s, i) => valid.findIndex(x => plainQ(x.q) === plainQ(s.q)) === i);
  const fresh = uniq.filter(s => !seen.includes(plainQ(s.q)));
  const stories = [...shuffle(fresh), ...shuffle(uniq.filter(s => !fresh.includes(s)))].slice(0, Math.round(n * .3));
  const used = new Set(), qs = [];
  const keyOf = q => q.kind === 'times' ? 'm' + q.eq.split(' × ').map(Number).sort((a, b) => a - b).join('x') : q.eq || q.q;
  const add = make => { let q; for (let k = 0; k < 12; k++) { q = make(); if (!used.has(keyOf(q))) break; } used.add(keyOf(q)); qs.push(q); };
  const nt = Math.max(2, Math.round(n * .4));
  for (let k = 0; k < nt; k++) add(() => timesQ(T, hard));
  add(() => ordQ(olv, no)); if (n >= 7) add(() => pvQ(olv, no));
  stories.forEach(s => qs.push(storyQ(s, Math.min(no, s.options.length))));
  while (qs.length < n) add(() => Math.random() < .55 ? timesQ(T, hard) : ordQ(olv, no));
  return shuffle(qs).slice(0, n);
}

/* ---------- בגן ---------- */
const OBJ = ['🍎', '⭐', '🐟', '🎈', '🍓', '🐞', '🌸', '🚗'];
export function kidsDuelQuestions(k) {
  const mx = Math.max(5, Math.min(10, (k && k.mlv || 3) * 2)), letters = (k && k.letters && k.letters.length >= 2 ? k.letters : ['מ', 'א', 'ב']);
  const make = [
    () => { const n = R(2, mx), e = pick(OBJ); return { kind: 'count', show: e.repeat(n), say: `כַּמָּה ${e === '⭐' ? 'כּוֹכָבִים' : 'יֵשׁ'}?`, ...numOptions(n, [n + 1, n - 1, n + 2]) }; },
    () => { let a = R(1, mx), b = R(1, mx); while (a === b) b = R(1, mx); const options = shuffle([a, b]);
      return { kind: 'more', say: 'אֵיזֶה מִסְפָּר גָּדוֹל יוֹתֵר?', options: options.map(String), answer: options.indexOf(Math.max(a, b)) }; },
    () => { const n = R(1, mx - 1); return { kind: 'next', show: `${n} ➜ ?`, say: `מָה בָּא אַחֲרֵי ${n}?`, ...numOptions(n + 1, [n - 1, n + 2, n]) }; },
    () => { const a = R(1, 4), b = R(1, Math.min(5, mx - a)), e = pick(OBJ); return { kind: 'add', show: `${e.repeat(a)} ➕ ${e.repeat(b)}`, say: 'כַּמָּה יֵשׁ בְּיַחַד?', ...numOptions(a + b, [a + b + 1, a + b - 1, a]) }; },
    () => { const l = pick(letters), others = shuffle(letters.filter(x => x !== l).concat(['ש', 'ר', 'ת', 'ד'].filter(x => !letters.includes(x)))).slice(0, 2);
      const options = shuffle([l, ...others]); return { kind: 'letter', say: `אֵיפֹה הָאוֹת ${l}?`, letter: l, options, answer: options.indexOf(l) }; },
  ];
  return Array.from({ length: 6 }, (_, i) => make[i % make.length]()).sort(() => Math.random() - .5);
}

/* ---------- היריב ---------- */
/** כמה שניות לוקח ליריב לענות, ובאיזה סיכוי הוא צודק. רמה 1 (קל) עד 9 (קשה) – גם שברים (3.6). לשאלה ארוכה – יותר זמן קריאה */
const lerp = (arr, lv) => { const x = Math.max(1, Math.min(arr.length, lv)) - 1, i = Math.floor(x), f = x - i; return arr[i] + ((arr[i + 1] ?? arr[i]) - arr[i]) * f; };
export function botPlan(lv, q, kids) {
  // עדיף איטי מדי ומאיץ כשהוא מצליח – ולא הפוך (בקשת ההורה): גם ברמות הגבוהות היריב לא "בורח"
  const base = kids ? lerp([10, 8.5, 7.2, 6.2, 5.4], lv) : lerp([13, 11.5, 10.2, 9, 8, 7.1, 6.3, 5.6, 5], lv);
  const acc = kids ? lerp([0.6, 0.68, 0.75, 0.82, 0.88], lv) : lerp([0.56, 0.62, 0.68, 0.74, 0.8, 0.85, 0.89, 0.92, 0.95], lv);
  const read = q.q ? Math.min(6, String(q.q).replace(/<[^>]+>/g, '').length * 0.045) : 0;
  return { ms: Math.round((base + read + Math.random() * 1.6 - .8) * 1000), right: Math.random() < acc };
}
/** היריב לפי הרמה: רמה נמוכה – יריבים "חלשים", רמה גבוהה – החזקים */
export function pickDuelRival(RIVALS, lv, myName = '') {
  const pool = RIVALS.filter(r => r.name.replace(/[֑-ׇ]/g, '') !== String(myName).replace(/[֑-ׇ]/g, ''));
  const i = Math.round((5 - Math.max(1, Math.min(5, lv))) / 4 * (pool.length - 3));
  return pick(pool.slice(i, i + 3));
}
