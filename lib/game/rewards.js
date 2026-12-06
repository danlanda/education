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

/** ברירת המחדל – לפי מה שכל ילד אוהב. ההורה משנה, מוסיף ומוחק באזור ההורים */
export function defaultRewards(child) {
  const common = [
    { id: 'movie', e: '🎬', title: 'סֶרֶט בַּקּוֹלְנוֹעַ', price: 35 },
    { id: 'book', e: '📚', title: 'סֵפֶר חָדָשׁ', price: 15 },
  ];
  return isKinder(child) ? [
    { id: 'schnitzel', e: '🍗', title: 'שְׁנִיצֶל שֶׁאַבָּא מֵכִין', price: 8 },
    { id: 'soup', e: '🍲', title: 'מְרַק עוֹף שֶׁאַבָּא מֵכִין', price: 8 },
    { id: 'rest', e: '🍽️', title: 'מִסְעֶדֶת שְׁנִיצֶל', price: 25 },
    ...common,
  ] : [
    { id: 'sushi', e: '🍣', title: 'סוּשִׁי שֶׁאַבָּא מֵכִין', price: 10 },
    { id: 'steak', e: '🥩', title: 'סְטֵייק שֶׁאַבָּא מֵכִין', price: 10 },
    { id: 'rest', e: '🍱', title: 'מִסְעֶדֶת סוּשִׁי', price: 30 },
    ...common,
  ];
}

/** הרשימה בפועל: מה שההורה שמר, ואם עוד לא שמר – ברירת המחדל */
export const rewardsOf = (child, settings) => (Array.isArray(settings && settings.rewards) ? settings.rewards : defaultRewards(child))
  .filter(r => r && r.title && +r.price > 0);
