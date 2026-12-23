/* ✍️ מנוקד → כתיב מלא (בלי ניקוד).
   הטקסטים במשחק כתובים בכתיב חסר עם ניקוד. ילד שקורא בלי ניקוד צריך לראות כתיב מלא ("גיבור", "בוקר", "מעניין"),
   לא את אותן אותיות בלי הנקודות ("גבור", "בקר", "מענין").
   הכללים (לפי כללי הכתיב המלא, בקירוב טוב):
   • קובוץ ← ו (קֻפְסָה ← קופסה)
   • חולם חסר ← ו (בֹּקֶר ← בוקר), חוץ מלפני א נחה (לֹא, רֹאשׁ) ולפני ה סופית (פֹּה, כֹּה)
   • חיריק חסר בהברה פתוחה או לפני דגש ← י (סִפּוּר ← סיפור), לא בהברה סגורה (מִשְׂחָק)
   • ו עיצורית באמצע מילה ← וו (תִּקְוָה ← תקווה); י עיצורית ← יי (מְעַנְיֵן ← מעניין)
   החריגים הנפוצים מתוקנים ברשימה בסוף. */
const L = /[\u05D0-\u05EA]/;
const VOW = /[\u05B4-\u05BB\u05C7]/;                 // תנועה מלאה (חיריק..קובוץ, קמץ קטן)
const HATAF = /[\u05B1-\u05B3]/;
const SHVA = '\u05B0', HIRIQ = '\u05B4', HOLAM = /[\u05B9\u05BA]/, QUB = '\u05BB', DAG = '\u05BC';
const NIK = /[\u0591-\u05C7]/g;
const ROOT_M = ['מלה', 'מלים', 'מלת', 'מלות', 'מלא', 'מטה', 'מטת', 'מטות', 'מדה', 'מדות', 'מדת', 'מנוי', 'מצוי'];
const EXC = new Map(Object.entries({
  אימא: 'אמא', הינה: 'הנה', מושה: 'משה', מיים: 'מים', ומיים: 'ומים', במיים: 'במים', המיים: 'המים', למיים: 'למים',
  כולל: 'כולל', אבל: 'אבל', זאת: 'זאת', מילא: 'מילא', כוהן: 'כוהן', צוהריים: 'צוהריים', שלומה: 'שלמה', עכשו: 'עכשיו', יעקוב: 'יעקב', חייה: 'חיה', חייות: 'חיות', לוא: 'לא', ולוא: 'ולא', שלוא: 'שלא', כשלוא: 'כשלא',
}));

function word(w) {
  // לאשכולות: אות + סימנים
  const cl = [];
  for (const ch of w) { if (L.test(ch)) cl.push({ l: ch, m: '' }); else if (cl.length) cl[cl.length - 1].m += ch; else cl.push({ l: '', m: ch }); }
  const letters = cl.filter(c => c.l);
  if (!letters.length) return w.replace(NIK, '');
  let out = '';
  for (let i = 0; i < letters.length; i++) {
    const c = letters[i], n = letters[i + 1], m = c.m, first = i === 0, last = i === letters.length - 1;
    const nVow = n && (VOW.test(n.m) || HATAF.test(n.m));
    let s = c.l;
    if (c.l === 'ו') {
      const shuruk = m.includes(DAG) && !VOW.test(m) && !HATAF.test(m) && !m.includes(SHVA);
      const holamMale = HOLAM.test(m);
      const cons = !shuruk && !holamMale;
      // ו עיצורית באמצע מילה (עם תנועה) ← וו, לא ליד ו אחרת
      if (cons && !first && !last && (VOW.test(m) || m.includes(DAG)) && !out.endsWith('ו') && !(n && n.l === 'ו')) s = 'וו';
    } else if (c.l === 'י') {
      const hasV = VOW.test(m);
      // י עיצורית עם תנועה באמצע מילה ← יי. לא בהתחלה/בסוף, לא ליד י/ו, ולא י בלי דגש לפני ה סופית (היסטוריה)
      const beforeFinalH = n && n.l === 'ה' && !VOW.test(n.m) && letters.length - 1 === i + 1;
      const segolate = m.includes(HIRIQ) && !m.includes(DAG) && n && i + 1 === letters.length - 1 && n.l !== 'ם';   // בַּיִת, זַיִת, עַיִן
      const dual = m.includes(HIRIQ) && n && n.l === 'ם' && i + 1 === letters.length - 1;   // שָׁמַיִם, מַיִם
      const baseStart = !dual && i <= 3 && letters.slice(0, i).every(x => 'ובהלמשכ'.includes(x.l));
      if (hasV && !baseStart && !/[וי]$/.test(out) && !m.includes(QUB) && !HOLAM.test(m) && !first && !last && !out.endsWith('י') && !(n && (n.l === 'י' || n.l === 'ו')) && !segolate && !(beforeFinalH && !m.includes(DAG)) ) s = 'יי';
    }
    // קובוץ
    if (m.includes(QUB)) s += 'ו';
    // חולם חסר
    else if (HOLAM.test(m) && c.l !== 'ו' && !(n && n.l === 'ו')) {
      // א נחה באמצע מילה (רֹאשׁ, זֹאת) – בלי ו; בסוף מילה (לִקְרֹא) – עם ו
      const quietA = n && n.l === 'א' && !VOW.test(n.m) && !HATAF.test(n.m) && i + 1 < letters.length - 1;
      const finalH = n && n.l === 'ה' && i + 1 === letters.length - 1 && !VOW.test(n.m);
      if (!quietA && !finalH) s += 'ו';
    }
    // חיריק חסר
    else if (m.includes(HIRIQ) && c.l !== 'י' && n && n.l !== 'י') {
      const n2 = letters[i + 2], materNext = n2 && n2.l === 'ו' && (HOLAM.test(n2.m) || (n2.m.includes(DAG) && !VOW.test(n2.m)));
      // פתוחה: לאות הבאה יש תנועה, או דגש (חזק), או שאחריה ו של שורוק/חולם (שִׁעוּר)
      const open = nVow || n.m.includes(DAG) || (materNext && !n.m.includes(SHVA));
      const closed = !open || n.m.includes(SHVA);
      // מִ של "מִן" לפני דגש (מִכָּאן, מִמֶּנִּי, מִשֶּׁלָּנוּ) והִ של הפעיל (הִגִּיעַ, הִצִּיל) – בלי י. חוץ ממילים שהמ' בהן שורשית (מִלָּה, מִטָּה)
      const atBase = letters.slice(0, i).every(x => 'ושכ'.includes(x.l));
      const rest = letters.slice(i).map(x => x.l).join('');
      const assim = n.m.includes(DAG) && atBase && ((c.l === 'מ' && !ROOT_M.some(r => rest.startsWith(r))) || c.l === 'ה');
      if (!closed && !assim) s += 'י';
    }
    out += s;
  }
  if (EXC.has(out)) return EXC.get(out);
  for (let k = 1; k <= 2 && k < out.length - 1; k++) {   // אותו חריג אחרי תחילית (וְהִנֵּה, לְאִמָּא)
    if (!/^[ובהלכ]+$/.test(out.slice(0, k))) break;
    if (EXC.has(out.slice(k))) return out.slice(0, k) + EXC.get(out.slice(k));
  }
  return out;
}

/** מחרוזת מנוקדת ← כתיב מלא בלי ניקוד. טקסט בלי ניקוד נשאר כמו שהוא. */
export function maleHe(s) {
  s = String(s ?? '');
  if (!/[\u05B0-\u05C7]/.test(s)) return s;
  // שֵׁנָה (שינה) – כתיב מלא חריג, לפי הניקוד (בלי לגעת ב"שָׁנָה")
  s = s.replace(/(^|[^\u05D0-\u05EA\u0591-\u05C7])([\u05D5\u05D4\u05D1\u05DC\u05DE\u05E9\u05DB][\u05B0-\u05BC\u05C1\u05C2]*)?\u05E9(?=[\u05BC\u05C1]*\u05B5)[\u05BC\u05C1\u05B5]+\u05E0\u05B8\u05D4(?![\u05D0-\u05EA\u0591-\u05C7])/g, (a, b, pf) => `${b}${pf || ''}שִׁינָה`);
  return s.replace(/[\u05D0-\u05EA\u0591-\u05C7]+/g, word).replace(NIK, '');
}
