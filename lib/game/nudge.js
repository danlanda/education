/* 🧭 הַהַצָּעָה שֶׁל יוּבַל (גור): מדי פעם – עולם שלא ביקר בו זמן־מה, או אימון שלא עשה מזמן.
   עדיפות לתחום החלש (קריאה, חשבון, כתיבה, אנגלית), ובונוס "תיבת הפתעה" כשמסיימים.
   כאן רק החוקים; הציור והניווט – ב־engine.js. */

export const dayIdx = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

/** איזו פעילות הסתיימה – לפי סוג הרישום ביומן */
export const ACT_KEY = {
  practice_math: 's:math', practice_times: 's:times', practice_english: 's:en', english_lesson: 's:tutor',
  duel: 's:duel', practice_write: 's:write', practice_riddle: 's:riddle', biz_day: 's:money',
};

/** תחנות האימון: שם, משפט הזמנה, והתחום שהן מחזקות */
export const STATIONS = {
  math: { e: '🧮', name: 'זִירַת הַחֶשְׁבּוֹן', area: 'math', pitch: 'חֲמִשָּׁה תַּרְגִּילִים קְצָרִים – וְהָרָמָה שֶׁלְּךָ עוֹלָה.' },
  times: { e: '✖️', name: 'לוּחַ הַכֶּפֶל', area: 'math', pitch: 'סִבּוּב אֶחָד שֶׁל כֶּפֶל וְחִלּוּק – לִשְׁמֹר עַל הַמֹּחַ חַד.' },
  en: { e: '🇬🇧', name: 'אַנְגְּלִית בָּאֹזֶן', area: 'en', pitch: 'מִלִּים חֲדָשׁוֹת בְּאַנְגְּלִית – שׁוֹמְעִים וְעוֹנִים.' },
  tutor: { e: '👩‍🏫', name: 'שִׁעוּר עִם דִּיאָנָה', area: 'en', pitch: 'דִּיאָנָה שָׁאֲלָה עָלֶיךָ! שִׂיחָה קְצָרָה בְּאַנְגְּלִית.' },
  duel: { e: '⚡', name: 'זִירַת הַדּוּ־קְרָב', area: 'math', pitch: 'יָרִיב חָדָשׁ מְחַכֶּה לְךָ בַּזִּירָה. מִי יִהְיֶה מָהִיר יוֹתֵר?' },
  write: { e: '✍️', name: 'סַדְנַת הַכְּתִיבָה', area: 'write', pitch: 'כַּמָּה מִשְׁפָּטִים עַל הַנּוֹשֵׂא שֶׁל הַיּוֹם – וְיֵשׁ מִי שֶׁמְּחַכֶּה לִקְרֹא.' },
  riddle: { e: '🧩', name: 'מְעָרַת הַחִידוֹת', area: 'comp', pitch: 'חִידָה אַחַת שֶׁעוֹד לֹא פָּתַרְתָּ. מְסֻגָּל?' },
  money: { e: '🍦', name: 'הַדּוּכָן בַּחוֹף', area: 'math', pitch: 'הָאַרְטִיקִים מִתְגַּעְגְּעִים... קְרָא אֶת הָעִתּוֹן וּפְתַח אֶת הַדּוּכָן.' },
};
const AREA_OF_WORLD = 'read';
const CORE = new Set(['math', 'times', 'en', 'tutor', 'write', 'riddle']);   // הלימוד עצמו – קודם

export const GAP = 2;          // הצעה חדשה – לכל היותר פעם ביומיים
export const IDLE_W = 3;       // עולם: "מזמן" = 3 ימים ומעלה (העולמות – הכי חשובים)
export const IDLE_MIN = 4;     // תחנת אימון לבד: 4 ימים ומעלה
export const IDLE_COMBO = 2;   // תחנת אימון בתוך משימה משולבת: 2 ימים ומעלה

export function nudgeState(S) {
  const today = dayIdx();
  S.nudge = S.nudge || { start: today, seen: {}, sug: null, hist: [] };
  return S.nudge;
}
export function nudgeTouch(N, key, today = dayIdx()) { N.seen[key] = today; }
export const idleDays = (N, key, today = dayIdx()) => today - (N.seen[key] ?? N.start);
export const knownIdle = (N, key) => N.seen[key] != null;

/** מדרג הצעות. cands: [{key, ok}] – רק מה שפתוח ואפשר לעשות היום. lv: {area: [lv, max]}.
    עולמות: לפי כמה זמן לא ביקר (העולם הראשי – ההיסטוריה – קצת פחות, הוא ממילא בבית). תחנות: זמן + תחום חלש. */
export function rankNudges(N, cands, lv, min, today = dayIdx()) {
  const recent = N.hist.slice(-2);
  return cands.filter(c => c.ok).map(c => {
    const idle = idleDays(N, c.key, today), st = c.key.startsWith('s:') ? STATIONS[c.key.slice(2)] : null;
    const area = st ? st.area : AREA_OF_WORLD, [l, m] = lv[area] || [1, 5];
    const weak = st ? (1 - (l - 1) / Math.max(1, m - 1)) * 4 : 0;          // תחום חלש – עד 4 נקודות
    const core = st && CORE.has(c.key.slice(2)) ? 2 : 0, main = c.key === 'w:history' ? -3 : 0;
    return { ...c, idle, score: Math.min(idle, 21) + weak + core + main + (c.bonus || 0) - (recent.includes(c.key) ? 6 : 0) };
  }).filter(c => c.idle >= min).sort((a, b) => b.score - a.score || (a.key < b.key ? -1 : 1));
}

/** האם הגיע הזמן להצעה חדשה? */
export function nudgeDue(N, today = dayIdx()) {
  const s = N.sug;
  if (!s) return today - N.start >= 1;                 // לא ביום הראשון של הפיצ'ר
  if (s.d === today) return false;
  return today - s.d >= GAP || (s.done && today > s.d);
}
/** משימה משולבת: חלק 🗺️ עולם (עם עולמות חלופיים) + חלק 🏋️ אימון. כל חלק: {key, idle, known, alts?, got} */
export function nudgeSet(N, w, st, today = dayIdx(), alts = []) {
  const part = c => ({ key: c.key, idle: c.idle, known: knownIdle(N, c.key), got: false });
  const parts = [];
  if (w) parts.push({ ...part(w), alts: alts.map(part) });
  if (st) parts.push(part(st));
  N.sug = { d: today, parts, shown: false, done: false };
  N.hist = [...N.hist, ...parts.map(x => x.key)].slice(-8);
  return N.sug;
}
/** הצעות ישנות (חלק אחד, בלי parts) – ממירים */
export function nudgeNorm(s) {
  if (s && !s.parts && s.key) { s.parts = [{ key: s.key, idle: s.idle, known: s.known, alts: s.alts || [], got: !!s.done }]; delete s.key; delete s.alts; }
  return s;
}
/** ההצעה של היום (או מאתמול, אם עוד לא עברו יומיים) – כל עוד לא הושלמה */
export const nudgeLive = (N, today = dayIdx()) => N.sug && !N.sug.done && !N.sug.none && today - N.sug.d < GAP ? nudgeNorm(N.sug) : null;

export const CHEST = [60, 80, 100, 150];   // מטבעות לפני C() – בחירה אקראית בתיבה
export const CHEST_BIG = [120, 150, 200, 250];   // משימה משולבת (עולם + אימון) – תיבה גדולה
