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

/* 📅 חגים וחופשות – לפי הלוח העברי האמיתי (כמו בחיים: בחנוכה ובפסח יש חופש, ביום כיפור החוף ריק) */
const HEB = new Map();
function hebDate(d) {
  const key = d.toDateString(); if (HEB.has(key)) return HEB.get(key);
  let v = null;
  try { const p = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d); v = { day: +p.find(x => x.type === 'day').value, month: p.find(x => x.type === 'month').value }; } catch (e) {}
  HEB.set(key, v); return v;
}
const HOLIDAYS = {
  hanukkah: { e: '🕎', k: 1.4, head: 'חֲנֻכָּה שָׂמֵחַ!', body: 'בַּחֲנֻכָּה יֵשׁ חֻפְשָׁה מִבֵּית הַסֵּפֶר, וּמִשְׁפָּחוֹת יוֹצְאוֹת לְטַיֵּל – גַּם לַחוֹף.' },
  purim: { e: '🎭', k: 1.3, head: 'פּוּרִים עַל הַחוֹף', body: 'יְלָדִים בְּתַחְפּוֹשׂוֹת מְטַיְּלִים בַּטַּיֶּלֶת. בְּפוּרִים כֻּלָּם אוֹהֲבִים מַשֶּׁהוּ מָתוֹק!' },
  pesach: { e: '🍷', k: 1.5, head: 'חַג הַפֶּסַח', body: 'חֻפְשַׁת פֶּסַח! הַרְבֵּה מִשְׁפָּחוֹת יוֹצְאוֹת לְטַיֵּל וּלְבַלּוֹת בַּחוֹף.' },
  atzmaut: { e: '🇮🇱', k: 1.8, head: 'יוֹם הָעַצְמָאוּת!', body: 'כֻּלָּם בַּחוּץ: מַנְגָּלִים, דְּגָלִים וּמַטַּס מֵעַל הַיָּם. הַחוֹף יִהְיֶה מָלֵא!' },
  lagbaomer: { e: '🔥', k: 1.2, head: 'לַ"ג בָּעֹמֶר', body: 'בָּעֶרֶב יַדְלִיקוּ מְדוּרוֹת עַל הַחוֹף. אֲנָשִׁים יַגִּיעוּ כְּבָר אַחֲרֵי הַצָּהֳרַיִם.' },
  shavuot: { e: '💦', k: 1.5, head: 'חַג שָׁבוּעוֹת', body: 'בְּשָׁבוּעוֹת מַתִּיזִים מַיִם וְאוֹכְלִים מַאַכְלֵי חָלָב. יוֹם חַם וְשָׂמֵחַ בַּחוֹף!' },
  roshhashana: { e: '🍎', k: 1.3, head: 'רֹאשׁ הַשָּׁנָה', body: 'שָׁנָה טוֹבָה! יֵשׁ חֻפְשָׁה, וְאַחֲרֵי הָאֲרוּחָה הַחֲגִיגִית מִשְׁפָּחוֹת יוֹצְאוֹת לְטַיֵּל.' },
  kippur: { e: '🕍', k: .05, head: 'יוֹם כִּפּוּר', body: 'בְּיוֹם כִּפּוּר כִּמְעַט אַף אֶחָד לֹא בָּא לַחוֹף. הַכְּבִישִׁים רֵיקִים, וְיֵשׁ רַק אוֹפַנַּיִם.' },
  sukkot: { e: '🌿', k: 1.4, head: 'חַג הַסֻּכּוֹת', body: 'חֻפְשַׁת סֻכּוֹת! מִשְׁפָּחוֹת יוֹשְׁבוֹת בַּסֻּכָּה – וְיוֹצְאוֹת לַחוֹף.' },
};
const VACATION = {
  summer: { e: '🏖️', k: 1.3, head: 'הַחֹפֶשׁ הַגָּדוֹל', body: 'אֵין בֵּית סֵפֶר! יְלָדִים בָּאִים לַחוֹף כָּל הַיּוֹם.' },
  pesach: { e: '🎒', k: 1.3, head: 'חֻפְשַׁת פֶּסַח', body: 'אֵין בֵּית סֵפֶר הַשָּׁבוּעַ. יוֹתֵר יְלָדִים בַּחוֹף מִבְּכָל יוֹם רָגִיל.' },
  sukkot: { e: '🎒', k: 1.2, head: 'חֻפְשַׁת סֻכּוֹת', body: 'אֵין בֵּית סֵפֶר בֵּין הַחַגִּים. יוֹתֵר מִשְׁפָּחוֹת בַּחוֹף.' },
};
function calendarEvent(d) {
  const h = hebDate(d), m = d.getMonth();
  if (h) {
    const { day, month } = h, dow = d.getDay();
    if ((month === 'Kislev' && day >= 25) || (month === 'Tevet' && day <= 2)) return { id: 'hanukkah', ...HOLIDAYS.hanukkah };
    if (day === 14 && (month === 'Adar' || month === 'Adar II')) return { id: 'purim', ...HOLIDAYS.purim };
    if (month === 'Nisan' && day >= 15 && day <= 21) return { id: 'pesach', ...HOLIDAYS.pesach };
    if (month === 'Iyar') {   // יום העצמאות: ה' באייר, ומוקדם/נדחה כשהוא נופל ליד שבת
      if ((day === 5 && [0, 2, 3, 4].includes(dow)) || ((day === 4 || day === 3) && dow === 4) || (day === 6 && dow === 2)) return { id: 'atzmaut', ...HOLIDAYS.atzmaut };
      if (day === 18) return { id: 'lagbaomer', ...HOLIDAYS.lagbaomer };
    }
    if (month === 'Sivan' && day === 6) return { id: 'shavuot', ...HOLIDAYS.shavuot };
    if (month === 'Tishri' && day <= 2) return { id: 'roshhashana', ...HOLIDAYS.roshhashana };
    if (month === 'Tishri' && day === 10) return { id: 'kippur', ...HOLIDAYS.kippur };
    if (month === 'Tishri' && day >= 15 && day <= 21) return { id: 'sukkot', ...HOLIDAYS.sukkot };
    if (month === 'Nisan' && day >= 8 && day <= 22) return { id: 'vac_pesach', ...VACATION.pesach };
    if (month === 'Tishri' && day >= 11 && day <= 22) return { id: 'vac_sukkot', ...VACATION.sukkot };
  }
  if (m === 6 || m === 7) return { id: 'vac_summer', ...VACATION.summer };
  return null;
}

/* 🎲 הפתעות בעיר (מהיום השלישי של העסק): זיהום בים, מתחרה, הספק, תיירים... חלק נמשכות כמה ימים */
export const RIVAL = { name: 'הַפִּינְגְּוִין', e: '🐧' };
const SURPRISES = [
  { id: 'pollution', w: 5, days: 2, e: '🛢️', k: .3, head: 'זִהוּם בַּיָּם!', body: 'סְפִינָה שָׁפְכָה נֵפְט לַיָּם. הַחוֹף סָגוּר לְרַחֲצָה לְיוֹמַיִם, וְרַק מְעַטִּים יָבוֹאוּ.', more: 'הַיָּם עֲדַיִן מְזֹהָם. הַיּוֹם הוּא הַיּוֹם הָאַחֲרוֹן שֶׁל הַנִּקּוּי.' },
  { id: 'rival', w: 6, days: 3, e: RIVAL.e, k: 1, head: `דּוּכָן חָדָשׁ: "${RIVAL.name}"`, body: 'דּוּכַן אַרְטִיקִים חָדָשׁ נִפְתַּח מַמָּשׁ לְיָדְךָ! הוּא מוֹכֵר אַרְטִיק בְּ־{p} מַטְבְּעוֹת.', more: `"${RIVAL.name}" עֲדַיִן פָּתוּחַ לְיָדְךָ, וּמוֹכֵר בְּ־{p} מַטְבְּעוֹת.` },
  { id: 'costup', w: 7, e: '🧊', k: 1, cost: 3, head: 'מַחְסוֹר בְּקֶרַח', body: 'לַסַּפָּק נִגְמַר הַקֶּרַח, וְהוּא הֶעֱלָה מְחִיר: הַיּוֹם אַרְטִיק עוֹלֶה לְךָ 3 מַטְבְּעוֹת.' },
  { id: 'sale', w: 6, e: '🏷️', k: 1, cost: 1, head: 'מִבְצָע אֵצֶל הַסַּפָּק!', body: 'הַסַּפָּק עוֹשֶׂה מִבְצָע: הַיּוֹם אַרְטִיק עוֹלֶה לְךָ רַק מַטְבֵּעַ אֶחָד!' },
  { id: 'tourists', w: 5, e: '🚌', k: 1.4, head: 'תַּיָּרִים בַּחוֹף', body: 'שְׁלוֹשָׁה אוֹטוֹבּוּסִים שֶׁל תַּיָּרִים מַגִּיעִים מָחָר לַחוֹף. הֵם רְעֵבִים וּצְמֵאִים!' },
  { id: 'dayoff', w: 5, e: '🎒', k: 1.3, head: 'יוֹם חֹפֶשׁ בְּבָתֵּי הַסֵּפֶר', body: 'מָחָר אֵין לִימּוּדִים, וְהַרְבֵּה יְלָדִים יָבוֹאוּ לַחוֹף עִם הַהוֹרִים.' },
  { id: 'lifeguards', w: 5, e: '🚩', k: .6, head: 'שְׁבִיתַת מַצִּילִים', body: 'הַמַּצִּילִים שׁוֹבְתִים, וְאָסוּר לְהִכָּנֵס לַמַּיִם. פָּחוֹת אֲנָשִׁים יָבוֹאוּ.' },
];
const dayStr = (d, back) => new Date(d.getTime() - back * 864e5).toDateString();
/** הפתעה שהתחילה היום, או שנמשכת מיום קודם. גם: "המתחרה נסגר" ביום שאחרי שסיים */
function surpriseOn(day, allow) {
  if (!allow) return null;
  const d = new Date(day);
  if (isNaN(d)) return null;
  const startOf = ds => { const r = seeded('ev' + ds); if (r() > .35) return null; const tot = SURPRISES.reduce((a, x) => a + x.w, 0); let x = r() * tot; for (const it of SURPRISES) { if (x < it.w) return { ...it, p: 3 + Math.floor(r() * 2) }; x -= it.w; } return null; };
  for (let back = 3; back >= 1; back--) {   // משהו שהתחיל לפני כמה ימים ועדיין נמשך?
    const s = startOf(dayStr(d, back));
    if (s && s.days && back < s.days) return { ...s, cont: true, body: s.more.replace('{p}', s.p), rival: s.id === 'rival' ? s.p : 0 };
  }
  { const s = startOf(dayStr(d, 4)), s1 = startOf(dayStr(d, 3)), s2 = startOf(dayStr(d, 2)), s3 = startOf(dayStr(d, 1));
    if (s && s.id === 'rival' && ![s1, s2, s3].some(x => x && x.days)) return { id: 'rivalgone', e: '🎉', k: 1.15, head: `"${RIVAL.name}" נִסְגַּר!`, body: 'הַדּוּכָן הַמִּתְחָרֶה נִסְגַּר. הַקּוֹנִים שֶׁלּוֹ מְחַפְּשִׂים מֵאֵיפֹה לִקְנוֹת – וְהֵם מַגִּיעִים אֵלֶיךָ!' }; }
  for (let back = 3; back >= 1; back--) { const s = startOf(dayStr(d, back)); if (s && s.days && back < s.days) return null; }
  const s = startOf(day);
  return s ? { ...s, body: s.body.replace('{p}', s.p), rival: s.id === 'rival' ? s.p : 0 } : null;
}

/** העיתון של היום: מזג אוויר + חג/חופשה (מהלוח האמיתי) + הפתעה (מהיום השלישי בעסק) */
export function dayNews(day, { surprises = true } = {}) {
  const r = seeded('beach' + day), d = new Date(day), m = isNaN(d) ? 5 : d.getMonth();
  const season = m <= 1 || m === 11 ? { cold: 25, cloud: 30, nice: 30, hot: 10, fest: 5 } : m >= 5 && m <= 8 ? { cold: 0, cloud: 10, nice: 25, hot: 45, fest: 20 } : null;
  const W = WEATHER.map(w => ({ ...w, w: season ? season[w.id] : w.w })), tot = W.reduce((a, w) => a + w.w, 0);
  let x = r() * tot, w = W[0];
  for (const it of W) { if (x < it.w) { w = it; break; } x -= it.w; }
  const news = NEWS[Math.floor(r() * NEWS.length)], luck = .9 + r() * .2;
  const ev = [];
  const cal = isNaN(d) ? null : calendarEvent(d); if (cal) ev.push(cal);
  const sp = surpriseOn(day, surprises); if (sp) ev.push(sp);
  const k = ev.reduce((a, e) => a * (e.k || 1), 1), cost = ev.find(e => e.cost)?.cost || POP_COST, rival = ev.find(e => e.rival)?.rival || 0;
  return { w, news, luck, ev, k, cost, rival };
}
export function bizState(S) {
  const B = S.biz = S.biz || {};
  if (!B.log) B.log = [];          // [{d, w, stock, price, sign, sold, profit}]
  if (B.fridge == null) B.fridge = 0;
  if (!B.total) B.total = 0;
  return B;
}
export const capOf = B => FRIDGE[B.fridge || 0].cap;
/** יום אחד בדוכן. N = העיתון של היום, stock = כמה ארטיקים קנה, price = מחיר, sign = שלט */
export function simulate(N, stock, price, sign) {
  const { w, luck = 1, k = 1, cost: unit = POP_COST, rival = 0 } = N;
  const passers = Math.round(BASE * w.k * k * (sign ? 1.3 : 1) * luck);
  const base = SHARE[price] ?? .5, rf = !rival ? 1 : price > rival ? .45 : price === rival ? .75 : 1.1;
  const wanted = Math.round(passers * Math.min(1, base * rf)), toRival = rival ? Math.max(0, Math.round(passers * base) - wanted) : 0;
  const sold = Math.min(stock, wanted), left = stock - sold;
  const revenue = sold * price, cost = stock * unit + (sign ? SIGN_COST : 0);
  return { passers, wanted, sold, left, missed: Math.max(0, wanted - stock), toRival, revenue, cost, profit: revenue - cost, unit };
}
/** השיעור של היום – משפט אחד שמסביר מה קרה ולמה. ev = מזהי האירועים של היום */
export function bizTip(r, price, w, ev = [], rival = 0, cap = 15) {
  const has = id => ev.includes(id);
  if (!r.cost && !r.sold) return 'סָגַרְתָּ אֶת הַדּוּכָן הַיּוֹם – לֹא הִרְוַחְתָּ וְלֹא הִפְסַדְתָּ. לִפְעָמִים זֹאת הַהַחְלָטָה הַנְּכוֹנָה!';
  if ((has('pollution') || has('kippur')) && (r.profit < 0 || r.left >= 3)) return 'כְּשֶׁכִּמְעַט אַף אֶחָד לֹא בָּא לַחוֹף – עָדִיף לִקְנוֹת מְעַט, אוֹ לֹא לִפְתֹּחַ בִּכְלָל. גַּם זֹאת הַחְלָטָה שֶׁל אִישׁ עֲסָקִים!';
  if (rival && price > rival && r.toRival >= 2) return `"${RIVAL.name}" מָכַר בְּ־${rival}, וְ־${r.toRival} קוֹנִים הָלְכוּ אֵלָיו. כְּשֶׁיֵּשׁ מִתְחָרֶה – מְחִיר נָמוּךְ יוֹתֵר מַחְזִיר אֶת הַקּוֹנִים.`;
  if (rival && price < rival && r.profit > 0) return 'מָכַרְתָּ בְּזוֹל יוֹתֵר מֵהַמִּתְחָרֶה – וְהַקּוֹנִים בָּחֲרוּ בְּךָ! זֹאת תַּחֲרוּת.';
  if (has('costup') && r.profit <= 5) return 'הַיּוֹם הַסְּחוֹרָה הָיְתָה יְקָרָה, אָז עַל כָּל אַרְטִיק הִרְוַחְתָּ פָּחוֹת. כְּשֶׁהַהוֹצָאוֹת עוֹלוֹת – הָרֶוַח קָטֵן.';
  if (has('sale') && r.profit > 0 && r.left <= 2) return 'קָנִיתָ סְחוֹרָה בְּמִבְצָע – כְּשֶׁהַהוֹצָאָה קְטַנָּה, הָרֶוַח גָּדוֹל!';
  if (ev.some(e => /^vac_|hanukkah|pesach|sukkot|atzmaut|shavuot|tourists|dayoff/.test(e)) && r.missed >= 3) return 'בְּחַגִּים וּבַחֻפְשׁוֹת בָּאִים הָמוֹן אֲנָשִׁים. בַּפַּעַם הַבָּאָה – כְּדַאי לְהִתְכּוֹנֵן עִם הַרְבֵּה סְחוֹרָה!';
  if (r.profit < 0 && r.left >= 3) return `הַיּוֹם הִפְסַדְתָּ: נִשְׁאֲרוּ ${r.left} אַרְטִיקִים שֶׁנָּמַסּוּ. בְּיוֹם ${w.k < 1 ? 'קַר' : 'כָּזֶה'} כְּדַאי לִקְנוֹת פָּחוֹת.`;
  if (r.profit < 0) return 'הַיּוֹם הִפְסַדְתָּ – זֶה קוֹרֶה לְכָל עֵסֶק. מָה הָיִיתָ עוֹשֶׂה אַחֶרֶת?';
  if (price >= 7 && r.sold < r.passers / 2) return 'הַמְּחִיר הָיָה גָּבוֹהַּ, וְרַק מְעַטִּים קָנוּ. מְחִיר נָמוּךְ יוֹתֵר מֵבִיא יוֹתֵר קוֹנִים.';
  if (r.missed >= 3 && price <= 3) return `הָאַרְטִיקִים נִגְמְרוּ מַהֵר! כְּשֶׁכֻּלָּם קוֹנִים – אוּלַי אֶפְשָׁר לְבַקֵּשׁ מְחִיר קְצָת יוֹתֵר גָּבוֹהַּ?`;
  if (r.missed >= 3) return `הָאַרְטִיקִים נִגְמְרוּ, וְעוֹד ${r.missed} קוֹנִים הָלְכוּ בְּלִי כְּלוּם. אוּלַי לִקְנוֹת יוֹתֵר${cap <= 15 ? ' – אוֹ מְקָרֵר גָּדוֹל יוֹתֵר' : ''}?`;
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
