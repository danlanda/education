import { femKid } from '../gender.js';
/* 📅 הזמן שלנו: הילד וההורה קובעים יחד מתי משחקים (עוגן ביום – "אחרי המקלחת"), באילו ימים עמוס, וכמה ימים בשבוע.
   הקובץ משותף למשחק ולשרת (התזכורות): בלי DOM, בלי תלות בשעון של המכשיר – מקבלים "עכשיו" מבחוץ.
   הרעיון (בקשת ההורה): לא מספיק שהילד רוצה לשחק – צריך לתכנן. תזכורת מגיעה להורה בזמן שנקבע, רק אם עוד לא שיחקו. */

export const ANCHORS = [
  { id: 'morning', e: '☀️', t: 'בַּבֹּקֶר', sub: 'לִפְנֵי בֵּית הַסֵּפֶר', subGan: 'לִפְנֵי הַגַּן', p: 'בבוקר', time: '07:15' },
  { id: 'home', e: '🎒', t: 'כְּשֶׁחוֹזְרִים הַבַּיְתָה', sub: 'אַחֲרֵי בֵּית הַסֵּפֶר', subGan: 'אַחֲרֵי הַגַּן', p: 'כשחוזרים הביתה', time: '16:30' },
  { id: 'dinner', e: '🍝', t: 'לִפְנֵי אֲרוּחַת הָעֶרֶב', sub: '', p: 'לפני ארוחת הערב', time: '18:30' },
  { id: 'shower', e: '🛁', t: 'אַחֲרֵי הַמִּקְלַחַת', sub: '', p: 'אחרי המקלחת', time: '19:30', small: true },
  { id: 'movie', e: '🎬', t: 'לִפְנֵי הַסֶּרֶט', sub: '', p: 'לפני הסרט', time: '20:00', small: true },
  // כיתות ה–ו: רגעים של ילדים גדולים יותר
  { id: 'homework', e: '📚', t: 'אַחֲרֵי שִׁעוּרֵי הַבַּיִת', sub: '', p: 'אחרי שיעורי הבית', time: '17:30', big: true },
  { id: 'evening', e: '🌙', t: 'בָּעֶרֶב, לִפְנֵי הַשֵּׁנָה', sub: '', p: 'בערב, לפני השינה', time: '20:30', big: true },
];
/** הרגעים שמוצגים לילד: big = כיתות ה–ו */
export const anchorsFor = big => ANCHORS.filter(a => (big ? !a.small : !a.big));
export const DAYS = ['רִאשׁוֹן', 'שֵׁנִי', 'שְׁלִישִׁי', 'רְבִיעִי', 'חֲמִישִׁי', 'שִׁשִּׁי', 'שַׁבָּת'];
export const DAYS_SHORT = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
export const DAYS_P = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
export const GOALS = [3, 4, 5, 6, 7];
export const MINS = [5, 10, 15, 20];
export const WEEK_TICKETS = 2;   // עמדתם ביעד השבועי = 2 כרטיסים (מחוץ למכסה היומית)

export const anchorOf = id => ANCHORS.find(a => a.id === id) || ANCHORS[3];
export const newPlan = big => ({ v: 1, at: big ? 'homework' : 'shower', times: {}, busy: [], goal: 4, mins: 10 });
/** השעה של עוגן: מה שההורה קבע באזור ההורים (settings.planTimes) ← מה שנקבע יחד במשחק ← ברירת מחדל */
export const timeOf = (P, id, setTimes) => (setTimes && setTimes[id]) || (P && P.times && P.times[id]) || anchorOf(id).time;
export const freeDays = P => 7 - ((P && P.busy) || []).length;
export const fixGoal = P => { P.goal = Math.max(1, Math.min(P.goal || 4, freeDays(P))); return P; };

const pad = n => String(n).padStart(2, '0');
export const toMin = hhmm => { const [h, m] = String(hhmm || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
export const fromMin = m => `${pad(Math.floor(((m % 1440) + 1440) % 1440 / 60))}:${pad(((m % 60) + 60) % 60)}`;
export const shiftTime = (hhmm, d) => fromMin(Math.max(6 * 60, Math.min(21 * 60 + 30, toMin(hhmm) + d)));

/** "עכשיו" כחלקים: תאריך ISO, יום בשבוע (0=ראשון), דקות מחצות. tz – למשל 'Asia/Jerusalem' בשרת; בלי tz – השעון של המכשיר */
export function nowParts(d = new Date(), tz) {
  const o = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short', ...(tz ? { timeZone: tz } : {}) };
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', o).formatToParts(d).map(x => [x.type, x.value]));
  const iso = `${p.year}-${p.month}-${p.day}`, dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { iso, dow, min: (+p.hour % 24) * 60 + +p.minute };
}
/** ה־ISO של יום ראשון בשבוע של התאריך (השבוע מתחיל ביום ראשון, כמו בטבלת האלופים) */
export function weekOf(iso, dow) {
  const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}

/** המצב השבועי: כמה ימים שיחקו השבוע, כמה צריך, וכמה ימים פנויים נשארו (כולל היום אם עוד לא שיחקו) */
export function weekState(S, np) {
  const P = S && S.plan; if (!P) return null;
  const key = weekOf(np.iso, np.dow), W = S.planWk && S.planWk.key === key ? S.planWk : { key, days: [] };
  const played = W.days.includes(np.iso), done = W.days.length, goal = Math.min(P.goal || 4, 7);
  let left = 0; for (let k = np.dow + (played ? 1 : 0); k < 7; k++) if (!(P.busy || []).includes(k)) left++;
  const need = Math.max(0, goal - done);
  return { key, days: W.days, done, goal, need, left, played, reached: done >= goal, risk: need > 0 && need >= left, busyToday: (P.busy || []).includes(np.dow), paid: !!W.paid };
}

/** נקרא בכל שמירה: אם נוספה משימה היום – היום נספר כ"שיחקנו". מחזיר 'goal' ברגע שהגיעו ליעד השבועי (פעם אחת בשבוע) */
export function planTick(S, np) {
  if (!S || !S.plan) return '';
  const key = weekOf(np.iso, np.dow);
  if (!S.planWk || S.planWk.key !== key) {
    if (S.planWk && S.planWk.key) S.planPrev = { key: S.planWk.key, done: S.planWk.days.length, goal: Math.min(S.plan.goal || 4, 7) };   // לסיכום של "שבוע חדש"
    S.planWk = { key, days: [], paid: false, lastTasks: S.planWk ? S.planWk.lastTasks : S.tasks || 0 };
  }
  const W = S.planWk;
  if (W.lastTasks == null) W.lastTasks = S.tasks || 0;
  if ((S.tasks || 0) > W.lastTasks) {
    W.lastTasks = S.tasks || 0;
    if (!W.days.includes(np.iso)) { W.days.push(np.iso); if (!W.paid && W.days.length >= Math.min(S.plan.goal || 4, 7)) { W.paid = true; return 'goal'; } return 'day'; }
  }
  return '';
}

/** השרת: האם עכשיו זמן התזכורת של הילד? (10 דק' לפני העוגן ועד 50 דק' אחריו, רק ביום פנוי, רק אם עוד לא שיחקו היום) */
export function slotDue(S, np, setTimes) {
  const P = S && S.plan; if (!P || P.off) return null;
  if ((P.busy || []).includes(np.dow)) return null;
  const W = weekState(S, np); if (!W || W.played) return null;
  const at = anchorOf(P.at), t = toMin(timeOf(P, P.at, setTimes));
  if (np.min < t - 10 || np.min > t + 50) return null;
  return { anchor: at, time: fromMin(t), mins: P.mins || 10, week: W };
}

/** מה כתוב בתזכורת להורה (בלי ניקוד – אזור ההורים). כמה ילדים באותו זמן – הודעה אחת */
export function parentSlotMsg(items) {
  const names = items.map(x => x.name), who = names.length > 1 ? names.slice(0, -1).join(', ') + ' ו' + names[names.length - 1] : names[0];
  const a = items[0].due.anchor, risk = items.find(x => x.due.week.risk && x.due.week.need > 0), streak = items.find(x => x.streak >= 2);
  const wk = items.map(x => `${x.name} ${x.due.week.done}/${x.due.week.goal}`).join(' · ');
  if (risk) return { title: `⚠️ היעד השבועי של ${risk.name} בסכנה`, body: `נשארו ${risk.due.week.left} ימים ועוד ${risk.due.week.need} משחקים ליעד. היום ${a.p} – ${risk.due.mins} דקות מספיקות. (${wk})` };
  if (streak) return { title: `🔥 הרצף של ${streak.name} (${streak.streak} ימים) נשבר הלילה`, body: `${a.e} ${a.p} – כמו שקבעתם יחד. ${streak.due.mins} דקות מספיקות. השבוע: ${wk}` };
  return { title: `${a.e} ${a.p}: הזמן של ${who}!`, body: `${names.length > 1 ? 'הם בחרו' : `${who} ${items[0].f ? 'בחרה' : 'בחר'}`} את הזמן הזה יחד איתך. ${items[0].due.mins} דקות. השבוע: ${wk}` };
}
/** הודעה למכשיר של הילד (עם ניקוד) */
export function kidSlotMsg(due, girl) {
  const a = due.anchor;
  if (girl) { const m = kidSlotMsg(due); return { title: femKid(m.title), body: femKid(m.body) }; }   // 👧 לבת
  return { title: `${a.e} הַזְּמַן שֶׁבָּחַרְתָּ הִגִּיעַ!`, body: `${a.t} – ${due.mins} דַּקּוֹת, וְהַשָּׁבוּעַ ${due.week.done}/${due.week.goal}` };
}
/** סיכום שבועי למוצאי שבת */
export function weekSummaryMsg(items) {
  const line = items.map(x => `${x.name} ${x.w.done}/${x.w.goal}${x.w.reached ? ' ✓' : ''}`).join(' · ');
  const all = items.every(x => x.w.reached);
  return { title: all ? `🏆 עמדתם ביעד השבוע! ${line}` : `📅 סיכום השבוע: ${line}`,
    body: all ? 'כל הכבוד לכם. מחר מתחיל שבוע חדש – לשמור על אותה תוכנית?' : 'מחר מתחיל שבוע חדש. שווה לשבת 2 דקות עם הילד ולבדוק יחד: הזמן שבחרתם עובד? אולי להזיז?' };
}
