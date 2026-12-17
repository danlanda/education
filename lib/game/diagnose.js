/* 🧩 "התמונה של הילד": שאלון קשיי למידה להורה – חלק 1 של האונבורדינג.
   רק קשיי למידה (קריאה, הבנה, כתיבה, חשבון, אנגלית; בגן – מוכנות לקריאה, מספרים ומוטוריקה עדינה).
   בכוונה בלי שום דבר שקשור למצב בריאותי או נפשי – כולל קשב: לא שואלים על קשב, רגש, אבחנות, טיפולים, תרופות, משפחה או בריאות.
   התשובות נשמרות בטבלה נפרדת (child_assessments, רק להורים); למשחק עובר רק מה שנגזר מהן.
   לפי הגיל: גן (0), א–ב, ג–ד, ה–ו. בכל תחום – שאלת פתיחה, ואם ההורה מסמן קושי
   נפתחות שאלות עומק שמבינות איפה בדיוק הקושי. התוצאה: תמונה – חוזקות, מה תקין, מה שווה לחזק, ומתי כדאי להתייעץ
   עם איש מקצוע. מזה נגזרים: פרופיל הלמידה של המשחק (רמת קריאה + קשיים), אורך סשן, ומה מוצע לחזק באונבורדינג המשותף.
   ⚠️ זה לא אבחון. השאלון עוזר להבין ולהתאים את המשחק; אבחון אמיתי עושה רק איש מקצוע. */

export const DIAG_V = 2;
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
      { id: 'r_long', q: 'מתקשה להתמיד בטקסט ארוך (פרק בספר, כתבה) – עוצר באמצע', sc: 'freq', bands: ['high'], sign: 'קושי בקריאת טקסטים ארוכים' },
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
      { id: 'c_main', q: 'מתקשה למצוא את הרעיון המרכזי בטקסט או לסכם אותו במשפט אחד', sc: 'freq', bands: ['mid', 'high'], sign: 'קושי בזיהוי הרעיון המרכזי ובסיכום' },
      { id: 'c_info', q: 'מתקשה ללמוד מטקסט מידע (ספר לימוד, אתר) ולענות עליו בשיעורי בית', sc: 'freq', bands: ['high'], sign: 'קושי בלמידה מטקסט מידע' },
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
      { id: 'w_org', q: 'מתקשה לארגן חיבור או תשובה ארוכה (פתיחה, פסקאות, סיום)', sc: 'freq', bands: ['high'], sign: 'קושי בארגון טקסט כתוב' },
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
      { id: 'm_frac', q: 'מתבלבל בשברים, במספרים עשרוניים או באחוזים', sc: 'freq', bands: ['high'], sign: 'קושי בשברים, עשרוניים ואחוזים' },
      { id: 'm_multi', q: 'בבעיה של כמה שלבים – הולך לאיבוד באמצע', sc: 'freq', bands: ['high'], sign: 'קושי בבעיות של כמה שלבים' },
      { id: 'm_avoid', q: 'נמנע מתרגילי חשבון או מתעייף מהם מהר', sc: 'freq', sign: 'נמנע מחשבון ומתעייף ממנו' },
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
    id: 'sci', e: '🔬', name: 'מדעים', bands: SCHOOL, challenge: null,
    screen: { q: 'איך הוא עם מדעים – טבע, חלל, ניסויים, איך דברים עובדים?', opts: LEVEL4('סקרן מאוד ומבין יפה', 'כמו רוב הכיתה', 'קצת מתקשה / לא מתעניין', 'מתקשה מאוד') },
    deep: [
      { id: 's_why', q: 'כמעט לא שואל ״למה?״ ו״איך זה עובד?״ על דברים שהוא רואה', sc: 'freq', sign: 'סקרנות מדעית שעוד לא התעוררה' },
      { id: 's_explain', q: 'מתקשה להסביר תופעה במילים שלו (למה יורד גשם, למה יש לילה)', sc: 'freq', sign: 'קושי בהסבר של תופעות' },
      { id: 's_terms', q: 'מתבלבל במושגים שלמדו בכיתה (צמח/בעל חיים, מוצק/נוזל, כוכב/כוכב לכת)', sc: 'freq', sign: 'בלבול במושגים מדעיים' },
      { id: 's_guess', q: 'מתקשה לנחש מה יקרה בניסוי ולבדוק אם צדק', sc: 'freq', bands: ['mid', 'high'], sign: 'קושי בהשערה ובבדיקה' },
      { id: 's_chart', q: 'מתקשה לקרוא טבלה או גרף פשוט', sc: 'freq', bands: ['mid', 'high'], sign: 'קושי בקריאת טבלה וגרף' },
    ],
    consult: 'בדרך כלל לא צריך איש מקצוע – ניסויים קטנים בבית ושיחות על ״למה?״ עושים את רוב העבודה. אם הקושי הוא בעיקר בקריאת השאלות – זה שייך לתחום הקריאה.',
    game: 'עולמות המעבדה, החלל והטבע יופיעו מוקדם, עם ניסויים בבית יחד איתכם והסברים קצרים בקול.',
  },
  {
    id: 'en', e: '🇬🇧', name: 'אנגלית', bands: ['mid', 'high'], challenge: null, focus: 'english',
    screen: { q: 'איך האנגלית שלו?', opts: [{ t: 'מבין ומדבר יפה', s: 0, strong: true }, { t: 'מכיר אותיות ומילים כמו בכיתה', s: 0 }, { t: 'עוד לא באמת התחיל / מתקשה קצת', s: 1 }, { t: 'מתקשה מאוד', s: 2 }] },
    deep: [
      { id: 'e_abc', q: 'מכיר את האותיות באנגלית ואת הצליל שלהן', sc: 'can', sign: 'עוד לא מכיר אותיות וצלילים באנגלית' },
      { id: 'e_read', q: 'קורא מילים פשוטות (cat, dog, sun)', sc: 'can', sign: 'עוד לא קורא מילים פשוטות' },
      { id: 'e_hear', q: 'מבין משפטים פשוטים כשמדברים אליו', sc: 'can', sign: 'מתקשה להבין אנגלית מדוברת' },
      { id: 'e_speak', q: 'כמעט לא אומר מילים באנגלית בעצמו', sc: 'freq', sign: 'עוד לא אומר מילים באנגלית בעצמו' },
    ],
    consult: 'בגיל הזה בדרך כלל לא צריך איש מקצוע – תרגול קצר ויומי עושה את רוב העבודה.',
    game: 'דיאנה מתחילה מרמה נמוכה יותר, והמילים חוזרות בחזרה מרווחת עד שהן יושבות.',
  },
];

/** הרגלי למידה (לא מקבלים ציון): עוזרים להתאים את אורך המשחק ואת הדרך שבה הוא מסביר */
export const HOW_HELPS = ['כשמסבירים לו בקול', 'עם תמונות ודוגמאות', 'כשהוא עושה בידיים', 'כשזה משחק או תחרות', 'בשקט, בקצב שלו'];
export const BACKGROUND = [
  { id: 'b_sit', q: 'כמה זמן הוא מצליח לשבת ברצף על משימה לימודית?', opts: ['פחות מ־5 דקות', '5–10 דקות', '10–20 דקות', 'יותר מ־20 דקות'] },
  { id: 'b_help', q: 'מה הכי עוזר לו ללמוד? (אפשר כמה)', multi: HOW_HELPS },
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
    // 📖 קריאה: מבין טוב בשמיעה ומתקשה בקריאה – סיבה טובה לבדוק
    if (d.id === 'read' && level !== 'ok' && level !== 'strong' && A.r_listen === 0 && signs.length >= 2) consult = true;
    if (level === 'strong') strengths.push(d.name);
    strengths.push(...dStr);
    out.push({ id: d.id, e: d.e, name: d.name, level, score: Math.round(score * 100) / 100, signs, consult, consultText: consult ? d.consult : '', game: level === 'watch' || level === 'hard' ? d.game : '', challenge: d.challenge, focus: d.focus, focusKid: d.focusKid });
  }
  const multi = id => (Array.isArray(A[id]) ? A[id] : []);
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
  return { v: DIAG_V, band, domains: out, strengths: [...new Set(strengths)], recs, helps: multi('b_help'), sessionMin, focus, focusKid, challenges, reading, summary };
}

/** רק תשובות לשאלות שקיימות בגרסה הנוכחית (שאלות ישנות/רגישות שהוסרו – נזרקות) */
export function cleanAnswers(A = {}) {
  const ids = new Set([...DOMAINS.flatMap(d => [d.id, ...(d.level ? [d.level.id] : []), ...d.deep.map(i => i.id)]), ...BACKGROUND.map(b => b.id)]);
  return Object.fromEntries(Object.entries(A).filter(([k]) => ids.has(k)));
}
/** מה נשמר בעמודת result (לתצוגה ולהשוואה לאורך זמן) */
export const resultOf = pic => ({ summary: pic.summary, levels: Object.fromEntries(pic.domains.map(d => [d.id, d.level])), focus: pic.focus, focusKid: pic.focusKid, challenges: pic.challenges, consult: pic.domains.filter(d => d.consult).map(d => d.id) });

export const LEVEL_UI = {
  strong: { t: 'חוזקה', e: '💪', c: '#1f9e52' },
  ok: { t: 'מתאים לגיל', e: '✅', c: '#3a8be0' },
  watch: { t: 'שווה לחזק', e: '🟡', c: '#c98a00' },
  hard: { t: 'קושי בולט', e: '🟠', c: '#d9534f' },
};
export const DISCLAIMER = 'זה לא אבחון. השאלון עוזר להבין איפה הלמידה קשה ולהתאים את המשחק. רק איש מקצוע (מאבחן/ת דידקטי/ת, קלינאית תקשורת, מרפאה בעיסוק) יכול לאבחן קשיי למידה. כשמשהו מסומן "כדאי לבדוק" – זו המלצה להתייעץ, לא קביעה. התשובות נשמרות רק אצלכם, ההורים – הן לא מגיעות למשחק.';
/** מה שעובר למשחק: רק מה שנגזר מהשאלון – בלי התשובות עצמן */
export const gameView = pic => {
  const r = pic.domains.find(d => d.id === 'read');
  // 📖 קושי בקריאה: המשחק מגדיל אותיות ומקריא בקול כבר ב"בונים יחד" (רק דגל – בלי התשובות)
  return { at: new Date().toISOString(), focus: pic.focus, focusKid: pic.focusKid, ...(r && (r.level === 'hard' || r.level === 'watch') ? { readHelp: r.level } : {}) };
};
/** ניקוד כברירת מחדל: גן–ב׳ תמיד; מי שקורא בלי ניקוד, או מכיתה ה׳ – בלי (ההורה יכול לשנות באזור ההורים) */
export const nikudDefault = (grade, reading) => {
  const g = +grade || 0;
  if (g <= 2) return true;
  if (reading && /אותיות/.test(reading)) return true;
  if (reading === 'קורא בלי ניקוד') return false;
  if (reading && /ניקוד/.test(reading)) return true;   // קורא עם ניקוד – גם בכיתות הגבוהות
  return g < 5;
};
