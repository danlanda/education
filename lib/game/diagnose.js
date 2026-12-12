/* 🧩 "התמונה של הילד": שאלון היכרות מעמיק להורה (חלק 1 של האונבורדינג).
   לפי הגיל: גן (0), א–ב, ג–ד, ה–ו. בכל תחום – שאלת פתיחה, ואם ההורה מסמן קושי (או שהתחום תמיד נבדק, כמו קשב ורגש)
   נפתחות שאלות עומק שמבינות איפה בדיוק הקושי. התוצאה: תמונה – חוזקות, מה תקין, מה שווה לחזק, ומתי כדאי להתייעץ
   עם איש מקצוע. מזה נגזרים: פרופיל הלמידה של המשחק (רמת קריאה + קשיים), אורך סשן, ומה מוצע לחזק באונבורדינג המשותף.
   ⚠️ זה לא אבחון. השאלון עוזר להבין ולהתאים את המשחק; אבחון אמיתי עושה רק איש מקצוע. */

export const DIAG_V = 1;
export const bandOf = grade => (+grade === 0 ? 'gan' : +grade <= 2 ? 'low' : +grade <= 4 ? 'mid' : 'high');
export const BAND_NAME = { gan: 'גן חובה', low: 'כיתות א–ב', mid: 'כיתות ג–ד', high: 'כיתות ה–ו' };

const FREQ = [{ t: 'כמעט אף פעם', s: 0 }, { t: 'לפעמים', s: 1 }, { t: 'לעתים קרובות', s: 2 }, { t: 'כמעט תמיד', s: 3 }];
const CAN = [{ t: 'כן, בקלות', s: 0 }, { t: 'חלקית', s: 1 }, { t: 'עוד לא', s: 2 }];
const YN = [{ t: 'כן', s: 2 }, { t: 'לא', s: 0 }, { t: 'לא בטוח', s: 1 }];
export const SCALES = { freq: FREQ, can: CAN, yn: YN };
const LEVEL4 = (strong, ok, some, hard) => [{ t: strong, s: 0, strong: true }, { t: ok, s: 0 }, { t: some, s: 1 }, { t: hard, s: 2 }];
const SCHOOL = ['low', 'mid', 'high'], ALL = ['gan', 'low', 'mid', 'high'];

/** התחומים. item: {id, q, sc (סולם) | opts, bands?, sign (מה זה אומר כשזה מסומן), pos (שאלה חיובית – חוזקה)} */
export const DOMAINS = [
  {
    id: 'read', e: '📖', name: 'קריאה', bands: SCHOOL, challenge: 'קריאה', focus: 'reading',
    screen: { q: 'איך הקריאה שלו ביחס לילדים בכיתה?', opts: LEVEL4('מעל הממוצע', 'כמו רוב הכיתה', 'קצת מתקשה', 'מתקשה מאוד') },
    level: { id: 'r_level', q: 'איך הוא קורא היום?', opts: ['עוד לומד את האותיות', 'קורא עם ניקוד, לאט', 'קורא עם ניקוד, בשטף', 'קורא בלי ניקוד'] },
    deep: [
      { id: 'r_slow', q: 'קורא לאט, מילה אחרי מילה, גם טקסט מוכר', sc: 'freq', sign: 'קריאה איטית – השטף עוד לא אוטומטי' },
      { id: 'r_conf', q: 'מתבלבל בין אותיות דומות (ב/כ, ד/ר, ה/ח, ו/ז, ס/ם)', sc: 'freq', sign: 'בלבול בין אותיות דומות בצורה' },
      { id: 'r_guess', q: 'מנחש מילה לפי האות הראשונה, במקום לקרוא אותה עד הסוף', sc: 'freq', sign: 'ניחוש מילים במקום פענוח מלא' },
      { id: 'r_nikud', q: 'קורא תנועה לא נכונה (קָמַץ/חִירִיק...) או מתעלם מהניקוד', sc: 'freq', bands: ['low', 'mid'], sign: 'קושי בקריאת הניקוד' },
      { id: 'r_noniqud', q: 'מתקשה לקרוא טקסט בלי ניקוד', sc: 'freq', bands: ['mid', 'high'], sign: 'קושי במעבר לקריאה בלי ניקוד' },
      { id: 'r_line', q: 'מאבד את המקום בשורה, מדלג על שורות או עוקב באצבע', sc: 'freq', sign: 'מאבד את השורה בזמן קריאה' },
      { id: 'r_avoid', q: 'נמנע מקריאה, מתעייף או מתלונן מהר כשצריך לקרוא', sc: 'freq', sign: 'נמנע מקריאה ומתעייף ממנה' },
      { id: 'r_listen', q: 'כשמקריאים לו – הוא מבין הרבה יותר טוב מאשר כשהוא קורא לבד', sc: 'yn', sign: 'מבין טוב בשמיעה, אבל מתקשה כשהוא קורא בעצמו' },
    ],
    consult: 'כדאי לדבר עם המורה או היועצת, ולשקול אבחון דידקטי (לבדוק לקות קריאה).',
    game: 'הסיפור מוצג שורה אחרי שורה, באותיות גדולות, והקראה בקול זולה ותכופה יותר. המשחק מודד את מהירות הקריאה בכל דף ומעדכן.',
  },
  {
    id: 'pre', e: '🔤', name: 'אותיות וצלילים (מוכנות לקריאה)', bands: ['gan'], challenge: 'קריאה', focusKid: 'letters',
    screen: { q: 'איך הוא עם אותיות וצלילים?', opts: [{ t: 'מכיר הרבה אותיות ושומע איזה צליל פותח מילה', s: 0, strong: true }, { t: 'מכיר כמה אותיות', s: 0 }, { t: 'מכיר מעט מאוד, לא ממש מתעניין', s: 1 }, { t: 'מתקשה לזהות אפילו את האותיות בשם שלו', s: 2 }] },
    deep: [
      { id: 'g_name', q: 'מזהה את האותיות בשם שלו', sc: 'can', sign: 'עוד לא מזהה את האותיות בשם שלו' },
      { id: 'g_first', q: 'אומר באיזה צליל מתחילה מילה (״בננה״ מתחילה ב־ב)', sc: 'can', sign: 'עוד לא שומע את הצליל הראשון במילה' },
      { id: 'g_rhyme', q: 'מזהה חרוזים (חתול–שבלול? חתול–כדור?)', sc: 'can', sign: 'מתקשה לזהות חרוזים' },
      { id: 'g_syll', q: 'מוחא כפיים להברות במילה (בַּ־נָ־נָה)', sc: 'can', sign: 'מתקשה לפרק מילה להברות' },
      { id: 'g_song', q: 'זוכר שירים וחרוזים קצרים בעל פה', sc: 'can', sign: 'מתקשה לזכור שירים וחרוזים' },
    ],
    consult: 'כדאי להתייעץ עם הגננת; אם גם הדיבור לא ברור – עם קלינאית תקשורת. הכי חשוב: הרבה משחקי צלילים וחרוזים לפני כיתה א.',
    game: 'משחקי האותיות מתקדמים לאט יותר, חוזרים על אות לפני שמלמדים חדשה, ויש יותר משחקי צלילים (חרוזים, הברות, צליל פותח).',
  },
  {
    id: 'comp', e: '🧠', name: 'הבנה ושפה', bands: ALL, challenge: 'הבנת הנקרא', focus: 'reading', focusKid: 'thinking',
    screen: { q: 'איך הוא מבין סיפורים, הסברים והוראות?', opts: LEVEL4('מצוין – מבין גם דברים מורכבים', 'כמו רוב הילדים בגילו', 'קצת מתקשה', 'מתקשה מאוד') },
    deep: [
      { id: 'c_retell', q: 'מתקשה לספר בקיצור ובסדר הנכון מה קרה בסיפור', sc: 'freq', sign: 'מתקשה לספר סיפור מההתחלה לסוף' },
      { id: 'c_why', q: 'מתקשה לענות על ״למה?״ ו״מה היה קורה אם...?״ (מה שלא כתוב במפורש)', sc: 'freq', sign: 'קושי בהסקת מסקנות (מה שלא כתוב במפורש)' },
      { id: 'c_words', q: 'שואל הרבה מה פירוש מילים; אוצר המילים שלו מצומצם לגילו', sc: 'freq', sign: 'אוצר מילים מצומצם' },
      { id: 'c_instr', q: 'מתקשה לבצע הוראה של 2–3 שלבים (״תוריד נעליים, תשים בארון ותבוא לאכול״)', sc: 'freq', sign: 'מתקשה עם הוראות של כמה שלבים' },
      { id: 'c_say', q: 'מחפש מילים, מתקשה להסביר את עצמו או לספר על היום שלו', sc: 'freq', sign: 'קושי בהבעה בעל פה' },
      { id: 'c_speech', q: 'הדיבור שלו לא ברור לאנשים זרים', sc: 'freq', bands: ['gan', 'low'], sign: 'דיבור לא ברור' },
      { id: 'c_wordq', q: 'מתקשה בשאלות מילוליות (גם בחשבון)', sc: 'freq', bands: SCHOOL, sign: 'מתקשה בשאלות מילוליות' },
    ],
    consult: 'כדאי לשקול בירור אצל קלינאית תקשורת (שפה והבנה), ולספר למורה מה ראיתם.',
    game: 'רמז זמין כבר אחרי טעות אחת, ובמרוץ הסיפור יש 2 תשובות במקום 3. יובל מסביר מילים קשות בתוך הסיפור.',
  },
  {
    id: 'write', e: '✏️', name: 'כתיבה', bands: SCHOOL, challenge: 'כתיבה', focus: 'writing',
    screen: { q: 'איך הכתיבה שלו?', opts: LEVEL4('כותב יפה ובהנאה', 'כמו רוב הכיתה', 'קצת מתקשה', 'מתקשה מאוד') },
    deep: [
      { id: 'w_spell', q: 'הרבה שגיאות כתיב (א/ע, ט/ת, כ/ק, ס/ש, ח/כ)', sc: 'freq', sign: 'שגיאות כתיב רבות' },
      { id: 'w_hand', q: 'כתב יד קשה לקריאה, אחיזת עיפרון לא נוחה, או שהיד מתעייפת מהר', sc: 'freq', sign: 'כתב יד ומוטוריקה עדינה' },
      { id: 'w_little', q: 'כותב מעט מאוד – משפט אחד במקום כמה', sc: 'freq', sign: 'כותב מעט מאוד' },
      { id: 'w_ideas', q: 'יש לו מה להגיד בעל פה, אבל קשה לו להעביר את זה לכתב', sc: 'freq', sign: 'פער בין מה שהוא יודע להגיד למה שהוא כותב' },
      { id: 'w_copy', q: 'משמיט אותיות או מילים כשהוא מעתיק או כותב', sc: 'freq', sign: 'משמיט אותיות ומילים' },
      { id: 'w_mirror', q: 'כותב אותיות או מספרים הפוכים (כמו במראה)', sc: 'freq', bands: ['low'], sign: 'כתיבה הפוכה (תקין עד גיל 7 בערך)' },
    ],
    consult: 'אם כתב היד והאחיזה בולטים – מרפאה בעיסוק. אם בעיקר כתיב – לדבר עם המורה, ואולי אבחון דידקטי.',
    game: 'במשימות הכתיבה מינימום המילים נמוך יותר (ועולה לבד כשהוא כותב יותר), ונושאי הכתיבה קצרים וכיפיים.',
  },
  {
    id: 'motor', e: '✂️', name: 'ציור ומוטוריקה עדינה', bands: ['gan'], challenge: null,
    screen: { q: 'איך הוא עם עיפרון, ציור וגזירה?', opts: LEVEL4('אוהב ומצליח מאוד', 'כמו רוב הילדים בגן', 'קצת מתקשה', 'מתקשה מאוד / נמנע') },
    deep: [
      { id: 'mo_grip', q: 'מחזיק עיפרון באחיזה נוחה (לא באגרוף)', sc: 'can', sign: 'אחיזת עיפרון עוד לא בשלה' },
      { id: 'mo_shape', q: 'מעתיק עיגול, ריבוע ומשולש', sc: 'can', sign: 'מתקשה להעתיק צורות' },
      { id: 'mo_name', q: 'כותב את השם שלו', sc: 'can', sign: 'עוד לא כותב את שמו' },
      { id: 'mo_cut', q: 'גוזר בקו ישר עם מספריים', sc: 'can', sign: 'מתקשה בגזירה' },
    ],
    consult: 'אם יש קושי בולט – כדאי להתייעץ עם מרפאה בעיסוק לפני כיתה א.',
    game: 'במשחק העקיבה אחרי אותיות האצבע מקבלת יותר סבלנות, ויש יותר משחקי ציור מודרך.',
  },
  {
    id: 'math', e: '🔢', name: 'חשבון', bands: SCHOOL, challenge: 'חשבון', focus: 'math',
    screen: { q: 'איך החשבון שלו?', opts: LEVEL4('חזק – אוהב מספרים', 'כמו רוב הכיתה', 'קצת מתקשה', 'מתקשה מאוד') },
    deep: [
      { id: 'm_facts', q: 'לא זוכר בעל פה תרגילים פשוטים, וסופר כל פעם מחדש', sc: 'freq', sign: 'עובדות חשבון עוד לא אוטומטיות' },
      { id: 'm_times', q: 'לוח הכפל עוד לא יושב לו', sc: 'freq', bands: ['mid', 'high'], sign: 'לוח הכפל לא שולט', focus: 'times' },
      { id: 'm_fingers', q: 'סופר על האצבעות גם בתרגילים קטנים', sc: 'freq', bands: ['low', 'mid'], sign: 'סופר על האצבעות' },
      { id: 'm_place', q: 'מתבלבל בערך המקום (אחדות, עשרות, מאות) או הופך ספרות (21 במקום 12)', sc: 'freq', sign: 'בלבול בערך המקום ובסדר הספרות' },
      { id: 'm_word', q: 'בשאלה מילולית לא יודע איזה תרגיל לעשות', sc: 'freq', sign: 'מתקשה לתרגם שאלה מילולית לתרגיל' },
      { id: 'm_sign', q: 'מתבלבל בין הסימנים (+/−, ×/÷)', sc: 'freq', sign: 'בלבול בין סימנים' },
      { id: 'm_time', q: 'מתקשה עם שעון, כסף ומושגי זמן', sc: 'freq', sign: 'קושי בשעון, כסף ומושגי זמן' },
      { id: 'm_anx', q: 'נלחץ או נמנע כשיש חשבון', sc: 'freq', sign: 'לחץ סביב חשבון' },
    ],
    consult: 'כדאי לדבר עם המורה; אם הקושי עמוק ונמשך – אבחון דידקטי (לבדוק לקות בחשבון).',
    game: 'בחשבון יש רמזים מוקדמים, הרמה בחדר האימונים מתחילה נמוך ועולה לבד, ואתגר החשבון בפרקים מותאם.',
  },
  {
    id: 'num', e: '🔢', name: 'מספרים וכמויות', bands: ['gan'], challenge: 'חשבון', focusKid: 'numbers',
    screen: { q: 'איך הוא עם מספרים?', opts: [{ t: 'סופר רחוק ומחבר כמויות קטנות', s: 0, strong: true }, { t: 'סופר עד 10 בערך', s: 0 }, { t: 'מתבלבל בספירה', s: 1 }, { t: 'מתקשה מאוד', s: 2 }] },
    deep: [
      { id: 'n_count', q: 'סופר 10 חפצים ואומר כמה יש', sc: 'can', sign: 'מתקשה לספור חפצים (ספירה אחד־לאחד)' },
      { id: 'n_digit', q: 'מזהה את הספרות 1–10', sc: 'can', sign: 'עוד לא מזהה ספרות' },
      { id: 'n_more', q: 'יודע איפה יש יותר ואיפה פחות', sc: 'can', sign: 'מתקשה בהשוואת כמויות' },
      { id: 'n_add', q: 'פותר ״יש לך 3 ממתקים וקיבלת עוד 2 – כמה יש?״', sc: 'can', sign: 'עוד לא מחבר כמויות קטנות' },
      { id: 'n_pattern', q: 'ממשיך דגם (אדום־כחול־אדום־כחול...)', sc: 'can', sign: 'מתקשה להמשיך דגם' },
    ],
    consult: 'בגיל הזה זה לרוב עניין של תרגול; אם הקושי בולט מאוד – להתייעץ עם הגננת.',
    game: 'משחקי המספרים מתחילים בכמויות קטנות (עד 5), ועולים לחיבור וחיסור עד 10 רק כשזה יושב.',
  },
  {
    id: 'en', e: '🇬🇧', name: 'אנגלית', bands: ['mid', 'high'], challenge: null, focus: 'english',
    screen: { q: 'איך האנגלית שלו?', opts: [{ t: 'מבין ומדבר יפה', s: 0, strong: true }, { t: 'מכיר אותיות ומילים כמו בכיתה', s: 0 }, { t: 'עוד לא באמת התחיל / מתקשה קצת', s: 1 }, { t: 'מתקשה מאוד', s: 2 }] },
    deep: [
      { id: 'e_abc', q: 'מכיר את האותיות באנגלית ואת הצליל שלהן', sc: 'can', sign: 'עוד לא מכיר אותיות וצלילים באנגלית' },
      { id: 'e_read', q: 'קורא מילים פשוטות (cat, dog, sun)', sc: 'can', sign: 'עוד לא קורא מילים פשוטות' },
      { id: 'e_hear', q: 'מבין משפטים פשוטים כשמדברים אליו', sc: 'can', sign: 'מתקשה להבין אנגלית מדוברת' },
      { id: 'e_shy', q: 'מתבייש או מפחד לדבר באנגלית', sc: 'freq', sign: 'מתבייש לדבר באנגלית' },
    ],
    consult: 'בגיל הזה בדרך כלל לא צריך איש מקצוע – תרגול קצר ויומי עושה את רוב העבודה.',
    game: 'דיאנה מתחילה מרמה נמוכה יותר, והמילים חוזרות בחזרה מרווחת עד שהן יושבות.',
  },
  {
    id: 'att', e: '🎯', name: 'קשב, ריכוז ופעלתנות', bands: ALL, challenge: 'ריכוז', always: true,
    screen: { q: 'באופן כללי, איך הקשב והריכוז שלו ביחס לילדים בגילו?', opts: LEVEL4('מתרכז מצוין', 'כמו רוב הילדים', 'קצת מתקשה', 'מתקשה מאוד') },
    deep: [
      { id: 'a_sustain', q: 'מתקשה להישאר במשימה עד הסוף (שיעורי בית, משחק שקט)', sc: 'freq', sign: 'מתקשה להתמיד במשימה', k: 'in' },
      { id: 'a_distract', q: 'מוסח בקלות מרעשים או ממה שקורה סביבו', sc: 'freq', sign: 'מוסח בקלות', k: 'in' },
      { id: 'a_forget', q: 'שוכח הוראות באמצע, או שוכח מה הלך לעשות', sc: 'freq', sign: 'שוכח הוראות באמצע', k: 'in' },
      { id: 'a_careless', q: 'עושה טעויות של חוסר תשומת לב, מדלג על שאלות', sc: 'freq', sign: 'טעויות של חוסר תשומת לב', k: 'in' },
      { id: 'a_start', q: 'מתקשה להתחיל משימה – מתמהמה וצריך הרבה תזכורות', sc: 'freq', sign: 'מתקשה להתחיל משימות', k: 'in' },
      { id: 'a_org', q: 'מתקשה להתארגן (ילקוט, ציוד, סדר של פעולות)', sc: 'freq', bands: SCHOOL, sign: 'קושי בהתארגנות', k: 'in' },
      { id: 'h_sit', q: 'קם, זז ומתנועע הרבה כשצריך לשבת', sc: 'freq', sign: 'קשה לו לשבת במקום', k: 'hy' },
      { id: 'h_blurt', q: 'עונה לפני שהשאלה נגמרה, או קוטע אחרים', sc: 'freq', sign: 'עונה מהר מדי וקוטע', k: 'hy' },
      { id: 'h_wait', q: 'מתקשה מאוד לחכות לתורו', sc: 'freq', sign: 'מתקשה לחכות לתורו', k: 'hy' },
      { id: 'a_both', q: 'הקשיים האלה מופיעים גם בבית וגם ב' + 'מסגרת (גן / בית ספר)', sc: 'yn', sign: '', k: 'ctx' },
      { id: 'a_hyper', q: 'כשמשהו מעניין אותו – הוא מסוגל להתרכז בו הרבה זמן', sc: 'freq', pos: true, strength: 'מתרכז עמוק כשמשהו מעניין אותו – כדאי לחבר את הלמידה לתחומי העניין שלו' },
    ],
    consult: 'יש כמה סימנים שכדאי לבדוק: לשתף את המורה/הגננת (לשמוע אם היא רואה אותו דבר), ולהתייעץ עם רופא הילדים – שיכול להפנות לנוירולוג או לפסיכיאטר ילדים לאבחון קשב.',
    game: 'הסשנים קצרים יותר עם הצעה להפסקה, הזירה והמרוץ קצרים יותר, וכל משימה מחולקת לצעדים קטנים עם תגמול מיידי.',
  },
  {
    id: 'emo', e: '💛', name: 'רגש, ביטחון ומוטיבציה', bands: ALL, challenge: 'מוטיבציה', always: true,
    screen: { q: 'איך הוא מרגיש עם למידה ועם אתגרים?', opts: LEVEL4('אוהב אתגרים ונהנה ללמוד', 'בסדר, כמו רוב הילדים', 'לפעמים נמנע או מתוסכל', 'שונא ללמוד / נלחץ מאוד') },
    deep: [
      { id: 'e_quit', q: 'מוותר מהר אחרי טעות או כשמשהו קשה', sc: 'freq', sign: 'מוותר מהר אחרי טעות' },
      { id: 'e_upset', q: 'מתוסכל מאוד – בוכה או כועס – כשהוא לא מצליח', sc: 'freq', sign: 'תסכול חזק כשלא מצליח' },
      { id: 'e_lose', q: 'קשה לו מאוד להפסיד במשחקים', sc: 'freq', sign: 'קשה לו מאוד להפסיד' },
      { id: 'e_self', q: 'אומר דברים כמו ״אני טיפש״ או ״אני לא יודע כלום״', sc: 'freq', sign: 'דימוי עצמי נמוך סביב למידה' },
      { id: 'e_anx', q: 'נלחץ ממבחנים, מקריאה בקול מול אחרים או מטעויות', sc: 'freq', sign: 'לחץ סביב מבחנים וטעויות' },
      { id: 'e_need', q: 'צריך הרבה שכנוע, עידוד או פרסים כדי להתחיל ללמוד', sc: 'freq', sign: 'צריך הרבה עידוד כדי להתחיל' },
      { id: 'e_curious', q: 'סקרן – שואל שאלות ורוצה לדעת איך דברים עובדים', sc: 'freq', pos: true, strength: 'סקרן ושואל שאלות' },
    ],
    consult: 'אם התסכול או הלחץ חזקים ונמשכים – כדאי לשתף את יועצת בית הספר, ואם צריך – פסיכולוג ילדים.',
    game: 'אחרי כל טעות יש רמז והזדמנות שנייה, בתחרויות הוא מנצח ברוב הפעמים (בערך 70%), והמשחק מדגיש התקדמות ולא ציונים.',
  },
];

/** רקע: אבחנות, טיפולים, ראייה ושמיעה, שפה בבית, זמן ישיבה – לא מקבל ציון, אבל נכנס לתמונה */
export const DIAGNOSES = ['הפרעת קשב (ADHD)', 'לקות קריאה (דיסלקציה)', 'לקות כתיבה (דיסגרפיה)', 'לקות בחשבון (דיסקלקוליה)', 'עיכוב שפתי / דיבור', 'חרדה', 'על הרצף האוטיסטי', 'אחר'];
export const SUPPORT = ['מורת שילוב / חינוך מיוחד', 'מורה פרטי', 'ריפוי בעיסוק', 'קלינאית תקשורת', 'טיפול רגשי', 'טיפול תרופתי לקשב'];
export const BACKGROUND = [
  { id: 'b_dx', q: 'אבחנות שכבר יש (אפשר כמה)', multi: DIAGNOSES },
  { id: 'b_check', q: 'דברים שנמצאים עכשיו בבירור (אפשר כמה)', multi: DIAGNOSES },
  { id: 'b_sup', q: 'עזרה שהוא מקבל היום (אפשר כמה)', multi: SUPPORT },
  { id: 'b_eyes', q: 'בדיקת ראייה ושמיעה בשנה האחרונה?', opts: ['כן, הכול תקין', 'כן, יש משקפיים / ממצא', 'לא נבדק', 'לא זוכר'] },
  { id: 'b_family', q: 'יש במשפחה הקרובה (הורים, אחים) קושי בקריאה, כתיבה או קשב?', opts: ['כן', 'לא', 'לא בטוח'] },
  { id: 'b_lang', q: 'השפה בבית', opts: ['עברית', 'עברית ועוד שפה', 'בעיקר שפה אחרת'] },
  { id: 'b_sit', q: 'כמה זמן הוא מצליח לשבת ברצף על משימה לימודית?', opts: ['פחות מ־5 דקות', '5–10 דקות', '10–20 דקות', 'יותר מ־20 דקות'] },
  { id: 'b_when', q: 'מתי הוא הכי פנוי ללמוד?', opts: ['בבוקר', 'אחרי הצהריים', 'בערב', 'משתנה'] },
];

const has = (it, band) => !it.bands || it.bands.includes(band);
export const domainsFor = band => DOMAINS.filter(d => has(d, band)).map(d => ({ ...d, deep: d.deep.filter(i => has(i, band)) }));
/** האם לפתוח את שאלות העומק: התחום תמיד נבדק, או שההורה סימן קושי בשאלת הפתיחה */
export const openDeep = (d, A) => d.always || ((A[d.id] != null) && d.screen.opts[A[d.id]] && d.screen.opts[A[d.id]].s > 0);
const optsOf = it => it.opts || SCALES[it.sc];
const maxOf = it => Math.max(...optsOf(it).map(o => o.s));

/** בונה את התמונה מתוך התשובות. A = {domainId: index, itemId: index, b_xxx: index | [names]} */
export function buildPicture(A, grade, name = 'הילד') {
  const band = bandOf(grade), out = [], strengths = [], recs = [];
  for (const d of domainsFor(band)) {
    const si = A[d.id]; if (si == null) continue;
    const so = d.screen.opts[si], deepOn = openDeep(d, A);
    let num = 0, den = 0; const signs = [], dStr = [];
    if (deepOn) for (const it of d.deep) {
      if (it.k === 'ctx') continue;
      if (!it.pos) den += maxOf(it);   // שאלה שלא סומנה = "לא ראינו את זה" (0)
      const a = A[it.id]; if (a == null) continue; const o = optsOf(it)[a]; if (!o) continue;
      if (it.pos) { if (o.s >= 2) dStr.push(it.strength); continue; }
      num += o.s;
      if (o.s >= 2 && it.sign) signs.push(it.sign);
    }
    const sN = so.s / 2, dN = den ? num / den : null;
    const score = dN == null ? sN : Math.max(dN, .4 * sN + .6 * dN);
    let level = so.strong && (dN == null || dN < .2) ? 'strong' : score < .2 ? 'ok' : score < .45 ? 'watch' : 'hard';
    let consult = level === 'hard';
    // 🎯 קשב: לפי מספר הסימנים שמופיעים "לעתים קרובות" ומעלה (לא אבחון – סימן לבדוק)
    if (d.id === 'att') {
      const cnt = k => d.deep.filter(it => it.k === k && A[it.id] != null && optsOf(it)[A[it.id]].s >= 2).length;
      const nIn = cnt('in'), nHy = cnt('hy'), both = A.a_both === 0;
      consult = (nIn >= 4 || nHy >= 3) && (both || A.a_both == null || level === 'hard');
      if (consult && level === 'watch') level = 'hard';
      if (!consult && level === 'hard' && nIn < 3 && nHy < 2) level = 'watch';
    }
    // 📖 קריאה: מבין טוב בשמיעה ומתקשה בקריאה + היסטוריה משפחתית – סיבה טובה לבדוק
    if (d.id === 'read' && level !== 'ok' && level !== 'strong' && A.r_listen === 0 && signs.length >= 2) consult = true;
    if (level === 'strong') strengths.push(d.name);
    strengths.push(...dStr);
    out.push({ id: d.id, e: d.e, name: d.name, level, score: Math.round(score * 100) / 100, signs, consult, consultText: consult ? d.consult : '', game: level === 'watch' || level === 'hard' ? d.game : '', challenge: d.challenge, focus: d.focus, focusKid: d.focusKid });
  }
  // רקע
  const multi = id => (Array.isArray(A[id]) ? A[id] : []);
  const dx = multi('b_dx'), check = multi('b_check'), sup = multi('b_sup');
  const eyes = BACKGROUND.find(b => b.id === 'b_eyes').opts[A.b_eyes], fam = A.b_family === 0;
  const readD = out.find(x => x.id === 'read' || x.id === 'pre');
  if (readD && readD.signs.some(s => /השורה/.test(s)) && eyes !== BACKGROUND.find(b => b.id === 'b_eyes').opts[0]) recs.push('👓 הוא מאבד את השורה בקריאה – כדאי לעשות בדיקת ראייה אצל אופטומטריסט (לפעמים זה כל הסיפור).');
  if (fam && readD && readD.level !== 'ok' && readD.level !== 'strong') { readD.consult = true; readD.consultText = readD.consultText || DOMAINS.find(x => x.id === readD.id).consult; }
  for (const x of out) if (x.consult) recs.push(`${x.e} ${x.name}: ${x.consultText}`);
  const sit = A.b_sit, sessionMin = sit == null ? null : [6, 8, 12, 15][sit];
  // מה הכי שווה לחזק (לאונבורדינג המשותף) – לפי הציון, רק תחומים עם קושי
  const order = out.filter(x => x.level === 'watch' || x.level === 'hard').sort((a, b) => b.score - a.score);
  const focus = [...new Set(order.flatMap(x => {
    if (x.id === 'math' && A.m_times != null && optsOf(DOMAINS.find(d => d.id === 'math').deep.find(i => i.id === 'm_times'))[A.m_times].s >= 2) return ['times'];   // אחד מכל תחום
    return x.focus ? [x.focus] : [];
  }))].slice(0, 2);
  const focusKid = [...new Set(order.map(x => x.focusKid).filter(Boolean))].slice(0, 2);
  const challenges = [...new Set(out.filter(x => (x.level === 'watch' || x.level === 'hard') && x.challenge).map(x => x.challenge))];
  const reading = band === 'gan' ? 'עוד לומד את האותיות' : (A.r_level != null ? DOMAINS[0].level.opts[A.r_level] : null);
  const good = out.filter(x => x.level === 'strong').map(x => x.name), work = order.map(x => x.name);
  const summary = [
    good.length ? `${name} חזק ב${good.join(', ')}.` : '',
    work.length ? `שווה לחזק: ${work.join(', ')}.` : `לא עלו קשיים בולטים – ${name} מתפתח יפה לגילו.`,
    recs.length ? `יש ${recs.length === 1 ? 'נקודה אחת' : recs.length + ' נקודות'} שכדאי לבדוק עם איש מקצוע.` : '',
  ].filter(Boolean).join(' ');
  return { v: DIAG_V, band, domains: out, strengths: [...new Set(strengths)], recs, dx, check, sup, sessionMin, focus, focusKid, challenges, reading, summary };
}

export const LEVEL_UI = {
  strong: { t: 'חוזקה', e: '💪', c: '#1f9e52' },
  ok: { t: 'מתאים לגיל', e: '✅', c: '#3a8be0' },
  watch: { t: 'שווה לחזק', e: '🟡', c: '#c98a00' },
  hard: { t: 'קושי בולט', e: '🟠', c: '#d9534f' },
};
export const DISCLAIMER = 'זה לא אבחון. השאלון עוזר לנו להכיר את הילד ולהתאים את המשחק. רק איש מקצוע (מאבחן/ת, רופא/ה, קלינאית, מרפאה בעיסוק) יכול לאבחן. כשמשהו מסומן "כדאי לבדוק" – זו המלצה להתייעץ, לא קביעה.';
