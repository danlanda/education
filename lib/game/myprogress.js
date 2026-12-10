/* 📈 "הַהִתְקַדְּמוּת שֶׁלִּי" – מה גור רואה על עצמו: 5 תחומים, בכל אחד רמה, פס עד הרמה הבאה, ומה השתפר השבוע.
   פשוט יותר מאזור ההורים: בלי אחוזים קטנים – רמות, מספרים גדולים ומטרה קרובה. הכול נבנה ממה שהמשחק כבר מודד. */
import { challengeProgress } from './times.js';
import { WORDS, QUESTIONS } from './english.js';

const LING = { verb: 'פְּעָלִים', adj: 'שְׁמוֹת תֹּאַר', time: 'מִלּוֹת זְמַן', pron: 'כִּנּוּיֵי גּוּף', tense: 'זְמַנֵּי הַפֹּעַל', agree: 'הַתְאָמָה בְּמִין וּבְמִסְפָּר',
  plural: 'יָחִיד וְרַבִּים', root: 'שֹׁרֶשׁ וּמִשְׁפַּחַת מִלִּים', syn: 'מִלִּים נִרְדָּפוֹת', opp: 'הֲפָכִים', conn: 'מִלּוֹת קִשּׁוּר', punct: 'סִימָנֵי פִּסּוּק', noun: 'שְׁמוֹת עֶצֶם' };
const sumOk = o => Object.values(o || {}).reduce((a, x) => a + ((x && x.ok) || 0), 0);
const avg = w => (w && w.length >= 5 ? w.reduce((a, b) => a + b, 0) / w.length : null);
const stars = r => (r == null ? '' : r >= 0.85 ? '⭐⭐⭐' : r >= 0.65 ? '⭐⭐' : '⭐');
const fmt = n => Math.round(n).toLocaleString('en-US');

/** רמה לפי "אבני דרך": lv (1..), max, pct עד הרמה הבאה, left – כמה חסר */
function step(v, marks) {
  let i = 0; while (i < marks.length - 1 && v >= marks[i + 1]) i++;
  const a = marks[i], b = marks[i + 1];
  return { lv: i + 1, max: marks.length, pct: b == null ? 100 : Math.max(3, Math.round((v - a) / (b - a) * 100)), left: b == null ? 0 : b - v };
}

/** המספרים הגולמיים (נשמרים פעם בשבוע כדי להראות "השבוע: +...") */
export function progMetrics(S) {
  const K = S.skill || {}, E = S.en || {}, m = E.m || {};
  const knows = k => { const x = m[k]; return x && x.ok >= 2 && x.ok / x.n >= 0.6; };
  return {
    words: S.soloWords || 0, pages: S.soloPages || 0,
    ans: sumOk(S.dimStat) + sumOk(S.lingStat),
    wn: (K.write && K.write.n) || 0, wwords: Math.round(((K.write && K.write.n) || 0) * ((K.write && K.write.avg) || 0)),
    times: challengeProgress(S.times || {}).known,
    ew: Object.keys(m).filter(k => k[0] === 'w' && knows(k)).length,
    el: Object.keys(m).filter(k => k[0] === 's' && knows(k)).length,
    eq: Object.keys(m).filter(k => k[0] === 'q' && knows(k)).length,
  };
}
/** פעם בשבוע – תמונת מצב, כדי לחשב כמה השתפר מאז */
export function progWeek(S, weekKey) {
  if (!S.progWeek || S.progWeek.key !== weekKey) { S.progWeek = { key: weekKey, base: progMetrics(S) }; return true; }
  return false;
}

/** 5 התחומים, מוכנים לתצוגה */
export function progAreas(S, mathLevel = 1) {
  const x = progMetrics(S), base = (S.progWeek && S.progWeek.base) || x, K = S.skill || {}, E = S.en || {};
  const wk = (k, unit) => { const d = x[k] - (base[k] || 0); return d > 0 ? `+${fmt(d)} ${unit} הַשָּׁבוּעַ` : ''; };
  const out = [];

  // 📖 קריאה
  { const s = step(x.words, [0, 300, 800, 1500, 2500, 4000, 6000, 8500, 11500, 15000]);
    const T = ['מַתְחִיל', 'צוֹעֵד', 'אַמִּיץ', 'נִלְהָב', 'שׁוֹטֵף', 'תּוֹלַעַת סְפָרִים', 'מֻמְחֶה', 'אַלּוּף', 'גִּבּוֹר הַקְּרִיאָה', 'אַגָּדָה'];
    const wpm = K.read && K.read.wpm ? Math.round(K.read.wpm) : null, first = K.read && K.read.first ? Math.round(K.read.first) : null;
    out.push({ id: 'read', e: '📖', name: 'קְרִיאָה', ...s, title: T[s.lv - 1],
      next: s.left ? `עוֹד ${fmt(s.left)} מִלִּים לְרָמָה ${s.lv + 1}` : 'הִגַּעְתָּ לָרָמָה הֲכִי גְּבוֹהָה!',
      facts: [`קָרָאתָ לְבַד ${fmt(x.words)} מִלִּים – ${fmt(x.pages)} עַמּוּדִים`,
        ...(wpm ? [`מְהִירוּת: ${wpm} מִלִּים בְּדַקָּה${first && wpm > first + 2 ? ` – בַּהַתְחָלָה הָיוּ ${first}! ⬆️` : ''}`] : [])],
      week: wk('words', 'מִלִּים') }); }

  // 🧠 הבנת הנקרא
  { const s = step(x.ans, [0, 10, 25, 50, 80, 120, 170, 230, 300, 400]);
    const T = ['מַתְחִיל', 'סַקְרָן', 'מְגַלֶּה', 'בַּלָּשׁ', 'חוֹקֵר', 'מְפַעֲנֵחַ', 'חַכְמָן', 'מֻמְחֶה', 'אַלּוּף', 'גָּאוֹן הַסִּפּוּרִים'];
    const ls = S.lingStat || {}, ok = Object.keys(ls).filter(k => LING[k] && ls[k].n >= 3);
    const best = ok.sort((a, b) => ls[b].ok / ls[b].n - ls[a].ok / ls[a].n)[0], weak = ok.filter(k => ls[k].ok / ls[k].n < 0.6).slice(-1)[0];
    const r = avg(K.comp && K.comp.win);
    out.push({ id: 'comp', e: '🧠', name: 'הֲבָנַת הַנִּקְרָא', ...s, title: T[s.lv - 1],
      next: s.left ? `עוֹד ${fmt(s.left)} תְּשׁוּבוֹת נְכוֹנוֹת לְרָמָה ${s.lv + 1}` : 'הִגַּעְתָּ לָרָמָה הֲכִי גְּבוֹהָה!',
      facts: [`עָנִיתָ נָכוֹן עַל ${fmt(x.ans)} שְׁאֵלוֹת`, ...(r != null ? [`בַּשְּׁאֵלוֹת הָאַחֲרוֹנוֹת: ${stars(r)}`] : []),
        ...(best && ls[best].ok / ls[best].n >= 0.7 ? [`הֲכִי חָזָק בְּ: ${LING[best]} 💪`] : []), ...(weak && weak !== best ? [`כְּדַאי לְהִתְאַמֵּן עַל: ${LING[weak]}`] : [])],
      week: wk('ans', 'תְּשׁוּבוֹת') }); }

  // ✍️ כתיבה
  { const s = step(x.wwords, [0, 50, 150, 300, 500, 800, 1200, 1700, 2300, 3000]);
    const T = ['מַתְחִיל', 'כּוֹתֵב צָעִיר', 'כּוֹתֵב אַמִּיץ', 'כּוֹתֵב מִכְתָּבִים', 'מְסַפֵּר', 'סוֹפֵר צָעִיר', 'עִתּוֹנַאי', 'מְחַבֵּר', 'סוֹפֵר', 'סוֹפֵר מְפֻרְסָם'];
    out.push({ id: 'write', e: '✍️', name: 'כְּתִיבָה', ...s, title: T[s.lv - 1],
      next: s.left ? `עוֹד ${fmt(s.left)} מִלִּים כְּתוּבוֹת לְרָמָה ${s.lv + 1}` : 'הִגַּעְתָּ לָרָמָה הֲכִי גְּבוֹהָה!',
      facts: [`כָּתַבְתָּ ${fmt(x.wn)} פְּעָמִים – בְּעֵרֶךְ ${fmt(x.wwords)} מִלִּים`, ...(x.wn ? [`בְּכָל כְּתִיבָה, בִּמְמֻצָּע: ${Math.round((K.write && K.write.avg) || 0)} מִלִּים`] : [])],
      week: wk('wwords', 'מִלִּים') }); }

  // 🧮 חשבון: רמת החשבון (1–5) + לוח הכפל
  { const lv = Math.max(1, Math.min(5, mathLevel || 1)), r = avg(K.math && K.math.win);
    out.push({ id: 'math', e: '🧮', name: 'חֶשְׁבּוֹן', lv, max: 5, title: ['מַתְחִיל', 'מְחַשֵּׁב', 'מְהִיר בְּמִסְפָּרִים', 'מְכוֹנַת חִשּׁוּב', 'קוֹסֵם הַמִּסְפָּרִים'][lv - 1],
      pct: Math.max(3, Math.round(x.times / 45 * 100)), bar: `לוּחַ הַכֶּפֶל: ${x.times} מִתּוֹךְ 45`,
      next: x.times < 45 ? `עוֹד ${45 - x.times} תַּרְגִּילִים בְּלוּחַ הַכֶּפֶל – וְכָל הַלּוּחַ שֶׁלְּךָ!` : 'אַתָּה יוֹדֵעַ אֶת כָּל לוּחַ הַכֶּפֶל! 🏆',
      facts: [`רָמַת הַחֶשְׁבּוֹן: ${lv} מִתּוֹךְ 5 – עוֹלָה כְּשֶׁמַּצְלִיחִים בְּחֶדֶר הָאִימּוּן`, ...(r != null ? [`תַּרְגִּילִים בַּסִּפּוּרִים: ${stars(r)}`] : [])],
      week: wk('times', 'תַּרְגִּילִים בְּלוּחַ הַכֶּפֶל') }); }

  // 🇬🇧 אנגלית
  { const s = step(x.ew, [0, 5, 12, 20, 30, 42, 55, 70, 85, 100]);
    const T = ['Hello!', 'מַתְחִיל', 'מְדַבֵּר קְצָת', 'מֵבִין מִלִּים', 'מְטַיֵּל בְּלוֹנְדוֹן', 'מֵבִין שְׁאֵלוֹת', 'מְדַבֵּר יָפֶה', 'כִּמְעַט אַנְגְּלִי', 'אַלּוּף הָאַנְגְּלִית', 'English Star'];
    out.push({ id: 'en', e: '🇬🇧', name: 'אַנְגְּלִית', ...s, title: T[s.lv - 1],
      next: s.left ? `עוֹד ${fmt(s.left)} מִלִּים בְּאַנְגְּלִית לְרָמָה ${s.lv + 1}` : 'הִגַּעְתָּ לָרָמָה הֲכִי גְּבוֹהָה!',
      facts: [`יוֹדֵעַ ${x.ew} מִתּוֹךְ ${WORDS.length} מִלִּים`, `אוֹתִיּוֹת: ${x.el} · שְׁאֵלוֹת שֶׁמֵּבִין: ${x.eq} מִתּוֹךְ ${QUESTIONS.length}`, `רָמַת הַשִּׁעוּרִים: ${E.lv || 2} מִתּוֹךְ 3`],
      week: wk('ew', 'מִלִּים') }); }
  return out;
}
