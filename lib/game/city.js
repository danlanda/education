/* 🏙️ עִיר מִשֶּׁלִּי – משחק בניית עיר שהתרגול הוא הדלק שלו.
   הלולאה: הזמנה מתושב → משחקון (60–90 שנ׳) → מוצרים במחסן → מסירה → 🧱 + ⭐ → בונים → תושב חדש.
   מטבעות 🪙 וכרטיסים 🎟️ משותפים לכל המשחקים (דרך host). כל השאר – כאן, ב־host.state().
   חוזה: createCity(host) → { mount(el), unmount() }. כל המחלקות מתחילות ב־cy- ותחומות תחת .cy */

import { runGame, GAME_INFO, rnd, pick, shuffle, cnt } from './citygames.js';
// femKid: host.say/host.tx already adapt to a girl

/* ======================================================================
   תוכן וכלכלה
   ====================================================================== */
const N = 8, U = 34, TH = 22;
const isRoad = (i, j) => j === 3 || i === 3;
const SITE = { i: 5, j: 5, w: 2, d: 2 };            // אתר הבנייה של הלונה פארק – נראה מהיום הראשון
const NATURE = [{ t: 'tree', i: 7, j: 0 }, { t: 'tree', i: 0, j: 7 }, { t: 'bush', i: 7, j: 4 }, { t: 'tree', i: 1, j: 6 }, { t: 'bush', i: 6, j: 1 }];
const NEED = [0, 20, 35, 50, 70, 90, 110, 130, 150, 175, 200];
const MAXLV = 10;
const HCOL = [{ wall: '#fff1d6', roof: '#e2553f', n: 'אָדֹם' }, { wall: '#e3f1ff', roof: '#4a7bd6', n: 'כָּחֹל' }, { wall: '#fff3c2', roof: '#a06bff', n: 'סָגֹל' },
  { wall: '#e6ffe9', roof: '#19a85a', n: 'יָרֹק' }, { wall: '#ffe3ef', roof: '#e85a9a', n: 'וָרֹד' }, { wall: '#f3f0ff', roof: '#e8920a', n: 'כָּתֹם' }];

const PROD = {
  bread: { n: 'לֶחֶם', e: '🍞', b: 'bakery', f: 1, one: 'כִּכַּר לֶחֶם', many: 'כִּכְּרוֹת לֶחֶם' },
  plank: { n: 'קְרָשִׁים', e: '🪵', b: 'mill', f: 0, one: 'קֶרֶשׁ', many: 'קְרָשִׁים' },
  book: { n: 'סְפָרִים', e: '📚', b: 'library', f: 0, one: 'סֵפֶר', many: 'סְפָרִים' },
  veg: { n: 'יְרָקוֹת', e: '🥕', b: 'garden', f: 0, one: 'גֶּזֶר', many: 'גְּזָרִים' },
  letter: { n: 'מִכְתָּבִים', e: '✉️', b: 'post', f: 0, one: 'מִכְתָּב', many: 'מִכְתָּבִים' },
};
const BLD = {
  house: { n: 'בַּיִת', e: '🏠', lv: 1, w: 1, d: 1, cost: { br: 10 }, many: 1 },
  bakery: { n: 'מַאֲפִיָּה', e: '🥖', lv: 1, w: 2, d: 1, p: 'bread', g: 'bake', cost: { br: 20, plank: 4 }, skill: 'חֶשְׁבּוֹן: כֶּפֶל, חִלּוּק, חִבּוּר וְחִסּוּר', kskill: 'סְפִירָה', verb: 'לֶאֱפוֹת' },
  mill: { n: 'נַגָּרִיָּה', e: '🪚', lv: 2, w: 2, d: 1, p: 'plank', g: 'saw', cost: { br: 15 }, free: 1, skill: 'יְשַׁר הַמִּסְפָּרִים', kskill: 'יוֹתֵר וּפָחוֹת', verb: 'לְנַסֵּר' },
  library: { n: 'סִפְרִיָּה', e: '📚', lv: 3, w: 2, d: 2, p: 'book', g: 'shelf', cost: { br: 20, plank: 4 }, skill: 'קְרִיאָה', kskill: 'אוֹתִיּוֹת', verb: 'לְסַדֵּר סְפָרִים' },
  garden: { n: 'גִּנָּה', e: '🌻', lv: 4, w: 2, d: 1, p: 'veg', g: 'garden', cost: { br: 20, plank: 4 }, skill: 'כֶּפֶל כְּמַעֲרָךְ', kskill: 'סְפִירָה וּדְפוּסִים', verb: 'לִשְׁתֹּל' },
  post: { n: 'דֹּאַר', e: '📮', lv: 5, w: 1, d: 1, p: 'letter', g: 'post', cost: { br: 25, plank: 6 }, skill: 'אִיּוּת', kskill: 'הַתְאָמַת אוֹתִיּוֹת', verb: 'לְמַיֵּן מִכְתָּבִים' },
  stadium: { n: 'אִצְטַדְיוֹן', e: '🏟️', lv: 6, w: 2, d: 2, soon: 1, cost: { br: 40, plank: 8 } },
  port: { n: 'נָמָל', e: '⚓', lv: 7, w: 2, d: 1, soon: 1, cost: { br: 45, plank: 8 } },
  lab: { n: 'מַעְבָּדָה', e: '🔬', lv: 8, w: 1, d: 1, soon: 1, cost: { br: 50, plank: 10 } },
  luna: { n: 'לוּנָה פַּארְק', e: '🎡', lv: 10, w: 2, d: 2, cost: { br: 80, plank: 12 }, site: 1 },
};
const BUILD_ORDER = ['house', 'bakery', 'mill', 'library', 'garden', 'post', 'stadium', 'port', 'lab', 'luna'];
const DECO = { tree: { n: 'עֵץ', e: '🌳', c: 5 }, flowers: { n: 'פְּרָחִים', e: '🌷', c: 8 }, bench: { n: 'סַפְסָל', e: '🪑', c: 12 }, lamp: { n: 'פָּנָס', e: '🏮', c: 15 }, fountain: { n: 'מִזְרָקָה', e: '⛲', c: 30 }, statue: { n: 'פֶּסֶל', e: '🌟', c: 40 } };
const UP_COST = [null, null, { br: 30, plank: 4 }, { br: 60, plank: 8 }];
const UNLOCK_TXT = { 2: 'נַגָּרִיָּה 🪚', 3: 'סִפְרִיָּה 📚', 4: 'גִּנָּה 🌻', 5: 'דֹּאַר 📮 וּמַחְסָן גָּדוֹל', 6: 'אִצְטַדְיוֹן 🏟️', 7: 'נָמָל ⚓', 8: 'מַעְבָּדָה 🔬', 9: 'עוֹד בָּתִּים וְקִשּׁוּטִים', 10: 'לוּנָה פַּארְק 🎡' };
const GOALS = {
  1: [{ k: 'has', t: 'house', n: 1, x: 'לִבְנוֹת בַּיִת', e: '🏠' }, { k: 'has', t: 'bakery', n: 1, x: 'לְתַקֵּן אֶת הַמַּאֲפִיָּה', e: '🥖' }, { k: 'del', n: 1, x: 'לָתֵת לְמָאיָה לֶחֶם', e: '🍞' }],
  2: [{ k: 'has', t: 'mill', n: 1, x: 'לִבְנוֹת נַגָּרִיָּה', e: '🪚' }, { k: 'made', p: 'plank', n: 6, x: 'לְהָכִין 6 קְרָשִׁים', e: '🪵' }, { k: 'del', n: 3, x: 'לָתֵת 3 הַזְמָנוֹת', e: '📋' }],
  3: [{ k: 'has', t: 'library', n: 1, x: 'לִפְתֹּחַ אֶת הַסִּפְרִיָּה', e: '📚' }, { k: 'has', t: 'house', n: 4, x: 'שֶׁיִּהְיוּ 4 בָּתִּים', e: '🏠' }, { k: 'del', n: 4, x: 'לָתֵת 4 הַזְמָנוֹת', e: '📋' }],
  4: [{ k: 'has', t: 'garden', n: 1, x: 'לִבְנוֹת גִּנָּה', e: '🌻' }, { k: 'perfect', n: 1, x: 'מִשְׂחָקוֹן מֻשְׁלָם', e: '⭐' }, { k: 'del', n: 5, x: 'לָתֵת 5 הַזְמָנוֹת', e: '📋' }],
  5: [{ k: 'has', t: 'post', n: 1, x: 'לִפְתֹּחַ דֹּאַר', e: '📮' }, { k: 'deco', n: 1, x: 'לָשִׂים קִשּׁוּט בָּעִיר', e: '🌷' }, { k: 'del', n: 5, x: 'לָתֵת 5 הַזְמָנוֹת', e: '📋' }],
  6: [{ k: 'has', t: 'stadium', n: 1, x: 'לִבְנוֹת אִצְטַדְיוֹן', e: '🏟️' }, { k: 'has', t: 'house', n: 7, x: 'שֶׁיִּהְיוּ 7 בָּתִּים', e: '🏠' }, { k: 'del', n: 6, x: 'לָתֵת 6 הַזְמָנוֹת', e: '📋' }],
  7: [{ k: 'has', t: 'port', n: 1, x: 'לִבְנוֹת נָמָל', e: '⚓' }, { k: 'up', n: 1, x: 'לְשַׁדְרֵג מִבְנֶה', e: '⬆️' }, { k: 'del', n: 6, x: 'לָתֵת 6 הַזְמָנוֹת', e: '📋' }],
  8: [{ k: 'has', t: 'lab', n: 1, x: 'לִבְנוֹת מַעְבָּדָה', e: '🔬' }, { k: 'games', n: 6, x: 'לְשַׂחֵק 6 מִשְׂחָקוֹנִים', e: '🎮' }, { k: 'del', n: 7, x: 'לָתֵת 7 הַזְמָנוֹת', e: '📋' }],
  9: [{ k: 'has', t: 'house', n: 10, x: 'שֶׁיִּהְיוּ 10 בָּתִּים', e: '🏠' }, { k: 'deco', n: 3, x: 'לָשִׂים 3 קִשּׁוּטִים', e: '🌷' }, { k: 'del', n: 8, x: 'לָתֵת 8 הַזְמָנוֹת', e: '📋' }],
  10: [{ k: 'has', t: 'luna', n: 1, x: 'לִבְנוֹת אֶת הַלּוּנָה פַּארְק!', e: '🎡' }, { k: 'games', n: 5, x: 'לְשַׂחֵק 5 מִשְׂחָקוֹנִים', e: '🎮' }, { k: 'del', n: 8, x: 'לָתֵת 8 הַזְמָנוֹת', e: '📋' }],
};
/* תושבים – שמות בדויים, פנים מצוירות */
const RES = [
  { n: 'מָאיָה', f: 1, sk: '#ffd8b0', h: '#5a3a22', hs: 'long', sh: '#4a9bff', col: 1 },
  { n: 'יוֹנִי', f: 0, sk: '#f1c194', h: '#2b1838', hs: 'short', sh: '#ff6157', col: 0 },
  { n: 'סַבְתָּא רוּת', f: 1, sk: '#ffd8b0', h: '#e6e6ef', hs: 'bun', sh: '#a06bff', gl: 1, col: 2, old: 1 },
  { n: 'עוֹמֶר', f: 0, sk: '#c98e5e', h: '#2b1838', hs: 'curly', sh: '#3ddc84', col: 3 },
  { n: 'תָּמָר', f: 1, sk: '#f6cfa5', h: '#e8920a', hs: 'pony', sh: '#ff9a3d', col: 4 },
  { n: 'סַבָּא מֹשֶׁה', f: 0, sk: '#f1c194', h: '#f2f2f2', hs: 'bald', beard: 1, sh: '#4a7bd6', gl: 1, col: 5, old: 1 },
  { n: 'נוֹגָה', f: 1, sk: '#8d5a3b', h: '#1d1020', hs: 'curly', sh: '#ffc928', col: 0 },
  { n: 'אֵיתָן', f: 0, sk: '#ffd8b0', h: '#c0702a', hs: 'short', sh: '#19a85a', col: 1 },
  { n: 'שִׁירָה', f: 1, sk: '#f1c194', h: '#5a3a22', hs: 'pony', sh: '#e85a9a', col: 2 },
  { n: 'בֵּן', f: 0, sk: '#c98e5e', h: '#1d1020', hs: 'short', sh: '#6d36d6', gl: 1, col: 3 },
  { n: 'הֲדַר', f: 1, sk: '#ffd8b0', h: '#f0c060', hs: 'long', sh: '#3ddc84', col: 4 },
  { n: 'אָרִיק', f: 0, sk: '#f6cfa5', h: '#7a4f2e', hs: 'curly', sh: '#ff6157', beard: 1, col: 5 },
  { n: 'מִיכַל', f: 1, sk: '#8d5a3b', h: '#2b1838', hs: 'bun', sh: '#4a9bff', col: 0 },
  { n: 'רוֹנִי', f: 0, sk: '#ffd8b0', h: '#e8920a', hs: 'curly', sh: '#a06bff', col: 1 },
  { n: 'לִיאוֹרָה', f: 1, sk: '#f1c194', h: '#c0392b', hs: 'long', sh: '#19a85a', col: 2 },
  { n: 'גַּד', f: 0, sk: '#c98e5e', h: '#5a3a22', hs: 'bald', sh: '#ffc928', col: 3 },
];
const resOf = r => RES[r % RES.length];
const gv = (R, m, f) => (R.f ? f : m);
/* מה התושבים מבקשים (זכר/נקבה של הדובר) */
const ASK = {
  bread: [['אֲנִי רָעֵב! יֵשׁ לְךָ לֶחֶם?', 'אֲנִי רְעֵבָה! יֵשׁ לְךָ לֶחֶם?'], ['אֲנִי מֵכִין כְּרִיכִים לַטִּיּוּל. יֵשׁ לֶחֶם?', 'אֲנִי מְכִינָה כְּרִיכִים לַטִּיּוּל. יֵשׁ לֶחֶם?'], 'מָחָר אֲרוּחָה גְּדוֹלָה עִם כָּל הַמִּשְׁפָּחָה. צָרִיךְ לֶחֶם טָרִי!'],
  plank: ['הַגָּדֵר שֶׁלִּי נִשְׁבְּרָה. אֶפְשָׁר קְרָשִׁים?', ['אֲנִי בּוֹנֶה בַּיִת עַל הָעֵץ! צָרִיךְ קְרָשִׁים.', 'אֲנִי בּוֹנָה בַּיִת עַל הָעֵץ! צְרִיכָה קְרָשִׁים.'], 'הַסַּפְסָל בַּחָצֵר חוֹרֵק. יֵשׁ קְרָשִׁים?'],
  book: [['אֲנִי רוֹצֶה סִפּוּר לִפְנֵי הַשֵּׁנָה. יֵשׁ סְפָרִים?', 'אֲנִי רוֹצָה סִפּוּר לִפְנֵי הַשֵּׁנָה. יֵשׁ סְפָרִים?'], 'הַנְּכָדִים בָּאִים לְבַקֵּר, וְהֵם אוֹהֲבִים סְפָרִים!', 'יֵשׁ גֶּשֶׁם בַּחוּץ. סֵפֶר טוֹב יַצִּיל אֶת הַיּוֹם!'],
  veg: ['מָרָק יְרָקוֹת חַם לַחֹרֶף! יֵשׁ גֶּזֶר?', 'הָאַרְנָב שֶׁלִּי רָעֵב. אֶפְשָׁר גֶּזֶר?', 'אֲנִי עוֹשָׂה סָלָט גָּדוֹל לַשְּׁכֵנִים!'],
  letter: ['יֵשׁ לִי חָבֵר בְּעִיר אַחֶרֶת. אֶפְשָׁר מִכְתָּבִים?', 'הַיּוֹם יוֹם הֻלֶּדֶת שֶׁל סַבְתָּא. צָרִיךְ לִשְׁלֹחַ לָהּ מִכְתָּב!', 'מִישֶׁהוּ כָּתַב לִי? אֲנִי מְחַכֶּה לַדַּוָּר!'],
};
const THANKS = ['וָאוּ, תּוֹדָה! קַח לְבֵנִים לַבְּנִיָּה.', 'תּוֹדָה רַבָּה! אֵיזֶה כֵּיף לָגוּר כָּאן!', 'יֵשׁ! בְּדִיּוּק מָה שֶׁחִכִּיתִי לוֹ.', 'תּוֹדָה! סִפַּרְתִּי לְכָל הַשְּׁכֵנִים עָלֶיךָ!'];
/* מה תושבים אומרים כשנוגעים בהם – קצת עיר וקצת היסטוריה */
const CHAT = [
  'אֵיזֶה יוֹם יָפֶה בָּעִיר!', 'שָׁמַעְתָּ? יוֹם אֶחָד יִהְיֶה פֹּה לוּנָה פַּארְק!', 'הָרְחוֹב שֶׁלָּנוּ הֲכִי יָפֶה בָּעוֹלָם.', 'רֵיחַ שֶׁל לֶחֶם טָרִי בָּאֲוִיר!',
  'יָדַעְתָּ? אֲנָשִׁים אוֹפִים לֶחֶם כְּבָר אֲלָפֵי שָׁנִים!', 'בְּמִצְרַיִם הָעַתִּיקָה שִׁלְּמוּ לַפּוֹעֲלִים בְּלֶחֶם וּבְבִירָה.',
  'פַּעַם שָׁלְחוּ מִכְתָּבִים עִם יוֹנִים! הֵן יָדְעוּ לַחְזֹר הַבַּיְתָה.', 'הָרוֹמָאִים בָּנוּ כְּבִישִׁים שֶׁעוֹמְדִים עַד הַיּוֹם!',
  'בַּסִּפְרִיָּה שֶׁל אֲלֶכְּסַנְדְּרִיָּה הָיוּ פַּעַם אֲלָפֵי מְגִלּוֹת.', 'הַגַּלְגַּל הָעֲנָק הָרִאשׁוֹן נִבְנָה לִפְנֵי יוֹתֵר מִמֵּאָה שָׁנָה!',
  'הַפִּירָמִידוֹת נִבְנוּ מֵאַבְנֵי עֲנָק, בְּלִי מְכוֹנוֹת בִּכְלָל.', 'גַּע בָּעֵץ – אוּלַי תָּעוּף צִפּוֹר!',
];
const SLEEP = 'הַפּוֹעֲלִים הָלְכוּ לִישֹׁן 💤 מָחָר מַמְשִׁיכִים לְיַצֵּר. בֵּינְתַיִם אֶפְשָׁר לִבְנוֹת, לְקַשֵּׁט וְלָתֵת הַזְמָנוֹת.';

/* ---------- כלים ---------- */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = x => Math.max(0, Math.min(255, Math.round(a < 0 ? x * (1 + a) : x + (255 - x) * a))); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); };
const NUMW = ['אֶפֶס', 'אַחַת', 'שְׁתַּיִם', 'שָׁלוֹשׁ', 'אַרְבַּע', 'חָמֵשׁ', 'שֵׁשׁ', 'שֶׁבַע', 'שְׁמוֹנֶה', 'תֵּשַׁע', 'עֶשֶׂר'];
const prodPhrase = (p, n) => cnt(n, PROD[p].f, PROD[p].one, PROD[p].many);

/** פנים של תושב (SVG) */
export function faceSVG(R, size = 64) {
  const sk = R.sk, h = R.h;
  let back = '', front = '';
  if (R.hs === 'long') { back = `<path d="M14 40 a26 26 0 0 1 52 0 v18 q-6 6 -12 0 h-28 q-6 6 -12 0z" fill="${h}"/>`; front = `<path d="M18 40 a22 22 0 0 1 44 0 q-12 -10 -22 -6 q-10 -4 -22 6z" fill="${h}"/>`; }
  else if (R.hs === 'pony') { back = `<circle cx="64" cy="30" r="9" fill="${h}"/><path d="M62 34 q10 10 4 22" stroke="${h}" stroke-width="7" fill="none" stroke-linecap="round"/>`; front = `<path d="M18 40 a22 22 0 0 1 44 0 q-14 -8 -30 -2 q-8 2 -14 2z" fill="${h}"/>`; }
  else if (R.hs === 'bun') { back = `<circle cx="40" cy="15" r="9" fill="${h}"/>`; front = `<path d="M18 40 a22 22 0 0 1 44 0 q-10 -12 -22 -8 q-12 -4 -22 8z" fill="${h}"/>`; }
  else if (R.hs === 'curly') { front = `<g fill="${h}"><circle cx="24" cy="30" r="8"/><circle cx="33" cy="23" r="8"/><circle cx="44" cy="22" r="8"/><circle cx="54" cy="27" r="8"/><circle cx="58" cy="36" r="6"/><circle cx="21" cy="38" r="6"/></g>`; }
  else if (R.hs === 'short') { front = `<path d="M18 38 a22 22 0 0 1 44 0 q-8 -6 -16 -6 q-6 4 -14 2 q-8 0 -14 4z" fill="${h}"/>`; }
  else { front = `<path d="M18 40 q0 -8 4 -10 M62 40 q0 -8 -4 -10" stroke="${h}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  const beard = R.beard ? `<path d="M24 50 q16 22 32 0 q-4 12 -16 12 q-12 0 -16 -12z" fill="${h}"/>` : '';
  const gl = R.gl ? `<g fill="none" stroke="#2b1838" stroke-width="2.2"><circle cx="32" cy="44" r="6.5"/><circle cx="48" cy="44" r="6.5"/><path d="M38.5 44 h3"/></g>` : '';
  return `<svg class="cy-face" viewBox="0 0 80 80" width="${size}" height="${size}" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="${R.f ? '#ffe3ef' : '#cfe7ff'}"/>${back}
    <rect x="22" y="62" width="36" height="18" rx="9" fill="${R.sh}"/><circle cx="40" cy="44" r="22" fill="${sk}"/>${front}${beard}
    <circle cx="32" cy="44" r="3.6" fill="#2b1838"/><circle cx="48" cy="44" r="3.6" fill="#2b1838"/><circle cx="33.2" cy="42.6" r="1.3" fill="#fff"/><circle cx="49.2" cy="42.6" r="1.3" fill="#fff"/>${gl}
    <path d="M33 53 q7 6 14 0" stroke="#c0392b" stroke-width="2.8" fill="none" stroke-linecap="round"/><circle cx="26" cy="51" r="3.4" fill="#ff9a9a" opacity=".55"/><circle cx="54" cy="51" r="3.4" fill="#ff9a9a" opacity=".55"/></svg>`;
}

/** מה מחכה בעיר – משפט קצר לדלת בדף הבית ("הלחם מוכן!", "הגינה גדלה!") */
export function cityTeaser(S) {
  if (!S || !S.v) return { icon: '🏝️', text: 'בּוֹא לִבְנוֹת עִיר!' };
  const t = dayKey();
  if ((S.b || []).some(b => b.g && b.g.n && b.g.d < t)) return { icon: '🥕', text: 'הַגִּנָּה גָּדְלָה!' };
  if ((S.ord || []).some(o => o.it.every(([p, n]) => (S.inv[p] || 0) >= n))) return { icon: '📋', text: 'יֵשׁ הַזְמָנָה מוּכָנָה!' };
  if ((S.ord || []).length) { const o = S.ord[0]; return { icon: PROD[o.it[0][0]].e, text: `${resOf(o.r).n} ${resOf(o.r).f ? 'מְחַכָּה' : 'מְחַכֶּה'} לְךָ` }; }
  return { icon: '🏙️', text: `רָמָה ${S.lv || 1} בָּעִיר` };
}

/* ======================================================================
   המשחק
   ====================================================================== */
export function createCity(host) {
  const kids = !!host.kids, girl = !!host.girl;
  const T = s => (host.tx ? host.tx(String(s)) : String(s));
  const sp = s => s;   // host.say כבר מתאים לשון לבת
  let speaking = Promise.resolve();
  const sayC = s => { try { speaking = Promise.resolve(host.say(sp(s))).catch(() => {}); } catch { speaking = Promise.resolve(); } return speaking; };   // דמויות וחגיגות – תמיד
  const sayI = s => (kids ? sayC(s) : Promise.resolve());                 // הוראות – רק בגן
  const sfx = n => { try { host.sfx && host.sfx(n); } catch {} };
  const log = (t, d) => { try { host.log && host.log(t, d); } catch {} };
  const S = () => host.state();
  const save = () => { try { host.save(); } catch {} };
  const J = () => host.jobsPerDay || 8;

  let root = null, ui = { sheet: null, card: -1, place: null, game: null, modal: 0, lastTap: Date.now(), bubble: null };
  let handTimer = 0, resizeH = null, mapK = 1;

  /* ---------- מצב ---------- */
  function init() {
    const s = S();
    if (!s.v) Object.assign(s, { v: 1, lv: 1, xp: 0, br: 0, inv: {}, b: [], d: [], ord: [], sk: {}, ac: {}, c: { del: 0, games: 0, perfect: 0, deco: 0, up: 0, made: {} }, gb: null, gd: [0, 0, 0], day: '', jobs: 0, tr: 0, ob: 0, nr: 0, lastR: -1 });
    for (const [k, v] of Object.entries({ inv: {}, b: [], d: [], ord: [], sk: {}, ac: {}, gd: [0, 0, 0], c: { del: 0, games: 0, perfect: 0, deco: 0, up: 0, made: {} } })) if (!s[k]) s[k] = v;
    if (!s.c.made) s.c.made = {};
    if (!s.gb) s.gb = snap();
    const g = host.grade ?? 3;
    for (const k of Object.keys(GAME_INFO)) if (!s.sk[k]) s.sk[k] = kids ? 1 : g <= 1 ? 1 : g === 2 ? 2 : g === 3 ? ({ bake: 3, saw: 3, shelf: 3, garden: 2, post: 2 })[k] : 4;
    rollDay();
  }
  function snap() { const c = S().c; return { del: c.del, games: c.games, perfect: c.perfect, deco: c.deco, up: c.up, made: { ...c.made } }; }
  function rollDay() { const s = S(), t = dayKey(); if (s.day !== t) { s.day = t; s.jobs = 0; s.tr = 0; save(); } }
  const jobsLeft = () => Math.max(0, J() - (S().jobs || 0));
  const cap = () => (S().lv >= 5 ? 50 : 30);
  const stock = () => Object.values(S().inv).reduce((a, b) => a + (b || 0), 0);
  const houses = () => S().b.filter(b => b.t === 'house');
  const has = t => S().b.filter(b => b.t === t).length;
  const today = () => dayKey();
  const ripe = b => b.g && b.g.n > 0 && b.g.d < today();

  /* ---------- מקום על המפה ---------- */
  function occupied() {
    const s = S(), o = new Set();
    const mark = (i, j, w = 1, d = 1) => { for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) o.add((i + a) + ',' + (j + b)); };
    NATURE.forEach(n => mark(n.i, n.j));
    s.b.forEach(b => { const D = BLD[b.t] || { w: 1, d: 1 }; mark(b.i, b.j, D.w, D.d); });
    s.d.forEach(d => mark(d.i, d.j));
    if (!s.b.some(b => b.t === 'luna')) mark(SITE.i, SITE.j, SITE.w, SITE.d);
    if (s.ob >= 2 && s.ob < 3) mark(4, 0, 2, 1);
    return o;
  }
  function fits(i, j, w, d, occ = occupied()) {
    for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) { const x = i + a, y = j + b; if (x >= N || y >= N || isRoad(x, y) || occ.has(x + ',' + y)) return false; }
    return true;
  }
  function anchors(w, d) { const occ = occupied(), out = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (fits(i, j, w, d, occ)) out.push([i, j]); return out; }

  /* ---------- כלכלה ---------- */
  function costOf(t) {
    const D = BLD[t]; if (!D) return {};
    if (t === 'house' && !has('house')) return {};
    if (D.free && !has(t)) return {};
    return D.cost;
  }
  function afford(c) { const s = S(); return (s.br >= (c.br || 0)) && ((s.inv.plank || 0) >= (c.plank || 0)); }
  function pay(c) { const s = S(); s.br -= c.br || 0; if (c.plank) s.inv.plank = (s.inv.plank || 0) - c.plank; }
  function costChips(c) { const a = []; if (c.br) a.push(`🧱 ${c.br}`); if (c.plank) a.push(`🪵 ${c.plank}`); return a.length ? a.join(' ') : T('חִנָּם!'); }
  function missingTxt(c) { const s = S(), a = []; if ((c.br || 0) > s.br) a.push(`🧱 ${c.br - s.br}`); if ((c.plank || 0) > (s.inv.plank || 0)) a.push(`🪵 ${c.plank - (s.inv.plank || 0)}`); return a.join(' '); }

  function addXp(n) { S().xp += n; }
  function goalVal(g) {
    const s = S(), c = s.c, b = s.gb;
    if (g.k === 'has') return has(g.t);
    if (g.k === 'made') return (c.made[g.p] || 0) - (b.made[g.p] || 0);
    return (c[g.k] || 0) - (b[g.k] || 0);
  }
  /** בודק מטרות ורמות. מחזיר Promise שמסתיים אחרי החגיגות */
  async function progress() {
    const s = S(); let any = false;
    for (let guard = 0; guard < 12; guard++) {
      const gs = GOALS[s.lv] || [];
      gs.forEach((g, k) => { if (!s.gd[k] && goalVal(g) >= g.n) { s.gd[k] = 1; addXp(2); any = true; toast(`✓ ${T(g.x)} <b>+2 ⭐</b>`); sfx('star'); } });
      if (s.lv < MAXLV && s.xp >= NEED[s.lv]) {
        s.xp -= NEED[s.lv]; s.lv++; s.gb = snap(); s.gd = [0, 0, 0]; save(); renderTop(); renderGoals();
        log('city_level', { lv: s.lv });
        await levelUp(s.lv);
        continue;
      }
      break;
    }
    if (any) save();
    render();
  }
  async function levelUp(lv) {
    sfx('win');
    let tk = 0; try { tk = await host.ticket('רמה בעיר'); } catch {}
    const un = UNLOCK_TXT[lv];
    sayC(`רָמָה ${NUMW[lv] || lv}! ${un ? 'נִפְתַּח: ' + un.replace(/[^\u0590-\u05FF ,']/g, '') : ''}`);
    await modal({ cls: 'cy-lvup', html: `<div class="cy-burst">🎉</div><h2>${T('רָמָה')} ${lv}!</h2>
      ${un ? `<p>${T('נִפְתַּח:')} <b>${T(un)}</b></p>` : ''}
      ${tk ? `<div class="cy-chip big">🎟️ +${tk} ${T('כַּרְטִיס!')}</div>` : ''}
      ${lv === 2 ? `<p class="cy-muted">🎡 ${T('יוֹם אֶחָד – לוּנָה פַּארְק!')}</p>` : ''}`, btn: 'יֵשׁ!' });
    renderTop();
  }

  /* ---------- הזמנות ---------- */
  function availProducts() {
    const s = S(), out = [];
    for (const [p, D] of Object.entries(PROD)) if (has(D.b) || (s.inv[p] || 0) > 0 && p === 'veg') out.push(p);
    return out;
  }
  function makeOrder(r) {
    const s = S(), ps = availProducts(); if (!ps.length) return null;
    const w = ps.map(p => { const g = BLD[PROD[p].b].g; const acc = s.ac[g] ?? .7; return (1 + 3 * (1 - acc)) * (p === 'plank' ? .7 : 1); });
    const roll = () => { let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < ps.length; k++) { x -= w[k]; if (x <= 0) return ps[k]; } return ps[0]; };
    const p1 = roll(), n1 = s.lv <= 2 ? rnd(2, 3) : s.lv <= 4 ? rnd(2, 4) : rnd(3, 5);
    const it = [[p1, n1]];
    if (s.lv >= 4 && ps.length > 1 && Math.random() < .3) { let p2 = roll(); for (let k = 0; k < 5 && p2 === p1; k++) p2 = roll(); if (p2 !== p1) it.push([p2, rnd(1, 2)]); }
    const u = it.reduce((a, [, n]) => a + n, 0);
    const lines = ASK[p1];
    return { r, it, br: clamp(4 + 2 * u, 6, 14), st: clamp(2 + u, 3, 7), co: u >= 4 ? 2 : 1, l: rnd(0, lines.length - 1) };
  }
  function refillOrders() {
    const s = S(); if (s.ob < 99) return;
    const rs = houses().map(h => h.r);
    const max = Math.min(rs.length, s.lv <= 1 ? 2 : s.lv <= 3 ? 3 : 4);
    for (let guard = 0; s.ord.length < max && guard < 8; guard++) {
      let free = rs.filter(r => !s.ord.some(o => o.r === r));
      if (free.length > 1) free = free.filter(r => r !== s.lastR);
      if (!free.length) break;
      const o = makeOrder(pick(free)); if (!o) break; s.ord.push(o);
    }
  }
  const rw = o => `<span dir="ltr">🧱 +${o.br}</span> <span dir="ltr">⭐ +${o.st}</span> <span dir="ltr">🪙 +${o.co}</span>`;
  const canDeliver = o => o.it.every(([p, n]) => (S().inv[p] || 0) >= n);
  const askLine = o => { const R = resOf(o.r), l = ASK[o.it[0][0]][o.l % ASK[o.it[0][0]].length]; return Array.isArray(l) ? gv(R, l[0], l[1]) : l; };
  const wantSay = o => { const R = resOf(o.r); return `${R.n} ${gv(R, 'רוֹצֶה', 'רוֹצָה')} ${o.it.map(([p, n]) => prodPhrase(p, n)).join(' וְ')}.`; };

  async function deliver(oi, fromEl) {
    const s = S(), o = s.ord[oi]; if (!o || !canDeliver(o)) { sfx('bad'); return false; }
    o.it.forEach(([p, n]) => { s.inv[p] -= n; });
    s.br += o.br; addXp(o.st); try { host.addCoins(o.co); } catch {}
    s.c.del++; s.tr = (s.tr || 0) + 1; s.lastR = o.r; s.ord.splice(oi, 1);
    log('city_deliver', { it: o.it, r: o.r });
    const R = resOf(o.r);
    sfx('coin');
    const from = fromEl && fromEl.isConnected ? fromEl : root.querySelector('.cy-orders');
    fly('🧱', from, 'br', 4); fly('⭐', from, 'xp', 3); fly('🪙', from, 'co', 2);
    sayC(s.ob === 4 ? `תּוֹדָה רַבָּה! ${girl ? 'קְחִי' : 'קַח'} לְבֵנִים – עַכְשָׁו אֶפְשָׁר לִבְנוֹת!` : pick(THANKS));
    toast(`${faceSVG(R, 30)} <b>${T(R.n)}:</b> ${T('תּוֹדָה!')} ${rw(o)}`);
    if (s.tr === 3) train();
    if (s.ob === 4) s.ob = 5;
    refillOrders(); save();
    if (ui.sheet === 'orders') renderSheet();
    await progress();
    if (s.ob === 5) { closeSheet(); sayC(`עַכְשָׁו יֵשׁ לְךָ לְבֵנִים! ${girl ? 'בְּנִי' : 'בְּנֵה'} בַּיִת שֵׁנִי.`); }
    hint();
    return true;
  }
  async function train() {
    const t = document.createElement('div'); t.className = 'cy-trainrun'; t.textContent = '🚂🚃🚃🚃'; root.querySelector('.cy-stage').appendChild(t);
    setTimeout(() => t.remove(), 5000);
    sfx('whoosh');
    let n = 0; try { n = await host.ticket('רכבת העיר'); } catch {}
    if (n > 0) { sfx('chest'); sayC('רַכֶּבֶת הַיּוֹם יָצְאָה! קִבַּלְתָּ כַּרְטִיס!'); toast(`🚂 ${T('רַכֶּבֶת הַיּוֹם יָצְאָה!')} <b>🎟️ +${n}</b>`); }
    else toast(`🚂 ${T('רַכֶּבֶת הַיּוֹם יָצְאָה! הַכַּרְטִיסִים שֶׁל הַיּוֹם כְּבָר נִגְמְרוּ – מָחָר עוֹד.')}`);
    renderTop();
  }

  /* ---------- בנייה ---------- */
  function canBuild(t) {
    const s = S(), D = BLD[t] || DECO[t];
    if (BLD[t]) {
      if (s.lv < D.lv) return 'lock';
      if (!D.many && has(t)) return 'built';
      if (!afford(costOf(t))) return 'money';
      if (D.site) return 'ok';
      if (!anchors(D.w, D.d).length) return 'room';
      return 'ok';
    }
    if (!DECO[t]) return 'none';
    if ((host.coins() || 0) < D.c) return 'coins';
    if (!anchors(1, 1).length) return 'room';
    return 'ok';
  }
  async function build(t, i, j, opts = {}) {
    const s = S(); rollDay();
    if (BLD[t]) {
      const D = BLD[t], why = canBuild(t);
      if (why !== 'ok' && !opts.force) { buildWhy(t, why); return false; }
      if (D.site) { i = SITE.i; j = SITE.j; }
      else if (i == null || !fits(i, j, D.w, D.d)) { if (i != null) { sfx('bad'); toast(T('אֵין פֹּה מָקוֹם 🙈')); } return false; }
      if (!opts.force) pay(costOf(t));
      const b = { t, i, j };
      if (t === 'house') { b.r = s.nr++; b.c = resOf(b.r).col; addXp(5); }
      else addXp(D.soon ? 5 : D.site ? 20 : 3);
      s.b.push(b); ui.place = null; ui.fresh = s.b.length - 1;
      sfx('magic'); log('city_build', { t, i, j });
      save(); closeSheet(); render();
      const g = root.querySelector(`[data-b="${s.b.length - 1}"]`);
      fly('⭐', g, 'xp', t === 'house' ? 3 : 2);
      if (t === 'house' && s.ob >= 5) {
        const R = resOf(b.r);
        await modal({ face: R, html: `<h2>${T(R.n)} ${T(gv(R, 'עָבַר', 'עָבְרָה'))} ${T('לָגוּר בָּעִיר!')}</h2><p>${T(`שָׁלוֹם! אֲנִי ${R.n}. תּוֹדָה עַל הַבַּיִת הֶחָדָשׁ!`)}</p>`, btn: 'בָּרוּךְ הַבָּא!', say: `שָׁלוֹם! אֲנִי ${R.n}. תּוֹדָה עַל הַבַּיִת הֶחָדָשׁ!` });
      }
      if (t === 'luna') { sfx('cheer'); sayC('הַלּוּנָה פַּארְק נִפְתַּח! כָּל הָעִיר חוֹגֶגֶת!'); }
      if (s.ob === 5 && t === 'house') s.ob = 6;
      refillOrders(); save();
      await progress();
      if (s.ob === 6) await seedsIntro();
      hint();
      return true;
    }
    if (DECO[t]) {
      const D = DECO[t];
      if (i == null || !fits(i, j, 1, 1)) { sfx('bad'); return false; }
      if (!host.addCoins(-D.c)) { buildWhy(t, 'coins'); return false; }
      s.d.push({ t, i, j }); s.c.deco++; addXp(1); ui.place = null;
      sfx('pop'); save(); closeSheet(); render(); renderTop();
      await progress(); hint();
      return true;
    }
    return false;
  }
  function buildWhy(t, why) {
    const D = BLD[t] || DECO[t]; sfx('bad');
    const m = { lock: `נִפְתָּח בְּרָמָה ${D.lv} 🔒`, built: 'כְּבָר יֵשׁ לְךָ אֶחָד כָּזֶה ✓', money: `חָסֵר עוֹד ${missingTxt(costOf(t))}`, coins: `צָרִיךְ 🪙 ${D.c}`, room: 'אֵין מָקוֹם פָּנוּי בָּעִיר' }[why] || '';
    toast(T(m)); sayI(m.replace(/[^\u0590-\u05FF0-9 ]/g, ''));
  }
  function startPlace(t) {
    const why = canBuild(t);
    if (why !== 'ok') { buildWhy(t, why); return; }
    if (BLD[t] && BLD[t].site) { build(t); return; }
    ui.place = { t }; closeSheet(); render();
    sayI('גַּע בַּמָּקוֹם שֶׁבּוֹ תִּרְצֶה לִבְנוֹת.');
  }
  async function upgrade(idx) {
    const s = S(), b = s.b[idx], D = BLD[b.t]; if (!D || !D.g) return false;
    const u = (b.u || 1) + 1, c = UP_COST[u]; if (!c) return false;
    if ((s.sk[D.g] || 1) < u) { toast(T(`כְּדֵי לְשַׁדְרֵג – צָרִיךְ לְהִשְׁתַּפֵּר עוֹד קְצָת בְּ${D.n}. ⭐`)); sfx('bad'); return false; }
    if (!afford(c)) { toast(T(`חָסֵר עוֹד ${missingTxt(c)}`)); sfx('bad'); return false; }
    pay(c); b.u = u; s.c.up++; addXp(3); sfx('magic'); save(); render(); renderSheet();
    toast(`⬆️ ${T(D.n)} ${T('שֻׁדְרְגָה!')} ${T('עַכְשָׁו הִיא מְיַצֶּרֶת יוֹתֵר')}`);
    await progress(); return true;
  }
  function harvest(idx) {
    const s = S(), b = s.b[idx]; if (!ripe(b)) return false;
    const room = cap() - stock(), take = Math.min(room, b.g.n);
    if (take <= 0) { toast(T('הַמַּחְסָן מָלֵא! קֹדֶם תֵּן הַזְמָנוֹת.')); sfx('bad'); return false; }
    s.inv.veg = (s.inv.veg || 0) + take; b.g.n -= take; if (b.g.n <= 0) { b.g = null; if (b.t === 'bed') b.done = 1; }
    sfx('chest'); sayC(`אֵיזֶה יְבוּל! ${prodPhrase('veg', take)}.`);
    save(); render();
    fly('🥕', root.querySelector(`[data-b="${idx}"]`), 'store', Math.min(5, take));
    refillOrders(); save(); renderTop(); hint();
    return true;
  }

  /* ---------- משחקונים ---------- */
  function playWhy(b) {
    const D = BLD[b.t];
    if (!D || !D.g) return D && D.soon ? 'soon' : 'none';
    if (S().ob === 3) return '';
    if (ripe(b)) return 'ripe';
    if (jobsLeft() <= 0) return 'sleep';
    if (D.p !== 'veg' && stock() >= cap()) return 'full';
    return '';
  }
  function play(idxOrType) {
    const s = S(); rollDay();
    if (ui.game) return false;
    let idx = typeof idxOrType === 'number' ? idxOrType : s.b.findIndex(b => b.t === idxOrType || (BLD[b.t] && BLD[b.t].g === idxOrType));
    const b = s.b[idx]; if (!b) return false;
    const why = playWhy(b);
    if (why) {
      sfx('bad');
      const m = { ripe: 'הַיְּרָקוֹת מוּכָנִים! קֹדֶם לִקְטֹף.', sleep: SLEEP, full: 'הַמַּחְסָן מָלֵא! קֹדֶם תֵּן הַזְמָנוֹת לַתּוֹשָׁבִים.', soon: 'הַפּוֹעֲלִים עוֹד מְכִינִים כָּאן מִשְׂחָק חָדָשׁ. בְּקָרוֹב!', none: '' }[why];
      if (m) { toast(T(m)); sayI(m.replace(/[^\u0590-\u05FF0-9 .,!?]/g, '')); }
      return false;
    }
    const D = BLD[b.t], tut = s.ob === 3;
    if (!tut) s.jobs = (s.jobs || 0) + 1;
    save(); closeSheet(); hideHand();
    ui.game = runGame({
      root: root.querySelector('.cy-layer'), key: D.g, kids, lvl: s.sk[D.g] || 1, n: tut ? 3 : 6, easy: tut, T, say: sayC, sayI, sfx,
      reward: res => reward(idx, res, tut),
      onClose: res => afterGame(idx, res),
      onQuit: () => { if (!tut) s.jobs = Math.max(0, s.jobs - 1); save(); ui.game = null; render(); hint(); },
    });
    log('city_game_start', { g: D.g, lvl: s.sk[D.g] });
    return true;
  }
  function reward(idx, res, tut) {
    const s = S(), b = s.b[idx], D = BLD[b.t], p = D.p, P = PROD[p];
    const mult = [1, 1, 1.5, 2][b.u || 1];
    let prod = Math.round(clamp(res.correct, 2, 6) * mult) + (res.perfect ? 1 : 0) + Math.min(2, res.golden || 0);
    if (tut) prod = Math.max(3, prod);
    const coins = tut ? 2 : Math.min(4, 2 + Math.floor(res.correct / 3)) + (res.perfect ? 1 : 0);
    let line = '', over = 0;
    if (p === 'veg') { b.g = { n: (b.g ? b.g.n : 0) + prod, d: today() }; line = 'הַיְּרָקוֹת יִגְדְּלוּ עַד מָחָר 🌱 שׁוּם דָּבָר לֹא נוֹבֵל.'; }
    else { const add = Math.min(prod, cap() - stock()); s.inv[p] = (s.inv[p] || 0) + add; over = prod - add; }
    try { host.addCoins(coins); } catch {}
    s.c.games++; if (res.perfect) s.c.perfect++; s.c.made[p] = (s.c.made[p] || 0) + prod;
    const g = D.g, before = s.sk[g] || 1;
    s.ac[g] = Math.round(((s.ac[g] ?? .7) * .6 + res.correct / res.total * .4) * 100) / 100;
    if (!tut) { if (res.correct >= res.total - 1) s.sk[g] = Math.min(5, before + 1); else if (res.correct <= 2) s.sk[g] = Math.max(1, before - 1); }
    log('city_game', { g, lvl: before, correct: res.correct, total: res.total, secs: res.secs, combo: res.combo });
    save();
    const wanted = p !== 'veg' && s.ord.some(o => o.it.some(([q]) => q === p));
    if (!line && wanted) line = 'מִישֶׁהוּ בָּעִיר מְחַכֶּה לָזֶה! 📋';
    if (over > 0) line = `הַמַּחְסָן מָלֵא – ${over} ${P.n} לֹא נִכְנְסוּ.`;
    if (tut) line = `${prod} ${P.many} לְמָאיָה – ${girl ? 'בּוֹאִי' : 'בּוֹא'} נִתֵּן לָהּ!`;
    const title = res.perfect ? `מֻשְׁלָם! ${res.correct} מִתּוֹךְ ${res.total}` : res.correct >= res.total / 2 ? `${res.correct} מִתּוֹךְ ${res.total} – כָּל הַכָּבוֹד!` : `${res.correct} מִתּוֹךְ ${res.total} – עוֹד קְצָת אִמּוּן!`;
    const chips = [`${P.e} +${prod}`, `🪙 +${coins}`];
    if (res.combo >= 3) chips.push(`🔥 ${T('קוֹמְבּוֹ')} ×${res.combo}`);
    if (s.sk[g] > before) chips.push(`⬆️ ${T('אֶתְגָּר קָשֶׁה יוֹתֵר')}`);
    const sayTxt = kids ? `${res.perfect ? 'מֻשְׁלָם! ' : 'כָּל הַכָּבוֹד! '}קִבַּלְתָּ ${prodPhrase(p, prod)}.` : res.perfect ? 'מֻשְׁלָם!' : '';
    ui.lastProd = { p, prod, wanted: wanted || tut };
    return { title, chips, line, btn: tut || wanted ? 'לַהַזְמָנוֹת' : 'לָעִיר', say: sayTxt };
  }
  async function afterGame(idx, res) {
    const s = S(); ui.game = null;
    renderTop(); render();
    const lp = ui.lastProd || {};
    const navStore = root.querySelector('[data-v=store]');
    if (lp.p && lp.p !== 'veg') fly(PROD[lp.p].e, root.querySelector(`[data-b="${idx}"]`), 'store', Math.min(6, lp.prod));
    fly('🪙', root.querySelector('.cy-stage'), 'co', 2);
    if (s.ob === 3) { s.ob = 4; save(); }
    if (navStore) { navStore.classList.remove('cy-bump'); void navStore.offsetWidth; navStore.classList.add('cy-bump'); }
    await progress();
    if (lp.wanted) setTimeout(() => openSheet('orders'), 700);
    hint();
  }

  /* ======================================================================
     ציור העיר (איזומטרי, SVG)
     ====================================================================== */
  const P = (i, j, z = 0) => [(i - j) * U, (i + j) * U / 2 - z];
  const pt = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const poly = (a, f, x = '') => `<polygon points="${pt(a)}" fill="${f}" ${x}/>`;
  const night = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
  function box(i, j, w, d, h, wall, roof, r, o = {}) {
    let s = '';
    const fA = (u, v) => P(i + u * w, j + d, v * h), fB = (u, v) => P(i + w, j + u * d, v * h);
    s += poly([P(i + w, j), P(i + w + .45, j + .3), P(i + w + .45, j + d + .3), P(i + .3, j + d + .4), P(i, j + d)], '#0000001f');
    s += poly([P(i, j + d), P(i + w, j + d), P(i + w, j + d, h), P(i, j + d, h)], wall);
    s += poly([P(i + w, j), P(i + w, j + d), P(i + w, j + d, h), P(i + w, j, h)], shade(wall, -.16));
    const nw = Math.max(1, w * 2 - 1), win = night() ? '#ffe27a' : '#7cc4ff';
    for (let k = 0; k < nw; k++) { const u0 = (k + .3) / nw * .9 + .05, u1 = u0 + .32 / nw; s += poly([fA(u0, .45), fA(u1, .45), fA(u1, .8), fA(u0, .8)], win, 'stroke="#fff" stroke-width="1"'); }
    s += poly([fB(.35, 0), fB(.65, 0), fB(.65, .55), fB(.35, .55)], shade(roof, -.25));
    if (o.flat) { s += poly([P(i, j, h), P(i + w, j, h), P(i + w, j + d, h), P(i, j + d, h)], roof); return s; }
    s += poly([P(i, j, h), P(i + w, j, h), P(i + w, j + d / 2, h + r), P(i, j + d / 2, h + r)], shade(roof, -.3));
    s += poly([P(i + w, j, h), P(i + w, j + d, h), P(i + w, j + d / 2, h + r)], shade(wall, -.08));
    s += poly([P(i, j + d, h), P(i + w, j + d, h), P(i + w, j + d / 2, h + r), P(i, j + d / 2, h + r)], roof);
    s += `<polyline points="${pt([P(i, j + d / 2, h + r), P(i + w, j + d / 2, h + r)])}" stroke="${shade(roof, .35)}" stroke-width="2"/>`;
    return s;
  }
  const bubble = (i, j, w, d, z, txt, cls = '') => { const c = P(i + w / 2, j + d / 2, z); return `<g class="cy-mbub ${cls}"><rect x="${c[0] - 18}" y="${c[1] - 24}" width="36" height="26" rx="11" fill="#fff" stroke="#2b1838" stroke-opacity=".15"/><path d="M${c[0] - 5} ${c[1] + 1} l5 7 l5 -7z" fill="#fff"/><text x="${c[0]}" y="${c[1] - 5}" text-anchor="middle" font-size="15">${txt}</text></g>`; };
  function drawBuilding(b, idx) {
    const s0 = S(), D = BLD[b.t] || { w: 1, d: 1 }, { i, j } = b, w = D.w, d = D.d;
    let s = '', top = 30, bub = '';
    const sleep = D.g && jobsLeft() <= 0 && s0.ob >= 99;
    if (b.t === 'house') {
      const c = HCOL[(b.c ?? 0) % HCOL.length]; s += box(i, j, 1, 1, 16, c.wall, c.roof, 13); top = 36;
      const o = s0.ord.find(o => o.r === b.r); if (o) bub = canDeliver(o) ? '✅' : PROD[o.it[0][0]].e;
    } else if (b.t === 'bakery') {
      s += box(i, j, 2, 1, 18, '#ffe1b0', '#c8452f', 12);
      const c = P(i + .6, j + .3, 18 + 12 * .6);
      s += `<rect x="${c[0] - 4}" y="${c[1] - 14}" width="8" height="16" fill="#8a3a22"/>`;
      if (!sleep) s += `<g class="cy-smoke"><circle cx="${c[0]}" cy="${c[1] - 20}" r="5" fill="#fff"/><circle cx="${c[0] + 3}" cy="${c[1] - 20}" r="6" fill="#fff"/><circle cx="${c[0] - 2}" cy="${c[1] - 20}" r="4.5" fill="#fff"/></g>`;
      const sg = P(i + 1, j + 1, 9); s += `<circle cx="${sg[0]}" cy="${sg[1]}" r="7" fill="#fff8e6" stroke="#c8452f" stroke-width="1.5"/><text x="${sg[0]}" y="${sg[1] + 4}" font-size="9" text-anchor="middle">🍞</text>`;
      top = 44;
    } else if (b.t === 'mill') {
      s += box(i, j, 2, 1, 14, '#d9b98c', '#7a5230', 10);
      const c = P(i + 2.15, j + .5); s += `<rect x="${c[0]}" y="${c[1] - 8}" width="18" height="8" rx="4" fill="#b07a45"/><rect x="${c[0] + 4}" y="${c[1] - 15}" width="18" height="8" rx="4" fill="#c88a50"/>`;
      const sg = P(i + 1, j + 1, 7); s += `<g class="cy-spin" style="transform-origin:${sg[0]}px ${sg[1]}px"><circle cx="${sg[0]}" cy="${sg[1]}" r="6" fill="#dfe7ef" stroke="#2b1838" stroke-width="1.2" stroke-dasharray="2 1.5"/></g>`;
      top = 36;
    } else if (b.t === 'library') {
      s += box(i, j, 2, 2, 24, '#efe6ff', '#6d36d6', 15);
      const c = P(i + 1, j + 2, 6); s += `<rect x="${c[0] - 10}" y="${c[1] - 6}" width="20" height="10" rx="2" fill="#fff" stroke="#6d36d6"/><text x="${c[0]}" y="${c[1] + 2}" font-size="8" text-anchor="middle">📚</text>`;
      top = 50;
    } else if (b.t === 'post') {
      s += box(i, j, 1, 1, 20, '#fff6c9', '#f2a93b', 12);
      const c = P(i + 1.2, j + .9); s += `<rect x="${c[0] - 4}" y="${c[1] - 16}" width="9" height="12" rx="3" fill="#ff6157"/><rect x="${c[0] - 1}" y="${c[1] - 4}" width="3" height="6" fill="#2b1838"/>`;
      top = 40;
    } else if (b.t === 'garden' || b.t === 'bed') {
      const W = b.t === 'garden' ? 2 : 1;
      s += poly([P(i, j), P(i + W, j), P(i + W, j + 1), P(i, j + 1)], '#8b5a34', 'stroke="#6e4426" stroke-width="1.5"');
      if (b.t === 'garden') { const a = P(i, j, 10), c2 = P(i + 2, j, 10); s += `<path d="M${a[0]} ${a[1]} V${a[1] + 10} M${c2[0]} ${c2[1]} V${c2[1] + 10} M${a[0]} ${a[1] + 3} L${c2[0]} ${c2[1] + 3}" stroke="#fff" stroke-width="2"/>`; }
      const R = ripe(b), growing = b.g && b.g.n > 0 && !R;
      for (let k = 0; k < W * 2; k++) for (let m = 0; m < 2; m++) {
        const c = P(i + .25 + k * .5, j + .25 + m * .5);
        if (b.done) { s += `<circle cx="${c[0]}" cy="${c[1] - 3}" r="3.4" fill="${['#ff6157', '#ffc928', '#a06bff', '#ff9ad0'][(k + m) % 4]}"/><path d="M${c[0]} ${c[1]} v-2" stroke="#2fae5a" stroke-width="2"/>`; continue; }
        if (growing || R || b.t === 'garden') s += `<path d="M${c[0]} ${c[1]} q-4 -8 -8 -8 q4 0 8 8 q4 -9 9 -9 q-5 1 -9 9" fill="${growing ? '#9be38a' : '#4fd178'}" ${growing ? 'transform="translate(0 2) scale(1)"' : ''}/>`;
        if (R) s += `<circle cx="${c[0]}" cy="${c[1] - 7}" r="3.5" fill="#ff7a2e"/>`;
      }
      if (b.t === 'bed' && !b.g && !b.done) bub = '🌱';
      if (R) bub = '🥕'; else if (growing) bub = '⏳';
      top = 22;
    } else if (b.t === 'stadium') {
      s += poly([P(i, j), P(i + 2, j), P(i + 2, j + 2), P(i, j + 2)], '#e9e2d0');
      const c = P(i + 1, j + 1); s += `<ellipse cx="${c[0]}" cy="${c[1] - 8}" rx="50" ry="25" fill="#ff6157"/><ellipse cx="${c[0]}" cy="${c[1] - 12}" rx="42" ry="19" fill="#3ddc84" stroke="#fff" stroke-width="2"/><line x1="${c[0]}" y1="${c[1] - 31}" x2="${c[0]}" y2="${c[1] + 7}" stroke="#fff" stroke-width="1.5"/><circle cx="${c[0]}" cy="${c[1] - 12}" r="6" fill="none" stroke="#fff" stroke-width="1.5"/>`;
      top = 34;
    } else if (b.t === 'port') {
      s += poly([P(i, j), P(i + 2, j), P(i + 2, j + 1), P(i, j + 1)], '#59b8ff');
      s += poly([P(i, j + .7), P(i + 2, j + .7), P(i + 2, j + 1), P(i, j + 1)], '#b07a45');
      const c = P(i + 1, j + .35); s += `<g class="cy-bob"><path d="M${c[0] - 16} ${c[1]} h32 l-6 8 h-20z" fill="#ff6157"/><rect x="${c[0] - 1}" y="${c[1] - 24}" width="2.5" height="24" fill="#7a4f2e"/><path d="M${c[0] + 1.5} ${c[1] - 22} l13 16 h-13z" fill="#fff"/></g>`;
      top = 34;
    } else if (b.t === 'lab') {
      s += box(i, j, 1, 1, 22, '#eafaff', '#4a9bff', 0, { flat: 1 });
      const c = P(i + .5, j + .5, 22); s += `<path d="M${c[0] - 14} ${c[1]} a14 12 0 0 1 28 0z" fill="#9fd6ff" stroke="#fff" stroke-width="1.5"/><circle class="cy-blinkdot" cx="${c[0]}" cy="${c[1] - 14}" r="3" fill="#3ddc84"/>`;
      top = 44;
    } else if (b.t === 'luna') {
      s += poly([P(i, j), P(i + 2, j), P(i + 2, j + 2), P(i, j + 2)], '#ffe9b0');
      const c = P(i + 1, j + 1);
      s += `<path d="M${c[0] - 22} ${c[1]} L${c[0]} ${c[1] - 44} L${c[0] + 22} ${c[1]}" stroke="#6d36d6" stroke-width="4" fill="none"/>`;
      s += `<g class="cy-spin slow" style="transform-origin:${c[0]}px ${c[1] - 44}px"><circle cx="${c[0]}" cy="${c[1] - 44}" r="30" fill="none" stroke="#ff6157" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4, x = c[0] + 30 * Math.cos(a), y = c[1] - 44 + 30 * Math.sin(a); return `<line x1="${c[0]}" y1="${c[1] - 44}" x2="${x}" y2="${y}" stroke="#ffc928" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="5" fill="${['#4a9bff', '#3ddc84', '#ffc928', '#a06bff'][k % 4]}"/>`; }).join('')}</g>`;
      top = 86;
    }
    if (b.u >= 2) { const c = P(i + w / 2, j + d / 2, top - 6); s += `<path d="M${c[0]} ${c[1]} v-14" stroke="#2b1838" stroke-width="1.5"/><path d="M${c[0]} ${c[1] - 14} l11 4 l-11 4z" fill="${b.u >= 3 ? '#ffc928' : '#3ddc84'}"/>`; }
    if (sleep && D.g) bub = '💤';
    if (D.soon) bub = bub || '';
    if (bub) s += bubble(i, j, w, d, top + 8, bub);
    const cls = 'cy-bld' + (ui.fresh === idx ? ' cy-new' : '');
    // שטח נגיעה נדיב: כל הצללית של המבנה + הבועה, גם במקומות השקופים
    const e = .12, H = top + (bub ? 34 : 6), hit = [P(i - e, j + d + e), P(i + w + e, j + d + e), P(i + w + e, j - e), P(i + w + e, j - e, H), P(i - e, j - e, H), P(i - e, j + d + e, H)];
    return `<g class="${cls}" data-act="bld" data-b="${idx}"><polygon points="${pt(hit)}" fill="#000" fill-opacity="0"/>${s}</g>`;
  }
  function drawDeco(t, i, j, extra = '') {
    const c = P(i + .5, j + .5); let s = '';
    if (t === 'tree') s = `<ellipse cx="${c[0] + 6}" cy="${c[1] + 2}" rx="12" ry="5" fill="#0002"/><rect x="${c[0] - 2.5}" y="${c[1] - 14}" width="5" height="14" rx="2" fill="#7a4f2e"/><circle cx="${c[0]}" cy="${c[1] - 24}" r="13" fill="#2fae5a"/><circle cx="${c[0] - 4}" cy="${c[1] - 28}" r="8" fill="#4fd178"/>`;
    else if (t === 'bush') s = `<circle cx="${c[0]}" cy="${c[1] - 5}" r="7" fill="#3fbf63"/><circle cx="${c[0] + 6}" cy="${c[1] - 3}" r="5" fill="#57d27a"/>`;
    else if (t === 'flowers') s = [[-8, 0, '#ff6157'], [0, -4, '#ffc928'], [8, 0, '#a06bff'], [0, 4, '#ff9ad0'], [-3, -1, '#fff']].map(([x, y, f]) => `<path d="M${c[0] + x} ${c[1] + y} v-6" stroke="#2fae5a" stroke-width="2"/><circle cx="${c[0] + x}" cy="${c[1] + y - 7}" r="3.6" fill="${f}"/>`).join('');
    else if (t === 'bench') s = `<rect x="${c[0] - 14}" y="${c[1] - 10}" width="28" height="5" rx="2" fill="#b07a45"/><rect x="${c[0] - 14}" y="${c[1] - 17}" width="28" height="4" rx="2" fill="#c88a50"/><rect x="${c[0] - 12}" y="${c[1] - 6}" width="3" height="7" fill="#5e3c22"/><rect x="${c[0] + 9}" y="${c[1] - 6}" width="3" height="7" fill="#5e3c22"/>`;
    else if (t === 'lamp') s = `<rect x="${c[0] - 1.5}" y="${c[1] - 30}" width="3" height="30" fill="#2b1838"/><circle cx="${c[0]}" cy="${c[1] - 32}" r="6" fill="${night() ? '#ffe27a' : '#fff6c9'}" stroke="#2b1838" stroke-width="1.5"/>${night() ? `<circle cx="${c[0]}" cy="${c[1] - 32}" r="14" fill="#ffe27a" opacity=".3"/>` : ''}`;
    else if (t === 'fountain') s = `<ellipse cx="${c[0]}" cy="${c[1]}" rx="20" ry="10" fill="#cfd8e3"/><ellipse cx="${c[0]}" cy="${c[1] - 2}" rx="16" ry="7" fill="#59b8ff"/><rect x="${c[0] - 2}" y="${c[1] - 16}" width="4" height="14" fill="#cfd8e3"/><g class="cy-spray"><circle cx="${c[0] - 4}" cy="${c[1] - 20}" r="2.5" fill="#9fd6ff"/><circle cx="${c[0] + 4}" cy="${c[1] - 21}" r="2.5" fill="#9fd6ff"/><circle cx="${c[0]}" cy="${c[1] - 24}" r="3" fill="#9fd6ff"/></g>`;
    else if (t === 'statue') s = `<rect x="${c[0] - 10}" y="${c[1] - 10}" width="20" height="10" fill="#cfd8e3"/><path d="M${c[0]} ${c[1] - 36} l4 9 h9 l-7 6 l3 9 l-9 -6 l-9 6 l3 -9 l-7 -6 h9z" fill="#ffc928" stroke="#e8920a" stroke-width="1.5"/>`;
    return `<g ${extra}>${s}</g>`;
  }
  function person(R, x, y) {
    return `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.5" fill="#0002"/><rect x="${x - 5}" y="${y - 14}" width="10" height="13" rx="4" fill="${R.sh}"/><circle cx="${x}" cy="${y - 19}" r="5.5" fill="${R.sk}"/><path d="M${x - 5.5} ${y - 20} a5.5 5.5 0 0 1 11 0z" fill="${R.h}"/>${R.f ? `<path d="M${x - 5.5} ${y - 20} v5 M${x + 5.5} ${y - 20} v5" stroke="${R.h}" stroke-width="2.4"/>` : ''}`;
  }
  function drawMap() {
    const s0 = S(); let s = '';
    s += poly([P(0, N), P(N, N), P(N, N, -TH), P(0, N, -TH)], '#a9744a') + poly([P(N, 0), P(N, N), P(N, N, -TH), P(N, 0, -TH)], '#8a5a35');
    s += poly([P(0, N, -TH), P(N, N, -TH), P(N / 2, N + 3, -TH - 10)], '#7a4f2e') + poly([P(N, 0, -TH), P(N, N, -TH), P(N + 3, N / 2, -TH - 10)], '#5e3c22');
    const occ = occupied(), placing = ui.place, PD = placing ? (BLD[placing.t] || { w: 1, d: 1 }) : null;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const r = isRoad(i, j);
      const fill = r ? (s0.lv >= 2 ? '#d9d2c4' : '#e7d3a4') : ((i + j) % 2 ? '#7fd261' : '#73c856');
      const free = !r && !occ.has(i + ',' + j);
      const ok = placing && fits(i, j, PD.w, PD.d, occ);
      s += poly([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], fill, `${r ? 'stroke="#c9bfa8" stroke-width=".6"' : ''} class="cy-tile${free ? ' free' : ''}${ok ? ' ok' : ''}" ${free ? `data-act="tile" data-t="${i},${j}"` : ''}`);
    }
    if (s0.lv >= 2) { // קווים לבנים על הכביש
      s += `<polyline points="${pt([P(.2, 3.5), P(N - .2, 3.5)])}" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 6" opacity=".8" pointer-events="none"/><polyline points="${pt([P(3.5, .2), P(3.5, N - .2)])}" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 6" opacity=".8" pointer-events="none"/>`;
    }
    s += `<polyline points="${pt([P(0, N), P(N, N), P(N, 0)])}" fill="none" stroke="#a8ec86" stroke-width="2" pointer-events="none"/>`;
    const items = [];
    const z = (i, j, w = 1, d = 1) => i + w + j + d;
    NATURE.forEach((n, k) => items.push({ z: z(n.i, n.j), svg: drawDeco(n.t, n.i, n.j, n.t === 'tree' ? `class="cy-tree" data-act="tree" data-k="n${k}"` : '') }));
    s0.d.forEach((d, k) => items.push({ z: z(d.i, d.j), svg: drawDeco(d.t, d.i, d.j, d.t === 'tree' ? `class="cy-tree" data-act="tree" data-k="d${k}"` : `data-act="deco" data-k="${k}"`) }));
    s0.b.forEach((b, k) => { const D = BLD[b.t] || { w: 1, d: 1 }; items.push({ z: z(b.i, b.j, D.w, D.d), svg: drawBuilding(b, k) }); });
    if (!s0.b.some(b => b.t === 'luna')) {
      const { i, j } = SITE, a = P(i, j), b = P(i + 2, j), c = P(i + 2, j + 2), d = P(i, j + 2), m = P(i + 1, j + 1);
      items.push({ z: z(i, j, 2, 2), svg: `<g class="cy-site" data-act="site">${poly([a, b, c, d], '#f2e6c8', 'stroke="#e8920a" stroke-width="2" stroke-dasharray="6 4"')}<path d="M${m[0] - 6} ${m[1]} V${m[1] - 62} H${m[0] + 30} M${m[0] + 30} ${m[1] - 62} v14" stroke="#e8920a" stroke-width="4" fill="none"/><path d="M${m[0] - 6} ${m[1] - 62} l-14 8" stroke="#e8920a" stroke-width="4"/><rect x="${m[0] + 24}" y="${m[1] - 48}" width="12" height="8" fill="#ffc928"/><circle cx="${m[0] - 34}" cy="${m[1] - 30}" r="20" fill="none" stroke="#ff6157" stroke-width="3" stroke-dasharray="4 5"/><text x="${m[0] - 34}" y="${m[1] - 24}" text-anchor="middle" font-size="16">🎡</text></g>` });
    }
    if (s0.ob === 0) {
      const i = 1, j = 1, c = P(i + .5, j + .5);
      items.push({ z: z(i, j), svg: `<g class="cy-plot" data-act="ob-plot">${poly([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], '#fff', 'fill-opacity=".45" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"')}<circle cx="${c[0]}" cy="${c[1]}" r="12" fill="#ffc928" stroke="#fff" stroke-width="2.5"/><text x="${c[0]}" y="${c[1] + 5}" text-anchor="middle" font-size="16" font-weight="900" fill="#2b1838">+</text></g>` });
    }
    if (s0.ob === 2) {
      const i = 4, j = 0, c = P(i + 1, j + .5);
      items.push({ z: z(i, j, 2, 1), svg: `<g class="cy-ruin" data-act="ob-fix">${poly([P(i, j), P(i + 2, j), P(i + 2, j + 1), P(i, j + 1)], '#c9b48e')}${box(i, j, 2, 1, 7, '#e8d5b0', '#c8452f', 0, { flat: 1 }).replace(/#7cc4ff|#ffe27a/g, '#5a4636')}<rect x="${c[0] - 18}" y="${c[1] - 20}" width="30" height="6" rx="3" fill="#b07a45" transform="rotate(-18 ${c[0]} ${c[1]})"/><rect x="${c[0] - 6}" y="${c[1] - 14}" width="28" height="6" rx="3" fill="#c88a50" transform="rotate(14 ${c[0]} ${c[1]})"/>${bubble(i, j, 2, 1, 30, '🔨')}</g>` });
    }
    items.sort((a, b) => a.z - b.z).forEach(it => { s += it.svg; });
    // תושבים מטיילים
    houses().slice(0, 6).forEach((h, k) => {
      const R = resOf(h.r), alongRow = k % 2 === 0;
      const a = alongRow ? P(.5, 3.5) : P(3.5, .5), b = alongRow ? P(7.5, 3.5) : P(3.5, 7.5);
      const dur = 22 + k * 5, beg = -(k * 7.3);
      s += `<g class="cy-walker" data-act="walker" data-r="${h.r}"><g><animateMotion dur="${dur}s" begin="${beg}s" repeatCount="indefinite" path="M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b[0].toFixed(1)},${b[1].toFixed(1)} L${a[0].toFixed(1)},${a[1].toFixed(1)}"/><circle cx="0" cy="-12" r="16" fill="transparent"/>${person(R, 0, 0)}</g></g>`;
    });
    // ענני רקע
    s += `<g class="cy-clouds" pointer-events="none" fill="#fff" opacity=".9"><ellipse cx="${-N * U * .72}" cy="-34" rx="34" ry="12"/><ellipse cx="${-N * U * .72 + 18}" cy="-42" rx="20" ry="12"/><ellipse cx="${N * U * .66}" cy="-12" rx="28" ry="10"/><ellipse cx="${N * U * .66 - 14}" cy="-19" rx="16" ry="10"/></g>`;
    s += '<g class="cy-spots"></g>';
    return s;
  }
  const VB = { x: -N * U - 10, y: -78, w: 2 * N * U + 20, h: N * U + TH + 44 + 78 };
  function renderMap() {
    const svg = root.querySelector('.cy-map'), wrap = root.querySelector('.cy-mapwrap'); if (!svg) return;
    svg.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.w} ${VB.h}`);
    // בטלפון לאורך: מגדילים את האי (עד ×1.5) ומאפשרים לגלול אותו הצידה – מטרות גדולות יותר לאצבעות קטנות
    const ww = wrap.clientWidth, wh = wrap.clientHeight, k0 = Math.min(ww / VB.w, wh / VB.h);
    const k = Math.max(k0, Math.min(k0 * 1.5, (wh * .62) / VB.h));
    const sw = Math.round(VB.w * k);
    const zoomed = sw > ww + 4;
    svg.style.width = zoomed ? sw + 'px' : '100%';
    if (zoomed && !ui.panned) { wrap.scrollLeft = (sw - ww) / 2; ui.panned = 1; }
    svg.innerHTML = drawMap();
    ui.fresh = -1;
    const r = svg.getBoundingClientRect(); mapK = Math.min(r.width / VB.w, r.height / VB.h) || 1;
    renderSpots();
  }
  function renderSpots() {
    const g = root.querySelector('.cy-spots'); if (!g) return;
    if (!ui.place) { g.innerHTML = ''; return; }
    const D = BLD[ui.place.t] || { w: 1, d: 1 };
    const rad = (kids ? 30 : 22) / mapK, list = [];
    const cand = anchors(D.w, D.d).map(([i, j]) => ({ i, j, c: P(i + D.w / 2, j + D.d / 2) }))
      .sort((a, b) => Math.hypot(a.c[0], a.c[1] - N * U / 2) - Math.hypot(b.c[0], b.c[1] - N * U / 2));
    for (const a of cand) { if (list.length >= (kids ? 3 : 14)) break; if (list.every(o => Math.hypot(o.c[0] - a.c[0], o.c[1] - a.c[1]) >= rad * 2.1)) list.push(a); }
    g.innerHTML = list.map((a, k) => `<g class="cy-spot${k === 0 ? ' first' : ''}" data-act="spot" data-t="${a.i},${a.j}"><circle cx="${a.c[0]}" cy="${a.c[1] - rad * .4}" r="${rad}" fill="#ffc928" stroke="#fff" stroke-width="${3 / mapK}" opacity=".95"/><text x="${a.c[0]}" y="${a.c[1] - rad * .4 + rad * .38}" text-anchor="middle" font-size="${rad * 1.05}" font-weight="900" fill="#2b1838">+</text></g>`).join('');
  }

  /* ======================================================================
     ממשק: סרגל עליון, מטרות, ניווט, גיליונות, חלונות
     ====================================================================== */
  function shell() {
    root.innerHTML = `
      <header class="cy-top">
        <button class="cy-btn cy-home" data-act="home" data-say="חוֹזְרִים הַבַּיְתָה" aria-label="${T('בַּיִת')}">🏠</button>
        <button class="cy-lvl" data-act="goals" aria-label="${T('רָמָה')}"><b class="cy-lvn"></b><span class="cy-xpw"><span class="cy-xp"><i></i></span><small class="cy-xpt"></small></span></button>
        <div class="cy-pills">
          <button class="cy-pill" data-act="pill" data-k="br"><span>🧱</span><b></b></button>
          <button class="cy-pill" data-act="pill" data-k="co"><span>🪙</span><b></b></button>
          <button class="cy-pill" data-act="pill" data-k="tk"><span>🎟️</span><b></b></button>
        </div>
      </header>
      <div class="cy-stage">
        <div class="cy-mapwrap" dir="ltr"><svg class="cy-map" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${T('הָעִיר שֶׁלִּי')}"></svg></div>
        <div class="cy-goals"></div>
        <div class="cy-actions">
          <button class="cy-btn cy-orders" data-act="nav" data-v="orders" data-say="הַזְּמָנוֹת">📋 <span>${T('הַזְמָנוֹת')}</span> <b class="cy-cnt"></b></button>
          <span class="cy-jobs"></span>
        </div>
        <div class="cy-placebar"></div>
      </div>
      <nav class="cy-nav">
        ${[['city', '🏙️', 'עִיר'], ['build', '🔨', 'לִבְנוֹת'], ['orders', '📋', 'הַזְמָנוֹת'], ['people', '👥', 'תּוֹשָׁבִים'], ['store', '📦', 'מַחְסָן']].map(([v, e, n]) => `<button class="cy-navb" data-act="nav" data-v="${v}" data-say="${n}"><span>${e}</span><small>${T(n)}</small></button>`).join('')}
      </nav>
      <div class="cy-layer"></div>
      <div class="cy-toasts"></div>
      <div class="cy-hand" aria-hidden="true">👆</div>`;
  }
  function renderTop() {
    const s = S(); if (!root) return;
    root.querySelector('.cy-lvn').textContent = s.lv;
    const need = NEED[s.lv] || 1, max = s.lv >= MAXLV;
    root.querySelector('.cy-xp i').style.width = (max ? 100 : clamp(s.xp / need * 100, 0, 100)) + '%';
    root.querySelector('.cy-xpt').textContent = max ? '⭐ MAX' : `⭐ ${s.xp}/${need}`;
    const set = (k, v) => { const b = root.querySelector(`.cy-pill[data-k=${k}] b`); if (b && b.textContent !== String(v)) b.textContent = v; };
    set('br', s.br); set('co', safeNum(() => host.coins())); set('tk', safeNum(() => host.tickets()));
    const oc = root.querySelector('.cy-cnt'); oc.textContent = s.ord.length || ''; oc.classList.toggle('ready', s.ord.some(canDeliver));
    const jl = jobsLeft();
    root.querySelector('.cy-jobs').innerHTML = s.ob < 99 ? '' : jl > 0 ? `⚒️ <span dir="ltr"><b>${jl}</b><small>/${J()}</small></span> <span class="cy-muted">${kids ? '' : T('עֲבוֹדוֹת')}</span>` : `💤 <span>${T('הַפּוֹעֲלִים יְשֵׁנִים')}</span>`;
    root.querySelector('.cy-jobs').classList.toggle('sleep', jl <= 0);
    const tr = root.querySelector('.cy-jobs');
    if (s.ob >= 99) tr.insertAdjacentHTML('beforeend', ` <span class="cy-trainp" title="">🚂 ${Math.min(3, s.tr || 0)}/3</span>`);
  }
  const safeNum = f => { try { return f() ?? 0; } catch { return 0; } };
  function renderGoals() {
    const s = S(), el = root.querySelector('.cy-goals'); if (!el) return;
    if (s.ob < 99 && s.ob < 4) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    const gs = GOALS[s.lv] || [];
    el.innerHTML = `<div class="cy-gh">🎯 ${T('הַמַּטָּרוֹת שֶׁל רָמָה')} ${s.lv}</div>` + gs.map((g, k) => {
      const done = s.gd[k], v = Math.min(g.n, goalVal(g));
      return `<button class="cy-goal${done ? ' done' : ''}" data-act="goal" data-k="${k}"><i>${done ? '✓' : g.e}</i><span>${T(g.x)}</span>${!done && g.n > 1 ? `<small>${v}/${g.n}</small>` : ''}</button>`;
    }).join('');
  }
  function render() {
    if (!root) return;
    rollDay();
    root.classList.toggle('cy-night', night());
    renderTop(); renderGoals(); renderMap();
    const pb = root.querySelector('.cy-placebar');
    if (ui.place) {
      const D = BLD[ui.place.t] || DECO[ui.place.t];
      pb.innerHTML = `<span>${D.e} ${T('אֵיפֹה לִבְנוֹת?')}</span><button class="cy-btn cy-ghost" data-act="cancel" data-say="בִּטּוּל">✕ ${T('בִּטּוּל')}</button>`; pb.hidden = false;
      root.querySelector('.cy-goals').hidden = true;
    } else { pb.innerHTML = ''; pb.hidden = true; }
    root.querySelectorAll('.cy-navb').forEach(b => b.classList.toggle('on', (ui.sheet || 'city') === b.dataset.v));
    root.querySelector('.cy-orders').hidden = S().ob < 4;
    hint();
  }

  /* ---------- גיליונות ---------- */
  function openSheet(kind, extra) {
    ui.sheet = kind; if (extra != null) ui.card = extra;
    let sh = root.querySelector('.cy-sheet');
    if (!sh) {
      root.querySelector('.cy-layer').insertAdjacentHTML('beforeend', `<div class="cy-back" data-act="close"></div><section class="cy-sheet" role="dialog"><header><h2></h2><button class="cy-btn cy-x" data-act="close" data-say="סְגִירָה" aria-label="${T('סְגִירָה')}">✕</button></header><div class="cy-sbody"></div></section>`);
      sh = root.querySelector('.cy-sheet');
    }
    renderSheet();
    root.querySelectorAll('.cy-navb').forEach(b => b.classList.toggle('on', kind === b.dataset.v));
    if (kind === 'orders' && kids) { const o = S().ord[0]; if (o) sayC(wantSay(o)); }
    hint();
  }
  function closeSheet() {
    ui.sheet = null; ui.card = -1; ui.tileHint = null;
    root && root.querySelectorAll('.cy-sheet,.cy-back').forEach(x => x.remove());
    root && root.querySelectorAll('.cy-navb').forEach(b => b.classList.toggle('on', b.dataset.v === 'city'));
  }
  function renderSheet() {
    const sh = root.querySelector('.cy-sheet'); if (!sh || !ui.sheet) return;
    const s = S(), h2 = sh.querySelector('h2'), body = sh.querySelector('.cy-sbody');
    let title = '', html = '';
    if (ui.sheet === 'orders') {
      title = '📋 ' + T('הַזְמָנוֹת');
      html = `<div class="cy-trainbar">🚂 ${T('רַכֶּבֶת הַיּוֹם')}: ${[0, 1, 2].map(k => `<i class="${k < (s.tr || 0) ? 'on' : ''}">🚃</i>`).join('')} <small>${(s.tr || 0) >= 3 ? T('יָצְאָה הַיּוֹם ✓') : T('3 הַזְמָנוֹת = 🎟️')}</small></div>`;
      if (!s.ord.length) html += `<p class="cy-empty">${T('אֵין הַזְמָנוֹת כָּרֶגַע. בְּנֵה בַּיִת – וְתוֹשָׁב חָדָשׁ יָבוֹא!')}</p>`;
      html += s.ord.map((o, k) => {
        const R = resOf(o.r), ok = canDeliver(o);
        const need = o.it.map(([p, n]) => { const have = s.inv[p] || 0; return `<span class="cy-need${have >= n ? ' ok' : ''}" dir="ltr">${PROD[p].e}<b>×${n}</b>${kids ? '' : `<small>${Math.min(have, n)}/${n}</small>`}</span>`; }).join('');
        const make = o.it.find(([p, n]) => (s.inv[p] || 0) < n);
        const mk = make && s.b.findIndex(b => b.t === PROD[make[0]].b);
        return `<div class="cy-order${ok ? ' ready' : ''}">
          <button class="cy-oface" data-act="speak-order" data-k="${k}">${faceSVG(R, kids ? 64 : 56)}</button>
          <div class="cy-obody">${kids ? '' : `<b>${T(R.n)}</b><p>“${T(askLine(o))}”</p>`}<div class="cy-needs">${need}</div>
            <div class="cy-orw">${rw(o)}</div></div>
          ${ok ? `<button class="cy-btn cy-go cy-give" data-act="deliver" data-k="${k}" data-say="לָתֵת">${kids ? '🤝' : '🤝 ' + T('לָתֵת')}</button>`
            : mk >= 0 && mk != null ? `<button class="cy-btn cy-make" data-act="card" data-k="${mk}" data-say="${BLD[PROD[make[0]].b].verb || ''}">${PROD[make[0]].e}${kids ? '' : ' ' + T(BLD[PROD[make[0]].b].verb || '')}</button>` : ''}
        </div>`;
      }).join('');
    } else if (ui.sheet === 'build') {
      title = '🔨 ' + T('לִבְנוֹת');
      html = `<div class="cy-cards">` + BUILD_ORDER.map(t => {
        const D = BLD[t], why = canBuild(t), c = costOf(t);
        const lock = why === 'lock', built = why === 'built';
        return `<button class="cy-bcard${lock ? ' lock' : ''}${built ? ' built' : ''}${why === 'money' ? ' poor' : ''}" data-act="pick" data-t="${t}" data-say="${D.n}">
          <span class="cy-bic">${lock ? '🔒' : D.e}</span><b>${T(D.n)}</b>
          <small>${lock ? T('רָמָה') + ' ' + D.lv : built ? '✓ ' + T('נִבְנָה') : costChips(c)}</small>
          ${!lock && D.g && !kids ? `<em>${T(D.skill)}</em>` : ''}${D.soon && !lock ? `<em>${T('מִשְׂחָק – בְּקָרוֹב')}</em>` : ''}</button>`;
      }).join('') + `</div><h3>🌷 ${T('קִשּׁוּטִים')} <small>(🪙)</small></h3><div class="cy-cards deco">` + Object.entries(DECO).map(([t, D]) => {
        const why = canBuild(t);
        return `<button class="cy-bcard${why === 'coins' ? ' poor' : ''}" data-act="pick" data-t="${t}" data-say="${D.n}"><span class="cy-bic">${D.e}</span><b>${T(D.n)}</b><small>🪙 ${D.c}</small></button>`;
      }).join('') + `</div>`;
    } else if (ui.sheet === 'people') {
      title = '👥 ' + T('הַתּוֹשָׁבִים');
      const hs = houses();
      html = hs.length ? `<div class="cy-people">${hs.map(h => { const R = resOf(h.r), o = s.ord.find(x => x.r === h.r); return `<button class="cy-person" data-act="chat" data-r="${h.r}" data-say="${R.n}">${faceSVG(R, kids ? 72 : 60)}<b>${T(R.n)}</b>${o ? `<small>${o.it.map(([p, n]) => PROD[p].e + '×' + n).join(' ')}</small>` : '<small>😊</small>'}</button>`; }).join('')}</div>`
        : `<p class="cy-empty">${T('עוֹד אֵין תּוֹשָׁבִים. בְּנֵה בַּיִת רִאשׁוֹן!')}</p>`;
    } else if (ui.sheet === 'store') {
      title = '📦 ' + T('הַמַּחְסָן');
      const tot = stock();
      html = `<div class="cy-capbar"><span>${tot}/${cap()}</span><i style="width:${clamp(tot / cap() * 100, 0, 100)}%"></i></div><div class="cy-stock">` +
        Object.entries(PROD).map(([p, D]) => `<button class="cy-sitem" data-act="speak-stock" data-p="${p}"><span>${D.e}</span><b>${s.inv[p] || 0}</b><small>${T(D.n)}</small></button>`).join('') + `</div>
        <p class="cy-muted">${T('מוּצָרִים מְיַצְּרִים רַק בְּמִשְׂחָקוֹנִים. שׁוּם דָּבָר לֹא נִהְיֶה רָקוּב.')}</p>`;
    } else if (ui.sheet === 'card') {
      const b = s.b[ui.card]; if (!b) { closeSheet(); return; }
      const D = BLD[b.t];
      if (b.t === 'house') {
        const R = resOf(b.r), o = s.ord.find(x => x.r === b.r);
        title = `🏠 ${T('הַבַּיִת שֶׁל')} ${T(R.n)}`;
        html = `<div class="cy-hcard"><button class="cy-oface" data-act="chat" data-r="${b.r}">${faceSVG(R, 84)}</button><div>
          <p>“${T(o ? askLine(o) : pick(CHAT))}”</p>
          ${o ? `<button class="cy-btn ${canDeliver(o) ? 'cy-go' : 'cy-blue'}" data-act="nav" data-v="orders" data-say="הַזְּמָנוֹת">📋 ${o.it.map(([p, n]) => PROD[p].e + '×' + n).join(' ')}</button>` : ''}</div></div>
          <h3>🎨 ${T('צֶבַע לַבַּיִת')}</h3><div class="cy-colors">${HCOL.map((c, k) => `<button class="cy-col${(b.c ?? 0) === k ? ' on' : ''}" data-act="color" data-k="${k}" data-say="${c.n}" style="--w:${c.wall};--r:${c.roof}" aria-label="${T(c.n)}"></button>`).join('')}</div>`;
      } else if (b.t === 'bed') {
        title = '🌱 ' + T('הָעֲרוּגָה');
        html = `<p class="cy-center">${b.done ? T('פָּרְחוּ פֹּה פְּרָחִים 🌷') : ripe(b) ? T('הַגֶּזֶר גָּדַל!') : b.g ? T('הַזְּרָעִים גְּדֵלִים... מָחָר הֵם יִהְיוּ מוּכָנִים!') : ''}</p>
          ${ripe(b) ? `<button class="cy-btn cy-go cy-big" data-act="harvest" data-k="${ui.card}" data-say="לִקְטֹף">🧺 ${T('לִקְטֹף')}</button>` : ''}`;
      } else if (D.soon || D.site) {
        title = `${D.e} ${T(D.n)}`;
        html = `<p class="cy-center">${T(D.site ? 'הַלּוּנָה פַּארְק שֶׁלְּךָ! כָּל הָעִיר בָּאָה לְהִשְׁתַּעֲשֵׁעַ 🎉' : 'הַתּוֹשָׁבִים שְׂמֵחִים! הַפּוֹעֲלִים עוֹד מְכִינִים כָּאן מִשְׂחָק חָדָשׁ – בְּקָרוֹב.')}</p>`;
      } else {
        const jl = jobsLeft(), lv = s.sk[D.g] || 1, why = playWhy(b), u = b.u || 1, nu = UP_COST[u + 1];
        title = `${D.e} ${T(D.n)}`;
        html = `<div class="cy-pcard"><div class="cy-pinfo"><span class="cy-pbig">${PROD[D.p].e}</span><div><b>${T(GAME_INFO[D.g].name)}</b><small>${T(kids ? D.kskill : D.skill)}</small>
            <span class="cy-lvstars">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= lv ? 'on' : ''}">★</i>`).join('')}</span></div></div>
          ${b.t === 'garden' && b.g && b.g.n ? `<p class="cy-center">${ripe(b) ? '🥕 ' + T('הַיְּרָקוֹת מוּכָנִים!') : `⏳ ${b.g.n} ${PROD.veg.e} ${T('יִהְיוּ מוּכָנִים מָחָר')}`}</p>` : ''}
          ${ripe(b) ? `<button class="cy-btn cy-go cy-big" data-act="harvest" data-k="${ui.card}" data-say="לִקְטֹף">🧺 ${T('לִקְטֹף')} ×${b.g.n}</button>` : ''}
          ${why === 'ripe' ? '' : why === 'sleep' ? `<p class="cy-sleepmsg">💤 ${T(SLEEP)}</p>` : why === 'full' ? `<p class="cy-sleepmsg">📦 ${T('הַמַּחְסָן מָלֵא! קֹדֶם תֵּן הַזְמָנוֹת.')}</p>`
            : `<button class="cy-btn cy-go cy-big cy-playb" data-act="play" data-k="${ui.card}" data-say="${D.verb}">▶ ${T(D.verb)} <small>⚒️ ${s.ob === 3 ? T('חִנָּם') : '1'}</small></button>${kids ? '' : `<p class="cy-muted cy-center">${T('נִשְׁאֲרוּ הַיּוֹם')} ${jl} ${T('עֲבוֹדוֹת')}</p>`}`}
          ${nu && s.ob >= 99 ? `<button class="cy-btn cy-blue" data-act="upgrade" data-k="${ui.card}" data-say="שִׁדְרוּג">⬆️ ${T('שִׁדְרוּג')} <small>${costChips(nu)} · ×${u + 1 === 2 ? '1.5' : '2'} ${PROD[D.p].e}</small></button>` : u >= 3 ? `<p class="cy-muted cy-center">⭐ ${T('מְשֻׁדְרָג עַד הַסּוֹף')}</p>` : ''}
          </div>`;
      }
    }
    h2.innerHTML = title; body.innerHTML = html;
  }

  /* ---------- חלון (דיאלוג / חגיגה) ---------- */
  function modal({ face, html, btn = 'הַמְשֵׁךְ', say, cls = '' }) {
    return new Promise(res => {
      ui.modal++;
      const layer = root.querySelector('.cy-layer');
      const m = document.createElement('div'); m.className = 'cy-modal ' + cls;
      m.innerHTML = `<div class="cy-mcard">${face ? `<div class="cy-mface">${faceSVG(face, 96)}</div>` : ''}${html}<button class="cy-btn cy-go cy-big cy-mbtn" data-say="${esc(btn)}">${T(btn)}</button></div>`;
      layer.appendChild(m);
      if (say) sayC(say);
      hint();
      m.querySelector('.cy-mbtn').addEventListener('click', () => { sfx('tap'); m.remove(); ui.modal--; res(); hint(); });
    });
  }
  function toast(html) {
    const box = root && root.querySelector('.cy-toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'cy-toast'; t.innerHTML = html; box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3200);
  }
  function fly(emoji, fromEl, to, n = 3) {
    if (!root || !fromEl) return;
    const target = to === 'store' ? root.querySelector('[data-v=store]') : to === 'xp' ? root.querySelector('.cy-lvl') : root.querySelector(`.cy-pill[data-k=${to}]`);
    if (!target) return;
    const a = fromEl.getBoundingClientRect(), z = target.getBoundingClientRect(), rr = root.getBoundingClientRect();
    for (let k = 0; k < n; k++) {
      const f = document.createElement('span'); f.className = 'cy-fly'; f.textContent = emoji;
      f.style.left = (a.left - rr.left + a.width / 2) + 'px'; f.style.top = (a.top - rr.top + a.height / 2) + 'px';
      root.appendChild(f);
      const dx = z.left + z.width / 2 - (a.left + a.width / 2), dy = z.top + z.height / 2 - (a.top + a.height / 2);
      const an = f.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: `translate(calc(-50% + ${(Math.random() - .5) * 80}px), calc(-50% - 50px)) scale(1.2)`, opacity: 1, offset: .3 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7)`, opacity: 1 }], { duration: 700 + k * 90, easing: 'cubic-bezier(.5,0,.3,1)' });
      an.onfinish = () => { f.remove(); if (k === n - 1) { target.classList.remove('cy-bump'); void target.offsetWidth; target.classList.add('cy-bump'); renderTop(); } };
    }
  }
  function mapBubble(el, html) {
    const wrap = root.querySelector('.cy-stage'); if (!el || !wrap) return;
    wrap.querySelectorAll('.cy-say').forEach(x => x.remove());
    const a = el.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    const b = document.createElement('div'); b.className = 'cy-say'; b.innerHTML = html;
    b.style.left = clamp(a.left - w.left + a.width / 2, 110, w.width - 110) + 'px'; b.style.top = Math.max(60, a.top - w.top) + 'px';
    wrap.appendChild(b); setTimeout(() => b.remove(), 4200);
  }

  /* ---------- היד המצביעה: תמיד דבר אחד ברור לעשות ---------- */
  function target() {
    const s = S(); if (!root || ui.game) return null;
    const q = sel => root.querySelector(sel);
    const modalBtn = q('.cy-modal .cy-mbtn'); if (modalBtn) return modalBtn;
    if (s.ob === 0) return q('.cy-plot');
    if (s.ob === 2) return q('.cy-ruin');
    if (s.ob === 3) { if (ui.sheet === 'card') return q('.cy-playb'); const k = s.b.findIndex(b => b.t === 'bakery'); return q(`[data-b="${k}"]`); }
    if (s.ob === 4) return ui.sheet === 'orders' ? q('.cy-give') : q('.cy-orders');
    if (s.ob === 5) { if (ui.place) return q('.cy-spot.first'); return ui.sheet === 'build' ? q('.cy-bcard[data-t=house]') : q('.cy-navb[data-v=build]'); }
    if (s.ob === 6) { const k = s.b.findIndex(b => b.t === 'bed'); return q(`[data-b="${k}"]`); }
    if (ui.place) return q('.cy-spot.first');
    if (ui.sheet === 'card') return q('.cy-sheet [data-act=harvest]') || q('.cy-playb');
    if (ui.sheet === 'orders') return q('.cy-give') || q('.cy-make');
    if (ui.sheet) return null;
    if (s.ord.some(canDeliver)) return q('.cy-orders');
    const rk = s.b.findIndex(ripe); if (rk >= 0) return q(`[data-b="${rk}"]`);
    if (jobsLeft() > 0 && stock() < cap()) {
      const o = s.ord.find(o => !canDeliver(o));
      if (o) { const p = o.it.find(([p, n]) => (s.inv[p] || 0) < n)[0]; const k = s.b.findIndex(b => b.t === PROD[p].b); if (k >= 0) return q(`[data-b="${k}"]`); }
    }
    if (canBuild('house') === 'ok' || BUILD_ORDER.some(t => t !== 'house' && canBuild(t) === 'ok')) return q('.cy-navb[data-v=build]');
    return null;
  }
  function hideHand() { const h = root && root.querySelector('.cy-hand'); if (h) h.classList.remove('on'); root && root.querySelectorAll('.cy-blink').forEach(x => x.classList.remove('cy-blink')); }
  function hint() {
    if (!root) return;
    const h = root.querySelector('.cy-hand');
    if (ui.game) { h.classList.remove('on'); return; }
    const t = target();
    root.querySelectorAll('.cy-blink').forEach(x => { if (x !== t) x.classList.remove('cy-blink'); });
    const s = S(), idle = Date.now() - ui.lastTap;
    const show = t && (s.ob < 99 || kids ? idle > 300 : idle > 4500);
    if (!t || !show) { h.classList.remove('on'); if (t && s.ob >= 99 && !kids) t.classList.remove('cy-blink'); return; }
    t.classList.add('cy-blink');
    const wrap = root.querySelector('.cy-mapwrap');
    const key = (t.getAttribute('data-b') || '') + '|' + (t.getAttribute('class') || '').replace(' cy-blink', '') + '|' + (t.getAttribute('data-t') || '');
    if (wrap && wrap.contains(t) && wrap.scrollWidth > wrap.clientWidth + 4 && ui.scrolledFor !== key) {
      ui.scrolledFor = key;
      const ta = t.getBoundingClientRect(), wa = wrap.getBoundingClientRect();
      if (ta.left < wa.left + 10 || ta.right > wa.right - 10) wrap.scrollTo({ left: wrap.scrollLeft + (ta.left + ta.width / 2) - (wa.left + wa.width / 2), behavior: 'smooth' });
    }
    const a = t.getBoundingClientRect(), rr = root.getBoundingClientRect();
    if (!a.width) { h.classList.remove('on'); return; }
    h.style.left = (a.left - rr.left + a.width / 2) + 'px'; h.style.top = (a.top - rr.top + a.height * .62) + 'px';
    h.classList.add('on');
  }

  /* ---------- הדרכה: חמש הדקות הראשונות ---------- */
  async function obPlot() {
    const s = S(); if (s.ob !== 0) return;
    s.b.push({ t: 'house', i: 1, j: 1, r: s.nr++, c: RES[0].col }); s.ob = 1; addXp(5); ui.fresh = s.b.length - 1;
    sfx('magic'); save(); render();
    fly('⭐', root.querySelector('[data-b="0"]'), 'xp', 3);
    await new Promise(r => setTimeout(r, 900));
    const R = RES[0];
    await modal({ face: R, html: `<h2>${T('מָאיָה עָבְרָה לָגוּר בָּעִיר!')}</h2><p>“${T('שָׁלוֹם! אֲנִי מָאיָה, מֵהַבַּיִת הַכָּחֹל. אֲנִי רְעֵבָה... יֵשׁ לֶחֶם?')}”</p><div class="cy-needs big"><span class="cy-need" dir="ltr">🍞<b>×3</b></span></div>`, btn: 'בּוֹא נֶאֱפֶה!', say: 'שָׁלוֹם! אֲנִי מָאיָה, מֵהַבַּיִת הַכָּחֹל. אֲנִי רְעֵבָה... יֵשׁ לֶחֶם?' });
    s.ord = [{ r: 0, it: [['bread', 3]], br: 12, st: 6, co: 2, l: 0 }]; s.ob = 2; save(); render();
    sayC('אוֹי, הַמַּאֲפִיָּה שְׁבוּרָה! גַּע בָּהּ כְּדֵי לְתַקֵּן.');
    progress();
  }
  function obFix() {
    const s = S(); if (s.ob !== 2) return;
    s.b.push({ t: 'bakery', i: 4, j: 0 }); s.ob = 3; ui.fresh = s.b.length - 1; addXp(0);
    sfx('magic'); save(); render();
    sayC('הַמַּאֲפִיָּה מְתֻקֶּנֶת! עַכְשָׁו גַּע בָּהּ, וּנְאַפֶּה לֶחֶם לְמָאיָה.');
    progress();
  }
  async function seedsIntro() {
    const s = S(); if (s.ob !== 6) return;
    if (!s.b.some(b => b.t === 'bed')) {
      const spot = [[5, 2], [6, 2], [2, 0], [0, 4], [2, 5], [6, 4], [4, 6], [0, 0]].find(([i, j]) => fits(i, j, 1, 1)) || anchors(1, 1)[0];
      if (!spot) { s.ob = 99; save(); return; }
      s.b.push({ t: 'bed', i: spot[0], j: spot[1] }); save();
    }
    await modal({ face: RES[0], html: `<h2>${T('מַתָּנָה מִמָּאיָה')} 🌱</h2><p>“${T('קַח זְרָעִים מֵהַגִּנָּה שֶׁלִּי! שְׁתֹל אוֹתָם, וּמָחָר הֵם יִגְדְּלוּ.')}”</p>`, btn: 'תּוֹדָה!', say: 'קַח זְרָעִים מֵהַגִּנָּה שֶׁלִּי! שְׁתֹל אוֹתָם, וּמָחָר הֵם יִגְדְּלוּ.' });
    render();
  }
  function plantBed(idx) {
    const s = S(), b = s.b[idx]; if (!b || b.t !== 'bed' || b.g || b.done) return false;
    b.g = { n: 3, d: today() }; sfx('magic');
    if (s.ob === 6) { s.ob = 99; refillOrders(); }
    save(); render();
    sayC('שָׁתַלְתָּ! מָחָר זֶה יִגְדַּל. נִתְרָאֶה מָחָר!');
    toast(`🌱 ${T('מָחָר זֶה יִגְדַּל! נִתְרָאֶה מָחָר 👋')}`);
    return true;
  }

  /* ---------- לחיצות ---------- */
  const ACT = {
    home() { try { host.home(); } catch {} },
    nav(d) {
      const v = d.v;
      if (ui.place) { ui.place = null; render(); }
      if (v === 'city') { closeSheet(); render(); return; }
      if (ui.sheet === v) { closeSheet(); render(); return; }
      openSheet(v);
    },
    close() { closeSheet(); render(); },
    cancel() { ui.place = null; render(); },
    pick(d) {
      const bi = S().b.findIndex(b => b.t === d.t);
      if (bi >= 0 && BLD[d.t] && !BLD[d.t].many && canBuild(d.t) === 'built') { openSheet('card', bi); return; }
      const th = ui.tileHint, D = BLD[d.t] || (DECO[d.t] && { w: 1, d: 1 });
      if (th && D && !D.site && canBuild(d.t) === 'ok' && fits(th[0], th[1], D.w, D.d)) { ui.tileHint = null; build(d.t, th[0], th[1]); return; }
      startPlace(d.t);
    },
    tile(d) {
      const [i, j] = d.t.split(',').map(Number);
      if (ui.place) { build(ui.place.t, i, j); return; }
      if (S().ob < 99) return;
      ui.tileHint = [i, j]; openSheet('build');
    },
    spot(d) { const [i, j] = d.t.split(',').map(Number); if (ui.place) build(ui.place.t, i, j); },
    bld(d, el) {
      const s = S(), k = +d.b, b = s.b[k]; if (!b) return;
      if (ui.place) return;
      if (s.ob === 3 && b.t === 'bakery') { play(k); return; }
      if (s.ob < 99 && s.ob !== 6 && !(s.ob >= 4)) return;
      if (b.t === 'bed' && !b.g && !b.done) { plantBed(k); return; }
      if (ripe(b)) { harvest(k); return; }
      if (b.t === 'house') { const R = resOf(b.r); mapBubble(el, `<b>${T(R.n)}:</b> ${T(s.ord.find(o => o.r === b.r) ? askLine(s.ord.find(o => o.r === b.r)) : pick(CHAT))}`); }
      openSheet('card', k);
      if (kids) { const D = BLD[b.t]; if (D && D.g) sayC(`${D.n}. ${D.verb}?`); }
    },
    card(d) { openSheet('card', +d.k); },
    play(d) { play(+d.k); },
    deliver(d, el) { deliver(+d.k, el); },
    upgrade(d) { upgrade(+d.k); },
    harvest(d) { harvest(+d.k); if (ui.sheet) closeSheet(); render(); },
    color(d) { const b = S().b[ui.card]; if (!b) return; b.c = +d.k; save(); renderMap(); renderSheet(); sfx('pop'); },
    walker(d, el) { const R = resOf(+d.r), line = pick(CHAT); sfx('pop'); mapBubble(el, `<b>${T(R.n)}:</b> ${T(line)}`); sayC(line); el.classList.remove('cy-jump'); void el.getBBox(); el.classList.add('cy-jump'); },
    chat(d, el) { const R = resOf(+d.r), o = S().ord.find(x => x.r === +d.r), line = o ? askLine(o) : pick(CHAT); sfx('pop'); sayC(line); el.classList.add('cy-bump'); setTimeout(() => el.classList.remove('cy-bump'), 400); if (!kids) toast(`${faceSVG(R, 28)} <b>${T(R.n)}:</b> ${T(line)}`); },
    'speak-order'(d) { const o = S().ord[+d.k]; if (o) sayC(kids ? wantSay(o) : askLine(o)); },
    'speak-stock'(d) { const n = S().inv[d.p] || 0; sayI(n ? `יֵשׁ לְךָ ${prodPhrase(d.p, n)}.` : `אֵין ${PROD[d.p].n} בַּמַּחְסָן.`); },
    tree(d, el) { sfx('whoosh'); const r = el.getBoundingClientRect(), rr = root.getBoundingClientRect(); const b = document.createElement('span'); b.className = 'cy-bird'; b.textContent = '🐦'; b.style.left = (r.left - rr.left + r.width / 2) + 'px'; b.style.top = (r.top - rr.top) + 'px'; root.appendChild(b); setTimeout(() => b.remove(), 2200); },
    site() { const s = S(); if (s.lv >= 10) startPlace('luna'); else { toast(`🎡 ${T('כָּאן יִבָּנֶה לוּנָה פַּארְק! נִפְתָּח בְּרָמָה 10.')}`); sayC('יוֹם אֶחָד – לוּנָה פַּארְק!'); } },
    goals() { const s = S(), gs = GOALS[s.lv] || []; sayI(gs.filter((g, k) => !s.gd[k]).map(g => g.x).join('. ')); const el = root.querySelector('.cy-goals'); el.classList.toggle('open'); },
    goal(d) { const g = (GOALS[S().lv] || [])[+d.k]; if (g) sayI(g.x); },
    pill(d) {
      const s = S(), k = d.k;
      if (k === 'br') sayI(`יֵשׁ לְךָ ${s.br} לְבֵנִים. בּוֹנִים אִתָּן בָּתִּים.`);
      if (k === 'co') sayI(`יֵשׁ לְךָ ${safeNum(() => host.coins())} מַטְבְּעוֹת.`);
      if (k === 'tk') sayI(`יֵשׁ לְךָ ${safeNum(() => host.tickets())} כַּרְטִיסִים.`);
      if (!kids) toast(k === 'br' ? T('🧱 לְבֵנִים – מְקַבְּלִים עַל הַזְמָנוֹת, וּבוֹנִים אִתָּן') : k === 'co' ? T('🪙 מַטְבְּעוֹת – מְשֻׁתָּפִים לְכָל הַמִּשְׂחָקִים. קוֹנִים בָּהֶם קִשּׁוּטִים') : T('🎟️ כַּרְטִיסִים – פְּרָסִים אֲמִתִּיִּים מֵהַהוֹרִים, עַד 3 בַּיּוֹם'));
    },
    deco() { },
    'ob-plot'() { obPlot(); },
    'ob-fix'() { obFix(); },
  };
  function onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el || !root.contains(el)) return;
    if (el.closest('.cy-game')) return;
    ui.lastTap = Date.now();
    const act = el.dataset.act;
    if (!['walker', 'tree', 'chat', 'speak-order', 'pill'].includes(act)) sfx('tap');
    if (kids && el.dataset.say && !['chat'].includes(act)) sayI(el.dataset.say);
    const f = ACT[act]; if (f) f(el.dataset, el);
  }

  /* ---------- כניסה ויציאה ---------- */
  function mount(el) {
    init();
    el.innerHTML = '';   // מה שהמארח השאיר (מסך "טוען...") – העיר ממלאת את כל המסך
    root = document.createElement('div');
    root.className = 'cy' + (kids ? ' cy-gan' : '');
    root.dir = 'rtl';
    el.appendChild(root);
    shell();
    root.addEventListener('click', onClick);
    refillOrders(); save();
    render();
    requestAnimationFrame(() => render());
    resizeH = () => { ui.panned = 0; renderMap(); hint(); };
    root.querySelector('.cy-mapwrap').addEventListener('scroll', () => { const h = root.querySelector('.cy-hand.on'); if (h) hint(); }, { passive: true });
    window.addEventListener('resize', resizeH);
    handTimer = setInterval(hint, 900);
    try { host.music && host.music('lobby'); } catch {}
    const s = S();
    if (s.ob === 0) sayC('הָעֵמֶק רֵיק. גַּע כָּאן, וּנְבַנֶּה אֶת הַבַּיִת הָרִאשׁוֹן!');
    else if (s.ob === 1) { s.ob = 0; s.b = s.b.filter(b => b.t !== 'house'); s.nr = 0; render(); }
    else if (s.ob === 6) seedsIntro();
    else if (s.ob >= 99) {
      const rk = s.b.find(ripe);
      if (rk) setTimeout(() => sayC('הַגִּנָּה גָּדְלָה! גַּע בָּהּ כְּדֵי לִקְטֹף.'), 600);
      else if (kids) setTimeout(() => sayC('שָׁלוֹם! בּוֹא נִרְאֶה מָה קוֹרֶה בָּעִיר.'), 400);
    }
    log('city_open', { lv: s.lv });
    if (typeof window !== 'undefined') {
      window.__city = {
        state: () => host.state(),
        play: b => play(b),
        finishGame: score => { if (!ui.game) return false; ui.game.finish(score); return true; },
        closeGame: () => { const b = root.querySelector('.cy-game [data-g=close]'); if (b) { b.click(); return true; } return false; },
        deliver: k => deliver(k),
        build: (t, tile) => { const [i, j] = tile == null ? [null, null] : Array.isArray(tile) ? tile : String(tile).split(',').map(Number); if (i == null && BLD[t] && !BLD[t].site) { const a = anchors(BLD[t].w, BLD[t].d).sort((x, y) => (y[0] + y[1]) - (x[0] + x[1]))[0]; if (!a) return Promise.resolve(false); return build(t, a[0], a[1]); } return build(t, i, j); },
        upgrade: k => upgrade(k),
        harvest: k => harvest(k),
        skipIntro: () => { const s = S(); if (s.ob >= 99) return; if (!s.b.some(b => b.t === 'house')) s.b.push({ t: 'house', i: 1, j: 1, r: s.nr++, c: RES[0].col }); if (!s.b.some(b => b.t === 'bakery')) s.b.push({ t: 'bakery', i: 4, j: 0 }); s.ob = 99; s.ord = []; refillOrders(); save(); closeSheet(); root.querySelectorAll('.cy-modal').forEach(m => m.remove()); ui.modal = 0; render(); },
        give: (o = {}) => { const s = S(); if (o.br) s.br += o.br; if (o.xp) s.xp += o.xp; for (const [p, n] of Object.entries(o.inv || {})) s.inv[p] = (s.inv[p] || 0) + n; save(); return progress(); },
        ui: () => ({ sheet: ui.sheet, place: ui.place && ui.place.t, game: !!ui.game, modal: ui.modal }),
        render: () => render(),
      };
    }
  }
  function unmount() {
    if (ui.game) { try { ui.game.destroy(); } catch {} ui.game = null; }
    clearInterval(handTimer); if (resizeH) window.removeEventListener('resize', resizeH);
    if (root) { root.removeEventListener('click', onClick); root.remove(); }
    root = null;
    try { if (window.__city) delete window.__city; } catch {}
  }
  return { mount, unmount };
}
