/* 🇬🇧 אנגלית – תוכן ובחירת תרגילים.
   גור (בינוני): אותיות וצלילים, מילה באנגלית → משמעות בעברית, שאלה באנגלית → תשובה בעברית.
   ינאי (מתחיל): שומע אות → בוחר אות, שומע מילה → בוחר תמונה. האותיות נפתחות לאט, אחת בכל פרק.
   כל האנגלית מוקראת לאט וברור (קול אנגלי טבעי מהשרת, ואם אין – הקול האנגלי של המכשיר). */

import { allVocab } from './envocab.js';

/** האותיות: [אות, מילה, תמונה, עברית]. X – המילה נגמרת ב־X (אין מילה פשוטה שמתחילה בה) */
export const EN_LETTERS = [
  ['A', 'apple', '🍎', 'תַּפּוּחַ'], ['B', 'ball', '⚽', 'כַּדּוּר'], ['C', 'cat', '🐱', 'חָתוּל'], ['D', 'dog', '🐶', 'כֶּלֶב'],
  ['E', 'egg', '🥚', 'בֵּיצָה'], ['F', 'fish', '🐟', 'דָּג'], ['G', 'goat', '🐐', 'עֵז'], ['H', 'hat', '🎩', 'כּוֹבַע'],
  ['I', 'insect', '🐞', 'חֶרֶק'], ['J', 'juice', '🧃', 'מִיץ'], ['K', 'kite', '🪁', 'עֲפִיפוֹן'], ['L', 'lion', '🦁', 'אַרְיֵה'],
  ['M', 'moon', '🌙', 'יָרֵחַ'], ['N', 'nose', '👃', 'אַף'], ['O', 'octopus', '🐙', 'תְּמָנוּן'], ['P', 'pig', '🐷', 'חֲזִיר'],
  ['Q', 'queen', '👸', 'מַלְכָּה'], ['R', 'rabbit', '🐰', 'אַרְנָב'], ['S', 'sun', '☀️', 'שֶׁמֶשׁ'], ['T', 'tree', '🌳', 'עֵץ'],
  ['U', 'umbrella', '☂️', 'מִטְרִיָּה'], ['V', 'violin', '🎻', 'כִּנּוֹר'], ['W', 'watch', '⌚', 'שָׁעוֹן'], ['X', 'box', '📦', 'קֻפְסָה'],
  ['Y', 'yo-yo', '🪀', 'יוֹ־יוֹ'], ['Z', 'zebra', '🦓', 'זֶבְּרָה'],
];
/** סדר הלימוד של ינאי: אותיות קלות ונפוצות קודם */
export const EN_ORDER = ['A', 'B', 'C', 'D', 'M', 'S', 'T', 'P', 'O', 'E', 'F', 'R', 'L', 'H', 'I', 'N', 'G', 'K', 'U', 'W', 'Z', 'Y', 'J', 'V', 'Q', 'X'];
export const enLetter = l => EN_LETTERS.find(x => x[0] === l);
/** מה הקול אומר */
export const sayLetter = l => `Letter ${l}.`;
export const sayLetterWord = l => { const x = enLetter(l); return l === 'X' ? `X, like in ${x[1]}.` : `${l} is for ${x[1]}.`; };

/** מילים לינאי – שומעים ובוחרים תמונה. [מילה, תמונה, עברית] */
export const KID_WORDS = [
  ...EN_LETTERS.filter(x => !['I', 'Q', 'V', 'X', 'Y', 'G'].includes(x[0])).map(([, w, e, he]) => [w, e, he]),
  ['cow', '🐮', 'פָּרָה'], ['duck', '🦆', 'בַּרְוָז'], ['bird', '🐦', 'צִפּוֹר'], ['horse', '🐴', 'סוּס'], ['bear', '🐻', 'דֹּב'], ['frog', '🐸', 'צְפַרְדֵּעַ'],
  ['car', '🚗', 'מְכוֹנִית'], ['bus', '🚌', 'אוֹטוֹבּוּס'], ['house', '🏠', 'בַּיִת'], ['book', '📖', 'סֵפֶר'], ['milk', '🥛', 'חָלָב'], ['banana', '🍌', 'בָּנָנָה'],
  ['cake', '🎂', 'עוּגָה'], ['star', '⭐', 'כּוֹכָב'], ['flower', '🌸', 'פֶּרַח'], ['shoe', '👟', 'נַעַל'], ['hand', '✋', 'יָד'], ['baby', '👶', 'תִּינוֹק'],
  ['red', '🟥', 'אָדֹם'], ['blue', '🟦', 'כָּחֹל'], ['green', '🟩', 'יָרֹק'], ['yellow', '🟨', 'צָהֹב'],
];

/** מילים לגור: [מילה, עברית, רמה, קבוצה]. המסיחים נלקחים מאותה קבוצה – כך צריך באמת להבין */
export const WORDS = [
  // רמה 1 – חיות, אוכל, דברים
  ...[['cat', 'חָתוּל'], ['dog', 'כֶּלֶב'], ['fish', 'דָּג'], ['bird', 'צִפּוֹר'], ['cow', 'פָּרָה'], ['horse', 'סוּס'], ['lion', 'אַרְיֵה'], ['rabbit', 'אַרְנָב'], ['duck', 'בַּרְוָז'], ['bear', 'דֹּב'], ['monkey', 'קוֹף'], ['elephant', 'פִּיל']].map(([w, h]) => [w, h, 1, 'animal']),
  ...[['apple', 'תַּפּוּחַ'], ['banana', 'בָּנָנָה'], ['bread', 'לֶחֶם'], ['milk', 'חָלָב'], ['water', 'מַיִם'], ['egg', 'בֵּיצָה'], ['cake', 'עוּגָה'], ['cheese', 'גְּבִינָה']].map(([w, h]) => [w, h, 1, 'food']),
  ...[['ball', 'כַּדּוּר'], ['book', 'סֵפֶר'], ['car', 'מְכוֹנִית'], ['house', 'בַּיִת'], ['tree', 'עֵץ'], ['sun', 'שֶׁמֶשׁ'], ['moon', 'יָרֵחַ'], ['hat', 'כּוֹבַע'], ['shoe', 'נַעַל'], ['flower', 'פֶּרַח']].map(([w, h]) => [w, h, 1, 'thing']),
  ...[['red', 'אָדֹם'], ['blue', 'כָּחֹל'], ['green', 'יָרֹק'], ['yellow', 'צָהֹב'], ['black', 'שָׁחֹר'], ['white', 'לָבָן']].map(([w, h]) => [w, h, 1, 'color']),
  ...[['one', 'אַחַת'], ['two', 'שְׁתַּיִם'], ['three', 'שָׁלוֹשׁ'], ['four', 'אַרְבַּע'], ['five', 'חָמֵשׁ']].map(([w, h]) => [w, h, 1, 'number']),
  // רמה 2 – משפחה, גוף, בית הספר, הבית
  ...[['mother', 'אִמָּא'], ['father', 'אַבָּא'], ['brother', 'אָח'], ['sister', 'אָחוֹת'], ['friend', 'חָבֵר'], ['baby', 'תִּינוֹק'], ['teacher', 'מוֹרָה'], ['grandmother', 'סָבְתָא']].map(([w, h]) => [w, h, 2, 'people']),
  ...[['head', 'רֹאשׁ'], ['hand', 'יָד'], ['leg', 'רֶגֶל'], ['eye', 'עַיִן'], ['ear', 'אֹזֶן'], ['mouth', 'פֶּה'], ['nose', 'אַף'], ['hair', 'שֵׂעָר']].map(([w, h]) => [w, h, 2, 'body']),
  ...[['pencil', 'עִפָּרוֹן'], ['school', 'בֵּית סֵפֶר'], ['bag', 'תִּיק'], ['chair', 'כִּסֵּא'], ['table', 'שֻׁלְחָן'], ['door', 'דֶּלֶת'], ['window', 'חַלּוֹן'], ['bed', 'מִטָּה'], ['clock', 'שָׁעוֹן'], ['phone', 'טֶלֶפוֹן']].map(([w, h]) => [w, h, 2, 'home']),
  ...[['six', 'שֵׁשׁ'], ['seven', 'שֶׁבַע'], ['eight', 'שְׁמוֹנֶה'], ['nine', 'תֵּשַׁע'], ['ten', 'עֶשֶׂר']].map(([w, h]) => [w, h, 2, 'number']),
  ...[['pink', 'וָרֹד'], ['purple', 'סָגֹל'], ['orange', 'כָּתֹם'], ['brown', 'חוּם']].map(([w, h]) => [w, h, 2, 'color']),
  // רמה 3 – פעלים, תארים, זמן ומקומות
  ...[['run', 'לָרוּץ'], ['jump', 'לִקְפֹּץ'], ['eat', 'לֶאֱכֹל'], ['drink', 'לִשְׁתּוֹת'], ['sleep', 'לִישֹׁן'], ['read', 'לִקְרֹא'], ['write', 'לִכְתֹּב'], ['swim', 'לִשְׂחוֹת'], ['play', 'לְשַׂחֵק'], ['sing', 'לָשִׁיר'], ['open', 'לִפְתֹּחַ'], ['climb', 'לְטַפֵּס']].map(([w, h]) => [w, h, 3, 'verb']),
  ...[['big', 'גָּדוֹל'], ['small', 'קָטָן'], ['happy', 'שָׂמֵחַ'], ['sad', 'עָצוּב'], ['hot', 'חַם'], ['cold', 'קַר'], ['fast', 'מָהִיר'], ['slow', 'אִטִּי'], ['tall', 'גָּבוֹהַּ'], ['new', 'חָדָשׁ']].map(([w, h]) => [w, h, 3, 'adj']),
  ...[['morning', 'בֹּקֶר'], ['night', 'לַיְלָה'], ['today', 'הַיּוֹם'], ['tomorrow', 'מָחָר'], ['summer', 'קַיִץ'], ['winter', 'חֹרֶף']].map(([w, h]) => [w, h, 3, 'time']),
  ...[['park', 'פַּארְק'], ['sea', 'יָם'], ['city', 'עִיר'], ['kitchen', 'מִטְבָּח'], ['garden', 'גִּנָּה'], ['shop', 'חֲנוּת']].map(([w, h]) => [w, h, 3, 'place']),
];

/** שאלות לגור: [שאלה באנגלית, תשובה נכונה, [מסיחים], רמה] – שומעים באנגלית, עונים בעברית */
export const QUESTIONS = [
  ['What color is the sky?', 'כָּחֹל', ['אָדֹם', 'יָרֹק', 'שָׁחֹר'], 1],
  ['What color is a banana?', 'צָהֹב', ['כָּחֹל', 'סָגֹל', 'שָׁחֹר'], 1],
  ['What color is grass?', 'יָרֹק', ['כָּחֹל', 'אָדֹם', 'לָבָן'], 1],
  ['What color is snow?', 'לָבָן', ['שָׁחֹר', 'יָרֹק', 'אָדֹם'], 1],
  ['Which animal says moo?', 'פָּרָה', ['כֶּלֶב', 'חָתוּל', 'בַּרְוָז'], 1],
  ['Which animal says woof?', 'כֶּלֶב', ['פָּרָה', 'צִפּוֹר', 'דָּג'], 1],
  ['Which animal can fly?', 'צִפּוֹר', ['כֶּלֶב', 'פָּרָה', 'דָּג'], 1],
  ['Where does a fish live?', 'בַּמַּיִם', ['עַל עֵץ', 'בַּמִּדְבָּר', 'בַּשָּׁמַיִם'], 1],
  ['What do you wear on your feet?', 'נַעֲלַיִם', ['כּוֹבַע', 'כְּפָפוֹת', 'מִשְׁקָפַיִם'], 1],
  ['What do you wear on your head?', 'כּוֹבַע', ['נַעֲלַיִם', 'גַּרְבַּיִם', 'מִכְנָסַיִם'], 1],
  ['Is the sun hot or cold?', 'חַם', ['קַר', 'קָטָן', 'יָרֹק'], 1],
  ['Is an elephant big or small?', 'גָּדוֹל', ['קָטָן', 'כָּחֹל', 'מָתוֹק'], 1],
  ['How many legs does a dog have?', 'אַרְבַּע', ['שְׁתַּיִם', 'שֵׁשׁ', 'שְׁמוֹנֶה'], 2],
  ['How many legs does a bird have?', 'שְׁתַּיִם', ['אַרְבַּע', 'שֵׁשׁ', 'אַחַת'], 2],
  ['How many fingers are on one hand?', 'חָמֵשׁ', ['שָׁלוֹשׁ', 'עֶשֶׂר', 'שֶׁבַע'], 2],
  ['What is two plus two?', 'אַרְבַּע', ['שָׁלוֹשׁ', 'חָמֵשׁ', 'שֵׁשׁ'], 2],
  ['What is five plus five?', 'עֶשֶׂר', ['שֵׁשׁ', 'שְׁמוֹנֶה', 'תֵּשַׁע'], 2],
  ['What do you drink when you are thirsty?', 'מַיִם', ['לֶחֶם', 'נַעֲלַיִם', 'סֵפֶר'], 2],
  ['What do you use to write?', 'עִפָּרוֹן', ['כַּף', 'כָּרִית', 'כַּדּוּר'], 2],
  ['When do we sleep?', 'בַּלַּיְלָה', ['בַּבֹּקֶר', 'בַּצָּהֳרַיִם', 'בַּהַפְסָקָה'], 2],
  ['What do bees make?', 'דְּבַשׁ', ['חָלָב', 'לֶחֶם', 'מִיץ'], 2],
  ['What does a cow give us?', 'חָלָב', ['דְּבַשׁ', 'בֵּיצִים', 'מִיץ'], 2],
  ['What do you use to see?', 'עֵינַיִם', ['אָזְנַיִם', 'יָדַיִם', 'רַגְלַיִם'], 2],
  ['What do you use to hear?', 'אָזְנַיִם', ['עֵינַיִם', 'אַף', 'פֶּה'], 2],
  ['Where do you sleep?', 'בַּמִּטָּה', ['בַּמְּקָרֵר', 'בָּאַמְבַּטְיָה', 'בַּתַּנּוּר'], 2],
  ['What do you do with a book?', 'קוֹרְאִים', ['שׂוֹחִים', 'אוֹכְלִים', 'יְשֵׁנִים'], 2],
  ['What do you do in the pool?', 'שׂוֹחִים', ['קוֹרְאִים', 'כּוֹתְבִים', 'יְשֵׁנִים'], 2],
  ['What is the opposite of big?', 'קָטָן', ['גָּבוֹהַּ', 'חַם', 'שָׂמֵחַ'], 2],
  ['What is the opposite of hot?', 'קַר', ['גָּדוֹל', 'מָהִיר', 'עָצוּב'], 2],
  ['Which animal is the king of the jungle?', 'אַרְיֵה', ['אַרְנָב', 'פָּרָה', 'בַּרְוָז'], 2],
  ['How many days are in a week?', 'שִׁבְעָה', ['חֲמִשָּׁה', 'עֲשָׂרָה', 'שְׁלוֹשָׁה'], 3],
  ['Which one is a fruit?', 'תַּפּוּחַ', ['כִּסֵּא', 'מְכוֹנִית', 'נַעַל'], 3],
  ['Who teaches you at school?', 'הַמּוֹרָה', ['הָרוֹפֵא', 'הַטַּבָּח', 'הַשּׁוֹטֵר'], 3],
  ['Where do you buy food?', 'בַּחֲנוּת', ['בְּבֵית הַסֵּפֶר', 'בַּיָּם', 'בְּגַן הַחַיּוֹת'], 3],
  ['What is the opposite of happy?', 'עָצוּב', ['גָּדוֹל', 'קַר', 'מָהִיר'], 3],
  ['What do you call your mother\'s mother?', 'סָבְתָא', ['דּוֹדָה', 'אָחוֹת', 'חֲבֵרָה'], 3],
  ['Which season is cold and rainy?', 'חֹרֶף', ['קַיִץ', 'אָבִיב', 'סְתָו'], 3],
  ['What do you use to cut paper?', 'מִסְפָּרַיִם', ['כַּף', 'מַסְרֵק', 'מִבְרֶשֶׁת'], 3],
  ['When do we use an umbrella?', 'כְּשֶׁיּוֹרֵד גֶּשֶׁם', ['כְּשֶׁחַם מְאוֹד', 'כְּשֶׁאוֹכְלִים', 'כְּשֶׁיְּשֵׁנִים'], 3],
  ['What do you do when you are tired?', 'הוֹלְכִים לִישֹׁן', ['רָצִים מַהֵר', 'אוֹכְלִים עוּגָה', 'קוֹפְצִים'], 3],
  ['Where can you see many animals?', 'בְּגַן הַחַיּוֹת', ['בַּסִּפְרִיָּה', 'בַּמִּטְבָּח', 'בַּכִּתָּה'], 3],
];

/** כל מה שהקול האנגלי מורשה להקריא (השרת מקריא רק את זה) */
export function enLines() {
  const out = new Set();
  for (const [w] of allVocab()) out.add(w);   // 🔁 המילים של שיעורי דיאנה – למשחק החזרה
  for (const [l, w] of EN_LETTERS) { out.add(sayLetter(l)); out.add(sayLetterWord(l)); out.add(l); out.add(w); }
  for (const [w] of KID_WORDS) out.add(w);
  for (const [w] of WORDS) out.add(w);
  for (const [q] of QUESTIONS) out.add(q);
  return out;
}

const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick = a => a[Math.floor(Math.random() * a.length)];

/** מצב האנגלית של הילד */
export function enState(S) {
  const E = S.en = S.en || {};
  if (!E.lv) E.lv = 2;               // גור מתחיל ברמה בינונית
  if (E.up == null) E.up = 0;
  if (!E.m) E.m = {};                // שליטה בכל פריט: { n, ok, st } – st = רצף נכונים
  if (!E.kl) E.kl = 3;               // ינאי: כמה אותיות כבר נפתחו (A, B, C...)
  if (!E.rounds) E.rounds = 0;
  if (!E.recent) E.recent = [];
  return E;
}
export function enNote(E, key, ok) {
  const m = E.m[key] = E.m[key] || { n: 0, ok: 0, st: 0 }; m.n++; if (ok) { m.ok++; m.st++; } else m.st = 0;
  E.recent = [...E.recent.filter(k => k !== key), key].slice(-24);
}
/** בוחרים פריטים: קודם מה שעוד לא יודעים, ולא מה שהיה ממש עכשיו */
function choose(E, list, keyOf, n) {
  const w = x => { const m = E.m[keyOf(x)]; const recent = E.recent.includes(keyOf(x)) ? 0.15 : 1; return recent * (!m ? 3 : m.st >= 3 ? 0.4 : m.st >= 1 ? 1.2 : 2.5); };
  const pool = [...list], out = [];
  while (out.length < n && pool.length) {
    const tot = pool.reduce((s, x) => s + w(x), 0); let r = Math.random() * tot, i = 0;
    for (; i < pool.length - 1; i++) { r -= w(pool[i]); if (r <= 0) break; }
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

/** פריט לגור. סוגים: 'snd' – שומעים מילה ובוחרים באיזו אות היא מתחילה; 'word' – שומעים מילה ובוחרים פירוש; 'q' – שומעים שאלה ועונים בעברית */
function itemSnd([l, w, e, he]) {
  const opts = shuffle([l, ...shuffle(EN_LETTERS.map(x => x[0]).filter(x => x !== l && x !== 'X')).slice(0, 3)]);
  return { kind: 'snd', key: 's' + l, say: w, show: `${e}`, en: w, he, opts, answer: opts.indexOf(l), after: sayLetterWord(l), latin: true };
}
function itemWord([w, he, , grp]) {
  const same = WORDS.filter(x => x[3] === grp && x[1] !== he), other = WORDS.filter(x => x[3] !== grp);
  const opts = shuffle([he, ...shuffle(same).slice(0, 3).map(x => x[1]), ...shuffle(other).slice(0, 3)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4));
  if (!opts.includes(he)) opts[0] = he;
  const o = shuffle(opts);
  return { kind: 'word', key: 'w' + w, say: w, en: w, he, opts: o, answer: o.indexOf(he) };
}
function itemQ([q, a, wrong]) {
  const o = shuffle([a, ...wrong]);
  return { kind: 'q', key: 'q' + q, say: q, en: q, he: a, opts: o, answer: o.indexOf(a) };
}
/** סבב לגור: n פריטים (אותיות, מילים, שאלות) לפי הרמה */
export function gurRound(S, n = 8) {
  const E = enState(S), lv = E.lv;
  const nSnd = n >= 6 ? 2 : 1, nQ = n >= 6 ? 2 : 1, nW = n - nSnd - nQ;
  const words = WORDS.filter(x => x[2] <= lv), qs = QUESTIONS.filter(x => x[3] <= Math.min(3, lv));
  // רוב המילים מהרמה הנוכחית, קצת חזרה
  const cur = words.filter(x => x[2] === lv), old = words.filter(x => x[2] < lv);
  const nCur = old.length ? Math.ceil(nW * 0.6) : nW;
  const ws = [...choose(E, cur, x => 'w' + x[0], nCur), ...choose(E, old, x => 'w' + x[0], nW - nCur)];
  const items = [
    ...choose(E, EN_LETTERS.filter(x => x[0] !== 'X'), x => 's' + x[0], nSnd).map(itemSnd),
    ...ws.map(itemWord),
    ...choose(E, qs, x => 'q' + x[0], nQ).map(itemQ),
  ];
  // סדר: אות, מילים, שאלות בסוף (הכי קשה)
  return items;
}
/** אחרי סבב בתרגול: עולים/יורדים רמה */
export function gurLevelAfter(E, score, total) {
  const r = score / Math.max(1, total); let ch = 0;
  if (r >= 0.85) { E.up++; if (E.up >= 2 && E.lv < 3) { E.lv++; E.up = 0; ch = 1; } }
  else { E.up = 0; if (r < 0.5 && E.lv > 1) { E.lv--; ch = -1; } }
  E.rounds++; return ch;
}

/** ינאי: האותיות שכבר נפתחו */
export const kidLetters = E => EN_ORDER.slice(0, Math.max(3, Math.min(26, E.kl || 3)));
/** סבב לינאי: אות חדשה (אם יש), ואז שומעים אות/מילה ובוחרים */
export function kidRound(S, n = 3, opts = {}) {
  const E = enState(S), ls = kidLetters(E), newest = ls[ls.length - 1];
  const items = [];
  const met = E.met = E.met || [];
  if (!met.includes(newest) || opts.meet) items.push({ kind: 'meet', l: opts.meet || newest });
  const kw = KID_WORDS.filter(([w]) => ls.some(l => enLetter(l)[1] === w)).concat(KID_WORDS.filter(([w]) => !EN_LETTERS.some(x => x[1] === w)));
  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) {
      const l = i === 0 ? newest : choose(E, ls, x => 'k' + x, 1)[0] || pick(ls);
      const o = shuffle([l, ...shuffle(ls.filter(x => x !== l)).slice(0, 2)]);
      while (o.length < 3) { const x = pick(EN_ORDER.filter(y => !o.includes(y))); o.push(x); }
      items.push({ kind: 'kl', key: 'k' + l, l, say: sayLetter(l), opts: shuffle(o) });
    } else {
      const [w, e, he] = choose(E, kw, x => 'p' + x[0], 1)[0] || pick(kw);
      const others = shuffle(KID_WORDS.filter(x => x[0] !== w && x[1] !== e)).slice(0, 2);
      const o = shuffle([[w, e, he], ...others]);
      items.push({ kind: 'kp', key: 'p' + w, w, he, say: w, opts: o.map(x => x[1]), answer: o.findIndex(x => x[0] === w) });
    }
  }
  return items;
}
