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

const isKinder = child => +(child && child.grade) === 0 || (child && child.settings && child.settings.mode === 'kinder');

/* 📺⚽ זמן מסך וקלפי כדורגל הם פרסים כמו כל השאר – באותה רשימה, עם מחיר בכרטיסים.
   ההבדל היחיד הוא מה קורה כשקונים: מסך – ההורה מקבל הודעה וזה מיידי; קלפים – נרשם כמו פרס שמחכה מההורה.
   kind: 'screen' (minutes) / 'cards' (cards). השם נגזר מהכמות. */
export const screenItem = (minutes = 5, price = 1) => ({ id: 'screen', kind: 'screen', e: '📺', minutes, price });
export const cardsItem = (cards = 5, price = 1) => ({ id: 'cards', kind: 'cards', e: '⚽', cards, price });
export const itemTitle = r => (r.kind === 'screen' ? (+r.minutes === 1 ? 'דַּקָּה שֶׁל מָסָךְ' : `${+r.minutes || 5} דַּקּוֹת מָסָךְ`)
  : r.kind === 'cards' ? (+r.cards === 1 ? 'קְלַף כַּדּוּרֶגֶל' : `${+r.cards || 5} קְלָפֵי כַּדּוּרֶגֶל`) : r.title);
/** כמות שמשנים בכרטיס של מסך / קלפים (צעד ומקסימום) */
export const AMOUNT = { screen: { key: 'minutes', step: 5, min: 5, max: 120 }, cards: { key: 'cards', step: 1, min: 1, max: 50 } };

/** ברירת המחדל – לפי מה שכל ילד אוהב. ההורה והילד משנים, מוסיפים ומוחקים יחד */
export function defaultRewards(child, minutes = 5) {
  const big = isBig(child);   // כיתות ה–ו: בלי קלפי כדורגל בברירת המחדל, פרסים בוגרים יותר
  return [screenItem(minutes), ...(big ? [] : [cardsItem(5)]), ...bigRewards(child)];
}
const isBig = child => !isKinder(child) && +(child && child.grade) >= 5;
/** "שֶׁאַבָּא מֵכִין" / "שֶׁאִמָּא מְכִינָה" – לפי מי שנבחר בהרשמה */
const cooks = child => {
  const h = (child && child.settings && child.settings.helperName) || 'אַבָּא';
  return `שֶׁ${h} ${/אִמָּא|סַבְתָּא|אמא|סבתא/.test(h) ? 'מְכִינָה' : 'מֵכִין'}`;
};
function bigRewards(child) {
  const common = [
    { id: 'movie', e: '🎬', title: 'סֶרֶט בַּקּוֹלְנוֹעַ', price: 35 },
    { id: 'book', e: '📚', title: 'סֵפֶר חָדָשׁ', price: 15 },
  ];
  if (isKinder(child)) return [
    { id: 'schnitzel', e: '🍗', title: `שְׁנִיצֶל ${cooks(child)}`, price: 8 },
    { id: 'soup', e: '🍲', title: `מְרַק עוֹף ${cooks(child)}`, price: 8 },
    { id: 'rest', e: '🍽️', title: 'מִסְעֶדֶת שְׁנִיצֶל', price: 25 },
    ...common,
  ];
  if (isBig(child)) return [
    { id: 'dinner', e: '🍕', title: 'בְּחִירַת אֲרוּחַת הָעֶרֶב', price: 10 },
    { id: 'late', e: '🌙', title: 'חֲצִי שָׁעָה נוֹסֶפֶת לִפְנֵי הַשֵּׁנָה', price: 12 },
    { id: 'friends', e: '🧑‍🤝‍🧑', title: 'חֲבֵרִים מַגִּיעִים אֵלַי', price: 20 },
    { id: 'sleepover', e: '🏕️', title: 'לִינָה אֵצֶל חֲבֵרִים', price: 30 },
    ...common,
  ];
  return [
    { id: 'sushi', e: '🍣', title: `סוּשִׁי ${cooks(child)}`, price: 10 },
    { id: 'steak', e: '🥩', title: `סְטֵייק ${cooks(child)}`, price: 10 },
    { id: 'rest', e: '🍱', title: 'מִסְעֶדֶת סוּשִׁי', price: 30 },
    ...common,
  ];
}

/** הרשימה בפועל: מה שנשמר, ואם עוד לא – ברירת המחדל.
    רשימה ישנה (לפני שמסך וקלפים נכנסו לרשימה) – מוסיפים אותם בראש, לפי "כמה דקות שווה כרטיס" הישן */
export const rewardsOf = (child, settings) => {
  const st = settings || {}, saved = Array.isArray(st.rewards) ? st.rewards : null;
  const list = !saved ? defaultRewards(child, +st.ticketMinutes || 5)
    : st.rewardsV === 2 ? saved : [screenItem(+st.ticketMinutes || 5), cardsItem(5), ...saved.filter(r => !r.kind)];
  return list.map(r => (r && r.kind ? { ...r, title: itemTitle(r) } : r)).filter(r => r && r.title && +r.price > 0);
};
/** לשמירה: בלי השם המחושב של מסך/קלפים, עם סימון הגרסה החדשה */
export const rewardsToSave = list => list.map(r => (r.kind ? { id: r.id, kind: r.kind, e: r.e, ...(r.kind === 'screen' ? { minutes: +r.minutes || 5 } : { cards: +r.cards || 5 }), price: Math.max(1, Math.round(+r.price || 1)) }
  : { id: r.id, e: r.e || '🎁', title: r.title, price: Math.max(1, Math.round(+r.price || 1)) }));
/** "כמה דקות שווה כרטיס" – רק לתצוגות ישנות (כמו "כרטיס בונוס") */
export const minutesPerTicket = (child, settings) => { const s = rewardsOf(child, settings).find(r => r.kind === 'screen'); return s ? Math.max(1, Math.round(s.minutes / s.price)) : 0; };
