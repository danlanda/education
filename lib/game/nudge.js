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
export const IDLE_MIN = 4;     // "מזמן" = לפחות 4 ימים

export function nudgeState(S) {
  const today = dayIdx();
  S.nudge = S.nudge || { start: today, seen: {}, sug: null, hist: [] };
  return S.nudge;
}
export function nudgeTouch(N, key, today = dayIdx()) { N.seen[key] = today; }
export const idleDays = (N, key, today = dayIdx()) => today - (N.seen[key] ?? N.start);
export const knownIdle = (N, key) => N.seen[key] != null;

/** בוחר הצעה. cands: [{key, ok}] – רק מה שפתוח ואפשר לעשות היום. lv: {area: [lv, max]} */
export function pickNudge(N, cands, lv, today = dayIdx()) {
  const recent = N.hist.slice(-2);
  const scored = cands.filter(c => c.ok).map(c => {
    const idle = idleDays(N, c.key, today), st = c.key.startsWith('s:') ? STATIONS[c.key.slice(2)] : null;
    const area = st ? st.area : AREA_OF_WORLD, [l, m] = lv[area] || [1, 5];
    const weak = (1 - (l - 1) / Math.max(1, m - 1)) * 4;                     // תחום חלש – עד 4 נקודות
    const core = !st || CORE.has(c.key.slice(2)) ? 2 : 0;
    return { ...c, idle, score: Math.min(idle, 14) + weak + core - (recent.includes(c.key) ? 6 : 0) };
  }).filter(c => c.idle >= IDLE_MIN).sort((a, b) => b.score - a.score || (a.key < b.key ? -1 : 1));
  return scored[0] || null;
}

/** האם הגיע הזמן להצעה חדשה? */
export function nudgeDue(N, today = dayIdx()) {
  const s = N.sug;
  if (!s) return today - N.start >= 1;                 // לא ביום הראשון של הפיצ'ר
  if (s.d === today) return false;
  return today - s.d >= GAP || (s.done && today > s.d);
}
export function nudgeSet(N, c, today = dayIdx()) {
  N.sug = { d: today, key: c.key, idle: c.idle, known: knownIdle(N, c.key), shown: false, done: false };
  N.hist = [...N.hist, c.key].slice(-6);
  return N.sug;
}
/** ההצעה של היום (או מאתמול, אם עוד לא עברו יומיים) – כל עוד לא הושלמה */
export const nudgeLive = (N, today = dayIdx()) => N.sug && !N.sug.done && today - N.sug.d < GAP ? N.sug : null;

export const CHEST = [60, 80, 100, 150];   // מטבעות לפני C() – בחירה אקראית בתיבה
