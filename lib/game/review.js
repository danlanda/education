/* 🔁 חזרה על המילים של דיאנה + 🗺️ מסלול השיעורים והתעודות.
   חזרה מרווחת: כל מילה שנלמדה בשיעור חוזרת אחרי יום, 3 ימים, שבוע, שבועיים וחודש. טעות → חוזרת מחר.
   המילים עצמן (עם תרגום ותמונה) – envocab.js. כאן רק החוקים; הציור – engine.js / engames.js. */
import { allVocab, vocabOf } from './envocab.js';
import { lessonsFor } from './tutor.js';

export const REV_STEPS = [0, 1, 3, 7, 14, 30];   // תיבה → כמה ימים עד החזרה הבאה
export const REV_COINS = 2;                       // לכל מילה נכונה בחזרה (לפני C())
export const CERT_COINS = 120;                    // תעודה (לפני C())

const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
let VOC = null;
const voc = () => VOC || (VOC = new Map(allVocab().map(v => [v[0].toLowerCase(), v])));
export const vocabEntry = en => voc().get(String(en || '').toLowerCase()) || null;

export function revState(S) { S.rev = S.rev || { w: {} }; return S.rev; }
/** מילים חדשות נכנסות לחזרה – כבר היום (אם לא עשה את משחק החזרה, הן יחכו לו בתחנה) */
export function revAdd(R, ens, today) { for (const en of ens) { const k = en.toLowerCase(); if (!R.w[k] && vocabEntry(k)) R.w[k] = { box: 0, due: today, n: 0 }; } }
export function revMark(R, en, ok, today) {
  const r = R.w[String(en).toLowerCase()]; if (!r) return;
  r.n++; r.box = ok ? Math.min(r.box + 1, REV_STEPS.length - 1) : 1; r.due = today + REV_STEPS[r.box];
}
/** המילים שהגיע זמנן (הכי מאוחרות קודם) */
export const revDue = (R, today) => Object.entries(R.w).filter(([, r]) => r.due <= today).sort((a, b) => a[1].due - b[1].due || a[1].box - b[1].box).map(([k]) => k);
export const revKnown = R => Object.values(R.w).filter(r => r.box >= 3).length;   // "יודע" = עבר 3 חזרות

/** המילים של השיעור: קודם מה שדיאנה באמת הראתה, ואז שאר מילות השיעור */
export function lessonWords(topic, shown, max) {
  const list = vocabOf(topic), sh = new Set((shown || []).map(w => String(w.en || w).toLowerCase()));
  const hit = list.filter(v => sh.has(v[0].toLowerCase())), rest = list.filter(v => !sh.has(v[0].toLowerCase()));
  // מילים שדיאנה הראתה ואין להן מקום במאגר – לא נכנסות (אי אפשר להשמיע אותן בקול)
  return [...hit, ...rest].slice(0, max).map(v => v[0]);
}

/** משחק לגור: שומעים → פירוש · קוראים → פירוש · תמונה → בוחרים את המילה באנגלית */
export function gurReviewItems(ens, topic) {
  const lesson = vocabOf(topic), pool = allVocab();
  const kinds = ['word', 'rd', 'pe'];
  return ens.map(vocabEntry).filter(Boolean).map((v, i) => {
    const [en, he, e] = v, kind = kinds[i % 3];
    const others = shuffle([...lesson.filter(x => x[0] !== en), ...shuffle(pool).slice(0, 12)].filter(x => x[0].toLowerCase() !== en.toLowerCase()));
    if (kind === 'pe') {
      const o = shuffle([en, ...[...new Set(others.map(x => x[0]))].slice(0, 3)]);
      return { kind, key: 'v' + en.toLowerCase(), rev: en, say: en, en, he, show: e, opts: o, answer: o.indexOf(en), lat: true, noAuto: true };
    }
    const o = shuffle([he, ...[...new Set(others.map(x => x[1]).filter(h => h !== he))].slice(0, 3)]);
    return { kind, key: 'v' + en.toLowerCase(), rev: en, say: en, en, he, opts: o, answer: o.indexOf(he), text: kind === 'rd' ? en : '', noAuto: kind === 'rd' };
  });
}
/** משחק לינאי: שומעים מילה → נוגעים בתמונה */
export function kidReviewItems(ens) {
  const pool = allVocab();
  return ens.map(vocabEntry).filter(Boolean).map(([en, he, e]) => {
    const others = shuffle(pool.filter(x => x[2] !== e && x[0] !== en)).slice(0, 2);
    const o = shuffle([[en, he, e], ...others]);
    return { kind: 'kp', key: 'p' + en.toLowerCase(), rev: en, w: en, he, say: en, opts: o.map(x => x[2]), answer: o.findIndex(x => x[0] === en) };
  });
}

/* ---------- 🗺️ המסלול: יחידות (נגמרות בשיעור חזרה) ושלבים עם תעודה ---------- */
export const COURSE_LEVELS = {
  gur: [
    { upto: 12, e: '🗣️', tag: 'A1', name: 'מְדַבֵּר', en: 'Speaker' },
    { upto: 24, e: '📖', tag: 'A1+', name: 'מְסַפֵּר', en: 'Storyteller' },
    { upto: 36, e: '🌍', tag: 'A2', name: 'חוֹקֵר', en: 'Explorer' },
  ],
  kid: [
    { upto: 12, e: '🐣', tag: 'Pre-A1', name: 'אֶפְרוֹחַ', en: 'Little Chick' },
    { upto: 23, e: '🦊', tag: 'Pre-A1+', name: 'שׁוּעָל', en: 'Clever Fox' },
    { upto: 30, e: '🦁', tag: 'A1', name: 'אַרְיֵה', en: 'English Lion' },
  ],
};
/** מצב המסלול: שיעורים, יחידות, באיזה שלב ובאיזה סבב */
export function course(T, kids) {
  const L = lessonsFor(kids), total = L.length, round = Math.floor(T.n / total) + 1, at = T.n % total;
  const levels = COURSE_LEVELS[kids ? 'kid' : 'gur'];
  const units = []; let cur = [];
  L.forEach((l, i) => { cur.push({ i, topic: l[0], he: l[1], e: l[2], review: !l[4], done: i < at, next: i === at }); if (!l[4] || i === total - 1) { units.push(cur); cur = []; } });
  const lv = levels.findIndex(x => at < x.upto), from = lv > 0 ? levels[lv - 1].upto : 0;
  return { total, round, at, units, levels, lv: lv < 0 ? levels.length - 1 : lv, inLevel: at - from, levelLen: levels[Math.max(0, lv)].upto - from };
}
/** אחרי שיעור: האם נסגר שלב? (מחזיר את השלב שהושלם) */
export function certEarned(T, kids) {
  const total = lessonsFor(kids).length, at = T.n % total || (T.n ? total : 0), round = Math.ceil(T.n / total) || 1;
  const lv = COURSE_LEVELS[kids ? 'kid' : 'gur'].findIndex(x => x.upto === at);
  if (lv < 0) return null;
  const id = `r${round}L${lv}`; T.certs = T.certs || [];
  if (T.certs.includes(id)) return null;
  T.certs.push(id);
  return { id, lv, round, ...COURSE_LEVELS[kids ? 'kid' : 'gur'][lv] };
}

/** משפטים שנאמרים בקול לינאי – לרשימת ההקראה המותרת */
export const REV_KID = {
  start: 'בּוֹא נִזְכֹּר אֶת הַמִּלִּים שֶׁלָּמַדְנוּ עִם דִּיאָנָה!',
  done: 'כׇּל הַכָּבוֹד! זָכַרְתָּ אֶת הַמִּלִּים!',
  cert: 'וָאוּ! קִבַּלְתָּ תְּעוּדָה מִדִּיאָנָה!',
};
export const reviewKidLines = () => Object.values(REV_KID);
