/* ⚡ אנרגיה – מודל התשלום (הכול כאן: מחירים, תעריפים, חינם חודשי). בלי ניקוד – מוצג להורים.
   כמו במודלים של AI: משלמים על דקות שימוש, ולכל סוג פעילות תעריף משלו לדקה.
   1. ארנק אחד למשפחה. הילד לא רואה מספרים – רק "סוללה" כשהיא נגמרת.
   2. כל חודש: 1,500⚡ חינם ≈ 150 דקות למידה. בסוף החודש הכול מתאפס – גם החינם, גם מה שקנו וגם בונוסים.
      מנצלים קודם את החינמית, ואז את הקנויה.
   3. סופרים רק זמן פעיל (המסך פתוח והילד נוגע / מקשיב / מדבר). תפריטים והגדרות – חינם.
   4. לא חותכים באמצע: אם נגמר באמצע – מסיימים את מה שהתחילו (עד 10 דקות), ורק אז "הסוללה ריקה".
   5. ההורה יודע מראש כמה דקות נשארו, מקבל תזכורת לפני שנגמר, והילד יכול לבקש "תטעין לי".
   6. בונוס על התמדה: עמדו ביעד השבועי שקבעתם יחד → דקות במתנה.
   7. עד שמחברים חברת סליקה – סופרים ומציגים, אבל לא חוסמים (ENFORCE). */

export const UNIT = '⚡';
export const UNIT_NAME = 'אנרגיה';

/** החינם החודשי (למשפחה). FREE_PER_EXTRA_KID – אם רוצים לתת עוד לכל ילד נוסף */
export const FREE_BASE = 1500, FREE_PER_EXTRA_KID = 0, FREE_MAX_KIDS = 3;
/** @param {number} [kids] */
export const freeMonthly = kids => FREE_BASE + FREE_PER_EXTRA_KID * Math.max(0, Math.min(FREE_MAX_KIDS, kids || 1) - 1);

/** תעריף לדקה לפי סוג הפעילות. learn – הבסיס ("דקת למידה") */
export const RATES = {
  learn: { rate: 10, label: 'למידה', icon: '📚', per: 'סיפורים, תרגילים, קריאה, חשבון, אנגלית, תחרויות' },
  play: { rate: 15, label: 'משחק חופשי', icon: '🏝️', per: 'האי, המשחקונים, החנות והקישוטים – כיף בלי למידה, קצת יותר יקר' },
  ai: { rate: 60, label: 'שיעור חי עם דיאנה', icon: '🎙️', per: 'מורה AI שמדברת עם הילד בקול – הכי יקר' },
};
export const BASE_RATE = RATES.learn.rate;
/** תקרה יומית לילד לשיעור חי – שלא ירוקן את הארנק בטעות */
export const AI_MIN_PER_DAY = 30;
/** כמה דקות אפשר להמשיך אחרי שנגמר, כדי לסיים את מה שהתחילו */
export const GRACE_MIN = 10;

/** בונוסים (נכנסים לארנק הקנוי – מתאפסים בסוף החודש כמו כל השאר) */
export const BONUS = { weekGoal: 100, welcome: 0 };

/** חבילות טעינה. price בשקלים (כולל מע"מ). best – "הכי משתלם" */
export const PACKS = [
  { id: 's', energy: 3000, price: 49, title: 'טעינה קטנה' },
  { id: 'm', energy: 8000, price: 99, title: 'טעינה משפחתית', best: true },
  { id: 'l', energy: 20000, price: 199, title: 'טעינה גדולה' },
];
/** מנוי חודשי (במקום החינם החודשי) – פעיל רק אחרי חיבור סליקה עם חיוב חוזר */
export const PLAN = { id: 'plus', energy: 12000, price: 79, title: 'מנוי שומרי הזמן', note: '1,200 דקות למידה כל חודש במקום 150 החינמיות' };

/** ⚡ → דקות למידה */
export const toMin = e => Math.max(0, Math.floor((e || 0) / BASE_RATE));
/** עלות לפי שניות ותעריף. @param {string} tier @param {number} secs */
export const costOf = (tier, secs) => Math.round(((RATES[tier] || RATES.learn).rate * Math.max(0, secs)) / 60);

export const LOW_DAYS = 3;     // נשארו פחות מ־3 ימים בקצב הנוכחי – תזכורת להורה
export const LOW_MIN = 20;    // או פחות מ־20 דקות למידה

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

/** חודש חדש? מאפסים הכול (חינם + קנוי + בונוסים) ומקבלים את החינם החדש. מחזיר { w, reset: מה שפג (לרישום), grant } */
export function refresh(w, today, kids) {
  const cur = periodStart(today, w.anchor);
  const n = { ...w, kids: kids || w.kids || 1 };
  if (n.period === cur) return { w: n, reset: 0, grant: 0 };
  const grant = n.plan === PLAN.id ? PLAN.energy : freeMonthly(n.kids);
  const reset = Math.max(0, n.free) + Math.max(0, n.paid);
  // הכול מתאפס; רק חוב (paid שלילי – "מסיימים את מה שהתחילו") נשאר ומתקזז
  return { w: { ...n, free: grant, paid: Math.min(0, n.paid), period: cur }, reset, grant };
}

export const balance = w => (w ? (w.free || 0) + (w.paid || 0) : 0);

/** גבייה: קודם מהחינמית, אחר כך מהקנויה. אם יש יתרה חיובית – הגבייה עוברת גם אם היתרה יורדת מתחת ל־0
 *  (מסיימים את מה שהתחילו; החוב מתקזז בטעינה הבאה). אין יתרה בכלל → ok:false. */
export function charge(w, cost) {
  if (balance(w) <= 0) return { ok: false, w };
  const fromFree = Math.min(Math.max(0, w.free), cost);
  return { ok: true, w: { ...w, free: w.free - fromFree, paid: w.paid - (cost - fromFree) } };
}

/** ריק = אין אנרגיה */
export const isEmpty = w => balance(w) <= 0;

/** כמה ימים נשארו בקצב הנוכחי (ממוצע 14 הימים האחרונים), או לפי ~12 דקות ביום לילד
 * @param {any} w @param {number|null} [recentSpend14] */
export function daysLeft(w, recentSpend14 = null) {
  const b = balance(w);
  if (b <= 0) return 0;
  const perDay = recentSpend14 && recentSpend14 > 0 ? recentSpend14 / 14 : BASE_RATE * 12 * Math.max(1, w.kids || 1);
  return Math.floor(b / Math.max(1, perDay));
}

/** "בעוד 12 ימים" עד החינם הבא */
export function daysToRefill(w, today) {
  const end = periodEnd(w.period);
  return Math.max(0, Math.round((Date.parse(end) - Date.parse(today)) / DAY_MS));
}

/** איזה תעריף לפי המסך במשחק. null = לא סופרים (טעינה, הגדרות משותפות עם ההורה) */
export function tierOf(screen, aiLive = false) {
  if (aiLive) return 'ai';
  if (!screen || /^(loading|cover|plan|profile)$/.test(screen)) return null;
  if (/^(island|shop|creator|cards|tickets)/.test(screen)) return 'play';
  return 'learn';
}
/** סוגי שורות שימוש ביומן */
export const USE_KINDS = ['use_learn', 'use_play', 'use_ai'];

const TZ = 'Asia/Jerusalem';
const dayIL = t => new Date(t).toLocaleDateString('en-CA', { timeZone: TZ });
const tierK = kind => String(kind || '').replace(/^use_/, '');

/** הסיכום להורה – משותף לשרת ולהדגמה.
 *  rows – שורות היומן מתחילת התקופה ומ־14 הימים האחרונים (delta, kind, child_id, secs, note, created_at).
 *  @param {any} w @param {any[]} rows @param {{id:string,name:string}[]} kids @param {string} today @param {boolean} enforced @param {number} [now] */
export function buildSummary(w, rows, kids, today, enforced, now = Date.now()) {
  const use = rows.filter(r => USE_KINDS.includes(r.kind));
  const worth = r => costOf(tierK(r.kind), r.secs || 0);   // כמה "שווה" הדקה (גם אם לא נגבתה כי נגמר)
  const recent = use.filter(r => Date.parse(r.created_at) >= now - 14 * DAY_MS);
  const spent = recent.reduce((s, r) => s + worth(r), 0);
  const first = recent.reduce((m, r) => Math.min(m, Date.parse(r.created_at)), now);
  const days = Math.max(1, Math.min(14, Math.ceil((now - first) / DAY_MS)));
  const left = daysLeft(w, spent ? (spent / days) * 14 : null);
  const inP = rows.filter(r => dayIL(r.created_at) >= w.period);
  const usage = kids.map(k => {
    const mine = inP.filter(r => r.child_id === k.id && USE_KINDS.includes(r.kind));
    const m = t => Math.round(mine.filter(r => tierK(r.kind) === t).reduce((s, r) => s + (r.secs || 0), 0) / 60);
    return { id: k.id, name: k.name, learn: m('learn'), play: m('play'), ai: m('ai'), energy: mine.reduce((s, r) => s + worth(r), 0) };
  });
  // היסטוריה: דקות שימוש מקובצות לפי יום + ילד + סוג; כל השאר (חינם, טעינה, בונוס) כמו שהן
  const groups = new Map(), other = [];
  for (const r of inP) {
    if (!USE_KINDS.includes(r.kind)) { if (r.kind !== 'remind') other.push(r); continue; }
    const key = dayIL(r.created_at) + '|' + (r.child_id || '') + '|' + r.kind;
    const g = groups.get(key) || { kind: r.kind, child_id: r.child_id, delta: 0, secs: 0, worth: 0, created_at: r.created_at };
    g.delta += r.delta || 0; g.secs += r.secs || 0; g.worth += worth(r);
    if (r.created_at > g.created_at) g.created_at = r.created_at;
    groups.set(key, g);
  }
  const used = [...groups.values()].map(g => {
    const R = RATES[tierK(g.kind)] || RATES.learn, min = Math.max(1, Math.round(g.secs / 60));
    return { ...g, note: `${R.label} · ${min} דק׳${g.worth > -g.delta + 1 ? ' (חלק לא נגבה – נגמר)' : ''}` };
  });
  const history = [...used, ...other].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 40);
  const bal = balance(w);
  return {
    free: w.free, paid: w.paid, balance: bal, minutes: toMin(bal), monthly: freeMonthly(w.kids), period: w.period, periodEnd: periodEnd(w.period),
    refillIn: daysToRefill(w, today), daysLeft: left, low: bal > 0 && (left <= LOW_DAYS || toMin(bal) <= LOW_MIN), empty: bal <= 0,
    enforced, plan: w.plan || null, kids: w.kids, usage, history, packs: PACKS, planOffer: PLAN, rates: RATES,
  };
}
