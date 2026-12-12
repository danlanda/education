/* קישוטים לאי – חפצים קטנים שהילדים מציבים בחופשיות על האי.
   אותו סגנון כמו islandart.js: קו מתאר כהה (O) ועבה, צבעים רוויים, הבהקה לבנה.
   decoSVG(id, x, y, o) – קבוצה <g> בקואורדינטות של הסצנה (1000×620); נקודת המגע בקרקע (אמצע תחתית) = (x, y).
   decoIcon(id, o)      – <svg> עצמאי לכרטיסי החנות / כפתורי הלוח.
   האנימציות (טחנה, מדורה, כדור פורח, נדנדה, ברווזים...) – ב־app/decor.css לפי המחלקות dc-*. */
import { star4 } from './art.js';

const O = '#2b1838';
const GOLD = '#ffc928', GOLD2 = '#e59a0c';
const LIT = '#ffd45e';

/** כל הקישוטים. cost – חומרים בחנות; פריטי עונה: cost: null, season: true */
export const DECOR = [
  { id: 'flowerbed', name: 'עֲרוּגַת פְּרָחִים', e: '🌷', cost: { wood: 2 } },
  { id: 'sunflower', name: 'חַמָּנִית', e: '🌻', cost: { wood: 3 } },
  { id: 'palm', name: 'דֶּקֶל קָטָן', e: '🌴', cost: { wood: 4 } },
  { id: 'bench', name: 'סַפְסָל', e: '🪑', cost: { wood: 5 } },
  { id: 'lamp', name: 'פָּנָס', e: '🏮', cost: { wood: 3, brick: 3 } },
  { id: 'mailbox', name: 'תֵּבַת דֹּאַר', e: '📮', cost: { wood: 4, brick: 3 } },
  { id: 'flag', name: 'תֹּרֶן עִם דֶּגֶל', e: '🚩', cost: { wood: 6, brick: 3 } },
  { id: 'tent', name: 'אֹהֶל', e: '⛺', cost: { wood: 8, brick: 2 } },
  { id: 'campfire', name: 'מְדוּרָה', e: '🔥', cost: { wood: 8, brick: 4 } },
  { id: 'swing', name: 'נַדְנֵדָה', e: '🎠', cost: { wood: 10, brick: 4 } },
  { id: 'slide', name: 'מַגְלֵשָׁה', e: '🛝', cost: { wood: 8, brick: 8 } },
  { id: 'trampoline', name: 'טְרַמְפּוֹלִינָה', e: '🤸', cost: { wood: 10, brick: 8 } },
  { id: 'pond', name: 'בְּרֵכָה עִם בַּרְוָזִים', e: '🦆', cost: { wood: 6, brick: 12 } },
  { id: 'chest', name: 'תֵּבַת אוֹצָר', e: '💰', cost: { wood: 10, brick: 4, gem: 2 } },
  { id: 'icecream', name: 'עֶגְלַת גְּלִידָה', e: '🍦', cost: { wood: 12, brick: 8, gem: 2 } },
  { id: 'windmill', name: 'טַחֲנַת רוּחַ', e: '🌬️', cost: { wood: 16, brick: 12, gem: 3 } },
  { id: 'balloon', name: 'כַּדּוּר פּוֹרֵחַ', e: '🎈', cost: { wood: 14, brick: 10, gem: 5 } },
  { id: 'goldstatue', name: 'פֶּסֶל זָהָב', e: '🏆', cost: null, season: true },
  { id: 'crystaltree', name: 'עֵץ קְרִיסְטָל', e: '💎', cost: null, season: true },
  { id: 'rainbow', name: 'קֶשֶׁת בֶּעָנָן', e: '🌈', cost: null, season: true },
  { id: 'starlantern', name: 'פְּנַס כּוֹכָבִים', e: '🌟', cost: null, season: true },
  /* גיבורים שחוזרים לאי: מי שמסיים עונה של 7 פרקים במפת הסיפורים מקבל את הציון של הגיבור. hero – קובץ העונה */
  { id: 'h_genghis', name: 'אֹהֶל מוֹנְגּוֹלִי', e: '🐎', cost: null, hero: 'genghis', say: 'בְּאֹהֶל עָגֹל כָּזֶה גָּדַלְתִּי בָּעֲרָבָה – וְאֶפְשָׁר לְקַפֵּל אוֹתוֹ וְלִנְדֹּד!' },
  { id: 'h_archimedes', name: 'בֹּרֶג הַמַּיִם', e: '💧', cost: null, hero: 'archimedes', say: 'בַּבֹּרֶג הַזֶּה מַעֲלִים מַיִם לְמַעְלָה – בְּלִי לִסְחֹב דְּלָיִים!' },
  { id: 'h_marco', name: 'גָּמָל עִם מֶשִׁי', e: '🐫', cost: null, hero: 'marco', say: 'בְּשַׁיָּרָה שֶׁל גְּמַלִּים חָצִיתִי מִדְבָּרִים עַד סִין הָרְחוֹקָה!' },
  { id: 'h_leonardo', name: 'מְכוֹנַת מְעוֹף', e: '🦇', cost: null, hero: 'leonardo', say: 'צִיַּרְתִּי כְּנָפַיִם כְּמוֹ שֶׁל עֲטַלֵּף – כִּי חָלַמְתִּי לָעוּף!' },
  { id: 'h_magellan', name: 'סְפִינַת הַמַּסָּע', e: '⛵', cost: null, hero: 'magellan', say: 'יָצָאתִי עִם חָמֵשׁ סְפִינוֹת – וְאַחַת מֵהֶן הִקִּיפָה אֶת כָּל הָעוֹלָם!' },
  { id: 'h_hannibal', name: 'פֶּסֶל הַפִּיל', e: '🐘', cost: null, hero: 'hannibal', say: 'עִם פִּילִים כָּאֵלֶּה חָצִיתִי הָרִים גְּבוֹהִים וּמֻשְׁלָגִים!' },
  { id: 'h_harriet', name: 'פָּנָס וְכוֹכַב הַצָּפוֹן', e: '⭐', cost: null, hero: 'harriet', say: 'בַּלַּיְלָה הָלַכְתִּי אַחֲרֵי כּוֹכַב הַצָּפוֹן – וְהוֹבַלְתִּי אֲנָשִׁים אֶל הַחֹפֶשׁ!' },
  { id: 'h_alexander', name: 'הַמִּגְדַּלּוֹר שֶׁל אָלֶכְּסַנְדְּרִיָּה', e: '🏛️', cost: null, hero: 'alexander', say: 'בָּעִיר שֶׁיָּסַדְתִּי, אָלֶכְּסַנְדְּרִיָּה, בָּנוּ אַחֲרַי מִגְדַּלּוֹר עֲנָק!' },
  { id: 'h_tutankhamun', name: 'פִּירָמִידָה וּמַסֵּכַת זָהָב', e: '🏺', cost: null, hero: 'tutankhamun', say: 'הָיִיתִי מֶלֶךְ כְּשֶׁהָיִיתִי בֶּן תֵּשַׁע – וְזוֹ מַסֵּכַת הַזָּהָב שֶׁלִּי!' },
  { id: 'h_shackleton', name: 'סִירַת הַהַצָּלָה', e: '🧊', cost: null, hero: 'shackleton', say: 'בְּסִירָה קְטַנָּה כָּזוֹ שַׁטְתִּי בַּיָּם הַסּוֹעֵר – כְּדֵי לְהַצִּיל אֶת כֻּלָּם!' },
  { id: 'h_apollo', name: 'טִיל לַיָּרֵחַ', e: '🚀', cost: null, hero: 'apollo', say: 'טִיל עֲנָק כָּזֶה שָׁלַח שְׁלוֹשָׁה אַסְטְרוֹנָאוּטִים עַד הַיָּרֵחַ!' },
  { id: 'h_chocolate', name: 'עֵץ קָקָאוֹ', e: '🍫', cost: null, hero: 'chocolate', say: 'בְּתוֹךְ הַפֵּרוֹת שֶׁל הָעֵץ הַזֶּה יֵשׁ פּוֹלֵי קָקָאוֹ – וּמֵהֶם עוֹשִׂים שׁוֹקוֹלָד!' },
  { id: 'h_solar', name: 'דֶּגֶם מַעֲרֶכֶת הַשֶּׁמֶשׁ', e: '🪐', cost: null, hero: 'solar', say: 'כָּל כּוֹכְבֵי הַלֶּכֶת מִסְתּוֹבְבִים סְבִיב הַשֶּׁמֶשׁ – גַּם כַּדּוּר הָאָרֶץ שֶׁלָּנוּ!' },
  { id: 'h_magic', name: 'סֵפֶר הַקְּסָמִים', e: '📖', cost: null, hero: 'magic', say: 'בַּסֵּפֶר הַזֶּה כָּל אוֹת הִיא קֶסֶם – וּמִמִּלִּים בּוֹנִים עוֹלָמוֹת!' },
  { id: 'h_ocean', name: 'צוֹלֶלֶת צְהֻבָּה', e: '🐠', cost: null, hero: 'ocean', say: 'בְּצוֹלֶלֶת כָּזוֹ יוֹרְדִים לְמַעֲמַקֵּי הַיָּם – לְשָׁם אוֹר הַשֶּׁמֶשׁ לֹא מַגִּיעַ!' },
  { id: 'h_lab', name: 'שֻׁלְחַן נִסּוּיִים', e: '🧪', cost: null, hero: 'lab', say: 'בְּמַעְבָּדָה שׁוֹאֲלִים שְׁאֵלָה – וּבוֹדְקִים אוֹתָהּ בְּנִסּוּי!' },
  { id: 'h_geography', name: 'גְּלוֹבּוּס גָּדוֹל', e: '🌍', cost: null, hero: 'geography', say: 'רֹב כַּדּוּר הָאָרֶץ מְכֻסֶּה בְּמַיִם – לָכֵן הוּא נִרְאֶה כָּחֹל!' },
];

/* ───────── מצב ציור (לכל קריאה מחדש) ───────── */
let N = false;      // לילה
let U = 'dc';       // קידומת ייחודית למזהי הדרגות – הרבה עותקים באותו SVG
let DEFS = [];

const n1 = v => Math.round(v * 10) / 10;
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/* בלילה – אותה הכהיה כמו במבנים */
function C(h) {
  if (!N || h[0] !== '#') return h;
  if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  if (h.length !== 7) return h;
  const [r, g, b] = hx(h);
  return toHex([r * .52 + 14, g * .5 + 12, b * .55 + 44]);
}
/* פריטי עונה "זוהרים" – בלילה מוכהים רק מעט */
function Cs(h) {
  if (!N) return h;
  const a = hx(h), b = hx(C(h));
  return toHex(a.map((v, i) => v * .62 + b[i] * .38));
}
const sk = (w = 3) => ` stroke-width="${w}"`;
const fs = (h, w = 3) => ` fill="${C(h)}"${sk(w)}`;
const fl = h => ` fill="${C(h)}"`;
const shine = (d, w = 3) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${N ? .35 : .75}"/>`;
const shade = (d, op = .13) => `<path d="${d}" fill="#000" opacity="${op}"/>`;
const line = (d, w = 2, c = O, extra = '') => `<path d="${d}"${c === O ? '' : ` stroke="${C(c)}"`} stroke-width="${w}" fill="none"${extra}/>`;
/* קו עבה עם מתאר: קודם כהה רחב ואז הצבע */
const rod = (d, w, c) => `<path d="${d}" fill="none"${sk(w + 3.4)}/>` + line(d, w, c);
const shadow = (rx, ry = 6, x = 0) => `<ellipse cx="${x}" cy="0" rx="${rx}" ry="${ry}" fill="#1a0f2a" opacity=".22"/>`;
const WRAP = ` stroke="${O}" stroke-width="0" stroke-linejoin="round" stroke-linecap="round"`;

function addDef(id, s) { if (!DEFS.some(d => d[0] === id)) DEFS.push([id, s]); return `url(#${id})`; }
const stops = (st, f = C) => st.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${f(c)}"${op === 1 ? '' : ` stop-opacity="${op}"`}/>`).join('');
const rg = (name, st, at = '', f = C) => addDef(U + name, `<radialGradient id="${U + name}"${at}>${stops(st, f)}</radialGradient>`);
const lg = (name, st, at = ' x1="0" y1="0" x2="0" y2="1"', f = C) => addDef(U + name, `<linearGradient id="${U + name}"${at}>${stops(st, f)}</linearGradient>`);
const clip = (name, d) => addDef(U + name, `<clipPath id="${U + name}"><path d="${d}"/></clipPath>`);
/* הילה זוהרת (לא מוכהית בלילה) */
function halo(x, y, r, c = LIT, op = 1) {
  const id = U + 'h' + c.slice(1);
  addDef(id, `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".45" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" opacity="${op}"/>`;
}
const glow = (x, y, r, c, op) => N ? halo(x, y, r, c, op) : '';

function starPath(cx, cy, r, k = .48) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * k : r;
    d += (i ? 'L' : 'M') + n1(cx + rr * Math.cos(a)) + ' ' + n1(cy + rr * Math.sin(a));
  }
  return d + 'Z';
}
/* פרח בן 5 עלי כותרת עם מתאר אחד מסביב */
function bloom(x, y, r, c, mid = '#ffe14d') {
  const pts = [];
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; pts.push([n1(x + Math.cos(a) * r * .6), n1(y + Math.sin(a) * r * .6)]); }
  const pr = n1(r * .5);
  return pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="${pr}"${fs(c, 4.4)}/>`).join('')
    + pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="${pr}"${fl(c)}/>`).join('')
    + `<circle cx="${x}" cy="${y}" r="${n1(r * .36)}"${fs(mid, 1.8)}/>`;
}
function leaf(x, y, len, ang, c = '#4cbf4a') {
  return `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M0 0Q${n1(len * .5)} ${n1(-len * .42)} ${len} 0Q${n1(len * .5)} ${n1(len * .42)} 0 0Z"${fs(c, 2.2)}/>`
    + line(`M1 0H${n1(len * .7)}`, 1.3, '#2f8a3a') + `</g>`;
}
function stone(x, y, r, c = '#a9a4c4') {
  return `<path d="M${n1(x - r)} ${y}Q${n1(x - r)} ${n1(y - r * 1.25)} ${x} ${n1(y - r * 1.15)}Q${n1(x + r)} ${n1(y - r * 1.25)} ${n1(x + r)} ${y}Q${x} ${n1(y + r * .45)} ${n1(x - r)} ${y}Z"${fs(c, 2.2)}/>`;
}
const tufts = pts => line(pts.map(([x, y]) => `M${x - 4} ${y}l1.5 -6M${x} ${y}v-8M${x + 4} ${y}l-1.5 -6`).join(''), 2.2, '#3e9a3c');
const twinkle = s => `<g class="dc-twinkle">${s}</g>`;

/* ───────── הקישוטים. (0,0) = נקודת המגע בקרקע ───────── */
const D = {
  flowerbed() {
    let s = shadow(38, 7);
    s += `<ellipse cx="0" cy="-18" rx="33" ry="10"${fs('#d09155')}/>` + `<ellipse cx="0" cy="-18" rx="27" ry="6.5"${fs('#7a4a2e', 2)}/>`;
    const F = [[-18, -32, '#ff5a7e'], [-5, -38, '#ffd23f', '#ff8a3d'], [9, -34, '#b06bff'], [20, -29, '#ff8a3d'], [-12, -25, '#fff'], [2, -24, '#5fc8ff'], [14, -21, '#ff5a7e']];
    s += line(F.map(([x, y]) => `M${x} -17V${y + 3}`).join(''), 2.6, '#3e9a3c');
    s += leaf(-18, -20, 9, -150) + leaf(-5, -22, 10, -30) + leaf(9, -21, 9, -150) + leaf(20, -19, 8, -35);
    for (const [x, y, c, m] of F) s += bloom(x, y, y < -28 ? 7.5 : 6.5, c, m);
    s += `<path d="M-33 -18Q0 2 33 -18V-10Q0 10 -33 -10Z"${fs('#c47a36')}/>`;
    let pl = '';
    for (const x of [-22, -11, 0, 11, 22]) { const k = (x / 33) ** 2; pl += `M${x} ${n1(-7 - 10 * k)}V${n1(-1 - 10 * k)}`; }
    s += line(pl, 1.6, '#8a5a2e', ' opacity=".7"');
    s += shine('M-27 -22Q-20 -26 -10 -27', 2.4);
    return s;
  },

  sunflower() {
    let s = shadow(16, 5);
    s += rod('M0 0Q-5 -30 1 -62', 4.4, '#4cbf4a');
    s += `<path d="M-2 -22Q-14 -36 -25 -29Q-16 -18 -2 -22Z"${fs('#4cbf4a', 2.6)}/>` + line('M-4 -23Q-12 -26 -20 -28', 1.5, '#2f8a3a');
    s += `<path d="M-1 -38Q10 -52 23 -47Q14 -34 -1 -38Z"${fs('#3fae4a', 2.6)}/>` + line('M1 -39Q10 -43 18 -46', 1.5, '#2f8a3a');
    s += tufts([[-7, 0], [7, 0]]);
    const cx = 1, cy = -72;
    for (let i = 0; i < 12; i++) s += `<ellipse cx="0" cy="-15" rx="4.8" ry="8.5" transform="translate(${cx} ${cy}) rotate(${i * 30 + 15})"${fs(GOLD2, 2.2)}/>`;
    for (let i = 0; i < 12; i++) s += `<ellipse cx="0" cy="-14" rx="4.6" ry="8.5" transform="translate(${cx} ${cy}) rotate(${i * 30})"${fs('#ffd23f', 2.2)}/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="11.5"${fs('#8a4a1e', 2.6)}/><circle cx="${cx}" cy="${cy}" r="8"${fl('#a35a2c')}/>`;
    let dots = '';
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + .3; dots += `M${n1(cx + Math.cos(a) * 9.6)} ${n1(cy + Math.sin(a) * 9.6)}h0`; }
    s += line(dots, 2, '#5e2c10');
    // פרצוף חמוד
    s += `<ellipse cx="${cx - 4}" cy="${cy - 2}" rx="1.7" ry="2.3" fill="${O}"/><ellipse cx="${cx + 4}" cy="${cy - 2}" rx="1.7" ry="2.3" fill="${O}"/>`
      + `<circle cx="${cx - 3.5}" cy="${cy - 2.8}" r=".7" fill="#fff"/><circle cx="${cx + 4.5}" cy="${cy - 2.8}" r=".7" fill="#fff"/>`
      + line(`M${cx - 3.5} ${cy + 3}Q${cx} ${cy + 6.5} ${cx + 3.5} ${cy + 3}`, 1.8)
      + `<circle cx="${cx - 7}" cy="${cy + 2}" r="1.8" fill="#ff7a6a" opacity=".7"/><circle cx="${cx + 7}" cy="${cy + 2}" r="1.8" fill="#ff7a6a" opacity=".7"/>`;
    s += shine(`M${cx - 10} ${cy - 18}Q${cx - 16} ${cy - 14} ${cx - 18} ${cy - 8}`, 2);
    return s;
  },

  palm() {
    let s = shadow(24, 6, 4);
    s += `<g transform="translate(-1 0) scale(.82)">`;
    s += `<path d="M-5 0Q-3 -40 12 -78L20 -76Q8 -40 7 0Z"${fs('#b0743c', 3.4)}/>` + line('M-3 -14h9M-2 -28h10M1 -42h10M5 -56h9M9 -68h8', 2, '#7a4a26');
    const lv = ['M16 -78Q-8 -92 -30 -70Q-8 -80 16 -74Z', 'M16 -78Q40 -96 60 -72Q38 -82 16 -74Z', 'M16 -78Q0 -108 -22 -102Q-2 -96 14 -74Z', 'M16 -78Q34 -110 54 -98Q32 -96 18 -74Z', 'M16 -78Q6 -70 -12 -48Q10 -62 18 -74Z', 'M16 -78Q30 -68 40 -46Q24 -64 14 -74Z'];
    for (const d of lv) s += `<path d="${d}"${fs('#3fbf55', 3)}/>`;
    s += line('M14 -78Q-6 -84 -22 -74M18 -78Q38 -88 52 -76M15 -79Q2 -98 -14 -100M17 -79Q32 -100 46 -98', 1.6, '#2f9a44');
    s += `<circle cx="11" cy="-71" r="5.5"${fs('#8a5a2e', 2.6)}/><circle cx="21" cy="-70" r="5.5"${fs('#8a5a2e', 2.6)}/><circle cx="16" cy="-65" r="5"${fs('#7a4a26', 2.6)}/>`;
    s += shine('M-20 -76Q-4 -86 10 -80', 2.4) + `</g>`;
    s += `<path d="M-13 0Q-11 -7 -4 -6Q2 -9 7 -5Q13 -6 14 0Z"${fs('#f0d49a', 2.4)}/>` + tufts([[-12, 0], [13, 1]]);
    return s;
  },

  bench() {
    let s = shadow(40, 6);
    for (const x of [-27, 27]) s += `<rect x="${x - 3}" y="-48" width="6" height="40" rx="3"${fs('#4a4f7a', 2.4)}/>`;
    s += `<rect x="-35" y="-46" width="70" height="9" rx="3.5"${fs('#e8a45a', 2.6)}/><rect x="-35" y="-34" width="70" height="9" rx="3.5"${fs('#d9913f', 2.6)}/>`;
    s += shine('M-30 -43H-8', 2);
    s += `<path d="M-33 -23H33L37 -15H-37Z"${fs('#f0b46a', 2.6)}/>` + line('M-34 -19H34', 1.4, '#a86a2e', ' opacity=".6"');
    s += `<rect x="-38" y="-16" width="76" height="7" rx="2.5"${fs('#c47a36', 2.6)}/>`;
    // רגליים ומשענות יד מברזל
    for (const k of [-1, 1]) {
      s += rod(`M${k * 31} -10V-1Q${k * 31} 0 ${k * 33} 0`, 3.2, '#4a4f7a');
      s += rod(`M${k * 36} -16Q${k * 42} -24 ${k * 33} -30`, 3, '#4a4f7a');
    }
    return s;
  },

  lamp() {
    let s = '';
    if (N) s += `<ellipse cx="0" cy="0" rx="34" ry="9" fill="${LIT}" opacity=".22"/>`;
    s += shadow(14, 4);
    s += `<path d="M-10 0L-7 -10H7L10 0Z"${fs('#4a4f7a', 2.6)}/>`;
    s += `<rect x="-3" y="-80" width="6" height="71"${fs('#4a4f7a', 2.4)}/><rect x="-5" y="-46" width="10" height="5" rx="2"${fs('#6a6fa0', 2)}/>`;
    s += glow(0, -90, 44);
    s += `<rect x="-11" y="-82" width="22" height="5" rx="2"${fs('#4a4f7a', 2.4)}/>`;
    s += `<path d="M-8 -80L-11 -98H11L8 -80Z" fill="${N ? LIT : C('#fff3b0')}"${sk(2.6)}/>`;
    if (N) s += `<circle cx="0" cy="-89" r="5" fill="#fffbe0"/>`;
    else s += shine('M-6 -84L-7 -94', 2);
    s += line('M0 -97V-81', 1.6);
    s += `<path d="M-16 -97Q0 -112 16 -97Z"${fs('#4a4f7a', 2.6)}/><circle cx="0" cy="-109" r="3.2"${fs(GOLD, 2)}/>`;
    return s;
  },

  mailbox() {
    let s = shadow(20, 5);
    s += `<rect x="-4" y="-38" width="8" height="38"${fs('#b0743c', 2.6)}/>` + line('M0 -32V-4', 1.4, '#7a4a26', ' opacity=".6"');
    s += tufts([[-8, 0], [8, 0]]);
    s += `<path d="M-12 -35V-53A16 15 0 0 1 20 -53V-35Z"${fs('#c8332e')}/>`;
    s += rod('M20 -40V-64', 2.4, '#4a4f7a') + `<path d="M21 -64H33L30 -59L33 -54H21Z"${fs('#ffd23f', 2.2)}/>`;
    s += `<path d="M-16 -32V-50A16 15 0 0 1 16 -50V-32Z"${fs('#ff5a4e')}/>` + shade('M-15 -38H15V-33H-15Z', .14);
    s += `<path d="M-6 -53L-4 -64H9L7 -53Z"${fs('#fff', 2)}/>` + line('M-4 -64L2.5 -59L9 -64', 1.4);
    s += `<rect x="-9" y="-55" width="18" height="4" rx="2" fill="${O}"/>`;
    s += `<rect x="-7" y="-47" width="14" height="10" rx="1.5"${fs('#fff', 1.8)}/>` + line('M-6 -46L0 -41L6 -46', 1.4);
    s += shine('M-11 -52Q-10 -60 -3 -63', 2.2);
    return s;
  },

  flag() {
    let s = shadow(18, 5);
    s += rod('M0 -6V-104', 3.4, '#e9e6f5');
    s += `<circle cx="0" cy="-107" r="4.5"${fs(GOLD, 2.2)}/>`;
    const FL = 'M2 -103Q20 -109 40 -101Q36 -89 40 -76Q20 -82 2 -78Z';
    const cp = clip('fc', FL);
    const cols = ['#ff5a4e', '#ff9f1a', '#ffd23f', '#4cbf4a', '#3d8bff', '#b06bff'];
    s += `<g class="dc-flag"><g clip-path="${cp}">` + cols.map((c, i) => `<rect x="0" y="${-110 + i * 6}" width="42" height="${i === 5 ? 8 : 6.4}"${fl(c)}/>`).join('') + `</g>`
      + `<path d="${FL}" fill="none"${sk(2.6)}/>` + shine('M8 -103Q16 -106 24 -105', 1.8) + `</g>`;
    s += `<path d="M-15 0Q-14 -9 -5 -10Q8 -12 15 0Z"${fs('#a9a4c4', 2.6)}/>` + stone(12, 1, 5, '#bdb8d6') + shine('M-10 -5Q-7 -8 -3 -8', 2);
    return s;
  },

  tent() {
    let s = shadow(48, 7);
    s += `<g transform="translate(-8 0)">`;
    s += line('M-24 -26L-48 0M38 -24L60 0', 1.8);
    s += `<path d="M-50 0L-46 -6L-44 0Z"${fs('#8a5a2e', 1.6)}/><path d="M58 0L62 -6L64 0Z"${fs('#8a5a2e', 1.6)}/>`;
    s += `<path d="M0 -58L24 -62L54 -2L34 0Z"${fs('#e0662a')}/>` + shade('M0 -58L24 -62L54 -2L34 0Z', .1) + line('M12 -60L44 -1', 1.6, '#b84a1a', ' opacity=".7"');
    s += `<path d="M-34 0L0 -58L34 0Z"${fl('#ff8a3d')}/>`;
    for (const [a, b] of [[-24.3, -14.6], [-4.9, 4.9], [14.6, 24.3]]) s += `<path d="M0 -58L${a} 0H${b}Z"${fl('#fff1d6')}/>`;
    s += `<path d="M-34 0L0 -58L34 0Z" fill="none"${sk(3)}/>`;
    s += `<path d="M-11 0Q-6 -18 0 -34Q6 -18 11 0Z"${fs('#4a2a5e', 2.6)}/>`;
    s += `<path d="M0 -34Q9 -18 20 0H11Q6 -18 0 -34Z"${fs('#ffc48a', 2.4)}/>` + `<circle cx="11" cy="-13" r="2.2"${fs('#ff5a4e', 1.6)}/>`;
    s += shine('M-26 -8L-8 -40', 2.4);
    s += rod('M0 -58V-70', 2.2, '#8a5a2e') + `<g class="dc-flag"><path d="M1 -70L15 -66L1 -61Z"${fs('#5fc8ff', 2)}/></g>`;
    s += `</g>`;
    return s;
  },

  campfire() {
    let s = '';
    if (N) s += halo(0, -26, 72, '#ffa040') + `<ellipse cx="0" cy="-4" rx="46" ry="12" fill="#ffb050" opacity=".22"/>`;
    s += shadow(30, 6);
    const ring = a => [n1(Math.cos(a) * 24), n1(-7 + Math.sin(a) * 7)];
    for (const a of [200, 240, 270, 300, 340]) { const [x, y] = ring(a * Math.PI / 180); s += stone(x, y + 3, 5.5, a % 20 ? '#a9a4c4' : '#9a95b8'); }
    s += `<g transform="rotate(-16 0 -10)"><rect x="-21" y="-14" width="42" height="8" rx="4"${fs('#a35a2c', 2.6)}/><ellipse cx="18" cy="-10" rx="3" ry="4"${fs('#f0c98a', 2)}/></g>`;
    s += `<g transform="rotate(16 0 -10)"><rect x="-21" y="-14" width="42" height="8" rx="4"${fs('#8a4a22', 2.6)}/><ellipse cx="-18" cy="-10" rx="3" ry="4"${fs('#f0c98a', 2)}/></g>`;
    s += `<g class="dc-flame">`
      + `<path d="M0 -7C-15 -8 -17 -24 -8 -36C-7 -29 -3 -28 -2 -32C-3 -42 3 -50 8 -55C7 -45 16 -37 15 -23C14 -13 8 -7 0 -7Z" fill="#ff5a2a"${sk(2.6)}/>`
      + `<path d="M0 -9C-9 -10 -11 -20 -5 -28C-3 -23 0 -23 1 -28C5 -25 10 -19 9 -14C8 -11 5 -9 0 -9Z" fill="#ffa53a"/>`
      + `<path d="M0 -10C-5 -10 -5 -17 -1 -21C1 -18 4 -16 4 -14C4 -11 2 -10 0 -10Z" fill="#fff1a0"/></g>`;
    s += `<g class="dc-spark"><circle cx="-6" cy="-46" r="1.8" fill="#ffd23f"/><circle cx="7" cy="-58" r="1.5" fill="#ffb03a"/><circle cx="-2" cy="-64" r="1.3" fill="#fff1a0"/></g>`;
    s += `<g transform="rotate(16 0 -10)"><rect x="-21" y="-14" width="10" height="8" rx="4"${fs('#8a4a22', 2.6)}/><ellipse cx="-18" cy="-10" rx="3" ry="4"${fs('#f0c98a', 2)}/></g>`;
    s += `<g transform="rotate(-16 0 -10)"><rect x="11" y="-14" width="10" height="8" rx="4"${fs('#a35a2c', 2.6)}/><ellipse cx="18" cy="-10" rx="3" ry="4"${fs('#f0c98a', 2)}/></g>`;
    for (const a of [20, 60, 90, 120, 160]) { const [x, y] = ring(a * Math.PI / 180); s += stone(x, y + 3, 6, a % 20 ? '#bdb8d6' : '#a9a4c4'); }
    return s;
  },

  swing() {
    let s = shadow(48, 6);
    const lg2 = 'M-30 -76L-44 0M-30 -76L-18 0M30 -76L18 0M30 -76L44 0';
    s += rod(lg2, 4.6, '#c98a4a');
    s += `<rect x="-39" y="-82" width="78" height="9" rx="3.5"${fs('#d09155', 2.6)}/>` + shine('M-33 -79H-12', 2);
    s += `<circle cx="-12" cy="-72" r="2.4"${fs('#b9c3d3', 1.6)}/><circle cx="12" cy="-72" r="2.4"${fs('#b9c3d3', 1.6)}/>`;
    s += `<g class="dc-swing">` + rod('M-12 -71V-24M12 -71V-24', 1.8, '#f0dcae')
      + `<rect x="-18" y="-27" width="36" height="7" rx="3"${fs('#ff5a4e', 2.6)}/>` + shine('M-14 -25H-4', 1.6) + `</g>`;
    s += tufts([[-44, 1], [-18, 1], [18, 1], [44, 1]]);
    return s;
  },

  slide() {
    let s = shadow(46, 6);
    s += `<g transform="translate(5 0)">`;
    let lad = 'M22 -66V0M35 -66V0';
    for (let y = -10; y > -62; y -= 11) lad += `M22 ${y}H35`;
    s += rod(lad, 3.4, '#3d8bff');
    s += `<rect x="4" y="-57" width="5" height="57"${fs('#3d8bff', 2.4)}/>`;
    s += rod('M22 -64V-76Q22 -81 28.5 -81Q35 -81 35 -76V-64', 3, '#ff5a4e');
    s += rod('M35 -81V-92', 2, '#4a4f7a') + `<g class="dc-flag"><path d="M36 -92L48 -88L36 -84Z"${fs('#ffd23f', 2)}/></g>`;
    s += `<rect x="2" y="-66" width="37" height="7" rx="2.5"${fs('#ffd23f', 2.6)}/>`;
    s += `<rect x="-43" y="-8" width="5" height="8" rx="1.5"${fs('#3d8bff', 2)}/>`;
    s += `<path d="M8 -64C-6 -64 -14 -18 -34 -13H-46Q-49 -13 -49 -10V-8Q-49 -5 -46 -5H-34C-8 -9 -2 -52 8 -55Z"${fs('#ff5a4e')}/>`;
    s += line('M5 -61C-7 -60 -14 -15 -34 -10H-45', 2, '#ffb0a0');
    s += `</g>`;
    return s;
  },

  trampoline() {
    let s = shadow(44, 7);
    s += rod('M-34 -20L-32 0M34 -20L32 0M-15 -13L-14 0M15 -13L14 0', 3.6, '#4a4f7a');
    s += `<ellipse cx="0" cy="-22" rx="33" ry="8.5"${fl('#3a2f5a')}/>` + `<path d="M-20 -25Q-6 -29 10 -28" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>`;
    s += `<ellipse cx="0" cy="-22" rx="38" ry="11" fill="none"${sk(13)}/>`
      + `<ellipse cx="0" cy="-22" rx="38" ry="11" fill="none" stroke="${C('#ffd23f')}" stroke-width="8.6"/>`
      + `<ellipse cx="0" cy="-22" rx="38" ry="11" fill="none" stroke="${C('#3d8bff')}" stroke-width="8.6" stroke-dasharray="16.6 16.6" stroke-linecap="butt"/>`;
    s += shine('M-30 -28Q-20 -33 -6 -33.5', 2);
    s += `<g class="dc-bounce"><circle cx="4" cy="-48" r="8"${fs('#fff', 2.4)}/>`
      + `<path d="M4 -48L4 -56A8 8 0 0 1 11 -52Z"${fl('#ff5a4e')}/><path d="M4 -48L11 -44A8 8 0 0 1 1 -40.5Z"${fl('#3d8bff')}/><path d="M4 -48L-3.5 -45A8 8 0 0 1 -2 -53Z"${fl('#ffd23f')}/>`
      + `<circle cx="4" cy="-48" r="8" fill="none"${sk(2.4)}/><circle cx="4" cy="-48" r="1.8"${fl('#fff')}/>` + shine('M-0.5 -52.5Q1 -54.5 3 -55', 1.6) + `</g>`;
    return s;
  },

  pond() {
    let s = shadow(50, 7);
    // קנים מאחור
    s += line('M-36 -14Q-38 -32 -36 -48M-30 -14Q-29 -30 -26 -42M-41 -12Q-46 -24 -48 -32', 2.4, '#3e9a3c');
    s += `<rect x="-39" y="-55" width="6" height="13" rx="3"${fs('#8a4a22', 2)}/><rect x="-29" y="-48" width="6" height="11" rx="3"${fs('#8a4a22', 2)}/>`;
    s += `<path d="M-33 -12Q-26 -26 -18 -30Q-24 -22 -28 -12Z"${fs('#4cbf4a', 2)}/>`;
    s += `<ellipse cx="0" cy="-12" rx="46" ry="12"${fs('#bdb8d6')}/>`;
    s += `<ellipse cx="0" cy="-13" rx="39" ry="8.5" fill="${lg('wa', [[0, '#8ff0ff'], [1, '#2fa3e0']])}"${sk(2.4)}/>`;
    s += `<path d="M-24 -14q4 -2 8 0M18 -10q4 -2 8 0M-4 -8q3 -1.6 6 0" stroke="#fff" stroke-width="1.8" fill="none" opacity=".75"/>`;
    s += `<path d="M24 -14A8 3.6 0 1 1 30 -11.5L24 -13Z"${fs('#4cbf4a', 1.8)}/>` + `<circle cx="27" cy="-15" r="2"${fs('#ff8ab8', 1.4)}/>`;
    const duck = (x, y, k, cls) => `<g class="dc-duck${cls}"><g transform="translate(${x} ${y}) scale(${k})">`
      + `<path d="M-12 -3Q-14 -9 -17 -13Q-9 -12 -5 -9Q3 -11 9 -6Q12 -1 7 1H-8Q-12 1 -12 -3Z"${fs('#ffd84a', 2.4)}/>`
      + line('M-6 -6Q0 -2 5 -5', 1.8, GOLD2)
      + `<path d="M12 -14Q18 -14 18.5 -12Q17 -10 12 -10.5Z"${fs('#ff8a3d', 1.8)}/>`
      + `<circle cx="7" cy="-13" r="6"${fs('#ffd84a', 2.4)}/>`
      + `<circle cx="9" cy="-14.5" r="1.5" fill="${O}"/><circle cx="9.5" cy="-15" r=".5" fill="#fff"/><circle cx="5.5" cy="-11" r="1.6" fill="#ff8a8a" opacity=".6"/>`
      + shine('M2 -16Q3 -18 5 -18.5', 1.4)
      + `<path d="M-14 1.5q4 -2 8 0t8 0t8 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/></g></g>`;
    s += duck(-11, -12, 1, '') + duck(10, -11, .62, ' dc-duck2');
    let st = '';
    for (const [x, r] of [[-38, 4], [-26, 4.5], [-12, 4], [2, 4.5], [16, 4], [29, 4.5], [40, 3.6]]) {
      const y = n1(-12 + 12 * Math.sqrt(Math.max(0, 1 - (x / 46) ** 2)) + 1);
      st += stone(x, y, r, x % 4 ? '#a9a4c4' : '#bdb8d6');
    }
    s += st;
    return s;
  },

  chest() {
    let s = '';
    s += glow(0, -34, 46, LIT, .8);
    s += shadow(30, 6);
    s += `<path d="M-24 -28Q-26 -50 -18 -54H18Q26 -50 24 -28Z"${fs('#8a5a2e')}/>` + `<path d="M-19 -30Q-20 -45 -14 -48H14Q20 -45 19 -30Z"${fl('#5e3a1e')}/>`;
    s += line('M-18 -54H18', 2.6, GOLD);
    s += `<path d="M-22 -27Q-18 -38 -9 -36Q-2 -45 6 -39Q14 -43 19 -35Q23 -32 22 -27Z"${fs(GOLD, 2.6)}/>`;
    s += `<ellipse cx="-12" cy="-33" rx="4.2" ry="3"${fs('#ffe066', 1.8)}/><ellipse cx="11" cy="-33" rx="4.2" ry="3"${fs('#ffe066', 1.8)}/><ellipse cx="-2" cy="-37" rx="4" ry="2.8"${fs('#ffe066', 1.8)}/>`;
    s += `<path d="M2 -46L6 -41L2 -36L-2 -41Z"${fs('#ff5a7e', 1.8)}/><path d="M15 -41L18 -38L15 -35L12 -38Z"${fs('#5fc8ff', 1.6)}/>`;
    s += `<rect x="-24" y="-28" width="48" height="28" rx="3"${fs('#b0743c')}/>` + line('M-23 -18H23M-23 -9H23', 1.6, '#7a4a26', ' opacity=".6"') + shade('M-23 -6H23V-1H-23Z', .12);
    s += `<rect x="-26" y="-31" width="52" height="6" rx="2.5"${fs('#8a5a2e', 2.4)}/>`;
    s += `<rect x="-19" y="-30" width="6" height="30"${fs(GOLD, 2.2)}/><rect x="13" y="-30" width="6" height="30"${fs(GOLD, 2.2)}/>`;
    s += `<rect x="-5.5" y="-26" width="11" height="12" rx="2.5"${fs(GOLD, 2.2)}/><circle cx="0" cy="-21.5" r="1.8" fill="${O}"/>` + line('M0 -21V-17', 1.8);
    let pr = '';
    for (let i = 0; i <= 6; i++) { const t = i / 6; pr += `<circle cx="${n1(-21 + t * 13)}" cy="${n1(-28 + Math.sin(t * Math.PI) * 6)}" r="1.9"${fs('#fff', 1)}/>`; }
    s += pr;
    s += shine('M-21 -48Q-21 -51 -17 -52', 2);
    s += twinkle(star4(-26, -46, 6, '#fff6c8') + star4(25, -52, 5, '#fff6c8') + star4(6, -50, 3.5, '#fff'));
    return s;
  },

  icecream() {
    let s = shadow(40, 6);
    s += rod('M-4 -40V-92', 2.6, '#e9e6f5');
    const DM = 'M-38 -78Q-36 -102 -4 -104Q28 -102 30 -78Z';
    const cp = clip('um', DM);
    let seg = '';
    const xs = Array.from({ length: 9 }, (_, i) => n1(-38 + i * 68 / 8));
    for (let i = 0; i < 8; i += 2) seg += `<path d="M-4 -106L${xs[i]} -78H${xs[i + 1]}Z"${fl('#fff')}/>`;
    s += `<path d="${DM}"${fl('#ff8ab8')}/><g clip-path="${cp}">${seg}</g>`;
    for (let i = 0; i < 8; i++) s += `<path d="M${xs[i]} -78a4.25 3.6 0 0 0 8.5 0Z"${fs(i % 2 ? '#fff' : '#ff8ab8', 2.2)}/>`;
    s += `<path d="${DM}" fill="none"${sk(3)}/>` + shine('M-30 -84Q-26 -96 -14 -100', 2.2) + `<circle cx="-4" cy="-105" r="3"${fs(GOLD, 2)}/>`;
    // גביע גדול על הדלפק
    s += `<path d="M6 -54L12 -42L18 -54Z"${fs('#f0b860', 2.2)}/>` + line('M8 -52L14 -46M11 -54L16 -49M16 -52L10 -46', 1.1, '#b87a2a');
    s += `<circle cx="12" cy="-58" r="6.5"${fs('#ff9ec0', 2.2)}/><circle cx="12" cy="-65" r="5.5"${fs('#8fe8c8', 2.2)}/><circle cx="13" cy="-71" r="2.4"${fs('#ff3a5a', 1.6)}/>`;
    s += shine('M8 -60Q8.5 -62.5 10.5 -63.5', 1.5);
    // העגלה
    s += rod('M21 -36L33 -44', 3, '#4a4f7a') + `<rect x="31" y="-49" width="8" height="5" rx="2.5" transform="rotate(-34 35 -46.5)"${fs('#ff5a4e', 2)}/>`;
    s += `<rect x="-29" y="-42" width="50" height="28" rx="4"${fs('#9fe8d4')}/>` + `<rect x="-29" y="-33" width="50" height="6"${fl('#ff8ab8')}/>` + `<rect x="-29" y="-42" width="50" height="28" rx="4" fill="none"${sk(3)}/>`;
    s += `<rect x="-32" y="-46" width="56" height="6" rx="2.5"${fs('#fff6e6', 2.6)}/>`;
    s += `<path d="M-8 -28L-4 -18L0 -28Z"${fs('#f0b860', 1.8)}/><circle cx="-4" cy="-30" r="4"${fs('#fff6e6', 1.8)}/>`;
    s += shine('M-24 -38H-14', 2);
    for (const x of [-16, 10]) s += `<circle cx="${x}" cy="-9.5" r="9.5"${fs('#4a4f7a', 2.6)}/><circle cx="${x}" cy="-9.5" r="4.2"${fs('#e9e6f5', 2)}/><circle cx="${x}" cy="-9.5" r="1.4" fill="${O}"/>`;
    return s;
  },

  windmill() {
    let s = shadow(30, 7);
    s += `<path d="M-20 0L-14 -64H14L20 0Z"${fs('#fff1d6')}/>` + shade('M7 0L7 -64H14L20 0Z', .1);
    s += line('M-17 -16h8M4 -26h8M-14 -44h7M2 -52h8M8 -8h7', 1.6, '#d9c2a0');
    s += `<path d="M-7 0V-14A7 7 0 0 1 7 -14V0Z"${fs('#a35a2c', 2.6)}/><circle cx="4" cy="-7" r="1.4" fill="${O}"/>`;
    s += glow(0, -38, 18);
    s += `<circle cx="0" cy="-38" r="5.5" fill="${N ? LIT : C('#8fe3ff')}"${sk(2.4)}/>` + line('M-5.5 -38H5.5M0 -43.5V-32.5', 1.5);
    s += `<path d="M-19 -60Q-20 -82 0 -86Q20 -82 19 -60Z"${fs('#ff5a4e')}/>` + shade('M6 -84Q20 -80 19 -60H8Z', .12) + shine('M-13 -66Q-13 -77 -4 -81', 2.4);
    s += `<rect x="-21" y="-64" width="42" height="7" rx="3"${fs('#c46a4a', 2.4)}/>`;
    let bl = '';
    for (const a of [0, 90, 180, 270]) {
      bl += `<g transform="translate(0 -72) rotate(${a + 30})">` + rod('M0 0V-44', 3, '#8a5a2e')
        + `<rect x="2" y="-43" width="11" height="31" rx="2"${fs('#fffaf0', 2.4)}/>` + line('M7.5 -43V-12M2 -33H13M2 -23H13', 1.2, '#b08a5a') + `</g>`;
    }
    s += `<g class="dc-spin">${bl}</g><circle cx="0" cy="-72" r="5"${fs(GOLD, 2.4)}/>`;
    s += tufts([[-24, 1], [24, 1]]);
    return s;
  },

  balloon() {
    let s = shadow(22, 5);
    if (N) s += halo(0, -58, 36, '#ffa040', .8);
    const E = 'M-10 -50C-30 -62 -33 -88 -22 -102C-12 -115 12 -115 22 -102C33 -88 30 -62 10 -50Z';
    const cp = clip('bl', E);
    let b = `<path d="${E}"${fl('#ff5a4e')}/><g clip-path="${cp}">`
      + `<path d="M0 -116C-14 -100 -12 -66 -5 -50H5C12 -66 14 -100 0 -116Z"${fs('#ffd23f', 1.8)}/>`
      + `<path d="M14 -114C30 -100 26 -64 9 -48H40V-114Z"${fs('#5fc8ff', 1.8)}/>`
      + `<path d="M-14 -114C-30 -100 -26 -64 -9 -48H-40V-114Z"${fs('#5fc8ff', 1.8)}/>`
      + shade('M8 -118C30 -100 32 -64 10 -48H40V-118Z', .1) + `</g>`;
    b += `<path d="${E}" fill="none"${sk(3)}/>` + shine('M-21 -92Q-19 -104 -9 -109', 2.6);
    b += `<rect x="-10" y="-53" width="20" height="5" rx="2.5"${fs('#a35a2c', 2.2)}/>`;
    b += line('M-8 -49L-9 -37M8 -49L9 -37', 1.8);
    b += rod('M0 -25Q3 -18 0 -11', 1.6, '#f0dcae');
    b += `<path d="M-11 -38H11L9 -25H-9Z"${fs('#c98a4a', 2.6)}/>` + line('M-5 -37V-26M0 -37V-26M5 -37V-26', 1.2, '#8a5a2e') + `<rect x="-12.5" y="-40" width="25" height="4.5" rx="2"${fs('#a35a2c', 2.2)}/>`;
    s += `<g class="dc-sway">${b}</g>`;
    s += `<path d="M-7 0Q-9 -7 -3 -9L-1 -12H1L3 -9Q9 -7 7 0Z"${fs('#d9c2a0', 2.4)}/>` + line('M-4 -8H4', 1.6, '#a08a6a');
    return s;
  },

  /* ───── פריטי עונה ───── */
  goldstatue() {
    let s = halo(0, -54, N ? 56 : 44, '#ffd23f', N ? 1 : .55);
    s += shadow(30, 6);
    s += `<rect x="-26" y="-10" width="52" height="10" rx="3"${fs('#d9d0f5')}/>`;
    s += `<path d="M-19 -10V-32H19V-10Z"${fs('#ece6ff')}/>` + shade('M9 -10V-32H19V-10Z', .08) + line('M-19 -14H19M-19 -28H19', 2.2, GOLD);
    s += `<path d="${starPath(0, -21, 5.5)}"${fs(GOLD, 2)}/>`;
    s += `<rect x="-24" y="-38" width="48" height="7" rx="2.5"${fs('#f6f2ff', 2.6)}/>` + shine('M-20 -35H-6', 1.8);
    const gd = rg('gd', [[0, '#fff6c0'], [.5, GOLD], [1, GOLD2]], ' cx=".38" cy=".32" r=".8"', Cs);
    s += `<ellipse cx="-9" cy="-39" rx="6.5" ry="3.6" fill="${gd}"${sk(2.4)}/><ellipse cx="9" cy="-39" rx="6.5" ry="3.6" fill="${gd}"${sk(2.4)}/>`;
    s += `<path d="M-15 -70Q-22 -84 -11 -84Q-6 -80 -6 -75Z" fill="${gd}"${sk(2.6)}/><path d="M15 -70Q22 -84 11 -84Q6 -80 6 -75Z" fill="${gd}"${sk(2.6)}/>`;
    s += `<path d="M-19 -52Q-30 -58 -27 -66Q-22 -68 -17 -60Z" fill="${gd}"${sk(2.4)}/>`;
    s += `<path d="M-20 -40C-24 -58 -16 -78 0 -78C16 -78 24 -58 20 -40Q0 -36 -20 -40Z" fill="${gd}"${sk(3)}/>`;
    s += `<path d="M19 -50Q27 -50 27 -44Q24 -40 19 -44Z" fill="${gd}"${sk(2.4)}/>`;
    s += `<ellipse cx="0" cy="-49" rx="9" ry="7" fill="#fff3b0" opacity=".45"/>`;
    s += line('M-10 -61q3 -3.5 6 0M4 -61q3 -3.5 6 0', 2.2, '#9a5a08') + line('M-4 -54q4 4 8 0', 2, '#9a5a08');
    s += `<ellipse cx="-11" cy="-55" rx="3" ry="2" fill="#ff9f6a" opacity=".55"/><ellipse cx="11" cy="-55" rx="3" ry="2" fill="#ff9f6a" opacity=".55"/>`;
    s += shine('M-14 -64Q-12 -72 -5 -75', 2.2);
    s += `<path d="M-8 -77L-9 -88L-4 -83L0 -91L4 -83L9 -88L8 -77Z" fill="${gd}"${sk(2.2)}/><circle cx="0" cy="-81" r="1.8"${fs('#ff5a7e', 1.2)}/>`;
    s += twinkle(star4(-27, -76, 6.5, '#fff') + star4(27, -82, 5, '#fff6c8') + star4(30, -30, 4, '#fff6c8') + star4(-31, -44, 3.5, '#fff'));
    return s;
  },

  crystaltree() {
    let s = halo(0, -58, N ? 62 : 50, '#7fe8ff', N ? 1 : .5);
    s += shadow(26, 6);
    const G = {
      c: lg('cc', [[0, '#e6fdff'], [.5, '#7fe0ff'], [1, '#3a8bff']], ' x1="0" y1="0" x2="1" y2="1"', Cs),
      p: lg('cp', [[0, '#f6e6ff'], [.5, '#c08aff'], [1, '#7a4ae0']], ' x1="0" y1="0" x2="1" y2="1"', Cs),
      k: lg('ck', [[0, '#fff0fa'], [.5, '#ff9ee0'], [1, '#c45ad8']], ' x1="0" y1="0" x2="1" y2="1"', Cs),
    };
    const cr = (x, y, len, w, a, k) => `<g transform="translate(${x} ${y}) rotate(${a})">`
      + `<path d="M${-w / 2} 0V${n1(-len * .74)}L0 ${-len}L${w / 2} ${n1(-len * .74)}V0Z" fill="${G[k]}" fill-opacity=".92"${sk(2.6)}/>`
      + `<path d="M${-w / 2 + 1.5} -1V${n1(-len * .73)}L0 ${-len + 2}V-1Z" fill="#fff" opacity=".28"/>`
      + line(`M0 ${-len + 2}V-2`, 1.2, '#ffffff', ' opacity=".55"') + `</g>`;
    s += `<path d="M-6 -6L-5 -42L0 -48L5 -42L6 -6Z" fill="${lg('ct', [[0, '#b89af0'], [1, '#5e46b0']], ' x1="0" y1="0" x2="1" y2="0"', Cs)}"${sk(2.6)}/>` + line('M0 -46V-8', 1.2, '#fff', ' opacity=".5"');
    s += cr(-5, -26, 18, 7, -64, 'c') + cr(5, -20, 16, 7, 62, 'p');
    s += cr(-3, -46, 34, 10, -58, 'p') + cr(3, -46, 34, 10, 58, 'k');
    s += cr(-2, -48, 42, 12, -26, 'c') + cr(2, -48, 42, 12, 26, 'c');
    s += cr(0, -46, 50, 13, 0, 'p');
    s += `<path d="M0 -54L6 -48L0 -42L-6 -48Z" fill="${G.c}"${sk(2.2)}/>`;
    s += `<path d="M-20 0Q-20 -10 -10 -11Q-2 -16 6 -11Q18 -12 20 0Z"${fs('#b9b0d8', 2.6)}/>` + shine('M-15 -5Q-13 -9 -8 -9', 1.8);
    s += cr(-13, -2, 12, 6, -30, 'k') + cr(14, -1, 10, 5, 34, 'c');
    s += twinkle(star4(-32, -70, 6, '#fff') + star4(30, -88, 5.5, '#fff') + star4(34, -42, 4, '#e6fdff') + star4(-6, -104, 4.5, '#fff'));
    return s;
  },

  rainbow() {
    let s = shadow(58, 6);
    const Ro = 52, w = 5.5, cols = ['#ff5a4e', '#ff9f1a', '#ffd23f', '#4cbf4a', '#3d8bff', '#b06bff'];
    const arc = r => `M${-r} -6A${r} ${r} 0 0 1 ${r} -6`;
    const Ri = Ro - w * 6;
    s += `<path d="${arc((Ro + Ri) / 2)}" fill="none"${sk(w * 6 + 5)} stroke-linecap="butt"/>`;
    cols.forEach((c, i) => { s += `<path d="${arc(Ro - w / 2 - i * w)}" fill="none" stroke="${Cs(c)}" stroke-width="${w + .3}" stroke-linecap="butt"/>`; });
    s += `<path d="M${-Ro + 7} -26A${Ro - 3} ${Ro - 3} 0 0 1 -12 ${-Ro + 1}" stroke="#fff" stroke-width="2.2" fill="none" opacity="${N ? .3 : .6}"/>`;
    const cloud = x => `<g transform="translate(${x} 0) scale(1.3 1.15)"><path d="M-16 0a6 6 0 0 1 2 -11a8 8 0 0 1 13 -5a7 7 0 0 1 12 3a6 6 0 0 1 5 13Z"${fs('#fff', 2.3)}/>`
      + `<path d="M-14 -2H14" stroke="#c9d6f0" stroke-width="2.4" opacity=".8"/><path d="M-9 -9q2 -4 6 -4" stroke="#fff" stroke-width="1.6" fill="none"/></g>`;
    s += cloud(-(Ro + Ri) / 2) + cloud((Ro + Ri) / 2);
    s += twinkle(star4(0, -Ro - 12, 6, N ? '#fff6c8' : '#fff') + star4(-Ro - 6, -48, 4.5, '#fff6c8') + star4(Ro + 6, -40, 5, '#fff6c8'));
    return s;
  },

  starlantern() {
    let s = shadow(24, 5);
    const sx = 14, sy = -60;
    s += `<g class="dc-pulse">${halo(sx, sy, N ? 52 : 38, '#ffe066', N ? 1 : .7)}</g>`;
    s += rod('M-8 -6V-84Q-8 -96 4 -96Q14 -96 14 -88', 3.4, '#6a4aa8');
    s += `<rect x="-11" y="-60" width="6" height="4" rx="1.5"${fs(GOLD, 1.6)}/>`;
    s += `<path d="M-16 0L-14 -8H-2L0 0Z"${fs('#a9a4c4', 2.4)}/>`;
    s += line(`M${sx} -88V-77`, 1.8) + `<circle cx="${sx}" cy="-88" r="2"${fs(GOLD, 1.4)}/>`;
    const sg = rg('st', [[0, '#fffbe8'], [.55, '#ffe680'], [1, '#ffc928']], ' cx=".5" cy=".55" r=".6"');
    s += `<path d="${starPath(sx, sy, 18, .5)}" fill="${N ? '#fff3a0' : sg}"${sk(3)}/>`;
    s += `<path d="${starPath(sx, sy + 1, 9, .5)}" fill="#fff" opacity=".5"/>`;
    s += line(`M${sx - 5} ${sy - 1}q1.8 -2 3.6 0M${sx + 1.4} ${sy - 1}q1.8 -2 3.6 0`, 1.8) + line(`M${sx - 2.4} ${sy + 3}q2.4 2.6 4.8 0`, 1.6);
    s += `<circle cx="${sx - 6.5}" cy="${sy + 3}" r="1.6" fill="#ff9f6a" opacity=".6"/><circle cx="${sx + 6.5}" cy="${sy + 3}" r="1.6" fill="#ff9f6a" opacity=".6"/>`;
    s += twinkle(star4(-2, -72, 4.5, '#fff6c8') + star4(36, -78, 5, '#fff6c8') + star4(34, -38, 3.6, '#fff') + star4(-4, -40, 3, '#fff'));
    return s;
  },

  /* ───── גיבורים שחוזרים לאי (סוף עונה במפת הסיפורים) ───── */
  h_genghis() {
    let s = shadow(52, 7, -4);
    // תורן עם זנבות סוס (סוּלְדֶה)
    const px = 40;
    s += rod(`M${px} -4V-102`, 3.4, '#8a5a2e');
    s += `<g class="dc-tail"><path d="M${px} -99C${px - 10} -97 ${px - 11} -84 ${px - 8} -68L${px - 5} -74L${px - 2} -65L${px + 1} -73L${px + 4} -65L${px + 6} -72L${px + 9} -68C${px + 11} -84 ${px + 10} -97 ${px} -99Z"${fs('#f4efe6', 2.4)}/>`
      + line(`M${px - 5} -92L${px - 5} -77M${px} -94V-73M${px + 5} -92L${px + 5} -76`, 1.2, '#b9b0c8') + `</g>`;
    s += `<ellipse cx="${px}" cy="-100" rx="8" ry="3"${fs(GOLD2, 2.2)}/>` + rod(`M${px - 6} -112V-104H${px + 6}V-112M${px} -104V-120`, 2.2, GOLD);
    s += `<path d="M${px - 9} 0Q${px - 8} -7 ${px} -7Q${px + 8} -7 ${px + 9} 0Z"${fs('#a9a4c4', 2.4)}/>`;
    // האוהל העגול
    s += `<g transform="translate(-10 0)">`;
    s += `<path d="M-36 -32V-4Q0 4 36 -4V-32Z"${fs('#fff6e6')}/>` + shade('M22 -32H36V-4Q29 -1.5 22 -1Z', .1);
    s += line('M-36 -23Q0 -15 36 -23M-36 -12Q0 -4 36 -12', 2.2, '#c98a4a');
    s += `<path d="M-9 0V-24H9V0Z"${fs('#e0662a', 2.6)}/>` + line('M0 -23V-1', 1.6, '#9a3a12') + `<path d="M-4.5 -16l2 -2.4l2 2.4l-2 2.4ZM4.5 -16l-2 -2.4l-2 2.4l2 2.4Z"${fl('#ffd23f')}/>`;
    s += `<path d="M-40 -28Q-34 -44 -8 -56H8Q34 -44 40 -28Q0 -20 -40 -28Z"${fs('#f0e4cc')}/>`;
    s += line('M-4 -55L-20 -27M4 -55L20 -26', 1.4, '#d9c2a0');
    s += `<path d="M-40 -28Q0 -20 40 -28L38 -34Q0 -26 -38 -34Z"${fs('#3d8bff', 2.4)}/>` + line('M-30 -29.5l3 -3l3 3l3 -3l3 3M-6 -27l3 -3l3 3l3 -3l3 3M18 -28.5l3 -3l3 3l3 -3l3 3', 1.3, '#fff');
    s += `<ellipse cx="0" cy="-56" rx="9" ry="3.4"${fs('#e8a45a', 2.4)}/>` + rod('M4 -57V-66', 2.4, '#7a7fa8');
    s += shine('M-30 -38Q-22 -48 -10 -53', 2.2);
    s += `</g>`;
    s += tufts([[-44, 1], [24, 1]]);
    return s;
  },

  h_archimedes() {
    let s = shadow(50, 7, 2);
    // בריכה למטה
    s += `<ellipse cx="-26" cy="-7" rx="23" ry="8"${fs('#bdb8d6')}/>` + `<ellipse cx="-26" cy="-8" rx="17" ry="5" fill="${lg('aw', [[0, '#8ff0ff'], [1, '#2fa3e0']])}"${sk(2)}/>`;
    // עמוד אבן ואגן למעלה
    s += `<path d="M24 0V-34H48V0Z"${fs('#e8e2f8')}/>` + line('M24 -12H48M24 -23H48M33 -34V-23M40 -23V-12M31 -12V0', 1.4, '#a9a4c4') + shade('M41 0V-34H48V0Z', .08);
    s += `<path d="M19 -46L23 -32H49L53 -46Z"${fs('#c98a4a')}/>` + line('M21 -40H51', 1.6, '#8a5a2e', ' opacity=".7"');
    s += `<ellipse cx="36" cy="-46" rx="17" ry="4.4" fill="${C('#5fc8ff')}"${sk(2.6)}/>`;
    // רגל תמיכה
    s += rod('M-6 0L0 -28M6 0L0 -28', 3.2, '#8a5a2e');
    // הבורג – גליל עץ מוטה עם סליל
    const cp = clip('as', 'M0 -9H76V9H0Z');
    let hel = '';
    for (let x = -6; x < 80; x += 11) hel += `M${x} -9C${x + 6} -5 ${x + 4} 5 ${x + 10} 9`;
    s += `<g transform="translate(-30 -12) rotate(-38)">`
      + `<rect x="0" y="-9" width="76" height="18" rx="3"${fs('#e0a060')}/>`
      + `<g clip-path="${cp}">${line(hel, 3, '#8a5a2e')}<path d="M0 -9H76V-4H0Z" fill="#fff" opacity="${N ? .12 : .3}"/></g>`
      + `<rect x="0" y="-9" width="76" height="18" rx="3" fill="none"${sk(3)}/>`
      + `<rect x="14" y="-10" width="5" height="20" rx="1.5"${fs('#6a6fa0', 2)}/><rect x="52" y="-10" width="5" height="20" rx="1.5"${fs('#6a6fa0', 2)}/>`
      + `<ellipse cx="76" cy="0" rx="3.6" ry="9"${fs('#7a4a26', 2.4)}/>`
      + rod('M77 0H86V-9', 2.6, '#6a6fa0') + `<circle cx="86" cy="-10" r="2.6"${fs('#ff5a4e', 1.8)}/>`
      + `</g>`;
    // מים נשפכים לאגן
    s += rod('M33 -55Q35.5 -52 35 -47', 2.6, '#5fc8ff');
    s += `<g class="dc-drip"><circle cx="31" cy="-50" r="1.6" fill="${C('#8ff0ff')}"/><circle cx="38" cy="-49" r="1.4" fill="${C('#8ff0ff')}"/></g>`;
    // שפת הבריכה מקדימה
    s += `<path d="M-49 -7Q-26 7 -3 -7Q-26 1 -49 -7Z"${fs('#bdb8d6', 2.4)}/>` + `<path d="M-22 -9q3 -1.6 6 0M-38 -9q3 -1.6 6 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".75"/>`;
    s += shine('M27 -30V-14', 2);
    return s;
  },

  h_marco() {
    let s = shadow(42, 6, 2);
    const cm = '#e0ac62', cd = '#b88040';
    // רגליים רחוקות
    s += `<path d="M-13 -30L-15 -1H-9L-7 -30Z"${fs(cd, 2.4)}/><path d="M21 -30L23 -1H29L27 -30Z"${fs(cd, 2.4)}/>`;
    // זנב
    s += rod('M33 -50Q38 -44 36 -36', 2.4, cd);
    // גוף עם שתי דבשות
    s += `<path d="M-22 -46Q-20 -56 -12 -58Q-8 -74 2 -62Q8 -59 13 -62Q22 -76 28 -58Q38 -52 35 -40Q33 -30 24 -29H-14Q-24 -32 -22 -46Z"${fs(cm)}/>`;
    s += shade('M-14 -33Q6 -29 26 -33L24 -29H-14Z', .1);
    // רגליים קרובות
    s += `<path d="M-19 -32L-21 -1H-14L-12 -32Z"${fs(cm, 2.4)}/><path d="M14 -32L16 -1H23L21 -32Z"${fs(cm, 2.4)}/>`;
    s += `<rect x="-23" y="-4" width="10" height="4.5" rx="2"${fs(cd, 2)}/><rect x="14" y="-4" width="10" height="4.5" rx="2"${fs(cd, 2)}/>`;
    // צוואר וראש
    s += `<path d="M-12 -48Q-22 -52 -28 -68L-41 -66Q-38 -46 -20 -34Z"${fs(cm)}/>`;
    s += `<path d="M-48 -66Q-50 -74 -42 -76Q-32 -78 -28 -70Q-27 -64 -32 -62H-44Q-48 -62 -48 -66Z"${fs(cm, 2.8)}/>`;
    s += `<path d="M-32 -75Q-30 -81 -27 -79Q-27 -75 -30 -73Z"${fs(cd, 2)}/>`;
    s += `<circle cx="-38" cy="-71" r="1.8" fill="${O}"/><circle cx="-37.5" cy="-71.6" r=".6" fill="#fff"/>` + line('M-47 -66Q-45 -64 -42 -65', 1.4) + `<circle cx="-35" cy="-66" r="1.8" fill="#ff8a6a" opacity=".55"/>`;
    // אוכף ושקי מֶשִׁי
    s += `<path d="M-8 -60Q2 -55 14 -60L17 -40Q3 -36 -11 -40Z"${fs('#c8332e', 2.6)}/>` + line('M-10 -42Q3 -38 16 -42', 1.8, GOLD);
    s += line('M-8 -38v3M-3 -37v3M2 -36.6v3M7 -37v3M12 -37.6v3', 1.6, GOLD);
    s += `<g transform="rotate(-4 3 -66)"><rect x="-10" y="-71" width="26" height="9" rx="4.5"${fs('#3d8bff', 2.6)}/>` + line('M-4 -71V-62M10 -71V-62', 1.6, '#fff', ' opacity=".7"') + `</g>`;
    s += `<rect x="-6" y="-79" width="18" height="8" rx="4"${fs('#b06bff', 2.4)}/>` + line('M-1 -79V-71M7 -79V-71', 1.5, GOLD);
    s += `<rect x="1" y="-56" width="9" height="15" rx="3"${fs('#ffd23f', 2.2)}/>` + line('M1 -50H10', 1.4, '#ff8a3d');
    s += shine('M-18 -50Q-17 -55 -12 -56', 2) + shine('M-45 -71Q-44 -74 -40 -75', 1.6);
    return s;
  },

  h_leonardo() {
    let s = shadow(34, 6);
    s += `<path d="M-26 0L-22 -9H22L26 0Z"${fs('#a35a2c', 2.6)}/>` + shine('M-18 -5.5H-4', 1.8);
    s += rod('M0 -8V-52M-14 -9L0 -30M14 -9L0 -30', 3.2, '#c98a4a');
    const W = `<path d="M4 -61Q20 -84 52 -90Q49 -78 44 -70Q38 -74 33 -64Q27 -68 21 -58Q14 -61 6 -55Z"${fs('#f6dfb0', 2.6)}/>`
      + line('M5 -60Q16 -76 30 -80M30 -80L51 -89M30 -80L44 -70M30 -80L33 -64M30 -80L21 -58', 1.8, '#8a5a2e')
      + `<path d="M12 -67Q20 -77 30 -80" stroke="#fff" stroke-width="1.6" fill="none" opacity="${N ? .25 : .6}"/>`;
    s += `<g transform="scale(-1 1)"><g class="dc-flap">${W}</g></g><g class="dc-flap">${W}</g>`;
    s += `<path d="M-10 -63H10Q14 -59 10 -54H-10Q-14 -59 -10 -63Z"${fs('#c98a4a', 2.6)}/>` + line('M-6 -63V-54M6 -63V-54', 1.4, '#8a5a2e');
    s += `<path d="M-3 -54L0 -48L3 -54Z"${fs('#8a5a2e', 2)}/><circle cx="0" cy="-59" r="3"${fs(GOLD, 1.8)}/>`;
    return s;
  },

  h_magellan() {
    let s = shadow(34, 6);
    // בסיס עגול עם שושנת רוחות
    s += `<path d="M-28 -20V-3Q0 5 28 -3V-20Z"${fs('#a35a2c')}/>` + shade('M14 -20H28V-3Q21 -0.5 14 0Z', .12);
    s += `<circle cx="0" cy="-10" r="8"${fs('#fff6e6', 2.2)}/><path d="M0 -17L2 -12L7 -10L2 -8L0 -3L-2 -8L-7 -10L-2 -12Z"${fs('#ff5a4e', 1.4)}/><circle cx="0" cy="-10" r="1.4"${fl(GOLD)}/>`;
    s += `<ellipse cx="0" cy="-20" rx="28" ry="6"${fs('#c47a36')}/>`;
    s += `<path d="M-26 -21Q-20 -27 -13 -22Q-6 -27 0 -22Q7 -27 13 -22Q20 -27 26 -21Q0 -14 -26 -21Z"${fs('#3d8bff', 2.4)}/>`;
    // תרנים ומפרשים
    s += rod('M-16 -36V-84M2 -36V-98M22 -40V-82', 2.6, '#7a4a26');
    s += `<path d="M-28 -80Q-16 -77 -4 -80Q-1 -68 -4 -56Q-16 -59 -28 -56Q-25 -68 -28 -80Z"${fs('#fffaf0', 2.6)}/>`;
    s += `<path d="M22 -80L34 -55H13Z"${fs('#fffaf0', 2.6)}/>`;
    s += `<path d="M-11 -92Q2 -88 15 -92Q18 -76 15 -60Q2 -64 -11 -60Q-8 -76 -11 -92Z"${fs('#fffaf0', 2.8)}/>` + line('M-10 -76Q2 -72 16 -76', 1.4, '#e0c8a0');
    s += line('M-26 -80H-6M-9 -92H13', 2.2, '#7a4a26');
    s += shine('M-7 -86Q-5 -76 -7 -66', 2);
    s += `<g class="dc-flag"><path d="M3 -98L17 -95L3 -91Z"${fs('#ff5a4e', 2)}/></g>`;
    s += line('M-36 -42L-48 -52', 2.4, '#7a4a26');
    // גוף הספינה
    s += `<path d="M-38 -44Q-32 -24 -6 -24H14Q30 -24 36 -44Z"${fs('#b0743c')}/>`;
    s += `<path d="M18 -44V-54H38L36 -44Z"${fs('#c98a4a', 2.6)}/><path d="M-38 -44L-40 -50H-24V-44Z"${fs('#c98a4a', 2.4)}/>`;
    s += line('M-36 -37Q0 -30 34 -37', 2, GOLD) + line('M-30 -31Q0 -26 28 -31', 1.4, '#7a4a26', ' opacity=".6"');
    s += `<circle cx="-14" cy="-40" r="1.8" fill="${O}"/><circle cx="0" cy="-40" r="1.8" fill="${O}"/><circle cx="14" cy="-40" r="1.8" fill="${O}"/><circle cx="26" cy="-49" r="1.6" fill="${O}"/>`;
    s += shine('M-32 -42Q-27 -32 -18 -29', 1.8);
    return s;
  },

  h_hannibal() {
    let s = shadow(38, 6);
    // כן אבן
    s += `<rect x="-32" y="-9" width="64" height="9" rx="2.5"${fs('#d9cba8')}/>`;
    s += `<path d="M-25 -9V-28H25V-9Z"${fs('#f0e4c4')}/>` + shade('M14 -9V-28H25V-9Z', .1) + line('M-25 -18.5H25M-6 -28V-18.5M8 -18.5V-9', 1.4, '#c9b88f');
    s += `<rect x="-30" y="-34" width="60" height="7" rx="2.5"${fs('#e8dcbc', 2.6)}/>` + shine('M-25 -31H-8', 1.8);
    // הפיל (פונה שמאלה)
    const el = '#97a6c8', ed = '#7d8bb0';
    s += `<rect x="13" y="-50" width="8" height="18" rx="3"${fs(ed, 2.4)}/><rect x="-13" y="-50" width="8" height="18" rx="3"${fs(ed, 2.4)}/>`;
    s += rod('M28 -58Q33 -52 31 -44', 2, ed);
    s += `<path d="M-16 -56Q-14 -76 6 -76Q26 -76 29 -60Q31 -46 22 -42H-12Q-18 -46 -16 -56Z"${fs(el)}/>`;
    s += `<rect x="18" y="-48" width="9" height="17" rx="3"${fs(el, 2.4)}/><rect x="-8" y="-48" width="9" height="17" rx="3"${fs(el, 2.4)}/>`;
    // שמיכה אדומה
    s += `<path d="M-2 -75Q10 -78 21 -73L22 -52Q10 -48 -3 -52Z"${fs('#c8332e', 2.6)}/>` + line('M-3 -55Q10 -51 22 -55', 2, GOLD) + `<circle cx="10" cy="-64" r="3.4"${fs(GOLD, 1.8)}/>`;
    // ראש, אוזן, חדק וחט
    s += rod('M-27 -58Q-38 -58 -40 -68Q-41 -75 -35 -77', 5, el);
    s += `<circle cx="-20" cy="-62" r="12"${fs(el)}/>`;
    s += `<path d="M-15 -72Q-2 -74 -3 -60Q-4 -48 -14 -51Q-12 -60 -15 -72Z"${fs('#b4c0dc', 2.6)}/>` + `<path d="M-11 -68Q-6 -66 -7 -58" stroke="${C('#e8a4b8')}" stroke-width="2" fill="none" opacity=".8"/>`;
    s += rod('M-24 -54Q-30 -50 -35 -53', 2.4, '#fffaf0');
    s += `<circle cx="-23" cy="-64" r="1.9" fill="${O}"/><circle cx="-22.4" cy="-64.6" r=".6" fill="#fff"/>`;
    s += shine('M-26 -70Q-23 -73 -19 -73', 1.8) + shine('M-8 -70Q-2 -74 4 -74', 2);
    return s;
  },

  h_harriet() {
    let s = shadow(24, 5);
    // כוכב הצפון ו"הדלי הגדול" שמצביע עליו
    const sx = 4, sy = -106;
    s += `<g class="dc-pulse">${halo(sx, sy, N ? 40 : 30, '#fff1a0', N ? 1 : .7)}</g>`;
    s += `<path d="${starPath(sx, sy, 12, .45)}" fill="${N ? '#fff6c0' : C('#ffe680')}"${sk(2.6)}/><path d="${starPath(sx, sy + 1, 5.5, .45)}" fill="#fff" opacity=".6"/>`;
    s += twinkle(star4(-22, -98, 3.6, '#fff6c8') + star4(-24, -86, 3.2, '#fff6c8') + star4(-36, -84, 3, '#fff6c8') + star4(-34, -96, 3.2, '#fff6c8'));
    // עמוד עם זרוע
    s += `<rect x="-14" y="-80" width="8" height="80" rx="2"${fs('#8a5a2e', 2.6)}/>` + line('M-10 -72V-8', 1.3, '#5e3a1e', ' opacity=".55"');
    s += rod('M-10 -74H16', 3, '#8a5a2e') + rod('M-10 -62L1 -74', 2.2, '#8a5a2e');
    s += line('M15 -74V-67', 1.8);
    // הפנס
    if (N) s += `<g class="dc-pulse">${halo(15, -48, 36, LIT)}</g>`;
    s += `<path d="M10 -68A5 5 0 0 1 20 -68" fill="none"${sk(2)}/>`;
    s += `<path d="M7 -59L10 -66H20L23 -59Z"${fs('#4a4f7a', 2.4)}/>`;
    s += `<rect x="8" y="-59" width="14" height="18" rx="2" fill="${N ? LIT : C('#fff3b0')}"${sk(2.6)}/>`;
    s += `<g class="dc-flame"><path d="M15 -44Q11 -48 15 -55Q19 -48 15 -44Z" fill="#ff8a2a"/></g>`;
    s += line('M15 -59V-41M8 -50H22', 1.4, '#4a4f7a');
    s += `<rect x="6" y="-42" width="18" height="5" rx="2"${fs('#4a4f7a', 2.4)}/>`;
    if (!N) s += shine('M10.5 -56V-52', 1.6);
    s += `<path d="M-22 0Q-20 -6 -10 -6Q0 -6 2 0Z"${fs('#a9a4c4', 2.4)}/>` + tufts([[-20, 1], [6, 1]]);
    return s;
  },

  h_alexander() {
    let s = '';
    if (N) s += halo(0, -112, 64, '#ffa040');
    s += shadow(36, 6);
    s += `<path d="M-36 0Q-35 -8 -25 -9Q-12 -13 0 -10Q14 -13 26 -9Q36 -7 36 0Z"${fs('#a9a4c4', 2.6)}/>` + shine('M-28 -5Q-24 -8 -18 -8', 1.8);
    // קומה 1 – מרובעת
    s += `<path d="M-21 -7L-17 -58H17L21 -7Z"${fs('#f3e4c4')}/>` + shade('M7 -7V-58H17L21 -7Z', .1);
    s += `<path d="M-5 -7V-17A5 5 0 0 1 5 -17V-7Z"${fs('#a35a2c', 2.4)}/>`;
    const win = (x, y, w = 5, h = 8) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${N ? LIT : C('#5a4a7a')}"${sk(1.8)}/>`;
    s += win(-8, -38) + win(8, -38) + win(0, -52, 5, 7) + win(-9, -24, 4, 7) + win(9, -24, 4, 7);
    s += `<rect x="-21" y="-63" width="42" height="6" rx="2"${fs('#e0cc9c', 2.6)}/>`;
    // קומה 2 – מתומנת
    s += `<path d="M-13 -62L-11 -86H11L13 -62Z"${fs('#f8ecd0')}/>` + line('M-4 -63V-86M4 -63V-86', 1.2, '#d9c2a0') + shade('M4 -62V-86H11L13 -62Z', .1) + win(0, -80, 4, 9);
    s += `<rect x="-14" y="-91" width="28" height="5.5" rx="2"${fs('#e0cc9c', 2.4)}/>`;
    // קומה 3 – עגולה עם עמודים
    s += `<rect x="-8" y="-104" width="16" height="13"${fs('#f8ecd0', 2.6)}/>` + line('M-3 -103V-92M3 -103V-92', 1.6, '#c9b88f');
    s += `<rect x="-10" y="-108" width="20" height="5" rx="2"${fs('#e0cc9c', 2.4)}/>`;
    s += `<g class="dc-flame"><path d="M0 -107C-9 -108 -10 -116 -5 -122C-4 -118 -2 -118 -1 -120C-1 -126 3 -129 5 -131C5 -125 10 -120 9 -114C8 -110 5 -107 0 -107Z" fill="#ff5a2a"${sk(2.4)}/>`
      + `<path d="M0 -108.5C-5 -109 -5 -114 -2 -117C0 -114 3 -114 4 -112C4 -110 3 -108.5 0 -108.5Z" fill="#fff1a0"/></g>`;
    s += shine('M-15 -52L-17 -14', 2.2) + shine('M-9 -84L-10 -68', 1.8);
    return s;
  },

  h_tutankhamun() {
    let s = shadow(46, 6, -4);
    // פירמידה
    s += `<path d="M-48 -2L-14 -70L18 -2Q-15 2 -48 -2Z"${fs('#f5cf73')}/>` + shade('M-14 -70L18 -2Q2 0 -8 0Z', .13);
    s += line('M-40 -16H8M-33 -30H1M-26 -44H-6M-30 -16V-30M-14 -16V-30M-4 -16V-2M-22 -2V-16M-20 -30V-44M-10 -30V-44', 1.3, '#d0a040', ' opacity=".75"');
    s += `<path d="M-14 -70L-19 -60H-9Z"${fs(GOLD, 2.2)}/>`;
    s += shine('M-36 -14L-18 -52', 2.2);
    // מסכת הזהב על כן
    s += `<rect x="4" y="-12" width="34" height="12" rx="2"${fs('#e8dcc0', 2.6)}/>` + shade('M28 -12H38V0H28Z', .1);
    const NM = 'M6 -13Q4 -34 10 -44Q21 -58 32 -44Q38 -34 36 -13Z';
    const cp = clip('tm', NM);
    s += `<path d="${NM}"${fl(GOLD)}/><g clip-path="${cp}">` + line('M0 -48Q21 -64 42 -48M0 -41Q21 -57 42 -41M0 -34H42M0 -27H42M0 -20H42', 3.2, '#2a5ad0') + `</g><path d="${NM}" fill="none"${sk(3)}/>`;
    s += `<path d="M8 -15Q21 -9 34 -15L35 -12Q21 -5 7 -12Z"${fs('#ff5a4e', 2)}/>`;
    const gm = rg('tg', [[0, '#fff3b0'], [.55, '#ffd23f'], [1, '#e59a0c']], ' cx=".4" cy=".35" r=".75"');
    s += `<path d="M13 -45Q21 -49 29 -45Q30 -30 21 -23Q12 -30 13 -45Z" fill="${gm}"${sk(2.6)}/>`;
    s += `<rect x="18.5" y="-24" width="5" height="9" rx="1.5"${fs('#2a5ad0', 2)}/>` + line('M18.5 -20H23.5', 1, GOLD);
    s += line('M15 -38Q17 -40 19.5 -38M22.5 -38Q25 -40 27 -38', 1.8) + line('M15.5 -42Q17.5 -43.5 19.5 -42.5M22.5 -42.5Q24.5 -43.5 26.5 -42', 1.5);
    s += line('M19.5 -31Q21 -30 22.5 -31', 1.5, '#9a5a08') + `<circle cx="21" cy="-47" r="1.8"${fs('#ff5a4e', 1.2)}/>`;
    s += shine('M15 -44Q17 -46 19 -46.5', 1.6);
    s += twinkle(star4(40, -48, 4.5, '#fff6c8') + star4(2, -50, 3.5, '#fff'));
    return s;
  },

  h_shackleton() {
    let s = shadow(46, 6);
    // גוש קרח
    s += `<path d="M-42 -1L-44 -18L-33 -27L-6 -25L18 -29L42 -22L44 -1Q0 4 -42 -1Z"${fs('#dff4ff')}/>`;
    s += `<path d="M18 -29L42 -22L44 -1Q34 1 26 1L24 -20Z" fill="${C('#a8d8f0')}" opacity=".8"/>` + line('M-30 -14L-24 -8M-6 -18L-2 -10L4 -12M30 -14L34 -6', 1.4, '#7ab8dc');
    s += `<path d="M-44 -18L-33 -27L-6 -25L18 -29L42 -22Q30 -17 14 -21Q0 -17 -14 -20Q-30 -16 -44 -18Z"${fs('#fff', 2.4)}/>`;
    s += shine('M-38 -10L-36 -4', 2);
    // התורן, מפרש ודגל
    s += rod('M4 -34V-86', 2.6, '#7a4a26');
    s += `<path d="M6 -82L26 -42H6Z"${fs('#f0e0c0', 2.6)}/>` + `<rect x="10" y="-60" width="6" height="7"${fs('#d9c2a0', 1.4)}/>`;
    s += `<g class="dc-flag"><path d="M5 -86L20 -82L5 -77Z"${fs('#3d8bff', 2)}/></g>`;
    // הסירה
    s += `<path d="M-36 -40Q-26 -22 0 -21Q26 -22 36 -40Q0 -35 -36 -40Z"${fs('#b0743c')}/>`;
    s += line('M-31 -33Q0 -25 31 -33M-25 -27Q0 -22 25 -27', 1.4, '#7a4a26', ' opacity=".7"');
    s += `<path d="M-37 -42Q0 -36 37 -42L36 -38Q0 -32 -36 -38Z"${fs('#8a5a2e', 2.2)}/>`;
    s += shine('M-30 -37Q-18 -34 -8 -34', 1.6);
    // פינגווין קטן
    s += `<g transform="translate(-30 -22)"><path d="M-6 0Q-8 -10 -4 -16Q0 -19 4 -16Q8 -10 6 0Z"${fs('#2f2a48', 2.2)}/>`
      + `<path d="M-3.5 -1Q-5 -8 -2 -12H2Q5 -8 3.5 -1Z"${fl('#fff')}/><circle cx="-1.5" cy="-14" r="1" fill="#fff"/><circle cx="1.6" cy="-14" r="1" fill="#fff"/>`
      + `<path d="M-1.4 -12L0 -10L1.4 -12Z"${fs('#ff9f1a', 1)}/><path d="M-4 0H-1M1 0H4" fill="none"${sk(2)} stroke="${C('#ff9f1a')}"/></g>`;
    return s;
  },

  h_apollo() {
    let s = shadow(38, 6);
    // משטח שיגור
    s += `<path d="M-36 0L-32 -10H32L36 0Z"${fs('#9aa0b8')}/>` + `<rect x="-2" y="-9" width="16" height="6" rx="1.5"${fl('#4a4560')}/>` + shine('M-28 -7H-14', 1.8);
    // מגדל שירות
    let tw = 'M-28 -10V-104M-18 -10V-104';
    for (let y = -10; y > -100; y -= 12) tw += `M-28 ${y}L-18 ${y - 12}M-28 ${y - 12}H-18`;
    s += rod(tw, 1.8, '#ff5a4e');
    s += rod('M-18 -52H-4M-18 -82H0', 2.2, '#ff5a4e') + rod('M-23 -104V-112H-6', 2, '#ff5a4e');
    s += `<circle cx="-23" cy="-113" r="2.2" fill="${N ? '#ff5a4e' : C('#ff5a4e')}"${sk(1.4)}/>`;
    // הטיל
    s += `<path d="M-4 -22L-11 -11H-4ZM16 -22L23 -11H16Z"${fs('#4a4560', 2.4)}/>`;
    s += `<path d="M-1 -12L-3 -7H15L13 -12Z"${fs('#5a5470', 2.2)}/>`;
    s += `<rect x="-4" y="-50" width="20" height="38"${fs('#fff')}/>` + `<path d="M-4 -24H6V-14H-4ZM6 -50H16V-40H6Z"${fl('#2b2840')}/>` + `<rect x="-4" y="-50" width="20" height="38" fill="none"${sk(2.6)}/>`;
    s += `<rect x="-3" y="-78" width="18" height="28"${fs('#fff', 2.6)}/>` + `<rect x="-3" y="-56" width="18" height="4"${fl('#2b2840')}/>`;
    s += `<path d="M-3 -78L0 -84V-96H12V-84L15 -78Z"${fs('#fff', 2.6)}/>` + `<rect x="0" y="-92" width="12" height="3"${fl('#2b2840')}/>`;
    s += `<path d="M0 -96L6 -109L12 -96Z"${fs('#c9cde0', 2.4)}/>`;
    s += rod('M6 -109V-120', 1.8, '#ff9f1a') + rod('M3 -113H9', 1.4, '#ff9f1a');
    s += shine('M0 -46V-28', 2) + shine('M1 -74V-60', 1.8);
    // אדים בבסיס
    s += `<g class="dc-puff"><path d="M-22 0Q-28 0 -27 -4Q-26 -8 -20 -7Q-18 -11 -13 -8Q-8 -8 -9 -3Q-9 0 -14 0Z"${fs('#fff', 2.2)}/>`
      + `<path d="M34 0Q40 0 39 -4Q38 -8 32 -7Q30 -11 25 -8Q20 -8 21 -3Q21 0 26 0Z"${fs('#fff', 2.2)}/></g>`;
    return s;
  },

  h_chocolate() {
    let s = shadow(42, 6, -2);
    // גזע וענפים
    s += rod('M-6 -50Q-20 -58 -28 -66M-4 -52Q8 -62 16 -70', 3.6, '#7a4a26');
    s += `<path d="M-13 0Q-8 -30 -12 -60H-2Q-2 -30 -2 0Z"${fs('#8a5a2e', 2.8)}/>` + line('M-8 -8Q-6 -30 -8 -52', 1.3, '#5e3a1e', ' opacity=".6"');
    // נוף העץ – עיגולים עם קו מתאר אחד
    const B = [[-26, -72, 15], [-8, -84, 18], [14, -76, 16], [-14, -66, 12], [4, -66, 12], [26, -66, 10], [-36, -62, 9]];
    s += B.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"${fs('#3f9a48', 5.4)}/>`).join('') + B.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"${fl('#3f9a48')}/>`).join('');
    s += `<circle cx="-10" cy="-88" r="11"${fl('#56b94e')}/><circle cx="12" cy="-80" r="9"${fl('#56b94e')}/><circle cx="-26" cy="-76" r="8"${fl('#56b94e')}/>`;
    s += shine('M-22 -92Q-14 -100 -4 -100', 2.4);
    // תרמילי קקאו על הגזע
    const pod = (x, y, a, c, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + line('M0 0V3', 1.6, '#5e3a1e')
      + `<path d="M0 2Q7 4 7 12Q6 21 0 23Q-6 21 -7 12Q-7 4 0 2Z"${fs(c, 2.4)}/>` + line('M-3 4Q-4 12 -2 21M3 4Q4 12 2 21', 1.2, '#000', ' opacity=".2"') + shine('M-4 8Q-4.5 12 -3.5 15', 1.4) + `</g>`;
    s += pod(-12, -46, 20, '#ff9f1a') + pod(-2, -34, -16, '#e0462a') + pod(-13, -24, 14, '#ffd23f', .85) + pod(8, -60, -10, '#c8332e', .8);
    // כוס שוקו
    s += `<path d="M19 -24L21 -3Q27 1 33 -3L35 -24Z"${fs('#c4622a')}/>` + line('M20 -16Q27 -13 34 -16', 2, '#ffd23f') + line('M23 -11l2 2l2 -2l2 2l2 -2', 1.2, '#ffd23f');
    s += `<ellipse cx="27" cy="-24" rx="8" ry="2.8"${fs('#7a3e1e', 2.4)}/><path d="M22 -24.5Q27 -27 32 -24.5" stroke="${C('#d8a878')}" stroke-width="1.6" fill="none"/>`;
    s += `<g class="dc-steam">` + line('M24 -30q-2 -3 0 -6t0 -6', 1.8, '#ffffff', ' opacity=".8"') + line('M30 -31q-2 -3 0 -6t0 -6', 1.8, '#ffffff', ' opacity=".8"') + `</g>`;
    return s;
  },

  h_solar() {
    let s = shadow(30, 6);
    s += `<path d="M-24 -8V-2Q0 6 24 -2V-8Z"${fs('#8a4a22')}/><ellipse cx="0" cy="-8" rx="24" ry="6"${fs('#b0743c')}/>` + shine('M-17 -10Q-8 -13 0 -13', 1.8);
    s += `<rect x="-3" y="-56" width="6" height="48"${fs('#c98a4a', 2.4)}/>` + `<rect x="-6" y="-30" width="12" height="5" rx="2"${fs(GOLD2, 2)}/>`;
    const cx = 0, cy = -64;
    const pl = (a, rx, ry, r, c, ex = '') => { const t = a * Math.PI / 180, x = n1(cx + rx * Math.cos(t)), y = n1(cy + ry * Math.sin(t)); return `<circle cx="${x}" cy="${y}" r="${r}"${fs(c, 2.2)}/>` + ex.replace(/X/g, x).replace(/Y/g, y); };
    const ring = (rx, ry, sw) => `M${cx - rx} ${cy}A${rx} ${ry} 0 0 ${sw} ${cx + rx} ${cy}`;
    let back = rod(ring(28, 8, 1) + ring(44, 13, 1), 1.8, GOLD);
    back += pl(-50, 28, 8, 3, '#b9b0c8') + pl(-25, 44, 13, 6, '#f0c878', '');
    let front = rod(`M${cx + 28} ${cy}A28 8 0 0 1 ${cx - 28} ${cy}M${cx + 44} ${cy}A44 13 0 0 1 ${cx - 44} ${cy}`, 1.8, GOLD);
    front += pl(140, 28, 8, 5.5, '#3d8bff') + `<path d="M${n1(cx + 28 * Math.cos(140 * Math.PI / 180) - 3)} ${n1(cy + 8 * Math.sin(140 * Math.PI / 180) - 1)}q2 -3 4 -1q1 3 -2 3Z"${fl('#4cbf4a')}/>`;
    front += pl(110, 44, 13, 4, '#ff6a3a');
    // טבעת שבתאי
    const st = -25 * Math.PI / 180, sx = n1(cx + 44 * Math.cos(st)), sy = n1(cy + 13 * Math.sin(st));
    back += `<ellipse cx="${sx}" cy="${sy}" rx="10" ry="2.6" transform="rotate(-18 ${sx} ${sy})" fill="none"${sk(4.4)}/><ellipse cx="${sx}" cy="${sy}" rx="10" ry="2.6" transform="rotate(-18 ${sx} ${sy})" fill="none" stroke="${C('#e0b060')}" stroke-width="1.8"/>`;
    s += `<g transform="rotate(-8 ${cx} ${cy})">${back}</g>`;
    s += `<g class="dc-pulse">${halo(cx, cy, N ? 40 : 30, '#ffd23f', N ? 1 : .6)}</g>`;
    const sg = rg('sun', [[0, '#fffbe0'], [.5, '#ffd23f'], [1, '#ff9f1a']], ' cx=".4" cy=".38" r=".7"', Cs);
    s += `<circle cx="${cx}" cy="${cy}" r="12" fill="${N ? '#ffe680' : sg}"${sk(2.8)}/>` + shine(`M${cx - 7} ${cy - 3}Q${cx - 6} ${cy - 8} ${cx - 2} ${cy - 9}`, 1.8);
    s += `<g transform="rotate(-8 ${cx} ${cy})">${front}</g>`;
    s += twinkle(star4(-40, -84, 4, '#fff6c8') + star4(42, -40, 3.5, '#fff6c8'));
    return s;
  },

  h_magic() {
    let s = shadow(24, 5);
    s += halo(0, -66, N ? 48 : 36, '#d8b0ff', N ? 1 : .6);
    // כן
    s += `<path d="M-20 0L-16 -8H16L20 0Z"${fs('#7a6ab8', 2.6)}/>`;
    s += `<path d="M-9 -8L-7 -36H7L9 -8Z"${fs('#b0a4e0', 2.6)}/>` + line('M-3 -34V-10M3 -34V-10', 1.2, '#8a7ac0') + `<rect x="-16" y="-42" width="32" height="6" rx="2.5"${fs('#9a8ad0', 2.6)}/>`;
    s += `<path d="M-12 -42L-24 -60H24L12 -42Z" fill="#f0e0ff" opacity="${N ? .3 : .45}"/>`;
    // הספר המרחף
    let bk = `<path d="M0 -58Q-17 -63 -35 -58L-33 -78Q-17 -82 0 -77Q17 -82 33 -78L35 -58Q17 -63 0 -58Z"${fs('#7a4ae0', 2.8)}/>`;
    bk += `<path d="M0 -60Q-15 -66 -31 -62L-30 -79Q-15 -83 0 -77Z"${fs('#fff6e0', 2.4)}/><path d="M0 -60Q15 -66 31 -62L30 -79Q15 -83 0 -77Z"${fs('#fdf0d0', 2.4)}/>`;
    bk += line('M-26 -73Q-16 -76 -6 -73M-26 -68Q-16 -71 -6 -68M6 -73Q16 -76 26 -73M6 -68Q16 -71 26 -68', 1.4, '#b8a0d8');
    bk += shine('M-26 -77Q-16 -80 -8 -78', 1.6);
    s += `<g class="dc-float">${bk}</g>`;
    // אותיות מנצנצות
    const lt = (x, y, ch, sz) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial, 'Noto Sans Hebrew', sans-serif" font-weight="900" font-size="${sz}" fill="${N ? '#ffe680' : C('#ffd23f')}" stroke-width="3" paint-order="stroke">${ch}</text>`;
    s += `<g class="dc-rise">${lt(-15, -86, 'א', 15)}${lt(2, -96, 'ב', 14)}${lt(18, -86, 'ג', 13)}</g>`;
    s += twinkle(star4(-30, -94, 4.5, '#fff') + star4(28, -100, 4, '#fff6c8') + star4(34, -70, 3.5, '#fff') + star4(-36, -66, 3, '#fff6c8'));
    return s;
  },

  h_ocean() {
    let s = shadow(46, 6);
    s += `<path d="M-46 0Q-40 -10 -20 -10Q0 -14 20 -10Q40 -10 46 0Q0 4 -46 0Z"${fs('#f0d49a', 2.6)}/>` + line('M-30 -4h3M-8 -6h3M14 -3h3M30 -5h3', 1.6, '#c9a860');
    // אלמוג קטן משמאל
    s += rod('M-40 -6V-20M-40 -12L-46 -20M-40 -14L-34 -24', 3.4, '#ff9f4a');
    // מעמד
    s += `<rect x="-24" y="-15" width="8" height="8" rx="1.5"${fs('#6a6fa0', 2.2)}/><rect x="6" y="-15" width="8" height="8" rx="1.5"${fs('#6a6fa0', 2.2)}/>`;
    // הצוללת (פונה שמאלה)
    s += rod('M-5 -55V-64H-11', 2.4, '#6a6fa0');
    s += `<path d="M24 -36L32 -44L34 -34Z"${fs('#ff9f1a', 2.4)}/><path d="M24 -18L32 -10L34 -20Z"${fs('#ff9f1a', 2.4)}/>`;
    s += `<path d="M33 -27L37 -36Q40 -36 39 -33L36 -27L39 -21Q40 -18 37 -18Z"${fs('#9aa0b8', 2.2)}/>`;
    s += `<path d="M-15 -42V-53Q-15 -56 -12 -56H1Q4 -56 4 -53V-42Z"${fs('#ffc928', 2.6)}/>`;
    s += `<path d="M-38 -27Q-38 -42 -18 -42H12Q28 -42 33 -27Q28 -12 12 -12H-18Q-38 -12 -38 -27Z"${fs('#ffd84a')}/>`;
    s += shade('M-36 -21Q-30 -12 -18 -12H12Q28 -12 32 -23Q20 -17 -2 -17Q-24 -17 -36 -21Z', .1) + line('M-30 -24V-31M20 -24V-31', 1.4, '#e59a0c');
    for (const x of [-21, -6, 9]) s += `<circle cx="${x}" cy="-28" r="5.2"${fs('#9aa0b8', 2.4)}/><circle cx="${x}" cy="-28" r="3.2" fill="${N ? LIT : C('#8fe3ff')}"/>` + (N ? '' : `<path d="M${x - 1.8} -29.5q.8 -1.4 2.2 -1.6" stroke="#fff" stroke-width="1.2" fill="none"/>`);
    s += shine('M-32 -32Q-28 -38 -18 -39', 2.4);
    // אלמוג גדול מימין
    s += rod('M46 -4V-20Q46 -26 52 -30M46 -16Q40 -22 40 -30M52 -30V-38M46 -10Q54 -12 56 -18', 4, '#ff6a8a');
    s += `<circle cx="40" cy="-31" r="2.6"${fs('#ff9ab4', 1.6)}/><circle cx="52" cy="-39" r="2.6"${fs('#ff9ab4', 1.6)}/><circle cx="56" cy="-19" r="2.4"${fs('#ff9ab4', 1.6)}/>`;
    s += `<g class="dc-bubble"><circle cx="-11" cy="-70" r="2.4" fill="none" stroke="${C('#8fe3ff')}" stroke-width="1.4"/><circle cx="-14" cy="-78" r="1.8" fill="none" stroke="${C('#8fe3ff')}" stroke-width="1.2"/><circle cx="50" cy="-47" r="2" fill="none" stroke="${C('#8fe3ff')}" stroke-width="1.2"/></g>`;
    return s;
  },

  h_lab() {
    let s = shadow(44, 6);
    // שולחן
    s += rod('M-32 -34V-1M32 -34V-1M-32 -14H32', 3.4, '#8a5a2e');
    s += `<rect x="-42" y="-40" width="84" height="8" rx="3"${fs('#c98a4a', 2.8)}/>` + shine('M-36 -37.5H-16', 1.8);
    // הר געש
    s += `<path d="M-38 -40L-25 -62H-15L-2 -40Z"${fs('#a35a2c', 2.8)}/>` + line('M-29 -50l3 2M-14 -48l-3 3', 1.4, '#6a3a1a');
    s += `<path d="M-23 -61Q-25 -56 -26 -51Q-28 -47 -30 -51Q-30 -57 -27 -63Q-30 -71 -20 -72Q-10 -71 -13 -63Q-9 -58 -9 -53Q-10 -49 -12 -52Q-13 -57 -17 -61Z"${fs('#ff5a3a', 2.4)}/>`;
    s += `<path d="M-24 -66Q-23 -70 -19 -70Q-16 -69 -17 -66Q-20 -64 -24 -66Z"${fl('#ffb03a')}/><circle cx="-21" cy="-68" r="1.3" fill="#fff" opacity=".7"/>`;
    // מבחנות
    s += `<rect x="-5" y="-58" width="5" height="17" rx="2.5"${fs('#e6f6ff', 2.2)}/><rect x="-5" y="-50" width="5" height="9" rx="2.5"${fl('#5fa8ff')}/>`;
    s += `<rect x="3" y="-56" width="5" height="15" rx="2.5"${fs('#e6f6ff', 2.2)}/><rect x="3" y="-49" width="5" height="8" rx="2.5"${fl('#ff8ab8')}/>`;
    s += `<rect x="-8" y="-48" width="19" height="4" rx="1.5"${fs('#6a6fa0', 2)}/>`;
    // ארלנמאייר מבעבע
    if (N) s += halo(24, -50, 26, '#7aff9a', .7);
    s += `<path d="M20 -66V-58L13 -44Q11 -40 15 -40H33Q37 -40 35 -44L28 -58V-66Z"${fs('#e6f6ff')}/>`;
    s += `<path d="M15.5 -49H32.5L35 -44Q37 -40 33 -40H15Q11 -40 13 -44Z"${fl('#4cdf6a')}/>`;
    s += `<path d="M20 -66V-58L13 -44Q11 -40 15 -40H33Q37 -40 35 -44L28 -58V-66Z" fill="none"${sk(2.8)}/><rect x="18" y="-69" width="12" height="4" rx="1.5"${fs('#e6f6ff', 2.2)}/>`;
    s += shine('M22 -63V-58L17 -48', 1.6);
    s += `<g class="dc-bubble"><circle cx="24" cy="-74" r="2.6"${fs('#7aef8a', 1.4)}/><circle cx="20" cy="-80" r="2"${fs('#7aef8a', 1.2)}/><circle cx="27" cy="-84" r="1.6"${fs('#7aef8a', 1.2)}/></g>`;
    return s;
  },

  h_geography() {
    let s = shadow(28, 6);
    s += `<path d="M-20 0Q-20 -9 0 -9Q20 -9 20 0Q0 4 -20 0Z"${fs('#8a4a22', 2.6)}/>` + shine('M-13 -4Q-8 -7 -2 -7', 1.6);
    s += `<path d="M-4 -8L-3 -24H3L4 -8Z"${fs('#b0743c', 2.4)}/>`;
    const cy = -60, R = 30;
    s += `<g transform="rotate(-20 0 ${cy})">`;
    s += rod(`M0 ${cy + R + 5}A${R + 5} ${R + 5} 0 0 1 0 ${cy - R - 5}`, 3, GOLD);
    const gc = clip('gg', `M${-R} ${cy}A${R} ${R} 0 1 1 ${R} ${cy}A${R} ${R} 0 1 1 ${-R} ${cy}Z`);
    const land = dx => [
      `M${-24 + dx} ${cy - 22}q8 -6 16 -2q4 6 -2 10q-2 8 4 12q-4 8 -10 4q-6 -6 -10 -12q-4 -6 2 -12Z`,
      `M${-6 + dx} ${cy + 6}q8 -2 10 6q2 10 -4 16q-6 -2 -6 -10q-4 -6 0 -12Z`,
      `M${14 + dx} ${cy - 20}q12 -4 22 2q6 6 0 10q-6 2 -8 8q-4 -4 -8 -2q-8 -4 -6 -18Z`,
      `M${22 + dx} ${cy + 4}q6 -4 10 2q2 10 -4 18q-6 -6 -6 -20Z`,
      `M${44 + dx} ${cy + 12}q8 -2 10 4q-4 4 -10 2Z`,
    ].map(d => `<path d="${d}"${fl('#4cbf4a')}/>`).join('');
    s += `<circle cx="0" cy="${cy}" r="${R}" fill="${lg('go', [[0, '#7fd8ff'], [1, '#2a7ad8']], ' x1="0" y1="0" x2=".6" y2="1"')}"/>`;
    s += `<g clip-path="${gc}"><g class="dc-globe">${land(-120)}${land(0)}</g>`
      + `<path d="M${-R} ${cy - 25}H${R}V${cy - R - 2}H${-R}Z"${fl('#fff')}/><path d="M${-R} ${cy + 26}H${R}V${cy + R + 2}H${-R}Z"${fl('#fff')}/>`
      + `<ellipse cx="0" cy="${cy}" rx="${R}" ry="9" fill="none" stroke="#fff" stroke-width="1.2" opacity=".45"/><ellipse cx="0" cy="${cy}" rx="13" ry="${R}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".45"/>`
      + `<path d="M${-R - 2} ${cy - R - 2}H${R + 2}V${cy + R + 2}H${-R - 2}ZM-36 ${cy - 6}A${R} ${R} 0 1 1 24 ${cy - 6}A${R} ${R} 0 1 1 -36 ${cy - 6}Z" fill="#000" fill-rule="evenodd" opacity=".12"/></g>`;
    s += `<circle cx="0" cy="${cy}" r="${R}" fill="none"${sk(3)}/>`;
    s += shine(`M-20 ${cy - 14}Q-14 ${cy - 24} -2 ${cy - 26}`, 2.6);
    s += `<circle cx="0" cy="${cy - R - 5}" r="3"${fs(GOLD, 2)}/><circle cx="0" cy="${cy + R + 5}" r="3"${fs(GOLD, 2)}/>`;
    s += `</g>`;
    return s;
  },
};

/* תיבת התוחם המשוערת לכל קישוט: [שמאל, ימין, עליון] (תחתית ≈ 7) – לאייקון ולאזור הלחיצה */
export const DECO_BOX = {
  flowerbed: [-40, 40, -48], sunflower: [-27, 27, -98], palm: [-28, 50, -86], bench: [-42, 42, -50], lamp: [-18, 18, -114],
  mailbox: [-22, 35, -70], flag: [-20, 44, -113], tent: [-60, 58, -72], campfire: [-32, 32, -67], swing: [-50, 50, -84],
  slide: [-48, 55, -94], trampoline: [-46, 46, -58], pond: [-52, 52, -57], chest: [-34, 32, -59], icecream: [-42, 42, -110],
  windmill: [-40, 40, -112], balloon: [-34, 34, -120], goldstatue: [-36, 36, -93], crystaltree: [-40, 40, -110],
  rainbow: [-64, 65, -72], starlantern: [-26, 43, -98],
  h_genghis: [-56, 52, -122], h_archimedes: [-51, 56, -78], h_marco: [-50, 46, -81], h_leonardo: [-54, 54, -92], h_magellan: [-50, 40, -100],
  h_hannibal: [-42, 40, -80], h_harriet: [-41, 26, -120], h_alexander: [-38, 38, -133], h_tutankhamun: [-52, 46, -72], h_shackleton: [-48, 48, -88],
  h_apollo: [-40, 41, -122], h_chocolate: [-47, 42, -104], h_solar: [-47, 52, -90], h_magic: [-41, 39, -111], h_ocean: [-48, 60, -82],
  h_lab: [-46, 46, -88], h_geography: [-42, 40, -100],
};

function draw(id, o) {
  N = !!o.night;
  U = 'dc' + Math.random().toString(36).slice(2, 8);
  DEFS = [];
  const art = D[id]();
  const defs = DEFS.length ? `<defs>${DEFS.map(d => d[1]).join('')}</defs>` : '';
  DEFS = [];
  const out = defs + `<g${WRAP}>${art}</g>`;
  N = false;
  return out;
}

/** קישוט אחד על האי. (x, y) = נקודת המגע בקרקע. o.night – לילה; o.scale – הגדלה (ברירת מחדל 1) */
export function decoSVG(id, x, y, o = {}) {
  if (!D[id]) return '';
  const sc = o.scale && o.scale !== 1 ? ` scale(${n1(o.scale * 100) / 100})` : '';
  return `<g class="dc dci-${id}${o.night ? ' dc-night' : ''}" transform="translate(${n1(x)} ${n1(y)})${sc}">${draw(id, o)}</g>`;
}

/** קישוט בודד כ־SVG עצמאי (לחנות / ללוח) */
export function decoIcon(id, o = {}) {
  if (!D[id]) return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>';
  const [l, r, t] = DECO_BOX[id], b = 7;
  const S = n1(Math.max(r - l, b - t) + 8), cx = (l + r) / 2, cy = (t + b) / 2;
  return `<svg viewBox="${n1(cx - S / 2)} ${n1(cy - S / 2)} ${S} ${S}" class="dc dc-icon dci-${id}${o.night ? ' dc-night' : ''}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${draw(id, o)}</svg>`;
}
