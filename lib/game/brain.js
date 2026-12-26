/* ==========================================================================
   🧠 מְעַבֶּדֶת הַטְּרִיקִים + מִשְׂחֲקֵי חֲשִׁיבָה
   • מְעַבֶּדֶת הַטְּרִיקִים (לָגוּר, כִּיתָּה ג'): כָּל טְרִיק = 4 שְׁלַבִּים –
       1. הַטְּרִיק (הֶסְבֵּר קָצָר + דֻּוגְמָה)  2. נִיצָּחוֹן מָהִיר (5 תַּרְגִּילִים)
       3. הַמַּלְכֹּודֶת (מִקְרֶה שֶׁבּוֹ הַטְּרִיק "נִשְׁבַּר" – לָמָּה?)  4. מָתַי כְּדַאי (בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק עוֹזֵר)
     רַעְיוֹן כְּלָלִי שֶׁל "קֹדֶם טְרִיק – וְאָז חָקַר". הַתֹּוכֶן, הַטְּרִיקִים וְהָעִיצּוּב – שֶׁלָּנוּ.
   • מִשְׂחֲקֵי חֲשִׁיבָה: נַחֵשׁ אֶת הַמִּסְפָּר, חוֹתְכִים מִלְּבֵנִים, מִגְדְּלֵי הַטַּבָּעוֹת, פּוֹרֵץ הַקּוֹד.
     בַּגַּן: רַק נַחֵשׁ אֶת הַמִּסְפָּר (1–10/20) וּמִגְדְּלֵי הַטַּבָּעוֹת (2–3 טַבָּעוֹת) – הַכֹּול בְּקוֹל.
   חוֹזֶה עִם הַמִּשְׂחָק (host) – כְּמוֹ בְּשַׁחְמָט: state/save/addCoins/ticket/say/sfx/kids/girl/tx/home/log.
   מַצָּב: S.brain – לֹא מֵאֲפָסִים אַף פַּעַם, רַק מַשְׁלִימִים שָׂדוֹת חֲסֵרִים.
   מָתֵמָטִיקָה כְּתוּבָה בְּתוֹךְ {…} וּמֻוצֶּגֶת מִשְּׂמֹאל לַיָּמִין.
   ========================================================================== */

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick1 = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// n תרגילים בלי כפילויות
const uniq = (gen, n) => { const out = [], seen = new Set(); for (let k = 0, t = 0; out.length < n && t < 200; t++) { const p = gen(k); if (seen.has(p.q) && t < 150) continue; seen.add(p.q); out.push(p); k++; } return out; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- הטריקים ---------- */
// gen(i) → { q: 'תרגיל', a: מספר, hint: [צעדים] }. learn.ex.steps / trap.work – צעדים מוצגים.
// trap.why[0] ו־pick.opts[0] הם הנכונים (מערבבים בתצוגה).
export const TRICKS = [
  {
    id: 'p9', e: '9️⃣', n: 'פְּלוּס 9 בִּשְׁנִיָּה',
    learn: ['קָשֶׁה לְחַבֵּר 9? חַבֵּר 10 – זֶה הֲכִי קַל!', 'וְאָז קַח 1 בַּחֲזָרָה, כִּי 9 זֶה 10 פָּחוֹת 1.'],
    ex: { q: '34 + 9', steps: ['{34 + 10 = 44}', '{44 − 1 = 43}'], a: 43 },
    gen: i => {
      if (i === 4) { const a = rnd(21, 69); return { q: `${a} + 19`, a: a + 19, hint: [`{${a} + 20 = ${a + 20}}`, `{${a + 20} − 1 = ?}`] }; }
      const a = rnd(12, 88); return { q: `${a} + 9`, a: a + 9, hint: [`{${a} + 10 = ${a + 10}}`, `{${a + 10} − 1 = ?}`] };
    },
    trap: {
      q: '52 − 9', work: ['{52 − 10 = 42}', '{42 − 1 = 41}'], wrong: 41, a: 43, opts: [43, 41, 42],
      why: ['כְּשֶׁהוֹרַדְנוּ 10 הוֹרַדְנוּ 1 יוֹתֵר מִדַּי – צָרִיךְ לְהַחְזִיר אוֹתוֹ: פְּלוּס 1', 'הוּא טָעָה בְּחִישּׁוּב שֶׁל 52 פָּחוֹת 10', 'אָסוּר לְהִשְׁתַּמֵּשׁ בַּטְּרִיק כְּשֶׁיֵּשׁ מִינוּס'],
      explain: ['כְּשֶׁמּוֹרִידִים 10 בִּמְקוֹם 9, מוֹרִידִים אֶחָד יוֹתֵר מִדַּי.', 'אָז מַחֲזִירִים אוֹתוֹ: {52 − 10 = 42}, וְאָז {42 + 1 = 43}.'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק הַזֶּה עוֹזֵר?', opts: ['{37 + 9}', '{37 + 2}', '{37 + 10}'], explain: 'הַטְּרִיק עוֹזֵר כְּשֶׁמּוֹסִיפִים 9: הוֹפְכִים אוֹתוֹ ל־10, וְעוֹד צַעַד קָטָן.' },
  },
  {
    id: 'x5', e: '✋', n: 'כָּפוּל 5 = חֵצִי שֶׁל כָּפוּל 10',
    learn: ['כָּפוּל 10 זֶה הֲכִי קַל: מוֹסִיפִים 0 בַּסּוֹף.', 'כָּפוּל 5 זֶה חֲצִי מִכָּפוּל 10. אָז קֹדֶם כָּפוּל 10, וְאָז חֵצִי!'],
    ex: { q: '5 × 8', steps: ['{8 × 10 = 80}', 'חֵצִי שֶׁל 80: {80 ÷ 2 = 40}'], a: 40 },
    gen: i => { const n = i < 3 ? 2 * rnd(2, 12) : 2 * rnd(1, 9) + 1; return { q: `5 × ${n}`, a: 5 * n, hint: [`{${n} × 10 = ${n * 10}}`, `חֵצִי שֶׁל ${n * 10}: {${n * 10} ÷ 2 = ?}`] }; },
    trap: {
      q: '5 × 9', work: ['חֵצִי שֶׁל 9 = 4', '{4 × 10 = 40}'], wrong: 40, a: 45, opts: [45, 40, 50],
      why: ['חֵצִי שֶׁל 9 הוּא לֹא 4 – נִשְׁאַר עוֹד חֵצִי. עָדִיף קֹדֶם כָּפוּל 10, וְרַק אַחַר כָּךְ חֵצִי', 'כָּפוּל 5 זֶה בִּכְלָל לֹא חֵצִי שֶׁל כָּפוּל 10', 'צָרִיךְ לְהוֹסִיף 5 בַּסּוֹף'],
      explain: ['עִם מִסְפָּר אִי־זוּגִי עוֹשִׂים קֹדֶם כָּפוּל 10: {9 × 10 = 90}.', 'וְחֵצִי שֶׁל 90 זֶה 45. הַסֵּדֶר חָשׁוּב!'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק הַזֶּה עוֹזֵר?', opts: ['{5 × 14}', '{3 × 14}', '{10 × 14}'], explain: 'הַטְּרִיק הוּא בִּשְׁבִיל כָּפוּל 5. כָּפוּל 10 קַל גַּם בְּלִי טְרִיק.' },
  },
  {
    id: 'x9', e: '🖐️', n: 'כָּפוּל 9 = כָּפוּל 10 פָּחוֹת פַּעַם אַחַת',
    learn: ['9 זֶה 10 פָּחוֹת 1.', 'אָז 9 פְּעָמִים 6 זֶה 10 פְּעָמִים 6, פָּחוֹת 6 אֶחָד.'],
    ex: { q: '9 × 6', steps: ['{10 × 6 = 60}', '{60 − 6 = 54}'], a: 54 },
    gen: () => { const n = rnd(3, 12); return { q: `9 × ${n}`, a: 9 * n, hint: [`{10 × ${n} = ${10 * n}}`, `{${10 * n} − ${n} = ?}`] }; },
    trap: {
      q: '9 × 7', work: ['{10 × 7 = 70}', '{70 − 9 = 61}'], wrong: 61, a: 63, opts: [63, 61, 70],
      why: ['הוּא הוֹרִיד 9 בִּמְקוֹם 7 – צָרִיךְ לְהוֹרִיד אֶת הַמִּסְפָּר שֶׁכָּפַלְנוּ', 'צָרִיךְ לְהוֹסִיף 7 בִּמְקוֹם לְהוֹרִיד', '10 כָּפוּל 7 זֶה לֹא 70'],
      explain: ['לָקַחְנוּ 10 קְבוּצוֹת שֶׁל 7 בִּמְקוֹם 9 קְבוּצוֹת. יֵשׁ קְבוּצָה אַחַת שֶׁל 7 מְיֻתֶּרֶת.', 'אָז מוֹרִידִים 7: {70 − 7 = 63}. בְּדִיקָה: {6 + 3 = 9} – בִּכְפוּלוֹת שֶׁל 9 הַסְּפָרוֹת תָּמִיד מִסְתַּכְּמוֹת ב־9!'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק הַזֶּה עוֹזֵר?', opts: ['{9 × 8}', '{2 × 8}', '{9 + 8}'], explain: 'הַטְּרִיק הוּא בִּשְׁבִיל כָּפוּל 9: כָּפוּל 10, וְאָז מוֹרִידִים פַּעַם אַחַת.' },
  },
  {
    id: 'x4', e: '✌️', n: 'כָּפוּל 4 = כִּפְלַיִם וְעוֹד כִּפְלַיִם',
    learn: ['כִּפְלַיִם זֶה לְחַבֵּר מִסְפָּר לְעַצְמוֹ.', 'כָּפוּל 4? עוֹשִׂים כִּפְלַיִם – וְאָז עוֹד פַּעַם כִּפְלַיִם!'],
    ex: { q: '4 × 13', steps: ['{13 + 13 = 26}', '{26 + 26 = 52}'], a: 52 },
    gen: () => { const n = rnd(11, 25); return { q: `4 × ${n}`, a: 4 * n, hint: [`{${n} + ${n} = ${2 * n}}`, `{${2 * n} + ${2 * n} = ?}`] }; },
    trap: {
      q: '4 × 13', work: ['{13 + 13 = 26}', '{26 + 2 = 28}'], wrong: 28, a: 52, opts: [52, 28, 39],
      why: ['בַּפַּעַם הַשְּׁנִיָּה צָרִיךְ שׁוּב כִּפְלַיִם: 26 וְעוֹד 26 – לֹא לְהוֹסִיף 2', 'מַסְפִּיק לַעֲשׂוֹת כִּפְלַיִם פַּעַם אַחַת', 'כָּפוּל 4 זֶה פָּשׁוּט לְהוֹסִיף 4'],
      explain: ['כִּפְלַיִם וְעוֹד כִּפְלַיִם זֶה כָּפוּל 2 וְעוֹד כָּפוּל 2 – כְּלוֹמַר כָּפוּל 4.', 'אָז אַחֲרֵי 26 עוֹשִׂים שׁוּב כִּפְלַיִם: {26 + 26 = 52}.'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק הַזֶּה עוֹזֵר?', opts: ['{4 × 16}', '{5 × 16}', '{4 + 16}'], explain: 'הַטְּרִיק הוּא בִּשְׁבִיל כָּפוּל 4: כִּפְלַיִם, וְשׁוּב כִּפְלַיִם.' },
  },
  {
    id: 'r10', e: '🎯', n: 'מְעַגְּלִים לַעֲשֶׂרֶת',
    learn: ['קָשֶׁה לְחַבֵּר 38? חַבֵּר 40 – מִסְפָּר עָגֹל וְקַל!', 'וְאָז תּוֹרִיד אֶת מָה שֶׁהוֹסַפְתָּ: 2.'],
    ex: { q: '38 + 27', steps: ['{40 + 27 = 67}', '{67 − 2 = 65}'], a: 65 },
    gen: () => {
      const t = rnd(1, 6), o = pick1([7, 8, 9]), a = t * 10 + o, up = (t + 1) * 10, d = up - a;
      let b = rnd(12, 39); if (b % 10 === 0) b++;
      return { q: `${a} + ${b}`, a: a + b, hint: [`{${up} + ${b} = ${up + b}}`, `{${up + b} − ${d} = ?}`] };
    },
    trap: {
      q: '38 + 27', work: ['{40 + 27 = 67}', '{67 + 2 = 69}'], wrong: 69, a: 65, opts: [65, 69, 67],
      why: ['הוּא הוֹסִיף 2 יוֹתֵר מִדַּי, אָז צָרִיךְ לְהוֹרִיד 2 – לֹא לְהוֹסִיף', 'הוּא טָעָה בְּחִישּׁוּב שֶׁל 40 וְעוֹד 27', 'אָסוּר לְעַגֵּל מִסְפָּרִים בְּחִיבּוּר'],
      explain: ['עִיגַּלְנוּ לְמַעְלָה – כְּלוֹמַר הוֹסַפְנוּ 2 שֶׁלֹּא הָיוּ בַּתַּרְגִּיל.', 'עַכְשָׁיו מַחֲזִירִים אוֹתָם: {67 − 2 = 65}.'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הֲכִי כְּדַאי לְעַגֵּל?', opts: ['{49 + 26}', '{41 + 26}', '{40 + 26}'], explain: '49 הוּא כִּמְעַט 50 – מְעַגְּלִים, וּמוֹרִידִים רַק 1. ב־40 אֵין מָה לְעַגֵּל.' },
  },
  {
    id: 'c100', e: '💯', n: 'כַּמָּה חָסֵר עַד 100?',
    learn: ['כַּמָּה זֶה 100 פָּחוֹת 37? יֵשׁ טְרִיק!', 'כָּל סִפְרָה – כַּמָּה חָסֵר לָהּ עַד 9. וְהַסִּפְרָה הָאַחֲרוֹנָה – כַּמָּה חָסֵר לָהּ עַד 10.'],
    ex: { q: '100 − 37', steps: ['3 → עַד 9 חָסֵר 6', '7 → עַד 10 חָסֵר 3', 'הַתְּשׁוּבָה: {63}'], a: 63 },
    gen: () => { const t = rnd(1, 8), o = rnd(1, 9), n = t * 10 + o; return { q: `100 − ${n}`, a: 100 - n, hint: [`${t} → עַד 9 חָסֵר ${9 - t}`, `${o} → עַד 10 חָסֵר ${10 - o}`] }; },
    trap: {
      q: '100 − 40', work: ['4 → עַד 9 חָסֵר 5', '0 → עַד 10 חָסֵר 10', 'הַתְּשׁוּבָה: {510}'], wrong: 510, a: 60, opts: [60, 510, 50],
      why: ['כְּשֶׁהַמִּסְפָּר נִגְמָר ב־0 הַטְּרִיק נִשְׁבַּר. פָּשׁוּט עוֹשִׂים 10 פָּחוֹת 4, וּמוֹסִיפִים 0', 'הוּא טָעָה בְּחִישּׁוּב שֶׁל 9 פָּחוֹת 4', 'אִי אֶפְשָׁר לְחַשֵּׁב 100 פָּחוֹת 40'],
      explain: ['הַטְּרִיק עוֹבֵד רַק כְּשֶׁהַסִּפְרָה הָאַחֲרוֹנָה הִיא לֹא 0.', 'עִם 0 זֶה עוֹד יוֹתֵר קַל: {10 − 4 = 6}, אָז {100 − 40 = 60}.'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק עוֹבֵד?', opts: ['{100 − 46}', '{100 − 50}', '{100 + 46}'], explain: 'ב־50 הַסִּפְרָה הָאַחֲרוֹנָה הִיא 0 – שָׁם הַטְּרִיק נִשְׁבַּר. וּבַפְּלוּס בִּכְלָל לֹא צָרִיךְ אוֹתוֹ.' },
  },
  {
    id: 'x11', e: '🪄', n: 'כָּפוּל 11 – טְרִיק קֶסֶם',
    learn: ['כָּפוּל 11 לְמִסְפָּר שֶׁל שְׁתֵּי סְפָרוֹת – טְרִיק קֶסֶם!', 'מַפְרִידִים אֶת שְׁתֵּי הַסְּפָרוֹת, וּבָאֶמְצַע שָׂמִים אֶת הַסְּכוּם שֶׁלָּהֶן.'],
    ex: { q: '23 × 11', steps: ['{2 _ 3}', '{2 + 3 = 5}', 'שָׂמִים בָּאֶמְצַע: {253}'], a: 253 },
    gen: () => { const a = rnd(1, 8), b = rnd(1, 9 - a), n = a * 10 + b; return { q: `${n} × 11`, a: n * 11, hint: [`{${a} _ ${b}}`, `{${a} + ${b} = ${a + b}} – שִׂים בָּאֶמְצַע`] }; },
    trap: {
      q: '47 × 11', work: ['{4 _ 7}', '{4 + 7 = 11}', 'שָׂמִים בָּאֶמְצַע: {4117}'], wrong: 4117, a: 517, opts: [517, 4117, 417],
      why: ['כְּשֶׁהַסְּכוּם בָּאֶמְצַע גָּדוֹל מ־9, הָעֶשֶׂר קוֹפֵץ שְׂמֹאלָה וּמוֹסִיף 1 לַסִּפְרָה הָרִאשׁוֹנָה', 'הוּא טָעָה בְּחִישּׁוּב שֶׁל 4 וְעוֹד 7', 'הַטְּרִיק עוֹבֵד רַק עַל 11 כָּפוּל 11'],
      explain: ['לָמָּה הַטְּרִיק עוֹבֵד? {47 × 11 = 470 + 47}. כְּשֶׁמְּחַבְּרִים, ה־4 וה־7 נִפְגָּשִׁים בָּאֶמְצַע.', 'אִם יוֹצֵא 11, כּוֹתְבִים 1 בָּאֶמְצַע וּמַעֲבִירִים 1 ל־4: {517}.'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק עוֹבֵד הֲכִי פָּשׁוּט, בְּלִי קְפִיצָה?', opts: ['{11 × 36}', '{11 × 58}', '{11 × 79}'], explain: 'ב־36 הַסְּכוּם הוּא 9 – נִכְנָס בָּאֶמְצַע. ב־58 וב־79 הַסְּכוּם גָּדוֹל מ־9, אָז צָרִיךְ קְפִיצָה.' },
  },
  {
    id: 'sq5', e: '👑', n: 'מִסְפָּר שֶׁנִּגְמָר ב־5, כָּפוּל עַצְמוֹ',
    learn: ['טְרִיק שֶׁל אַלּוּפִים: 35 כָּפוּל 35!', 'כּוֹפְלִים אֶת הַסִּפְרָה הָרִאשׁוֹנָה בַּמִּסְפָּר שֶׁבָּא אַחֲרֶיהָ. וְאָז כּוֹתְבִים 25 בַּסּוֹף!'],
    ex: { q: '35 × 35', steps: ['{3 × 4 = 12}', 'כּוֹתְבִים 25 בַּסּוֹף: {1225}'], a: 1225 },
    gen: i => { const d = [1, 2, 3, 4, 5][i] || rnd(1, 6), n = d * 10 + 5; return { q: `${n} × ${n}`, a: n * n, hint: [`{${d} × ${d + 1} = ${d * (d + 1)}}`, 'וְאָז 25 בַּסּוֹף'] }; },
    trap: {
      q: '16 × 16', work: ['{1 × 2 = 2}', 'כּוֹתְבִים 25 בַּסּוֹף: {225}'], wrong: 225, a: 256, opts: [256, 225, 236],
      why: ['הַטְּרִיק עוֹבֵד רַק בְּמִסְפָּרִים שֶׁנִּגְמָרִים ב־5 – ו־16 נִגְמָר ב־6', 'הוּא טָעָה בְּחִישּׁוּב שֶׁל 1 כָּפוּל 2', 'צָרִיךְ לִכְתֹּב 52 בַּסּוֹף וְלֹא 25'],
      explain: ['כָּל טְרִיק עוֹבֵד רַק בַּמָּקוֹם שֶׁלּוֹ. ה־25 בַּסּוֹף מַגִּיעַ מ־{5 × 5}.', 'ב־16 הַסּוֹף הוּא {6 × 6 = 36}, אָז הַטְּרִיק לֹא מַתְאִים: {16 × 16 = 256}.'],
    },
    pick: { q: 'בְּאֵיזֶה תַּרְגִּיל הַטְּרִיק עוֹבֵד?', opts: ['{45 × 45}', '{44 × 44}', '{45 × 46}'], explain: 'צָרִיךְ מִסְפָּר שֶׁנִּגְמָר ב־5, כָּפוּל אוֹתוֹ מִסְפָּר בְּדִיּוּק.' },
  },
];
/* ---------- חזקות ושורש (לגור – עוד לא למד בכיתה): 4 שיעורים קצרים, באותו מבנה של הטריקים ----------
   vis: צִיּוּר נְקֻודּוֹת – sq (רִיבּוּעַ n×n), layers [n, קוֹמוֹת] (קֻובִּיָּיה), sqs (רִיבּוּעִים גְּדֵלִים) */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).split('').map(d => SUP[+d]).join('');
export const POWERS = [
  {
    id: 'pw1', e: '🟦', n: 'רִיבּוּעַ: מִסְפָּר כָּפוּל עַצְמוֹ',
    learn: ['כְּשֶׁכּוֹפְלִים מִסְפָּר בְּעַצְמוֹ, מְקַבְּלִים רִיבּוּעַ.', 'כּוֹתְבִים אֶת זֶה עִם 2 קָטָן לְמַעְלָה: {3²} זֶה {3 × 3}.', 'לָמָּה רִיבּוּעַ? כִּי 3 שׁוּרוֹת שֶׁל 3 נְקֻדּוֹת יוֹצְרוֹת רִיבּוּעַ!'],
    ex: { q: '3²', steps: ['{3² = 3 × 3}', '{3 × 3 = 9}'], a: 9 }, vis: { sq: 3 },
    gen: i => { const n = i < 3 ? rnd(2, 5) : rnd(6, 10); return { q: `${n}²`, a: n * n, hint: [`{${n}² = ${n} × ${n}}`, `{${n} × ${n} = ?}`] }; },
    trap: {
      q: '4²', work: ['{4² = 4 × 2}', '{4 × 2 = 8}'], wrong: 8, a: 16, opts: [16, 8, 6],
      why: ['הַ־2 הַקָּטָן אוֹמֵר לִכְפֹּל אֶת 4 בְּעַצְמוֹ – לֹא לִכְפֹּל בְּ־2', 'הוּא טָעָה בַּחִישּׁוּב שֶׁל 4 כָּפוּל 2', 'צָרִיךְ לְחַבֵּר 4 וְעוֹד 2'],
      explain: ['הַ־2 הַקָּטָן לְמַעְלָה הוּא לֹא "כָּפוּל 2".', 'הוּא אוֹמֵר כַּמָּה פְּעָמִים כּוֹתְבִים אֶת הַמִּסְפָּר בְּכֶפֶל: {4² = 4 × 4 = 16}.'],
    },
    pick: { q: 'מָה שָׁוֶה לְ־{5²}?', opts: ['{5 × 5}', '{5 × 2}', '{5 + 5}'], explain: '{5² = 5 × 5 = 25} – רִיבּוּעַ שֶׁל 5 שׁוּרוֹת, וּבְכָל שׁוּרָה 5 נְקֻדּוֹת.' },
  },
  {
    id: 'pw2', e: '🚀', n: 'חֶזְקָה: כּוֹפְלִים כַּמָּה פְּעָמִים',
    learn: ['הַמִּסְפָּר הַקָּטָן לְמַעְלָה נִקְרָא חֶזְקָה. הוּא אוֹמֵר כַּמָּה פְּעָמִים לִכְתֹּב אֶת הַמִּסְפָּר בְּכֶפֶל.', '{2³} זֶה {2 × 2 × 2} – שָׁלוֹשׁ פְּעָמִים 2.'],
    ex: { q: '2³', steps: ['{2³ = 2 × 2 × 2}', '{2 × 2 = 4}', '{4 × 2 = 8}'], a: 8 }, vis: { layers: [2, 2] },
    gen: () => {
      const [b, e] = pick1([[2, 3], [3, 2], [2, 4], [10, 2], [3, 3], [10, 3], [2, 5], [1, 5], [5, 2], [4, 2], [6, 2]]);
      const prods = []; let v = 1; for (let k = 0; k < e; k++) { v *= b; prods.push(v); }
      return { q: `${b}${sup(e)}`, a: v, hint: [`{${b}${sup(e)} = ${Array(e).fill(b).join(' × ')}}`, `לְאַט לְאַט: {${prods.slice(0, -1).join(' → ')} → ?}`] };
    },
    trap: {
      q: '10³', work: ['{10³ = 10 × 3}', '{10 × 3 = 30}'], wrong: 30, a: 1000, opts: [1000, 30, 100],
      why: ['צָרִיךְ לִכְפֹּל 10 בְּעַצְמוֹ שָׁלוֹשׁ פְּעָמִים: 10 כָּפוּל 10 כָּפוּל 10 – לֹא 10 כָּפוּל 3', 'הוּא טָעָה בַּחִישּׁוּב שֶׁל 10 כָּפוּל 3', 'צָרִיךְ לְחַבֵּר 10 וְעוֹד 3'],
      explain: ['{10³ = 10 × 10 × 10 = 1000}.', 'טְרִיק: בַּחֲזָקוֹת שֶׁל 10, הַמִּסְפָּר הַקָּטָן אוֹמֵר כַּמָּה אֲפָסִים יֵשׁ: {10² = 100}, {10³ = 1000}.'],
    },
    pick: { q: 'מָה יוֹתֵר גָּדוֹל?', opts: ['{2⁵}', '{5²}', '{3²}'], explain: '{2⁵ = 32}, {5² = 25}, {3² = 9}. שִׂים לֵב: {2⁵} וְ־{5²} זֶה בִּכְלָל לֹא אוֹתוֹ דָּבָר!' },
  },
  {
    id: 'pw3', e: '🌱', n: 'שֹׁרֶשׁ: הַהֶפֶךְ מֵרִיבּוּעַ',
    learn: ['שֹׁרֶשׁ שׁוֹאֵל שְׁאֵלָה: אֵיזֶה מִסְפָּר, כָּפוּל עַצְמוֹ, נוֹתֵן אֶת הַמִּסְפָּר הַזֶּה?', 'הַסִּימָן שֶׁל שֹׁרֶשׁ הוּא {√}. לְמָשָׁל {√9 = 3}, כִּי {3 × 3 = 9}.', 'בַּצִּיּוּר: 25 נְקֻדּוֹת בָּרִיבּוּעַ – וְהַשֹּׁרֶשׁ הוּא אֹרֶךְ הַצֶּלַע.'],
    ex: { q: '√25', steps: ['אֵיזֶה מִסְפָּר כָּפוּל עַצְמוֹ נוֹתֵן 25?', '{5 × 5 = 25}', 'אָז {√25 = 5}'], a: 5 }, vis: { sq: 5, side: true },
    gen: i => { const n = i < 3 ? rnd(2, 5) : rnd(6, 10); return { q: `√${n * n}`, a: n, hint: [`אֵיזֶה מִסְפָּר כָּפוּל עַצְמוֹ נוֹתֵן ${n * n}?`, `{${n - 1} × ${n - 1} = ${(n - 1) ** 2}}, {${n + 1} × ${n + 1} = ${(n + 1) ** 2}}`] }; },
    trap: {
      q: '√16', work: ['חֵצִי שֶׁל 16 = 8', 'אָז {√16 = 8}'], wrong: 8, a: 4, opts: [4, 8, 16],
      why: ['שֹׁרֶשׁ זֶה לֹא חֵצִי. מְחַפְּשִׂים מִסְפָּר שֶׁכָּפוּל עַצְמוֹ נוֹתֵן 16', 'הוּא טָעָה בְּחִישּׁוּב שֶׁל חֵצִי מִ־16', 'אֵין שֹׁרֶשׁ לְ־16'],
      explain: ['בּוֹדְקִים: {8 × 8 = 64} – גָּדוֹל מִדַּי!', 'אֲבָל {4 × 4 = 16}, אָז {√16 = 4}.'],
    },
    pick: { q: 'לְאֵיזֶה מִסְפָּר יֵשׁ שֹׁרֶשׁ שָׁלֵם?', opts: ['{36}', '{20}', '{50}'], explain: '{6 × 6 = 36}, אָז {√36 = 6}. לְ־20 וּלְ־50 אֵין מִסְפָּר שָׁלֵם שֶׁכָּפוּל עַצְמוֹ נוֹתֵן אוֹתָם.' },
  },
  {
    id: 'pw4', e: '🔢', n: 'הַמִּסְפָּרִים הָרִיבּוּעִיִּים',
    learn: ['הַמִּסְפָּרִים הָרִיבּוּעִיִּים הֵם: 1, 4, 9, 16, 25…', 'יֵשׁ לָהֶם סוֹד: כָּל פַּעַם מוֹסִיפִים אֶת הַמִּסְפָּר הָאִי־זוּגִי הַבָּא: {+3, +5, +7, +9}.'],
    ex: { q: '1, 4, 9, 16,', noEq: true, steps: ['{1 + 3 = 4}', '{4 + 5 = 9}', '{9 + 7 = 16}', '{16 + 9 = 25}'], a: 25 }, vis: { sqs: [1, 2, 3, 4] },
    gen: i => {
      const n = rnd(2, 10);
      if (i % 3 === 0) return { q: `${n}²`, a: n * n, hint: [`{${n}² = ${n} × ${n}}`, `{${n} × ${n} = ?}`] };
      if (i % 3 === 1) return { q: `√${n * n}`, a: n, hint: [`אֵיזֶה מִסְפָּר כָּפוּל עַצְמוֹ נוֹתֵן ${n * n}?`, `{${n - 1} × ${n - 1} = ${(n - 1) ** 2}}`] };
      const k = rnd(1, 6);
      return { q: `${k * k}, ${(k + 1) ** 2}, ${(k + 2) ** 2},`, noEq: true, a: (k + 3) ** 2, hint: ['מוֹסִיפִים אֶת הַמִּסְפָּר הָאִי־זוּגִי הַבָּא', `{${(k + 2) ** 2} + ${2 * (k + 2) + 1} = ?}`] };
    },
    trap: {
      q: '7²', work: ['{6² = 36}', 'אָז {7²} זֶה הַמִּסְפָּר הַבָּא: {37}'], wrong: 37, a: 49, opts: [49, 37, 42],
      why: ['רִיבּוּעִים קוֹפְצִים יוֹתֵר וְיוֹתֵר: מִ־36 מוֹסִיפִים 13 – לֹא 1', 'הוּא טָעָה בַּחִישּׁוּב שֶׁל 6 בָּרִיבּוּעַ', 'צָרִיךְ לְהוֹסִיף 6'],
      explain: ['{7² = 7 × 7 = 49}.', 'הַקְּפִיצָה מִ־36 לְ־49 הִיא 13 – הַמִּסְפָּר הָאִי־זוּגִי הַבָּא: {+11, +13}.'],
    },
    pick: { q: 'אֵיזֶה מִסְפָּר הוּא לֹא רִיבּוּעִי?', opts: ['{50}', '{49}', '{64}'], explain: '{7 × 7 = 49}, {8 × 8 = 64}, אֲבָל אֵין מִסְפָּר שָׁלֵם שֶׁכָּפוּל עַצְמוֹ נוֹתֵן 50.' },
  },
];
const TR_TICKET_AT = [3, 6, 8];       // כרטיס כשמסיימים את הטריק השלישי, השישי והשמיני
const QUICK_N = 5, MIX_N = 8;

/* ---------- משחקי חשיבה ---------- */
export const GAMES = [
  { id: 'guess', e: '🔢', n: 'נַחֵשׁ אֶת הַמִּסְפָּר', d: 'הָרוֹבּוֹט חוֹשֵׁב עַל מִסְפָּר. כַּמָּה נִיחוּשִׁים תִּצְטָרֵךְ?', kid: true },
  { id: 'rect', e: '🟦', n: 'חוֹתְכִים מַלְבֵּנִים', d: 'חַלֵּק אֶת הַלּוּחַ לְמַלְבְּנִים – כָּל מִסְפָּר אוֹמֵר כַּמָּה מִשְׁבְּצוֹת בַּמַּלְבֵּן שֶׁלּוֹ.' },
  { id: 'hanoi', e: '🗼', n: 'מִגְדַּל הַטַּבָּעוֹת', d: 'הַעֲבֵר אֶת כָּל הַמִּגְדָּל לַדֶּגֶל. טַבַּעַת גְּדוֹלָה לֹא עוֹלָה עַל קְטַנָּה!', kid: true },
  { id: 'code', e: '🔐', n: 'פּוֹרֵץ הַקּוֹד', d: 'הַגַּע לַמִּסְפָּר שֶׁל הַמַּנְעוּל בְּעֶזְרַת פְּעֻלּוֹת חֶשְׁבּוֹן.' },
];
const LV_MAX = { guess: 4, rect: 4, hanoi: 3, code: 4 };
const KID_LV_MAX = { guess: 2, hanoi: 2 };
const GUESS_N = [0, 50, 100, 200, 1000], KID_GUESS_N = [0, 10, 20];
const RECT = [null, { w: 4, h: 4, max: 4 }, { w: 5, h: 5, max: 6 }, { w: 6, h: 6, max: 8 }, { w: 7, h: 7, max: 9 }];
const HANOI_N = [0, 3, 4, 5], KID_HANOI_N = [0, 2, 3];
const CAP = 30;                        // תקרת מטבעות ליום (טריקים + חשיבה)
const LG_TICKET_AT = [5, 15, 30];      // כרטיס אחרי 5, 15, 30 נצחונות במשחקי חשיבה
const RING_COL = ['#ff6157', '#ffb020', '#3ddc84', '#4a9bff', '#a06bff'];
const RECT_COL = ['#ffd5d2', '#ffe6b0', '#c9f3d9', '#cfe4ff', '#e6d8ff', '#ffd8ef', '#d6f5f5', '#f1f5c4', '#ffe0c7', '#dfe7ef'];

/* מחולל לוח מלבנים: מחלקים את הלוח למלבנים אקראיים, ובכל מלבן כותבים את השטח במשבצת אקראית */
export function makeRect(w, h, max) {
  for (let tries = 0; tries < 200; tries++) {
    const own = Array(w * h).fill(-1), rects = [];
    let ok = true;
    for (let i = 0; i < w * h && ok; i++) {
      if (own[i] >= 0) continue;
      const x = i % w, y = Math.floor(i / w);
      let maxW = 0; while (x + maxW < w && own[y * w + x + maxW] < 0) maxW++;
      const opts = [];
      for (let rw = 1; rw <= maxW; rw++) for (let rh = 1; y + rh <= h; rh++) {
        const a = rw * rh; if (a > max) break;
        let free = true; for (let yy = y; yy < y + rh && free; yy++) for (let xx = x; xx < x + rw; xx++) if (own[yy * w + xx] >= 0) { free = false; break; }
        if (!free) break;
        if (a >= 2 || Math.random() < 0.08) opts.push([rw, rh, a]);
      }
      if (!opts.length) opts.push([1, 1, 1]);
      const big = opts.filter(o => o[2] >= 3), [rw, rh] = pick1(big.length && Math.random() < 0.7 ? big : opts);
      const id = rects.length; rects.push({ x, y, w: rw, h: rh });
      for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) own[yy * w + xx] = id;
    }
    const ones = rects.filter(r => r.w * r.h === 1).length;
    if (ones > Math.max(1, Math.floor(rects.length / 6))) continue;
    const clues = rects.map(r => ({ x: r.x + rnd(0, r.w - 1), y: r.y + rnd(0, r.h - 1), v: r.w * r.h }));
    return { w, h, rects, clues };
  }
  return null;
}
/* מגדל הטבעות: הצעד הבא הנכון ממצב כלשהו (pos[d] = על איזה עמוד הטבעת d; 0 = הקטנה) */
export function hanoiNext(pos, k, target) {
  for (let d = k; d >= 0; d--) {
    if (pos[d] === target) continue;
    const other = 3 - pos[d] - target;
    return hanoiNext(pos, d - 1, other) || [pos[d], target];
  }
  return null;
}
/* פורץ הקוד */
const OPS = { '+1': v => v + 1, '+2': v => v + 2, '+3': v => v + 3, '+5': v => v + 5, '+10': v => v + 10, '−1': v => v - 1, '−2': v => v - 2, '×2': v => v * 2, '×3': v => v * 3, '÷2': v => (v % 2 ? null : v / 2) };
const okVal = v => v != null && v >= 0 && v <= 300;
export function codeBfs(start, ops, target, maxD = 8) {
  const prev = new Map([[start, null]]); let fr = [start];
  for (let d = 0; d < maxD && fr.length; d++) {
    const nx = [];
    for (const v of fr) for (const o of ops) { const u = OPS[o](v); if (!okVal(u) || prev.has(u)) continue; prev.set(u, [v, o]); if (u === target) { const path = []; let c = u; while (prev.get(c)) { path.unshift(prev.get(c)[1]); c = prev.get(c)[0]; } return path; } nx.push(u); }
    fr = nx;
  }
  return null;
}
export function makeCode(lv) {
  const sets = [null,
    [['+1', '×2'], ['+2', '×2'], ['+3', '×2'], ['+1', '+10']],
    [['+1', '×2', '−1'], ['+3', '×2', '−2'], ['+2', '×3'], ['+5', '×2', '−1']],
    [['+3', '×2', '÷2'], ['+1', '×3', '−2'], ['+5', '×2', '÷2'], ['+2', '×3', '−1']],
    [['+3', '×2', '÷2', '−1'], ['+1', '×3', '÷2'], ['+5', '×3', '÷2', '−2'], ['+2', '×2', '×3', '−1']]];
  const depth = [0, [2, 3], [3, 4], [4, 5], [5, 6]][lv];
  for (let t = 0; t < 300; t++) {
    const ops = pick1(sets[lv]), start = rnd(1, 9), want = rnd(depth[0], depth[1]);
    // כל המספרים שאפשר להגיע אליהם, והמרחק הקצר ביותר
    const dist = new Map([[start, 0]]); let fr = [start];
    for (let d = 1; d <= want; d++) { const nx = []; for (const v of fr) for (const o of ops) { const u = OPS[o](v); if (!okVal(u) || dist.has(u)) continue; dist.set(u, d); nx.push(u); } fr = nx; }
    const cands = [...dist].filter(([v, d]) => d === want && v <= (lv <= 2 ? 99 : 200)).map(([v]) => v);
    if (!cands.length) continue;
    const target = pick1(cands);
    return { start, target, ops, par: want };
  }
  return { start: 2, target: 9, ops: ['+1', '×2'], par: 3 };
}

/* ---------- מילים ---------- */
const PRAISE = [['כָּל הַכָּבוֹד!'], ['יָפֶה מְאוֹד!'], ['מְצֻיָּן!'], ['אַלּוּף!', 'אַלּוּפָה!'], ['בְּדִיּוּק!'], ['נֶהֱדָר!'], ['אֵיזֶה מוֹחַ!']];

export function createBrain(host, opts = {}) {
  const kids = !!host.kids, girl = !!host.girl;
  const T = s => { try { return host.tx ? host.tx(String(s)) : String(s); } catch { return String(s); } };
  const G = (m, f) => (girl && f != null ? f : m);
  const sfx = n => { try { host.sfx && host.sfx(n); } catch {} };
  const log = (t, d) => { try { host.log && host.log(t, d); } catch {} };
  const S = () => host.state();
  const save = () => { try { host.save(); } catch {} };
  const say = s => { try { return Promise.resolve(host.say(T(s))).catch(() => {}); } catch { return Promise.resolve(); } };
  const praise = () => { const p = pick1(PRAISE); return G(p[0], p[1]); };
  // {מתמטיקה} → משמאל לימין
  const M = s => T(s).split(/(\{[^}]*\})/).map(p => (p[0] === '{' ? `<bdi dir="ltr" class="bx-m">${esc(p.slice(1, -1))}</bdi>` : esc(p))).join('');
  const plain = s => String(s).replace(/[{}]/g, '');

  let root = null, alive = false, vt = 0, view = '', V = null, keyOn = null;
  const timers = new Set();
  const later = (fn, ms) => { const my = vt; const id = setTimeout(() => { timers.delete(id); if (alive && my === vt) fn(); }, ms); timers.add(id); return id; };
  const $ = s => root && root.querySelector(s);

  /* ---------- מצב ---------- */
  function init() {
    const s = S();
    const lg = () => ({ lv: 1, n: 0, ok: 0, st: 0 });
    const def = { v: 1, tr: {}, mix: { best: 0, n: 0 }, lg: { guess: lg(), rect: lg(), hanoi: lg(), code: lg() }, klg: { guess: lg(), hanoi: lg() }, coin: { day: '', n: 0 }, tk: {}, seen: {} };
    for (const [k, v] of Object.entries(def)) {
      if (s[k] == null || typeof s[k] !== typeof v || Array.isArray(s[k])) s[k] = JSON.parse(JSON.stringify(v));
      else if (typeof v === 'object') for (const [k2, v2] of Object.entries(v)) if (s[k][k2] == null || typeof s[k][k2] !== typeof v2) s[k][k2] = JSON.parse(JSON.stringify(v2));
    }
    save();
  }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function giveCoins(n) {
    const s = S(); if (s.coin.day !== today()) { s.coin.day = today(); s.coin.n = 0; }
    const g = Math.max(0, Math.min(n, CAP - s.coin.n)); if (!g) return 0;
    let ok = false; try { ok = host.addCoins(g) !== false; } catch {}
    if (!ok) return 0; s.coin.n += g; save(); return g;
  }
  async function giveTicket(key, reason) {
    const s = S(); if (s.tk[key]) return 0;
    let r = 0; try { r = await host.ticket(reason); } catch {}
    const n = r === false ? 0 : (+r || (r ? 1 : 0)); if (n) { s.tk[key] = 1; save(); } return n;
  }
  const trDone = id => !!(S().tr[id] && S().tr[id].done);
  const ALL = [...TRICKS.map(t => ({ ...t, g: 'tr' })), ...POWERS.map(t => ({ ...t, g: 'pw' }))];   // טריקים + חזקות – אותו מבנה שיעור
  let grp = 'tr';
  const trOpen = i => { const t = ALL[i], pv = ALL[i - 1]; return !!t && (!pv || pv.g !== t.g || trDone(pv.id)); };
  const nDone = (g = 'tr') => ALL.filter(t => t.g === g && trDone(t.id)).length;
  const isPw = () => !!(V && V.t && V.t.g === 'pw');
  const lgS = g => (kids ? S().klg[g] : S().lg[g]);
  const lvMax = g => (kids ? KID_LV_MAX[g] : LV_MAX[g]);

  /* ---------- מסגרת ---------- */
  function frame(title, body, back, right = '') {
    vt++; keyOn = null;
    root.innerHTML = `<header class="bx-top">
      <button class="bx-btn bx-ico" data-act="home" aria-label="${T('בַּיִת')}">🏠</button>
      ${back ? `<button class="bx-btn bx-ico" data-act="${back}" aria-label="${T('חֲזָרָה')}">↩</button>` : ''}
      <h1>${title}</h1><div class="bx-topr">${right}</div></header>
      <div class="bx-main">${body}</div>`;
  }
  const dots = (n, at) => `<span class="bx-dots">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'on' : i === at ? 'now' : ''}"></i>`).join('')}</span>`;
  const stars = n => '⭐'.repeat(n) + '<span class="bx-off">' + '⭐'.repeat(Math.max(0, 3 - n)) + '</span>';
  const pad = () => `<div class="bx-pad" dir="ltr">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button class="bx-btn bx-key" data-act="key" data-k="${k}">${k}</button>`).join('')}
    <button class="bx-btn bx-key bx-del" data-act="key" data-k="del" aria-label="${T('מְחַק')}">⌫</button><button class="bx-btn bx-key" data-act="key" data-k="0">0</button>
    <button class="bx-btn bx-key bx-ok" data-act="key" data-k="ok" aria-label="${T('בְּדֹק')}">✓</button></div>`;
  function onKey(e) {
    if (!keyOn || !alive) return;
    if (/^[0-9]$/.test(e.key)) { keyOn(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { keyOn('del'); e.preventDefault(); }
    else if (e.key === 'Enter') { keyOn('ok'); e.preventDefault(); }
  }

  /* ======================= מעבדת הטריקים ======================= */
  function showTricks(g = grp) {
    grp = g; if (g === 'pw') return showPowers();
    view = 'tmenu'; V = null;
    const s = S(), nd = nDone();
    const cards = ALL.map((t, i) => [t, i]).filter(([t]) => t.g === 'tr').map(([t, i]) => {
      const r = s.tr[t.id] || {}, open = trOpen(i);
      return `<button class="bx-tcard ${r.done ? 'done' : ''} ${open ? '' : 'lock'}" data-act="trick" data-i="${i}" ${open ? '' : 'disabled'}>
        <span class="bx-te">${open ? t.e : '🔒'}</span><b>${M(t.n)}</b><span class="bx-ts">${r.done ? stars(r.stars || 1) : open ? T('חָדָשׁ!') : ''}</span></button>`;
    }).join('');
    const mixOpen = nd >= 2;
    frame(`🪄 ${T('מַעְבֶּדֶת הַטְּרִיקִים')}`, `
      <p class="bx-lead">${T('טְרִיקִים שֶׁל חֶשְׁבּוֹן בָּרֹאשׁ – וְאָז מְגַלִּים לָמָּה הֵם עוֹבְדִים, וּמָתַי הֵם נִשְׁבָּרִים.')}</p>
      <button class="bx-mix ${mixOpen ? '' : 'lock'}" data-act="mix" ${mixOpen ? '' : 'disabled'}>⚡ <b>${T('אִימּוּן טְרִיקִים')}</b>
        <span>${mixOpen ? `${T('8 תַּרְגִּילִים מִכָּל הַטְּרִיקִים שֶׁלָּמַדְתָּ')}${s.mix.best ? ` · 🏆 ${s.mix.best} ${T('שְׁנִיּוֹת')}` : ''}` : T('נִפְתַּח אַחֲרֵי 2 טְרִיקִים')}</span></button>
      <div class="bx-tgrid">${cards}</div>`, null, `<span class="bx-chip">🪄 ${nd}/${TRICKS.length}</span>`);
    if (!s.seen.tricks) { s.seen.tricks = 1; save(); say(G('בָּרוּךְ הַבָּא לְמַעְבֶּדֶת הַטְּרִיקִים! כָּל טְרִיק הוֹפֵךְ תַּרְגִּיל קָשֶׁה לְקַל. בּוֹא נַתְחִיל בַּטְּרִיק הָרִאשׁוֹן.', 'בְּרוּכָה הַבָּאָה לְמַעְבֶּדֶת הַטְּרִיקִים! כָּל טְרִיק הוֹפֵךְ תַּרְגִּיל קָשֶׁה לְקַל. בּוֹאִי נַתְחִיל בַּטְּרִיק הָרִאשׁוֹן.')); }
  }
  function showPowers() {
    view = 'pmenu'; V = null;
    const s = S(), nd = nDone('pw');
    const cards = ALL.map((t, i) => [t, i]).filter(([t]) => t.g === 'pw').map(([t, i], k) => {
      const r = s.tr[t.id] || {}, open = trOpen(i);
      return `<button class="bx-tcard ${r.done ? 'done' : ''} ${open ? '' : 'lock'}" data-act="trick" data-i="${i}" ${open ? '' : 'disabled'}>
        <span class="bx-te">${open ? t.e : '🔒'}</span><b>${k + 1}. ${M(t.n)}</b><span class="bx-ts">${r.done ? stars(r.stars || 1) : open ? T('חָדָשׁ!') : ''}</span></button>`;
    }).join('');
    frame(`🔲 ${T('חֲזָקוֹת וְשֹׁרֶשׁ')}`, `
      <p class="bx-lead">${M('מָה זֶה {3²}? וּמָה זֶה {√9}? לוֹמְדִים מֵהַהַתְחָלָה – צַעַד אַחַר צַעַד, עִם צִיּוּרִים שֶׁל נְקֻדּוֹת.')}</p>
      <div class="bx-tgrid">${cards}</div>`, null, `<span class="bx-chip">🔲 ${nd}/${POWERS.length}</span>`);
    if (!s.seen.powers) { s.seen.powers = 1; save(); say(G('חֲזָקוֹת וְשֹׁרֶשׁ! אֶת זֶה לוֹמְדִים בְּכִיתּוֹת גְּבוֹהוֹת – וְאַתָּה תִּלְמַד אֶת זֶה כְּבָר עַכְשָׁיו. בּוֹא נַתְחִיל בַּשִּׁיעוּר הָרִאשׁוֹן.', 'חֲזָקוֹת וְשֹׁרֶשׁ! אֶת זֶה לוֹמְדִים בְּכִיתּוֹת גְּבוֹהוֹת – וְאַתְּ תִּלְמְדִי אֶת זֶה כְּבָר עַכְשָׁיו. בּוֹאִי נַתְחִיל בַּשִּׁיעוּר הָרִאשׁוֹן.')); }
  }
  /* ציור נקודות שמראה מה זה ריבוע / קובייה / שורש */
  function visHTML(v) {
    if (!v) return '';
    const grid = n => `<span class="bx-dg" style="--n:${n}">${Array.from({ length: n * n }, (_, k) => `<i style="animation-delay:${(k * 0.04).toFixed(2)}s"></i>`).join('')}</span>`;
    if (v.sq) return `<div class="bx-vis">${grid(v.sq)}<span class="bx-side">${v.side ? `${T('הַצֶּלַע')}: <b>${v.sq}</b> · ${T('נְקֻדּוֹת')}: <b>${v.sq * v.sq}</b>` : `<bdi dir="ltr">${v.sq} × ${v.sq} = ${v.sq * v.sq}</bdi>`}</span></div>`;
    if (v.layers) { const [n, k] = v.layers; return `<div class="bx-vis"><div class="bx-row">${Array.from({ length: k }, (_, j) => `<span class="bx-lw">${grid(n)}<small>${T('קוֹמָה')} ${j + 1}</small></span>`).join('')}</div>
      <span class="bx-side"><bdi dir="ltr">${Array(k + 1).fill(n).join(' × ')} = ${n ** (k + 1)}</bdi></span></div>`; }
    if (v.sqs) return `<div class="bx-vis"><div class="bx-row bx-sqs">${v.sqs.map(n => `<span class="bx-lw">${grid(n)}<small><bdi dir="ltr">${n * n}</bdi></small></span>`).join('')}</div></div>`;
    return '';
  }
  function openTrick(i) {
    if (!trOpen(i)) return;
    const t = ALL[i]; grp = t.g;
    V = { i, t, phase: 0, miss: 0, qi: 0, t0: Date.now(), probs: uniq(k => t.gen(k), QUICK_N) };
    sfx('whoosh'); log('trick_open', { id: t.id }); showLearn();
  }
  const lesTop = () => `${dots(4, V.phase)}`;
  function showLearn() {
    view = 'learn'; V.phase = 0; const t = V.t;
    frame(`${t.e} ${M(t.n)}`, `<div class="bx-card bx-learn">
      <div class="bx-tag">1 · ${T(t.g === 'pw' ? 'לוֹמְדִים' : 'הַטְּרִיק')}</div>
      ${t.learn.map(l => `<p class="bx-line">${M(l)}</p>`).join('')}
      <div class="bx-ex"><div class="bx-exq"><bdi dir="ltr">${esc(t.ex.q)}${t.ex.noEq ? '' : ' ='} ?</bdi></div>${visHTML(t.vis)}
        <ol class="bx-steps">${t.ex.steps.map((s, k) => `<li style="animation-delay:${0.6 + k * 0.9}s">${M(s)}</li>`).join('')}</ol></div>
      <button class="bx-btn bx-go bx-big" data-act="toquick">${T(G('הֵבַנְתִּי! בּוֹא נְנַסֶּה', 'הֵבַנְתִּי! בּוֹאִי נְנַסֶּה'))} ⚡</button></div>`, 'tricks', lesTop());
    if (t.g === 'pw') say(G(`שִׁעוּר חָדָשׁ: ${plain(t.n)}. קְרָא אֶת הַהֶסְבֵּר, וְתִסְתַּכֵּל עַל הַצִּיּוּר.`, `שִׁעוּר חָדָשׁ: ${plain(t.n)}. קִרְאִי אֶת הַהֶסְבֵּר, וְתִסְתַּכְּלִי עַל הַצִּיּוּר.`));
    else say(G(`טְרִיק חָדָשׁ: ${plain(t.n)}. קְרָא אֶת הַהֶסְבֵּר, וְתִסְתַּכֵּל עַל הַדֻּגְמָה.`, `טְרִיק חָדָשׁ: ${plain(t.n)}. קִרְאִי אֶת הַהֶסְבֵּר, וְתִסְתַּכְּלִי עַל הַדֻּגְמָה.`));
  }
  /* ---- תרגילים מהירים (גם לאימון) ---- */
  function showQuick() {
    const mix = view === 'mix' || (V && V.mix);
    view = mix ? 'mix' : 'quick';
    if (!mix) V.phase = 1;
    const p = V.probs[V.qi]; V.input = ''; V.tries = 0;
    const n = V.probs.length;
    const head = mix ? `⚡ ${T('אִימּוּן טְרִיקִים')}` : `${V.t.e} ${M(V.t.n)}`;
    frame(head, `<div class="bx-card bx-quick">
      <div class="bx-tag">${mix ? '⚡' : `2 · ${T(isPw() ? 'מִתְאַמְּנִים' : 'נִיצָּחוֹן מָהִיר')}`} <span class="bx-cnt">${V.qi + 1}/${n}</span> <span class="bx-timer" id="bxTimer">⏱ 0</span></div>
      ${mix && p.from ? `<div class="bx-from">${p.from.e} ${M(p.from.n)}</div>` : ''}
      <div class="bx-q" dir="ltr"><span>${esc(p.q)}${p.noEq ? '' : ' ='}</span> <span class="bx-ans" id="bxAns">?</span></div>
      <div class="bx-hint" id="bxHint" hidden></div>
      ${pad()}</div>`, mix ? 'tricks' : 'tricks', mix ? '' : lesTop());
    keyOn = k => quickKey(k);
    tick();
    if (V.qi === 0) say(mix ? G('מוּכָן? כַּמָּה שֶׁיּוֹתֵר מַהֵר – עִם הַטְּרִיקִים!', 'מוּכָנָה? כַּמָּה שֶׁיּוֹתֵר מַהֵר – עִם הַטְּרִיקִים!') : G('עַכְשָׁיו אַתָּה! פְּתֹר עִם הַטְּרִיק.', 'עַכְשָׁיו אַתְּ! פִּתְרִי עִם הַטְּרִיק.'));
  }
  function tick() { const el = $('#bxTimer'); if (!el) return; el.textContent = '⏱ ' + Math.round((Date.now() - V.t0) / 1000); later(tick, 500); }
  function quickKey(k) {
    const el = $('#bxAns'); if (!el || V.lock) return;
    if (k === 'del') V.input = V.input.slice(0, -1);
    else if (k === 'ok') { if (V.input) checkQuick(); return; }
    else if (V.input.length < 5) V.input += k;
    sfx('tap'); el.textContent = V.input || '?'; el.classList.remove('no');
  }
  function checkQuick() {
    const p = V.probs[V.qi], el = $('#bxAns'), hint = $('#bxHint');
    if (+V.input === p.a) {
      V.lock = true; el.classList.add('ok'); sfx('ok');
      later(() => { V.lock = false; V.qi++; if (V.qi < V.probs.length) showQuick(); else if (view === 'mix') mixDone(); else showTrap(); }, 650);
      return;
    }
    V.tries++; V.miss++; sfx('bad'); el.classList.add('no');
    if (V.tries === 1) {
      hint.hidden = false; hint.innerHTML = `💡 ${T('עִם הַטְּרִיק:')} ${p.hint.map(h => `<span>${M(h)}</span>`).join(' ')}`;
      V.input = ''; later(() => { if (el.isConnected) { el.textContent = '?'; el.classList.remove('no'); } }, 700);
      say(G('כִּמְעַט! תִּסְתַּכֵּל עַל הַטְּרִיק, וְנַסֵּה שׁוּב.', 'כִּמְעַט! תִּסְתַּכְּלִי עַל הַטְּרִיק, וְנַסִּי שׁוּב.'));
    } else {
      V.lock = true; el.textContent = p.a; el.classList.remove('no'); el.classList.add('show');
      say(`${G('לֹא נוֹרָא. הַתְּשׁוּבָה הִיא', 'לֹא נוֹרָא. הַתְּשׁוּבָה הִיא')} ${p.a}.`);
      later(() => { V.lock = false; V.qi++; if (V.qi < V.probs.length) showQuick(); else if (view === 'mix') mixDone(); else showTrap(); }, 2200);
    }
  }
  /* ---- המלכודת ---- */
  function showTrap() {
    view = 'trap'; V.phase = 2; V.stage = 0; const tr = V.t.trap;
    V.ans = shuffle(tr.opts.map((v, k) => [v, k === 0])); V.why = shuffle(tr.why.map((w, k) => [w, k === 0]));
    frame(`${V.t.e} ${M(V.t.n)}`, `<div class="bx-card bx-trap">
      <div class="bx-tag">3 · ${T('הַמַּלְכֹּדֶת')} 🪤</div>
      <div class="bx-robot"><span class="bx-bot">🤖</span><div class="bx-bubble">${T(isPw() ? 'גַּם אֲנִי לָמַדְתִּי אֶת זֶה! תִּרְאֶה אֵיךְ פָּתַרְתִּי:' : 'גַּם אֲנִי לָמַדְתִּי אֶת הַטְּרִיק! תִּרְאֶה אֵיךְ פָּתַרְתִּי:')}</div></div>
      <div class="bx-work"><div class="bx-exq"><bdi dir="ltr">${esc(tr.q)} = ?</bdi></div>
        <ol class="bx-steps">${tr.work.map((s, k) => `<li style="animation-delay:${0.3 + k * 0.6}s">${M(s)}</li>`).join('')}</ol>
        <div class="bx-claim">🤖 ${T('הַתְּשׁוּבָה שֶׁלִּי:')} <bdi dir="ltr" class="bx-m">${tr.wrong}</bdi></div></div>
      <div id="bxStage"></div></div>`, 'tricks', lesTop());
    trapStage();
    say(G('רֶגַע... הָרוֹבּוֹט פָּתַר עִם הַטְּרִיק. זֶה נָכוֹן? מָה הַתְּשׁוּבָה הַנְּכוֹנָה?', 'רֶגַע... הָרוֹבּוֹט פָּתַר עִם הַטְּרִיק. זֶה נָכוֹן? מָה הַתְּשׁוּבָה הַנְּכוֹנָה?'));
  }
  function trapStage() {
    const box = $('#bxStage'), tr = V.t.trap; if (!box) return;
    if (V.stage === 0) box.innerHTML = `<p class="bx-ask">❓ ${T('רֶגַע... זֶה נָכוֹן? מָה הַתְּשׁוּבָה הַנְּכוֹנָה?')}</p>
      <div class="bx-opts row">${V.ans.map(([v], k) => `<button class="bx-btn bx-opt" data-act="tans" data-i="${k}"><bdi dir="ltr">${v}</bdi></button>`).join('')}</div>`;
    else if (V.stage === 1) box.innerHTML = `<p class="bx-ask">🔍 ${T(isPw() ? 'צָדַקְתָּ! אָז אֵיפֹה הָרוֹבּוֹט טָעָה?' : 'צָדַקְתָּ! אָז לָמָּה הַטְּרִיק שֶׁל הָרוֹבּוֹט לֹא עָבַד?')}</p>
      <div class="bx-opts">${V.why.map(([w], k) => `<button class="bx-btn bx-opt" data-act="twhy" data-i="${k}">${M(w)}</button>`).join('')}</div>`;
    else box.innerHTML = `<div class="bx-secret"><b>🔬 ${T(isPw() ? 'זוֹכְרִים:' : 'הַסּוֹד:')}</b>${tr.explain.map(l => `<p>${M(l)}</p>`).join('')}</div>
      <button class="bx-btn bx-go bx-big" data-act="topick">${T('הֵבַנְתִּי!')} ➜</button>`;
  }
  function trapAns(k, el) {
    const arr = V.stage === 0 ? V.ans : V.why; if (!arr[k] || el.disabled) return;
    if (arr[k][1]) {
      el.classList.add('ok'); sfx('ok');
      later(() => { V.stage++; trapStage(); if (V.stage === 1) say(G('צָדַקְתָּ! עַכְשָׁיו תַּחְשֹׁב: לָמָּה הַטְּרִיק שֶׁל הָרוֹבּוֹט לֹא עָבַד?', 'צָדַקְתְּ! עַכְשָׁיו תַּחְשְׁבִי: לָמָּה הַטְּרִיק שֶׁל הָרוֹבּוֹט לֹא עָבַד?')); else say(praise()); }, 600);
    } else { el.classList.add('no'); el.disabled = true; V.miss++; sfx('bad'); say(G('לֹא בְּדִיּוּק. תַּחְשֹׁב שׁוּב.', 'לֹא בְּדִיּוּק. תַּחְשְׁבִי שׁוּב.')); }
  }
  /* ---- מתי כדאי ---- */
  function showPick() {
    view = 'pick'; V.phase = 3; const pk = V.t.pick;
    V.pk = shuffle(pk.opts.map((v, k) => [v, k === 0]));
    frame(`${V.t.e} ${M(V.t.n)}`, `<div class="bx-card bx-pick">
      <div class="bx-tag">4 · ${T(isPw() ? 'שְׁאֵלָה אַחֲרוֹנָה' : 'מָתַי כְּדַאי?')} ${isPw() ? '🎯' : '🧭'}</div>
      <p class="bx-ask">${M(pk.q)}</p>
      <div class="bx-opts row">${V.pk.map(([v], k) => `<button class="bx-btn bx-opt" data-act="pick" data-i="${k}">${M(v)}</button>`).join('')}</div>
      <div id="bxStage"></div></div>`, 'tricks', lesTop());
    if (isPw()) say('שְׁאֵלָה אַחֲרוֹנָה!'); else say(G('שָׁלָב אַחֲרוֹן: בְּאֵיזֶה תַּרְגִּיל כְּדַאי לְהִשְׁתַּמֵּשׁ בַּטְּרִיק?', 'שָׁלָב אַחֲרוֹן: בְּאֵיזֶה תַּרְגִּיל כְּדַאי לְהִשְׁתַּמֵּשׁ בַּטְּרִיק?'));
  }
  function pickAns(k, el) {
    if (!V.pk[k] || el.disabled || V.lock) return;
    if (V.pk[k][1]) {
      V.lock = true; el.classList.add('ok'); sfx('ok');
      root.querySelectorAll('[data-act="pick"]').forEach(b => { b.disabled = true; });
      $('#bxStage').innerHTML = `<div class="bx-secret"><p>${M(V.t.pick.explain)}</p></div><button class="bx-btn bx-go bx-big" data-act="tdone">${T('סִיַּמְתִּי!')} 🎉</button>`;
      V.lock = false; say(praise());
    } else { el.classList.add('no'); el.disabled = true; V.miss++; sfx('bad'); say(G('לֹא בְּדִיּוּק. נַסֵּה שׁוּב.', 'לֹא בְּדִיּוּק. נַסִּי שׁוּב.')); }
  }
  async function trickDone() {
    if (V.done) return; V.done = true;
    const s = S(), t = V.t, r = s.tr[t.id] || (s.tr[t.id] = { done: 0, stars: 0, n: 0 });
    const st = V.miss === 0 ? 3 : V.miss <= 2 ? 2 : 1, first = !r.done;
    r.n++; r.stars = Math.max(r.stars || 0, st); r.done = 1; save();
    const coins = giveCoins(first ? 6 + st : 2 + st);
    let tk = 0; const pw = t.g === 'pw', nd = nDone(t.g);
    if (first && !pw && TR_TICKET_AT.includes(nd)) tk = await giveTicket('tr' + nd, `טְרִיקִים: ${nd}`);
    if (first && pw && nd === POWERS.length) tk = await giveTicket('pw', 'חֲזָקוֹת וְשֹׁרֶשׁ');
    log('trick_done', { id: t.id, st, miss: V.miss, first });
    view = 'tdone'; const next = ALL[V.i + 1] && ALL[V.i + 1].g === t.g ? V.i + 1 : -1;
    frame(`${t.e} ${M(t.n)}`, `<div class="bx-card bx-done">
      <div class="bx-big-e">🏅</div><h2>${T(pw ? (nd === POWERS.length ? 'סִיַּמְתָּ אֶת כָּל הַשִּׁעוּרִים!' : 'לָמַדְתָּ מַשֶּׁהוּ חָדָשׁ!') : 'לָמַדְתָּ טְרִיק חָדָשׁ!')}</h2>
      <div class="bx-stars">${stars(st)}</div>
      <div class="bx-gain">${coins ? `+${coins} 🪙` : ''}${tk ? ` · +${tk} 🎟️` : ''}</div>
      <div class="bx-row">${next >= 0 ? `<button class="bx-btn bx-go bx-big" data-act="trick" data-i="${next}">${T(pw ? 'לַשִּׁעוּר הַבָּא' : 'לַטְּרִיק הַבָּא')} ➜</button>` : ''}
        <button class="bx-btn bx-big" data-act="tricks">${pw ? '🔲' : '🪄'} ${T(pw ? 'לְכָל הַשִּׁעוּרִים' : 'לְכָל הַטְּרִיקִים')}</button></div></div>`, 'tricks', '');
    sfx(tk ? 'cheer' : 'win'); say(`${praise()} ${pw ? 'סִיַּמְתָּ אֶת הַשִּׁעוּר' : 'לָמַדְתָּ אֶת הַטְּרִיק'}: ${plain(t.n)}.`);
  }
  /* ---- אימון טריקים ---- */
  function openMix() {
    const learned = ALL.filter(t => t.g === 'tr' && trDone(t.id)); if (learned.length < 2) return;
    const probs = uniq(k => { const t = learned[k % learned.length]; return { ...t.gen(rnd(0, 4)), from: t }; }, MIX_N);
    V = { mix: true, probs: shuffle(probs), qi: 0, miss: 0, t0: Date.now() };
    view = 'mix'; sfx('whoosh'); showQuick();
  }
  function mixDone() {
    const s = S(), sec = Math.round((Date.now() - V.t0) / 1000), rec = !s.mix.best || sec < s.mix.best;
    if (V.miss <= 2 && rec) s.mix.best = sec;
    s.mix.n++; save();
    const coins = giveCoins(V.miss === 0 ? 5 : V.miss <= 2 ? 3 : 1);
    log('trick_mix', { sec, miss: V.miss });
    view = 'mixdone';
    frame(`⚡ ${T('אִימּוּן טְרִיקִים')}`, `<div class="bx-card bx-done">
      <div class="bx-big-e">${rec && V.miss <= 2 ? '🏆' : '⚡'}</div>
      <h2>${rec && V.miss <= 2 ? T('שִׂיא חָדָשׁ!') : T('סִיַּמְתָּ אֶת הָאִימּוּן!')}</h2>
      <p class="bx-lead"><bdi dir="ltr">${sec}</bdi> ${T('שְׁנִיּוֹת')} · ${V.miss ? `${V.miss} ${T('טָעוּיוֹת')}` : T('בְּלִי טָעוּיוֹת!')}</p>
      <div class="bx-gain">${coins ? `+${coins} 🪙` : ''}</div>
      <div class="bx-row"><button class="bx-btn bx-go bx-big" data-act="mix">${T('עוֹד סִיבּוּב')} ⚡</button><button class="bx-btn bx-big" data-act="tricks">🪄 ${T('לְכָל הַטְּרִיקִים')}</button></div></div>`, 'tricks', '');
    sfx(rec ? 'cheer' : 'win'); say(rec && V.miss <= 2 ? G('שִׂיא חָדָשׁ! אַתָּה מָהִיר!', 'שִׂיא חָדָשׁ! אַתְּ מְהִירָה!') : praise());
  }

  /* ======================= משחקי חשיבה ======================= */
  function showLogic() {
    view = 'lmenu'; V = null;
    const list = GAMES.filter(g => !kids || g.kid);
    frame(`🧩 ${T('מִשְׂחֲקֵי חֲשִׁיבָה')}`, `
      ${kids ? '' : `<p class="bx-lead">${T('מִשְׂחָקִים קְצָרִים שֶׁמְּאַמְּנִים אֶת הַמּוֹחַ: לְתַכְנֵן, לְנַחֵשׁ חָכָם, וְלִמְצֹא דֶּרֶךְ.')}</p>`}
      <div class="bx-ggrid ${kids ? 'kids' : ''}">${list.map(g => { const st = lgS(g.id); return `<button class="bx-gcard" data-act="game" data-g="${g.id}">
        <span class="bx-ge">${g.e}</span><b>${T(g.n)}</b>${kids ? '' : `<span class="bx-gd">${T(g.d)}</span>`}
        <span class="bx-gl">${T('שָׁלָב')} ${st.lv}${st.n ? ` · 🏆 ${st.n}` : ''}</span></button>`; }).join('')}</div>`, null, '');
    if (kids) say('בּוֹחֲרִים מִשְׂחָק: לְנַחֵשׁ אֶת הַמִּסְפָּר שֶׁל הָרוֹבּוֹט, אוֹ לִבְנוֹת מִגְדַּל טַבָּעוֹת.');
    else if (!S().seen.logic) { S().seen.logic = 1; save(); say(G('מִשְׂחֲקֵי חֲשִׁיבָה! בְּחַר מִשְׂחָק.', 'מִשְׂחֲקֵי חֲשִׁיבָה! בַּחֲרִי מִשְׂחָק.')); }
  }
  function openGame(g) { sfx('whoosh'); log('logic_open', { g }); ({ guess: startGuess, rect: startRect, hanoi: startHanoi, code: startCode }[g] || showLogic)(); }
  async function gameWin(g, st, extra = '') {
    if (V.won) return; V.won = true;
    const s = lgS(g), max = lvMax(g); s.n++; s.st += st;
    let up = false;
    if (st >= 2) { s.ok++; if ((st === 3 || s.ok >= 2) && s.lv < max) { s.lv++; s.ok = 0; up = true; } }
    save();
    const coins = giveCoins(kids ? 3 : 1 + st);
    const tot = kids ? S().klg.guess.n + S().klg.hanoi.n : GAMES.reduce((a, x) => a + S().lg[x.id].n, 0);
    let tk = 0; if (!kids && LG_TICKET_AT.includes(tot)) tk = await giveTicket('lg' + tot, `מִשְׂחֲקֵי חֲשִׁיבָה: ${tot}`);
    log('logic_win', { g, st, lv: s.lv, up });
    const box = document.createElement('div'); box.className = 'bx-modal';
    box.innerHTML = `<div class="bx-card bx-done"><div class="bx-big-e">${up ? '🚀' : '🏆'}</div><h2>${T(praise())}</h2>
      <div class="bx-stars">${stars(st)}</div>${extra ? `<div class="bx-secret"><p>${M(extra)}</p></div>` : ''}
      ${up ? `<p class="bx-lead">${T('עָלִיתָ שָׁלָב!')} ${T('שָׁלָב')} ${s.lv}</p>` : ''}
      <div class="bx-gain">${coins ? `+${coins} 🪙` : ''}${tk ? ` · +${tk} 🎟️` : ''}</div>
      <div class="bx-row"><button class="bx-btn bx-go bx-big" data-act="game" data-g="${g}">${T('עוֹד פַּעַם')} 🔁</button><button class="bx-btn bx-big" data-act="logic">🧩 ${T('מִשְׂחָקִים')}</button></div></div>`;
    root.appendChild(box); sfx(tk || up ? 'cheer' : 'win');
    say(kids ? `${praise()} ${up ? 'עָלִיתָ שָׁלָב!' : 'רוֹצֶה עוֹד פַּעַם?'}` : `${praise()}${up ? ' ' + G('עָלִיתָ שָׁלָב!', 'עָלִיתָ שָׁלָב!') : ''}`);
  }

  /* ---- נחש את המספר ---- */
  function startGuess() {
    const st = lgS('guess'), N = kids ? KID_GUESS_N[st.lv] : GUESS_N[st.lv];
    V = { g: 'guess', N, secret: rnd(1, N), lo: 1, hi: N, list: [], input: '', opt: Math.ceil(Math.log2(N + 1)) };
    view = 'guess'; drawGuess(true);
  }
  function drawGuess(first) {
    const { N, lo, hi, list } = V;
    const last = list[list.length - 1];
    const msg = !last ? (kids ? `חָשַׁבְתִּי עַל מִסְפָּר מ־1 עַד ${N}. נַחֵשׁ!` : `חָשַׁבְתִּי עַל מִסְפָּר בֵּין 1 ל־${N}. ${G('נַחֵשׁ', 'נַחֲשִׁי')}!`)
      : last.d > 0 ? `הַמִּסְפָּר שֶׁלִּי גָּדוֹל יוֹתֵר מ־${last.v} ⬆️` : `הַמִּסְפָּר שֶׁלִּי קָטָן יוֹתֵר מ־${last.v} ⬇️`;
    const bar = `<div class="bx-range" dir="ltr"><div class="bx-rfill" style="left:${((lo - 1) / N) * 100}%;width:${((hi - lo + 1) / N) * 100}%"></div>
      <span class="bx-rlo">${lo}</span><span class="bx-rhi">${hi}</span></div>`;
    const body = kids
      ? `<div class="bx-robot"><span class="bx-bot">🤖</span><div class="bx-bubble big">${T(msg)}</div></div>
         <div class="bx-tiles ${N > 10 ? 'many' : ''}" dir="ltr">${Array.from({ length: N }, (_, k) => { const v = k + 1, out = v < lo || v > hi; return `<button class="bx-btn bx-tile ${out ? 'out' : ''}" data-act="kguess" data-v="${v}" ${out ? 'disabled' : ''}>${v}</button>`; }).join('')}</div>`
      : `<div class="bx-card bx-guess"><div class="bx-robot"><span class="bx-bot">🤖</span><div class="bx-bubble">${M(msg)}</div></div>${bar}
         <div class="bx-glist" dir="ltr">${list.map(x => `<span class="bx-gchip ${x.d > 0 ? 'up' : 'dn'}">${x.v}${x.d > 0 ? '⬆' : '⬇'}</span>`).join('')}</div>
         <div class="bx-sub">${T('נִיחוּשִׁים:')} ${list.length} · ${T('אַלּוּפִים מַצְלִיחִים ב־')}${V.opt}</div>
         <div class="bx-q small" dir="ltr"><span class="bx-ans" id="bxAns">${V.input || '?'}</span></div>${pad()}</div>`;
    frame(`🔢 ${T('נַחֵשׁ אֶת הַמִּסְפָּר')}`, body, 'logic', `<span class="bx-chip">${T('שָׁלָב')} ${lgS('guess').lv}</span>`);
    if (!kids) keyOn = k => {
      if (k === 'del') V.input = V.input.slice(0, -1); else if (k === 'ok') { if (V.input) guess(+V.input); return; } else if (V.input.length < 4) V.input += k;
      sfx('tap'); const el = $('#bxAns'); if (el) el.textContent = V.input || '?';
    };
    if (first || kids) say(msg.replace(/[⬆️⬇️]/g, ''));
  }
  function guess(v) {
    if (V.won) return;
    V.input = '';
    if (!(v >= V.lo && v <= V.hi)) { sfx('bad'); say(`כְּבָר יָדוּעַ שֶׁהַמִּסְפָּר בֵּין ${V.lo} ל־${V.hi}.`); drawGuess(); return; }
    if (v === V.secret) {
      V.list.push({ v, d: 0 }); sfx('ok');
      const n = V.list.length, st = n <= V.opt ? 3 : n <= V.opt + 2 ? 2 : 1;
      if (kids) { const tile = root.querySelector(`[data-v="${v}"]`); tile && tile.classList.add('win'); }
      gameWin('guess', kids ? 3 : st, kids ? '' : `מָצָאתָ ב־${n} נִיחוּשִׁים! הַטְּרִיק שֶׁל אַלּוּפִים: תָּמִיד לְנַחֵשׁ בָּאֶמְצַע. כָּךְ כָּל נִיחוּשׁ מוֹרִיד חֵצִי מֵהַמִּסְפָּרִים.`);
      return;
    }
    const d = v < V.secret ? 1 : -1; V.list.push({ v, d });
    if (d > 0) V.lo = v + 1; else V.hi = v - 1;
    sfx('pop'); drawGuess();
    if (!kids) {
      const n = V.list.length, msg = d > 0 ? `גָּדוֹל יוֹתֵר מ־${v}` : `קָטָן יוֹתֵר מ־${v}`;
      if (n === V.opt + 2) say(`${msg}. ${G('רֶמֶז: נַחֵשׁ בָּאֶמְצַע, בְּעֵרֶךְ', 'רֶמֶז: נַחֲשִׁי בָּאֶמְצַע, בְּעֵרֶךְ')} ${Math.floor((V.lo + V.hi) / 2)}.`); else say(msg);
    }
  }

  /* ---- חותכים מלבנים ---- */
  function startRect() {
    const st = lgS('rect'), c = RECT[st.lv];
    const P = makeRect(c.w, c.h, c.max);
    V = { g: 'rect', P, mine: [], drag: null, hints: 0 };
    view = 'rect'; drawRect(true);
  }
  function drawRect(first) {
    const { P } = V;
    frame(`🟦 ${T('חוֹתְכִים מַלְבֵּנִים')}`, `<div class="bx-card bx-rect">
      <p class="bx-sub">${T(G('גְּרֹר מִפִּינָּה לְפִינָּה כְּדֵי לְצַיֵּר מַלְבֵּן. כָּל מִסְפָּר אוֹמֵר כַּמָּה מִשְׁבְּצוֹת יֵשׁ בַּמַּלְבֵּן שֶׁלּוֹ – וּבְכָל מַלְבֵּן מִסְפָּר אֶחָד בִּלְבַד.', 'גִּרְרִי מִפִּינָּה לַפִּינָּה כְּדֵי לְצַיֵּר מַלְבֵּן. כָּל מִסְפָּר אוֹמֵר כַּמָּה מִשְׁבְּצוֹת יֵשׁ בַּמַּלְבֵּן שֶׁלּוֹ – וּבְכָל מַלְבֵּן מִסְפָּר אֶחָד בִּלְבַד.'))}</p>
      <div class="bx-grid" id="bxGrid" dir="ltr" style="--w:${P.w};--h:${P.h}">
        ${Array.from({ length: P.w * P.h }, (_, i) => { const cl = P.clues.find(c => c.y * P.w + c.x === i); return `<div class="bx-cell">${cl ? `<b>${cl.v}</b>` : ''}</div>`; }).join('')}
        <div class="bx-layer" id="bxLayer"></div></div>
      <div class="bx-row"><button class="bx-btn" data-act="rhint">💡 ${T('רֶמֶז')}</button><button class="bx-btn" data-act="rclear">🧽 ${T('לְנַקּוֹת')}</button></div></div>`, 'logic', `<span class="bx-chip">${T('שָׁלָב')} ${lgS('rect').lv}</span>`);
    drawMine(); bindGrid();
    if (first) say(G('חַלֵּק אֶת הַלּוּחַ לְמַלְבְּנִים. הַמִּסְפָּר אוֹמֵר כַּמָּה מִשְׁבְּצוֹת בַּמַּלְבֵּן. גְּרֹר מִפִּינָּה לַפִּינָּה.', 'חַלְּקִי אֶת הַלּוּחַ לְמַלְבְּנִים. הַמִּסְפָּר אוֹמֵר כַּמָּה מִשְׁבְּצוֹת בַּמַּלְבֵּן. גִּרְרִי מִפִּינָּה לַפִּינָּה.'));
  }
  const rIn = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  const rHit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const rValid = r => { const cs = V.P.clues.filter(c => rIn(r, c.x, c.y)); return cs.length === 1 && cs[0].v === r.w * r.h; };
  function drawMine() {
    const L = $('#bxLayer'); if (!L) return; const { w, h } = V.P;
    const box = r => `left:${(r.x / w) * 100}%;top:${(r.y / h) * 100}%;width:${(r.w / w) * 100}%;height:${(r.h / h) * 100}%`;
    L.innerHTML = V.mine.map((r, k) => `<div class="bx-rc ${rValid(r) ? 'ok' : 'bad'}" style="${box(r)};--c:${RECT_COL[k % RECT_COL.length]}"></div>`).join('')
      + (V.drag && V.drag.r ? `<div class="bx-rc drag" style="${box(V.drag.r)}"><span>${V.drag.r.w * V.drag.r.h}</span></div>` : '');
  }
  function bindGrid() {
    const g = $('#bxGrid'); if (!g) return;
    const cell = e => { const b = g.getBoundingClientRect(); const x = Math.floor(((e.clientX - b.left) / b.width) * V.P.w), y = Math.floor(((e.clientY - b.top) / b.height) * V.P.h); return [Math.max(0, Math.min(V.P.w - 1, x)), Math.max(0, Math.min(V.P.h - 1, y))]; };
    const span = (a, b) => ({ x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]) + 1, h: Math.abs(a[1] - b[1]) + 1 });
    g.addEventListener('pointerdown', e => { if (V.won) return; e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch {} const c = cell(e); V.drag = { a: c, r: span(c, c), moved: false }; drawMine(); });
    g.addEventListener('pointermove', e => { if (!V.drag) return; const c = cell(e), r = span(V.drag.a, c); if (r.w * r.h > 1) V.drag.moved = true; V.drag.r = r; drawMine(); });
    const up = () => {
      if (!V.drag) return; const r = V.drag.r, moved = V.drag.moved; V.drag = null;
      const hit = V.mine.findIndex(m => rIn(m, r.x, r.y));
      if (!moved && hit >= 0) { V.mine.splice(hit, 1); sfx('pop'); }   // נגיעה במלבן קיים = מוחקים אותו
      else { V.mine = V.mine.filter(m => !rHit(m, r)); V.mine.push(r); sfx(rValid(r) ? 'ok' : 'tap'); }
      drawMine(); rectCheck();
    };
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', () => { V.drag = null; drawMine(); });
  }
  function rectCheck() {
    const { w, h } = V.P; let cov = 0; V.mine.forEach(r => { cov += r.w * r.h; });
    if (cov === w * h && V.mine.every(rValid)) { const st = V.hints === 0 ? 3 : V.hints === 1 ? 2 : 1; later(() => gameWin('rect', st, 'כָּל מִסְפָּר הוּא שֶׁטַח: אֹרֶךְ כָּפוּל רֹחַב. 6 יָכוֹל לִהְיוֹת {2 × 3} אוֹ {1 × 6}!'), 400); }
  }
  function rectHint() {
    if (V.won) return;
    // מלבן מהפתרון שעדיין לא מצויר נכון
    const miss = V.P.rects.find(r => !V.mine.some(m => m.x === r.x && m.y === r.y && m.w === r.w && m.h === r.h));
    if (!miss) return;
    V.hints++; V.mine = V.mine.filter(m => !rHit(m, miss)); V.mine.push({ ...miss }); sfx('magic'); drawMine(); rectCheck();
  }

  /* ---- מגדל הטבעות ---- */
  function startHanoi() {
    const st = lgS('hanoi'), n = kids ? KID_HANOI_N[st.lv] : HANOI_N[st.lv];
    V = { g: 'hanoi', n, pos: Array(n).fill(0), sel: -1, moves: 0, min: 2 ** n - 1, hints: 0 };
    view = 'hanoi'; drawHanoi(true);
  }
  function drawHanoi(first) {
    const { n, pos, sel } = V;
    const peg = p => { const rings = []; for (let d = n - 1; d >= 0; d--) if (pos[d] === p) rings.push(d);
      const top = rings[rings.length - 1];
      return `<button class="bx-peg ${sel === p ? 'sel' : ''} ${p === 2 ? 'goal' : ''}" data-act="peg" data-p="${p}">
        <span class="bx-pole"></span>${p === 2 ? '<span class="bx-flag">🏁</span>' : ''}
        <span class="bx-rings">${rings.map(d => `<i class="bx-ring ${sel === p && d === top ? 'up' : ''}" style="width:${34 + (d + 1) * (56 / n)}%;background:${RING_COL[d % RING_COL.length]}"></i>`).join('')}</span></button>`; };
    frame(`🗼 ${T('מִגְדַּל הַטַּבָּעוֹת')}`, `<div class="bx-card bx-hanoi">
      ${kids ? '' : `<p class="bx-sub">${T(G('גַּע בָּעַמּוּד כְּדֵי לְהָרִים אֶת הַטַּבַּעַת הָעֶלְיוֹנָה, וְאָז גַּע בְּעַמּוּד אַחֵר. הַעֲבֵר אֶת כָּל הַמִּגְדָּל לַדֶּגֶל. טַבַּעַת גְּדוֹלָה אַף פַּעַם לֹא עוֹלָה עַל קְטַנָּה!', 'גְּעִי בָּעַמּוּד כְּדֵי לְהָרִים אֶת הַטַּבַּעַת הָעֶלְיוֹנָה, וְאָז גְּעִי בְּעַמּוּד אַחֵר. הַעֲבִירִי אֶת כָּל הַמִּגְדָּל לַדֶּגֶל. טַבַּעַת גְּדוֹלָה אַף פַּעַם לֹא עוֹלָה עַל קְטַנָּה!'))}</p>`}
      <div class="bx-pegs">${[0, 1, 2].map(peg).join('')}</div>
      <div class="bx-sub">${T('צְעָדִים:')} <b>${V.moves}</b>${kids ? '' : ` · ${T('אַלּוּפִים מַצְלִיחִים ב־')}${V.min}`}</div>
      <div class="bx-row"><button class="bx-btn" data-act="hhint">💡 ${T('רֶמֶז')}</button><button class="bx-btn" data-act="game" data-g="hanoi">🔄 ${T('מֵהַהַתְחָלָה')}</button></div></div>`, 'logic', `<span class="bx-chip">${T('שָׁלָב')} ${lgS('hanoi').lv}</span>`);
    if (first) say(kids ? 'מַעֲבִירִים אֶת כָּל הַטַּבָּעוֹת לַדֶּגֶל. נוֹגְעִים בָּעַמּוּד, וְאָז בְּעַמּוּד אַחֵר. טַבַּעַת גְּדוֹלָה לֹא עוֹלָה עַל קְטַנָּה!' : G('הַעֲבֵר אֶת כָּל הַמִּגְדָּל לַדֶּגֶל. טַבַּעַת גְּדוֹלָה לֹא עוֹלָה עַל קְטַנָּה!', 'הַעֲבִירִי אֶת כָּל הַמִּגְדָּל לַדֶּגֶל. טַבַּעַת גְּדוֹלָה לֹא עוֹלָה עַל קְטַנָּה!'));
  }
  const topOf = p => { let t = -1; for (let d = V.n - 1; d >= 0; d--) if (V.pos[d] === p) t = d; return t; };
  function tapPeg(p) {
    if (V.won) return;
    root.querySelectorAll('.bx-peg.hint').forEach(b => b.classList.remove('hint'));
    if (V.sel < 0) { if (topOf(p) < 0) { sfx('bad'); return; } V.sel = p; sfx('tap'); drawHanoi(); return; }
    if (V.sel === p) { V.sel = -1; drawHanoi(); return; }
    const d = topOf(V.sel), t = topOf(p);
    if (t >= 0 && t < d) { sfx('bad'); const b = root.querySelector(`[data-p="${p}"]`); b && b.classList.add('shake'); say('טַבַּעַת גְּדוֹלָה לֹא עוֹלָה עַל קְטַנָּה!'); V.sel = -1; later(drawHanoi, 450); return; }
    V.pos[d] = p; V.sel = -1; V.moves++; sfx('pop'); drawHanoi();
    if (V.pos.every(x => x === 2)) { const m = V.moves, st = m <= V.min ? 3 : m <= Math.ceil(V.min * 1.5) ? 2 : 1; later(() => gameWin('hanoi', kids ? 3 : Math.max(1, st - (V.hints ? 1 : 0)), kids ? '' : `הֶעֱבַרְתָּ מִגְדָּל שֶׁל ${V.n} טַבָּעוֹת ב־${m} צְעָדִים. הַסּוֹד: כְּדֵי לְהָזִיז אֶת הַטַּבַּעַת הַגְּדוֹלָה, קֹדֶם מְזִיזִים אֶת כָּל מָה שֶׁמֵּעָלֶיהָ הַצִּידָּה.`), 350); }
  }
  function hanoiHint() {
    if (V.won) return; const mv = hanoiNext(V.pos, V.n - 1, 2); if (!mv) return;
    V.hints++; V.sel = -1; drawHanoi(); sfx('magic');
    root.querySelector(`[data-p="${mv[0]}"]`)?.classList.add('hint'); root.querySelector(`[data-p="${mv[1]}"]`)?.classList.add('hint');
    say(kids ? 'תִּסְתַּכֵּל עַל הָעַמּוּדִים שֶׁמְּנַצְנְצִים.' : G('תָּזִיז אֶת הַטַּבַּעַת מֵהָעַמּוּד שֶׁמְּנַצְנֵץ לָעַמּוּד הַשֵּׁנִי שֶׁמְּנַצְנֵץ.', 'תָּזִיזִי אֶת הַטַּבַּעַת מֵהָעַמּוּד שֶׁמְּנַצְנֵץ לָעַמּוּד הַשֵּׁנִי שֶׁמְּנַצְנֵץ.'));
  }

  /* ---- פורץ הקוד ---- */
  function startCode() {
    const st = lgS('code'), c = makeCode(st.lv);
    V = { g: 'code', ...c, cur: c.start, hist: [], hints: 0 };
    view = 'code'; drawCode(true);
  }
  function drawCode(first, hintOp) {
    const chain = [V.start, ...V.hist.flatMap(h => [h.o, h.v])].map((x, k) => (k % 2 ? `<i>${esc(x)}</i>` : `<b>${x}</b>`)).join(' ➜ ');
    frame(`🔐 ${T('פּוֹרֵץ הַקּוֹד')}`, `<div class="bx-card bx-code">
      <div class="bx-lockrow"><div class="bx-lock">🔒 <bdi dir="ltr">${V.target}</bdi></div><div class="bx-cur ${V.cur === V.target ? 'ok' : ''}"><bdi dir="ltr">${V.cur}</bdi></div></div>
      <p class="bx-sub">${M(`${G('הַגַּע', 'הַגִּיעִי')} ל־{${V.target}} ב־{${V.par}} צְעָדִים. ${G('הִשְׁתַּמֵּשׁ', 'הִשְׁתַּמְּשִׁי')} בַּכַּפְתּוֹרִים.`)}</p>
      <div class="bx-chain" dir="ltr">${chain}</div>
      <div class="bx-sub">${T('צְעָדִים:')} <b>${V.hist.length}</b> / ${V.par}</div>
      <div class="bx-ops" dir="ltr">${V.ops.map(o => { const u = OPS[o](V.cur); return `<button class="bx-btn bx-op ${hintOp === o ? 'hint' : ''}" data-act="op" data-o="${o}" ${okVal(u) ? '' : 'disabled'}>${o}</button>`; }).join('')}</div>
      <div class="bx-row"><button class="bx-btn" data-act="cundo" ${V.hist.length ? '' : 'disabled'}>↩ ${T('צַעַד אָחוֹרָה')}</button><button class="bx-btn" data-act="chint">💡 ${T('רֶמֶז')}</button></div></div>`, 'logic', `<span class="bx-chip">${T('שָׁלָב')} ${lgS('code').lv}</span>`);
    if (first) say(G(`פְּרֹץ אֶת הַמַּנְעוּל! הַגַּע לְמִסְפָּר ${V.target} בְּעֶזְרַת הַכַּפְתּוֹרִים.`, `פִּרְצִי אֶת הַמַּנְעוּל! הַגִּיעִי לְמִסְפָּר ${V.target} בְּעֶזְרַת הַכַּפְתּוֹרִים.`));
  }
  function codeOp(o) {
    if (V.won) return; const u = OPS[o](V.cur); if (!okVal(u)) return;
    V.hist.push({ o, v: u, from: V.cur }); V.cur = u; sfx('tap');
    if (u === V.target) { drawCode(); const m = V.hist.length, st = m <= V.par ? 3 : m <= V.par + 2 ? 2 : 1; later(() => gameWin('code', Math.max(1, st - (V.hints > 1 ? 1 : 0)), m <= V.par ? 'מָצָאתָ אֶת הַדֶּרֶךְ הַקְּצָרָה בְּיוֹתֵר!' : `אֶפְשָׁר גַּם ב־${V.par} צְעָדִים – ${G('נַסֵּה', 'נַסִּי')} לִמְצֹא בַּפַּעַם הַבָּאָה!`), 350); return; }
    drawCode();
    if (V.hist.length === V.par + 3) say(G('הַדֶּרֶךְ אֲרֻכָּה... אוּלַי תַּחְזֹר כַּמָּה צְעָדִים אָחוֹרָה?', 'הַדֶּרֶךְ אֲרֻכָּה... אוּלַי תַּחְזְרִי כַּמָּה צְעָדִים אָחוֹרָה?'));
  }
  function codeHint() {
    if (V.won) return; const path = codeBfs(V.cur, V.ops, V.target);
    V.hints++; sfx('magic');
    if (!path) { say(G('מִכָּאן קָשֶׁה לְהַגִּיעַ. תַּחְזֹר צַעַד אָחוֹרָה.', 'מִכָּאן קָשֶׁה לְהַגִּיעַ. תַּחְזְרִי צַעַד אָחוֹרָה.')); return; }
    drawCode(false, path[0]); say(G('נַסֵּה אֶת הַכַּפְתּוֹר שֶׁמְּנַצְנֵץ.', 'נַסִּי אֶת הַכַּפְתּוֹר שֶׁמְּנַצְנֵץ.'));
  }

  /* ---------- לחיצות ---------- */
  const ACT = {
    home() { sfx('whoosh'); try { host.home(); } catch {} },
    tricks() { sfx('tap'); showTricks(grp); },
    logic() { sfx('tap'); showLogic(); },
    trick(d) { openTrick(+d.i); },
    toquick() { sfx('tap'); V.t0 = Date.now(); V.qi = 0; showQuick(); },
    tans(d, el) { trapAns(+d.i, el); },
    twhy(d, el) { trapAns(+d.i, el); },
    topick() { sfx('tap'); showPick(); },
    pick(d, el) { pickAns(+d.i, el); },
    tdone() { trickDone(); },
    mix() { openMix(); },
    key(d) { keyOn && keyOn(d.k); },
    game(d) { openGame(d.g); },
    kguess(d) { guess(+d.v); },
    rhint() { rectHint(); },
    rclear() { V.mine = []; sfx('pop'); drawMine(); },
    peg(d) { tapPeg(+d.p); },
    hhint() { hanoiHint(); },
    op(d) { codeOp(d.o); },
    cundo() { const h = V.hist.pop(); if (h) { V.cur = h.from; sfx('tap'); drawCode(); } },
    chint() { codeHint(); },
  };
  function onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el || !root.contains(el) || el.disabled) return;
    const f = ACT[el.dataset.act]; if (f) f(el.dataset, el);
  }

  function mount(el) {
    alive = true; init();
    el.innerHTML = '';
    root = document.createElement('div');
    root.className = 'bx' + (kids ? ' bx-kids' : '');
    root.dir = 'rtl';
    el.appendChild(root);
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    const m = opts.mode || 'logic';
    if (m === 'tricks' && !kids) showTricks('tr');
    else if (m === 'powers' && !kids) showTricks('pw');
    else if (opts.game && GAMES.some(g => g.id === opts.game && (!kids || g.kid))) openGame(opts.game);
    else showLogic();
    log('open', { m, kids });
    if (typeof window !== 'undefined') {
      window.__brain = {
        state: () => host.state(), view: () => view, V: () => V,
        answer: () => (V && V.probs ? V.probs[V.qi].a : null),
        type: s => { for (const c of String(s)) keyOn && keyOn(c); keyOn && keyOn('ok'); },
        hanoiNext: () => (V && V.pos ? hanoiNext(V.pos, V.n - 1, 2) : null),
        codePath: () => (V && V.ops ? codeBfs(V.cur, V.ops, V.target) : null),
        rectSolve: () => { if (V && V.P) { V.mine = V.P.rects.map(r => ({ ...r })); drawMine(); rectCheck(); } },
        showTricks, showLogic, openTrick, openGame, idx: id => ALL.findIndex(t => t.id === id),
      };
    }
  }
  function unmount() {
    alive = false; vt++; keyOn = null;
    for (const id of timers) clearTimeout(id); timers.clear();
    document.removeEventListener('keydown', onKey);
    if (root) { root.removeEventListener('click', onClick); root.remove(); }
    root = null; V = null;
    try { if (typeof window !== 'undefined' && window.__brain) delete window.__brain; } catch {}
  }
  return { mount, unmount };
}
