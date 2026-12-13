/* 🏆 תחרויות הוגנות: הילד מנצח בערך 70% מהפעמים.
   לכל סוג תחרות יש "רמת יריב" (1–9). ניצחון → היריבים מתחזקים קצת (+0.3), הפסד → נחלשים (−0.7).
   כך הרמה מתייצבת בדיוק במקום שבו הוא מנצח 7 מתוך 10 (0.7×0.3 = 0.3×0.7) – והיריב נקבע לפני התחרות,
   כלומר התוצאה תלויה רק במה שהוא עושה בפועל. בלי "לתת לו לנצח". */
export const WIN_TARGET = 0.7;
export const COMP_UP = 0.3, COMP_DOWN = 0.7, COMP_MAX = 9;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function compState(S, kind) {
  S.comp = S.comp || {};
  return (S.comp[kind] = { lv: 2, hist: [], n: 0, ...(S.comp[kind] || {}) });
}
/** סוף תחרות: מעדכן רמה והיסטוריה. מחזיר את הרמה הקודמת */
export function noteComp(S, kind, win, tie = false, max = COMP_MAX) {
  const c = compState(S, kind), old = c.lv;
  if (!tie) c.lv = Math.round(clamp(c.lv + (win ? COMP_UP : -COMP_DOWN), 1, max) * 100) / 100;
  c.hist = [...c.hist, tie ? 0.5 : win ? 1 : 0].slice(-20); c.n++;
  return old;
}
export const winRate = c => (c && c.hist && c.hist.length ? c.hist.reduce((a, b) => a + b, 0) / c.hist.length : null);
/** רמה 1–9 → דרגת יריב 1–5 (לבחירת הדמות) */
export const rivalTier = lv => clamp(Math.round(1 + (lv - 1) / 2), 1, 5);
/** כמה חזק היריב ביחס לרמה הרגילה של הילד (0.68 ברמה 1 … 1.16 ברמה 9) */
export const compFactor = lv => 0.62 + 0.06 * clamp(lv, 1, COMP_MAX);   // מתחילים נמוך (0.68) ועולים רק כשהוא מנצח

/** 🏃 המרוץ: 5 יריבים עם נקודות לכל שער – נקבעים מראש לפי הרמה והממוצע של הילד (ref = נקודות לשער) */
export function raceField(bots, n, ref, lv) {
  const f = compFactor(lv), rnd = (a, b) => a + Math.random() * (b - a);
  const order = [...bots].sort(() => Math.random() - .5);
  const mult = [rnd(.95, 1.05), rnd(.86, .96), rnd(.74, .86), rnd(.62, .76), rnd(.45, .62)];
  return order.map((b, k) => {
    const total = Math.round(ref * n * f * mult[k]);
    const w = Array.from({ length: n }, () => (Math.random() < .15 ? .15 : rnd(.75, 1.25)));   // לפעמים גם הם טועים בשער
    const sw = w.reduce((a, x) => a + x, 0);
    const per = w.map(x => Math.round(total * x / sw));
    const cum = per.reduce((a, x, i) => [...a, (a[i - 1] || 0) + x], []);
    return { ...b, per, cum, total: 0, got: 0, final: cum[n - 1] || 0 };
  });
}
