/* ✖️ לוח הכפל: מתאמנים לוח אחרי לוח (בסדר שמקובל ללמד: 1, 10, 2, 5, 3, 4, 9, 6, 7, 8).
   כל תרגיל (למשל 3×4 = 4×3) נזכר: כמה פעמים נשאל, ורצף תשובות נכונות בניסיון ראשון.
   תרגיל "יושב" כשיש לו רצף של 2. לוח חדש נפתח כש־8 מתוך 10 התרגילים של הלוח הנוכחי יושבים.
   בכל סבב: רוב התרגילים מהלוח הנוכחי, ועוד חזרה על תרגילים מלוחות קודמים (קודם החלשים). */

export const TABLE_ORDER = [1, 10, 2, 5, 3, 4, 9, 6, 7, 8];
export const factKey = (a, b) => (a <= b ? `${a}x${b}` : `${b}x${a}`);
export const isKnown = f => !!f && f.streak >= 2;

export function timesState(S) {
  if (!S.times) S.times = { facts: {}, at: 2, rounds: 0 };   // מתחילים מלוח ה־2 (1 ו־10 קלים, נבדקים בחזרות)
  return S.times;
}
/* 📅 תוכנית התרגול לחופשת חנוכה (לפי המורה): בכל יום כפולה אחרת, כולל חילוק. מבדק לוח הכפל ביום שלישי 15.12.
   קודם 9 ו־7 (מה שלמדו השבוע בכיתה), אחר כך שאר הלוחות, ובסוף ימי חזרה ומבדק ניסיון. */
export const TEST_DAY = '2026-12-15';
export const PLAN = [
  { d: '2026-12-04', t: [9] }, { d: '2026-12-05', t: [7] }, { d: '2026-12-06', t: [6] },
  { d: '2026-12-07', t: [8] }, { d: '2026-12-08', t: [4] }, { d: '2026-12-09', t: [3] },
  { d: '2026-12-10', t: [2, 5] }, { d: '2026-12-11', t: [10, 9, 7] },
  { d: '2026-12-12', t: [6, 7, 8, 9], review: 'הַלּוּחוֹת הַקָּשִׁים' }, { d: '2026-12-13', t: [3, 4, 6, 8], review: 'חֲזָרָה' },
  { d: '2026-12-14', t: [2, 3, 4, 5, 6, 7, 8, 9, 10], review: 'מִבְדָּק נִסָּיוֹן' }, { d: TEST_DAY, t: [2, 3, 4, 5, 6, 7, 8, 9, 10], review: 'חִמּוּם לִפְנֵי הַמִּבְדָּק' },
];
export const dayKey = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export const planToday = (now = new Date()) => PLAN.find(p => p.d === dayKey(now)) || null;
/** שם קצר ללוח של היום: "9" / "2 וְ־5" / "חֲזָרָה" */
export const planLabel = p => p.review ? p.review : p.t.length === 1 ? `${p.t[0]}` : p.t.slice(0, -1).join(', ') + ' וְ־' + p.t[p.t.length - 1];
export const currentTable = T => { const p = planToday(); return p ? p.t[0] : TABLE_ORDER[Math.min(T.at, TABLE_ORDER.length - 1)]; };
export const tableMastery = (T, t) => { let m = 0; for (let b = 1; b <= 10; b++) if (isKnown(T.facts[factKey(t, b)])) m++; return m / 10; };
/** כמה מתוך 100 התרגילים (10×10) כבר יושבים */
export function knownCount(T) { let m = 0; for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) if (isKnown(T.facts[factKey(a, b)])) m++; return m; }

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** סבב של n תרגילים: ~5 מהלוח הנוכחי (קודם מה שעוד לא יושב), והשאר חזרה מלוחות שכבר נפתחו */
export function makeRound(T, n = 8) {
  const plan = planToday();
  if (plan) return planRound(T, plan, n);
  const t = currentTable(T), out = [], seen = new Set();
  const add = (a, b) => { const k = factKey(a, b); if (seen.has(k) || out.length >= n) return; seen.add(k); out.push(Math.random() < .5 ? { a, b } : { a: b, b: a }); };
  const cur = shuffle([...Array(10)].map((_, i) => i + 1)).sort((x, y) => (isKnown(T.facts[factKey(t, x)]) ? 1 : 0) - (isKnown(T.facts[factKey(t, y)]) ? 1 : 0));
  cur.slice(0, Math.min(5, n)).forEach(b => add(t, b));
  const prev = TABLE_ORDER.slice(0, Math.min(T.at, TABLE_ORDER.length - 1));
  const pool = [];
  for (const p of prev) for (let b = 1; b <= 10; b++) { const f = T.facts[factKey(p, b)]; pool.push({ a: p, b, w: !f ? 2 : isKnown(f) ? (f.due && f.due <= Date.now() ? 1.5 : 0.5) : 3 + (f.n - f.ok) }); }
  pool.sort((x, y) => y.w - x.w + (Math.random() - .5) * 2);
  for (const q of pool) add(q.a, q.b);
  for (const b of cur) add(t, b);   // אם אין מספיק חזרות – עוד מהלוח הנוכחי
  // ➗ חילוק: 2 תרגילים הפוכים מתרגילים שכבר יושבים (או מהלוח הנוכחי), למשל 24 ÷ 4
  const known = []; for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) if (isKnown(T.facts[factKey(a, b)])) known.push({ a, b });
  const src = known.length >= 3 ? known : [...Array(9)].map((_, i) => ({ a: t === 1 ? 2 : t, b: i + 2 }));
  shuffle(src).slice(0, Math.min(2, Math.max(0, n - 6))).forEach((q, k) => { out[out.length - 1 - k] = { a: q.a, b: q.b, div: true }; });
  return shuffle(out);
}
/** סבב של יום באתגר: ~5 כפל מהלוח של היום (קודם מה שעוד לא יושב), ~3 חילוק מאותו לוח (בשני הכיוונים),
    ובימי חזרה – מכל הלוחות של היום, החלשים קודם */
function planRound(T, plan, n) {
  const w = (a, b) => { const f = T.facts[factKey(a, b)]; return !f ? 2 : isKnown(f) ? 0.4 : 3 + (f.n - f.ok); };
  const pool = [];
  for (const t of plan.t) for (let b = 2; b <= 10; b++) pool.push({ a: t, b, w: w(t, b) + (plan.review ? 0 : Math.random()) });
  pool.sort((x, y) => y.w - x.w + (Math.random() - .5) * (plan.review ? 1.5 : 2.5));
  const seen = new Set(), mul = [], nDiv = Math.max(2, Math.round(n * 0.375));
  for (const q of pool) { const k = factKey(q.a, q.b); if (seen.has(k)) continue; seen.add(k); mul.push(q); if (mul.length >= n) break; }
  const out = mul.slice(0, n - nDiv).map(q => (Math.random() < .5 ? { a: q.a, b: q.b } : { a: q.b, b: q.a }));
  // חילוק: 63 ÷ 9 = 7 וגם 63 ÷ 7 = 9 – תמיד מתוך הלוח של היום
  const used = new Set(mul.slice(0, n - nDiv).map(q => factKey(q.a, q.b)));
  const divs = []; for (const q of [...shuffle(mul.slice(n - nDiv)), ...shuffle(pool.slice())]) { const k = factKey(q.a, q.b); if (used.has(k)) continue; used.add(k); divs.push(q); if (divs.length >= nDiv) break; }
  divs.forEach((q, k) => out.push(k % 2 ? { a: q.b, b: q.a, div: true } : { a: q.a, b: q.b, div: true }));
  return shuffle(out);
}

/** תרגיל חילוק או כפל אחד לפרק (חשבון מהיר, בלי מילים) */
export function quickFact(T, div, avoid = []) {
  const one = () => {
    const p = planToday();
    if (p) { const t = p.t[Math.floor(Math.random() * p.t.length)], b = 2 + Math.floor(Math.random() * 9);
      return div ? { eq: `${t * b} ÷ ${t}`, answer: b, a: t, b, div: true } : Math.random() < .5 ? { eq: `${t} × ${b}`, answer: t * b, a: t, b } : { eq: `${b} × ${t}`, answer: t * b, a: b, b: t }; }
    const t = currentTable(T), known = []; for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) if (isKnown(T.facts[factKey(a, b)])) known.push({ a, b });
    const q = div && known.length ? known[Math.floor(Math.random() * known.length)] : { a: t === 1 ? 2 : t, b: 2 + Math.floor(Math.random() * 9) };
    return div ? { eq: `${q.a * q.b} ÷ ${q.a}`, answer: q.b, a: q.a, b: q.b, div: true } : { eq: `${q.a} × ${q.b}`, answer: q.a * q.b, a: q.a, b: q.b };
  };
  // לא אותו תרגיל כמו בפרקים האחרונים (avoid = המפתחות שלהם)
  let q; for (let k = 0; k < 12; k++) { q = one(); q.key = (q.div ? 'd' : 'm') + factKey(q.a, q.b); if (!avoid.includes(q.key)) break; }
  return q;
}

/** מעדכן תרגיל. first = נכון בניסיון ראשון */
export function noteFact(T, a, b, first, ms = 0) {
  const k = factKey(a, b), f = (T.facts[k] = T.facts[k] || { n: 0, ok: 0, streak: 0 });
  f.n++; if (first) { f.ok++; f.streak++; } else f.streak = 0;
  f.last = Date.now();
  // ⏱️ זמן תשובה (רק בתשובה נכונה בניסיון ראשון): ממוצע נע – בשביל הטבלה של ההורה
  if (first && ms > 0 && ms < 30000) f.ms = f.ms ? Math.round(f.ms * .6 + ms * .4) : ms;
  // 🔁 חזרה מרווחת: טעות → חוזר מחר; יושב → אחרי 3 ימים, ואחר כך שבוע
  f.due = Date.now() + (first ? [1, 1, 3, 7][Math.min(3, f.streak)] : 0.5) * 86400000;
}
/** תרגיל "שולט": יושב, ונענה בממוצע תוך 4 שניות */
export const isFast = f => isKnown(f) && !!f.ms && f.ms <= 4000;
/** אחרי סבב: האם נפתח לוח חדש? מחזיר את הלוח החדש, או null */
export function maybeAdvance(T) {
  if (planToday()) return null;   // באתגר חנוכה הלוח נקבע לפי היום, לא נפתח לוח חדש
  if (T.at < TABLE_ORDER.length - 1 && tableMastery(T, currentTable(T)) >= 0.8) { T.at++; return currentTable(T); }
  return null;
}

/* 🏆 אתגר לוח הכפל: כשכל 45 התרגילים של 2–10 (3×4 = 4×3) יושבים – הילד קורא להורה למבדק אמיתי, בעל פה.
   עבר? ההורה נותן באזור ההורים 40 כרטיסים (שורה בטבלת הכרטיסים שמתחילה ב־CHALLENGE_REASON – ככה המשחק יודע שעבר). */
export const CHALLENGE_REWARD = 40;
export const CHALLENGE_REASON = '🏆 אתגר לוח הכפל';
export const CHALLENGE_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
export function challengeProgress(T) {
  const facts = (T && T.facts) || {}, tables = {}; let known = 0;
  for (let a = 2; a <= 10; a++) for (let b = a; b <= 10; b++) if (isKnown(facts[factKey(a, b)])) known++;
  for (const t of CHALLENGE_TABLES) { let m = 0; for (let b = 2; b <= 10; b++) if (isKnown(facts[factKey(t, b)])) m++; tables[t] = m; }
  return { known, total: 45, tables, ready: known >= 45 };
}
