/* 🧠 בנק השאלות של האי: כל יצור "שואל" מהתחום שלו – וזה מה שמניע את הקרב, את המשחקים ואת הבקשות של התושבים.
   התחומים: read (אוֹתִיּוֹת / לָשׁוֹן), num (חֶשְׁבּוֹן), en (אַנְגְּלִית), know (יֶדַע).
   הרמה באה מהמערכות שכבר יש: חשבון לפי תוכנית הלימודים (רמה לכל נושא + הזמן בשנה), אנגלית לפי רמת האנגלית,
   לשון לפי כיתה, ובגן – לפי האותיות והמספרים שינאי כבר פגש. כל תשובה נרשמת בחזרה (noteQ), כך שהמשחק מלמד גם כשמשחקים.
   שאלה = { el, kind, prompt?, show?, say?, sayEn?, options: [..], answer: index, latin?, topic?, enKey?, ling? } */
import { currState, roundTopics, topicProblem, noteMath, clampGrade, fmt } from './mathcurr.js';
import { numOptions, timesQ, storyQ, kidsDuelQuestions } from './duel.js';
import { timesState } from './times.js';
import { enState, enNote, gurRound, kidRound, enLetter } from './english.js';
import { KRIDDLES, KGROUPS } from './kinder-data.js';
import { READ_WORDS, RHYMES } from './kreading.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const opts = (right, wrong, n = 3) => { const o = shuffle([right, ...shuffle(wrong.filter(w => w !== right)).slice(0, n - 1)]); return { options: o, answer: o.indexOf(right) }; };

/* ---------- 📚 לָשׁוֹן לגור (ידע לשוני של כיתות ב–ד): הפכים, נרדפות, יחיד/רבים, התאמה, מה לא שייך ---------- */
const OPP = [['גָּדוֹל', 'קָטָן'], ['חַם', 'קַר'], ['מָהִיר', 'אִטִּי'], ['גָּבוֹהַּ', 'נָמוּךְ'], ['שָׂמֵחַ', 'עָצוּב'], ['חָדָשׁ', 'יָשָׁן'], ['כָּבֵד', 'קַל'],
  ['רָחוֹק', 'קָרוֹב'], ['חָזָק', 'חַלָּשׁ'], ['פָּתוּחַ', 'סָגוּר'], ['אָרֹךְ', 'קָצָר'], ['רָטֹב', 'יָבֵשׁ'], ['מָלֵא', 'רֵיק'], ['אוֹר', 'חֹשֶׁךְ'], ['יוֹם', 'לַיְלָה'],
  ['לְמַעְלָה', 'לְמַטָּה'], ['נִכְנַס', 'יָצָא'], ['קָנָה', 'מָכַר'], ['שָׁאַל', 'עָנָה'], ['זָכַר', 'שָׁכַח'], ['הִתְחִיל', 'סִיֵּם'], ['רָחָב', 'צַר']];
const SYN = [['הִבִּיט', 'הִסְתַּכֵּל'], ['חָכָם', 'נָבוֹן'], ['מַתָּנָה', 'שַׁי'], ['שָׂמֵחַ', 'עַלִּיז'], ['מָהִיר', 'זָרִיז'], ['יָפֶה', 'נָאֶה'], ['חָבֵר', 'רֵעַ'],
  ['צָעַק', 'זָעַק'], ['אַמִּיץ', 'גִּבּוֹר'], ['מְהֻמָּם', 'נִדְהָם'], ['הִתְחִיל', 'פָּתַח'], ['עֲנָק', 'עֲנָקִי']];
const PLUR = [['יֶלֶד', 'יְלָדִים'], ['סֵפֶר', 'סְפָרִים'], ['עִיר', 'עָרִים'], ['אִישׁ', 'אֲנָשִׁים'], ['אִשָּׁה', 'נָשִׁים'], ['בַּיִת', 'בָּתִּים'], ['עֵץ', 'עֵצִים'],
  ['יוֹם', 'יָמִים'], ['שֻׁלְחָן', 'שֻׁלְחָנוֹת'], ['כִּסֵּא', 'כִּסְאוֹת'], ['חַלּוֹן', 'חַלּוֹנוֹת'], ['לַיְלָה', 'לֵילוֹת'], ['עַיִן', 'עֵינַיִם'], ['רֶגֶל', 'רַגְלַיִם'], ['שָׁנָה', 'שָׁנִים']];
const AGREE = [['הַיַּלְדָּה ___ לַגַּן.', 'הָלְכָה', ['הָלַךְ', 'הָלְכוּ']], ['הַיְּלָדִים ___ כַּדּוּרֶגֶל.', 'שִׂחֲקוּ', ['שִׂחֵק', 'שִׂחֲקָה']],
  ['הַחָתוּל ___ חָלָב.', 'שׁוֹתֶה', ['שׁוֹתָה', 'שׁוֹתִים']], ['אֲנִי ___ מָחָר לַיָּם.', 'אֵלֵךְ', ['הָלַכְתִּי', 'הוֹלְכִים']], ['אֶתְמוֹל ___ גֶּשֶׁם.', 'יָרַד', ['יֵרֵד', 'יוֹרֵד']],
  ['הַבָּנוֹת ___ שִׁיר יָפֶה.', 'שָׁרוֹת', ['שָׁר', 'שָׁרָה']], ['הַפְּרָחִים בַּגִּנָּה ___.', 'יָפִים', ['יָפֶה', 'יָפָה']], ['הַמְּכוֹנִית ___ מַהֵר.', 'נוֹסַעַת', ['נוֹסֵעַ', 'נוֹסְעִים']],
  ['מָחָר אֲנַחְנוּ ___ לְסַבְתָּא.', 'נִסַּע', ['נָסַעְנוּ', 'נוֹסֵעַ']], ['הַכַּלְבָּה ___ בַּחָצֵר.', 'נוֹבַחַת', ['נוֹבֵחַ', 'נוֹבְחִים']]];
const GROUPS = [['חַיּוֹת', ['כֶּלֶב', 'חָתוּל', 'סוּס', 'פָּרָה', 'אַרְנָב', 'אַרְיֵה']], ['פֵּרוֹת', ['תַּפּוּחַ', 'בָּנָנָה', 'עֲנָבִים', 'אַגָּס', 'תּוּת', 'אֲבַטִּיחַ']],
  ['כְּלֵי רֶכֶב', ['מְכוֹנִית', 'אוֹטוֹבּוּס', 'רַכֶּבֶת', 'אוֹפַנַּיִם', 'מָטוֹס', 'סְפִינָה']], ['בְּגָדִים', ['חֻלְצָה', 'מִכְנָסַיִם', 'גֶּרֶב', 'כּוֹבַע', 'מְעִיל', 'שִׂמְלָה']],
  ['צְבָעִים', ['אָדֹם', 'כָּחֹל', 'יָרֹק', 'צָהֹב', 'סָגֹל', 'כָּתֹם']], ['כְּלֵי נְגִינָה', ['גִּיטָרָה', 'תֹּף', 'פְּסַנְתֵּר', 'כִּנּוֹר', 'חֲצוֹצְרָה', 'חָלִיל']]];

function lingQ(grade) {
  const k = pick(grade <= 2 ? ['opp', 'opp', 'plural', 'odd', 'agree'] : ['opp', 'syn', 'plural', 'agree', 'odd', 'syn']);
  if (k === 'opp') { const [a, b] = pick(OPP), [w, r] = Math.random() < .5 ? [a, b] : [b, a];
    return { kind: 'ling', ling: 'opp', prompt: `מָה הַהֵפֶךְ שֶׁל "${w}"?`, ...opts(r, OPP.flat().filter(x => x !== w && x !== r)) }; }
  if (k === 'syn') { const [a, b] = pick(SYN), [w, r] = Math.random() < .5 ? [a, b] : [b, a];
    return { kind: 'ling', ling: 'syn', prompt: `אֵיזוֹ מִלָּה אוֹמֶרֶת כִּמְעַט אוֹתוֹ דָּבָר כְּמוֹ "${w}"?`, ...opts(r, SYN.flat().filter(x => x !== w && x !== r)) }; }
  if (k === 'plural') { const [s, p] = pick(PLUR);
    return { kind: 'ling', ling: 'plural', prompt: `"${s}" – וְכַאֲשֶׁר יֵשׁ הַרְבֵּה?`, ...opts(p, PLUR.map(x => x[1]).filter(x => x !== p)) }; }
  if (k === 'agree') { const [s, r, w] = pick(AGREE);
    return { kind: 'ling', ling: 'agree', prompt: `אֵיזוֹ מִלָּה מַתְאִימָה? ${s}`, ...opts(r, w) }; }
  const [g, ws] = pick(GROUPS), other = pick(GROUPS.filter(x => x[0] !== g)), odd = pick(other[1]);
  const o = shuffle([odd, ...shuffle(ws).slice(0, 3)]);
  return { kind: 'ling', ling: 'odd', prompt: 'מָה לֹא שַׁיָּךְ?', options: o, answer: o.indexOf(odd) };
}

/* ---------- 🌍 יֶדַע לגור: שאלות מהפרקים שכבר קרא; אם עוד אין – שאלות ידע כללי קצרות ---------- */
const KNOW = [['כַּמָּה רַגְלַיִם יֵשׁ לְעַכָּבִישׁ?', '8', ['6', '4']], ['אֵיזֶה כּוֹכָב לֶכֶת הַכִּי קָרוֹב לַשֶּׁמֶשׁ?', 'כּוֹכַב חַמָּה', ['מַאְדִּים', 'צֶדֶק']],
  ['מָה הָעִיר הַבִּירָה שֶׁל יִשְׂרָאֵל?', 'יְרוּשָׁלַיִם', ['חֵיפָה', 'אֵילַת']], ['אֵיזוֹ חַיָּה הִיא יוֹנֵק?', 'דּוֹלְפִין', ['כָּרִישׁ', 'תַּמְנוּן']],
  ['מָה צְרִיכִים צְמָחִים כְּדֵי לִגְדֹּל?', 'אוֹר וּמַיִם', ['חֹשֶׁךְ וְחוֹל', 'רַק אֲוִיר']], ['כַּמָּה יָמִים יֵשׁ בְּשָׁבוּעַ?', '7', ['5', '10']],
  ['אֵיזֶה יָם נִמְצָא בַּנְּקֻדָּה הַנְּמוּכָה בָּעוֹלָם?', 'יַם הַמֶּלַח', ['הַיָּם הַתִּיכוֹן', 'יַם סוּף']], ['מִמָּה עָשׂוּי קֶרַח?', 'מַיִם', ['חָלָב', 'חוֹל']],
  ['מָה סוֹבֵב סְבִיב כַּדּוּר הָאָרֶץ?', 'הַיָּרֵחַ', ['הַשֶּׁמֶשׁ', 'מַאְדִּים']], ['אֵיזוֹ חַיָּה מַטִּילָה בֵּיצִים?', 'תַּרְנְגֹלֶת', ['פָּרָה', 'כֶּלֶב']],
  ['מָה הַצֶּבַע שֶׁל עָלִים בָּאָבִיב?', 'יָרֹק', ['כָּחֹל', 'סָגֹל']], ['כַּמָּה חֳדָשִׁים יֵשׁ בְּשָׁנָה?', '12', ['10', '7']]];

/* ---------- 🔢 חשבון לגור: הנושא הבא בתוכנית הלימודים (אותה רמה כמו בזירה), ולפעמים לוח הכפל ---------- */
function mathQ(S, grade, now) {
  const CU = currState(S);
  if (grade >= 3 && Math.random() < .3) { const q = timesQ(timesState(S), 3); return { kind: 'times', prompt: q.eq, options: q.options, answer: q.answer, ltr: true }; }
  for (let k = 0; k < 6; k++) {
    const id = pick(roundTopics(CU, grade, 5, now)), p = topicProblem(CU, id);
    if (p.opts) return { kind: 'math', topic: id, prompt: p.text || p.eq, ltr: !p.text, options: p.opts.map(String), answer: p.opts.indexOf(p.answer), frac: true };
    if (p.dec || !Number.isInteger(p.answer)) continue;
    const a = p.answer, alts = [a + 1, a - 1, a + 10, a - 10, a + 2, a * 2, Math.round(a / 2)];
    const o = numOptions(a, alts, 3);
    return { kind: 'math', topic: id, prompt: p.text || (p.eq + ' = ?'), ltr: !p.text, options: o.options.map(x => (+x >= 1000 ? fmt(+x) : x)), answer: o.answer };
  }
  const q = timesQ(timesState(S), 3); return { kind: 'times', prompt: q.eq, options: q.options, answer: q.answer, ltr: true };
}

/* ---------- 🔤 אנגלית ---------- */
function enQ(S, kids) {
  if (kids) {
    const it = pick(kidRound(S, 2).filter(x => x.kind !== 'meet'));
    if (it.kind === 'kl') return { kind: 'en', enKey: it.key, sayEn: it.say, say: 'אֵיזוֹ אוֹת שָׁמַעְתָּ?', options: it.opts, answer: it.opts.indexOf(it.l), latin: true };
    return { kind: 'en', enKey: it.key, sayEn: it.say, say: 'מָה זֶה בְּאַנְגְּלִית? תַּקְשִׁיב.', options: it.opts, answer: it.answer, big: true };
  }
  const it = pick(gurRound(S, 6));
  if (it.kind === 'snd') return { kind: 'en', enKey: it.key, sayEn: it.say, show: it.show, prompt: `🔊 ${it.en} – בְּאֵיזוֹ אוֹת זֶה מַתְחִיל?`, options: it.opts, answer: it.answer, latin: true };
  return { kind: 'en', enKey: it.key, sayEn: it.say, prompt: `🔊 ${it.en}`, promptLtr: true, options: it.opts, answer: it.answer };
}

/* ---------- 🐣 בגן (ינאי – לא קורא): הכול בקול, תשובות = אותיות, מספרים, תמונות ---------- */
function ganRead(S) {
  const known = (S.kd && S.kd.letters && S.kd.letters.length >= 2) ? S.kd.letters : ['מ', 'ל', 'א'];
  const r = Math.random();
  if (r < .45) { const l = pick(known), o = shuffle([l, ...shuffle([...known, 'ש', 'ר', 'ת', 'ד', 'ב'].filter((x, i, a) => x !== l && a.indexOf(x) === i)).slice(0, 2)]);
    return { kind: 'kletter', say: `אֵיפֹה הָאוֹת ${l}?`, options: o, answer: o.indexOf(l), letter: l, big: true }; }
  if (r < .75) { const ws = READ_WORDS.filter(w => known.includes(w[3][0])), W = pick(ws.length ? ws : READ_WORDS), l = W[3][0];
    const o = shuffle([l, ...shuffle([...known, 'ש', 'ר', 'ת', 'ד'].filter((x, i, a) => x !== l && a.indexOf(x) === i)).slice(0, 2)]);
    return { kind: 'kfirst', show: W[1], say: `${W[0]}. בְּאֵיזוֹ אוֹת מַתְחִילָה הַמִּלָּה ${W[0]}?`, options: o, answer: o.indexOf(l), big: true }; }
  const fam = pick(RHYMES), [a, b] = shuffle(fam).slice(0, 2), other = pick(RHYMES.filter(f => f !== fam)), w2 = pick(other);
  const o = shuffle([b[1], w2[1], pick(RHYMES.filter(f => f !== fam && f !== other))[0][1]]);
  return { kind: 'rhyme', show: a[1], say: `מָה מִתְחָרֵז עִם ${a[0]}?`, options: o, answer: o.indexOf(b[1]), big: true };
}
function ganNum(S) {
  const q = pick(kidsDuelQuestions(S.kd || {}).filter(x => x.kind !== 'letter'));
  return { kind: 'knum', show: q.show, say: q.say, options: q.options, answer: q.answer, big: true };
}
function ganKnow() {
  if (Math.random() < .55) { const [t, a, w] = pick(KRIDDLES), o = shuffle([a, ...w]); return { kind: 'kriddle', say: t, options: o, answer: o.indexOf(a), big: true }; }
  const [g, items] = pick(KGROUPS), other = pick(KGROUPS.filter(x => x[0] !== g)), a = pick(items), o = shuffle([a, ...shuffle(other[1]).slice(0, 2)]);
  return { kind: 'kgroup', say: `מָה מֵהֵם שַׁיָּךְ לַ${g}?`, options: o, answer: o.indexOf(a), big: true };
}

/** יוצר "שואל" לילד. ctx = { S, kids, grade, now (נושא חשבון שההורה סימן), storyPool: [...] (שאלות מהפרקים שקרא) } */
export function makeAsker(ctx) {
  const { S, kids } = ctx, grade = clampGrade(ctx.grade || 3);
  const seen = [];
  const fresh = make => { let q; for (let k = 0; k < 8; k++) { q = make(); const key = (q.prompt || '') + (q.say || '') + (q.show || '') + q.options.join(); if (!seen.includes(key)) { seen.push(key); if (seen.length > 30) seen.shift(); break; } } return q; };
  const know = () => {
    const pool = (ctx.storyPool || []).filter(s => s && s.q && Array.isArray(s.options) && Number.isInteger(s.answer));
    if (pool.length >= 4 && Math.random() < .7) { const q = storyQ(pick(pool), 3); return { kind: 'story', prompt: q.q, options: q.options, answer: q.answer }; }
    const [t, a, w] = pick(KNOW); return { kind: 'know', prompt: t, ...opts(a, w) };
  };
  const by = kids ? { read: () => ganRead(S), num: () => ganNum(S), en: () => enQ(S, true), know: ganKnow }
    : { read: () => lingQ(grade), num: () => mathQ(S, grade, ctx.now), en: () => enQ(S, false), know };
  return el => ({ el, ...fresh(by[el] || by.num) });
}

/** אחרי תשובה (first = נכון בניסיון הראשון): מעדכן את מערכות הלמידה – כך שהאי "סופר" כמו תרגול רגיל */
export function noteQ(S, q, first) {
  try {
    if (q.topic) noteMath(currState(S), q.topic, first);
    if (q.enKey) enNote(enState(S), q.enKey, first);
    if (q.ling && q.ling !== 'odd') { const m = (S.lingStat = S.lingStat || {}), r = (m[q.ling] = m[q.ling] || { n: 0, ok: 0 }); r.n++; if (first) r.ok++; }
    if (q.letter && S.kd) { const st = (S.kd.stat = S.kd.stat || {}), x = (st[q.letter] = st[q.letter] || { ok: 0, bad: 0, win: [] }); if (first) x.ok++; else x.bad++; x.win = [...x.win, first ? 1 : 0].slice(-8); }
  } catch (e) { console.warn('noteQ', e); }
}
/** כל המשפטים בעברית שהבנק יכול להקריא (לבדיקת ניקוד/הקלטות) */
export const QBANK_TEXT = { OPP, SYN, PLUR, AGREE, GROUPS, KNOW };
export { enLetter };
