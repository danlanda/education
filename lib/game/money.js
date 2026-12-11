/* 💰 חינוך פיננסי בקטן – עם המטבעות האמיתיים של המשחק.
   גור (כיתה ג'): 🍦 דוכן ארטיקים בחוף (פעם ביום: קונים סחורה, קובעים מחיר, קוראים את העיתון, מחשבים רווח)
                 + 🏦 בנק (כל מטבע שנשאר שבוע שלם – גדל ב־10%).
   ינאי (גן):    🐷 חזיר חיסכון (מה שנשאר עד מחר – מכפיל את עצמו) + 🛒 מכולת (משלמים בדיוק, צריך או רוצה).
   כאן רק החוקים והמספרים. המסכים – ב־engine.js. */

/* ---------- 🍦 הדוכן ---------- */
export const OPEN_COST = 40;          // השקעה ראשונה: פותחים את הדוכן
export const POP_COST = 2;            // כמה עולה ארטיק אחד מהספק
export const SIGN_COST = 3;           // שלט פרסום ליום אחד
export const PRICES = [3, 4, 5, 6, 7];
const SHARE = { 3: 1, 4: .9, 5: .7, 6: .5, 7: .3 };   // מכמה מהאנשים שעוברים ליד – קונים, לפי המחיר
export const BASE = 12;               // כמה אנשים עוברים ליד הדוכן ביום רגיל
export const FRIDGE = [
  { cap: 15, name: 'מְקָרֵר קָטָן' },
  { cap: 25, name: 'מְקָרֵר בֵּינוֹנִי', price: 60 },
  { cap: 35, name: 'מְקָרֵר גָּדוֹל', price: 120 },
];
export const WEATHER = [
  { id: 'cold', e: '🌧️', k: .4, w: 15, head: 'גֶּשֶׁם וָקֹר בַּחוֹף', body: 'מָחָר יֵרֵד גֶּשֶׁם וְיִהְיֶה קַר. רַק מְעַטִּים יָבוֹאוּ לַיָּם.' },
  { id: 'cloud', e: '☁️', k: .7, w: 20, head: 'יוֹם מְעֻנָּן', body: 'מָחָר יִהְיוּ עֲנָנִים בַּשָּׁמַיִם. קְצָת אֲנָשִׁים יָבוֹאוּ לַחוֹף.' },
  { id: 'nice', e: '🌤️', k: 1, w: 30, head: 'יוֹם נָעִים בַּחוֹף', body: 'מָחָר יִהְיֶה נָעִים – לֹא חַם וְלֹא קַר. יָבוֹאוּ אֲנָשִׁים כָּרָגִיל.' },
  { id: 'hot', e: '☀️', k: 1.4, w: 25, head: 'חַם מְאוֹד!', body: 'מָחָר יִהְיֶה חַם מְאוֹד. הַרְבֵּה אֲנָשִׁים יָבוֹאוּ לְהִתְקָרֵר בַּיָּם.' },
  { id: 'fest', e: '🎉', k: 1.8, w: 10, head: 'מוֹפָע גָּדוֹל עַל הַחוֹף!', body: 'מָחָר חַם, וְיֵשׁ מוֹפָע מוּזִיקָה עַל הַחוֹף. הָמוֹן אֲנָשִׁים יָבוֹאוּ!' },
];
/* עוד ידיעה קטנה בעיתון – רק בשביל הכיף (ותרגול קריאה) */
export const NEWS = [
  'דּוֹלְפִין נִרְאָה קוֹפֵץ לְיַד הַחוֹף. הַמַּצִּילִים צִלְּמוּ אוֹתוֹ.',
  'יֶלֶד בָּנָה אַרְמוֹן חוֹל בְּגֹבַהּ שֶׁל מֶטֶר שָׁלֵם!',
  'הַסִּפְרִיָּה שֶׁל הָעִיר פּוֹתַחַת פִּנַּת קְרִיאָה עַל הַחוֹף.',
  'נִמְצְאוּ בֵּיצִים שֶׁל צַב יָם בַּחוֹל. אָסוּר לָגַעַת!',
  'מָחָר יֵשׁ תַּחֲרוּת עֲפִיפוֹנִים לִילָדִים.',
  'הַמַּצִּילִים מַזְכִּירִים: שׂוֹחִים רַק לְיַד הַמַּצִּיל.',
  'שְׁנֵי דּוּכָנִים חֲדָשִׁים נִפְתְּחוּ בַּטַּיֶּלֶת – יֵשׁ תַּחֲרוּת!',
  'חֲנוּת הַגְּלִידָה בָּעִיר הֶעֶלְתָה מְחִירִים. אוּלַי יוֹתֵר אֲנָשִׁים יָבוֹאוּ אֵלֶיךָ?',
];

/* מספר "אקראי" קבוע לכל יום – אותו עיתון ואותה תוצאה גם אם נכנסים שוב */
export function seeded(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
export function dayNews(day) {
  const r = seeded('beach' + day), tot = WEATHER.reduce((a, w) => a + w.w, 0);
  let x = r() * tot, w = WEATHER[0];
  for (const it of WEATHER) { if (x < it.w) { w = it; break; } x -= it.w; }
  return { w, news: NEWS[Math.floor(r() * NEWS.length)], luck: .9 + r() * .2 };
}
export function bizState(S) {
  const B = S.biz = S.biz || {};
  if (!B.log) B.log = [];          // [{d, w, stock, price, sign, sold, profit}]
  if (B.fridge == null) B.fridge = 0;
  if (!B.total) B.total = 0;
  return B;
}
export const capOf = B => FRIDGE[B.fridge || 0].cap;
/** יום אחד בדוכן. stock = כמה ארטיקים קנה, price = מחיר, sign = שלט */
export function simulate({ w, luck = 1 }, stock, price, sign) {
  const passers = Math.round(BASE * w.k * (sign ? 1.3 : 1) * luck);
  const wanted = Math.round(passers * (SHARE[price] ?? .5));
  const sold = Math.min(stock, wanted), left = stock - sold;
  const revenue = sold * price, cost = stock * POP_COST + (sign ? SIGN_COST : 0);
  return { passers, wanted, sold, left, missed: Math.max(0, wanted - stock), revenue, cost, profit: revenue - cost };
}
/** השיעור של היום – משפט אחד שמסביר מה קרה ולמה */
export function bizTip(r, price, w) {
  if (r.profit < 0 && r.left >= 3) return `הַיּוֹם הִפְסַדְתָּ: נִשְׁאֲרוּ ${r.left} אַרְטִיקִים שֶׁנָּמַסּוּ. בְּיוֹם ${w.k < 1 ? 'קַר' : 'כָּזֶה'} כְּדַאי לִקְנוֹת פָּחוֹת.`;
  if (r.profit < 0) return 'הַיּוֹם הִפְסַדְתָּ – זֶה קוֹרֶה לְכָל עֵסֶק. מָה הָיִיתָ עוֹשֶׂה אַחֶרֶת?';
  if (price >= 7 && r.sold < r.passers / 2) return 'הַמְּחִיר הָיָה גָּבוֹהַּ, וְרַק מְעַטִּים קָנוּ. מְחִיר נָמוּךְ יוֹתֵר מֵבִיא יוֹתֵר קוֹנִים.';
  if (r.missed >= 3 && price <= 3) return `הָאַרְטִיקִים נִגְמְרוּ מַהֵר! כְּשֶׁכֻּלָּם קוֹנִים – אוּלַי אֶפְשָׁר לְבַקֵּשׁ מְחִיר קְצָת יוֹתֵר גָּבוֹהַּ?`;
  if (r.missed >= 3) return `הָאַרְטִיקִים נִגְמְרוּ, וְעוֹד ${r.missed} קוֹנִים הָלְכוּ בְּלִי כְּלוּם. אוּלַי לִקְנוֹת יוֹתֵר – אוֹ מְקָרֵר גָּדוֹל יוֹתֵר?`;
  if (r.left >= 4) return `נִשְׁאֲרוּ ${r.left} אַרְטִיקִים שֶׁנָּמַסּוּ. הָרֶוַח הָיָה יָכוֹל לִהְיוֹת גָּדוֹל יוֹתֵר אִם הָיִיתָ קוֹנֶה פָּחוֹת.`;
  return 'יוֹם מְצֻיָּן! קָנִיתָ כִּמְעַט בְּדִיּוּק כַּמָּה שֶׁצָּרִיךְ.';
}

/* ---------- 🏦 הבנק ---------- */
export const BANK_RATE = .1;          // 10% לשבוע
export const BANK_CAP = 30;           // לא יותר מ־30 מטבעות ריבית בשבוע (כדי לא לשבור את החנות)
export const WEEK = 7 * 864e5;
/* כל הפקדה היא "ערימה" עם תאריך. ערימה שנשארה 7 ימים – גדלה ב־10% ומתחילה שבוע חדש.
   משיכה לוקחת קודם מהערימות החדשות – כך הכסף הוותיק ממשיך לצמוח. */
export function bankState(S) {
  const B = S.bank = S.bank || {};
  if (!B.lots) B.lots = [];
  if (!B.hist) B.hist = [];          // [[זמן, יתרה]] – בשביל הגרף
  if (!B.earned) B.earned = 0;
  return B;
}
export const bankBal = B => B.lots.reduce((a, l) => a + l.n, 0);
const note = (B, now) => { B.hist.push([now, bankBal(B)]); if (B.hist.length > 30) B.hist = B.hist.slice(-30); };
const interest = n => n >= 5 ? Math.max(1, Math.round(n * BANK_RATE)) : 0;   // 10%, ומטבע אחד לפחות על 5 ומעלה
export function bankTick(B, now = Date.now()) {
  let paid = 0;
  for (let guard = 0; guard < 200; guard++) {
    const l = B.lots.filter(x => x.t + WEEK <= now).sort((a, b) => a.t - b.t)[0];
    if (!l) break;
    const m = l.t + WEEK, wi = Math.floor(m / WEEK);
    if (!B.cap || B.cap.w !== wi) B.cap = { w: wi, n: 0 };       // תקרה לכל שבוע
    const i = Math.min(interest(l.n), BANK_CAP - B.cap.n);
    if (i > 0) { l.n += i; B.cap.n += i; paid += i; }
    l.t = m;
  }
  if (paid) { B.earned += paid; note(B, now); }
  return paid;
}
export function bankDeposit(B, n, now = Date.now()) { if (n <= 0) return; B.lots.push({ n, t: now }); note(B, now); }
export function bankWithdraw(B, n, now = Date.now()) {
  let left = Math.min(n, bankBal(B)), got = 0;
  B.lots.sort((a, b) => a.t - b.t);
  for (let i = B.lots.length - 1; i >= 0 && left > 0; i--) { const take = Math.min(left, B.lots[i].n); B.lots[i].n -= take; left -= take; got += take; }
  B.lots = B.lots.filter(l => l.n > 0); note(B, now);
  return got;
}
/** מתי הריבית הבאה, וכמה בערך */
export function bankNext(B, now = Date.now()) {
  if (!B.lots.length) return null;
  const t = Math.min(...B.lots.map(l => l.t)) + WEEK, lots = B.lots.filter(l => l.t + WEEK <= t + 1);
  return { days: Math.max(0, Math.ceil((t - now) / 864e5)), n: Math.min(BANK_CAP, lots.reduce((a, l) => a + interest(l.n), 0)) };
}

/* ---------- 🐷 חזיר החיסכון (ינאי) ---------- */
export const PIG_MAX = 5;             // עד 5 מטבעות ביום – ומחר הם מוכפלים
export function pigState(S) { const P = S.piggy = S.piggy || {}; if (!P.bal) P.bal = 0; if (!P.add) P.add = 0; return P; }
/** יום חדש: מה ששמנו אתמול (ולא הוצאנו) – מוכפל */
export function pigTick(P, today) {
  if (P.add > 0 && P.addD && P.addD !== today) { const b = P.add; P.bal += b * 2; P.add = 0; P.addD = ''; P.got = (P.got || 0) + b; return b; }
  return 0;
}

/* ---------- 🛒 המכולת (ינאי) ---------- */
const NUMW = ['', 'מַטְבֵּעַ אֶחָד', 'שְׁנֵי מַטְבְּעוֹת', 'שְׁלוֹשָׁה מַטְבְּעוֹת', 'אַרְבָּעָה מַטְבְּעוֹת', 'חֲמִשָּׁה מַטְבְּעוֹת', 'שִׁשָּׁה מַטְבְּעוֹת', 'שִׁבְעָה מַטְבְּעוֹת', 'שְׁמוֹנָה מַטְבְּעוֹת'];
export const coinsWord = n => NUMW[n] || String(n);
export const SHOP_ITEMS = [   // [שם, אימוג'י, נקבה?]
  ['לֶחֶם', '🍞', 0], ['חָלָב', '🥛', 0], ['תַּפּוּחַ', '🍎', 0], ['בָּנָנָה', '🍌', 1], ['גְּלִידָה', '🍦', 1], ['עוּגִיָּה', '🍪', 1],
  ['גְּבִינָה', '🧀', 1], ['אֲבַטִּיחַ', '🍉', 0], ['גֶּזֶר', '🥕', 0], ['סֻכָּרִיָּה', '🍭', 1], ['כַּדּוּר', '⚽', 0], ['בָּלוֹן', '🎈', 0],
];
export const NEED_WANT = [   // [צריך, רוצה]
  [['🍞', 'לֶחֶם'], ['🍭', 'סֻכָּרִיָּה']], [['🥛', 'חָלָב'], ['🎈', 'בָּלוֹן']], [['🪥', 'מִבְרֶשֶׁת שִׁנַּיִם'], ['🧸', 'עוֹד דֻּבִּי']],
  [['💧', 'מַיִם'], ['🥤', 'מַשְׁקֶה מָתוֹק']], [['👟', 'נַעֲלַיִם'], ['🎮', 'מִשְׂחַק מַחְשֵׁב']], [['🧥', 'מְעִיל לַחֹרֶף'], ['👑', 'כֶּתֶר שֶׁל מֶלֶךְ']],
];
export const ML = {
  shopHi: 'בָּרוּךְ הַבָּא לַמַּכֹּלֶת! הַיּוֹם אַתָּה הַקּוֹנֶה.',
  buy: (it, n) => `${it[0]} ${it[2] ? 'עוֹלָה' : 'עוֹלֶה'} ${coinsWord(n)}. שִׂים עַל הַדֶּלְפֵּק ${coinsWord(n)}, וְלַחַץ עַל הַכַּפְתּוֹר הַיָּרֹק.`,
  few: 'עוֹד לֹא מַסְפִּיק. צָרִיךְ לָשִׂים עוֹד מַטְבְּעוֹת.',
  many: 'יֵשׁ יוֹתֵר מִדַּי מַטְבְּעוֹת. תּוֹרִיד קְצָת.',
  paid: 'שִׁלַּמְתָּ בְּדִיּוּק! תּוֹדָה רַבָּה!',
  needQ: 'מָה צָרִיךְ בֶּאֱמֶת – וּמָה סְתָם רוֹצִים? גַּע בְּמָה שֶׁצָּרִיךְ בֶּאֱמֶת.',
  needOk: 'נָכוֹן! בְּלִי זֶה קָשֶׁה. אֶת הַשֵּׁנִי סְתָם רוֹצִים – וְזֶה בְּסֵדֶר לִפְעָמִים.',
  needNo: 'הַמְמ… אֶפְשָׁר לְהִסְתַּדֵּר בְּלִי זֶה. מָה בֶּאֱמֶת צָרִיךְ?',
  pigHi: 'זֶה חֲזִיר הַחִסָּכוֹן! שִׂים בּוֹ מַטְבְּעוֹת. אִם תְּחַכֶּה עַד מָחָר – הֵם יַכְפִּילוּ אֶת עַצְמָם!',
  pigIn: 'יוֹפִי! עַכְשָׁיו מְחַכִּים עַד מָחָר.',
  pigMax: 'הַיּוֹם אֶפְשָׁר לָשִׂים עַד חֲמִשָּׁה מַטְבְּעוֹת. מָחָר אֶפְשָׁר עוֹד!',
  pigDouble: 'הִנֵּה! חִכִּיתָ – וְהַמַּטְבְּעוֹת הִכְפִּילוּ אֶת עַצְמָם!',
  pigWarn: 'אִם תּוֹצִיא עַכְשָׁיו – לֹא יִהְיֶה כֶּפֶל מָחָר. לְהוֹצִיא בְּכָל זֹאת?',
  pigOut: 'לָקַחְתָּ אֶת הַמַּטְבְּעוֹת מֵהַחֲזִיר.',
  pigEmpty: 'אֵין לְךָ מַטְבְּעוֹת לָשִׂים. אֶפְשָׁר לְהַרְוִיחַ עוֹד בַּמִּשְׂחָקִים!',
  pigWait: 'הַחֲזִיר שׁוֹמֵר עַל הַמַּטְבְּעוֹת. מָחָר הֵם יַכְפִּילוּ אֶת עַצְמָם!',
};
/** כל המשפטים שהקריין אומר בגן (לרשימת ההקראה המותרת בשרת) */
export function moneyKidLines() {
  const out = new Set(Object.values(ML).filter(v => typeof v === 'string'));
  for (const it of SHOP_ITEMS) for (let n = 1; n <= 8; n++) out.add(ML.buy(it, n));
  for (let n = 1; n <= 10; n++) out.add(coinsWord(n));
  return out;
}
