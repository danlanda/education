/* 📋 מה מחכה להורה – רשימה אחת לכל מה שהילד מחכה בו להורה (אישור, תשובה, פרס, צילום),
   ומתי ואיך להזכיר. משמש גם את אזור ההורים (הכרטיס "מחכה לך") וגם את השרת (התזכורות לטלפון, /api/cron/slots).
   העיקרון (מה שמניע הורה): הילד מחכה לך · זה קצר · וזה קורה בזמן טוב – לא באמצע יום העבודה.
   - "עכשיו" (בקשת עזרה, מימוש כרטיסים): תזכורת אחרי 20–60 דק', עוד אחת אחרי שעתיים. 07:30–21:30.
   - "מחכה" (ניסוי, משימה משותפת, דף, מכתב, פרס שקנה, מבדק לוח הכפל): ערב (18:00–20:30)
     או בשעה וחצי שלפני הזמן שהילד קבע לשחק – "לפני שהילד משחק ב־17:00". פעם ביום לכל היותר, עד 3 פעמים לכל דבר.
   - "הכנה" (שאלון התמונה, סרטונים לאישור): עדין – פעם ב־3 ימים, עד פעמיים.
   הכול בלי ניקוד (אזור ההורים), בלשון נקבה לילדה (gAdult). */
import { isOwed, prizeTitle } from './game/rewards.js';
import { VIDEOS } from './game/videos.js';
import { JOINT } from './game/joint.js';
import { PAPER } from './game/paper.js';
import { challengeProgress, CHALLENGE_REASON } from './game/times.js';
import { gAdult, genderOf, femKid } from './gender.js';

const NIK = /[\u0591-\u05C7]/g;

/* ✍️ טקסט מנוקד (של המשחק) → טקסט להורה, בלי ניקוד ובכתיב מלא.
   הטקסטים במשחק כתובים בכתיב חסר עם ניקוד ("גִּבּוֹר", "צַיֵּר"). כשמורידים את הניקוד יוצא "גבור", "ציר" – ולפעמים מילה אחרת.
   כאן מתקנים את המילים שמגיעות לאזור ההורים (משימות משותפות, משימות דף, ניסויים, שמות פרקים, נושאי סרטונים, פריטים בחנות).
   g = 'f' – טקסט שמדבר אל הילד (אַתָּה, צַיֵּר) מומר קודם ללשון נקבה (femKid), כמו שהילדה רואה אותו במשחק. */
const MALE = new Map(Object.entries({
  גבור: 'גיבור', גבורים: 'גיבורים', דבור: 'דיבור', כחות: 'כוחות', מיחד: 'מיוחד', מיחדים: 'מיוחדים', לחתם: 'לחתום', כלם: 'כולם',
  אהל: 'אוהל', עגל: 'עגול', עגול: 'עיגול', עגולים: 'עיגולים', ספור: 'סיפור', נסוי: 'ניסוי', נסויים: 'ניסויים', נסיונות: 'ניסיונות',
  לשבר: 'לשבור', עכשו: 'עכשיו', גליתם: 'גיליתם', ניר: 'נייר', צידי: 'ציידי', לבדק: 'לבדוק', ובדק: 'ובדוק', אקדמית: 'אקדמיית', מלים: 'מילים',
  לאכל: 'לאכול', קפסה: 'קופסה', קפסת: 'קופסת', אבדתי: 'איבדתי', אדם: 'אדום', אדמה: 'אדומה', אדמים: 'אדומים', אמתי: 'אמיתי', ארך: 'ארוך', חרף: 'חורף', חשך: 'חושך', עינים: 'עיניים',
  ידים: 'ידיים', דאר: 'דואר', דוקא: 'דווקא', אזן: 'אוזן', האכל: 'האוכל', אמץ: 'אומץ', הגבה: 'הגובה', כחל: 'כחול', כחלה: 'כחולה',
  כמיות: 'כמויות', מבגר: 'מבוגר', מטילים: 'מטיילים', מוזאון: 'מוזיאון', צלום: 'צילום', שלחן: 'שולחן', כסאות: 'כיסאות', כסא: 'כיסא',
  צהבה: 'צהובה', ציר: 'צייר', צירי: 'ציירי', צירו: 'ציירו', צירת: 'ציירת', צפורים: 'ציפורים', חקים: 'חוקים', ותר: 'ויתר',
  לעבר: 'לעבור', לעמד: 'לעמוד', נקדה: 'נקודה', פסות: 'פיסות', פסת: 'פיסת', לשתיה: 'לשתייה', שתיה: 'שתייה', מבשלת: 'מבושלת',
  מגלה: 'מגילה', מדלית: 'מדליית', מלכדת: 'מלכודת', מנפח: 'מנופח', מסכן: 'מסוכן', מסכנות: 'מסוכנות', מצחיה: 'מצחייה', מטרף: 'מטורף',
  משלש: 'משולש', עפרון: 'עיפרון', עתון: 'עיתון', רבוע: 'ריבוע', שלש: 'שלוש', שתים: 'שתיים', שקוי: 'שיקוי', תכי: 'תוכי', תפל: 'תיפול',
  טפות: 'טיפות', טפה: 'טיפה', בניה: 'בנייה', חמץ: 'חומץ', שנתה: 'שינתה', שניה: 'שנייה', אוקינוס: 'אוקיינוס', כאלו: 'כאילו',
  לחשב: 'לחשוב', שיתפס: 'שיתפוס', יראה: 'ייראה', שיזרם: 'שיזרום', מבקש: 'מבוקש', המטה: 'המיטה', כח: 'כוח', הכח: 'הכוח', הכל: 'הכול', ברג: 'בורג',
}));
const maleWord = w => {
  if (MALE.has(w)) return MALE.get(w);
  for (let i = 1; i <= 3 && w.length - i >= 3; i++) {   // תחילית: ו / ה / ב / ל / מ / ש / כ (עד שלוש)
    if (!/^[ושהבלמכ]+$/.test(w.slice(0, i))) break;
    if (MALE.has(w.slice(i))) return w.slice(0, i) + MALE.get(w.slice(i));
  }
  return w;
};
// אחרי התיקון למילים: ציווי שמתנגש עם מילה אחרת, ופעלים שהמרת הנקבה לא תופסת
const FIX_M = [[/(^|[\s,.:–])ספר אותם/g, '$1ספור אותם'], [/(^|[\s,.:–])הפך כל/g, '$1הפוך כל']];
const FIX_F = [[/(^|[\s,.:–])חלק את/g, '$1חלקי את'], [/(^|[\s,.:–])המצא /g, '$1המציאי '], [/(^|[\s,.:–])(ו?)(עצב|קשט) /g, '$1$2$3י '],
  [/וסופר את/g, 'וסופרת את'], [/היית שואל /g, 'היית שואלת '], [/מדריכה המוזיאון/g, 'מדריכת המוזיאון']];
/** טקסט להורה: בלי ניקוד, בכתיב מלא (ולבת – הפנייה אל הילדה בלשון נקבה) */
export function plainHe(s, g = 'm') {
  let t = String(s ?? '');
  if (g === 'f' && /[\u0591-\u05C7]/.test(t)) t = femKid(t);
  t = t.replace(NIK, '');
  // "כתב" בציווי → "כתוב" (אבל "כתב מראה" ו"מרקו פולו כתב" נשארים)
  t = t.replace(/(^|[^\u05D0-\u05EA])(ו?)כתב(?![\u05D0-\u05EA])(?! מראה)/g, (all, a, v, i) => (/פולו $/.test(t.slice(0, i + a.length)) ? all : `${a}${v}כתוב`));
  t = t.replace(/[\u05D0-\u05EA]+/g, maleWord);
  for (const [re, to] of g === 'f' ? FIX_F : FIX_M) t = t.replace(re, to);
  return t.replace(/(^|[\s(])([ולמב])(\d)/g, '$1$2־$3');   // ל4 → ל־4
}
const plain = s => plainHe(s);
const ms = v => { if (!v) return null; const t = +new Date(v); return isNaN(t) ? null : t; };
const H = 36e5, MIN = 6e4, DAY = 24 * H;

/* כמה זמן לחכות לפני התזכורת הראשונה, כמה בין תזכורות, וכמה לכל היותר */
export const RULES = {
  now: { first: 20 * MIN, gap: 2 * H, max: 2 },
  wait: { first: 3 * H, gap: 20 * H, max: 2 },
  setup: { first: 2 * DAY, gap: 3 * DAY, max: 1 },
};

/** כל מה שמחכה להורה אצל ילד אחד.
 *  in: { child, state, reds (בקשות מימוש), ledger, letters, lifelines } – מה שיש (חסר = מדלגים). now – ms */
/** @param {{ child: any, state?: any, reds?: any[], ledger?: any[], letters?: any[], lifelines?: any[] }} d @param {number} [now] @returns {any[]} */
export function todoItems({ child, state, reds = [], ledger = [], letters = [], lifelines = [] }, now = Date.now()) {
  const st = state || {}, set = (child && child.settings) || {}, name = (child && child.name) || 'הילד';
  const g = genderOf(child), G = gAdult(g, name), id = child.id, base = `/admin/${id}`;
  const M = (m, f) => (g === 'f' ? f : m);   // משפטים שלמים לבן/לבת – בלי ניחוש
  const kinder = +child.grade === 0 || set.mode === 'kinder';
  const out = [];
  const add = (x) => out.push({ childId: id, name, g, ...x });

  // 📞 בקשת עזרה – הוא תקוע באמצע משימה
  const fresh = (v, days) => { const t = ms(v); return !t || now - t < days * DAY; };   // ישן מדי – הילד כבר המשיך הלאה
  for (const l of lifelines) if (l.child_id === id && l.status === 'open' && fresh(l.created_at, 1))
    add({ key: 'll:' + l.id, kind: 'now', exact: true, push: false, icon: '📞', at: ms(l.created_at), href: base + '?tab=lifeline',
      title: G`${name} מבקש עזרה`, short: 'לענות לבקשת עזרה', why: M('הוא נתקע באמצע משימה ומחכה לתשובה שלכם', 'היא נתקעה באמצע משימה ומחכה לתשובה שלכם'), time: '30 שניות' });
  // 🎟️ בקשה לממש כרטיסים
  for (const r of reds) if (r.child_id === id && r.status === 'pending' && fresh(r.created_at, 7))
    add({ key: 'red:' + r.id, kind: 'now', exact: true, icon: '🎟️', at: ms(r.created_at), href: base + '?tab=rewards', first: 60 * MIN,
      title: G`${name} רוצה לממש ${r.tickets || ''} כרטיסים`, short: 'לאשר מימוש כרטיסים', why: M('הוא הרוויח אותם ומחכה לאישור שלכם', 'היא הרוויחה אותם ומחכה לאישור שלכם'), time: '5 שניות' });
  // 🧪 ניסוי שעשו יחד – מחכה לאישור
  const labOk = set.labOk || {};
  for (const t of st.labs || []) if (t.status === 'asked' && !labOk[t.id])
    add({ key: 'lab:' + t.id, kind: 'wait', act: { lab: t.id }, icon: '🧪', at: ms(t.askedAt), href: base + '?tab=together',
      title: G`לאשר את הניסוי "${plain(t.title)}"`, short: `לאשר ניסוי`, why: M('הוא סימן שעשיתם אותו יחד, והכרטיס והמטבעות שלו מחכים לאישור שלכם', 'היא סימנה שעשיתם אותו יחד, והכרטיס והמטבעות שלה מחכים לאישור שלכם'), time: '10 שניות' });
  // 🤝 משימה משותפת
  const j = st.joint;
  if (j && j.status === 'asked' && !(set.jointOk && set.jointOk.id === j.id) && set.jointTasks !== false) {
    const task = JOINT.find(x => x.id === j.id);
    add({ key: 'joint:' + j.id + ':' + (j.askedAt || ''), kind: 'wait', act: { joint: j.id }, icon: '🤝', at: ms(j.askedAt), href: base + '?tab=together',
      title: G`לאשר את המשימה המשותפת${task ? ` "${plain(task.title)}"` : ''}`, short: 'לאשר משימה משותפת', why: M('הוא סימן שסיימתם יחד ומחכה לפרס', 'היא סימנה שסיימתם יחד ומחכה לפרס'), time: '10 שניות' });
  }
  // 📸 משימת דף – לצלם ולהעלות
  const p = st.paper, pok = set.paperOk;
  if (p && p.status === 'asked' && set.paperTasks !== false && !(pok && pok.id === p.id && (pok.at || '') >= (p.atIso || ''))) {
    const task = PAPER.find(x => x.id === p.id);
    add({ key: 'paper:' + p.id + ':' + (p.askedAt || ''), kind: 'wait', act: { paper: p.id }, icon: '📸', at: ms(p.askedAt), href: base + '?tab=together',
      title: G`לראות את הדף${task ? ` "${plain(task.title)}"` : ''}`, short: 'לראות את הדף', why: M('הוא סיים את הדף. מסתכלים ומאשרים בקליק (צילום – רק אם בא לכם)', 'היא סיימה את הדף. מסתכלים ומאשרים בקליק (צילום – רק אם בא לכם)'), time: '5 שניות' });
  }
  // ✉️ מכתב שלא נענה
  for (const l of letters) if (l.child_id === id && !l.reply && fresh(l.created_at, 7))
    add({ key: 'let:' + l.id, kind: 'wait', exact: true, push: false, optional: true, letter: l, icon: '✉️', at: ms(l.created_at), href: base + '?tab=letters',
      title: M(`${name} כתב לכם מכתב`, `${name} כתבה לכם מכתב`), short: 'מכתב (לא חובה לענות)', why: String(l.text || '').slice(0, 140), time: 'לא חובה' });
  // 🎁 פרס שקנה בכרטיסים ועוד לא קיבל
  for (const r of ledger) if (r.child_id === id && isOwed(r.reason))
    add({ key: 'owe:' + r.id, kind: 'wait', exact: true, max: 1, row: r, icon: '🎁', at: ms(r.created_at), href: base + '?tab=rewards', first: 20 * H,
      title: G`לתת ל${name}: ${plain(prizeTitle(r.reason))}`, short: `לתת פרס: ${plain(prizeTitle(r.reason))}`, why: M('הוא קנה את זה בכרטיסים שהרוויח. כשנתתם, מסמנים "נתנו"', 'היא קנתה את זה בכרטיסים שהרוויחה. כשנתתם, מסמנים "נתנו"'), time: '' });
  // 🏆 מוכן למבדק לוח הכפל
  if (!kinder && challengeProgress(st.times || {}).ready && !ledger.some(r => String(r.reason || '').startsWith(CHALLENGE_REASON)))
    add({ key: 'times', kind: 'wait', icon: '🏆', at: ms(st.times && st.times.readyAt) || null, href: base + '?tab=together', first: 20 * H,
      title: G`${name} מוכן למבדק לוח הכפל`, short: 'מבדק לוח הכפל', why: M('לפי המשחק הוא שולט בכל הלוח. מבדק קצר בעל פה, ואם עבר – 40 כרטיסים', 'לפי המשחק היא שולטת בכל הלוח. מבדק קצר בעל פה, ואם עברה – 40 כרטיסים'), time: '5 דקות' });
  // 🧩 שאלון "התמונה"
  if (!(set.diagFocus && set.diagFocus.at))
    add({ key: 'pic', kind: 'setup', icon: '🧩', at: ms(child.created_at), href: base + '?tab=picture',
      title: `לבנות את התמונה של ${name}`, short: 'שאלון התמונה', why: M('המשחק מתאים את עצמו אליו לפי התשובות', 'המשחק מתאים את עצמו אליה לפי התשובות'), time: '5–10 דקות' });
  // 🎬 סרטונים לאישור
  if (set.videos !== false) {
    const n = VIDEOS.filter(v => !v.own && !v.pre && !(set.videosOk || []).includes(v.id) && !(set.videosNo || []).includes(v.id)).length;
    if (n) add({ key: 'vid', kind: 'setup', icon: '🎬', at: ms(child.created_at), href: base + '?tab=settings',
      title: n === 1 ? 'סרטון אחד מחכה לאישור' : `${n} סרטונים מחכים לאישור`, short: n === 1 ? 'סרטון לאישור' : `${n} סרטונים לאישור`, push: false, why: M('הוא רואה סרטון רק אחרי שאישרתם. אפשר לאשר כמה בכל פעם', 'היא רואה סרטון רק אחרי שאישרתם. אפשר לאשר כמה בכל פעם'), time: '' });
  }
  return out;
}

/** "מהבוקר" / "כבר 3 שעות" / "מאתמול" / "כבר 3 ימים" */
export function ago(at, now = Date.now()) {
  if (!at) return '';
  const h = (now - at) / H;
  if (h < 1) return 'כבר ' + Math.max(5, Math.round((now - at) / MIN / 5) * 5) + ' דקות';
  if (h < 2) return 'כבר שעה';
  if (h < 20) return 'כבר ' + Math.round(h) + ' שעות';
  if (h < 44) return 'מאתמול';
  return 'כבר ' + Math.round(h / 24) + ' ימים';
}

/** האם עכשיו "זמן טוב" להורה: ערב, או השעה וחצי שלפני הזמן שהילד קבע לשחק.
 *  slots – [{name, min}] השעות של היום (דקות מחצות) של ילדים שעוד לא שיחקו. מחזיר {ok, before?} */
/** @param {{min:number}} np @param {any[]} [slots] @returns {{ok:boolean, before?:any}} */
export function goodTime(np, slots = []) {
  if (np.min < 7 * 60 + 30 || np.min > 21 * 60 + 30) return { ok: false };
  const before = slots.find(s => np.min >= s.min - 90 && np.min < s.min - 10);
  if (before) return { ok: true, before };
  return { ok: np.min >= 18 * 60 && np.min <= 20 * 60 + 30 };
}

/** מה לשלוח עכשיו למשפחה.
 *  items – כל ה־todoItems של המשפחה; log – {key: {n, last}} כמה תזכורות כבר יצאו ומתי;
 *  sentToday – כבר יצאה היום תזכורת "רגילה" למשפחה; np – nowParts; slots – ראו goodTime.
 *  מחזיר null או { msg:{title,body,url,urgent}, keys:[...] } */
/** @param {any[]} items @param {Record<string, any>} log @param {{ now?: number, np: any, slots?: any[], sentToday?: boolean }} opts @returns {null | { keys: string[], msg: { title: string, body: string, url: string, urgent: boolean } }} */
export function pickReminder(items, log, { now = Date.now(), np, slots = [], sentToday = false }) {
  // מאיזה רגע סופרים: זמן מדויק (נוצר ב־…) – ממנו; תאריך בלבד (askedAt) או בלי זמן – מהפעם הראשונה שהשרת ראה את זה
  for (const x of items) { const L = log[x.key] || {}; x.since = x.exact && x.at ? x.at : Math.max(x.at || 0, L.first || 0) || now; }
  const due = items.filter(x => {
    if (x.push === false) return false;   // מופיע רק בכרטיס באזור ההורים
    const R = RULES[x.kind], L = log[x.key] || { n: 0, last: 0 };
    if (L.n >= (x.max || R.max)) return false;
    if (now - x.since < (x.first || R.first)) return false;
    return !L.last || now - L.last >= R.gap;
  });
  if (!due.length) return null;
  const urgent = due.filter(x => x.kind === 'now');
  if (urgent.length) {
    if (np.min < 7 * 60 + 30 || np.min > 21 * 60 + 30) return null;
    const x = urgent[0], more = urgent.length - 1;
    return { keys: urgent.map(u => u.key), msg: { urgent: true, url: x.href,
      title: `⏳ ${x.title} – ${ago(x.since, now)}`,
      body: `${x.why}. ${x.time ? x.time + ' – ' : ''}לחצו כדי לטפל עכשיו${more ? ` (ועוד ${more})` : ''}` } };
  }
  if (sentToday) return null;
  const t = goodTime(np, slots); if (!t.ok) return null;
  // הכי חשוב קודם: מה שמחכה ("wait") לפני הכנה, והכי ישן קודם
  const list = [...due].sort((a, b) => (a.kind === 'setup') - (b.kind === 'setup') || a.since - b.since);
  const x = list[0], all = items.filter(i => i.push !== false && (i.kind !== 'setup' || list.some(d => d.key === i.key)));
  const kids = [...new Set(list.map(i => i.name))], G = gAdult(x.g, x.name);
  const last = (log[x.key] || { n: 0 }).n + 1 >= (x.max || RULES[x.kind].max);
  const lead = t.before ? `לפני ש${t.before.name} ${t.before.g === 'f' ? 'משחקת' : 'משחק'} ב־${t.before.time}: ` : '';
  let title, body;
  const setupOnly = list.every(i => i.kind === 'setup');
  if (setupOnly) {   // לא "מחכה לכם" – משהו קטן שעוזר למשחק להתאים את עצמו
    title = list.length === 1 ? `${x.icon} ${x.title}` : `💡 ${list.length} דברים קטנים שיעזרו למשחק להתאים את עצמו`;
    body = list.length === 1 ? `${lead}${x.why} (${x.time}).` : lead + list.map(i => `${i.icon} ${i.name}: ${i.short}`).join(' · ') + '.';
  } else if (list.length === 1) {
    title = `⏳ ${G`${x.name} מחכה לכם`} ${ago(x.since, now)}`.trim();
    body = `${lead}${x.title}. ${x.why}${x.time ? ` (${x.time})` : ''}.`;
  } else {
    title = kids.length === 1 ? `⏳ ${G`${x.name} מחכה לכם`} – ${all.length} דברים` : `⏳ ${all.length} דברים מחכים לכם`;
    body = lead + all.slice(0, 4).map(i => `${i.icon} ${kids.length > 1 ? i.name + ': ' : ''}${i.short}`).join(' · ') + (all.length > 4 ? ' ועוד' : '') + '. כמה דקות וזה מאחוריכם.';
  }
  if (last) body += ' (תזכורת אחרונה על זה)';
  return { keys: list.map(i => i.key), msg: { title, body, url: kids.length === 1 && list.length === 1 ? x.href : '/admin', urgent: false } };
}
