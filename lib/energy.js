/* ⚡ אנרגיה – מודל התשלום (הכול כאן: מחירים, עלויות, חינם חודשי). בלי ניקוד – מוצג להורים.
   העקרונות:
   1. ארנק אחד למשפחה (של ההורה), לא לילד. הילד לא רואה מספרים – רק "סוללה" כשהיא נגמרת.
   2. כל חודש מקבלים אנרגיה חינם (לפי מספר הילדים). החינמית לא נצברת לחודש הבא; מה שקונים – לא פג.
      מנצלים קודם את החינמית, ואז את הקנויה.
   3. העלות קשורה למה שעולה לנו באמת: יום משחק רגיל זול (הקול שמור במטמון), שיעור עם מורה AI – יקר.
   4. לעולם לא עוצרים ילד באמצע: יום משחק נגבה פעם אחת ביום, במשימה הראשונה; אם האנרגיה נגמרת באמצע היום –
      ממשיכים עד הסוף (היתרה יכולה לרדת קצת מתחת ל־0 ומתקזזת בטעינה הבאה). רק למחרת מופיעה "הסוללה ריקה".
   5. ההורה יודע מראש: "מספיק לעוד ~X ימי משחק", תזכורת כשנשארו 3 ימים, והילד יכול לבקש "תטעין לי".
   6. בונוס על התמדה: עמדתם ביעד השבועי שקבעתם יחד → אנרגיה במתנה. מתגמלים את ההרגל, לא את כמות הזמן מול מסך.
   7. עד שמחברים חברת סליקה – סופרים ומציגים, אבל לא חוסמים (ENFORCE). */

export const UNIT = '⚡';
export const UNIT_NAME = 'אנרגיה';

/** החינם החודשי: בסיס + לכל ילד נוסף (עד 3 ילדים) */
export const FREE_BASE = 300, FREE_PER_EXTRA_KID = 150, FREE_MAX_KIDS = 3;
export const freeMonthly = kids => FREE_BASE + FREE_PER_EXTRA_KID * Math.max(0, Math.min(FREE_MAX_KIDS, kids || 1) - 1);

/** כמה עולה כל דבר. key → { cost, label, per } */
export const COSTS = {
  day: { cost: 10, label: 'יום משחק', per: 'לילד ליום – כל העולמות, התרגול, הקריין והתחרויות', icon: '🎮' },
  english: { cost: 50, label: 'שיעור עם המורה לאנגלית', per: 'לשיחה (עד ~10 דקות) – מורה AI בקול', icon: '🎙️' },
};
export const ENGLISH_PER_DAY = 3;   // תקרה לילד ליום – שלא ירוקן את הארנק בטעות

/** בונוסים (נכנסים לארנק הקנוי – לא פגים) */
export const BONUS = { weekGoal: 20, welcome: 0 };

/** חבילות טעינה. price בשקלים (כולל מע"מ). best – מסומנת "הכי משתלם" */
export const PACKS = [
  { id: 's', energy: 300, price: 15, title: 'טעינה קטנה' },
  { id: 'm', energy: 700, price: 29, title: 'טעינה משפחתית', best: true },
  { id: 'l', energy: 1600, price: 59, title: 'טעינה גדולה' },
];
/** מנוי חודשי (במקום החינם החודשי) – פעיל רק אחרי חיבור סליקה עם חיוב חוזר */
export const PLAN = { id: 'plus', energy: 1000, price: 29, title: 'מנוי שומרי הזמן', note: '1,000⚡ כל חודש במקום 300 החינמיים' };

export const LOW_DAYS = 3;   // מתחת לזה – תזכורת להורה

const DAY_MS = 864e5;
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

/** תחילת התקופה החודשית הנוכחית: לפי יום ההצטרפות בחודש (anchor 1–28). today – 'YYYY-MM-DD' */
export function periodStart(today, anchor) {
  const a = Math.max(1, Math.min(28, anchor || 1));
  const [y, m, d] = today.split('-').map(Number);
  const start = d >= a ? new Date(Date.UTC(y, m - 1, a)) : new Date(Date.UTC(y, m - 2, a));
  return iso(start);
}
export function periodEnd(start) {
  const [y, m, d] = start.split('-').map(Number);
  return iso(new Date(Date.UTC(y, m, d)));
}

/** ארנק חדש */
export function newWallet(today, kids = 1) {
  const anchor = Math.min(28, +today.slice(8, 10));
  return { free: freeMonthly(kids), paid: 0, period: periodStart(today, anchor), anchor, kids, plan: null };
}

/** חודש חדש? מאפסים את החינמית. מחזיר { w, reset: אנרגיה חינמית שפגה (לרישום), grant } */
export function refresh(w, today, kids) {
  const cur = periodStart(today, w.anchor);
  const n = { ...w, kids: kids || w.kids || 1 };
  if (n.period === cur) return { w: n, reset: 0, grant: 0 };
  const grant = n.plan === PLAN.id ? PLAN.energy : freeMonthly(n.kids);
  const reset = Math.max(0, n.free);
  // חוב (paid שלילי) נשאר; החינמית מתחלפת
  return { w: { ...n, free: grant, period: cur }, reset, grant };
}

export const balance = w => (w ? (w.free || 0) + (w.paid || 0) : 0);

/** גבייה: קודם מהחינמית, אחר כך מהקנויה. אם יש יתרה חיובית – הגבייה עוברת גם אם היתרה יורדת מתחת ל־0
 *  (מסיימים את היום; החוב מתקזז בטעינה הבאה). אין יתרה בכלל → ok:false. */
export function charge(w, cost) {
  if (balance(w) <= 0) return { ok: false, w };
  const fromFree = Math.min(Math.max(0, w.free), cost);
  return { ok: true, w: { ...w, free: w.free - fromFree, paid: w.paid - (cost - fromFree) } };
}

/** ריק = אין אנרגיה ליום משחק חדש */
export const isEmpty = w => balance(w) <= 0;

/** כמה ימי משחק נשארו, לפי השימוש בפועל (ממוצע 14 הימים האחרונים) או לפי מספר הילדים
 * @param {any} w @param {number|null} [recentSpend14] */
export function daysLeft(w, recentSpend14 = null) {
  const b = balance(w);
  if (b <= 0) return 0;
  const perDay = recentSpend14 && recentSpend14 > 0 ? recentSpend14 / 14 : COSTS.day.cost * Math.max(1, w.kids || 1) * 0.7;
  return Math.floor(b / Math.max(1, perDay));
}

/** "בעוד 12 ימים" עד החינם הבא */
export function daysToRefill(w, today) {
  const end = periodEnd(w.period);
  return Math.max(0, Math.round((Date.parse(end) - Date.parse(today)) / DAY_MS));
}

/** מפתח חד־פעמי לגבייה – כדי שיום משחק ייגבה פעם אחת בלבד, גם אם נקרא כמה פעמים */
export const dayRef = (childId, today) => `day:${childId}:${today}`;
