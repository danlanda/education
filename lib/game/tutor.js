/* 🎙️ המורה לאנגלית – נתונים ועזרים (בלי ממשק).
   המורה עצמה היא סוכנת קולית ב־ElevenLabs. כאן מכינים לה את מה שהיא צריכה לדעת על הילד:
   שם באנגלית, רמה, נושא השיעור, מילים שהוא כבר תרגל, ומה היה בשיעור הקודם. */
import { WORDS, enState } from './english.js';

/** נושאי השיחה – מתחלפים משיעור לשיעור */
export const TUTOR_TOPICS = [
  ['animals', 'חַיּוֹת', '🐾'],
  ['food I like', 'אֹכֶל', '🍕'],
  ['colors and clothes', 'צְבָעִים וּבְגָדִים', '👕'],
  ['sports and games', 'סְפּוֹרְט וּמִשְׂחָקִים', '⚽'],
  ['my family and my home', 'מִשְׁפָּחָה וּבַיִת', '🏠'],
  ['the weather and seasons', 'מֶזֶג אֲוִיר', '🌦️'],
  ['school things', 'בֵּית סֵפֶר', '🎒'],
  ['my body', 'הַגּוּף', '🖐️'],
  ['toys and fun', 'צַעֲצוּעִים', '🧸'],
  ['the sea and the beach', 'הַיָּם', '🌊'],
  ['numbers and counting', 'מִסְפָּרִים', '🔢'],
  ['dinosaurs and space', 'דִּינוֹזָאוּרִים וְחָלָל', '🦖'],
];

export const TUTOR_PER_DAY = 2;          // שיעורים ביום (כל שיעור עד 8 דקות)
export const TUTOR_STAR_COINS = 3;       // מטבעות לכל כוכב שהמורה נותנת
export const TUTOR_DONE_COINS = 15;      // בונוס על שיעור שלם

const KNOWN_NAMES = { 'גור': 'Gur', 'ינאי': 'Yinai', 'יובל': 'Yuval' };
const MAP = { 'א': 'a', 'ב': 'b', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ו': 'o', 'ז': 'z', 'ח': 'ch', 'ט': 't', 'י': 'i', 'כ': 'k', 'ך': 'ch', 'ל': 'l', 'מ': 'm', 'ם': 'm', 'נ': 'n', 'ן': 'n', 'ס': 's', 'ע': 'a', 'פ': 'p', 'ף': 'f', 'צ': 'tz', 'ץ': 'tz', 'ק': 'k', 'ר': 'r', 'ש': 'sh', 'ת': 't' };

/** השם של הילד באותיות לטיניות – כדי שהמורה תגיד אותו נכון */
export function nameEn(name) {
  const plain = String(name || '').replace(/[֑-ׇ]/g, '').trim();
  if (!plain) return 'friend';
  if (KNOWN_NAMES[plain]) return KNOWN_NAMES[plain];
  if (!/[א-ת]/.test(plain)) return plain.slice(0, 20);
  const s = [...plain].map(c => MAP[c] ?? (/\s/.test(c) ? ' ' : '')).join('');
  return s ? s[0].toUpperCase() + s.slice(1) : 'friend';
}

export function tutorState(S) {
  const T = S.tutor = S.tutor || {};
  if (!T.n) T.n = 0;                 // כמה שיעורים היו
  if (!T.words) T.words = [];        // מילים שהמורה לימדה [{en, he, e}]
  if (!T.stars) T.stars = 0;
  return T;
}

export function todayLessons(T, today) { return (T.day || {}).d === today ? T.day.n : 0; }

export function nextTopic(T) { return TUTOR_TOPICS[T.n % TUTOR_TOPICS.length]; }

/** המשתנים שנשלחים לסוכנת בתחילת השיחה */
export function tutorVars(S, name) {
  const En = enState(S), T = tutorState(S), [topic] = nextTopic(T);
  const practiced = Object.entries(En.m || {}).filter(([k, m]) => k[0] === 'w' && m.ok > 0).map(([k]) => k.slice(1));
  const fromBank = WORDS.filter(w => w[2] <= En.lv).map(w => w[0]);
  const taught = T.words.map(w => w.en);
  const known = [...new Set([...taught, ...practiced, ...fromBank])].slice(0, 40);
  return {
    child_name: nameEn(name),
    level: `${En.lv} of 3`,
    topic,
    known_words: known.join(', ') || 'none yet',
    lesson_no: String(T.n + 1),
    last_summary: T.last ? `${T.last.topic}: ${T.last.went_well || ''} New words: ${T.last.new_words || ''}. Practice next: ${T.last.practice_next || ''}`.slice(0, 400) : 'This is the first lesson.',
  };
}

/** "dog=כלב, cat=חתול" → [{en, he}] */
export function parseWords(s) {
  return String(s || '').split(/[,،;\n]/).map(x => x.split('=').map(y => y.trim())).filter(p => p[0]).map(([en, he]) => ({ en: en.slice(0, 30), he: (he || '').slice(0, 30) })).slice(0, 10);
}
