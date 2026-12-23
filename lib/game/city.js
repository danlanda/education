/* 🏙️ עִיר מִשֶּׁלִּי – משחק בניית עיר וחווה שהתרגול הוא הדלק שלו.
   הלולאה: הזמנה מתושב → משחקון (60–90 שנ׳) → מוצרים במחסן → מסירה → 🧱 + ⭐ → בונים, שותלים, פותחים אדמה → תושב חדש.
   עולם רחב (45×45 משבצות) שגוררים באצבע, מתקרבים ומתרחקים. בהתחלה פתוחה רק חלקת המרכז; השאר בערפל ונפתח בלבנים.
   מטבעות 🪙 וכרטיסים 🎟️ משותפים לכל המשחקים (דרך host). כל השאר – כאן, ב־host.state().
   חוזה: createCity(host) → { mount(el), unmount() }. כל המחלקות מתחילות ב־cy- ותחומות תחת .cy */

import { runGame, GAME_INFO, SKILL_GAMES, MAX_LVL, rnd, pick, shuffle, cnt, isReadMode } from './citygames.js';
import { N, PL, U, O, CENTER, P, VB, tileAt, isRoad, blocked, plotOf, PLOTS, plotCenter, neighbors, plotNeed, NATURE, WILD, terrainSVG } from './cityworld.js';
void shuffle;
// femKid: host.say/host.tx already adapt to a girl

/* ======================================================================
   תוכן וכלכלה
   ====================================================================== */
const SITE = { i: 5 + O, j: 5 + O, w: 2, d: 2 };            // אתר הבנייה של הלונה פארק – נראה מהיום הראשון
const NEED = [0, 20, 35, 50, 70, 90, 110, 130, 150, 175, 200, 220, 240, 260, 280, 300];
const MAXLV = 15;
const HCOL = [{ wall: '#fff1d6', roof: '#e2553f', n: 'אָדֹם' }, { wall: '#e3f1ff', roof: '#4a7bd6', n: 'כָּחֹל' }, { wall: '#fff3c2', roof: '#a06bff', n: 'סָגֹל' },
  { wall: '#e6ffe9', roof: '#19a85a', n: 'יָרֹק' }, { wall: '#ffe3ef', roof: '#e85a9a', n: 'וָרֹד' }, { wall: '#f3f0ff', roof: '#e8920a', n: 'כָּתֹם' }];

const PROD = {
  bread: { n: 'לֶחֶם', e: '🍞', b: 'bakery', f: 1, one: 'כִּכַּר לֶחֶם', many: 'כִּכָּרוֹת לֶחֶם' },
  plank: { n: 'קְרָשִׁים', e: '🪵', b: 'mill', f: 0, one: 'קֶרֶשׁ', many: 'קְרָשִׁים' },
  book: { n: 'סְפָרִים', e: '📚', b: 'library', f: 0, one: 'סֵפֶר', many: 'סְפָרִים' },
  veg: { n: 'גֶּזֶר', e: '🥕', b: 'garden', f: 0, one: 'גֶּזֶר', many: 'גְּזָרִים', crop: 'carrot' },
  letter: { n: 'מִכְתָּבִים', e: '✉️', b: 'post', f: 0, one: 'מִכְתָּב', many: 'מִכְתָּבִים' },
  wheat: { n: 'חִטָּה', e: '🌾', b: 'field', f: 1, one: 'אֲלֻמַּת חִטָּה', many: 'אֲלֻמּוֹת חִטָּה', crop: 'wheat' },
  tomato: { n: 'עַגְבָנִיּוֹת', e: '🍅', b: 'field', f: 1, one: 'עַגְבָנִיָּה', many: 'עַגְבָנִיּוֹת', crop: 'tomato' },
  corn: { n: 'תִּירָס', e: '🌽', b: 'field', f: 0, one: 'קֶלַח תִּירָס', many: 'קַלְחֵי תִּירָס', crop: 'corn' },
  straw: { n: 'תּוּתִים', e: '🍓', b: 'field', f: 0, one: 'תּוּת', many: 'תּוּתִים', crop: 'straw' },
  sun: { n: 'חַמָּנִיּוֹת', e: '🌻', b: 'field', f: 1, one: 'חַמָּנִיָּה', many: 'חַמָּנִיּוֹת', crop: 'sun' },
  pump: { n: 'דְּלָעוֹת', e: '🎃', b: 'field', f: 1, one: 'דַּלַּעַת', many: 'דְּלָעוֹת', crop: 'pump' },
  egg: { n: 'בֵּיצִים', e: '🥚', b: 'coop', f: 1, one: 'בֵּיצָה', many: 'בֵּיצִים' },
  milk: { n: 'חָלָב', e: '🥛', b: 'barn', f: 0, one: 'בַּקְבּוּק חָלָב', many: 'בַּקְבּוּקֵי חָלָב' },
};
/* גידולים: נשתלים בשדה (2×2) או בערוגה (1×1). זמן אמיתי. שתילה עולה מעט מטבעות – קטיף חינם */
const CROPS = {
  wheat: { n: 'חִטָּה', e: '🌾', p: 'wheat', lv: 1, c: 1, min: 2, y: 4, col: '#f2c94c' },
  carrot: { n: 'גֶּזֶר', e: '🥕', p: 'veg', lv: 1, c: 1, min: 5, y: 4, col: '#ff8a3d' },
  tomato: { n: 'עַגְבָנִיּוֹת', e: '🍅', p: 'tomato', lv: 3, c: 2, min: 10, y: 4, col: '#ff4d4d' },
  corn: { n: 'תִּירָס', e: '🌽', p: 'corn', lv: 4, c: 2, min: 20, y: 4, col: '#ffd84a' },
  straw: { n: 'תּוּתִים', e: '🍓', p: 'straw', lv: 5, c: 3, min: 40, y: 5, col: '#ff3b6b' },
  sun: { n: 'חַמָּנִיּוֹת', e: '🌻', p: 'sun', lv: 7, c: 3, min: 60, y: 4, col: '#ffc928' },
  pump: { n: 'דְּלָעוֹת', e: '🎃', p: 'pump', lv: 9, c: 4, min: 120, y: 3, col: '#ff8c1a' },
};
const ANIM = { coop: { p: 'egg', min: 10, y: 3 }, barn: { p: 'milk', min: 25, y: 2 } };
const BLD = {
  house: { n: 'בַּיִת', e: '🏠', lv: 1, w: 1, d: 1, cost: { br: 10 }, many: 1, in: 'בַּבַּיִת' },
  bakery: { n: 'מַאֲפִיָּה', e: '🥖', lv: 1, w: 2, d: 1, p: 'bread', g: 'bake', cost: { br: 20, plank: 4 }, skill: 'חֶשְׁבּוֹן: כֶּפֶל, חִלּוּק, חִבּוּר וְחִסּוּר', kskill: 'סְפִירָה', verb: 'לֶאֱפוֹת', in: 'בַּמַּאֲפִיָּה' },
  field: { n: 'שָׂדֶה', e: '🌾', lv: 2, w: 2, d: 2, cost: { br: 12 }, free: 1, many: 1, farm: 1, verb: 'לִשְׁתֹּל', in: 'בַּשָּׂדֶה' },
  mill: { n: 'נַגָּרִיָּה', e: '🪚', lv: 2, w: 2, d: 1, p: 'plank', g: 'saw', cost: { br: 15 }, free: 1, skill: 'יְשַׁר הַמִּסְפָּרִים', kskill: 'יוֹתֵר וּפָחוֹת', verb: 'לְנַסֵּר', in: 'בַּנַּגָּרִיָּה' },
  coop: { n: 'לוּל', e: '🐔', lv: 3, w: 2, d: 2, cost: { br: 20, plank: 2 }, farm: 1, p: 'egg', in: 'בַּלּוּל' },
  library: { n: 'סִפְרִיָּה', e: '📚', lv: 3, w: 2, d: 2, p: 'book', g: 'shelf', cost: { br: 20, plank: 4 }, skill: 'קְרִיאָה', kskill: 'אוֹתִיּוֹת', verb: 'לְסַדֵּר סְפָרִים', in: 'בַּסִּפְרִיָּה' },
  garden: { n: 'גִּנָּה', e: '🌻', lv: 4, w: 2, d: 1, p: 'veg', g: 'garden', cost: { br: 20, plank: 4 }, skill: 'כֶּפֶל כְּמַעֲרָךְ', kskill: 'סְפִירָה וּדְפוּסִים', verb: 'לִשְׁתֹּל', in: 'בַּגִּנָּה' },
  post: { n: 'דֹּאַר', e: '📮', lv: 5, w: 1, d: 1, p: 'letter', g: 'post', cost: { br: 25, plank: 6 }, skill: 'אִיּוּת', kskill: 'הַתְאָמַת אוֹתִיּוֹת', verb: 'לְמַיֵּן מִכְתָּבִים', in: 'בַּדֹּאַר' },
  barn: { n: 'רֶפֶת', e: '🐄', lv: 6, w: 2, d: 2, cost: { br: 35, plank: 6 }, farm: 1, p: 'milk', in: 'בָּרֶפֶת' },
  stadium: { n: 'אִצְטַדְיוֹן', e: '🏟️', lv: 6, w: 2, d: 2, soon: 1, cost: { br: 40, plank: 8 } },
  port: { n: 'נָמָל', e: '⚓', lv: 7, w: 2, d: 1, soon: 1, cost: { br: 45, plank: 8 } },
  lab: { n: 'מַעְבָּדָה', e: '🔬', lv: 8, w: 1, d: 1, soon: 1, cost: { br: 50, plank: 10 } },
  luna: { n: 'לוּנָה פַּארְק', e: '🎡', lv: 10, w: 2, d: 2, cost: { br: 80, plank: 12 }, site: 1 },
  bed: { n: 'עֲרוּגָה', e: '🌱', lv: 99, w: 1, d: 1, hidden: 1, in: 'בָּעֲרוּגָה' },
};
const BUILD_ORDER = ['house', 'field', 'bakery', 'mill', 'coop', 'library', 'garden', 'post', 'barn', 'stadium', 'port', 'lab', 'luna'];
const DECO = {
  tree: { n: 'עֵץ', e: '🌳', c: 5 }, bush: { n: 'שִׂיחַ', e: '🌿', c: 4 }, flowers: { n: 'פְּרָחִים', e: '🌷', c: 8 }, fence: { n: 'גָּדֵר', e: '🪵', c: 3 },
  hay: { n: 'חֲבִילַת קַשׁ', e: '🌾', c: 6 }, bench: { n: 'סַפְסָל', e: '🪑', c: 12 }, scare: { n: 'דַּחְלִיל', e: '🧑‍🌾', c: 12 }, lamp: { n: 'פָּנָס', e: '🏮', c: 15 },
  swing: { n: 'נַדְנֵדָה', e: '🎠', c: 18 }, well: { n: 'בְּאֵר', e: '🪣', c: 20 }, fountain: { n: 'מִזְרָקָה', e: '⛲', c: 30 }, statue: { n: 'פֶּסֶל', e: '🌟', c: 40 },
};
const UP_COST = [null, null, { br: 30, plank: 4 }, { br: 60, plank: 8 }];
const UNLOCK_TXT = { 2: 'נַגָּרִיָּה 🪚, שָׂדוֹת 🌾 וַאֲדָמָה חֲדָשָׁה 🗺️', 3: 'סִפְרִיָּה 📚, לוּל 🐔 וְעַגְבָנִיּוֹת 🍅', 4: 'גִּנָּה 🌻 וְתִירָס 🌽', 5: 'דֹּאַר 📮, מַחְסָן גָּדוֹל וַאֲדָמוֹת רְחוֹקוֹת 🗺️', 6: 'אִצְטַדְיוֹן 🏟️ וְרֶפֶת 🐄', 7: 'נָמָל ⚓ וְחַמָּנִיּוֹת 🌻', 8: 'מַעְבָּדָה 🔬', 9: 'עוֹד בָּתִּים, דְּלָעוֹת 🎃 וּמַחְסָן עֲנָק', 10: 'לוּנָה פַּארְק 🎡', 11: 'עוֹד שָׂדוֹת 🌾', 12: 'עוֹד אֲדָמָה 🗺️', 13: 'עוֹד קִשּׁוּטִים 🌷', 14: 'עוֹד שָׂדוֹת 🌾', 15: 'הָעִיר הַגְּדוֹלָה שֶׁלְּךָ! 🏆' };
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
  11: [{ k: 'land', n: 1, x: 'לִפְתֹּחַ חֶלְקַת אֲדָמָה', e: '🗺️' }, { k: 'harv', n: 5, x: 'לִקְטֹף 5 פְּעָמִים', e: '🧺' }, { k: 'del', n: 8, x: 'לָתֵת 8 הַזְמָנוֹת', e: '📋' }],
  12: [{ k: 'has', t: 'field', n: 4, x: 'שֶׁיִּהְיוּ 4 שָׂדוֹת', e: '🌾' }, { k: 'water', n: 3, x: 'לְהַשְׁקוֹת 3 פְּעָמִים', e: '💧' }, { k: 'del', n: 9, x: 'לָתֵת 9 הַזְמָנוֹת', e: '📋' }],
  13: [{ k: 'has', t: 'house', n: 13, x: 'שֶׁיִּהְיוּ 13 בָּתִּים', e: '🏠' }, { k: 'deco', n: 4, x: 'לָשִׂים 4 קִשּׁוּטִים', e: '🌷' }, { k: 'del', n: 9, x: 'לָתֵת 9 הַזְמָנוֹת', e: '📋' }],
  14: [{ k: 'land', n: 2, x: 'לִפְתֹּחַ 2 חֲלָקוֹת אֲדָמָה', e: '🗺️' }, { k: 'perfect', n: 2, x: '2 מִשְׂחָקוֹנִים מֻשְׁלָמִים', e: '⭐' }, { k: 'del', n: 10, x: 'לָתֵת 10 הַזְמָנוֹת', e: '📋' }],
  15: [{ k: 'games', n: 8, x: 'לְשַׂחֵק 8 מִשְׂחָקוֹנִים', e: '🎮' }, { k: 'harv', n: 10, x: 'לִקְטֹף 10 פְּעָמִים', e: '🧺' }, { k: 'del', n: 10, x: 'לָתֵת 10 הַזְמָנוֹת', e: '📋' }],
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
  veg: ['מָרָק יְרָקוֹת חַם לַחֹרֶף! יֵשׁ גֶּזֶר?', 'הָאַרְנָב שֶׁלִּי רָעֵב. אֶפְשָׁר גֶּזֶר?', ['אֲנִי עוֹשֶׂה סָלָט גָּדוֹל לַשְּׁכֵנִים!', 'אֲנִי עוֹשָׂה סָלָט גָּדוֹל לַשְּׁכֵנִים!']],
  letter: ['יֵשׁ לִי חָבֵר בְּעִיר אַחֶרֶת. אֶפְשָׁר מִכְתָּבִים?', 'הַיּוֹם יוֹם הֻלֶּדֶת שֶׁל סַבְתָּא. צָרִיךְ לִשְׁלֹחַ לָהּ מִכְתָּב!', ['מִישֶׁהוּ כָּתַב לִי? אֲנִי מְחַכֶּה לַדַּוָּר!', 'מִישֶׁהוּ כָּתַב לִי? אֲנִי מְחַכָּה לַדַּוָּר!']],
  wheat: ['צָרִיךְ חִטָּה כְּדֵי לִטְחֹן קֶמַח. יֵשׁ לְךָ?', 'הַתַּרְנְגוֹלוֹת שֶׁלִּי רְעֵבוֹת. אֶפְשָׁר חִטָּה?'],
  tomato: [['אֲנִי מֵכִין סָלָט. יֵשׁ עַגְבָנִיּוֹת?', 'אֲנִי מְכִינָה סָלָט. יֵשׁ עַגְבָנִיּוֹת?'], 'פִּיצָה בְּלִי עַגְבָנִיּוֹת? אִי אֶפְשָׁר!'],
  corn: ['מָחָר פִּיקְנִיק בַּפַּארְק! צָרִיךְ תִּירָס.', ['אֲנִי אוֹהֵב תִּירָס חַם עִם קְצָת מֶלַח.', 'אֲנִי אוֹהֶבֶת תִּירָס חַם עִם קְצָת מֶלַח.']],
  straw: ['אֶפְשָׁר תּוּתִים לָעוּגָה?', 'הַנֶּכְדָּה שֶׁלִּי אוֹהֶבֶת תּוּתִים!'],
  sun: ['חַמָּנִיּוֹת יָפוֹת לַחַלּוֹן שֶׁלִּי!', ['אֲנִי אוֹסֵף גַּרְעִינִים. יֵשׁ חַמָּנִיּוֹת?', 'אֲנִי אוֹסֶפֶת גַּרְעִינִים. יֵשׁ חַמָּנִיּוֹת?']],
  pump: [['אֲנִי רוֹצֶה לְהָכִין מְרַק דְּלַעַת.', 'אֲנִי רוֹצָה לְהָכִין מְרַק דְּלַעַת.'], 'צָרִיךְ דַּלַּעַת גְּדוֹלָה לַתַּחֲרוּת בַּכְּפָר!'],
  egg: [['אֲנִי אוֹפֶה עוּגָה. צָרִיךְ בֵּיצִים!', 'אֲנִי אוֹפָה עוּגָה. צְרִיכָה בֵּיצִים!'], 'חֲבִיתָה לַבֹּקֶר? רַק אִם יֵשׁ בֵּיצִים!'],
  milk: ['קָקָאוֹ חַם לִפְנֵי הַשֵּׁנָה? צָרִיךְ חָלָב!', 'הֶחָתוּל שֶׁלִּי רוֹצֶה קְצָת חָלָב.'],
};
/* 📝 פתק הזמנה (כיתה ב׳ ומעלה): התושב כותב, הילד קורא. מספרים במילים, מוצר ולמה הוא צריך אותו */
const NOTE_FOR = {
  bread: ['לָאוֹרְחִים', 'לַטִּיּוּל'], plank: ['לַגָּדֵר', 'לַסַּפְסָל'], book: ['לַנְּכָדִים', 'לִפְנֵי הַשֵּׁנָה'], veg: ['לַמָּרָק', 'לָאַרְנָב', 'לַסָּלָט'],
  letter: ['לַחֲבֵרִים שֶׁלִּי', 'לְסַבְתָּא'], wheat: ['לַקֶּמַח', 'לַתַּרְנְגוֹלוֹת'], tomato: ['לַסָּלָט', 'לַפִּיצָה'], corn: ['לַפִּיקְנִיק'],
  straw: ['לָעוּגָה', 'לַקִּנּוּחַ'], sun: ['לַחַלּוֹן'], pump: ['לַמָּרָק', 'לַתַּחֲרוּת'], egg: ['לָעוּגָה', 'לַחֲבִיתָה'], milk: ['לַקָּקָאוֹ', 'לֶחָתוּל'],
};
const NOTE_HI = ['שָׁלוֹם!', 'בֹּקֶר טוֹב!', 'הַיּוֹם יֵשׁ לִי בַּקָּשָׁה.'];
const NOTE_NEED = [['אֲנִי צָרִיךְ', 'אֲנִי צְרִיכָה'], ['אֲנִי רוֹצֶה', 'אֲנִי רוֹצָה'], 'אֶפְשָׁר לְקַבֵּל'];
const NOTE_END = ['תּוֹדָה רַבָּה!', ['אֲנִי מְחַכֶּה לְךָ.', 'אֲנִי מְחַכָּה לְךָ.'], 'תּוֹדָה מֵרֹאשׁ!'];
/** ו׳ החיבור לפני מילה מנוקדת: וּ לפני בומ״ף ולפני שווא, וַ/וֶ/וָ לפני חטף, אחרת וְ. דגש קל נופל אחרי ו׳ */
export function vav(w) {
  const m = /^([\u05D0-\u05EA])([\u0591-\u05C7]*)(.*)$/su.exec(w.normalize('NFC')); if (!m) return 'וְ' + w;
  let [, L, marks, rest] = m;
  if ('בגדכפת'.includes(L)) marks = marks.replace('\u05BC', '');
  const has = c => marks.includes(c);
  let pre = 'וְ';
  if ('במפ'.includes(L)) pre = 'וּ';
  else if (has('\u05B0')) { if (L === 'י') { pre = 'וִ'; marks = marks.replace('\u05B0', ''); } else pre = 'וּ'; }
  else if (has('\u05B2')) pre = 'וַ'; else if (has('\u05B1')) pre = 'וֶ'; else if (has('\u05B3')) pre = 'וָ';
  return (pre + L + marks + rest).normalize('NFC');
}
const pickBy = (a, h) => a[((h % a.length) + a.length) % a.length];
const THANKS = ['וָאוּ, תּוֹדָה! קַח לְבֵנִים לַבְּנִיָּה.', 'תּוֹדָה רַבָּה! אֵיזֶה כֵּיף לָגוּר כָּאן!', 'יֵשׁ! בְּדִיּוּק מָה שֶׁחִכִּיתִי לוֹ.', 'תּוֹדָה! סִפַּרְתִּי לְכָל הַשְּׁכֵנִים עָלֶיךָ!'];
/* מה תושבים אומרים כשנוגעים בהם – קצת עיר וקצת היסטוריה */
const CHAT = [
  'אֵיזֶה יוֹם יָפֶה בָּעִיר!', 'שָׁמַעְתָּ? יוֹם אֶחָד יִהְיֶה פֹּה לוּנָה פַּארְק!', 'הָרְחוֹב שֶׁלָּנוּ הֲכִי יָפֶה בָּעוֹלָם.', 'רֵיחַ שֶׁל לֶחֶם טָרִי בָּאֲוִיר!',
  'יָדַעְתָּ? אֲנָשִׁים אוֹפִים לֶחֶם כְּבָר אֲלָפֵי שָׁנִים!', 'בְּמִצְרַיִם הָעַתִּיקָה שִׁלְּמוּ לַפּוֹעֲלִים בְּלֶחֶם וּבְבִירָה.',
  'פַּעַם שָׁלְחוּ מִכְתָּבִים עִם יוֹנִים! הֵן יָדְעוּ לַחְזֹר הַבַּיְתָה.', 'הָרוֹמָאִים בָּנוּ כְּבִישִׁים שֶׁעוֹמְדִים עַד הַיּוֹם!',
  'בַּסִּפְרִיָּה שֶׁל אֲלֶכְּסַנְדְּרִיָּה הָיוּ פַּעַם אֲלָפֵי מְגִלּוֹת.', 'הַגַּלְגַּל הָעֲנָק הָרִאשׁוֹן נִבְנָה לִפְנֵי יוֹתֵר מִמֵּאָה שָׁנָה!',
  'הַפִּירָמִידוֹת נִבְנוּ מֵאַבְנֵי עֲנָק, בְּלִי מְכוֹנוֹת בִּכְלָל.', 'גַּע בָּעֵץ – אוּלַי תָּעוּף צִפּוֹר!',
  'מֵעֵבֶר לָעֲרָפֶל יֵשׁ עוֹד אֲדָמָה. מִי יוֹדֵעַ מָה מְחַכֶּה שָׁם?', 'תַּרְנְגֹלֶת מַטִּילָה בְּעֵרֶךְ בֵּיצָה אַחַת בְּיוֹם.',
];
const SLEEP = 'הַפּוֹעֲלִים הָלְכוּ לִישֹׁן 💤 מָחָר מַמְשִׁיכִים לְיַצֵּר. בֵּינְתַיִם אֶפְשָׁר לִבְנוֹת, לִשְׁתֹּל, לִקְטֹף, לְקַשֵּׁט וְלָתֵת הַזְמָנוֹת.';

/* ---------- כלים ---------- */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = x => Math.max(0, Math.min(255, Math.round(a < 0 ? x * (1 + a) : x + (255 - x) * a))); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); };
const NUMW = ['אֶפֶס', 'אַחַת', 'שְׁתַּיִם', 'שָׁלוֹשׁ', 'אַרְבַּע', 'חָמֵשׁ', 'שֵׁשׁ', 'שֶׁבַע', 'שְׁמוֹנֶה', 'תֵּשַׁע', 'עֶשֶׂר', 'אַחַת עֶשְׂרֵה', 'שְׁתֵּים עֶשְׂרֵה', 'שְׁלוֹשׁ עֶשְׂרֵה', 'אַרְבַּע עֶשְׂרֵה', 'חֲמֵשׁ עֶשְׂרֵה'];
const prodPhrase = (p, n) => cnt(n, PROD[p].f, PROD[p].one, PROD[p].many);
const MIN = 60e3;
const fmtLeft = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
const dimsOf = b => { const D = BLD[b.t] || { w: 1, d: 1 }; return b.rot && D.w !== D.d ? { w: D.d, d: D.w } : { w: D.w, d: D.d }; };

/** רמת ההתחלה של כל משחקון: חשבון → host.mathLevel, קריאה ואיות → לפי הכיתה. גן: 2 (קרוב לכיתה א׳) */
export function startLevels(host) {
  const kids = !!host.kids, g = host.grade ?? 3;
  let m = 3; try { m = host.mathLevel ? +host.mathLevel() : 3; } catch { m = 3; }
  m = clamp(Math.round(m || 3), 1, 5);
  const read = g <= 1 ? 1 : g === 2 ? 2 : g === 3 ? 3 : 4;
  if (kids) return { bake: 3, saw: 3, garden: 3, shelf: 2, post: 2 };   // גן, קרוב לכיתה א׳: ספירה עד 20, חיבור וחיסור עד 10
  return { bake: m, garden: m, saw: m, shelf: read, post: read };
}

/** הגירה: עיר שנשמרה בגרסה הקודמת (מפה 8×8) → העולם הרחב. בניינים, משאבים, רמה ומיומנויות נשמרים. */
export function migrateCity(s, now = Date.now()) {
  if (!s || !s.v || s.v >= 2) return s;
  const today = dayKey(new Date(now));
  for (const b of s.b || []) {
    b.i += O; b.j += O;
    if (b.t === 'garden' && b.g) b.g = b.g.n > 0 ? { n: b.g.n, at: b.g.d < today ? now : now + 20 * MIN } : null;
    if (b.t === 'bed') {
      const old = b.g; delete b.g; delete b.done;
      b.crop = old && old.n > 0 ? { k: 'carrot', t0: old.d < today ? now - 5 * MIN : now, dur: 5 * MIN } : null;
    }
  }
  for (const d of s.d || []) { d.i += O; d.j += O; }
  s.land = [CENTER]; s.cut = []; s.v = 2;
  s.c = s.c || {}; for (const k of ['land', 'harv', 'water']) s.c[k] = s.c[k] || 0;
  if (s.gb) for (const k of ['land', 'harv', 'water']) s.gb[k] = s.gb[k] || 0;
  return s;
}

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

/** מה מחכה בעיר – משפט קצר לדלת בדף הבית ("הלחם מוכן!", "השדה מוכן!") */
export function cityTeaser(S) {
  if (!S || !S.v) return { icon: '🏝️', text: 'בּוֹא לִבְנוֹת עִיר!' };
  const t = dayKey(), now = Date.now();
  if ((S.b || []).some(b => b.crop && now >= b.crop.t0 + b.crop.dur)) return { icon: '🌾', text: 'הַשָּׂדֶה מוּכָן לְקָטִיף!' };
  if ((S.b || []).some(b => b.g && b.g.n && (b.g.at != null ? now >= b.g.at : b.g.d < t))) return { icon: '🥕', text: 'הַגִּנָּה גָּדְלָה!' };
  if ((S.ord || []).some(o => o.it.every(([p, n]) => ((S.inv || {})[p] || 0) >= n))) return { icon: '📋', text: 'יֵשׁ הַזְמָנָה מוּכָנָה!' };
  if ((S.ord || []).length) { const o = S.ord[0], P0 = PROD[o.it[0][0]]; return { icon: P0 ? P0.e : '📋', text: `${resOf(o.r).n} ${resOf(o.r).f ? 'מְחַכָּה' : 'מְחַכֶּה'} לְךָ` }; }
  return { icon: '🏙️', text: `רָמָה ${S.lv || 1} בָּעִיר` };
}

/* ======================================================================
   המשחק
   ====================================================================== */
export function createCity(host) {
  const kids = !!host.kids, girl = !!host.girl;
  const T = s => (host.tx ? host.tx(String(s)) : String(s));
  let speaking = Promise.resolve();
  const sayC = s => { try { speaking = Promise.resolve(host.say(s)).catch(() => {}); } catch { speaking = Promise.resolve(); } return speaking; };   // דמויות וחגיגות – תמיד
  const sayI = s => (kids ? sayC(s) : Promise.resolve());                 // הוראות – רק בגן
  // דמויות, חגיגות והודעות: בגן תמיד; בכיתה ב׳ ומעלה רק בהדרכה הראשונה – אחר כך קוראים לבד (🔊 כשרוצים)
  const sayT = s => (kids || S().ob < 99 ? sayC(s) : Promise.resolve());
  const sfx = n => { try { host.sfx && host.sfx(n); } catch {} };
  const log = (t, d) => { try { host.log && host.log(t, d); } catch {} };
  const S = () => host.state();
  const save = () => { try { host.save(); } catch {} };
  const J = () => host.jobsPerDay || 8;
  let clockOff = 0;
  const now = () => Date.now() + clockOff;
  const today = () => dayKey(new Date(now()));

  let root = null, ui = { sheet: null, card: -1, place: null, move: null, game: null, modal: 0, lastTap: Date.now(), tasksOpen: null, nextSaid: '', nextAt: 0, sheetAt: 0, tried: false, peek: new WeakSet() };
  let handTimer = 0, tickTimer = 0, resizeH = null, land = new Set([CENTER]);
  const cam = { x: 0, y: 0, z: 1 };

  /* ---------- מצב ---------- */
  const SKILL_START = startLevels(host);
  const skFloor = g => Math.max(1, (SKILL_START[g] || 1) - 1);
  function init() {
    const s = S();
    if (s.v === 1) migrateCity(s, now());
    if (!s.v) Object.assign(s, { v: 2, lv: 1, xp: 0, br: 0, inv: {}, b: [], d: [], ord: [], sk: {}, ac: {}, c: { del: 0, games: 0, perfect: 0, deco: 0, up: 0, land: 0, harv: 0, water: 0, made: {} }, gb: null, gd: [0, 0, 0], day: '', jobs: 0, tr: 0, ob: 0, nr: 0, lastR: -1, land: [CENTER], cut: [] });
    for (const [k, v] of Object.entries({ inv: {}, b: [], d: [], ord: [], sk: {}, ac: {}, gd: [0, 0, 0], land: [CENTER], cut: [], c: { del: 0, games: 0, perfect: 0, deco: 0, up: 0, made: {} } })) if (!s[k]) s[k] = v;
    if (!s.c.made) s.c.made = {};
    if (!Array.isArray(s.rs)) s.rs = [];   // 📖 מזהי טקסטים שכבר נקראו בספרייה (בלי חזרות עד שנגמר המאגר)
    for (const k of ['land', 'harv', 'water']) s.c[k] = s.c[k] || 0;
    if (!s.land.includes(CENTER)) s.land.unshift(CENTER);
    land = new Set(s.land);
    if (!s.gb) s.gb = snap();
    // מיומנויות: לפחות רמת ההתחלה האמיתית של הילד (גם בשמירה ישנה)
    for (const k of SKILL_GAMES) s.sk[k] = clamp(Math.max(+s.sk[k] || 0, SKILL_START[k] || 1), 1, MAX_LVL);
    fixPositions();
    rollDay();
  }
  /** אחרי הגירה / שינוי כללים: כל מבנה חייב לעמוד במקום חוקי. אם לא – עובר למקום פנוי קרוב */
  function fixPositions() {
    const s = S();
    s.b.forEach((b, k) => {
      if (BLD[b.t] && BLD[b.t].site && b.t === 'luna') return;
      const { w, d } = dimsOf(b);
      if (fits(b.i, b.j, w, d, occupied({ b: k }))) return;
      const a = nearest(w, d, b.i, b.j, occupied({ b: k })); if (a) { b.i = a[0]; b.j = a[1]; }
    });
    s.d.forEach((x, k) => { if (!fits(x.i, x.j, 1, 1, occupied({ d: k }))) { const a = nearest(1, 1, x.i, x.j, occupied({ d: k })); if (a) { x.i = a[0]; x.j = a[1]; } } });
  }
  function snap() { const c = S().c, o = { made: { ...c.made } }; for (const [k, v] of Object.entries(c)) if (typeof v === 'number') o[k] = v; return o; }
  function rollDay() { const s = S(), t = today(); if (s.day !== t) { s.day = t; s.jobs = 0; s.tr = 0; save(); } }
  const jobsLeft = () => Math.max(0, J() - (S().jobs || 0));
  const cap = () => (S().lv >= 9 ? 90 : S().lv >= 5 ? 60 : 40);
  const stock = () => Object.values(S().inv).reduce((a, b) => a + (b || 0), 0);
  const houses = () => S().b.filter(b => b.t === 'house');
  const has = t => S().b.filter(b => b.t === t).length;
  const ripeG = b => b.t === 'garden' && b.g && b.g.n > 0 && now() >= b.g.at;
  const cropDone = b => b.crop && now() >= b.crop.t0 + b.crop.dur;
  const animReady = b => ANIM[b.t] && b.at != null && now() >= b.at;
  const ripe = b => ripeG(b) || cropDone(b) || animReady(b);
  const maxFields = () => { const lv = S().lv; return lv < 4 ? 2 : lv < 7 ? 4 : lv < 11 ? 6 : 8; };
  const cutSet = () => new Set(S().cut || []);
  const natureLive = () => { const c = cutSet(); return NATURE.filter(n => !c.has(n.id)); };

  /* ---------- מקום על המפה ---------- */
  function occupied(skip = {}) {
    const s = S(), o = new Set();
    const mark = (i, j, w = 1, d = 1) => { for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) o.add((i + a) + ',' + (j + b)); };
    natureLive().forEach(n => mark(n.i, n.j));
    s.b.forEach((b, k) => { if (skip.b === k) return; const { w, d } = dimsOf(b); mark(b.i, b.j, w, d); });
    s.d.forEach((d, k) => { if (skip.d === k) return; mark(d.i, d.j); });
    if (!s.b.some(b => b.t === 'luna')) mark(SITE.i, SITE.j, SITE.w, SITE.d);
    if (s.ob >= 2 && s.ob < 3) mark(4 + O, O, 2, 1);
    return o;
  }
  function fits(i, j, w, d, occ = occupied()) {
    for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) { const x = i + a, y = j + b; if (blocked(x, y) || !land.has(plotOf(x, y)) || occ.has(x + ',' + y)) return false; }
    return true;
  }
  function anchors(w, d, occ = occupied()) {
    const out = [];
    for (const k of land) { const [a, b] = k.split(',').map(Number); for (let i = a * PL; i < a * PL + PL; i++) for (let j = b * PL; j < b * PL + PL; j++) if (fits(i, j, w, d, occ)) out.push([i, j]); }
    return out;
  }
  function nearest(w, d, i0, j0, occ) { let best = null, bd = 1e9; for (const [i, j] of anchors(w, d, occ)) { const dd = Math.hypot(i - i0, j - j0); if (dd < bd) { bd = dd; best = [i, j]; } } return best; }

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
    if (g.k === 'made') return (c.made[g.p] || 0) - ((b.made || {})[g.p] || 0);
    return (c[g.k] || 0) - (b[g.k] || 0);
  }
  /** בודק מטרות ורמות. מחזיר Promise שמסתיים אחרי החגיגות */
  async function progress() {
    const s = S(); let any = false;
    for (let guard = 0; guard < 16; guard++) {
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
    sayT(`רָמָה ${NUMW[lv] || lv}! ${un ? 'נִפְתַּח: ' + un.replace(/[^\u0590-\u05FF ,']/g, '').replace(/\s+/g, ' ').trim() : ''}`);
    await modal({ cls: 'cy-lvup', html: `<div class="cy-burst">🎉</div><h2>${T('רָמָה')} ${lv}!</h2>
      ${un ? `<p>${T('נִפְתַּח:')} <b>${T(un)}</b></p>` : ''}
      ${tk ? `<div class="cy-chip big">🎟️ +${tk} ${T('כַּרְטִיס!')}</div>` : ''}
      ${lv === 2 ? `<p class="cy-muted">🎡 ${T('יוֹם אֶחָד – לוּנָה פַּארְק!')}</p>` : ''}`, btn: 'יֵשׁ!' });
    renderTop(); renderTerrain();
  }

  /* ---------- הזמנות ---------- */
  function availProducts() {
    const s = S(), work = [], farm = [];
    for (const [p, D] of Object.entries(PROD)) {
      if (D.b === 'field') { if ((has('field') || has('bed')) && s.lv >= CROPS[D.crop].lv) farm.push(p); continue; }
      if (p === 'veg') { if (has('garden')) work.push(p); else if (has('field') || has('bed')) farm.push(p); continue; }
      if (D.b === 'coop' || D.b === 'barn') { if (has(D.b)) farm.push(p); continue; }
      if (has(D.b)) work.push(p);
    }
    return { work, farm };
  }
  function makeOrder(r) {
    // מוצר החווה אף פעם לא לבד: כל הזמנה מתחילה במוצר של משחקון (תרגול), והחווה רק תוספת
    const s = S(), { work, farm } = availProducts(); if (!work.length) return null;
    const ws = work.map(p => { const g = BLD[PROD[p].b].g; const acc = s.ac[g] ?? .7; return (1 + 3 * (1 - acc)) * (p === 'plank' ? .7 : 1); });
    const roll = (ps, w) => { let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < ps.length; k++) { x -= w[k]; if (x <= 0) return ps[k]; } return ps[0]; };
    const p1 = roll(work, ws), n1 = s.lv <= 2 ? rnd(2, 3) : s.lv <= 4 ? rnd(2, 4) : rnd(3, 5);
    const it = [[p1, n1]];
    const pool = [...work.filter(p => p !== p1), ...farm.filter(p => p !== p1)];
    if (s.lv >= 3 && pool.length && Math.random() < .4) { const p2 = farm.length && Math.random() < .6 ? pick(farm.filter(p => p !== p1).length ? farm.filter(p => p !== p1) : pool) : pick(pool); if (p2 && p2 !== p1) it.push([p2, rnd(1, 3)]); }
    const u = it.reduce((a, [, n]) => a + n, 0);
    const lines = ASK[p1] || ASK.bread;
    return { r, it, br: clamp(4 + 2 * u, 6, 16), st: clamp(2 + u, 3, 8), co: u >= 4 ? 2 : 1, l: rnd(0, lines.length - 1) };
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
  const askLine = o => { const R = resOf(o.r), A = ASK[o.it[0][0]] || ASK.bread, l = A[o.l % A.length]; return Array.isArray(l) ? gv(R, l[0], l[1]) : l; };
  /** 📝 הפתק של ההזמנה – קבוע לכל הזמנה (מחושב מהתושב, מספר השורה והמוצרים), בלי שדה חדש בשמירה */
  function orderNote(o) {
    const R = resOf(o.r); let h = (o.r | 0) * 7 + (o.l | 0) * 13;
    for (const [p, n] of o.it) for (const ch of p + n) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const g = x => (Array.isArray(x) ? gv(R, x[0], x[1]) : x);
    const parts = o.it.map(([p, n], k) => `${prodPhrase(p, n)} ${pickBy(NOTE_FOR[p] || ['לַבַּיִת'], h + k)}`);
    const list = parts.length === 1 ? parts[0] : parts.slice(0, -1).join(', ') + ' ' + vav(parts[parts.length - 1]);
    const need = pickBy(NOTE_NEED, h >> 3), q = need === 'אֶפְשָׁר לְקַבֵּל';
    return `${pickBy(NOTE_HI, h >> 1)} ${g(need)} ${list}${q ? '?' : '.'} ${g(pickBy(NOTE_END, h >> 5))}`;
  }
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
    ui.tried = true;
    sayT(s.ob === 4 ? `תּוֹדָה רַבָּה! ${girl ? 'קְחִי' : 'קַח'} לְבֵנִים – עַכְשָׁו אֶפְשָׁר לִבְנוֹת!` : pick(THANKS));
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
    const t = document.createElement('div'); t.className = 'cy-trainrun'; t.innerHTML = trainSVG(); root.querySelector('.cy-stage').appendChild(t);
    setTimeout(() => t.remove(), 6000);
    sfx('whoosh');
    let n = 0; try { n = await host.ticket('רכבת העיר'); } catch {}
    if (n > 0) { sfx('chest'); sayT('רַכֶּבֶת הַיּוֹם יָצְאָה! קִבַּלְתָּ כַּרְטִיס!'); toast(`🚂 ${T('רַכֶּבֶת הַיּוֹם יָצְאָה!')} <b>🎟️ +${n}</b>`); }
    else toast(`🚂 ${T('רַכֶּבֶת הַיּוֹם יָצְאָה! הַכַּרְטִיסִים שֶׁל הַיּוֹם כְּבָר נִגְמְרוּ – מָחָר עוֹד.')}`);
    renderTop();
  }

  /* ---------- בנייה ---------- */
  function canBuild(t) {
    const s = S(), D = BLD[t] || DECO[t];
    if (BLD[t]) {
      if (s.lv < D.lv) return 'lock';
      if (!D.many && has(t)) return 'built';
      if (t === 'field' && has('field') >= maxFields()) return 'max';
      if (!afford(costOf(t))) return 'money';
      if (D.site) return 'ok';
      if (!anchors(D.w, D.d).length && !anchors(D.d, D.w).length) return 'room';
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
      const D = BLD[t], why = canBuild(t), rot = opts.rot ? 1 : 0;
      const w = rot ? D.d : D.w, d = rot ? D.w : D.d;
      if (why !== 'ok' && !opts.force) { buildWhy(t, why); return false; }
      if (D.site) { i = SITE.i; j = SITE.j; }
      else if (i == null || !fits(i, j, w, d)) { if (i != null) { sfx('bad'); toast(T('אֵין פֹּה מָקוֹם 🙈')); } return false; }
      if (!opts.force) pay(costOf(t));
      const b = { t, i, j };
      if (rot && D.w !== D.d) b.rot = 1;
      if (t === 'house') { b.r = s.nr++; b.c = resOf(b.r).col; addXp(5); }
      else addXp(D.soon ? 5 : D.site ? 20 : 3);
      if (ANIM[t]) b.at = now() + MIN;
      if (t === 'field') b.crop = null;
      s.b.push(b); ui.place = null; ui.fresh = s.b.length - 1;
      sfx('magic'); log('city_build', { t, i, j });
      save(); closeSheet(); render();
      const g = root.querySelector(`[data-b="${s.b.length - 1}"]`);
      fly('⭐', g, 'xp', t === 'house' ? 3 : 2);
      if (t === 'house' && s.ob >= 5) {
        const R = resOf(b.r);
        await modal({ face: R, html: `<h2>${T(R.n)} ${T(gv(R, 'עָבַר', 'עָבְרָה'))} ${T('לָגוּר בָּעִיר!')}</h2><p>${T(`שָׁלוֹם! אֲנִי ${R.n}. תּוֹדָה עַל הַבַּיִת הֶחָדָשׁ!`)}</p>`, btn: 'בָּרוּךְ הַבָּא!', say: `שָׁלוֹם! אֲנִי ${R.n}. תּוֹדָה עַל הַבַּיִת הֶחָדָשׁ!` });
      }
      if (t === 'field') { sayT('שָׂדֶה חָדָשׁ! גַּע בּוֹ כְּדֵי לִשְׁתֹּל.'); }
      if (ANIM[t]) sayT(t === 'coop' ? 'הַתַּרְנְגוֹלוֹת הִגִּיעוּ! עוֹד מְעַט יִהְיוּ בֵּיצִים.' : 'הַפָּרוֹת הִגִּיעוּ! עוֹד מְעַט יִהְיֶה חָלָב.');
      if (t === 'luna') { sfx('cheer'); sayT('הַלּוּנָה פַּארְק נִפְתַּח! כָּל הָעִיר חוֹגֶגֶת!'); }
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
      const dd = { t, i, j }; if (opts.rot) dd.rot = 1;
      s.d.push(dd); s.c.deco++; addXp(1); ui.place = null;
      sfx('pop'); save(); closeSheet(); render(); renderTop();
      await progress(); hint();
      return true;
    }
    return false;
  }
  function buildWhy(t, why) {
    const D = BLD[t] || DECO[t]; sfx('bad');
    const m = { lock: `נִפְתָּח בְּרָמָה ${D.lv} 🔒`, built: 'כְּבָר יֵשׁ לְךָ אֶחָד כָּזֶה ✓', max: 'יֵשׁ כְּבָר מַסְפִּיק שָׂדוֹת לָרָמָה הַזֹּאת. בָּרָמָה הַבָּאָה – עוֹד!', money: `חָסֵר עוֹד ${missingTxt(costOf(t))}`, coins: `צָרִיךְ 🪙 ${D.c}`, room: 'אֵין מָקוֹם פָּנוּי. אֶפְשָׁר לִפְתֹּחַ אֲדָמָה חֲדָשָׁה 🗺️' }[why] || '';
    toast(T(m)); sayI(m.replace(/[^\u0590-\u05FF0-9 ]/g, ''));
  }
  function startPlace(t) {
    const why = canBuild(t);
    if (why !== 'ok') { buildWhy(t, why); return; }
    if (BLD[t] && BLD[t].site) { build(t); return; }
    ui.move = null; ui.place = { t, rot: 0, at: null }; closeSheet(); render();
    sayI('גַּע בַּמָּקוֹם שֶׁבּוֹ תִּרְצֶה לִבְנוֹת.');
  }
  /** משבצת שנבחרה במצב בנייה/הזזה */
  function pickTile(i, j, direct = false) {
    const m = ui.place || ui.move; if (!m) return;
    const { w, d } = ghostDims();
    const occ = ui.move ? occupied(ui.move.kind === 'b' ? { b: ui.move.k } : { d: ui.move.k }) : occupied();
    // נגיעה במשבצת = מרכז הגוף (נוח יותר באצבע)
    let a = [i, j];
    if (!fits(i, j, w, d, occ)) { const alt = [[i - w + 1, j], [i, j - d + 1], [i - w + 1, j - d + 1]].find(([x, y]) => fits(x, y, w, d, occ)); if (alt) a = alt; else { sfx('bad'); toast(T('אֵין פֹּה מָקוֹם 🙈')); return; } }
    m.at = a; sfx('pop');
    if (ui.place && (kids || direct)) { confirmPlace(); return; }
    render();
  }
  function ghostDims() {
    const m = ui.place || ui.move; if (!m) return { w: 1, d: 1 };
    const t = ui.place ? ui.place.t : ui.move.kind === 'b' ? S().b[ui.move.k].t : 'deco';
    const D = BLD[t] || { w: 1, d: 1 };
    return m.rot && D.w !== D.d ? { w: D.d, d: D.w } : { w: D.w, d: D.d };
  }
  function confirmPlace() {
    if (ui.place) { const p = ui.place; if (!p.at) return; build(p.t, p.at[0], p.at[1], { rot: p.rot }); return; }
    if (ui.move) {
      const m = ui.move, s = S(), o = m.kind === 'b' ? s.b[m.k] : s.d[m.k]; if (!o) { ui.move = null; render(); return; }
      const at = m.at || [o.i, o.j];
      const { w, d } = ghostDims();
      if (!fits(at[0], at[1], w, d, occupied(m.kind === 'b' ? { b: m.k } : { d: m.k }))) { sfx('bad'); toast(T('אֵין פֹּה מָקוֹם 🙈')); return; }
      o.i = at[0]; o.j = at[1]; if (m.rot) o.rot = 1; else delete o.rot;
      ui.move = null; sfx('magic'); save(); render(); toast(T('✓ הָעֲבַרְנוּ!')); hint();
    }
  }
  function rotateGhost() {
    const m = ui.place || ui.move; if (!m) return;
    m.rot = m.rot ? 0 : 1; sfx('whoosh');
    const { w, d } = ghostDims();
    if (m.at) { const occ = ui.move ? occupied(ui.move.kind === 'b' ? { b: ui.move.k } : { d: ui.move.k }) : occupied(); if (!fits(m.at[0], m.at[1], w, d, occ)) m.at = null; }
    render();
  }
  function startMove(kind, k) {
    const s = S(), o = kind === 'b' ? s.b[k] : s.d[k]; if (!o) return;
    ui.place = null; ui.move = { kind, k, rot: o.rot ? 1 : 0, at: [o.i, o.j] }; closeSheet(); render();
    sayI('גַּע בַּמָּקוֹם הֶחָדָשׁ.');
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
  /* ---------- חווה: קטיף, שתילה, השקיה, בעלי חיים ---------- */
  function harvest(idx) {
    const s = S(), b = s.b[idx]; if (!b || !ripe(b)) return false;
    let p, n;
    if (ripeG(b)) { p = 'veg'; n = b.g.n; }
    else if (cropDone(b)) { const C = CROPS[b.crop.k]; p = C.p; n = C.y * (b.t === 'field' ? 2 : 1); }
    else { const A = ANIM[b.t]; p = A.p; n = A.y * (b.u || 1); }
    const room = cap() - stock(), take = Math.min(room, n);
    if (take <= 0) { toast(T('הַמַּחְסָן מָלֵא! קֹדֶם תֵּן הַזְמָנוֹת.')); sfx('bad'); return false; }
    s.inv[p] = (s.inv[p] || 0) + take;
    if (ripeG(b)) { b.g.n -= take; if (b.g.n <= 0) b.g = null; }
    else if (b.crop) { b.crop = null; s.c.made[p] = (s.c.made[p] || 0) + take; s.c.harv++; }
    else { b.at = now() + ANIM[b.t].min * MIN; s.c.made[p] = (s.c.made[p] || 0) + take; s.c.harv++; }
    sfx('chest'); sayT(`אֵיזֶה יְבוּל! ${prodPhrase(p, take)}.`);
    if (take < n) toast(T('הַמַּחְסָן מָלֵא! חֵלֶק נִשְׁאַר בַּשָּׂדֶה.'));
    if (s.ob === 7) s.ob = 99;
    save(); render();
    fly(PROD[p].e, root.querySelector(`[data-b="${idx}"]`), 'store', Math.min(5, take));
    refillOrders(); save(); renderTop(); progress(); hint();
    return true;
  }
  function plant(idx, k) {
    const s = S(), b = s.b[idx], C = CROPS[k]; if (!b || !C || (b.t !== 'field' && b.t !== 'bed') || b.crop) return false;
    if (s.lv < C.lv) { toast(T(`נִפְתָּח בְּרָמָה ${C.lv} 🔒`)); sfx('bad'); return false; }
    if (!host.addCoins(-C.c)) { toast(T(`צָרִיךְ 🪙 ${C.c}`)); sayI(`צָרִיךְ ${cnt(C.c, 0, 'מַטְבֵּעַ', 'מַטְבְּעוֹת')}.`); sfx('bad'); return false; }
    b.crop = { k, t0: now(), dur: C.min * MIN };
    sfx('magic'); save(); closeSheet(); render(); renderTop();
    sayT(`שָׁתַלְתָּ ${C.n}! עוֹד מְעַט זֶה יִגְדַּל.`);
    toast(`🌱 ${T('שָׁתַלְתָּ')} ${C.e} ${T(C.n)} · ⏳ ${fmtLeft(b.crop.dur)}`);
    log('city_plant', { k });
    hint();
    return true;
  }
  /** השקיה = שלושה תרגילים קצרים. 2+ נכונים: חצי מהזמן שנשאר נעלם */
  function water(idx) {
    const s = S(), b = s.b[idx]; if (!b || !b.crop || cropDone(b) || b.crop.w || ui.game) return false;
    closeSheet(); hideHand();
    ui.game = runGame({
      root: root.querySelector('.cy-layer'), key: 'water', kids, lvl: s.sk.bake || 1, n: 3, T, say: sayC, sayI, sfx,
      reward: res => {
        const left = b.crop.t0 + b.crop.dur - now(), cut = left * (res.correct >= 2 ? .5 : .25);
        b.crop.t0 -= cut; b.crop.w = 1; s.c.water++; save();
        try { host.addCoins(res.perfect ? 1 : 0); } catch {}
        return { title: res.correct >= 2 ? 'הַשָּׂדֶה שָׁתָה וְגָדֵל!' : 'קְצָת מַיִם – גַּם זֶה עוֹזֵר!', chips: [`💧 −${fmtLeft(cut)}`, ...(res.perfect ? ['🪙 +1'] : [])], line: '', btn: 'לָעִיר', say: kids && res.correct >= 2 ? 'הַשָּׂדֶה שָׁתָה וְגָדֵל!' : '' };
      },
      onClose: () => { ui.game = null; render(); progress(); hint(); },
      onQuit: () => { ui.game = null; render(); hint(); },
    });
    return true;
  }
  function chop(id) {
    const s = S(), n = NATURE.find(x => x.id === id); if (!n || !land.has(plotOf(n.i, n.j))) return false;
    s.cut = s.cut || []; if (s.cut.includes(id)) return false;
    s.cut.push(id);
    const plank = n.t === 'tree' || n.t === 'pine';
    if (plank) s.inv.plank = (s.inv.plank || 0) + 1;
    sfx('pop'); save(); closeSheet(); render();
    toast(plank ? `🪓 ${T('קִבַּלְתָּ קֶרֶשׁ!')} <b>🪵 +1</b>` : `✓ ${T('הַמָּקוֹם פָּנוּי!')}`);
    sayT(plank ? 'קִבַּלְתָּ קֶרֶשׁ!' : 'הַמָּקוֹם פָּנוּי!');
    renderTop(); return true;
  }
  /* ---------- אדמה חדשה ---------- */
  const landBought = () => Math.max(0, land.size - 1);
  function plotState(k) {
    const s = S(), p = PLOTS.find(x => x.k === k); if (!p || p.wild || land.has(k)) return null;
    const adj = neighbors(k).some(x => land.has(x)), need = plotNeed(k, landBought());
    return { adj, need, lvOk: s.lv >= need.lv, money: s.br >= need.br };
  }
  async function unlock(k) {
    const s = S(), st = plotState(k); if (!st || !st.adj) return false;
    if (!st.lvOk) { toast(T(`נִפְתָּח בְּרָמָה ${st.need.lv} 🔒`)); sayI(`נִפְתָּח בְּרָמָה ${st.need.lv}.`); sfx('bad'); return false; }
    if (!st.money) { toast(T(`חָסֵר עוֹד 🧱 ${st.need.br - s.br}`)); sfx('bad'); return false; }
    s.br -= st.need.br; s.land.push(k); land = new Set(s.land); s.c.land++; addXp(5);
    log('city_land', { k });
    sfx('magic'); save(); closeSheet(); renderTerrain(); render();
    const [ci, cj] = plotCenter(k); flyCam(P(ci, cj), cam.z);
    toast(`🗺️ ${T('אֲדָמָה חֲדָשָׁה נִפְתְּחָה!')}`); sayT('אֲדָמָה חֲדָשָׁה! עַכְשָׁו הָעִיר גְּדוֹלָה יוֹתֵר.');
    await progress(); hint();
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
      root: root.querySelector('.cy-layer'), key: D.g, kids, lvl: s.sk[D.g] || 1, easy: tut, T, say: sayC, sayI, sfx, grade: host.grade, seen: s.rs,
      // ספרייה בכיתה ב׳ ומעלה = הבנת הנקרא: 4 טקסטים בסיבוב, בלי שעון
      n: tut ? 3 : isReadMode({ kids, key: D.g, grade: host.grade, lvl: s.sk[D.g] || 1 }) ? 4 : 6,
      reward: res => reward(idx, res, tut),
      onClose: res => afterGame(idx, res),
      onQuit: () => { if (!tut) s.jobs = Math.max(0, s.jobs - 1); save(); ui.game = null; render(); hint(); },
    });
    log('city_game_start', { g: D.g, lvl: s.sk[D.g] });
    return true;
  }
  function reward(idx, res, tut) {
    const s = S(), b = s.b[idx], D = BLD[b.t], p = D.p, P0 = PROD[p];
    const mult = [1, 1, 1.5, 2][b.u || 1];
    // סיבוב של 4 (קריאה) שווה כמו סיבוב של 6: מנרמלים לבסיס 6
    const c6 = res.total && res.total !== 6 && !tut ? Math.round(res.correct * 6 / res.total) : res.correct;
    let prod = Math.round(clamp(c6, 2, 6) * mult) + (res.perfect ? 1 : 0) + Math.min(2, res.golden || 0);
    if (tut) prod = Math.max(3, prod);
    const coins = tut ? 2 : Math.min(4, 2 + Math.floor(c6 / 3)) + (res.perfect ? 1 : 0);
    let line = '', over = 0;
    if (p === 'veg') { b.g = { n: (b.g ? b.g.n : 0) + prod, at: now() + 20 * MIN }; line = 'הַיְּרָקוֹת יִגְדְּלוּ בְּעוֹד עֶשְׂרִים דַּקּוֹת 🌱 שׁוּם דָּבָר לֹא נוֹבֵל.'; }
    else { const add = Math.min(prod, cap() - stock()); s.inv[p] = (s.inv[p] || 0) + add; over = prod - add; }
    try { host.addCoins(coins); } catch {}
    s.c.games++; if (res.perfect) s.c.perfect++; s.c.made[p] = (s.c.made[p] || 0) + prod;
    const g = D.g, before = s.sk[g] || 1;
    s.ac[g] = Math.round(((s.ac[g] ?? .7) * .6 + res.correct / res.total * .4) * 100) / 100;
    // עולים כשמצליחים, יורדים כשקשה – אבל אף פעם לא מתחת לרמת ההתחלה פחות אחת
    if (!tut) { if (res.correct >= res.total - 1) s.sk[g] = Math.min(MAX_LVL, before + 1); else if (res.correct * 3 <= res.total) s.sk[g] = Math.max(skFloor(g), before - 1); }
    log('city_game', { g, lvl: before, correct: res.correct, total: res.total, secs: res.secs, combo: res.combo });
    save();
    const wanted = p !== 'veg' && s.ord.some(o => o.it.some(([q]) => q === p));
    if (!line && wanted) line = 'מִישֶׁהוּ בָּעִיר מְחַכֶּה לָזֶה! 📋';
    if (over > 0) line = `הַמַּחְסָן מָלֵא – ${over} ${P0.n} לֹא נִכְנְסוּ.`;
    if (tut) line = `${prod} ${P0.many} לְמָאיָה – ${girl ? 'בּוֹאִי' : 'בּוֹא'} נִתֵּן לָהּ!`;
    const title = res.perfect ? `מֻשְׁלָם! ${res.correct} מִתּוֹךְ ${res.total}` : res.correct >= res.total / 2 ? `${res.correct} מִתּוֹךְ ${res.total} – כָּל הַכָּבוֹד!` : `${res.correct} מִתּוֹךְ ${res.total} – עוֹד קְצָת אִמּוּן!`;
    const chips = [`${P0.e} +${prod}`, `🪙 +${coins}`];
    if (res.combo >= 3) chips.push(`🔥 ${T('קוֹמְבּוֹ')} ×${res.combo}`);
    if (s.sk[g] > before) chips.push(`⬆️ ${T('אֶתְגָּר קָשֶׁה יוֹתֵר')}`);
    const sayTxt = kids ? `${res.perfect ? 'מֻשְׁלָם! ' : 'כָּל הַכָּבוֹד! '}קִבַּלְתָּ ${prodPhrase(p, prod)}.` : res.perfect ? 'מֻשְׁלָם!' : '';
    ui.lastProd = { p, prod, wanted: wanted || tut };
    return { title, chips, line, btn: tut || wanted ? 'לַהַזְמָנוֹת' : 'לָעִיר', say: sayTxt };
  }
  async function afterGame(idx) {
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
     ציור העולם (איזומטרי, SVG): שכבת שטח קבועה + שכבת אובייקטים
     ====================================================================== */
  const pt = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const poly = (a, f, x = '') => `<polygon points="${pt(a)}" fill="${f}" ${x}/>`;
  const dia = (i, j, w = 1, d = 1) => [P(i, j), P(i + w, j), P(i + w, j + d), P(i, j + d)];
  const hour = () => new Date(now()).getHours();
  const night = () => { const h = hour(); return h >= 19 || h < 6; };
  function box(i, j, w, d, h, wall, roof, r, o = {}) {
    let s = '';
    const fA = (u, v) => P(i + u * w, j + d, v * h), fB = (u, v) => P(i + w, j + u * d, v * h);
    // צל רך לכיוון דרום־מזרח (השמש בצפון־מערב)
    s += poly([P(i + w, j), P(i + w + .7, j + .35), P(i + w + .7, j + d + .45), P(i + .4, j + d + .45), P(i, j + d)], '#1c3a12', 'opacity=".13"');
    s += poly([P(i + w, j), P(i + w + .4, j + .2), P(i + w + .4, j + d + .25), P(i + .2, j + d + .25), P(i, j + d)], '#1c3a12', 'opacity=".12"');
    s += poly([P(i, j + d), P(i + w, j + d), P(i + w, j + d, h), P(i, j + d, h)], wall);
    s += poly([P(i + w, j), P(i + w, j + d), P(i + w, j + d, h), P(i + w, j, h)], shade(wall, -.18));
    s += `<polyline points="${pt([P(i, j + d, 1.5), P(i + w, j + d, 1.5), P(i + w, j, 1.5)])}" stroke="${shade(wall, -.35)}" stroke-width="3" fill="none" opacity=".5"/>`;
    const nw = Math.max(1, w * 2 - 1), win = night() ? '#ffe27a' : '#8fd0ff';
    const door = o.door !== false;
    for (let k = 0; k < nw; k++) {
      const u0 = (k + .3) / nw * .9 + .05, u1 = u0 + .32 / nw;
      if (door && nw >= 3 && k === Math.floor(nw / 2)) continue;
      s += poly([fA(u0, .45), fA(u1, .45), fA(u1, .8), fA(u0, .8)], win, `stroke="#fff" stroke-width="1.6"`);
      s += `<polyline points="${pt([fA((u0 + u1) / 2, .45), fA((u0 + u1) / 2, .8)])}" stroke="#fff" stroke-width="1"/>`;
    }
    if (door) { const du = nw >= 3 ? .5 : .78, dw = .11; s += poly([fA(du - dw, 0), fA(du + dw, 0), fA(du + dw, .5), fA(du - dw, .5)], shade(roof, -.35), 'stroke="#fff" stroke-opacity=".5" stroke-width="1"'); }
    s += poly([fB(.35, .45), fB(.65, .45), fB(.65, .8), fB(.35, .8)], night() ? '#ffd65a' : shade('#8fd0ff', -.2), 'stroke="#fff" stroke-opacity=".6" stroke-width="1"');
    if (o.flat) { s += poly([P(i, j, h), P(i + w, j, h), P(i + w, j + d, h), P(i, j + d, h)], roof); return s; }
    // גג גמלון
    s += poly([P(i, j, h), P(i + w, j, h), P(i + w, j + d / 2, h + r), P(i, j + d / 2, h + r)], shade(roof, -.3));
    s += poly([P(i + w, j, h), P(i + w, j + d, h), P(i + w, j + d / 2, h + r)], shade(wall, -.1));
    s += poly([P(i - .05, j + d + .06, h - 1), P(i + w + .05, j + d + .06, h - 1), P(i + w + .05, j + d / 2, h + r), P(i - .05, j + d / 2, h + r)], roof);
    for (let k = 1; k < 3; k++) { const t = k / 3; s += `<polyline points="${pt([P(i, j + d - t * d / 2, h + r * t), P(i + w, j + d - t * d / 2, h + r * t)])}" stroke="${shade(roof, -.18)}" stroke-width="1.4"/>`; }
    s += `<polyline points="${pt([P(i - .05, j + d / 2, h + r), P(i + w + .05, j + d / 2, h + r)])}" stroke="${shade(roof, .35)}" stroke-width="2.4"/>`;
    return s;
  }
  const bubble = (i, j, w, d, z, txt, cls = '') => { const c = P(i + w / 2, j + d / 2, z); return `<g class="cy-mbub ${cls}"><rect x="${c[0] - 20}" y="${c[1] - 26}" width="40" height="30" rx="13" fill="#fff" stroke="#2b1838" stroke-opacity=".15" stroke-width="1.5"/><path d="M${c[0] - 6} ${c[1] + 3} l6 8 l6 -8z" fill="#fff"/><text x="${c[0]}" y="${c[1] - 4}" text-anchor="middle" font-size="18">${txt}</text></g>`; };
  const smoke = (x, y) => `<g class="cy-smoke"><circle cx="${x}" cy="${y}" r="5" fill="#fff"/><circle cx="${x + 3}" cy="${y}" r="6" fill="#fff"/><circle cx="${x - 2}" cy="${y}" r="4.5" fill="#fff"/></g>`;
  function cropArt(k, stage, x, y, sc = 1) {
    const C = CROPS[k] || CROPS.wheat;
    if (stage === 0) return `<circle cx="${x - 3}" cy="${y}" r="1.6" fill="#5a3a22"/><circle cx="${x + 3}" cy="${y + 1}" r="1.6" fill="#5a3a22"/>`;
    if (stage === 1) return `<path d="M${x} ${y} q-4 -6 -7 -6 q4 0 7 6 q3 -7 7 -7 q-4 1 -7 7" fill="#7be06a"/>`;
    const h = (stage === 2 ? 11 : 15) * sc;
    if (k === 'wheat') return `<path d="M${x - 4} ${y} q-1 ${-h / 2} 0 ${-h} M${x} ${y} v${-h - 2} M${x + 4} ${y} q1 ${-h / 2} 0 ${-h}" stroke="${stage === 3 ? '#d9a521' : '#8fd15f'}" stroke-width="2" fill="none"/>${stage === 3 ? `<ellipse cx="${x - 4}" cy="${y - h - 2}" rx="2.2" ry="4.5" fill="${C.col}"/><ellipse cx="${x}" cy="${y - h - 4}" rx="2.2" ry="4.5" fill="${C.col}"/><ellipse cx="${x + 4}" cy="${y - h - 2}" rx="2.2" ry="4.5" fill="${C.col}"/>` : ''}`;
    if (k === 'corn') return `<path d="M${x} ${y} v${-h * 1.5}" stroke="#4fa83d" stroke-width="2.6"/><path d="M${x} ${y - h * .5} q-8 -3 -10 -10 M${x} ${y - h} q8 -3 9 -10" stroke="#5fc14a" stroke-width="2.4" fill="none"/>${stage === 3 ? `<ellipse cx="${x + 3}" cy="${y - h * .9}" rx="3" ry="6" fill="${C.col}" stroke="#e0b400"/>` : ''}`;
    if (k === 'sun') return `<path d="M${x} ${y} v${-h * 1.4}" stroke="#4fa83d" stroke-width="2.4"/><path d="M${x} ${y - h * .6} q-6 -2 -8 -7" stroke="#5fc14a" stroke-width="2.4" fill="none"/>${stage === 3 ? `<circle cx="${x}" cy="${y - h * 1.5}" r="6.5" fill="${C.col}"/><circle cx="${x}" cy="${y - h * 1.5}" r="3" fill="#7a4f2e"/>` : `<circle cx="${x}" cy="${y - h * 1.4}" r="3" fill="#8fd15f"/>`}`;
    const leaf = `<path d="M${x} ${y} q-6 -8 -9 -9 q5 0 9 9 q4 -10 9 -10 q-5 1 -9 10 M${x} ${y} v${-h * .7}" fill="#4fbf5a" stroke="#3a9a46" stroke-width="1.2"/>`;
    if (stage === 2) return leaf;
    if (k === 'carrot') return `${leaf}<path d="M${x - 3} ${y - 1} l3 7 l3 -7z" fill="${C.col}"/>`;
    if (k === 'pump') return `${leaf}<ellipse cx="${x + 1}" cy="${y - 3}" rx="7" ry="5.5" fill="${C.col}"/><path d="M${x + 1} ${y - 8} v-3" stroke="#3a7a30" stroke-width="2"/><path d="M${x - 2} ${y - 7} q-1 4 0 8 M${x + 4} ${y - 7} q1 4 0 8" stroke="#d96a10" stroke-width="1" fill="none"/>`;
    return `${leaf}<circle cx="${x - 4}" cy="${y - h * .55}" r="3.2" fill="${C.col}"/><circle cx="${x + 4}" cy="${y - h * .7}" r="3.2" fill="${C.col}"/><circle cx="${x + 1}" cy="${y - h * .35}" r="2.8" fill="${C.col}"/>`;
  }
  const stageOf = b => { if (!b.crop) return -1; const f = (now() - b.crop.t0) / b.crop.dur; return f >= 1 ? 3 : f >= .5 ? 2 : f >= .12 ? 1 : 0; };
  function fenceRun(a, b, h = 9) { let s = `<polyline points="${pt([[a[0], a[1] - h * .7], [b[0], b[1] - h * .7]])}" stroke="#8a5a33" stroke-width="2.2"/><polyline points="${pt([[a[0], a[1] - h * .3], [b[0], b[1] - h * .3]])}" stroke="#8a5a33" stroke-width="2.2"/>`; const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 18)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; s += `<rect x="${(x - 1.6).toFixed(1)}" y="${(y - h).toFixed(1)}" width="3.2" height="${h}" rx="1" fill="#a06a3c"/>`; } return s; }
  function hen(x, y, k) { return `<g class="cy-hen" style="animation-delay:${k * .6}s"><ellipse cx="${x}" cy="${y}" rx="5" ry="2" fill="#0002"/><ellipse cx="${x}" cy="${y - 5}" rx="6" ry="4.6" fill="#fffaf0"/><circle cx="${x + 5}" cy="${y - 9}" r="3.2" fill="#fffaf0"/><path d="M${x + 4} ${y - 13} l1.5 2 l1.5 -2" fill="#ff4d4d"/><path d="M${x + 8} ${y - 9} l3 1 l-3 1z" fill="#ffb02e"/><circle cx="${x + 5.6}" cy="${y - 9.6}" r=".9" fill="#2b1838"/></g>`; }
  function cow(x, y, k, flip) { const f = flip ? -1 : 1; return `<g class="cy-cow" style="animation-delay:${k * .9}s" transform="translate(${x} ${y}) scale(${f} 1)"><ellipse cx="0" cy="0" rx="11" ry="3" fill="#0002"/><rect x="-10" y="-14" width="18" height="10" rx="4" fill="#fff"/><path d="M-6 -14 q3 4 0 8 h-3 v-8z M2 -12 q3 3 1 6 h-3 q-1 -3 2 -6z" fill="#2b1838"/><rect x="-9" y="-5" width="2.4" height="5" fill="#fff"/><rect x="4" y="-5" width="2.4" height="5" fill="#fff"/><rect x="7" y="-17" width="8" height="8" rx="3" fill="#fff"/><ellipse cx="13" cy="-11" rx="3.4" ry="2.4" fill="#ffb3c1"/><path d="M8 -17 l-2 -3 M14 -17 l2 -3" stroke="#c8a070" stroke-width="1.6"/><circle cx="10.5" cy="-14" r=".9" fill="#2b1838"/></g>`; }

  function drawBuilding(b, idx, ghost = false) {
    const s0 = S(), D = BLD[b.t] || { w: 1, d: 1 }, { i, j } = b, { w, d } = dimsOf(b);
    let s = '', top = 30, bub = '';
    const sleep = D.g && jobsLeft() <= 0 && s0.ob >= 99;
    if (b.t === 'house') {
      const c = HCOL[(b.c ?? 0) % HCOL.length]; s += box(i, j, 1, 1, 18, c.wall, c.roof, 14); top = 40;
      const ch = P(i + .7, j + .35, 18 + 14 * .5);
      s += `<rect x="${ch[0] - 3.5}" y="${ch[1] - 12}" width="7" height="13" fill="${shade(c.roof, -.4)}"/>`;
      if ((b.r || 0) % 2 === 0) s += smoke(ch[0], ch[1] - 16);
      const fl = P(i + .1, j + 1.05); s += `<circle cx="${fl[0] + 4}" cy="${fl[1] - 2}" r="2.2" fill="#ff6fa0"/><circle cx="${fl[0] + 9}" cy="${fl[1] - 4}" r="2.2" fill="#ffd34a"/><circle cx="${fl[0] + 14}" cy="${fl[1] - 6}" r="2.2" fill="#fff"/>`;
      const o = s0.ord.find(o => o.r === b.r); if (o && !ghost) bub = canDeliver(o) ? '✅' : kids ? PROD[o.it[0][0]].e : '📝';
    } else if (b.t === 'bakery') {
      s += box(i, j, w, d, 20, '#ffe1b0', '#c8452f', 13);
      const c = P(i + w * .3, j + d * .3, 20 + 13 * .6);
      s += `<rect x="${c[0] - 4}" y="${c[1] - 14}" width="8" height="16" fill="#8a3a22"/>`;
      if (!sleep) s += smoke(c[0], c[1] - 20);
      const aw = [P(i, j + d, 9), P(i + w, j + d, 9), P(i + w + .02, j + d + .2, 6), P(i - .02, j + d + .2, 6)]; s += poly(aw, '#ff6157') + `<polyline points="${pt([aw[3], aw[2]])}" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/>`;
      const sg = P(i + w, j + d, 12); s += `<circle cx="${sg[0]}" cy="${sg[1]}" r="8" fill="#fff8e6" stroke="#c8452f" stroke-width="1.6"/><text x="${sg[0]}" y="${sg[1] + 4}" font-size="10" text-anchor="middle">🍞</text>`;
      top = 46;
    } else if (b.t === 'mill') {
      s += box(i, j, w, d, 15, '#d9b98c', '#7a5230', 11);
      const c = P(i + w + .15, j + d * .5); s += `<rect x="${c[0]}" y="${c[1] - 8}" width="18" height="8" rx="4" fill="#b07a45"/><rect x="${c[0] + 4}" y="${c[1] - 15}" width="18" height="8" rx="4" fill="#c88a50"/><circle cx="${c[0] + 3}" cy="${c[1] - 4}" r="2.5" fill="#e2b97a"/>`;
      const sg = P(i + w / 2, j + d, 8); s += `<g class="cy-spin" style="transform-origin:${sg[0]}px ${sg[1]}px"><circle cx="${sg[0]}" cy="${sg[1]}" r="7" fill="#dfe7ef" stroke="#2b1838" stroke-width="1.2" stroke-dasharray="2 1.5"/></g>`;
      top = 38;
    } else if (b.t === 'library') {
      s += box(i, j, w, d, 26, '#efe6ff', '#6d36d6', 16);
      for (let k = 0; k < 4; k++) { const c = P(i + .2 + k * (w - .4) / 3, j + d, 0); s += `<rect x="${c[0] - 2}" y="${c[1] - 14}" width="4" height="14" fill="#fff" opacity=".9"/>`; }
      const c = P(i + w / 2, j + d, 6); s += `<rect x="${c[0] - 11}" y="${c[1] - 7}" width="22" height="11" rx="2" fill="#fff" stroke="#6d36d6"/><text x="${c[0]}" y="${c[1] + 2}" font-size="8" text-anchor="middle">📚</text>`;
      top = 54;
    } else if (b.t === 'post') {
      s += box(i, j, 1, 1, 22, '#fff6c9', '#f2a93b', 12);
      const c = P(i + 1.25, j + .9); s += `<rect x="${c[0] - 4}" y="${c[1] - 17}" width="10" height="13" rx="3" fill="#ff6157"/><rect x="${c[0]}" y="${c[1] - 4}" width="3" height="6" fill="#2b1838"/>`;
      top = 42;
    } else if (b.t === 'garden' || b.t === 'bed' || b.t === 'field') {
      const isF = b.t === 'field';
      s += poly([P(i, j), P(i + w, j), P(i + w, j + d), P(i, j + d)].map(([x, y]) => [x + 3, y + 3]), '#1c3a12', 'opacity=".12"');
      s += poly(dia(i, j, w, d), '#9b6a3e', 'stroke="#7d5230" stroke-width="2"');
      const rows = isF ? 4 : b.t === 'garden' ? 2 : 2;
      for (let r = 1; r < rows * (isF ? 1 : 1) + 0; r++) s += `<polyline points="${pt([P(i + .12, j + r * d / rows), P(i + w - .12, j + r * d / rows)])}" stroke="#7d5230" stroke-width="2.4" opacity=".75"/>`;
      if (b.t === 'garden') { const a = P(i, j, 10), c2 = P(i + w, j, 10); s += `<path d="M${a[0]} ${a[1]} V${a[1] + 10} M${c2[0]} ${c2[1]} V${c2[1] + 10} M${a[0]} ${a[1] + 3} L${c2[0]} ${c2[1] + 3}" stroke="#fff" stroke-width="2"/>`; }
      if (isF) { s += fenceRun(P(i, j + d), P(i + w, j + d), 8) + fenceRun(P(i + w, j), P(i + w, j + d), 8); }
      let plants = '';
      if (b.t === 'garden') {
        const R = ripeG(b), growing = b.g && b.g.n > 0 && !R;
        for (let k = 0; k < w * 2; k++) for (let m = 0; m < d * 2; m++) {
          const c = P(i + .25 + k * .5, j + .25 + m * .5);
          plants += cropArt('carrot', R ? 3 : growing ? 2 : 1, c[0], c[1]);
        }
        if (R) bub = '🥕'; else if (growing) bub = '⏳';
      } else {
        const st = stageOf(b), k0 = b.crop ? b.crop.k : null, nk = isF ? 4 : 2;
        for (let k = 0; k < nk; k++) for (let m = 0; m < nk; m++) {
          const c = P(i + (k + .5) * w / nk, j + (m + .5) * d / nk);
          if (st >= 0) plants += cropArt(k0, st, c[0], c[1], isF ? .9 : 1);
        }
        if (st === 3) bub = CROPS[k0].e; else if (st >= 0) bub = b.crop.w ? '' : '💧'; else bub = '🌱';
        if (!b.crop && s0.ob < 99 && b.t === 'bed') bub = '🌱';
      }
      s += `<g class="cy-sway">${plants}</g>`;
      top = isF ? 30 : 22;
      if (bub === '💧' && kids) bub = '';
    } else if (b.t === 'coop') {
      const yi = i, yj = j; s += poly(dia(yi, yj, w, d), '#cfe39a', 'stroke="#a9c26a" stroke-width="1.5"');
      s += fenceRun(P(yi, yj + d), P(yi + w, yj + d), 9) + fenceRun(P(yi + w, yj), P(yi + w, yj + d), 9);
      s += box(i, j, w * .5, d * .5, 14, '#d8553f', '#8a3a22', 9);
      const hs = [[.9, 1.4], [1.5, 1.1], [1.3, 1.7]].map(([a, c], k) => { const q = P(i + a * w / 2, j + c * d / 2); return hen(q[0], q[1], k); }).join('');
      s += hs;
      if (animReady(b)) bub = '🥚';
      top = 34;
    } else if (b.t === 'barn') {
      s += poly(dia(i, j, w, d), '#bfe08a', 'stroke="#98bf5e" stroke-width="1.5"');
      s += fenceRun(P(i, j + d), P(i + w, j + d), 10) + fenceRun(P(i + w, j), P(i + w, j + d), 10);
      s += box(i, j, w * .55, d * .55, 22, '#c8342c', '#5a2a22', 12);
      const dd = P(i + w * .3, j + d * .55, 0); s += `<path d="M${dd[0] - 7} ${dd[1] - 1} l7 -12 l7 12" stroke="#fff" stroke-width="1.8" fill="none"/>`;
      const q1 = P(i + w * .75, j + d * .7), q2 = P(i + w * .55, j + d * .9); s += cow(q1[0], q1[1], 0, 0) + cow(q2[0], q2[1], 1, 1);
      if (animReady(b)) bub = '🥛';
      top = 44;
    } else if (b.t === 'stadium') {
      s += poly(dia(i, j, w, d), '#e9e2d0');
      const c = P(i + w / 2, j + d / 2); s += `<ellipse cx="${c[0]}" cy="${c[1] - 8}" rx="54" ry="27" fill="#ff6157"/><ellipse cx="${c[0]}" cy="${c[1] - 12}" rx="45" ry="20" fill="#3ddc84" stroke="#fff" stroke-width="2"/><line x1="${c[0]}" y1="${c[1] - 32}" x2="${c[0]}" y2="${c[1] + 8}" stroke="#fff" stroke-width="1.5"/><circle cx="${c[0]}" cy="${c[1] - 12}" r="6" fill="none" stroke="#fff" stroke-width="1.5"/>`;
      top = 36;
    } else if (b.t === 'port') {
      s += poly(dia(i, j, w, d), '#59b8ff');
      s += poly([P(i, j + d * .7), P(i + w, j + d * .7), P(i + w, j + d), P(i, j + d)], '#b07a45');
      const c = P(i + w / 2, j + d * .35); s += `<g class="cy-bob"><path d="M${c[0] - 16} ${c[1]} h32 l-6 8 h-20z" fill="#ff6157"/><rect x="${c[0] - 1}" y="${c[1] - 24}" width="2.5" height="24" fill="#7a4f2e"/><path d="M${c[0] + 1.5} ${c[1] - 22} l13 16 h-13z" fill="#fff"/></g>`;
      top = 36;
    } else if (b.t === 'lab') {
      s += box(i, j, 1, 1, 24, '#eafaff', '#4a9bff', 0, { flat: 1 });
      const c = P(i + .5, j + .5, 24); s += `<path d="M${c[0] - 14} ${c[1]} a14 12 0 0 1 28 0z" fill="#9fd6ff" stroke="#fff" stroke-width="1.5"/><circle class="cy-blinkdot" cx="${c[0]}" cy="${c[1] - 14}" r="3" fill="#3ddc84"/>`;
      top = 46;
    } else if (b.t === 'luna') {
      s += poly(dia(i, j, w, d), '#ffe9b0');
      const c = P(i + w / 2, j + d / 2);
      s += `<path d="M${c[0] - 22} ${c[1]} L${c[0]} ${c[1] - 44} L${c[0] + 22} ${c[1]}" stroke="#6d36d6" stroke-width="4" fill="none"/>`;
      s += `<g class="cy-spin slow" style="transform-origin:${c[0]}px ${c[1] - 44}px"><circle cx="${c[0]}" cy="${c[1] - 44}" r="30" fill="none" stroke="#ff6157" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4, x = c[0] + 30 * Math.cos(a), y = c[1] - 44 + 30 * Math.sin(a); return `<line x1="${c[0]}" y1="${c[1] - 44}" x2="${x}" y2="${y}" stroke="#ffc928" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="5" fill="${['#4a9bff', '#3ddc84', '#ffc928', '#a06bff'][k % 4]}"/>`; }).join('')}</g>`;
      top = 86;
    }
    if (b.u >= 2) { const c = P(i + w / 2, j + d / 2, top - 6); s += `<path d="M${c[0]} ${c[1]} v-14" stroke="#2b1838" stroke-width="1.5"/><path d="M${c[0]} ${c[1] - 14} l11 4 l-11 4z" fill="${b.u >= 3 ? '#ffc928' : '#3ddc84'}"/>`; }
    if (sleep && D.g) bub = '💤';
    // מה המבנה מייצר – סמל קטן ליד הבניין (כשאין בועה אחרת)
    if (!bub && D.g && !ghost && !kids) bub = PROD[D.p].e;
    if (bub && !ghost) s += bubble(i, j, w, d, top + 8, bub, bub === PROD[D.p || 'bread']?.e && !ripe(b) && !(s0.ord || []).some(o => o.it.some(([p]) => p === D.p)) ? 'dim' : '');
    if (ghost) return s;
    const cls = 'cy-bld' + (ui.fresh === idx ? ' cy-new' : '') + (ui.move && ui.move.kind === 'b' && ui.move.k === idx ? ' cy-moving-src' : '');
    // שטח נגיעה נדיב: כל הצללית של המבנה + הבועה, גם במקומות השקופים
    const e = .12, H = top + (bub ? 38 : 6), hit = [P(i - e, j + d + e), P(i + w + e, j + d + e), P(i + w + e, j - e), P(i + w + e, j - e, H), P(i - e, j - e, H), P(i - e, j + d + e, H)];
    return `<g class="${cls}" data-act="bld" data-b="${idx}"><polygon points="${pt(hit)}" fill="#000" fill-opacity="0"/>${s}</g>`;
  }
  function drawDeco(t, i, j, extra = '', rot = 0) {
    const c = P(i + .5, j + .5); let s = '';
    if (t === 'tree') s = `<use href="#cyTree" transform="translate(${c[0]} ${c[1] + 4})"/>`;
    else if (t === 'pine') s = `<use href="#cyPine" transform="translate(${c[0]} ${c[1] + 4})"/>`;
    else if (t === 'bush') s = `<use href="#cyBush" transform="translate(${c[0]} ${c[1] + 2})"/>`;
    else if (t === 'rock') s = `<use href="#cyRock" transform="translate(${c[0]} ${c[1] + 2})"/>`;
    else if (t === 'flowers') s = `<use href="#cyFlw" transform="translate(${c[0]} ${c[1] + 2})"/>`;
    else if (t === 'bench') s = `<ellipse cx="${c[0] + 3}" cy="${c[1] + 1}" rx="16" ry="4" fill="#0002"/><rect x="${c[0] - 14}" y="${c[1] - 10}" width="28" height="5" rx="2" fill="#b07a45"/><rect x="${c[0] - 14}" y="${c[1] - 17}" width="28" height="4" rx="2" fill="#c88a50"/><rect x="${c[0] - 12}" y="${c[1] - 6}" width="3" height="7" fill="#5e3c22"/><rect x="${c[0] + 9}" y="${c[1] - 6}" width="3" height="7" fill="#5e3c22"/>`;
    else if (t === 'lamp') s = `<rect x="${c[0] - 1.5}" y="${c[1] - 30}" width="3" height="30" fill="#2b1838"/><circle cx="${c[0]}" cy="${c[1] - 32}" r="6" fill="${night() ? '#ffe27a' : '#fff6c9'}" stroke="#2b1838" stroke-width="1.5"/>${night() ? `<circle cx="${c[0]}" cy="${c[1] - 32}" r="14" fill="#ffe27a" opacity=".3"/>` : ''}`;
    else if (t === 'fountain') s = `<ellipse cx="${c[0]}" cy="${c[1]}" rx="20" ry="10" fill="#cfd8e3"/><ellipse cx="${c[0]}" cy="${c[1] - 2}" rx="16" ry="7" fill="#59b8ff"/><rect x="${c[0] - 2}" y="${c[1] - 16}" width="4" height="14" fill="#cfd8e3"/><g class="cy-spray"><circle cx="${c[0] - 4}" cy="${c[1] - 20}" r="2.5" fill="#9fd6ff"/><circle cx="${c[0] + 4}" cy="${c[1] - 21}" r="2.5" fill="#9fd6ff"/><circle cx="${c[0]}" cy="${c[1] - 24}" r="3" fill="#9fd6ff"/></g>`;
    else if (t === 'statue') s = `<rect x="${c[0] - 10}" y="${c[1] - 10}" width="20" height="10" fill="#cfd8e3"/><path d="M${c[0]} ${c[1] - 36} l4 9 h9 l-7 6 l3 9 l-9 -6 l-9 6 l3 -9 l-7 -6 h9z" fill="#ffc928" stroke="#e8920a" stroke-width="1.5"/>`;
    else if (t === 'fence') { const a = rot ? P(i + .5, j) : P(i, j + .5), b = rot ? P(i + .5, j + 1) : P(i + 1, j + .5); s = fenceRun(a, b, 11); }
    else if (t === 'hay') s = `<ellipse cx="${c[0] + 3}" cy="${c[1] + 1}" rx="15" ry="4" fill="#0002"/><rect x="${c[0] - 13}" y="${c[1] - 14}" width="26" height="14" rx="4" fill="#f2cf5b"/><path d="M${c[0] - 13} ${c[1] - 9} h26 M${c[0] - 13} ${c[1] - 5} h26" stroke="#d6a93a" stroke-width="1.5"/><path d="M${c[0] - 5} ${c[1] - 14} v14 M${c[0] + 5} ${c[1] - 14} v14" stroke="#b07a45" stroke-width="1.6"/>`;
    else if (t === 'scare') s = `<ellipse cx="${c[0] + 3}" cy="${c[1] + 1}" rx="10" ry="3" fill="#0002"/><path d="M${c[0]} ${c[1]} v-30 M${c[0] - 13} ${c[1] - 22} h26" stroke="#8a5a33" stroke-width="3"/><path d="M${c[0] - 8} ${c[1] - 24} h16 l-2 12 h-12z" fill="#4a9bff"/><circle cx="${c[0]}" cy="${c[1] - 31}" r="6" fill="#f2cf5b"/><path d="M${c[0] - 9} ${c[1] - 34} h18 l-4 -6 h-10z" fill="#c0702a"/>`;
    else if (t === 'well') s = `<ellipse cx="${c[0] + 3}" cy="${c[1] + 1}" rx="15" ry="5" fill="#0002"/><ellipse cx="${c[0]}" cy="${c[1] - 6}" rx="13" ry="6" fill="#a9adb8"/><rect x="${c[0] - 13}" y="${c[1] - 12}" width="26" height="8" fill="#b9bdc8"/><ellipse cx="${c[0]}" cy="${c[1] - 12}" rx="13" ry="6" fill="#3a7bd0"/><path d="M${c[0] - 11} ${c[1] - 12} v-18 M${c[0] + 11} ${c[1] - 12} v-18" stroke="#7a4f2e" stroke-width="2.5"/><path d="M${c[0] - 15} ${c[1] - 29} l15 -9 l15 9z" fill="#c8452f"/>`;
    else if (t === 'swing') s = `<ellipse cx="${c[0] + 3}" cy="${c[1] + 1}" rx="16" ry="4" fill="#0002"/><path d="M${c[0] - 14} ${c[1]} l4 -30 l4 30 M${c[0] + 6} ${c[1]} l4 -30 l4 30 M${c[0] - 10} ${c[1] - 30} h20" stroke="#e85a9a" stroke-width="2.6" fill="none"/><g class="cy-swing" style="transform-origin:${c[0]}px ${c[1] - 30}px"><path d="M${c[0] - 4} ${c[1] - 30} v20 M${c[0] + 4} ${c[1] - 30} v20" stroke="#7a4f2e" stroke-width="1.2"/><rect x="${c[0] - 6}" y="${c[1] - 11}" width="12" height="3" fill="#ffc928"/></g>`;
    const tr = rot && t !== 'fence' ? ` transform="translate(${2 * c[0]} 0) scale(-1 1)"` : '';
    return `<g ${extra}><g${tr}>${s}</g></g>`;
  }
  function person(R, x, y) {
    return `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.5" fill="#0002"/><rect x="${x - 5}" y="${y - 14}" width="10" height="13" rx="4" fill="${R.sh}"/><circle cx="${x}" cy="${y - 19}" r="5.5" fill="${R.sk}"/><path d="M${x - 5.5} ${y - 20} a5.5 5.5 0 0 1 11 0z" fill="${R.h}"/>${R.f ? `<path d="M${x - 5.5} ${y - 20} v5 M${x + 5.5} ${y - 20} v5" stroke="${R.h}" stroke-width="2.4"/>` : ''}<circle cx="${x - 2}" cy="${y - 18.5}" r=".9" fill="#2b1838"/><circle cx="${x + 2}" cy="${y - 18.5}" r=".9" fill="#2b1838"/>`;
  }
  function cartSVG() { return `<ellipse cx="0" cy="2" rx="22" ry="5" fill="#0002"/><rect x="-18" y="-16" width="22" height="12" rx="3" fill="#c88a50"/><rect x="-18" y="-19" width="22" height="4" rx="2" fill="#f2cf5b"/><circle cx="-13" cy="-3" r="5" fill="#5e3c22"/><circle cx="-1" cy="-3" r="5" fill="#5e3c22"/><circle cx="-13" cy="-3" r="2" fill="#c88a50"/><circle cx="-1" cy="-3" r="2" fill="#c88a50"/><path d="M4 -10 h6" stroke="#5e3c22" stroke-width="2"/><ellipse cx="15" cy="-12" rx="8" ry="5" fill="#a0683a"/><rect x="18" y="-24" width="6" height="12" rx="3" fill="#a0683a"/><rect x="9" y="-9" width="2.4" height="9" fill="#7a4f2e"/><rect x="18" y="-9" width="2.4" height="9" fill="#7a4f2e"/><path d="M19 -24 q3 -2 5 0" stroke="#2b1838" stroke-width="2" fill="none"/>`; }
  function trainSVG() { const car = (x, c) => `<rect x="${x}" y="8" width="54" height="26" rx="6" fill="${c}"/><rect x="${x + 6}" y="13" width="14" height="10" rx="2" fill="#bfe8ff"/><rect x="${x + 30}" y="13" width="14" height="10" rx="2" fill="#bfe8ff"/><circle cx="${x + 12}" cy="36" r="6" fill="#2b1838"/><circle cx="${x + 42}" cy="36" r="6" fill="#2b1838"/>`; return `<svg viewBox="0 0 260 46" width="260" height="46" aria-hidden="true"><rect x="0" y="14" width="56" height="20" rx="6" fill="#ff6157"/><rect x="34" y="0" width="22" height="20" rx="4" fill="#ff6157"/><rect x="38" y="4" width="14" height="9" rx="2" fill="#bfe8ff"/><rect x="6" y="4" width="10" height="12" rx="2" fill="#2b1838"/><circle cx="14" cy="38" r="7" fill="#2b1838"/><circle cx="42" cy="38" r="7" fill="#2b1838"/>${car(62, '#4a9bff')}${car(122, '#ffc928')}${car(182, '#3ddc84')}</svg>`; }

  /** דרכים שאפשר ללכת בהן (קטעי כביש באדמה הפתוחה) */
  function roadRuns() {
    const runs = [];
    const scan = (fixed, alongI) => {
      let start = -1;
      for (let t = 0; t <= N; t++) {
        const [i, j] = alongI ? [t, fixed] : [fixed, t];
        const ok = t < N && isRoad(i, j) && land.has(plotOf(i, j));
        if (ok && start < 0) start = t;
        if (!ok && start >= 0) { if (t - start >= 3) runs.push(alongI ? [P(start + .5, fixed + .5), P(t - .5, fixed + .5)] : [P(fixed + .5, start + .5), P(fixed + .5, t - .5)]); start = -1; }
      }
    };
    for (const f of [21, 13, 29]) { scan(f, true); scan(f, false); }
    return runs;
  }
  function drawObjects() {
    const s0 = S(); let s = '';
    const items = [];
    const z = (i, j, w = 1, d = 1) => i + w + j + d;
    natureLive().forEach(n => { if (!land.has(plotOf(n.i, n.j)) && !landNear(n)) { items.push({ z: z(n.i, n.j), svg: drawDeco(n.t, n.i, n.j, 'pointer-events="none" class="cy-fogged"') }); return; } items.push({ z: z(n.i, n.j), svg: drawDeco(n.t, n.i, n.j, `class="cy-tree" data-act="tree" data-k="${n.id}"`) }); });
    s0.d.forEach((d, k) => items.push({ z: z(d.i, d.j), svg: drawDeco(d.t, d.i, d.j, `class="cy-deco${ui.move && ui.move.kind === 'd' && ui.move.k === k ? ' cy-moving-src' : ''}" data-act="deco" data-k="${k}"`, d.rot) }));
    s0.b.forEach((b, k) => { const { w, d } = dimsOf(b); items.push({ z: z(b.i, b.j, w, d), svg: drawBuilding(b, k) }); });
    if (!s0.b.some(b => b.t === 'luna')) {
      const { i, j } = SITE, a = P(i, j), b = P(i + 2, j), c = P(i + 2, j + 2), d = P(i, j + 2), m = P(i + 1, j + 1);
      items.push({ z: z(i, j, 2, 2), svg: `<g class="cy-site" data-act="site">${poly([a, b, c, d], '#f2e6c8', 'stroke="#e8920a" stroke-width="2" stroke-dasharray="6 4"')}<path d="M${m[0] - 6} ${m[1]} V${m[1] - 62} H${m[0] + 30} M${m[0] + 30} ${m[1] - 62} v14" stroke="#e8920a" stroke-width="4" fill="none"/><path d="M${m[0] - 6} ${m[1] - 62} l-14 8" stroke="#e8920a" stroke-width="4"/><rect x="${m[0] + 24}" y="${m[1] - 48}" width="12" height="8" fill="#ffc928"/><circle cx="${m[0] - 34}" cy="${m[1] - 30}" r="20" fill="none" stroke="#ff6157" stroke-width="3" stroke-dasharray="4 5"/><text x="${m[0] - 34}" y="${m[1] - 24}" text-anchor="middle" font-size="16">🎡</text></g>` });
    }
    if (s0.ob === 0) {
      const i = 1 + O, j = 1 + O, c = P(i + .5, j + .5);
      items.push({ z: z(i, j), svg: `<g class="cy-plot" data-act="ob-plot">${poly(dia(i, j), '#fff', 'fill-opacity=".5" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"')}<circle cx="${c[0]}" cy="${c[1]}" r="14" fill="#ffc928" stroke="#fff" stroke-width="3"/><text x="${c[0]}" y="${c[1] + 6}" text-anchor="middle" font-size="19" font-weight="900" fill="#2b1838">+</text></g>` });
    }
    if (s0.ob === 2) {
      const i = 4 + O, j = O, c = P(i + 1, j + .5);
      items.push({ z: z(i, j, 2, 1), svg: `<g class="cy-ruin" data-act="ob-fix">${poly(dia(i, j, 2, 1), '#c9b48e')}${box(i, j, 2, 1, 7, '#e8d5b0', '#c8452f', 0, { flat: 1, door: false }).replace(/#8fd0ff|#ffe27a|#ffd65a|#73a7cc/g, '#5a4636')}<rect x="${c[0] - 18}" y="${c[1] - 20}" width="30" height="6" rx="3" fill="#b07a45" transform="rotate(-18 ${c[0]} ${c[1]})"/><rect x="${c[0] - 6}" y="${c[1] - 14}" width="28" height="6" rx="3" fill="#c88a50" transform="rotate(14 ${c[0]} ${c[1]})"/>${bubble(i, j, 2, 1, 30, '🔨')}</g>` });
    }
    items.sort((a, b) => a.z - b.z).forEach(it => { s += it.svg; });
    // שלטים על אדמה סגורה
    for (const p of PLOTS) {
      const st = s0.ob >= 99 && plotState(p.k); if (!st || !st.adj) continue;
      const [ci, cj] = plotCenter(p.k), c = P(ci, cj);
      const ok = st.lvOk && st.money;
      const label = st.lvOk ? `🧱 ${st.need.br}` : `🔒 ${st.need.lv}`;
      s += `<g class="cy-lsign${ok ? ' ok' : ''}" data-act="land" data-k="${p.k}"><ellipse cx="${c[0]}" cy="${c[1] + 2}" rx="34" ry="10" fill="#0002"/><rect x="${c[0] - 4}" y="${c[1] - 46}" width="8" height="48" rx="2" fill="#8a5a33"/><rect x="${c[0] - 52}" y="${c[1] - 84}" width="104" height="44" rx="12" fill="${ok ? '#fff3c2' : '#fffaf0'}" stroke="#8a5a33" stroke-width="4"/><text x="${c[0]}" y="${c[1] - 70}" text-anchor="middle" font-size="15" font-weight="700" fill="#6b5a7b">🗺️ ${esc(T('אֲדָמָה'))}</text><text x="${c[0]}" y="${c[1] - 50}" text-anchor="middle" font-size="18" font-weight="800" fill="#2b1838" direction="ltr">${label}</text></g>`;
    }
    // תושבים מטיילים בכבישים, עגלה, ציפורים
    const runs = roadRuns();
    houses().slice(0, 12).forEach((h, k) => {
      if (!runs.length) return;
      const R = resOf(h.r), [a, b] = runs[k % runs.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), dur = (len / 14 + k).toFixed(1), beg = -(k * 7.3);
      s += `<g class="cy-walker" data-act="walker" data-r="${h.r}"><g><animateMotion dur="${dur}s" begin="${beg}s" repeatCount="indefinite" path="M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b[0].toFixed(1)},${b[1].toFixed(1)} L${a[0].toFixed(1)},${a[1].toFixed(1)}"/><circle cx="0" cy="-12" r="18" fill="transparent"/>${person(R, 0, 0)}</g></g>`;
    });
    if (runs.length && s0.ob >= 99) {
      const [a, b] = runs.reduce((m, r) => Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]) > Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]) ? r : m, runs[0]);
      const dur = (Math.hypot(b[0] - a[0], b[1] - a[1]) / 22).toFixed(1);
      s += `<g class="cy-cart" pointer-events="none"><animateMotion dur="${dur * 2}s" repeatCount="indefinite" path="M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b[0].toFixed(1)},${b[1].toFixed(1)} L${a[0].toFixed(1)},${a[1].toFixed(1)}"/><g transform="scale(${b[0] > a[0] ? 1 : -1} 1)">${cartSVG()}</g></g>`;
    }
    const [bx, by] = P(N / 2, N / 2);
    s += `<g class="cy-birds" pointer-events="none" style="--bx:${bx}px;--by:${by}px">${[0, 1, 2].map(k => `<path d="M${bx + k * 18} ${by - 300 + (k % 2) * 10} q6 -6 12 0 q6 -6 12 0" stroke="#2b1838" stroke-width="2.4" fill="none" stroke-linecap="round" class="cy-wing" style="animation-delay:${k * .2}s"/>`).join('')}</g>`;
    // רוחות־רפאים של בנייה/הזזה
    s += drawGhost();
    return s;
  }
  const landNear = n => neighbors(plotOf(n.i, n.j)).some(k => land.has(k));
  function drawGhost() {
    const m = ui.place || ui.move; if (!m) return '';
    const { w, d } = ghostDims();
    const occ = ui.move ? occupied(ui.move.kind === 'b' ? { b: ui.move.k } : { d: ui.move.k }) : occupied();
    // משבצות פנויות: נתיב אחד (לא אלפי צמתים)
    const ok = anchors(1, 1, occ);
    let s = `<path class="cy-free" d="${ok.map(([i, j]) => 'M' + pt(dia(i, j)).replace(/ /g, ' L') + 'Z').join('')}" pointer-events="none"/>`;
    s += renderSpots(w, d, occ);
    if (m.at) {
      const [i, j] = m.at, t = ui.place ? ui.place.t : ui.move.kind === 'b' ? S().b[ui.move.k].t : S().d[ui.move.k].t;
      const good = fits(i, j, w, d, occ);
      s += `<g class="cy-ghost" pointer-events="none">${poly(dia(i, j, w, d), good ? '#3ddc84' : '#ff6157', 'opacity=".45" stroke="#fff" stroke-width="2.5"')}<g opacity=".82">${BLD[t] ? drawBuilding({ t, i, j, rot: m.rot, r: S().nr, c: resOf(S().nr).col }, -1, true) : drawDeco(t, i, j, '', m.rot)}</g></g>`;
      const c = P(i + w / 2, j + d / 2, 0);
      s += `<g class="cy-okbtn" data-act="confirm"><circle cx="${c[0]}" cy="${c[1] + 26}" r="20" fill="#3ddc84" stroke="#fff" stroke-width="4"/><path d="M${c[0] - 8} ${c[1] + 26} l6 6 l11 -12" stroke="#0d3b22" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    return s;
  }
  function renderSpots(w, d, occ) {
    if (ui.move || (ui.place && ui.place.at && !kids)) return '';
    const rad = (kids ? 30 : 22) / cam.z, list = [];
    const [cx, cy] = [cam.x, cam.y];
    const cand = anchors(w, d, occ).map(([i, j]) => ({ i, j, c: P(i + w / 2, j + d / 2) })).sort((a, b) => Math.hypot(a.c[0] - cx, a.c[1] - cy) - Math.hypot(b.c[0] - cx, b.c[1] - cy));
    for (const a of cand) { if (list.length >= (kids ? 3 : 8)) break; if (list.every(o => Math.hypot(o.c[0] - a.c[0], o.c[1] - a.c[1]) >= rad * 2.4)) list.push(a); }
    return list.map((a, k) => `<g class="cy-spot${k === 0 ? ' first' : ''}" data-act="spot" data-t="${a.i},${a.j}"><circle cx="${a.c[0]}" cy="${a.c[1] - rad * .4}" r="${rad}" fill="#ffc928" stroke="#fff" stroke-width="${3 / cam.z}" opacity=".95"/><text x="${a.c[0]}" y="${a.c[1] - rad * .4 + rad * .38}" text-anchor="middle" font-size="${rad * 1.05}" font-weight="900" fill="#2b1838">+</text></g>`).join('');
  }
  function renderTerrain() { const t = root && root.querySelector('.cy-terrain'); if (t) t.innerHTML = terrainSVG(land); }
  function renderMap() {
    const svg = root && root.querySelector('.cy-map'); if (!svg) return;
    svg.innerHTML = drawObjects();
    ui.fresh = -1; ui.sig = farmSig();
  }
  const farmSig = () => S().b.map(b => (b.crop ? stageOf(b) : '') + (ripe(b) ? 'r' : '')).join('|') + '|' + jobsLeft() + night();
  /** תמונה קטנה של מבנה לכרטיס בנייה – אותה אומנות כמו במפה */
  function previewSVG(t) {
    const D = BLD[t] || { w: 1, d: 1 }, w = D.w, d = D.d;
    const art = BLD[t] ? drawBuilding({ t, i: 0, j: 0, r: 0, c: 1, crop: t === 'field' ? { k: 'wheat', t0: now() - 1e9, dur: 1 } : null }, -1, true) : drawDeco(t, 0, 0);
    const x0 = -d * U - 6, x1 = w * U + 6, y1 = (w + d) * U / 2 + 8, y0 = -((BLD[t] && (t === 'luna' ? 96 : 60)) || 46);
    return `<svg class="cy-prev" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" aria-hidden="true">${poly(dia(0, 0, w, d), '#8fd36a', 'opacity=".7"')}${art}</svg>`;
  }

  /* ======================================================================
     מצלמה: גרירה, צביטה, גלגלת, כפתורים
     ====================================================================== */
  let viewEl = null, worldEl = null, raf = 0;
  const vsize = () => { const r = viewEl.getBoundingClientRect(); return { w: r.width || 1, h: r.height || 1, l: r.left, t: r.top }; };
  const zLim = () => { const v = vsize(); return [Math.max(.34, v.w / VB.w, v.h / VB.h), 1.9]; };
  function clampCam() {
    const v = vsize(), [z0, z1] = zLim(); cam.z = clamp(cam.z, z0, z1);
    const hw = v.w / 2 / cam.z, hh = v.h / 2 / cam.z;
    cam.x = VB.w <= 2 * hw ? VB.x + VB.w / 2 : clamp(cam.x, VB.x + hw, VB.x + VB.w - hw);
    cam.y = VB.h <= 2 * hh ? VB.y + VB.h / 2 : clamp(cam.y, VB.y + hh, VB.y + VB.h - hh);
  }
  function applyCam() {
    if (!worldEl) return; clampCam();
    const v = vsize(), tx = v.w / 2 - (cam.x - VB.x) * cam.z, ty = v.h / 2 - (cam.y - VB.y) * cam.z;
    worldEl.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${cam.z.toFixed(4)})`;
    if (root.querySelector('.cy-hand.on')) placeHand();
  }
  const camLater = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; applyCam(); }); };
  /** נקודה במסך → נקודה בעולם */
  function toWorld(cx, cy) { const v = vsize(); return [cam.x + (cx - v.l - v.w / 2) / cam.z, cam.y + (cy - v.t - v.h / 2) / cam.z]; }
  function zoomAt(z, cx, cy) {
    const v = vsize(); cx = cx ?? v.l + v.w / 2; cy = cy ?? v.t + v.h / 2;
    const [wx, wy] = toWorld(cx, cy), [z0, z1] = zLim(); z = clamp(z, z0, z1);
    cam.z = z; cam.x = wx - (cx - v.l - v.w / 2) / z; cam.y = wy - (cy - v.t - v.h / 2) / z;
    applyCam();
    if (ui.place || ui.move) renderMap();
  }
  let anim = 0;
  function flyCam([x, y], z = cam.z, ms = 450) {
    cancelAnimationFrame(anim);
    const a = { ...cam }, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; cam.x = a.x + (x - a.x) * e; cam.y = a.y + (y - a.y) * e; cam.z = a.z + (z - a.z) * e; applyCam(); if (k < 1) anim = requestAnimationFrame(step); else hint(); };
    anim = requestAnimationFrame(step);
  }
  /** מביא אלמנט לתוך המסך (אם הוא בחוץ) */
  function reveal(el, force = false) {
    if (!el || !worldEl || !worldEl.contains(el)) return false;
    const r = el.getBoundingClientRect(), v = vsize(), m = 40;
    if (!force && r.left > v.l + m && r.right < v.l + v.w - m && r.top > v.t + m && r.bottom < v.t + v.h - 70) return false;
    const [wx, wy] = toWorld(r.left + r.width / 2, r.top + r.height / 2);
    cancelAnimationFrame(anim); cam.x = wx; cam.y = wy; applyCam();
    return true;
  }
  function revealSmooth(el) { if (!el || !worldEl || !worldEl.contains(el)) return; const r = el.getBoundingClientRect(), v = vsize(), m = 50; if (r.left > v.l + m && r.right < v.l + v.w - m && r.top > v.t + m && r.bottom < v.t + v.h - 80) return; flyCam(toWorld(r.left + r.width / 2, r.top + r.height / 2)); }
  function defaultZoom() { const v = vsize(); return clamp(v.w / 760, kids ? .95 : .82, 1.15); }
  function homeCam() { const s = S(); const c = s.ob < 99 ? P(2.5 + O, 1.8 + O) : P(4.5 + O, 4.5 + O); cam.x = c[0]; cam.y = c[1]; cam.z = defaultZoom(); applyCam(); }

  const ptrs = new Map(); let drag = null, pinch = null, inertia = 0;
  function onDown(e) {
    if (ui.game) return;
    cancelAnimationFrame(inertia); cancelAnimationFrame(anim);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    ui.dragged = false;
    if (ptrs.size === 1) drag = { sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, moved: false, id: e.pointerId, hist: [[e.clientX, e.clientY, performance.now()]] };
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: cam.z, w: toWorld((a.x + b.x) / 2, (a.y + b.y) / 2) };
      if (drag) drag.moved = true; ui.dragged = true; root.classList.add('cy-panning');
    }
  }
  function onMove(e) {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size >= 2) {
      const [a, b] = [...ptrs.values()], v = vsize(), d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const [z0, z1] = zLim(); cam.z = clamp(pinch.z0 * d / pinch.d0, z0, z1);
      cam.x = pinch.w[0] - (mx - v.l - v.w / 2) / cam.z; cam.y = pinch.w[1] - (my - v.t - v.h / 2) / cam.z; camLater(); return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 9) { drag.moved = true; ui.dragged = true; root.classList.add('cy-panning'); hideHand(); try { viewEl.setPointerCapture(e.pointerId); } catch {} }
    if (drag.moved) { cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; drag.hist.push([e.clientX, e.clientY, performance.now()]); if (drag.hist.length > 6) drag.hist.shift(); camLater(); }
  }
  function onUp(e) {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0) {
      const d = drag; drag = null;
      root.classList.remove('cy-panning');
      if (d && d.moved && d.hist.length >= 2) {
        const [x1, y1, t1] = d.hist[d.hist.length - 1], [x0, y0, t0] = d.hist[0], dt = Math.max(16, t1 - t0);
        let vx = (x1 - x0) / dt, vy = (y1 - y0) / dt; const sp = Math.hypot(vx, vy);
        if (sp > .25 && performance.now() - t1 < 80) {
          let last = performance.now();
          const step = t => { const k = t - last; last = t; cam.x -= vx * k / cam.z; cam.y -= vy * k / cam.z; vx *= .92; vy *= .92; applyCam(); if (Math.hypot(vx, vy) > .02) inertia = requestAnimationFrame(step); else { if (ui.place) renderMap(); hint(); } };
          inertia = requestAnimationFrame(step); return;
        }
      }
      if (d && d.moved) { if (ui.place) renderMap(); setTimeout(hint, 50); }
    } else if (ptrs.size === 1) { const [id, p] = [...ptrs.entries()][0]; drag = { sx: p.x, sy: p.y, cx: cam.x, cy: cam.y, moved: true, id, hist: [[p.x, p.y, performance.now()]] }; }
  }
  function onWheel(e) {
    if (ui.game) return;
    e.preventDefault();
    const f = Math.exp(-(e.deltaY || 0) * (e.ctrlKey ? .01 : .0016));
    zoomAt(cam.z * f, e.clientX, e.clientY);
  }

  /* ======================================================================
     ממשק: סרגל עליון, משימות, "מה עכשיו", ניווט, גיליונות, חלונות
     ====================================================================== */
  function shell() {
    root.innerHTML = `
      <header class="cy-top">
        <button class="cy-btn cy-home" data-act="home" data-say="חוֹזְרִים הַבַּיְתָה" aria-label="${T('בַּיִת')}">🏠</button>
        <button class="cy-lvl" data-act="goals" aria-label="${T('רָמָה')}"><b class="cy-lvn"></b><span class="cy-xpw"><span class="cy-xp"><i></i></span><small class="cy-xpt"></small></span></button>
        <button class="cy-btn cy-help" data-act="help" data-say="מָה זֶה מָה?" aria-label="${T('מָה זֶה מָה?')}">?</button>
        <div class="cy-pills">
          <button class="cy-pill" data-act="pill" data-k="br"><span>🧱</span><b></b></button>
          <button class="cy-pill" data-act="pill" data-k="co"><span>🪙</span><b></b></button>
          <button class="cy-pill" data-act="pill" data-k="tk"><span>🎟️</span><b></b></button>
        </div>
      </header>
      <div class="cy-stage">
        <div class="cy-view" dir="ltr"><div class="cy-world" style="width:${VB.w}px;height:${VB.h}px">
          <svg class="cy-terrain" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}" aria-hidden="true"></svg>
          <svg class="cy-map" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${VB.w}" height="${VB.h}" role="img" aria-label="${T('הָעִיר שֶׁלִּי')}"></svg>
        </div><div class="cy-tint"></div></div>
        <div class="cy-goals"></div>
        <div class="cy-zoom">
          <button class="cy-btn cy-zb" data-act="zoom" data-k="in" data-say="קָרוֹב יוֹתֵר" aria-label="${T('קָרוֹב יוֹתֵר')}">＋</button>
          <button class="cy-btn cy-zb" data-act="zoom" data-k="out" data-say="רָחוֹק יוֹתֵר" aria-label="${T('רָחוֹק יוֹתֵר')}">－</button>
          <button class="cy-btn cy-zb" data-act="zoom" data-k="home" data-say="לְמֶרְכַּז הָעִיר" aria-label="${T('לְמֶרְכַּז הָעִיר')}">🎯</button>
        </div>
        <div class="cy-actions">
          <button class="cy-next" data-act="next" hidden><span class="cy-nexti">👉</span><span class="cy-nextt"></span><i>🔊</i></button>
          <button class="cy-btn cy-orders" data-act="nav" data-v="orders" data-say="הַזְּמָנוֹת">📋 <span>${T('הַזְמָנוֹת')}</span> <b class="cy-cnt"></b></button>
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
  }
  const safeNum = f => { try { return f() ?? 0; } catch { return 0; } };
  function renderGoals() {
    const s = S(), el = root.querySelector('.cy-goals'); if (!el) return;
    if (s.ob < 4 || ui.place || ui.move) { el.innerHTML = ''; el.hidden = true; return; }
    el.hidden = false;
    if (ui.tasksOpen == null) { const v = vsize(); ui.tasksOpen = v.w >= 700 && v.h >= 560; }
    const gs = GOALS[s.lv] || [], done = gs.filter((g, k) => s.gd[k]).length, jl = jobsLeft();
    const jobs = s.ob < 99 ? '' : jl > 0 ? `<span class="cy-tj">⚒️ <b dir="ltr">${jl}/${J()}</b></span>` : `<span class="cy-tj sleep">💤</span>`;
    const tr = s.ob >= 99 ? `<span class="cy-tj">🚂 <b dir="ltr">${Math.min(3, s.tr || 0)}/3</b></span>` : '';
    el.classList.toggle('open', !!ui.tasksOpen);
    el.innerHTML = `<button class="cy-gh" data-act="tasks" data-say="הַמְּשִׂימוֹת">🎯 ${kids ? '' : `<span>${T('מְשִׂימוֹת')}</span>`} <b dir="ltr">${done}/${gs.length}</b> ${jobs} ${tr} <i>${ui.tasksOpen ? '▴' : '▾'}</i></button>` + (ui.tasksOpen ? `<div class="cy-glist">` + gs.map((g, k) => {
      const ok = s.gd[k], v = Math.min(g.n, goalVal(g));
      return `<button class="cy-goal${ok ? ' done' : ''}" data-act="goal" data-k="${k}"><i>${ok ? '✓' : g.e}</i><span>${T(g.x)}</span>${!ok && g.n > 1 ? `<small dir="ltr">${v}/${g.n}</small>` : ''}</button>`;
    }).join('') + (s.ob >= 99 && !kids ? `<p class="cy-tjobs">${jl > 0 ? `⚒️ ${T('עֲבוֹדוֹת שֶׁנִּשְׁאֲרוּ הַיּוֹם:')} <b>${jl}</b>` : `💤 ${T('הַפּוֹעֲלִים יְשֵׁנִים עַד מָחָר')}`}<br>🚂 ${T('רַכֶּבֶת הַיּוֹם:')} <b dir="ltr">${Math.min(3, s.tr || 0)}/3</b> ${T('הַזְמָנוֹת')}</p>` : '') + `</div>` : '');
  }
  function render() {
    if (!root) return;
    rollDay();
    const h = hour();
    root.classList.toggle('cy-night', night()); root.classList.toggle('cy-eve', h >= 17 && h < 19); root.classList.toggle('cy-morn', h >= 6 && h < 8);
    renderTop(); renderGoals(); renderMap();
    const pb = root.querySelector('.cy-placebar');
    const m = ui.place || ui.move;
    if (m) {
      const t = ui.place ? ui.place.t : ui.move.kind === 'b' ? S().b[ui.move.k].t : S().d[ui.move.k].t;
      const D = BLD[t] || DECO[t], canRot = (BLD[t] && BLD[t].w !== BLD[t].d) || DECO[t];
      pb.innerHTML = `<span>${D.e} ${T(ui.move ? 'לְאָן לְהַזִּיז?' : m.at ? 'כָּאן?' : 'אֵיפֹה לִבְנוֹת?')}</span>
        ${canRot ? `<button class="cy-btn cy-ghost" data-act="rotate" data-say="לְסוֹבֵב" aria-label="${T('לְסוֹבֵב')}">🔄</button>` : ''}
        ${m.at ? `<button class="cy-btn cy-go" data-act="confirm" data-say="כָּאן">✓ ${kids ? '' : T(ui.move ? 'כָּאן' : 'לִבְנוֹת')}</button>` : ''}
        <button class="cy-btn cy-ghost" data-act="cancel" data-say="בִּטּוּל" aria-label="${T('בִּטּוּל')}">✕</button>`;
      pb.hidden = false;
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
    if (kind === 'orders') ui.sheetAt = Date.now();   // לפני הציור: 🔎 נספר מרגע הפתיחה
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
  const growBar = (b, now0 = now()) => { const f = clamp((now0 - b.crop.t0) / b.crop.dur, 0, 1); return `<div class="cy-grow"><i style="width:${(f * 100).toFixed(1)}%"></i><span dir="ltr">⏳ ${fmtLeft(b.crop.t0 + b.crop.dur - now0)}</span></div>`; };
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
        // כיתה ב׳ ומעלה: פתק לקריאה במקום אייקונים. 🔎 מגלה את הסיכום רק אחרי ניסיון או 15 שניות
        const peekOk = ui.tried || Date.now() - ui.sheetAt >= 15000, open = ui.peek.has(o);
        const make = o.it.find(([p, n]) => (s.inv[p] || 0) < n);
        const mb = make && PROD[make[0]].b, mk = make ? s.b.findIndex(b => b.t === mb || (mb === 'field' && b.t === 'bed') || (make[0] === 'veg' && (b.t === 'field' || b.t === 'bed'))) : -1;
        const verb = mb ? (BLD[mb] && BLD[mb].verb) || '' : '';
        return `<div class="cy-order${ok ? ' ready' : ''}">
          <button class="cy-oface" data-act="speak-order" data-k="${k}">${faceSVG(R, kids ? 64 : 56)}</button>
          <div class="cy-obody">${kids ? `<div class="cy-needs">${need}</div>` : `<b>${T(R.n)}</b><p class="cy-note">${T(orderNote(o))}</p>
            <div class="cy-needs cy-peekbox"${open ? '' : ' hidden'}>${need}</div>`}
            <div class="cy-orw">${rw(o)}${kids ? '' : `<button class="cy-btn cy-peek${open ? ' on' : ''}" data-act="peek" data-k="${k}"${peekOk ? '' : ' hidden'} aria-label="${T('רֶמֶז')}">🔎</button>`}</div></div>
          ${ok ? `<button class="cy-btn cy-go cy-give" data-act="deliver" data-k="${k}" data-say="לָתֵת">${kids ? '🤝' : '🤝 ' + T('לָתֵת')}</button>`
            : mk >= 0 ? `<button class="cy-btn cy-make" data-act="goto" data-k="${mk}" data-say="${verb}">${kids || !verb ? PROD[make[0]].e : T(verb)}</button>` : ''}
        </div>`;
      }).join('');
    } else if (ui.sheet === 'build') {
      title = '🔨 ' + T('לִבְנוֹת');
      const card = t => {
        const D = BLD[t], why = canBuild(t), c = costOf(t);
        const lock = why === 'lock', built = why === 'built';
        const sub = lock ? T('רָמָה') + ' ' + D.lv : built ? '✓ ' + T('נִבְנָה') : why === 'max' ? `${has(t)}/${maxFields()}` : costChips(c);
        const makes = D.p ? PROD[D.p].e : t === 'field' ? '🌾🥕🍅' : '';
        return `<button class="cy-bcard${lock ? ' lock' : ''}${built ? ' built' : ''}${why === 'money' ? ' poor' : ''}" data-act="pick" data-t="${t}" data-say="${D.n}">
          <span class="cy-bic">${lock ? `<span class="cy-lockic">🔒</span>` : ''}${previewSVG(t)}</span><b>${T(D.n)}</b>
          <small>${sub}</small>
          ${!lock && makes ? `<em class="cy-makes">${makes}</em>` : ''}${!lock && D.g && !kids ? `<em>${T(D.skill)}</em>` : ''}${D.soon && !lock ? `<em>${T('מִשְׂחָק – בְּקָרוֹב')}</em>` : ''}</button>`;
      };
      const town = BUILD_ORDER.filter(t => !BLD[t].farm), farm = BUILD_ORDER.filter(t => BLD[t].farm);
      html = `<h3 class="cy-h3first">🏘️ ${T('הָעִיר')}</h3><div class="cy-cards">${town.map(card).join('')}</div><h3>🚜 ${T('הַחַוָּה')}</h3><div class="cy-cards">${farm.map(card).join('')}</div>`
        + `<h3>🌷 ${T('קִשּׁוּטִים')} <small>(🪙)</small></h3><div class="cy-cards deco">` + Object.entries(DECO).map(([t, D]) => {
          const why = canBuild(t);
          return `<button class="cy-bcard${why === 'coins' ? ' poor' : ''}" data-act="pick" data-t="${t}" data-say="${D.n}"><span class="cy-bic">${previewSVG(t)}</span><b>${T(D.n)}</b><small>🪙 ${D.c}</small></button>`;
        }).join('') + `</div>`;
    } else if (ui.sheet === 'people') {
      title = '👥 ' + T('הַתּוֹשָׁבִים');
      const hs = houses();
      html = hs.length ? `<div class="cy-people">${hs.map(h => { const R = resOf(h.r), o = s.ord.find(x => x.r === h.r); return `<button class="cy-person" data-act="chat" data-r="${h.r}" data-say="${R.n}">${faceSVG(R, kids ? 72 : 60)}<b>${T(R.n)}</b>${o ? `<small>${kids ? o.it.map(([p, n]) => PROD[p].e + '×' + n).join(' ') : '📝'}</small>` : '<small>😊</small>'}</button>`; }).join('')}</div>`
        : `<p class="cy-empty">${T('עוֹד אֵין תּוֹשָׁבִים. בְּנֵה בַּיִת רִאשׁוֹן!')}</p>`;
    } else if (ui.sheet === 'store') {
      title = '📦 ' + T('הַמַּחְסָן');
      const tot = stock();
      const shown = Object.entries(PROD).filter(([p]) => (s.inv[p] || 0) > 0 || ['bread', 'plank', 'book', 'veg', 'letter'].includes(p) || availProducts().farm.includes(p));
      html = `<div class="cy-capbar"><span>${tot}/${cap()}</span><i style="width:${clamp(tot / cap() * 100, 0, 100)}%"></i></div><div class="cy-stock">` +
        shown.map(([p, D]) => `<button class="cy-sitem" data-act="speak-stock" data-p="${p}"><span>${D.e}</span><b>${s.inv[p] || 0}</b><small>${T(D.n)}</small></button>`).join('') + `</div>
        <p class="cy-muted">${T('מוּצָרִים מְיַצְּרִים בְּמִשְׂחָקוֹנִים וּבַחַוָּה. שׁוּם דָּבָר לֹא נִהְיֶה רָקוּב.')}</p>`;
    } else if (ui.sheet === 'plant') {
      const b = s.b[ui.card]; if (!b) { closeSheet(); return; }
      title = '🌱 ' + T('מָה לִשְׁתֹּל?');
      html = `<div class="cy-crops">` + Object.entries(CROPS).map(([k, C]) => {
        const lock = s.lv < C.lv, y = C.y * (b.t === 'field' ? 2 : 1);
        return `<button class="cy-crop${lock ? ' lock' : ''}" data-act="plant" data-k="${k}" data-say="${C.n}"><span class="cy-cic">${lock ? '🔒' : C.e}</span><b>${T(C.n)}</b>
          <small dir="ltr">${lock ? `${T('רָמָה')} ${C.lv}` : `⏳ ${C.min >= 60 ? T(C.min === 60 ? 'שָׁעָה' : C.min === 120 ? 'שְׁעָתַיִם' : C.min / 60 + ' שָׁעוֹת') : C.min + "'"}`}</small>${lock ? '' : `<em><span dir="ltr">🪙 ${C.c}</span> ⬅ <span dir="ltr">${C.e}×${y}</span></em>`}</button>`;
      }).join('') + `</div><p class="cy-muted cy-center">${T('הַקְּטִיף – חִנָּם! 💧 הַשְׁקָיָה = שְׁלוֹשָׁה תַּרְגִּילִים, וְהַשָּׂדֶה גָּדֵל מַהֵר יוֹתֵר.')}</p>`;
    } else if (ui.sheet === 'land') {
      const k = ui.card, st = plotState(k); if (!st) { closeSheet(); return; }
      title = '🗺️ ' + T('אֲדָמָה חֲדָשָׁה');
      html = `<div class="cy-landc"><div class="cy-landart">🌳🏡🌾</div><p>${T('עוֹד מָקוֹם לִבְנוֹת, לִשְׁתֹּל וּלְגַדֵּל!')}</p>
        ${!st.lvOk ? `<p class="cy-sleepmsg">🔒 ${T('נִפְתָּח בְּרָמָה')} ${st.need.lv}</p>` : `<button class="cy-btn cy-go cy-big" data-act="unlock" data-k="${k}" data-say="לִפְתֹּחַ">🗺️ ${T('לִפְתֹּחַ')} <small dir="ltr">🧱 ${st.need.br}</small></button>${st.money ? '' : `<p class="cy-muted cy-center">${T('חָסֵר עוֹד')} 🧱 ${st.need.br - s.br} · ${T('לְבֵנִים מְקַבְּלִים עַל הַזְמָנוֹת')}</p>`}`}</div>`;
    } else if (ui.sheet === 'tree') {
      const n = NATURE.find(x => x.id === ui.card); if (!n) { closeSheet(); return; }
      const isT = n.t === 'tree' || n.t === 'pine';
      title = (isT ? '🌳 ' + T('עֵץ') : n.t === 'rock' ? '🪨 ' + T('סֶלַע') : '🌿 ' + T('שִׂיחַ'));
      html = land.has(plotOf(n.i, n.j)) ? `<p class="cy-center">${T(isT ? 'עֵץ יָפֶה! אֶפְשָׁר לְהַשְׁאִיר אוֹתוֹ, אוֹ לִכְרֹת וּלְקַבֵּל קֶרֶשׁ.' : 'אֶפְשָׁר לְפַנּוֹת אֶת הַמָּקוֹם כְּדֵי לִבְנוֹת.')}</p>
        <button class="cy-btn cy-go cy-big" data-act="chop" data-k="${n.id}" data-say="${isT ? 'לִכְרֹת' : 'לְפַנּוֹת'}">${isT ? `🪓 ${T('לִכְרֹת')} <small>🪵 +1</small>` : `🧹 ${T('לְפַנּוֹת')}`}</button>`
        : `<p class="cy-center">${T('הָעֵץ הַזֶּה בַּאֲדָמָה שֶׁעוֹד לֹא נִפְתְּחָה.')}</p>`;
    } else if (ui.sheet === 'deco') {
      const d = s.d[ui.card]; if (!d) { closeSheet(); return; }
      const D = DECO[d.t];
      title = `${D.e} ${T(D.n)}`;
      html = `<div class="cy-pcard"><div class="cy-prevbig">${previewSVG(d.t)}</div><div class="cy-row"><button class="cy-btn cy-blue" data-act="move" data-k="d${ui.card}" data-say="לְהַזִּיז">🔀 ${T('לְהַזִּיז')}</button><button class="cy-btn" data-act="rotnow" data-k="d${ui.card}" data-say="לְסוֹבֵב">🔄 ${T('לְסוֹבֵב')}</button></div></div>`;
    } else if (ui.sheet === 'card') {
      const b = s.b[ui.card]; if (!b) { closeSheet(); return; }
      const D = BLD[b.t];
      const tools = s.ob >= 99 ? `<div class="cy-row"><button class="cy-btn cy-ghost" data-act="move" data-k="b${ui.card}" data-say="לְהַזִּיז">🔀 ${kids ? '' : T('לְהַזִּיז')}</button>${D.w !== D.d ? `<button class="cy-btn cy-ghost" data-act="rotnow" data-k="b${ui.card}" data-say="לְסוֹבֵב">🔄 ${kids ? '' : T('לְסוֹבֵב')}</button>` : ''}</div>` : '';
      if (b.t === 'house') {
        const R = resOf(b.r), o = s.ord.find(x => x.r === b.r);
        title = `🏠 ${T('הַבַּיִת שֶׁל')} ${T(R.n)}`;
        html = `<div class="cy-hcard"><button class="cy-oface" data-act="chat" data-r="${b.r}">${faceSVG(R, 84)}</button><div>
          ${o && !kids ? `<p class="cy-note">${T(orderNote(o))}</p>` : `<p>“${T(o ? askLine(o) : pick(CHAT))}”</p>`}
          ${o ? `<button class="cy-btn ${canDeliver(o) ? 'cy-go' : 'cy-blue'}" data-act="nav" data-v="orders" data-say="הַזְּמָנוֹת">📋 ${kids ? o.it.map(([p, n]) => PROD[p].e + '×' + n).join(' ') : T('לַהַזְמָנָה')}</button>` : ''}</div></div>
          <h3>🎨 ${T('צֶבַע לַבַּיִת')}</h3><div class="cy-colors">${HCOL.map((c, k) => `<button class="cy-col${(b.c ?? 0) === k ? ' on' : ''}" data-act="color" data-k="${k}" data-say="${c.n}" style="--w:${c.wall};--r:${c.roof}" aria-label="${T(c.n)}"></button>`).join('')}</div>${tools}`;
      } else if (b.t === 'field' || b.t === 'bed') {
        title = (b.t === 'field' ? '🌾 ' : '🌱 ') + T(D.n);
        if (!b.crop) html = `<p class="cy-center">${T('הָאֲדָמָה מוּכָנָה. מָה נִשְׁתֹּל?')}</p><button class="cy-btn cy-go cy-big" data-act="toplant" data-k="${ui.card}" data-say="לִשְׁתֹּל">🌱 ${T('לִשְׁתֹּל')}</button>`;
        else {
          const C = CROPS[b.crop.k], done = cropDone(b);
          html = `<div class="cy-pinfo"><span class="cy-pbig">${C.e}</span><div><b>${T(C.n)}</b><small>${T(done ? 'מוּכָן לְקָטִיף!' : 'גָּדֵל...')}</small></div></div>
            ${done ? `<button class="cy-btn cy-go cy-big" data-act="harvest" data-k="${ui.card}" data-say="לִקְטֹף">🧺 ${T('לִקְטֹף')} <small dir="ltr">${C.e}×${C.y * (b.t === 'field' ? 2 : 1)}</small></button>` : growBar(b)}
            ${!done ? (b.crop.w ? `<p class="cy-muted cy-center">💧 ${T('כְּבָר הִשְׁקִיתָ – הַשָּׂדֶה גָּדֵל מַהֵר יוֹתֵר ✓')}</p>` : `<button class="cy-btn cy-blue cy-big" data-act="water" data-k="${ui.card}" data-say="לְהַשְׁקוֹת">💧 ${T('לְהַשְׁקוֹת')} <small>${T('3 תַּרְגִּילִים')}</small></button>`) : ''}`;
        }
        html = `<div class="cy-pcard">${html}${tools}</div>`;
      } else if (ANIM[b.t]) {
        const A = ANIM[b.t], ok = animReady(b), P0 = PROD[A.p];
        title = `${D.e} ${T(D.n)}`;
        html = `<div class="cy-pcard"><div class="cy-pinfo"><span class="cy-pbig">${P0.e}</span><div><b>${T('מְיַצֵּר:')} ${T(P0.n)}</b><small>${T('כָּל')} ${A.min} ${T('דַּקּוֹת')}</small></div></div>
          ${ok ? `<button class="cy-btn cy-go cy-big" data-act="harvest" data-k="${ui.card}" data-say="לֶאֱסֹף">🧺 ${T('לֶאֱסֹף')} <small dir="ltr">${P0.e}×${A.y}</small></button>` : `<div class="cy-grow"><i style="width:${clamp(100 - (b.at - now()) / (A.min * MIN) * 100, 0, 100).toFixed(1)}%"></i><span dir="ltr">⏳ ${fmtLeft(b.at - now())}</span></div>`}${tools}</div>`;
      } else if (D.soon || D.site) {
        title = `${D.e} ${T(D.n)}`;
        html = `<p class="cy-center">${T(D.site ? 'הַלּוּנָה פַּארְק שֶׁלְּךָ! כָּל הָעִיר בָּאָה לְהִשְׁתַּעֲשֵׁעַ 🎉' : 'הַתּוֹשָׁבִים שְׂמֵחִים! הַפּוֹעֲלִים עוֹד מְכִינִים כָּאן מִשְׂחָק חָדָשׁ – בְּקָרוֹב.')}</p>${tools}`;
      } else {
        const jl = jobsLeft(), lv = s.sk[D.g] || 1, why = playWhy(b), u = b.u || 1, nu = UP_COST[u + 1];
        title = `${D.e} ${T(D.n)}`;
        html = `<div class="cy-pcard"><div class="cy-pinfo"><span class="cy-pbig">${PROD[D.p].e}</span><div><b>${T('מְיַצֵּר:')} ${T(PROD[D.p].n)}</b><small>🎮 ${T(GAME_INFO[D.g].name)} · ${T(kids ? D.kskill : D.skill)}</small>
            <span class="cy-lvstars">${Array.from({ length: MAX_LVL }, (_, k) => `<i class="${k < lv ? 'on' : ''}">★</i>`).join('')}</span></div></div>
          ${b.t === 'garden' && b.g && b.g.n ? `<p class="cy-center">${ripeG(b) ? '🥕 ' + T('הַיְּרָקוֹת מוּכָנִים!') : `⏳ ${b.g.n} ${PROD.veg.e} · <span dir="ltr">${fmtLeft(b.g.at - now())}</span>`}</p>` : ''}
          ${ripeG(b) ? `<button class="cy-btn cy-go cy-big" data-act="harvest" data-k="${ui.card}" data-say="לִקְטֹף">🧺 ${T('לִקְטֹף')} ×${b.g.n}</button>` : ''}
          ${why === 'ripe' ? '' : why === 'sleep' ? `<p class="cy-sleepmsg">💤 ${T(SLEEP)}</p>` : why === 'full' ? `<p class="cy-sleepmsg">📦 ${T('הַמַּחְסָן מָלֵא! קֹדֶם תֵּן הַזְמָנוֹת.')}</p>`
            : `<button class="cy-btn cy-go cy-big cy-playb" data-act="play" data-k="${ui.card}" data-say="${D.verb}">▶ ${T(D.verb)} <small>⚒️ ${s.ob === 3 ? T('חִנָּם') : '1'}</small></button>${kids ? '' : `<p class="cy-muted cy-center">${T('נִשְׁאֲרוּ הַיּוֹם')} ${jl} ${T('עֲבוֹדוֹת')}</p>`}`}
          ${nu && s.ob >= 99 ? `<button class="cy-btn cy-blue" data-act="upgrade" data-k="${ui.card}" data-say="שִׁדְרוּג">⬆️ ${T('שִׁדְרוּג')} <small>${costChips(nu)} · ×${u + 1 === 2 ? '1.5' : '2'} ${PROD[D.p].e}</small></button>` : u >= 3 ? `<p class="cy-muted cy-center">⭐ ${T('מְשֻׁדְרָג עַד הַסּוֹף')}</p>` : ''}
          ${tools}</div>`;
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
      if (say) sayT(say);
      hint();
      m.querySelector('.cy-mbtn').addEventListener('click', () => { sfx('tap'); m.remove(); ui.modal--; res(); hint(); });
    });
  }
  function toast(html) {
    const box0 = root && root.querySelector('.cy-toasts'); if (!box0) return;
    const t = document.createElement('div'); t.className = 'cy-toast'; t.innerHTML = html; box0.appendChild(t);
    while (box0.children.length > 3) box0.firstChild.remove();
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
    b.style.left = clamp(a.left - w.left + a.width / 2, 110, w.width - 110) + 'px'; b.style.top = Math.max(70, a.top - w.top) + 'px';
    wrap.appendChild(b); setTimeout(() => b.remove(), 4200);
  }

  /* ---------- "מה עכשיו?": תמיד דבר אחד ברור לעשות – יד, משפט, וקול ---------- */
  function target() {
    const s = S(); if (!root || ui.game) return null;
    const q = sel => root.querySelector(sel);
    const at = (el, msg) => ({ el, msg });
    const bIdx = f => s.b.findIndex(f);
    const modalBtn = q('.cy-modal .cy-mbtn'); if (modalBtn) return at(modalBtn, '');
    if (s.ob === 0) return at(q('.cy-plot'), 'גַּע בַּמִּגְרָשׁ הַצָּהֹב, וּנְבַנֶּה בַּיִת רִאשׁוֹן!');
    if (s.ob === 2) return at(q('.cy-ruin'), 'הַמַּאֲפִיָּה שְׁבוּרָה. גַּע בָּהּ כְּדֵי לְתַקֵּן!');
    if (s.ob === 3) { if (ui.sheet === 'card') return at(q('.cy-playb'), 'גַּע בְּ״לֶאֱפוֹת״!'); return at(q(`[data-b="${bIdx(b => b.t === 'bakery')}"]`), 'גַּע בַּמַּאֲפִיָּה, וְנֶאֱפֶה לֶחֶם לְמָאיָה!'); }
    if (s.ob === 4) return ui.sheet === 'orders' ? at(q('.cy-give'), 'תֵּן לְמָאיָה אֶת הַלֶּחֶם!') : at(q('.cy-orders'), 'מָאיָה מְחַכָּה. פְּתַח אֶת הַהַזְמָנוֹת!');
    if (s.ob === 5) { if (ui.place) return ui.place.at ? at(q('.cy-okbtn'), 'גַּע בַּוִּי הַיָּרֹק כְּדֵי לִבְנוֹת.') : at(q('.cy-spot.first'), 'גַּע בָּעִגּוּל הַצָּהֹב.'); return ui.sheet === 'build' ? at(q('.cy-bcard[data-t=house]'), 'בְּחַר בַּיִת.') : at(q('.cy-navb[data-v=build]'), 'יֵשׁ לְךָ לְבֵנִים! בְּנֵה בַּיִת שֵׁנִי.'); }
    if (s.ob === 6) return at(q(`[data-b="${bIdx(b => b.t === 'bed')}"]`), 'גַּע בָּעֲרוּגָה, וְנִשְׁתֹּל זְרָעִים!');
    if (ui.place || ui.move) { if ((ui.place || ui.move).at) return at(q('.cy-okbtn'), ui.move ? 'גַּע בַּוִּי כְּדֵי לְהַזִּיז לְכָאן.' : 'גַּע בַּוִּי כְּדֵי לִבְנוֹת כָּאן.'); return at(q('.cy-spot.first'), ui.move ? 'גַּע בַּמָּקוֹם הֶחָדָשׁ עַל הַמַּפָּה.' : 'גַּע בַּמָּקוֹם שֶׁבּוֹ תִּרְצֶה לִבְנוֹת.'); }
    if (ui.sheet === 'card') return at(q('.cy-sheet [data-act=harvest]') || q('.cy-playb') || q('.cy-sheet [data-act=toplant]'), '');
    if (ui.sheet === 'orders') return at(q('.cy-give') || q('.cy-make'), '');
    if (ui.sheet) return null;
    if (s.ord.some(canDeliver)) { const o = s.ord.find(canDeliver); return at(q('.cy-orders'), `${resOf(o.r).n} ${gv(resOf(o.r), 'מְחַכֶּה', 'מְחַכָּה')}. יֵשׁ הַזְמָנָה מוּכָנָה – תֵּן אוֹתָהּ!`); }
    const rk = bIdx(ripe); if (rk >= 0) { const b = s.b[rk]; return at(q(`[data-b="${rk}"]`), ANIM[b.t] ? (b.t === 'coop' ? 'יֵשׁ בֵּיצִים בַּלּוּל! גַּע כְּדֵי לֶאֱסֹף.' : 'יֵשׁ חָלָב בָּרֶפֶת! גַּע כְּדֵי לֶאֱסֹף.') : 'הַיְּבוּל מוּכָן! גַּע בַּשָּׂדֶה כְּדֵי לִקְטֹף.'); }
    if (jobsLeft() > 0 && stock() < cap()) {
      const o = s.ord.find(o => !canDeliver(o));
      if (o) {
        const [p, n] = o.it.find(([p, n]) => (s.inv[p] || 0) < n), Pp = PROD[p], R = resOf(o.r);
        const want = `${R.n} ${gv(R, 'רוֹצֶה', 'רוֹצָה')} ${prodPhrase(p, n)}.`;
        const k = bIdx(b => b.t === Pp.b && BLD[b.t].g);
        if (k >= 0) return at(q(`[data-b="${k}"]`), `${want} גַּע ${BLD[Pp.b].in}!`);
        if (Pp.crop) { const f = bIdx(b => (b.t === 'field' || b.t === 'bed') && !b.crop); if (f >= 0) return at(q(`[data-b="${f}"]`), `${want} שְׁתֹל ${CROPS[Pp.crop].n} בַּשָּׂדֶה!`); }
      }
    }
    const ef = bIdx(b => (b.t === 'field' || b.t === 'bed') && !b.crop); if (ef >= 0 && (host.coins() || 0) >= 1) return at(q(`[data-b="${ef}"]`), 'יֵשׁ שָׂדֶה רֵיק. גַּע בּוֹ וּשְׁתֹל מַשֶּׁהוּ!');
    const lp = PLOTS.find(p => { const st = plotState(p.k); return st && st.adj && st.lvOk && st.money; });
    if (lp) return at(q(`.cy-lsign[data-k="${lp.k}"]`), 'יֵשׁ לְךָ מַסְפִּיק לְבֵנִים לִפְתֹּחַ אֲדָמָה חֲדָשָׁה! גַּע בַּשֶּׁלֶט.');
    if (canBuild('house') === 'ok' || BUILD_ORDER.some(t => t !== 'house' && canBuild(t) === 'ok')) return at(q('.cy-navb[data-v=build]'), 'יֵשׁ לְךָ מַסְפִּיק לְבֵנִים. בְּנֵה מַשֶּׁהוּ חָדָשׁ!');
    if (jobsLeft() <= 0) return at(null, 'הַפּוֹעֲלִים יְשֵׁנִים. אֶפְשָׁר לִשְׁתֹּל, לִקְטֹף וּלְקַשֵּׁט.');
    const g = bIdx(b => BLD[b.t] && BLD[b.t].g && !playWhy(b)); if (g >= 0) return at(q(`[data-b="${g}"]`), `גַּע ${BLD[s.b[g].t].in} כְּדֵי לְיַצֵּר עוֹד!`);
    return null;
  }
  function hideHand() { const h = root && root.querySelector('.cy-hand'); if (h) h.classList.remove('on'); root && root.querySelectorAll('.cy-blink').forEach(x => x.classList.remove('cy-blink')); }
  function placeHand() {
    const h = root.querySelector('.cy-hand'), t = ui.handEl; if (!t || !t.isConnected) { h.classList.remove('on'); return; }
    const a = t.getBoundingClientRect(), rr = root.getBoundingClientRect(), v = vsize();
    const inWorld = worldEl.contains(t);
    if (!a.width || (inWorld && (a.right < v.l || a.left > v.l + v.w || a.bottom < v.t || a.top > v.t + v.h))) { h.classList.remove('on'); return; }
    h.style.left = (a.left - rr.left + a.width / 2) + 'px'; h.style.top = (a.top - rr.top + a.height * .62) + 'px';
    h.classList.add('on');
  }
  function renderNext(tg) {
    const nx = root.querySelector('.cy-next'); if (!nx) return;
    const msg = tg && tg.msg && !ui.sheet && !ui.modal ? tg.msg : '';
    nx.hidden = !msg || S().ob < 0;
    if (!msg) return;
    const txt = nx.querySelector('.cy-nextt'); if (txt.dataset.m !== msg) { txt.dataset.m = msg; txt.textContent = T(msg); nx.classList.remove('cy-pop'); void nx.offsetWidth; nx.classList.add('cy-pop'); }
    // קול: בגן תמיד; בכיתה ב׳ ומעלה רק בהדרכה הראשונה. אחר כך – קוראים, ו־🔊 שבפס למי שרוצה
    const idle = Date.now() - ui.lastTap;
    if ((kids || S().ob < 99) && msg !== ui.nextSaid && (kids ? idle > 1500 : idle > 6000) && Date.now() - ui.nextAt > (kids ? 9000 : 25000) && !ui.game) { ui.nextSaid = msg; ui.nextAt = Date.now(); sayC(msg); }
  }
  function hint() {
    if (!root) return;
    const h = root.querySelector('.cy-hand');
    if (ui.game || root.classList.contains('cy-panning') || held()) { h.classList.remove('on'); return; }
    const tg = target(), t = tg && tg.el;
    renderNext(tg);
    root.querySelectorAll('.cy-blink').forEach(x => { if (x !== t) x.classList.remove('cy-blink'); });
    const s = S(), idle = Date.now() - ui.lastTap;
    const show = t && (s.ob < 99 || kids ? idle > 300 : idle > 4500);
    if (!t || !show) { h.classList.remove('on'); ui.handEl = null; if (t && s.ob >= 99 && !kids) t.classList.remove('cy-blink'); return; }
    t.classList.add('cy-blink');
    // מטרה מחוץ למסך? מזיזים את המצלמה אליה – פעם אחת לכל מטרה
    const key = (t.getAttribute('data-b') || '') + '|' + (t.getAttribute('class') || '').replace(' cy-blink', '') + '|' + (t.getAttribute('data-t') || '') + (t.getAttribute('data-k') || '');
    if (worldEl.contains(t) && ui.scrolledFor !== key && (s.ob < 99 || kids || idle > 6000)) { ui.scrolledFor = key; revealSmooth(t); }
    ui.handEl = t; placeHand();
  }

  /* ---------- הדרכה: חמש הדקות הראשונות ---------- */
  async function obPlot() {
    const s = S(); if (s.ob !== 0) return;
    s.b.push({ t: 'house', i: 1 + O, j: 1 + O, r: s.nr++, c: RES[0].col }); s.ob = 1; addXp(5); ui.fresh = s.b.length - 1;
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
    s.b.push({ t: 'bakery', i: 4 + O, j: O }); s.ob = 3; ui.fresh = s.b.length - 1; addXp(0);
    sfx('magic'); save(); render();
    sayC('הַמַּאֲפִיָּה מְתֻקֶּנֶת! עַכְשָׁו גַּע בָּהּ, וּנְאַפֶּה לֶחֶם לְמָאיָה.');
    progress();
  }
  async function seedsIntro() {
    const s = S(); if (s.ob !== 6) return;
    if (!s.b.some(b => b.t === 'bed')) {
      const spot = [[5, 2], [6, 2], [2, 0], [0, 4], [2, 5], [6, 4], [4, 6], [0, 0]].map(([i, j]) => [i + O, j + O]).find(([i, j]) => fits(i, j, 1, 1)) || anchors(1, 1)[0];
      if (!spot) { s.ob = 99; save(); return; }
      s.b.push({ t: 'bed', i: spot[0], j: spot[1], crop: null }); save();
    }
    await modal({ face: RES[0], html: `<h2>${T('מַתָּנָה מִמָּאיָה')} 🌱</h2><p>“${T('קַח זְרָעִים מֵהַגִּנָּה שֶׁלִּי! שְׁתֹל אוֹתָם, וּבְעוֹד דַּקָּה הֵם יִגְדְּלוּ.')}”</p>`, btn: 'תּוֹדָה!', say: 'קַח זְרָעִים מֵהַגִּנָּה שֶׁלִּי! שְׁתֹל אוֹתָם, וּבְעוֹד דַּקָּה הֵם יִגְדְּלוּ.' });
    render();
  }
  function plantBed(idx) {
    const s = S(), b = s.b[idx]; if (!b || b.t !== 'bed' || b.crop) return false;
    b.crop = { k: 'carrot', t0: now(), dur: MIN }; sfx('magic');
    if (s.ob === 6) { s.ob = 99; refillOrders(); }
    save(); render();
    sayC('שָׁתַלְתָּ! בְּעוֹד דַּקָּה זֶה יִגְדַּל. בֵּינְתַיִם – יֵשׁ הַזְמָנוֹת!');
    toast(`🌱 ${T('בְּעוֹד דַּקָּה זֶה יִגְדַּל!')}`);
    return true;
  }

  /* ---------- לחיצות ---------- */
  const ACT = {
    home() { try { host.home(); } catch {} },
    help() { try { host.help && host.help(); } catch {} },
    nav(d) {
      const v = d.v;
      if (ui.place || ui.move) { ui.place = null; ui.move = null; render(); }
      if (v === 'city') { closeSheet(); render(); return; }
      if (ui.sheet === v) { closeSheet(); render(); return; }
      openSheet(v);
    },
    close() { closeSheet(); render(); },
    cancel() { ui.place = null; ui.move = null; render(); },
    confirm() { confirmPlace(); },
    rotate() { rotateGhost(); },
    rotnow(d) { const kind = d.k[0], k = +d.k.slice(1); startMove(kind, k); rotateGhost(); },
    move(d) { startMove(d.k[0], +d.k.slice(1)); },
    pick(d) {
      const bi = S().b.findIndex(b => b.t === d.t);
      if (bi >= 0 && BLD[d.t] && !BLD[d.t].many && canBuild(d.t) === 'built') { openSheet('card', bi); return; }
      const th = ui.tileHint, D = BLD[d.t] || (DECO[d.t] && { w: 1, d: 1 });
      if (th && D && !D.site && canBuild(d.t) === 'ok' && fits(th[0], th[1], D.w, D.d)) { ui.tileHint = null; build(d.t, th[0], th[1]); return; }
      startPlace(d.t);
    },
    tile(d) {
      const [i, j] = d.t.split(',').map(Number);
      if (ui.place || ui.move) { pickTile(i, j); return; }
      if (S().ob < 99) return;
      const k = plotOf(i, j);
      if (!land.has(k)) { const st = plotState(k); if (st && st.adj) { openSheet('land', k); return; } toast(T('הָאֲדָמָה הַזֹּאת עוֹד בָּעֲרָפֶל. קֹדֶם פּוֹתְחִים אֶת הַחֶלְקָה הַקְּרוֹבָה 🗺️')); return; }
      if (blocked(i, j) || occupied().has(i + ',' + j)) return;
      ui.tileHint = [i, j]; openSheet('build');
    },
    spot(d) { const [i, j] = d.t.split(',').map(Number); if (ui.place) pickTile(i, j, true); },
    bld(d, el) {
      const s = S(), k = +d.b, b = s.b[k]; if (!b) return;
      if (ui.place || ui.move) return;
      if (s.ob === 3 && b.t === 'bakery') { play(k); return; }
      if (s.ob < 99 && s.ob !== 6 && !(s.ob >= 4)) return;
      if (b.t === 'bed' && !b.crop && s.ob === 6) { plantBed(k); return; }
      if (ripe(b)) { harvest(k); return; }
      if ((b.t === 'field' || b.t === 'bed') && !b.crop) { openSheet('plant', k); if (kids) sayC('מָה נִשְׁתֹּל?'); return; }
      if (b.t === 'house') { const R = resOf(b.r), o = s.ord.find(x => x.r === b.r); mapBubble(el, `<b>${T(R.n)}:</b> ${T(o ? (kids ? askLine(o) : orderNote(o)) : pick(CHAT))}`); }
      openSheet('card', k);
      if (kids) { const D = BLD[b.t]; if (D && D.g) sayC(`${D.n}. ${D.verb}?`); }
    },
    peek(d) { const o = S().ord[+d.k]; if (!o) return; if (ui.peek.has(o)) ui.peek.delete(o); else ui.peek.add(o); renderSheet(); },
    goto(d) { ui.tried = true; const k = +d.k, b = S().b[k]; closeSheet(); render(); const el = root.querySelector(`[data-b="${k}"]`); if (el) flyCam(toWorld(...(r => [r.left + r.width / 2, r.top + r.height / 2])(el.getBoundingClientRect()))); setTimeout(() => { if (!b) return; if ((b.t === 'field' || b.t === 'bed') && !b.crop) openSheet('plant', k); else openSheet('card', k); }, 480); },
    card(d) { openSheet('card', +d.k); },
    play(d) { play(+d.k); },
    deliver(d, el) { deliver(+d.k, el); },
    upgrade(d) { upgrade(+d.k); },
    harvest(d) { const k = +d.k; closeSheet(); harvest(k); render(); },
    toplant(d) { openSheet('plant', +d.k); },
    plant(d) { plant(ui.card, d.k); },
    water(d) { water(+d.k); },
    land(d) { openSheet('land', d.k); if (kids) { const st = plotState(d.k); sayC(st && st.lvOk ? 'אֲדָמָה חֲדָשָׁה! לִפְתֹּחַ?' : 'הָאֲדָמָה הַזֹּאת נִפְתַּחַת בְּרָמָה גְּבוֹהָה יוֹתֵר.'); } },
    unlock(d) { unlock(d.k); },
    chop(d) { chop(d.k); },
    color(d) { const b = S().b[ui.card]; if (!b) return; b.c = +d.k; save(); renderMap(); renderSheet(); sfx('pop'); },
    walker(d, el) { const R = resOf(+d.r), line = pick(CHAT); sfx('pop'); mapBubble(el, `<b>${T(R.n)}:</b> ${T(line)}`); sayT(line); el.classList.remove('cy-jump'); void el.getBBox(); el.classList.add('cy-jump'); },
    chat(d, el) { const R = resOf(+d.r), o = S().ord.find(x => x.r === +d.r), line = o ? (kids ? askLine(o) : orderNote(o)) : pick(CHAT); sfx('pop'); sayT(line); el.classList.add('cy-bump'); setTimeout(() => el.classList.remove('cy-bump'), 400); if (!kids) toast(`${faceSVG(R, 28)} <b>${T(R.n)}:</b> ${T(line)}`); },
    'speak-order'(d) { const o = S().ord[+d.k]; if (o && kids) sayC(wantSay(o)); },   // כיתה ב׳ ומעלה: את הפתק קוראים לבד
    'speak-stock'(d) { const n = S().inv[d.p] || 0; sayI(n ? `יֵשׁ לְךָ ${prodPhrase(d.p, n)}.` : `אֵין ${PROD[d.p].n} בַּמַּחְסָן.`); },
    tree(d, el) {
      sfx('whoosh'); const r = el.getBoundingClientRect(), rr = root.getBoundingClientRect(); const b = document.createElement('span'); b.className = 'cy-bird'; b.innerHTML = '<svg viewBox="0 0 30 16" width="30" height="16"><path d="M2 12 q6 -9 13 -2 q7 -7 13 2" stroke="#2b1838" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'; b.style.left = (r.left - rr.left + r.width / 2) + 'px'; b.style.top = (r.top - rr.top) + 'px'; root.appendChild(b); setTimeout(() => b.remove(), 2200);
      if (S().ob >= 99) openSheet('tree', d.k);
    },
    deco(d) { if (S().ob >= 99) openSheet('deco', +d.k); },
    site() { const s = S(); if (s.lv >= 10) startPlace('luna'); else { toast(`🎡 ${T('כָּאן יִבָּנֶה לוּנָה פַּארְק! נִפְתָּח בְּרָמָה 10.')}`); sayT('יוֹם אֶחָד – לוּנָה פַּארְק!'); } },
    goals() { const s = S(), gs = GOALS[s.lv] || []; sayI(gs.filter((g, k) => !s.gd[k]).map(g => g.x).join('. ')); ui.tasksOpen = !ui.tasksOpen; renderGoals(); },
    tasks() { ui.tasksOpen = !ui.tasksOpen; renderGoals(); if (kids) { const s = S(), gs = GOALS[s.lv] || []; sayC(gs.filter((g, k) => !s.gd[k]).map(g => g.x).join('. ')); } },
    goal(d) { const g = (GOALS[S().lv] || [])[+d.k]; if (g) sayT(g.x); },
    next() { const tg = target(); if (!tg) return; if (tg.msg) { ui.nextSaid = tg.msg; ui.nextAt = Date.now(); sayC(tg.msg); } if (tg.el && worldEl.contains(tg.el)) { ui.scrolledFor = ''; reveal(tg.el, true); } ui.lastTap = 0; hint(); },
    zoom(d) { if (d.k === 'in') zoomAt(cam.z * 1.3); else if (d.k === 'out') zoomAt(cam.z / 1.3); else { const c = P(4.5 + O, 4.5 + O); flyCam(c, defaultZoom()); } },
    pill(d) {
      const s = S(), k = d.k;
      if (k === 'br') sayI(`יֵשׁ לְךָ ${s.br} לְבֵנִים. בּוֹנִים אִתָּן בָּתִּים.`);
      if (k === 'co') sayI(`יֵשׁ לְךָ ${safeNum(() => host.coins())} מַטְבְּעוֹת.`);
      if (k === 'tk') sayI(`יֵשׁ לְךָ ${safeNum(() => host.tickets())} כַּרְטִיסִים.`);
      if (!kids) toast(k === 'br' ? T('🧱 לְבֵנִים – מְקַבְּלִים עַל הַזְמָנוֹת, וּבוֹנִים אִתָּן') : k === 'co' ? T('🪙 מַטְבְּעוֹת – מְשֻׁתָּפִים לְכָל הַמִּשְׂחָקִים. קוֹנִים בָּהֶם קִשּׁוּטִים וּזְרָעִים') : T('🎟️ כַּרְטִיסִים – פְּרָסִים אֲמִתִּיִּים מֵהַהוֹרִים, עַד 3 בַּיּוֹם'));
    },
    'ob-plot'() { obPlot(); },
    'ob-fix'() { obFix(); },
  };
  function onClickCapture(e) { if (ui.dragged && e.target.closest && e.target.closest('.cy-view')) { e.stopPropagation(); e.preventDefault(); ui.dragged = false; } }
  function onClick(e) {
    let el = e.target.closest('[data-act]');
    // במצב בנייה/הזזה: נגיעה בעץ, בבית או בשלט = בחירת המשבצת שמתחתיו
    if (el && (ui.place || ui.move) && worldEl && worldEl.contains(el) && !['confirm', 'spot'].includes(el.dataset.act)) el = null;
    if (el && root.contains(el)) {
      if (el.closest('.cy-game')) return;
      ui.lastTap = Date.now();
      const act = el.dataset.act;
      if (!['walker', 'tree', 'chat', 'speak-order', 'pill', 'next'].includes(act)) sfx('tap');
      if (kids && el.dataset.say && !['chat'].includes(act)) sayI(el.dataset.say);
      const f = ACT[act]; if (f) f(el.dataset, el);
      return;
    }
    // נגיעה בקרקע: מחשבים איזו משבצת
    if (e.target.closest && e.target.closest('.cy-view') && !ui.game) {
      ui.lastTap = Date.now();
      const [wx, wy] = toWorld(e.clientX, e.clientY), [i, j] = tileAt(wx, wy);
      if (i < 0 || j < 0 || i >= N || j >= N) return;
      ACT.tile({ t: `${i},${j}` });
    }
  }

  /* ---------- כניסה ויציאה ---------- */
  function tick() {
    if (!root) return;
    rollDay();
    if (!ui.game && farmSig() !== ui.sig) { renderMap(); hint(); }
    // 🔎 בפתק ההזמנה: נפתח אחרי 15 שניות על הדף (בלי לבנות את הדף מחדש)
    if (ui.sheet === 'orders' && Date.now() - ui.sheetAt >= 15000) root.querySelectorAll('.cy-sheet .cy-peek[hidden]').forEach(x => { x.hidden = false; });
    // סרגל הצמיחה בכרטיס: מעדכנים במקום (בלי לבנות מחדש – כדי לא "לבלוע" נגיעות)
    if (ui.sheet === 'card') {
      const b = S().b[ui.card], g = root.querySelector('.cy-sheet .cy-grow');
      if (b && g) {
        const end = b.crop ? b.crop.t0 + b.crop.dur : ANIM[b.t] ? b.at : null, dur = b.crop ? b.crop.dur : ANIM[b.t] ? ANIM[b.t].min * MIN : 0;
        if (end == null || now() >= end) renderSheet();
        else { g.querySelector('i').style.width = clamp(100 - (end - now()) / dur * 100, 0, 100).toFixed(1) + '%'; g.querySelector('span').textContent = '⏳ ' + fmtLeft(end - now()); }
      }
    }
  }
  function mount(el) {
    init();
    el.innerHTML = '';   // מה שהמארח השאיר (מסך "טוען...") – העיר ממלאת את כל המסך
    root = document.createElement('div');
    root.className = 'cy' + (kids ? ' cy-gan' : '');
    root.dir = 'rtl';
    el.appendChild(root);
    shell();
    viewEl = root.querySelector('.cy-view'); worldEl = root.querySelector('.cy-world');
    root.addEventListener('click', onClickCapture, true);
    root.addEventListener('click', onClick);
    viewEl.addEventListener('pointerdown', onDown);
    viewEl.addEventListener('pointermove', onMove);
    viewEl.addEventListener('pointerup', onUp);
    viewEl.addEventListener('pointercancel', onUp);
    viewEl.addEventListener('wheel', onWheel, { passive: false });
    viewEl.addEventListener('contextmenu', e => e.preventDefault());
    refillOrders(); save();
    const s0 = S();
    if (s0.cam && Number.isFinite(s0.cam.x)) Object.assign(cam, s0.cam); else homeCam();
    renderTerrain();
    render(); applyCam();
    requestAnimationFrame(() => { applyCam(); render(); });
    resizeH = () => { applyCam(); hint(); };
    window.addEventListener('resize', resizeH);
    handTimer = setInterval(hint, 900);
    tickTimer = setInterval(() => { tick(); const s = S(); if (s.cam == null || Math.abs(s.cam.x - cam.x) + Math.abs(s.cam.y - cam.y) + Math.abs(s.cam.z - cam.z) > .5) { s.cam = { x: Math.round(cam.x), y: Math.round(cam.y), z: Math.round(cam.z * 100) / 100 }; } }, 2000);
    try { host.music && host.music('lobby'); } catch {}
    const s = S();
    if (s.ob === 0) { if (!held()) greet(); }
    else if (s.ob === 1) { s.ob = 0; s.b = s.b.filter(b => b.t !== 'house'); s.nr = 0; render(); }
    else if (s.ob === 6) seedsIntro();
    else if (s.ob >= 99) {
      const rk = s.b.find(ripe);
      if (rk) setTimeout(() => sayT('יֵשׁ יְבוּל מוּכָן! גַּע בּוֹ כְּדֵי לִקְטֹף.'), 600);
      else if (kids) setTimeout(() => sayC('שָׁלוֹם! בּוֹא נִרְאֶה מָה קוֹרֶה בָּעִיר.'), 400);
    }
    log('city_open', { lv: s.lv });
    if (typeof window !== 'undefined') {
      const tileXY = (i, j) => { const [x, y] = P(i + .5, j + .5), v = vsize(); return [v.l + v.w / 2 + (x - cam.x) * cam.z, v.t + v.h / 2 + (y - cam.y) * cam.z]; };
      window.__city = {
        state: () => host.state(),
        play: b => play(b),
        finishGame: score => { if (!ui.game) return false; ui.game.finish(score); return true; },
        closeGame: () => { const b = root.querySelector('.cy-game [data-g=close]'); if (b) { b.click(); return true; } return false; },
        deliver: k => deliver(k),
        build: (t, tile, rot) => { const [i, j] = tile == null ? [null, null] : Array.isArray(tile) ? tile : String(tile).split(',').map(Number); if (i == null && BLD[t] && !BLD[t].site) { const a = nearest(BLD[t].w, BLD[t].d, 4 + O, 4 + O, occupied()); if (!a) return Promise.resolve(false); return build(t, a[0], a[1], { rot }); } if (i == null && DECO[t]) { const a = nearest(1, 1, 4 + O, 4 + O, occupied()); return a ? build(t, a[0], a[1]) : Promise.resolve(false); } return build(t, i, j, { rot }); },
        upgrade: k => upgrade(k),
        harvest: k => harvest(k),
        plant: (k, c) => plant(k, c),
        water: k => water(k),
        unlock: k => unlock(k),
        chop: id => chop(id),
        move: (k, i, j, rot) => { startMove('b', k); ui.move.at = [i, j]; ui.move.rot = rot ? 1 : 0; confirmPlace(); return !ui.move && S().b[k].i === i && S().b[k].j === j; },
        skipIntro: () => { const s = S(); if (s.ob >= 99) return; if (!s.b.some(b => b.t === 'house')) s.b.push({ t: 'house', i: 1 + O, j: 1 + O, r: s.nr++, c: RES[0].col }); if (!s.b.some(b => b.t === 'bakery')) s.b.push({ t: 'bakery', i: 4 + O, j: O }); s.ob = 99; s.ord = []; refillOrders(); save(); closeSheet(); root.querySelectorAll('.cy-modal').forEach(m => m.remove()); ui.modal = 0; render(); },
        give: (o = {}) => { const s = S(); if (o.br) s.br += o.br; if (o.xp) s.xp += o.xp; for (const [p, n] of Object.entries(o.inv || {})) s.inv[p] = (s.inv[p] || 0) + n; save(); return progress(); },
        ui: () => ({ sheet: ui.sheet, place: ui.place && ui.place.t, move: !!ui.move, game: !!ui.game, modal: ui.modal, next: (root.querySelector('.cy-next:not([hidden]) .cy-nextt') || {}).textContent || '' }),
        render: () => render(),
        /** ⏩ מריץ את השעון קדימה (בדיקות): צמיחה, בעלי חיים */
        ff: ms => { clockOff += ms; tick(); render(); return now(); },
        now: () => now(),
        cam: () => ({ ...cam }),
        setCam: c => { Object.assign(cam, c); applyCam(); },
        pan: (dx, dy) => { cam.x += dx / cam.z; cam.y += dy / cam.z; applyCam(); },
        zoom: f => zoomAt(cam.z * f),
        reveal: el => reveal(typeof el === 'string' ? root.querySelector(el) : el),
        tileXY,
        lvl: g => S().sk[g], start: () => ({ ...SKILL_START }),
        land: () => [...land], plotState: k => plotState(k),
        nodes: () => root.querySelectorAll('*').length,
        makeOrder: r => makeOrder(r ?? 0), orderNote: o => orderNote(o),
      };
    }
  }
  /** 🧭 המארח מראה סיור "מָה זֶה מָה" – העיר שותקת והיד נחה עד שהוא נגמר */
  function held() { try { return !!(host.paused && host.paused()); } catch { return false; } }
  function greet() { if (S().ob === 0) sayC('הָעֵמֶק רֵיק. גַּע בַּמִּגְרָשׁ הַצָּהֹב, וּנְבַנֶּה אֶת הַבַּיִת הָרִאשׁוֹן!'); }
  function resume() { if (!root) return; ui.lastTap = 0; ui.nextAt = 0; greet(); hint(); }
  function unmount() {
    if (ui.game) { try { ui.game.destroy(); } catch {} ui.game = null; }
    clearInterval(handTimer); clearInterval(tickTimer); cancelAnimationFrame(anim); cancelAnimationFrame(inertia); cancelAnimationFrame(raf);
    if (resizeH) window.removeEventListener('resize', resizeH);
    try { const s = S(); s.cam = { x: Math.round(cam.x), y: Math.round(cam.y), z: Math.round(cam.z * 100) / 100 }; save(); } catch {}
    if (root) { root.removeEventListener('click', onClick); root.removeEventListener('click', onClickCapture, true); root.remove(); }
    root = null; viewEl = null; worldEl = null;
    try { if (window.__city) delete window.__city; } catch {}
  }
  return { mount, unmount, resume };
}
