/* 🎁 חנות הפרסים: מלבד זמן מסך – פרסים "אמיתיים" שההורה מנהל בעצמו (שם, אימוג'י, מחיר בכרטיסים).
   הילד קונה → הכרטיסים יורדים מיד, ובאזור ההורים זה מופיע ב"מה אני חייב" עד שההורה מסמן "נתתי".
   אין טבלה חדשה: הרשימה נשמרת בהגדרות הילד (settings.rewards), והחוב – בשורת ההיסטוריה של הכרטיסים
   (reason שמתחיל ב־🎁 או ⚽; כשנותנים מוסיפים "✅", כשמבטלים "↩️"). */

export const REWARD_PREFIX = '🎁 פרס: ';
export const FOOTBALL_PREFIX = '⚽ קלפי כדורגל: ';
export const isPrize = reason => /^(🎁|⚽)/.test(reason || '');
export const isGiven = reason => /✅/.test(reason || '');
export const isCanceled = reason => /↩️/.test(reason || '');
export const isOwed = reason => isPrize(reason) && !isGiven(reason) && !isCanceled(reason);
/** "🎁 פרס: מִסְעֶדֶת סוּשִׁי · ✅ 07.12" → "מִסְעֶדֶת סוּשִׁי" */
export const prizeTitle = reason => String(reason || '').replace(/^🎁 פרס: /, '').replace(/^⚽ /, '⚽ ').split(' · ')[0];


/* 📺⚽ זמן מסך וקלפי כדורגל הם פרסים כמו כל השאר – באותה רשימה, עם מחיר בכרטיסים.
   ההבדל היחיד הוא מה קורה כשקונים: מסך – ההורה מקבל הודעה וזה מיידי; קלפים – נרשם כמו פרס שמחכה מההורה.
   kind: 'screen' (minutes) / 'cards' (cards). השם נגזר מהכמות. */
export const screenItem = (minutes = 5, price = 1) => ({ id: 'screen', kind: 'screen', e: '📺', minutes, price });
export const cardsItem = (cards = 5, price = 1) => ({ id: 'cards', kind: 'cards', e: '⚽', cards, price });
export const itemTitle = r => (r.kind === 'screen' ? (+r.minutes === 1 ? 'דַּקָּה שֶׁל מָסָךְ' : `${+r.minutes || 5} דַּקּוֹת מָסָךְ`)
  : r.kind === 'cards' ? (+r.cards === 1 ? 'קְלַף כַּדּוּרֶגֶל' : `${+r.cards || 5} קְלָפֵי כַּדּוּרֶגֶל`) : r.title);
/** כמות שמשנים בכרטיס של מסך / קלפים (צעד ומקסימום) */
export const AMOUNT = { screen: { key: 'minutes', step: 5, min: 5, max: 120 }, cards: { key: 'cards', step: 1, min: 1, max: 50 } };

/** ברירת המחדל – אותן דוגמאות לכל משפחה (לא הפרסים של משפחה מסוימת).
    הרעיון: שיראו דוגמה ויוסיפו משלהם. ההורה והילד משנים, מוסיפים ומוחקים יחד */
export const PRESET_REWARDS = [
  { id: 'meal', e: '🍝', title: 'אֲרוּחָה שֶׁל מַאֲכָל אָהוּב בַּבַּיִת', price: 10 },
  { id: 'rest', e: '🍽️', title: 'מַאֲכָל אָהוּב בְּמִסְעָדָה', price: 30 },
  { id: 'movie', e: '🎬', title: 'סֶרֶט בַּקּוֹלְנוֹעַ', price: 25 },
  { id: 'book', e: '📚', title: 'סֵפֶר חָדָשׁ', price: 15 },
  { id: 'game', e: '🎮', title: 'מִשְׂחָק חָדָשׁ', price: 25 },
];
/** 🪜 סולם הפרסים (כלכלה 2): לפי כמה זמן חוסכים – קטן (יום), בינוני (שבוע), גדול (חודש).
    קודם חוויות משותפות, ומסך – אפשרות בסוף הרשימה ולא ברירת המחדל (מחקר: מסך כפרס מגדיל זמן מסך) */
export const LADDER_REWARDS = [
  { id: 'story', e: '🌙', title: 'סִפּוּר נוֹסָף לִפְנֵי הַשֵּׁנָה', price: 2, tier: 's' },
  { id: 'meal', e: '🍝', title: 'אֲרוּחָה שֶׁל מַאֲכָל אָהוּב בַּבַּיִת', price: 3, tier: 's' },
  { id: 'board', e: '🧩', title: 'מִשְׂחַק קֻפְסָה עִם הַהוֹרִים', price: 4, tier: 's' },
  { id: 'icecream', e: '🍦', title: 'יוֹצְאִים לֶאֱכֹל גְּלִידָה', price: 10, tier: 'm' },
  { id: 'book', e: '📚', title: 'סֵפֶר חָדָשׁ', price: 15, tier: 'm' },
  { id: 'movie', e: '🎬', title: 'סֶרֶט בַּקּוֹלְנוֹעַ', price: 35, tier: 'l' },
  { id: 'rest', e: '🍽️', title: 'מַאֲכָל אָהוּב בְּמִסְעָדָה', price: 40, tier: 'l' },
  { id: 'game', e: '🎮', title: 'מִשְׂחָק חָדָשׁ', price: 45, tier: 'l' },
];
/** כיתות ה–ו: בלי "סיפור לפני השינה" – פרסים של ילדים גדולים: בחירה, עצמאות, חברים, חיסכון */
export const LADDER_OLDER = [
  { id: 'pickmovie', e: '🍿', title: 'בְּחִירַת הַסֶּרֶט הַמִּשְׁפַּחְתִּי', price: 2, tier: 's' },
  { id: 'pickdinner', e: '🍕', title: 'בְּחִירַת אֲרוּחַת הָעֶרֶב', price: 3, tier: 's' },
  { id: 'late', e: '🌙', title: 'לָלֶכֶת לִישֹׁן מְאֻחָר יוֹתֵר בְּסוֹף הַשָּׁבוּעַ', price: 4, tier: 's' },
  { id: 'friends', e: '🧑‍🤝‍🧑', title: 'יְצִיאָה עִם חֲבֵרִים', price: 10, tier: 'm' },
  { id: 'allowance', e: '🐷', title: 'דְּמֵי כִּיס לַחִסָּכוֹן', price: 12, tier: 'm' },
  { id: 'book', e: '📚', title: 'סֵפֶר אוֹ קוֹמִיקְס חָדָשׁ', price: 15, tier: 'm' },
  { id: 'funday', e: '🎳', title: 'יוֹם כֵּיף עִם חֲבֵרִים', price: 35, tier: 'l' },
  { id: 'rest', e: '🍽️', title: 'מַאֲכָל אָהוּב בְּמִסְעָדָה', price: 40, tier: 'l' },
  { id: 'game', e: '🎮', title: 'מִשְׂחָק חָדָשׁ', price: 45, tier: 'l' },
];
export const PRESET_OLDER = [
  { id: 'pickmovie', e: '🍿', title: 'בְּחִירַת הַסֶּרֶט הַמִּשְׁפַּחְתִּי', price: 5 },
  { id: 'friends', e: '🧑‍🤝‍🧑', title: 'יְצִיאָה עִם חֲבֵרִים', price: 15 },
  { id: 'allowance', e: '🐷', title: 'דְּמֵי כִּיס לַחִסָּכוֹן', price: 15 },
  { id: 'rest', e: '🍽️', title: 'מַאֲכָל אָהוּב בְּמִסְעָדָה', price: 30 },
  { id: 'game', e: '🎮', title: 'מִשְׂחָק חָדָשׁ', price: 25 },
];
/** ילד גדול (כיתות ה–ו, לא במצב גן) */
export const isOlder = child => !!child && +child.grade >= 5 && !(child.settings && child.settings.mode === 'kinder');
export const ladderFor = grade => (+grade >= 5 ? LADDER_OLDER : LADDER_REWARDS);
export const TIER_NAME = { s: 'קָטָן · יוֹם', m: 'בֵּינוֹנִי · שָׁבוּעַ', l: 'גָּדוֹל · חֹדֶשׁ' };
export function defaultRewards(child, minutes = 5, econ = 1) {
  const big = isOlder(child);
  return econ >= 2 ? [...(big ? LADDER_OLDER : LADDER_REWARDS).map(({ tier, ...r }) => ({ ...r })), screenItem(minutes)]
    : [screenItem(minutes), ...(big ? PRESET_OLDER : PRESET_REWARDS).map(r => ({ ...r }))];
}

/* 🖼️ אייקון לכל פרס – כדי שגם ילד שעוד לא קורא יזהה מה זה. רשימה כללית לבחירה */
export const REWARD_ICONS = [
  '🎁', '🍕', '🍦', '🍫', '🍿', '🍔', '🍝', '🥞', '🍩', '🍣',
  '🎬', '🎮', '📚', '🧸', '🧩', '🎨', '⚽', '🚲', '🛝', '🏊',
  '🎡', '🏞️', '🎳', '🐶', '🧑‍🤝‍🧑', '🏕️', '🌙', '📺', '🛁', '🎉',
  '⭐', '🏆', '👕', '💰', '🎤', '🖍️',
];
/** ניחוש אייקון לפי שם הפרס (ההורה יכול לשנות) */
const GUESS = [
  [/פיצ/, '🍕'], [/גליד|ארטיק/, '🍦'], [/שוקו|ממתק|סוכרי/, '🍫'], [/פופקורן/, '🍿'], [/המבורג|בורגר/, '🍔'],
  [/פסטה|ספגטי|מקרונ/, '🍝'], [/פנקייק|וופל|חביתי/, '🥞'], [/דונא|סופגני|עוגה|עוגי/, '🍩'], [/סושי/, '🍣'],
  [/סרט|קולנוע/, '🎬'], [/משחק מחשב|פלייסטיישן|מחשב|טאבלט|נינטנדו|משחק/, '🎮'], [/ספר|קומיקס/, '📚'],
  [/בובה|צעצוע|לגו/, '🧸'], [/פאזל/, '🧩'], [/צבע|ציור|יצירה/, '🎨'], [/כדורגל|כדור|קלפ/, '⚽'], [/אופני|קורקינט/, '🚲'],
  [/גן שעשועים|פארק/, '🛝'], [/בריכה|ים|שחי/, '🏊'], [/לונה|יריד/, '🎡'], [/טיול/, '🏞️'], [/באולינג/, '🎳'],
  [/כלב|חתול|חיות|גן חיות/, '🐶'], [/חבר/, '🧑‍🤝‍🧑'], [/לינה|קמפינג|אוהל/, '🏕️'], [/לישון|שינה|מאוחר/, '🌙'],
  [/מסך|טלוויזי|יוטיוב/, '📺'], [/אמבט|קצף/, '🛁'], [/מסיב|יום הולדת/, '🎉'], [/בגד|חולצ/, '👕'], [/כסף|שקל/, '💰'],
  [/קריוקי|שיר/, '🎤'], [/מסעד/, '🍽️'], [/אוכל|ארוח|מאכל|שניצל|מרק/, '🍝'],
];
export const guessIcon = title => { const t = String(title || '').replace(/[\u0591-\u05C7]/g, ''); const g = GUESS.find(([re]) => re.test(t)); return g ? g[1] : ''; };

/** הרשימה בפועל: מה שנשמר, ואם עוד לא – ברירת המחדל.
    רשימה ישנה (לפני שמסך וקלפים נכנסו לרשימה) – מוסיפים אותם בראש, לפי "כמה דקות שווה כרטיס" הישן */
export const rewardsOf = (child, settings) => {
  const st = settings || {}, saved = Array.isArray(st.rewards) ? st.rewards : null;
  const list = !saved ? defaultRewards(child, +st.ticketMinutes || 5, +st.econ || 1)
    : st.rewardsV === 2 ? saved : [screenItem(+st.ticketMinutes || 5), cardsItem(5), ...saved.filter(r => !r.kind)];
  return list.map(r => (r && r.kind ? { ...r, title: itemTitle(r) } : r)).filter(r => r && r.title && +r.price > 0);
};
/** לשמירה: בלי השם המחושב של מסך/קלפים, עם סימון הגרסה החדשה */
export const rewardsToSave = list => list.map(r => (r.kind ? { id: r.id, kind: r.kind, e: r.e, ...(r.kind === 'screen' ? { minutes: +r.minutes || 5 } : { cards: +r.cards || 5 }), price: Math.max(1, Math.round(+r.price || 1)) }
  : { id: r.id, e: r.e || '🎁', title: r.title, price: Math.max(1, Math.round(+r.price || 1)) }));
/** "כמה דקות שווה כרטיס" – רק לתצוגות ישנות (כמו "כרטיס בונוס") */
export const minutesPerTicket = (child, settings) => { const s = rewardsOf(child, settings).find(r => r.kind === 'screen'); return s ? Math.max(1, Math.round(s.minutes / s.price)) : 0; };
