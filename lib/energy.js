/* ⚡ אנרגיה – מודל התשלום (הכול כאן: מחירים, תעריפים, חינם חודשי). בלי ניקוד – מוצג להורים.
   כמו במודלים של AI: משלמים על דקות שימוש, ולכל סוג פעילות תעריף משלו לדקה.
   1. ארנק אחד למשפחה. הילד לא רואה מספרים – רק "סוללה" כשהיא נגמרת.
   2. כל שבוע (ביום ראשון): 500⚡ חינם ≈ 50 דקות למידה. מה שלא נוצל בשבוע – לא עובר לשבוע הבא.
      מה שקונים (ובונוסים) תקף עד סוף החודש שלכם, ואז מתאפס. מנצלים קודם את החינמית, ואז את הקנויה.
   3. סופרים רק זמן פעיל (המסך פתוח והילד נוגע / מקשיב / מדבר). תפריטים והגדרות – חינם.
   4. לא חותכים באמצע: אם נגמר באמצע – מסיימים את מה שהתחילו (עד 10 דקות), ורק אז "הסוללה ריקה".
   5. ההורה יודע מראש כמה דקות נשארו, מקבל תזכורת לפני שנגמר, והילד יכול לבקש "תטעין לי".
   6. בונוס על התמדה: עמדו ביעד השבועי שקבעתם יחד → דקות במתנה.
   7. עד שמחברים חברת סליקה – סופרים ומציגים, אבל לא חוסמים (ENFORCE). לחיצה על "לקנות" נרשמת (כדי לדעת מי רוצה), ואומרים "כרגע הכול בחינם".
   8. שיעור חי עם דיאנה – ביתרה נפרדת ("דקות דיאנה"). לא נוגע בחינם ולא באנרגיה הרגילה.
      2 שיעורים ראשונים במתנה (פעם אחת למשפחה), ואחר כך קונים חבילת שיעורים. נחסם כבר עכשיו (גם בתקופת ההרצה).
      המחיר = העלות שלנו לדקה (ElevenLabs + מודל השפה) + 35%. עד שיש תשלום – לחיצה על "לקנות" נרשמת והשיעורים ניתנים במתנה. */

export const UNIT = '⚡';
export const UNIT_NAME = 'אנרגיה';

/** החינם השבועי (למשפחה). FREE_PER_EXTRA_KID – אם רוצים לתת עוד לכל ילד נוסף */
export const FREE_BASE = 500, FREE_PER_EXTRA_KID = 0, FREE_MAX_KIDS = 3;
/** @param {number} [kids] */
export const freeWeekly = kids => FREE_BASE + FREE_PER_EXTRA_KID * Math.max(0, Math.min(FREE_MAX_KIDS, kids || 1) - 1);

/** תעריף לדקה לפי סוג הפעילות. learn – הבסיס ("דקת למידה") */
export const RATES = {
  learn: { rate: 10, label: 'למידה', icon: '📚', per: 'סיפורים, תרגילים, קריאה, חשבון, אנגלית, תחרויות' },
  play: { rate: 15, label: 'משחק חופשי', icon: '🏝️', per: 'החנות, האוסף והתלבושות – כיף בלי למידה, קצת יותר יקר' },
};
/** כל סוגי השימוש. ai = שיעור חי עם דיאנה – לא עולה אנרגיה, יורד מיתרת דיאנה (בשניות) */
export const TIERS = ['learn', 'play', 'ai'];
export const BASE_RATE = RATES.learn.rate;
/** תקרה יומית לילד לשיעור חי – שלא ירוקן את הארנק בטעות */
export const AI_MIN_PER_DAY = 30;
/** כמה דקות אפשר להמשיך אחרי שנגמר, כדי לסיים את מה שהתחילו */
export const GRACE_MIN = 10;

/** 🎙️ דיאנה – תמיד בתשלום, בנפרד. העלות שלנו לדקה (מחירון ElevenLabs Agents: $0.08 לדקה + מודל השפה claude-haiku ~$0.0014)
 *  × שער הדולר × 1.35. שיעור = עד 8 דקות (כך מוגדר אצל דיאנה; לגן – עד 6). כדי לעדכן מחיר – משנים כאן בלבד. */
export const DIANA = { label: 'שיעור חי עם דיאנה', icon: '🎙️', costUsdPerMin: 0.0814, usdIls: 3.7, markup: 1.35, lessonMin: 8, trialLessons: 2 };
/** המתנה החד־פעמית (בשניות) */
export const DIANA_TRIAL_SECS = DIANA.trialLessons * DIANA.lessonMin * 60;
/** מחיר לדקה בשקלים (עם ה־35%) */
export const dianaPerMin = () => DIANA.costUsdPerMin * DIANA.usdIls * DIANA.markup;
const dpack = (id, lessons, best) => ({ id, lessons, min: lessons * DIANA.lessonMin, price: Math.ceil(lessons * DIANA.lessonMin * dianaPerMin()), best: !!best, title: `${lessons} שיעורים עם דיאנה` });
/** חבילות דיאנה (מחיר מעוגל למעלה לשקל שלם). לא פגות בסוף החודש */
export const DIANA_PACKS = [dpack('d5', 5), dpack('d10', 10, true), dpack('d20', 20)];

/** בונוסים (נכנסים לארנק הקנוי – מתאפסים בסוף החודש כמו כל השאר) */
export const BONUS = { weekGoal: 100, welcome: 0 };

/** חבילות טעינה. price בשקלים (כולל מע"מ). best – "הכי משתלם" */
export const PACKS = [
  { id: 's', energy: 1000, price: 19, title: 'טעינה קטנה' },
  { id: 'm', energy: 3000, price: 49, title: 'טעינה משפחתית', best: true },
  { id: 'l', energy: 6000, price: 89, title: 'טעינה גדולה' },
];
/** מנוי חודשי (בנוסף לחינם השבועי; פג בסוף החודש) – פעיל רק אחרי חיבור סליקה עם חיוב חוזר */
export const PLAN = { id: 'plus', energy: 12000, price: 129, title: 'מנוי שומרי הזמן', note: '1,200 דקות למידה כל חודש, בנוסף ל־50 הדקות החינמיות בשבוע' };

/** ⚡ → דקות למידה */
export const toMin = e => Math.max(0, Math.floor((e || 0) / BASE_RATE));
/** עלות באנרגיה לפי שניות ותעריף. דיאנה (ai) – 0: היא יורדת מיתרה נפרדת. @param {string} tier @param {number} secs */
export const costOf = (tier, secs) => (tier === 'ai' ? 0 : Math.round(((RATES[tier] || RATES.learn).rate * Math.max(0, secs)) / 60));
/** כל מה שאפשר "לקנות" (לרישום הלחיצות): חבילות, מנוי, חבילות דיאנה */
export function offerOf(id) {
  const p = PACKS.find(x => x.id === id); if (p) return { id, kind: 'energy', title: p.title, price: p.price, energy: p.energy };
  if (id === PLAN.id) return { id, kind: 'plan', title: PLAN.title, price: PLAN.price, energy: PLAN.energy };
  const d = DIANA_PACKS.find(x => x.id === id); if (d) return { id, kind: 'diana', title: d.title, price: d.price, secs: d.min * 60 };
  return null;
}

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

/** תחילת השבוע (יום ראשון) של today – 'YYYY-MM-DD' */
export function weekStart(today) {
  const [y, m, d] = today.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return iso(new Date(t.getTime() - t.getUTCDay() * DAY_MS));
}
export const weekEnd = week => iso(new Date(Date.parse(week + 'T00:00:00Z') + 7 * DAY_MS));

/** ארנק חדש */
export function newWallet(today, kids = 1) {
  const anchor = Math.min(28, +today.slice(8, 10));
  return { free: freeWeekly(kids), paid: 0, ai_secs: DIANA_TRIAL_SECS, ai_trial: 1, period: periodStart(today, anchor), anchor, week: weekStart(today), kids, plan: null };
}

/** שבוע חדש → החינם מתחלף (מה שנשאר – פג). חודש חדש → מה שקנו ובונוסים פגים (ומנוי – מקבלים את שלו).
 *  חוב קטן ("מסיימים את מה שהתחילו", paid שלילי) מתקזז מהאנרגיה החדשה.
 *  מחזיר { w, reset: מה שפג (לרישום), grant: מה שנכנס, key: מזהה החידוש (ריק = אין חידוש) } */
export function refresh(w, today, kids) {
  const cur = periodStart(today, w.anchor), wk = weekStart(today);
  const n = { ...w, kids: kids || w.kids || 1 };
  const newMonth = n.period !== cur, newWeek = (n.week || '') !== wk;
  let trial = 0;   // 🎙️ 2 שיעורים עם דיאנה במתנה – פעם אחת (גם לארנקים שנוצרו לפני שהייתה מתנה)
  if (!n.ai_trial) { trial = DIANA_TRIAL_SECS; n.ai_secs = (n.ai_secs || 0) + trial; n.ai_trial = 1; }
  if (!newMonth && !newWeek) return { w: n, reset: 0, grant: 0, key: '', trial };
  let free = n.free, paid = n.paid, reset = 0, grant = 0;
  if (newMonth) {
    reset += Math.max(0, paid); paid = Math.min(0, paid);
    if (n.plan === PLAN.id) { paid += PLAN.energy; grant += PLAN.energy; }
  }
  if (newWeek) { reset += Math.max(0, free); free = freeWeekly(n.kids); grant += free; }
  if (paid < 0 && free > 0) { const d = Math.min(free, -paid); free -= d; paid += d; }
  return { w: { ...n, free, paid, period: cur, week: wk }, reset, grant, key: cur + '|' + wk, trial };
}

export const balance = w => (w ? (w.free || 0) + (w.paid || 0) : 0);

/** גבייה: קודם מהחינמית, אחר כך מהקנויה. אם יש יתרה חיובית – הגבייה עוברת גם אם היתרה יורדת מתחת ל־0
 *  (מסיימים את מה שהתחילו; החוב מתקזז בטעינה הבאה). אין יתרה בכלל → ok:false. */
export function charge(w, cost) {
  if (balance(w) <= 0) return { ok: false, w };
  const fromFree = Math.min(Math.max(0, w.free), cost);
  return { ok: true, w: { ...w, free: w.free - fromFree, paid: w.paid - (cost - fromFree) } };
}

/** דיאנה: יורד מיתרת דיאנה (שניות). יש יתרה – יורד הכול (מסיימים את השיעור, חוב קטן מתקזז בקנייה הבאה). אין – ok:false */
export function chargeAI(w, secs) {
  if ((w.ai_secs || 0) <= 0 || secs <= 0) return { ok: false, w };
  return { ok: true, w: { ...w, ai_secs: (w.ai_secs || 0) - secs } };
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

/** "בעוד 3 ימים" עד החינם הבא (תחילת השבוע הבא) */
export function daysToRefill(w, today) {
  const end = weekEnd(w.week || weekStart(today));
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
    if (!USE_KINDS.includes(r.kind)) { if (r.kind === 'buy_ai' || r.kind === 'grant_ai') other.push({ ...r, delta: 0 }); else if (!/^(remind|want)$/.test(r.kind)) other.push(r); continue; }
    const key = dayIL(r.created_at) + '|' + (r.child_id || '') + '|' + r.kind;
    const g = groups.get(key) || { kind: r.kind, child_id: r.child_id, delta: 0, secs: 0, worth: 0, created_at: r.created_at };
    g.delta += r.delta || 0; g.secs += r.secs || 0; g.worth += worth(r);
    if (r.created_at > g.created_at) g.created_at = r.created_at;
    groups.set(key, g);
  }
  const used = [...groups.values()].map(g => {
    const min = Math.max(1, Math.round(g.secs / 60));
    if (g.kind === 'use_ai') return { ...g, delta: 0, note: `${DIANA.label} · ${min} דק׳${g.delta ? ' (מיתרת דיאנה)' : ''}` };
    const R = RATES[tierK(g.kind)] || RATES.learn;
    return { ...g, note: `${R.label} · ${min} דק׳${g.worth > -g.delta + 1 ? ' (חלק לא נגבה – נגמר)' : ''}` };
  });
  const history = [...used, ...other].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 40);
  const bal = balance(w);
  return {
    free: w.free, paid: w.paid, balance: bal, minutes: toMin(bal), weekly: freeWeekly(w.kids), period: w.period, periodEnd: periodEnd(w.period), weekEnd: weekEnd(w.week || weekStart(today)),
    refillIn: daysToRefill(w, today), daysLeft: left, paced: spent > 0, low: bal > 0 && (left <= LOW_DAYS || toMin(bal) <= LOW_MIN), empty: bal <= 0,
    enforced, plan: w.plan || null, kids: w.kids, usage, history, packs: PACKS, planOffer: PLAN, rates: RATES,
    diana: { secs: w.ai_secs || 0, min: Math.max(0, Math.floor((w.ai_secs || 0) / 60)), lessonMin: DIANA.lessonMin, perLesson: Math.round(DIANA.lessonMin * dianaPerMin() * 100) / 100, packs: DIANA_PACKS, dailyMin: AI_MIN_PER_DAY, trialLessons: DIANA.trialLessons },
  };
}
