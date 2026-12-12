/* 📚 תוכנית הלימודים לפי משרד החינוך – הבסיס של המשחק לכל גיל (גן חובה עד כיתה ו׳).
   לכל כיתה: יעדים בעברית (קריאה, הבנה, לשון), כתיבה, חשבון, אנגלית – ומעליהם ידע כללי (העולמות).
   לכל יעד: איפה מתרגלים אותו במשחק, ואיך יודעים מה המצב (מהנתונים שהמשחק כבר אוסף).
   יעד שלא מתרגלים במשחק (למשל כתב יד או גאומטריה עם סרגל) מסומן out – מראים להורה רעיון לבית. */
import { MT, MT_PARENT, topicsOf, topicStatus, currState, expectedNow, yearPos, yearLabel } from './mathcurr.js';
export { yearPos, yearLabel };

export const GRADES = [{ g: 0, n: 'גן חובה' }, { g: 1, n: 'כיתה א׳' }, { g: 2, n: 'כיתה ב׳' }, { g: 3, n: 'כיתה ג׳' }, { g: 4, n: 'כיתה ד׳' }, { g: 5, n: 'כיתה ה׳' }, { g: 6, n: 'כיתה ו׳' }];
export const SUBJ = [
  { id: 'heb', e: '📖', n: 'עברית: קריאה, הבנה ולשון' },
  { id: 'write', e: '✏️', n: 'כתיבה' },
  { id: 'math', e: '🔢', n: 'חשבון' },
  { id: 'en', e: '🇬🇧', n: 'אנגלית' },
  { id: 'know', e: '🌍', n: 'ידע כללי – מעבר לליבה' },
];
const plain = s => String(s || '').replace(/[֑-ׇ]/g, '');

/* ---------- גן חובה (תוכנית הליבה לגן) ---------- */
const GAN = {
  heb: [
    { id: 'k_rhyme', t: 'מודעות פונולוגית: חריזה', how: 'משחק החרוזים', kg: ['rhyme'] },
    { id: 'k_syll', t: 'פירוק מילה להברות (מחיאות כף)', how: 'מחיאות כפיים, הרובוט מדבר לאט, הברות', kg: ['clap', 'robot', 'syll'] },
    { id: 'k_first', t: 'הצליל הפותח (והסוגר) של מילה', how: 'באיזו אות מתחילה המילה, מה מתחיל כמו', kg: ['first', 'starts'] },
    { id: 'k_letters', t: 'הכרת האותיות – שם וצליל', how: 'אות חדשה בכל פרק, בלוני אותיות, זוגות', kl: true },
    { id: 'k_word', t: 'קריאת מילה ראשונה (אות + ניקוד)', how: 'מילה ראשונה', kg: ['word'] },
    { id: 'k_listen', t: 'הקשבה לסיפור והבנתו, אוצר מילים ושיח', how: 'הסיפורים מוקראים לו, ושאלות בקול על מה ששמע', listen: true },
  ],
  write: [
    { id: 'k_trace', t: 'כתיבה ראשונית: ציור אותיות לפי סדר הקווים', how: 'ציור אות', kg: ['trace'] },
    { id: 'k_name', t: 'כתיבת השם שלו', how: '', out: 'לכתוב יחד את השם על ציור או ברכה – בכל פעם קצת יותר לבד' },
    { id: 'k_motor', t: 'מוטוריקה עדינה: ציור, גזירה, אחיזת עיפרון', how: 'ציור מודרך', kg: ['draw'], out: 'גזירה, הדבקה ופלסטלינה – שווה כמה דקות ביום' },
  ],
  math: [
    { id: 'k_count', t: 'מנייה עד 30, ספירת עד 20 חפצים, זיהוי הספרות 0–10', how: 'ספירה, להאכיל את הדרקון', kg: ['count', 'feed'], kn: 10 },
    { id: 'k_more', t: 'השוואת כמויות: איפה יותר / פחות', how: 'איפה יותר', kg: ['more', 'compare'] },
    { id: 'k_add', t: 'הוספה והחסרה עד 10 עם חפצים ותמונות', how: 'חיבור, חיסור, זוגות שמשלימים', kg: ['add', 'sub', 'bond'] },
    { id: 'k_numline', t: 'סדר המספרים, הקודם והעוקב', how: 'קפיצות על הקו', kg: ['hop'] },
    { id: 'k_shapes', t: 'צורות: עיגול, משולש, ריבוע, מלבן', how: 'צורות', kg: ['shapes'] },
    { id: 'k_pattern', t: 'תבניות וסדרות, מיון ומה לא שייך', how: 'מה הבא בתור, מה לא שייך', kg: ['pattern', 'odd'] },
    { id: 'k_measure', t: 'מדידה והשוואה: ארוך/קצר, כבד/קל', how: '', out: 'להשוות בבית: מי ארוך יותר, מה כבד יותר – ולנחש לפני שבודקים' },
  ],
  en: [
    { id: 'k_en', t: 'אין דרישה באנגלית בגן – רק חשיפה בכיף: שירים ומילים', how: 'אנגלית בקול: אותיות ומילים ראשונות', enKid: true },
  ],
};

/* ---------- עברית: קריאה, הבנה ולשון ---------- */
const DIM_E = ['explicit'], DIM_I = ['implicit'], DIM_H = ['interpret', 'evaluate'];
const HEB = {
  1: [
    { id: 'h1_dec', t: 'רכישת הקריאה בניקוד מלא – עד סוף כיתה א׳ לכל המאוחר', how: 'כל דף בסיפור – שורה אחרי שורה, עם הקראה כשצריך', read: 1 },
    { id: 'h1_exp', t: 'הבנת טקסט קצר: איתור מידע שכתוב בו', how: 'שאלות על הסיפור בכל פרק', dim: DIM_E },
    { id: 'h1_ling', t: 'ידע לשוני ראשון: יחיד ורבים, זכר ונקבה, הפכים', how: 'שאלות "ידע לשוני" מתוך הסיפור', ling: ['plural', 'agree', 'opp'] },
  ],
  2: [
    { id: 'h2_flu', t: 'קריאה שוטפת ומדויקת של טקסטים מנוקדים', how: 'קריאת דפי הסיפור (המשחק מודד מהירות)', read: 2 },
    { id: 'h2_exp', t: 'הבנה: מידע גלוי ומסקנות פשוטות', how: 'שאלות על הסיפור ומרוץ הסיפור', dim: [...DIM_E, ...DIM_I] },
    { id: 'h2_ling', t: 'לשון: משפחות מילים, סיומות של זכר/נקבה ויחיד/רבים, זמנים', how: 'שאלות "ידע לשוני"', ling: ['root', 'agree', 'plural', 'tense', 'syn'] },
  ],
  3: [
    { id: 'h3_flu', t: 'קריאה שוטפת – ומכיתה ג׳ מבססים קריאה בלי ניקוד', how: 'דפי הסיפור; אפשר לכבות ניקוד בהגדרות כשמוכן', read: 3 },
    { id: 'h3_dims', t: 'הבנת הנקרא בכל הממדים: גלוי, משתמע, פרשנות, הערכה', how: 'שאלות הסיפור מתויגות לפי ממדי ההבנה', dim: [...DIM_E, ...DIM_I, ...DIM_H] },
    { id: 'h3_ling', t: 'לשון מתוך הטקסט: פעלים, תארים, מילות זמן, כינויי גוף, התאמה', how: '2 שאלות "ידע לשוני" בכל פרק', ling: ['verb', 'adj', 'time', 'pron', 'agree', 'tense'] },
    { id: 'h3_vocab', t: 'אוצר מילים: מילים נרדפות והפכים', how: 'שאלות לשון + אקדמיית המילים', ling: ['syn', 'opp'] },
  ],
  4: [
    { id: 'h4_flu', t: 'קריאה עצמאית של טקסטים ארוכים בלי ניקוד (ניקוד עזר בלבד)', how: 'דפי הסיפור; לכבות ניקוד בהגדרות', read: 4 },
    { id: 'h4_info', t: 'הבנת טקסט מידעי: משתמע, פרשנות ומטרת הכותב', how: 'שאלות הסיפור (סיפורי אמת מלאים במידע)', dim: [...DIM_I, ...DIM_H] },
    { id: 'h4_root', t: 'שורש, זמן וגוף של הפועל, חלקי דיבר, מילות קישור', how: 'שאלות "ידע לשוני"', ling: ['root', 'tense', 'pron', 'verb', 'noun', 'adj', 'conn'] },
    { id: 'h4_punct', t: 'פיסוק, התאמה במין ובמספר, סמיכות', how: 'שאלות "ידע לשוני"', ling: ['punct', 'agree'] },
  ],
  5: [
    { id: 'h5_flu', t: 'קריאה שוטפת בלי ניקוד, גם בטקסטים מידעיים', how: 'דפי הסיפור בלי ניקוד', read: 5 },
    { id: 'h5_dims', t: 'הבנה מעמיקה: הסקה, פרשנות, הערכה והשוואה', how: 'שאלות הסיפור', dim: [...DIM_I, ...DIM_H] },
    { id: 'h5_ling', t: 'שורשים, בניינים וזמנים; מילות קישור', how: 'שאלות "ידע לשוני"', ling: ['root', 'tense', 'conn'] },
    { id: 'h5_gram', t: 'תחביר: חלקי משפט (נושא, נשוא), משפט מורכב', how: '', out: 'במשחק יש רק מעט מזה – כדאי לשאול בסוף פרק: "מי עשה? מה עשה?" על משפט מהסיפור' },
  ],
  6: [
    { id: 'h6_flu', t: 'קריאה עצמאית ומהירה בלי ניקוד', how: 'דפי הסיפור בלי ניקוד', read: 6 },
    { id: 'h6_dims', t: 'הבנה ביקורתית: עמדת הכותב, עובדה ודעה, השוואת מקורות', how: 'שאלות הערכה ופרשנות', dim: DIM_H },
    { id: 'h6_ling', t: 'שבעת הבניינים, פעיל וסביל, שורש ומשקל', how: 'שאלות "ידע לשוני"', ling: ['root', 'tense', 'verb'] },
    { id: 'h6_gram', t: 'תחביר וכל סימני הפיסוק: משפט פשוט, מורכב ומאוחה', how: '', out: 'פחות במשחק – אפשר לבקש ממנו לחבר שני משפטים מהסיפור עם "כי", "אבל", "לכן"' },
  ],
};
const WRITE = {
  1: [{ id: 'w1_words', t: 'כתיבת מילים ומשפטים קצרים', how: 'סדנת הכתיבה (משפטי פתיחה מוכנים)', write: 3 }, { id: 'w1_hand', t: 'כתב יד: צורת האותיות', how: '', out: 'כתיבה במחברת – המשחק מתרגל הקלדה, לא כתב יד' }],
  2: [{ id: 'w2_text', t: 'כתיבת סיפור קצר עם אירוע מרכזי, עם נקודה וסימן שאלה', how: 'סדנת הכתיבה – נושא חדש כל יום', write: 5 }, { id: 'w2_spell', t: 'איות נכון של מילים שכיחות', how: '', out: 'ההורה רואה את המכתבים בלשונית "מכתבים" – אפשר לתקן יחד בעדינות' }],
  3: [{ id: 'w3_text', t: 'כתיבת סיפור, מכתב ותיאור (פסקה שלמה)', how: 'סדנת הכתיבה + מכתבים ליובל', write: 8 }, { id: 'w3_spell', t: 'איות ופיסוק', how: '', out: 'לעבור יחד על מכתב אחד בשבוע' }],
  4: [{ id: 'w4_text', t: 'כתיבת טקסט מידעי וטקסט שמביע עמדה', how: 'סדנת הכתיבה', write: 12 }],
  5: [{ id: 'w5_text', t: 'כתיבה טיעונית ומידעית, כמה פסקאות', how: 'סדנת הכתיבה', write: 16 }],
  6: [{ id: 'w6_text', t: 'חיבור מאורגן: פתיחה, גוף, סיכום', how: 'סדנת הכתיבה', write: 20 }],
};
const EN = {
  1: [{ id: 'e1_oral', t: 'חשיפה בעל פה: מילים ושירים (לא חובה בכל בית ספר)', how: 'אנגלית באוזן + שיעור עם דיאנה', en: 'words' }],
  2: [{ id: 'e2_oral', t: 'חשיפה בעל פה: מילים יומיומיות והבנת משפטים קצרים', how: 'אנגלית באוזן + שיעור עם דיאנה', en: 'words' }],
  3: [
    { id: 'e3_abc', t: 'אנגלית חובה מכיתה ג׳ (רמת Pre-A1): קודם דיבור, אחר כך אותיות וצלילים', how: 'אנגלית באוזן – אות וצליל', en: 'sounds' },
    { id: 'e3_words', t: 'אוצר מילים בסיסי מעולם הילד', how: 'אנגלית באוזן + חזרה על מילים של דיאנה', en: 'words' },
    { id: 'e3_talk', t: 'הבנה בהאזנה ושיחה פשוטה', how: 'שיעור עם דיאנה', en: 'talk' },
  ],
  4: [
    { id: 'e4_read', t: 'קריאת מילים ומשפטים פשוטים (פענוח)', how: '', out: 'במשחק כרגע רק האזנה ושיחה – קריאה באנגלית עוד לא' },
    { id: 'e4_words', t: 'מעבר לרמת A1: אוצר המילים של Band I', how: 'חזרה על מילים + דיאנה', en: 'words' },
    { id: 'e4_q', t: 'הבנת שאלות ומשפטים בהאזנה', how: 'אנגלית באוזן – שאלות', en: 'q' },
  ],
  5: [
    { id: 'e5_words', t: 'אוצר מילים רחב (רמת היסוד)', how: 'חזרה על מילים + דיאנה', en: 'words' },
    { id: 'e5_talk', t: 'שיחה: לשאול, לענות ולספר על עצמו', how: 'שיעור עם דיאנה', en: 'talk' },
    { id: 'e5_read', t: 'קריאה והבנה של טקסט קצר', how: '', out: 'עוד לא במשחק – ספרון קצר באנגלית יחד לפני השינה' },
  ],
  6: [
    { id: 'e6_found', t: 'רמת A1: שימוש פעיל בכל מילות Band I – הבנה, שיחה, קריאה', how: 'שיעור עם דיאנה + חזרה', en: 'talk' },
    { id: 'e6_write', t: 'כתיבת משפטים ופסקה קצרה', how: '', out: 'עוד לא במשחק' },
  ],
};
/* חשבון: כל נושא במחולל = יעד */
const mathGoals = g => topicsOf(g).map(id => ({ id: 'm_' + id, t: MT_PARENT[id] || plain(MT[id].name), how: 'זירת החשבון + תרגיל בפרקים', m: id }));
const MATH_OUT = {
  1: [{ id: 'm1_geo', t: 'צורות וזמן (שעון)', how: '', out: 'למדוד יחד דברים בבית עם סרגל, ולקרוא את השעה בשעון מחוגים' }],
  2: [{ id: 'm2_geo', t: 'גאומטריה ומדידות: אורך, שעון, כסף; התחלקות ב־2, 5, 10', how: 'הכסף – בעסק ובבנק', out: 'שעון מחוגים: מה השעה? עוד כמה זמן לארוחה?' }],
  3: [{ id: 'm3_geo', t: 'גאומטריה: מצולעים, זוויות; מדידות וזמן', how: '', out: 'לחפש בבית צורות וזוויות ישרות' }],
  4: [{ id: 'm4_geo', t: 'גאומטריה: זוויות, משולשים, מקבילים ומאונכים', how: '', out: 'לשרטט יחד עם סרגל ומד־זווית' }],
  5: [{ id: 'm5_geo', t: 'גאומטריה ודיאגרמות', how: '', out: 'לבנות יחד דיאגרמה מנתונים אמיתיים (מזג אוויר, ספורט)' }],
  6: [{ id: 'm6_geo', t: 'קנה מידה, מעגל והיקפו, גאומטריה במרחב', how: '', out: 'עוד לא במשחק' }],
};

/* ---------- ידע כללי: מה העולמות במשחק מוסיפים מעבר לליבה ---------- */
export const KNOW = [
  { world: 'history', t: 'היסטוריה: דמויות ותקופות שעיצבו את העולם (בכיתה ו׳ – העולם היווני־רומי)', subj: 'היסטוריה ומורשת' },
  { world: 'science', t: 'מדע: כדור הארץ, מערכת השמש והחלל', subj: 'מדע וטכנולוגיה' },
  { world: 'lab', t: 'חשיבה מדעית: שאלה, השערה וניסוי', subj: 'מדע וטכנולוגיה' },
  { world: 'nature', t: 'טבע: יצורים חיים, ים וסביבה', subj: 'מדע וטכנולוגיה' },
  { world: 'geo', t: 'גאוגרפיה: יבשות, מדינות ומפות (בכיתה ה׳ לומדים מפות וחבל הים התיכון)', subj: 'גאוגרפיה ומולדת' },
  { world: 'stories', t: 'סיפורים אמיתיים על המצאות ותרבות', subj: 'תרבות וידע עולם' },
  { world: 'magic', t: 'אוצר מילים ושפה עשירה', subj: 'לשון' },
];

/** כל היעדים של כיתה: { heb, write, math, en } */
export function goalsOf(grade) {
  const g = Math.max(0, Math.min(6, +grade || 0));
  if (g === 0) return { heb: GAN.heb, write: GAN.write, math: GAN.math, en: GAN.en };
  return { heb: HEB[g], write: WRITE[g], math: [...mathGoals(g), ...(MATH_OUT[g] || [])], en: EN[g] };
}

/* ---------- מצב כל יעד – מהנתונים שהמשחק אוסף ---------- */
const sum = (o, keys) => keys.reduce((a, k) => ({ n: a.n + ((o || {})[k]?.n || 0), ok: a.ok + ((o || {})[k]?.ok || 0) }), { n: 0, ok: 0 });
const byRate = (r, need, good = .75) => (!r.n ? 'new' : r.n >= need && r.ok / r.n >= good ? 'good' : 'practice');
const pct = r => (r.n ? Math.round(r.ok / r.n * 100) : 0);
const kgRate = (s, games) => { const gs = ((s.kd || {}).gs) || {}, w = games.flatMap(g => gs[g] || []); return { n: w.length, ok: w.reduce((a, b) => a + b, 0) }; };
/** מהירות קריאה (מילים לדקה בקריאה שקטה של דף) – הערכה גסה בלבד, לא מבחן שטף */
const READ_WPM = [0, 30, 45, 60, 75, 85, 95];
const EN_KEY = { sounds: k => k[0] === 's', words: k => k[0] === 'w', q: k => k[0] === 'q' };

/** { st: 'good' | 'practice' | 'new' | 'out', info } */
export function goalStatus(goal, s, grade, pos = yearPos()) {
  s = s || {};
  if (goal.m) {
    const C = s.curr && s.curr.t ? s.curr : { t: {} }, x = C.t[goal.m];
    let st = topicStatus(C, goal.m);
    if (st === 'new' && !expectedNow(goal.m, pos)) return { st: 'later', info: '' };
    if (goal.m === 'g3_times' && s.times) { const known = Object.values(s.times.facts || {}).filter(f => (f.streak || f.st || 0) >= 2).length; if (known >= 80) st = 'good'; }
    return { st, info: x ? `${x.ok}/${x.n} נכון בניסיון ראשון · רמה ${x.lv || 1} מתוך 3` : '' };
  }
  if (goal.ling) { const r = sum(s.lingStat, goal.ling); return { st: byRate(r, 6), info: r.n ? `${pct(r)}% · ${r.n} שאלות` : '' }; }
  if (goal.dim) { const r = sum(s.dimStat, goal.dim); return { st: byRate(r, 10, .7), info: r.n ? `${pct(r)}% · ${r.n} שאלות` : '' }; }
  if (goal.read) {
    const K = s.skill || {}, wpm = K.read && K.read.wpm, n = (K.read && K.read.n) || 0;
    if (!n) return { st: 'new', info: '' };
    return { st: n >= 8 && wpm >= READ_WPM[goal.read] ? 'good' : 'practice', info: `${Math.round(wpm || 0)} מילים לדקה · ${s.soloPages || 0} עמודים לבד` };
  }
  if (goal.write) {
    const P = s.practice || {}, n = P.writes || 0, avg = (s.skill && s.skill.write && s.skill.write.avg) || 0;
    if (!n) return { st: 'new', info: '' };
    return { st: n >= 4 && avg >= goal.write * 2 ? 'good' : 'practice', info: `${n} מכתבים · ממוצע ${Math.round(avg)} מילים` };
  }
  if (goal.en) {
    const E = (s.en && s.en.m) || {};
    if (goal.en === 'talk') { const n = (s.tutor && s.tutor.n) || 0; return { st: !n ? 'new' : n >= 8 ? 'good' : 'practice', info: n ? `${n} שיעורים עם דיאנה` : '' }; }
    const ks = Object.keys(E).filter(EN_KEY[goal.en]), r = ks.reduce((a, k) => ({ n: a.n + E[k].n, ok: a.ok + E[k].ok }), { n: 0, ok: 0 });
    const known = ks.filter(k => (E[k].st || 0) >= 2).length + (goal.en === 'words' && s.rev ? Object.values(s.rev.w || {}).filter(x => x.box >= 3).length : 0);
    return { st: !r.n && !known ? 'new' : known >= (goal.en === 'words' ? 40 : goal.en === 'sounds' ? 20 : 10) ? 'good' : 'practice', info: r.n || known ? `${known} פריטים שהוא יודע` : '' };
  }
  if (goal.enKid) { const n = ((s.en && s.en.rounds) || 0); return { st: n ? 'practice' : 'new', info: n ? `${n} סבבים` : '' }; }
  if (goal.kl) { const k = s.kd || {}, L = (k.letters || []).length; return { st: !L ? 'new' : L >= 15 ? 'good' : 'practice', info: L ? `${L} אותיות נפתחו` : '' }; }
  if (goal.kg) { const r = kgRate(s, goal.kg); if (goal.kn && ((s.kd || {}).nums || []).length) r.n = Math.max(r.n, 1); return { st: byRate(r, 8, .8), info: r.n ? `${pct(r)}% נכון` : goal.out ? '' : '' }; }
  if (goal.listen) { const n = (s.done || []).length; return { st: !n ? 'new' : n >= 10 ? 'good' : 'practice', info: n ? `${n} פרקים` : '' }; }
  return { st: 'out', info: '' };
}
/** סיכום לכיתה: כמה יעדים בשליטה מתוך אלה שמתרגלים במשחק */
export function gradeSummary(s, grade, pos = yearPos()) {
  const G = goalsOf(grade), sts = Object.values(G).flat().filter(x => !x.out || x.kg).map(x => goalStatus(x, s, grade, pos).st).filter(x => x !== 'later');
  return { good: sts.filter(x => x === 'good').length, practice: sts.filter(x => x === 'practice').length, all: sts.length };
}
export { currState };
