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
export const currentTable = T => TABLE_ORDER[Math.min(T.at, TABLE_ORDER.length - 1)];
export const tableMastery = (T, t) => { let m = 0; for (let b = 1; b <= 10; b++) if (isKnown(T.facts[factKey(t, b)])) m++; return m / 10; };
/** כמה מתוך 100 התרגילים (10×10) כבר יושבים */
export function knownCount(T) { let m = 0; for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) if (isKnown(T.facts[factKey(a, b)])) m++; return m; }

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** סבב של n תרגילים: ~5 מהלוח הנוכחי (קודם מה שעוד לא יושב), והשאר חזרה מלוחות שכבר נפתחו */
export function makeRound(T, n = 8) {
  const t = currentTable(T), out = [], seen = new Set();
  const add = (a, b) => { const k = factKey(a, b); if (seen.has(k) || out.length >= n) return; seen.add(k); out.push(Math.random() < .5 ? { a, b } : { a: b, b: a }); };
  const cur = shuffle([...Array(10)].map((_, i) => i + 1)).sort((x, y) => (isKnown(T.facts[factKey(t, x)]) ? 1 : 0) - (isKnown(T.facts[factKey(t, y)]) ? 1 : 0));
  cur.slice(0, Math.min(5, n)).forEach(b => add(t, b));
  const prev = TABLE_ORDER.slice(0, Math.min(T.at, TABLE_ORDER.length - 1));
  const pool = [];
  for (const p of prev) for (let b = 1; b <= 10; b++) { const f = T.facts[factKey(p, b)]; pool.push({ a: p, b, w: !f ? 2 : isKnown(f) ? 0.5 : 3 + (f.n - f.ok) }); }
  pool.sort((x, y) => y.w - x.w + (Math.random() - .5) * 2);
  for (const q of pool) add(q.a, q.b);
  for (const b of cur) add(t, b);   // אם אין מספיק חזרות – עוד מהלוח הנוכחי
  // ➗ חילוק: 2 תרגילים הפוכים מתרגילים שכבר יושבים (או מהלוח הנוכחי), למשל 24 ÷ 4
  const known = []; for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) if (isKnown(T.facts[factKey(a, b)])) known.push({ a, b });
  const src = known.length >= 3 ? known : [...Array(9)].map((_, i) => ({ a: t === 1 ? 2 : t, b: i + 2 }));
  shuffle(src).slice(0, Math.min(2, Math.max(0, n - 6))).forEach((q, k) => { out[out.length - 1 - k] = { a: q.a, b: q.b, div: true }; });
  return shuffle(out);
}
/** תרגיל חילוק או כפל אחד לפרק (חשבון מהיר, בלי מילים) */
export function quickFact(T, div) {
  const t = currentTable(T), known = []; for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) if (isKnown(T.facts[factKey(a, b)])) known.push({ a, b });
  const q = div && known.length ? known[Math.floor(Math.random() * known.length)] : { a: t === 1 ? 2 : t, b: 2 + Math.floor(Math.random() * 9) };
  return div ? { eq: `${q.a * q.b} ÷ ${q.a}`, answer: q.b, a: q.a, b: q.b, div: true } : { eq: `${q.a} × ${q.b}`, answer: q.a * q.b, a: q.a, b: q.b };
}

/** מעדכן תרגיל. first = נכון בניסיון ראשון */
export function noteFact(T, a, b, first) {
  const k = factKey(a, b), f = (T.facts[k] = T.facts[k] || { n: 0, ok: 0, streak: 0 });
  f.n++; if (first) { f.ok++; f.streak++; } else f.streak = 0;
  f.last = Date.now();
}
/** אחרי סבב: האם נפתח לוח חדש? מחזיר את הלוח החדש, או null */
export function maybeAdvance(T) {
  if (T.at < TABLE_ORDER.length - 1 && tableMastery(T, currentTable(T)) >= 0.8) { T.at++; return currentTable(T); }
  return null;
}
