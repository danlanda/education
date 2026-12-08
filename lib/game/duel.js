/* ⚡ זירת הדו־קרב: ילד מול יריב (בוט עם שם ודמות) – מי עונה נכון ראשון.
   השאלות הן מה שלומדים עכשיו: לוח הכפל והחילוק, סדר פעולות, מספרים עד 1,000, ושאלות על הפרקים שכבר קרא.
   בגן: ספירה, איזה מספר גדול יותר, מה בא אחרי, חיבור קטן, ואיפה האות. הבוט מתאים את עצמו לילד (רמה 1–5). */
import { orderProblem, placeProblem } from './practice.js';
import { planToday, currentTable } from './times.js';

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** 3 תשובות מספריות: הנכונה + שתי טעויות "קרובות" (בלי כפילויות, בלי שליליים) */
export function numOptions(ans, alts) {
  const set = new Set([ans]);
  for (const x of alts) if (Number.isInteger(x) && x >= 0 && x !== ans && set.size < 3) set.add(x);
  let k = 1; while (set.size < 3) { const x = ans + (k % 2 ? k : -k) * (ans > 20 ? 10 : 1); if (x >= 0) set.add(x); k++; }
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

function timesQ(T) {
  const p = planToday(), t = p ? pick(p.t) : currentTable(T) || R(2, 9), b = R(2, 10);
  if (Math.random() < .35) return { kind: 'div', eq: `${t * b} ÷ ${t}`, ...numOptions(b, [b + 1, b - 1, t]) };
  const [x, y] = Math.random() < .5 ? [t, b] : [b, t];
  return { kind: 'times', eq: `${x} × ${y}`, ...numOptions(t * b, [t * b + t, t * b - t, (t + 1) * b - 1, t * b + 1]) };
}
function ordQ(lv) {
  const p = orderProblem(lv), w = leftToRight(p.eq);
  return { kind: 'ord', eq: p.eq, ...numOptions(p.answer, [w, p.answer + 2, p.answer - 3]) };
}
function pvQ(lv) {
  const p = placeProblem(lv);
  const alts = p.digit ? [p.answer + 1, p.answer - 1, (p.answer + 5) % 10] : [p.answer + 10, p.answer - 10, p.answer + 1, p.answer - 1, p.answer + 100];
  return { kind: 'pv', q: p.text, eq: p.eq, ...numOptions(p.answer, alts) };
}
/** שאלת סיפור מהפרקים שכבר קרא (quiz של הפרק) – 3 תשובות */
function storyQ(item) {
  const opts = item.options.map((o, i) => ({ o, ok: i === item.answer }));
  const right = opts.find(x => x.ok), wrong = shuffle(opts.filter(x => !x.ok)).slice(0, 2);
  const options = shuffle([right, ...wrong]);
  return { kind: 'story', q: item.q, options: options.map(x => x.o), answer: options.findIndex(x => x.ok) };
}

/** שאלות לגור: 7 שאלות, מעורב – בלי אותו תרגיל פעמיים (גם לא 4×7 ו־7×4), ושאלות סיפור שלא היו בדו־קרבות האחרונים */
const plainQ = s => String(s || '').replace(/[\u0591-\u05C7]/g, '').trim();
export function duelQuestions(T, lv, storyPool = [], seen = []) {
  const valid = storyPool.filter(s => s && s.q && Array.isArray(s.options) && s.options.length >= 2 && Number.isInteger(s.answer));
  const uniq = valid.filter((s, i) => valid.findIndex(x => plainQ(x.q) === plainQ(s.q)) === i);
  const fresh = uniq.filter(s => !seen.includes(plainQ(s.q)));
  const stories = [...shuffle(fresh), ...shuffle(uniq.filter(s => !fresh.includes(s)))].slice(0, 2);
  const used = new Set(), qs = [];
  const keyOf = q => q.kind === 'times' ? 'm' + q.eq.split(' × ').map(Number).sort((a, b) => a - b).join('x') : q.eq || q.q;
  const add = make => { let q; for (let k = 0; k < 12; k++) { q = make(); if (!used.has(keyOf(q))) break; } used.add(keyOf(q)); qs.push(q); };
  add(() => timesQ(T)); add(() => timesQ(T)); add(() => timesQ(T)); add(() => ordQ(Math.max(3, lv))); add(() => pvQ(Math.max(3, lv)));
  stories.forEach(s => qs.push(storyQ(s)));
  while (qs.length < 7) add(() => Math.random() < .5 ? timesQ(T) : ordQ(Math.max(3, lv)));
  return shuffle(qs).slice(0, 7);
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
/** כמה שניות לוקח ליריב לענות, ובאיזה סיכוי הוא צודק. רמה 1 (קל) עד 5 (קשה). לשאלה ארוכה – יותר זמן קריאה */
export function botPlan(lv, q, kids) {
  const L = Math.max(1, Math.min(5, lv)), base = (kids ? [10, 8.5, 7.2, 6.2, 5.4] : [9, 7.6, 6.5, 5.6, 4.8])[L - 1];
  const read = q.q ? Math.min(6, q.q.length * 0.045) : 0;
  return { ms: Math.round((base + read + Math.random() * 1.6 - .8) * 1000), right: Math.random() < [0.6, 0.68, 0.75, 0.82, 0.88][L - 1] };
}
/** היריב לפי הרמה: רמה נמוכה – יריבים "חלשים", רמה גבוהה – החזקים */
export function pickDuelRival(RIVALS, lv, myName = '') {
  const pool = RIVALS.filter(r => r.name.replace(/[֑-ׇ]/g, '') !== String(myName).replace(/[֑-ׇ]/g, ''));
  const i = Math.round((5 - Math.max(1, Math.min(5, lv))) / 4 * (pool.length - 3));
  return pick(pool.slice(i, i + 3));
}
