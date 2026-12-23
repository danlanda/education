import { defaultRewards, itemTitle, LADDER_REWARDS, LADDER_OLDER, PRESET_OLDER } from './rewards.js';
/* 🎨 "בּוֹנִים יַחַד אֶת הַמִּשְׂחָק": אונבורדינג משותף להורה ולילד.
   שלב ראשון – רק על בסיס מה שכבר יש: העולמות הקיימים והתמריצים שאנחנו יודעים לתת, בווריאציות לפי הילד.
   הבחירות נשמרות ב־S.profile, והמנוע משתמש בהן:
   🗺️ נושאים → אילו עולמות נפתחים ראשונים ובאיזה סדר הם מוצגים, והצעות של יובל
   ⚡ סגנון משחק → אילו הפתעות נפתחות מוקדם (זירה, תגים, גלגל...) ואילו תחנות בולטות
   🎁 פרסים → מה יוצא יותר בגלגל, ומה נפתח מוקדם (משימות עם ההורה, גלגל)
   💪 מה לחזק (ההורה) → סדר התחנות בחדר האימונים, והצעות האימון של יובל */

export const TOPICS = [
  { id: 'history', e: '🏛️', name: 'גִּבּוֹרִים מֵהַהִיסְטוֹרְיָה', world: 'history' },
  { id: 'space', e: '🚀', name: 'חָלָל וְכוֹכָבִים', world: 'science' },
  { id: 'sea', e: '🐙', name: 'יָם וּבַעֲלֵי חַיִּים', world: 'nature' },
  { id: 'magic', e: '🪄', name: 'קְסָמִים וּמִלִּים', world: 'magic' },
  { id: 'inventions', e: '🍫', name: 'הַמְצָאוֹת וְסִפּוּרִים', world: 'stories' },
  { id: 'lab', e: '🧪', name: 'נִסּוּיִים', world: 'lab' },
  { id: 'travel', e: '🌍', name: 'מְדִינוֹת וּמַסָּעוֹת', world: 'geo' },
];
/** כיתות ה–ו: אותם עולמות בניסוח בוגר יותר, ועוד תחומי עניין של ילדים גדולים (בלי עולם משלהם – עוזרים לנו להכיר אותו) */
export const TOPICS_BIG = [
  { id: 'history', e: '🏛️', name: 'הִיסְטוֹרְיָה וּמַנְהִיגִים', world: 'history' },
  { id: 'space', e: '🚀', name: 'חָלָל וּמַדָּע', world: 'science' },
  { id: 'sea', e: '🐙', name: 'טֶבַע וּבַעֲלֵי חַיִּים', world: 'nature' },
  { id: 'magic', e: '📚', name: 'סְפָרִים, קוֹמִיקְס וּמִלִּים', world: 'magic' },
  { id: 'inventions', e: '💡', name: 'הַמְצָאוֹת וְטֶכְנוֹלוֹגְיָה', world: 'stories' },
  { id: 'lab', e: '🧪', name: 'נִסּוּיִים וְהַנְדָּסָה', world: 'lab' },
  { id: 'travel', e: '🌍', name: 'מְדִינוֹת וְתַרְבֻּיּוֹת', world: 'geo' },
  { id: 'gaming', e: '🎮', name: 'מִשְׂחֲקֵי מַחְשֵׁב' },
  { id: 'sports', e: '⚽', name: 'סְפּוֹרְט' },
  { id: 'coding', e: '💻', name: 'תִּכְנוּת וּמַחְשְׁבִים' },
  { id: 'music', e: '🎵', name: 'מוּזִיקָה' },
  { id: 'art', e: '🎨', name: 'אָמָּנוּת וְעִצּוּב' },
];
export const topicsFor = big => (big ? TOPICS_BIG : TOPICS);
const ALL_TOPICS = [...TOPICS, ...TOPICS_BIG];
export const STYLES = [
  { id: 'compete', e: '⚡', name: 'לְנַצֵּחַ!', desc: 'דּוּ־קְרָב, מֵרוֹצִים וְטַבְלַת אַלּוּפִים' },
  { id: 'collect', e: '🃏', name: 'לֶאֱסֹף!', desc: 'קְלָפִים, תָּגִים, נוֹצוֹת וְחַיּוֹת נִסְתָּרוֹת' },
  { id: 'story', e: '📖', name: 'סִפּוּרִים!', desc: 'מָה יִקְרֶה בַּפֶּרֶק הַבָּא?' },
  { id: 'build', e: '🛍️', name: 'לִבְנוֹת וּלְעַצֵּב!', desc: 'דְּמוּת, בְּגָדִים וְעֵסֶק בַּחוֹף' },
];
export const PRIZES = [
  { id: 'screen', e: '📺', name: 'זְמַן מָסָךְ', tickets: true },
  { id: 'cards', e: '⚽', name: 'קְלָפֵי כַּדּוּרֶגֶל', tickets: true },
  { id: 'shop', e: '👕', name: 'בְּגָדִים וּפְרִיטִים לַדְּמוּת' },
  { id: 'wheel', e: '🎡', name: 'סִבּוּבִים בַּגַּלְגַּל' },
  { id: 'helper', e: '🤝', name: 'מְשִׂימוֹת עִם {helper}' },
];
/** מה ההורה רוצה לחזק (גור) – ואילו תחנות קשורות */
export const FOCUS = [
  { id: 'reading', e: '📖', name: 'קְרִיאָה וַהֲבָנָה', st: ['riddle'], worlds: true },
  { id: 'writing', e: '✏️', name: 'כְּתִיבָה', st: ['write'] },
  { id: 'math', e: '➕', name: 'חֶשְׁבּוֹן', st: ['math', 'duel'] },
  { id: 'times', e: '✖️', name: 'לוּחַ הַכֶּפֶל', st: ['times', 'duel'] },
  { id: 'english', e: '🇬🇧', name: 'אַנְגְּלִית', st: ['tutor', 'en'] },
  { id: 'money', e: '💰', name: 'כֶּסֶף וְחִשּׁוּבִים', st: ['money'] },
];
/** בגן (ינאי): מה לחזק – ואילו משחקים בחדר האימונים */
export const FOCUS_KID = [
  { id: 'letters', e: '🔤', name: 'אוֹתִיּוֹת וּצְלִילִים', games: ['fish', 'train', 'hide', 'pop', 'first', 'balloons', 'syll', 'word', 'starts', 'trace', 'memory', 'rhyme', 'clap', 'robot'] },
  { id: 'numbers', e: '🔢', name: 'מִסְפָּרִים וְחֶשְׁבּוֹן', games: ['munch', 'frog', 'catch', 'dice', 'count', 'feed', 'add', 'sub', 'bond', 'hop'] },
  { id: 'thinking', e: '🧩', name: 'חֲשִׁיבָה וְהִגָּיוֹן', games: ['build', 'memory', 'riddle', 'pattern', 'odd', 'shapes'] },
  { id: 'english', e: '🇬🇧', name: 'אַנְגְּלִית', games: ['english'] },
];
export const STATION_ID = { math: 'stMath', times: 'stTimes', write: 'stWrite', riddle: 'stRiddle', en: 'stEn', tutor: 'stTutor', duel: 'stDuel', money: 'stMoney' };

export const profileOf = S => (S.profile && S.profile.v ? S.profile : null);
export const topicWorlds = P => (P ? P.topics : []).map(t => (ALL_TOPICS.find(x => x.id === t) || {}).world).filter(Boolean);
const focusList = (P, kids) => (P ? P.focus : []).map(f => (kids ? FOCUS_KID : FOCUS).find(x => x.id === f)).filter(Boolean);
export const focusStations = P => [...new Set(focusList(P, false).flatMap(f => f.st))];
export const focusGames = P => [...new Set(focusList(P, true).flatMap(f => f.games))];

/** 🌱 הפתעות שנפתחות מוקדם יותר לפי מה שהילד בחר */
export function featNeed(f, P) {
  if (!P) return f.need;
  const n = { ...f.need }, st = P.styles || [], pz = P.prizes || [];
  const early = (id, k, v) => { if (f.id === id && n[k] !== undefined) n[k] = Math.min(n[k], v); };
  if (st.includes('compete')) { early('arena', 'eps', 2); early('league', 'arena', 2); }
  if (st.includes('collect')) { early('badges', 'eps', 2); early('bonus', 'heroes', 1); }
  if (pz.includes('wheel')) early('wheel', 'eps', 1);
  if (pz.includes('helper')) early('joint', 'days', 1);
  if (pz.includes('shop')) early('gift', 'days', 1);
  return n;
}
/** 🧭 תוספת ניקוד להצעות של יובל (עולמות שהילד אוהב, תחנות שההורה רוצה לחזק) */
export function nudgeBonus(P, key) {
  if (!P) return 0;
  let b = 0;
  if (key.startsWith('w:') && topicWorlds(P).includes(key.slice(2))) b += 4;
  if (key.startsWith('s:') && focusStations(P).includes(key.slice(2))) b += 4;
  const st = P.styles || [];
  if (key === 's:duel' && st.includes('compete')) b += 2;
  if (key === 's:money' && st.includes('build')) b += 2;
  if (key.startsWith('w:') && st.includes('story')) b += 1;
  return b;
}
/** 🎡 משקל הפרסים בגלגל לפי מה שהילד אוהב לזכות בו */
export function wheelWeight(P, id, w) {
  if (!P) return w;
  const pz = P.prizes || [], st = P.styles || [];
  if (id === 'ticket' && (pz.includes('screen') || pz.includes('cards'))) return w * 2;
  if (id === 'item' && (pz.includes('shop') || st.includes('build'))) return w * 2;
  if (id === 'fact' && st.includes('collect')) return Math.round(w * 1.5);
  if (id === 'page' && st.includes('story')) return Math.round(w * 1.5);
  return w;
}

/** מה השתנה – לסיכום בסוף האונבורדינג */
export const STYLE_FX = {
  compete: 'הַזִּירָה וְהַדּוּ־קְרָב יִפָּתְחוּ מֻקְדָּם',
  collect: 'הַתָּגִים וְהָאֹסֶף יִפָּתְחוּ מֻקְדָּם',
  story: 'יוּבַל יַצִּיעַ יוֹתֵר עוֹלָמוֹת וְסִפּוּרִים',
  build: 'הַחֲנוּת, הַבְּגָדִים וְהָעֵסֶק בַּחוֹף יִהְיוּ בּוֹלְטִים',
};
export const PRIZE_FX = {
  screen: 'יוֹתֵר כַּרְטִיסִים בַּגַּלְגַּל',
  cards: 'יוֹתֵר כַּרְטִיסִים בַּגַּלְגַּל',
  shop: 'יוֹתֵר בְּגָדִים בַּגַּלְגַּל',
  wheel: 'הַגַּלְגַּל נִפְתָּח כְּבָר אַחֲרֵי הַפֶּרֶק הָרִאשׁוֹן',
  helper: 'מְשִׂימוֹת מְשֻׁתָּפוֹת עִם {helper} יִפָּתְחוּ מֻקְדָּם',
};

/** הטקסטים של המסכים (גור קורא לבד; אצל ינאי הכול מוקרא) */
export const PF = {
  title: 'בּוֹנִים יַחַד אֶת הַמִּשְׂחָק שֶׁל {name}!',
  intro: 'שְׁבוּ יַחַד – אַתָּה וְ{helper}. נִבְחַר בְּיַחַד מָה הֲכִי כֵּיף לְךָ, וְהַמִּשְׂחָק יִשְׁתַּנֶּה בִּשְׁבִילְךָ. זֶה לוֹקֵחַ שְׁתֵּי דַּקּוֹת.',
  topics: 'מָה הֲכִי מְעַנְיֵן אוֹתְךָ?',
  topicsSub: 'אֶפְשָׁר לִבְחֹר עַד שְׁלוֹשָׁה',
  styles: 'אֵיךְ הֲכִי כֵּיף לְךָ לְשַׂחֵק?',
  stylesSub: 'אֶפְשָׁר לִבְחֹר אֶחָד אוֹ שְׁנַיִם',
  prizes: 'עַל מָה הֲכִי בָּא לְךָ לִזְכּוֹת?',
  prizesSub: 'אֶפְשָׁר לִבְחֹר עַד שְׁנַיִם',
  parent: 'וְעַכְשָׁו – שְׁאֵלָה לְ{helper}:',
  parentQ: 'מָה הֲכִי חָשׁוּב לְחַזֵּק עַכְשָׁיו?',
  parentSub: 'עַד שְׁנַיִם. נַצִּיעַ אֶת הַתַּחֲנוֹת הָאֵלֶּה יוֹתֵר, וְהֵן יַעַמְדוּ רִאשׁוֹנוֹת בַּחֲדַר הָאִימּוּנִים.',
  deal: 'הָעִסְקָה שֶׁלָּנוּ',
  dealTag: 'בּוֹחֲרִים יַחַד – אַתָּה וְ{helper}',
  dealPrizes: 'עַל מָה מוֹצִיאִים אֶת הַכַּרְטִיסִים?',
  dealPrizesSub: 'עַל כָּל דַּף שֶׁמַּצִּילִים בְּהַצְלָחָה מְקַבְּלִים כַּרְטִיס 🎟️. עַכְשָׁו בּוֹחֲרִים יַחַד עַל מָה מוֹצִיאִים אוֹתָם:',
  dealHow: ['נוֹגְעִים בַּפְּרָסִים שֶׁבָּא לָכֶם – הֵם נִהְיִים יְרֻקִּים ✓', 'קוֹבְעִים עִם − / + כַּמָּה כַּרְטִיסִים כָּל פְּרָס עוֹלֶה', 'אֵין בָּרְשִׁימָה? מוֹסִיפִים פְּרָס מִשֶּׁלָּכֶם – לְמַטָּה ⬇️', '🎯 = הַיַּעַד הַגָּדוֹל שֶׁחוֹסְכִים לוֹ'],
  dealPick: 'לִבְחֹר',
  dealChosen: 'פְּרָסִים שֶׁבְּחַרְתֶּם',
  dealNone: 'בּוֹחֲרִים לְפָחוֹת פְּרָס אֶחָד',
  dealAdd: 'פְּרָס מִשֶּׁלָּנוּ',
  dealIcon: 'בּוֹחֲרִים צִיּוּר לַפְּרָס',
  dealAddPh: 'לְמָשָׁל: פִּיצָה בְּיוֹם שִׁשִּׁי',
  dealGoal: 'הַיַּעַד',
  doneGoal: 'הַיַּעַד שֶׁלְּךָ:',
  donePrizes: 'הַפְּרָסִים שֶׁלָּנוּ:',
  done: 'הַמִּשְׂחָק שֶׁל {name} מוּכָן!',
  doneFirst: 'הָעוֹלָם הָרִאשׁוֹן שֶׁלְּךָ:',
  doneFocus: 'נִתְמַקֵּד בְּ:',
  doneBtn: 'יַאלְלָה, לְשַׂחֵק!',
  edit: 'אֶפְשָׁר לְשַׁנּוֹת אֶת זֶה בְּכָל זְמַן – בַּכַּפְתּוֹר "הַמִּשְׂחָק שֶׁלִּי" לְמַטָּה בַּבַּיִת.',
  invite: 'יֵשׁ לִי הַפְתָּעָה: אֶפְשָׁר לִבְנוֹת אֶת הַמִּשְׂחָק בִּמְיֻחָד בִּשְׁבִילְךָ! קְרָא לְ{helper}, וּבוֹאוּ נִבְנֶה אוֹתוֹ יַחַד.',
  inviteGo: 'קָרָאתִי, מַתְחִילִים!',
  later: 'אַחַר כָּךְ',
  mine: 'הַמִּשְׂחָק שֶׁלִּי',
  diagHint: 'רוֹצִים לְהָבִין לָעֹמֶק אֵיפֹה קָשֶׁה וְלָמָּה? בְּאֵזוֹר הַהוֹרִים יֵשׁ שְׁאֵלוֹן "הַתְּמוּנָה שֶׁל הַיֶּלֶד" – וְהַמִּשְׂחָק יַתְאִים אֶת עַצְמוֹ.',
};
/** ינאי: אותו דבר בקול (רשימה סגורה – נכנסת לרשימת ההקראה המותרת) */
export const PF_KID = {
  intro: 'בּוֹא נִבְנֶה יַחַד אֶת הַמִּשְׂחָק שֶׁלְּךָ! תִּקְרָא לְאַבָּא אוֹ לְאִמָּא, שֶׁיֵּשְׁבוּ אִתְּךָ.',
  topics: 'מָה הֲכִי מְעַנְיֵן אוֹתְךָ? גַּע בַּתְּמוּנוֹת שֶׁאַתָּה אוֹהֵב.',
  styles: 'אֵיךְ הֲכִי כֵּיף לְךָ לְשַׂחֵק? לְנַצֵּחַ, לֶאֱסֹף, לִשְׁמֹעַ סִפּוּרִים, אוֹ לְעַצֵּב?',
  prizes: 'עַל מָה הֲכִי בָּא לְךָ לִזְכּוֹת?',
  deal: 'עַכְשָׁו בּוֹחֲרִים יַחַד עִם אַבָּא אוֹ אִמָּא: עַל אֵילוּ פְּרָסִים מְשַׂחֲקִים? גַּע בַּפְּרָסִים שֶׁאַתָּה רוֹצֶה. וּבַסּוֹף – גַּע בַּמַּטָּרָה 🎯 שֶׁעַל הַפְּרָס שֶׁאַתָּה הֲכִי רוֹצֶה.',
  parent: 'עַכְשָׁו תֵּן לְאַבָּא אוֹ לְאִמָּא לִבְחֹר.',
  done: 'הַמִּשְׂחָק שֶׁלְּךָ מוּכָן! יַאלְלָה, לְשַׂחֵק!',
  invite: 'יֵשׁ לִי הַפְתָּעָה! אֶפְשָׁר לִבְנוֹת אֶת הַמִּשְׂחָק בִּמְיֻחָד בִּשְׁבִילְךָ. תִּקְרָא לְאַבָּא אוֹ לְאִמָּא!',
};
export const profileKidLines = () => [...Object.values(PF_KID), ...TOPICS.map(t => t.name), ...TOPICS_BIG.map(t => t.name), ...STYLES.map(s => s.name), ...PRIZES.filter(p => !p.name.includes('{')).map(p => p.name), ...defaultRewards({ grade: 0 }).filter(r => r.title).map(r => r.title), ...LADDER_REWARDS.map(r => r.title), ...LADDER_OLDER.map(r => r.title), ...PRESET_OLDER.map(r => r.title), ...defaultRewards({ grade: 0, settings: { helperName: 'אִמָּא' } }).filter(r => r.title).map(r => r.title), ...[5, 10, 15, 20, 30].map(m => itemTitle({ kind: 'screen', minutes: m })), ...[1, 2, 3, 5, 10].map(c => itemTitle({ kind: 'cards', cards: c }))];
