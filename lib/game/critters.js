/* יְצוּרֵי דְּיוֹ – יצורים שנולדו מהדיו של אותיות, מספרים, מילים באנגלית וידע, וברחו מהמוחק.
   הכל מצויר בקוד (SVG) בסגנון של icons.js: קו מתאר כהה ועבה, צבעים רוויים והבהקה לבנה.
   האנימציות (קפיצה, מצמוץ, רעד, התנפלות, נדנוד ביצה) נמצאות ב־app/critters.css לפי מחלקות על ה־svg. */

const O = '#2b1838';

export const ELEMENTS = {
  read: { name: 'אוֹתִיּוֹת', color: '#a06bff', dark: '#6b3fd0', light: '#dccbff', glyph: 'א' },
  num: { name: 'מִסְפָּרִים', color: '#ff8a3d', dark: '#d2561a', light: '#ffd6b3', glyph: '7' },
  en: { name: 'אַנְגְּלִית', color: '#4a9bff', dark: '#2463c9', light: '#c4e0ff', glyph: 'A' },
  know: { name: 'יֶדַע', color: '#3fcf6a', dark: '#1e9447', light: '#c2f5d0', glyph: '★' },
};

export const SPECIES = [
  { id: 'dyoni', el: 'read', name: 'דְּיוֹנִי', desc: 'טִפַּת דְּיוֹ קְטַנָּה שֶׁאוֹהֶבֶת לְצַיֵּר אוֹתִיּוֹת.', rarity: 1 },
  { id: 'zachloti', el: 'read', name: 'זַחְלוֹתִי', desc: 'זַחַל שֶׁגָּדֵל מִכָּל סִפּוּר שֶׁקּוֹרְאִים לוֹ.', rarity: 2 },
  { id: 'shinila', el: 'read', name: 'שִׁינִילָה', desc: 'יֵשׁ לָהּ שָׁלוֹשׁ זְרוֹעוֹת כְּמוֹ הָאוֹת שִׁין, וְהִיא אוֹהֶבֶת לָשִׁיר.', rarity: 3 },
  { id: 'kubiyon', el: 'num', name: 'קֻבִּיּוֹן', desc: 'קֻבִּיָּה שׁוֹבָבָה שֶׁאוֹהֶבֶת לְהִתְגַּלְגֵּל וְלִסְפֹּר נְקֻדּוֹת.', rarity: 1 },
  { id: 'cheshboni', el: 'num', name: 'חֶשְׁבּוֹנִי', desc: 'הוּא סוֹפֵר אֶת הַחֲרוּזִים שֶׁלּוֹ שׁוּב וָשׁוּב.', rarity: 2 },
  { id: 'shnaynay', el: 'num', name: 'שְׁנַיְנַי', desc: 'בַּרְבּוּר בְּצוּרַת הַמִּסְפָּר שְׁתַּיִם, שֶׁאוֹהֵב לִשְׂחוֹת.', rarity: 3 },
  { id: 'bualo', el: 'en', name: 'בּוּעָלוֹ', desc: 'בּוּעַת דִּבּוּר שֶׁאוֹמֶרֶת הֶלוֹ לְכָל מִי שֶׁהִיא פּוֹגֶשֶׁת.', rarity: 1 },
  { id: 'eyipi', el: 'en', name: 'אֵייפִּי', desc: 'יְצוּר בְּצוּרַת הָאוֹת A, שֶׁתָּמִיד רוֹצֶה לִהְיוֹת רִאשׁוֹן.', rarity: 2 },
  { id: 'bipar', el: 'en', name: 'בִּיפַּר', desc: 'פַּרְפַּר שֶׁהַכְּנָפַיִם שֶׁלּוֹ בְּצוּרַת B, וְהוּא עָף מִמִּלָּה לְמִלָּה.', rarity: 3 },
  { id: 'baluti', el: 'know', name: 'בַּלּוּטִי', desc: 'בַּלּוּט סַקְרָן שֶׁגָּדֵל מִכָּל שְׁאֵלָה.', rarity: 1 },
  { id: 'kochavon', el: 'know', name: 'כּוֹכָבוֹן', desc: 'כּוֹכָב קָטָן שֶׁיּוֹדֵעַ אֶת הַשֵּׁמוֹת שֶׁל כָּל הַכּוֹכָבִים.', rarity: 2 },
  { id: 'mazalon', el: 'know', name: 'מַזָּלוֹן', desc: 'כּוֹכַב לֶכֶת קָטָן עִם טַבַּעַת, שֶׁאוֹהֵב לְטַיֵּל בֵּין הַיְּרֵחִים.', rarity: 3 },
];

export const speciesOf = id => SPECIES.find(s => s.id === id) || null;
export const stageOf = lv => lv >= 8 ? 3 : lv >= 4 ? 2 : 1;

/* ---------------- עזרים ---------------- */
const f1 = n => Math.round(n * 10) / 10;
const uid = () => Math.random().toString(36).slice(2, 8);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const star4 = (x, y, r, fill = '#fff6c8', cls = '', delay = 0) =>
  `<path${cls ? ` class="${cls}" style="animation-delay:${delay}s"` : ''} d="M${f1(x)} ${f1(y - r)}Q${f1(x + r * .18)} ${f1(y - r * .18)} ${f1(x + r)} ${f1(y)}Q${f1(x + r * .18)} ${f1(y + r * .18)} ${f1(x)} ${f1(y + r)}Q${f1(x - r * .18)} ${f1(y + r * .18)} ${f1(x - r)} ${f1(y)}Q${f1(x - r * .18)} ${f1(y - r * .18)} ${f1(x)} ${f1(y - r)}Z" fill="${fill}"/>`;
const starPath = (cx, cy, r, k = .5, rot = 0) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + rot + i * Math.PI / 5, rr = i % 2 ? r * k : r;
    d += (i ? 'L' : 'M') + f1(cx + rr * Math.cos(a)) + ' ' + f1(cy + rr * Math.sin(a));
  }
  return d + 'Z';
};
const MOODS = ['idle', 'happy', 'hurt', 'sleep', 'attack'];
const GOLD = ['#fff3b0', '#ffd23f', '#e09a12'];

/* אותיות מצוירות בקווים (לא תלויות בגופן). תיבה של כ־10×12 סביב 0,0 */
const GLYPH = {
  'א': 'M-4 -5.5L4 5.5M3.6 -5.5C4.6 -2.2 3.2 -.6 .9 -.4M-.9 .6C-3.4 .9 -4 3 -3.8 5.5',
  'ב': 'M-4.5 -5H2.4Q4 -5 4 -3.4V4.6M-5 4.8H5.4',
  'ג': 'M-2.6 -5H.4Q2 -5 2 -3.4V5.4M2 2Q-.6 2.6 -2.8 5.4',
  'ד': 'M-5 -4.8H5M2.6 -4.8V5.5',
  'ה': 'M-4.6 -4.8H3.2Q4.6 -4.8 4.6 -3.4V5.5M-3.2 -.6V5.5',
  'ש': 'M-5 -5V1.6Q-5 5.2 -1.6 5.2H1.6Q5 5.2 5 1.6V-5M0 -5V2.8',
  'A': 'M-5 5.5L0 -5.5L5 5.5M-3 1.6H3',
  'B': 'M-3.6 -5.5V5.5H1.4Q4.6 5.5 4.6 2.6Q4.6 0 1.4 0H-3.6M-3.6 -5.5H.8Q3.8 -5.5 3.8 -2.8Q3.8 0 .8 0',
  'C': 'M4.4 -3.6Q2.8 -5.6 .4 -5.6Q-4.8 -5.6 -4.8 0Q-4.8 5.6 .4 5.6Q2.8 5.6 4.4 3.6',
  '7': 'M-4.4 -5.2H4.6Q.4 0 -1 5.6',
  '2': 'M-4 -2.8Q-3.6 -5.6 0 -5.6Q4 -5.6 4 -2.6Q4 -.4 1 1.6L-4.4 5.4H4.6',
};
/** אות בקו: x,y מרכז, s קנה מידה, c צבע, w עובי, halo מתאר לבן/כהה מסביב */
const glyph = (ch, x, y, s, c, w = 2.4, halo = '') =>
  (halo ? `<path d="${GLYPH[ch]}" transform="translate(${f1(x)} ${f1(y)}) scale(${s})" fill="none" stroke="${halo}" stroke-width="${f1((w + 2.6) / s)}" stroke-linecap="round" stroke-linejoin="round"/>` : '')
  + `<path d="${GLYPH[ch]}" transform="translate(${f1(x)} ${f1(y)}) scale(${s})" fill="none" stroke="${c}" stroke-width="${f1(w / s)}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------------- פנים ---------------- */
function eyes(c, cx, cy, gap, r) {
  const { mood, W } = c, xs = [cx - gap, cx + gap], lw = f1(Math.max(W * .9, r * .5));
  const line = d => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (mood === 'happy') return xs.map(x => line(`M${f1(x - r)} ${f1(cy + r * .4)}Q${f1(x)} ${f1(cy - r * 1.3)} ${f1(x + r)} ${f1(cy + r * .4)}`)).join('');
  if (mood === 'sleep') return xs.map(x => line(`M${f1(x - r)} ${f1(cy)}Q${f1(x)} ${f1(cy + r * 1.1)} ${f1(x + r)} ${f1(cy)}`)).join('');
  if (mood === 'hurt') return line(`M${f1(xs[0] - r)} ${f1(cy - r * .85)}L${f1(xs[0] + r * .75)} ${f1(cy)}L${f1(xs[0] - r)} ${f1(cy + r * .85)}`)
    + line(`M${f1(xs[1] + r)} ${f1(cy - r * .85)}L${f1(xs[1] - r * .75)} ${f1(cy)}L${f1(xs[1] + r)} ${f1(cy + r * .85)}`);
  let s = `<g class="cr-eyes">` + xs.map(x => `<ellipse cx="${f1(x)}" cy="${f1(cy)}" rx="${f1(r * .86)}" ry="${f1(r)}" fill="${O}"/>`
    + `<circle cx="${f1(x + r * .3)}" cy="${f1(cy - r * .38)}" r="${f1(r * .38)}" fill="#fff"/><circle cx="${f1(x - r * .34)}" cy="${f1(cy + r * .44)}" r="${f1(r * .16)}" fill="#fff"/>`).join('') + '</g>';
  if (mood === 'attack') s += line(`M${f1(xs[0] - r * 1.1)} ${f1(cy - r * 1.75)}L${f1(xs[0] + r * .9)} ${f1(cy - r * 1.15)}`)
    + line(`M${f1(xs[1] + r * 1.1)} ${f1(cy - r * 1.75)}L${f1(xs[1] - r * .9)} ${f1(cy - r * 1.15)}`);
  return s;
}
function mouth(c, cx, cy, r) {
  const { mood, W } = c, lw = f1(Math.max(W * .85, r * .45));
  switch (mood) {
    case 'happy': return `<path d="M${f1(cx - r)} ${f1(cy - r * .2)}Q${f1(cx)} ${f1(cy - r * .4)} ${f1(cx + r)} ${f1(cy - r * .2)}Q${f1(cx + r * .7)} ${f1(cy + r * 1.4)} ${f1(cx)} ${f1(cy + r * 1.4)}Q${f1(cx - r * .7)} ${f1(cy + r * 1.4)} ${f1(cx - r)} ${f1(cy - r * .2)}Z" fill="#7a1f3d" stroke="${O}" stroke-width="${f1(lw * .8)}" stroke-linejoin="round"/>`
      + `<ellipse cx="${f1(cx)}" cy="${f1(cy + r * .95)}" rx="${f1(r * .48)}" ry="${f1(r * .3)}" fill="#ff7a9a"/>`;
    case 'hurt': return `<path d="M${f1(cx - r)} ${f1(cy + r * .5)}q${f1(r * .5)} ${f1(-r * .7)} ${f1(r)} 0t${f1(r)} 0" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'sleep': return `<ellipse cx="${f1(cx)}" cy="${f1(cy + r * .35)}" rx="${f1(r * .32)}" ry="${f1(r * .4)}" fill="#7a1f3d" stroke="${O}" stroke-width="${f1(lw * .6)}"/>`;
    case 'attack': return `<path d="M${f1(cx - r * .9)} ${f1(cy)}Q${f1(cx)} ${f1(cy - r * .3)} ${f1(cx + r * .9)} ${f1(cy)}Q${f1(cx + r * .75)} ${f1(cy + r * 1.25)} ${f1(cx)} ${f1(cy + r * 1.25)}Q${f1(cx - r * .75)} ${f1(cy + r * 1.25)} ${f1(cx - r * .9)} ${f1(cy)}Z" fill="#7a1f3d" stroke="${O}" stroke-width="${f1(lw * .8)}" stroke-linejoin="round"/>`
      + `<path d="M${f1(cx - r * .55)} ${f1(cy + r * .05)}L${f1(cx - r * .35)} ${f1(cy + r * .4)}L${f1(cx - r * .15)} ${f1(cy + r * .02)}M${f1(cx + r * .55)} ${f1(cy + r * .05)}L${f1(cx + r * .35)} ${f1(cy + r * .4)}L${f1(cx + r * .15)} ${f1(cy + r * .02)}" fill="#fff"/>`;
    default: return `<path d="M${f1(cx - r * .75)} ${f1(cy)}Q${f1(cx)} ${f1(cy + r * .9)} ${f1(cx + r * .75)} ${f1(cy)}" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linecap="round"/>`;
  }
}
/** פנים שלמות: עיניים, לחיים, פה. o.r גודל עין, o.gap חצי מרחק, o.my היסט הפה, o.noMouth */
function face(c, cx, cy, o = {}) {
  const r = (o.r || 5.5) * (c.stage === 1 ? 1.18 : c.stage === 2 ? 1.06 : 1), gap = o.gap || 11;
  const my = cy + (o.my || r * 1.55);
  let s = '';
  if (o.cheeks !== false) s += [-1, 1].map(d => `<ellipse cx="${f1(cx + d * (gap + r * .75))}" cy="${f1(cy + r * 1.25)}" rx="${f1(r * .78)}" ry="${f1(r * .46)}" fill="#ff6f9a" opacity=".55"/>`).join('');
  s += eyes(c, cx, cy, gap, r);
  if (!o.noMouth) s += mouth(c, cx, my, r * (o.mr || .95));
  return s;
}
/** "ז ז ז" של שינה – מעל הראש */
const zzz = (x, y) => `<g class="cr-zz">${[[0, 0, 6], [8, -9, 4.5]].map(([dx, dy, s]) => {
  const d = `M${f1(x + dx)} ${f1(y + dy)}h${s}l${-s} ${f1(s * 1.1)}h${s}`;
  return `<path d="${d}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#eae2ff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
}).join('')}</g>`;
const shine = (c, d, w = 1) => `<path d="${d}" stroke="#fff" stroke-width="${f1(c.W * w)}" stroke-linecap="round" fill="none" opacity=".75"/>`;
/** צינור עבה עם קו מתאר (לזרועות, צוואר, מוטות) */
const tube = (c, d, w, fill) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f1(w + c.W * 2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------------- 12 היצורים ----------------
   כל יצור מצויר בגודל מלא (שלב 3) על קרקע y≈108, ואז מוקטן לפי השלב סביב (60,108). */
const ART = {
  /* טיפת דיו עם קצה מסולסל; שלב 2: נוצת כתיבה ואות א' על הבטן; שלב 3: נוצת זהב וקסת דיו ביד */
  dyoni(c) {
    const { E, st, stage, B, g } = c;
    let s = '';
    if (stage >= 2) s += `<g transform="rotate(6 66 30)"><path d="M65 32C63 16 76 4 96 1C94 17 84 30 70 35Z" fill="${stage === 3 ? `url(#${g}g)` : '#fff'}" ${st(.85)}/>
      <path d="M68 32C75 22 83 12 92 5" fill="none" stroke="${stage === 3 ? '#c98a12' : '#c9b6ef'}" stroke-width="${f1(c.W * .6)}" stroke-linecap="round"/></g>`;
    s += `<ellipse cx="47" cy="104" rx="8.5" ry="5.5" fill="${E.dark}" ${st()}/><ellipse cx="73" cy="104" rx="8.5" ry="5.5" fill="${E.dark}" ${st()}/>`;
    s += `<ellipse cx="31" cy="84" rx="6" ry="8.5" transform="rotate(25 31 84)" fill="${E.color}" ${st()}/>`;
    if (stage < 3) s += `<ellipse cx="89" cy="84" rx="6" ry="8.5" transform="rotate(-25 89 84)" fill="${E.color}" ${st()}/>`;
    s += `<path d="M68 24C61 42 90 52 90 78A30 30 0 0 1 30 78C30 56 54 46 68 24Z" fill="${B}" ${st()}/>`;
    s += `<ellipse cx="60" cy="93" rx="17" ry="11" fill="${E.light}" opacity=".5"/>`;
    if (stage >= 2) s += glyph('א', 60, 93.5, .95, E.dark, 2.6);
    s += shine(c, 'M38 68Q39 59 46 52') + `<circle cx="63" cy="36" r="${f1(c.W * .55)}" fill="#fff" opacity=".7"/>`;
    s += face(c, 60, 72, { gap: 11, r: 5.5 });
    if (stage === 3) s += `<g transform="translate(90 88) rotate(-8)"><path d="M-8 -7h16v3c4 2 6 5 6 9 0 6-5 9-14 9s-14-3-14-9c0-4 2-7 6-9z" fill="#3b4fd0" ${st()}/>
      <rect x="-9" y="-10" width="18" height="5" rx="2" fill="#ffd23f" ${st(.8)}/><path d="M-9 4q4 3 8 0" stroke="#8fa2ff" stroke-width="${f1(c.W * .7)}" fill="none" stroke-linecap="round"/></g>
      <ellipse cx="80" cy="90" rx="6.5" ry="5" fill="${E.color}" ${st()}/>`;
    return s;
  },

  /* זחל שכל חוליה שלו היא אות; שלב 2: מחושים בצורת יו"ד; שלב 3: משקפי קריאה ואותיות זהב */
  zachloti(c) {
    const { E, st, stage, B, W } = c, n = stage + 1, letters = ['ב', 'ג', 'ד', 'ה'];
    const hx = f1(60 - (11 + 15 * (n - 1) - .8 * n) / 2), hy = 74;
    let s = '';
    for (let i = n; i >= 1; i--) {
      const x = hx + 18 + (i - 1) * 15, r = 15.5 - i * .8, y = 108 - r - 1 - (i % 2 ? 3 : 0);
      s += `<ellipse cx="${f1(x - 3)}" cy="${f1(y + r - 1)}" rx="4.5" ry="3.5" fill="${E.dark}" ${st(.8)}/><ellipse cx="${f1(x + 5)}" cy="${f1(y + r - 1)}" rx="4.5" ry="3.5" fill="${E.dark}" ${st(.8)}/>`;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${B}" ${st()}/>`;
      s += glyph(letters[i - 1], x, y + 1, r / 15, stage === 3 ? '#ffd23f' : E.light, 2.6, stage === 3 ? E.dark : '');
    }
    if (stage >= 2) [-1, 1].forEach(d => {
      const x0 = hx + d * 8, x1 = hx + d * 19;
      s += tube(c, `M${f1(x0)} ${hy - 17}C${f1(x0 + d * 1)} ${hy - 28} ${f1(x1 - d * 4)} ${hy - 33} ${f1(x1)} ${hy - 30}`, 3.2, E.color)
        + `<circle cx="${f1(x1)}" cy="${hy - 30}" r="4.6" fill="${stage === 3 ? '#ffd23f' : E.light}" ${st(.85)}/>`;
    });
    s += `<circle cx="${hx}" cy="${hy}" r="22" fill="${B}" ${st()}/>`;
    s += shine(c, `M${f1(hx - 15)} ${hy - 4}Q${f1(hx - 14)} ${hy - 13} ${f1(hx - 7)} ${hy - 17}`);
    s += face(c, hx, hy + 1, { gap: 8.5, r: 4.8 });
    if (stage === 3) s += [-1, 1].map(d => `<circle cx="${f1(hx + d * 8.5)}" cy="${hy + 1}" r="7.6" fill="#fff" fill-opacity=".22" stroke="${O}" stroke-width="${f1(W * .8)}"/>`).join('')
      + `<path d="M${f1(hx - 1.6)} ${hy}q1.6 -2 3.2 0" fill="none" stroke="${O}" stroke-width="${f1(W * .8)}" stroke-linecap="round"/>`;
    return s;
  },

  /* גוף עגול עם שלוש זרועות כמו ש'; שלב 2: הזרועות מתארכות ומופיעה נקודת השין; שלב 3: להבות זהב ותליון */
  shinila(c) {
    const { E, st, stage, B, W } = c, L = stage === 1 ? 10 : 20;
    let s = '';
    const tips = [[34, 62 - L * .85], [60, 56 - L], [86, 62 - L * .85]];
    s += tube(c, `M46 70Q38 ${f1(64 - L * .4)} ${tips[0][0]} ${f1(tips[0][1])}`, 9, E.color)
      + tube(c, `M60 64V${f1(tips[1][1])}`, 9, E.color)
      + tube(c, `M74 70Q82 ${f1(64 - L * .4)} ${tips[2][0]} ${f1(tips[2][1])}`, 9, E.color);
    s += tips.map(([x, y]) => stage === 3
      ? `<path d="M${x} ${f1(y - 12)}C${x + 5} ${f1(y - 5)} ${x + 8} ${f1(y)} ${x + 7} ${f1(y + 3)}A7 7 0 0 1 ${x - 7} ${f1(y + 3)}C${x - 8} ${f1(y)} ${x - 5} ${f1(y - 5)} ${x} ${f1(y - 12)}Z" fill="url(#${c.g}g)" ${st(.85)}/><ellipse cx="${x}" cy="${f1(y + 2)}" rx="2.6" ry="3.4" fill="#fff6c2"/>`
      : `<circle cx="${x}" cy="${f1(y)}" r="7" fill="${E.light}" ${st(.85)}/><circle cx="${x - 2}" cy="${f1(y - 2)}" r="1.8" fill="#fff"/>`).join('');
    if (stage >= 2) s += `<circle cx="${tips[2][0] + 9}" cy="${f1(tips[2][1] - 13)}" r="5" fill="${E.dark}" ${st(.85)}/>`;
    s += `<ellipse cx="46" cy="105" rx="8" ry="5" fill="${E.dark}" ${st()}/><ellipse cx="74" cy="105" rx="8" ry="5" fill="${E.dark}" ${st()}/>`;
    s += `<ellipse cx="60" cy="83" rx="30" ry="24" fill="${B}" ${st()}/>`;
    s += `<path d="M38 96Q60 108 82 96Q78 104 60 106Q42 104 38 96Z" fill="${E.light}" opacity=".45"/>`;
    s += shine(c, 'M37 76Q39 67 47 63');
    s += face(c, 60, 80, { gap: 12, r: 5.6 });
    if (stage === 3) s += `<path d="M42 92Q60 101 78 92" fill="none" stroke="#ffd23f" stroke-width="${f1(W * .8)}" stroke-linecap="round"/>`
      + `<circle cx="60" cy="99" r="6" fill="url(#${c.g}g)" ${st(.75)}/>` + glyph('ש', 60, 99.3, .42, '#b0700c', 1.5);
    return s;
  },

  /* קובייה עם נקודות; שלב 2: קרניים קטנות וזנב עם נקודה; שלב 3: גלימת גיבור ונקודות זהב */
  kubiyon(c) {
    const { E, st, stage, B, W, g } = c, pip = stage === 3 ? `url(#${g}g)` : '#fff';
    let s = '';
    if (stage === 3) s += `<path d="M34 56Q16 82 14 106Q60 112 106 104Q100 78 86 52Z" fill="#ff4d6d" ${st()}/><path d="M22 100Q30 84 34 70M98 98Q92 82 88 68" stroke="#d92f52" stroke-width="${f1(W * .8)}" fill="none" stroke-linecap="round"/>`;
    if (stage >= 2) s += tube(c, 'M84 92Q100 94 100 80', 4, E.dark) + `<circle cx="100" cy="77" r="5.4" fill="${E.light}" ${st(.85)}/><circle cx="100" cy="77" r="1.6" fill="${E.dark}"/>`;
    s += `<ellipse cx="40" cy="105" rx="8.5" ry="5" fill="${E.dark}" ${st()}/><ellipse cx="68" cy="105" rx="8.5" ry="5" fill="${E.dark}" ${st()}/>`;
    s += `<path d="M80 56L92 43Q94 41 94 44V88Q94 91 92 93L82 103Z" fill="${E.dark}" ${st()}/>`;
    s += `<path d="M30 52L42 40Q44 38 47 38H90Q94 38 92 41L80 52Z" fill="${E.light}" ${st()}/>`;
    s += `<rect x="25" y="51" width="57" height="54" rx="10" fill="${B}" ${st()}/>`;
    s += `<ellipse cx="61" cy="45" rx="5.5" ry="2.8" fill="${pip}" ${stage === 3 ? st(.5) : ''}/>`;
    s += [[87, 58], [87, 72], [87, 86]].map(([x, y]) => `<ellipse cx="0" cy="0" rx="2.6" ry="3.6" transform="translate(${x} ${y}) skewY(-45)" fill="${pip}" opacity="${stage === 3 ? 1 : .85}"/>`).join('');
    if (stage >= 2) s += [[43, 42, -1], [73, 42, 1]].map(([x, y, d]) => `<path d="M${x - 5} ${y + 2}Q${x + d * 2} ${y - 14} ${x + d * 6} ${y - 15}Q${x + d * 4} ${y - 6} ${x + 5} ${y + 2}Z" fill="#fff1d6" ${st(.85)}/>`).join('');
    s += shine(c, 'M31 70V60Q31 57 34 57');
    s += face(c, 53.5, 76, { gap: 11, r: 5.6 });
    s += `<ellipse cx="22" cy="82" rx="5.5" ry="7.5" transform="rotate(20 22 82)" fill="${E.color}" ${st()}/>`;
    return s;
  },

  /* ערימת חרוזים של חשבונייה על מוט; כל שלב מוסיף חרוז. שלב 2: אוזני־חרוזים על מוט רוחבי; שלב 3: כוכב זהב ופפיון */
  cheshboni(c) {
    const { E, st, stage, B, W, g } = c, nb = stage;
    const beads = [];
    let y = 106;
    for (let i = 0; i < nb; i++) { const ry = 10.5; beads.push({ cy: y - ry, rx: 23 - i * 1.2, ry, col: i % 2 ? `url(#${g}y)` : B }); y -= ry * 2 - 1.5; }
    const hy = y - 15, top = hy - 30;
    let s = tube(c, `M60 ${f1(top)}V104`, 5, '#a0683a');
    s += `<ellipse cx="47" cy="105" rx="7.5" ry="4.5" fill="${E.dark}" ${st()}/><ellipse cx="73" cy="105" rx="7.5" ry="4.5" fill="${E.dark}" ${st()}/>`;
    for (const b of beads) s += `<ellipse cx="60" cy="${f1(b.cy)}" rx="${f1(b.rx)}" ry="${b.ry}" fill="${b.col}" ${st()}/>`
      + `<path d="M${f1(60 - b.rx * .6)} ${f1(b.cy - b.ry * .45)}Q60 ${f1(b.cy - b.ry * .85)} ${f1(60 + b.rx * .2)} ${f1(b.cy - b.ry * .6)}" stroke="#fff" stroke-width="${f1(W * .7)}" fill="none" stroke-linecap="round" opacity=".7"/>`;
    if (stage >= 2) s += tube(c, `M27 ${f1(hy - 2)}H93`, 3.6, '#a0683a') + [29, 91].map(x => `<ellipse cx="${x}" cy="${f1(hy - 2)}" rx="6.2" ry="7.5" fill="url(#${g}y)" ${st(.85)}/>`).join('');
    s += `<ellipse cx="60" cy="${f1(hy)}" rx="26" ry="18" fill="${B}" ${st()}/>`;
    s += shine(c, `M40 ${f1(hy - 4)}Q42 ${f1(hy - 12)} 50 ${f1(hy - 14)}`);
    s += face(c, 60, hy - 1, { gap: 11, r: 5.4 });
    s += stage === 3 ? `<path d="${starPath(60, top - 2, 10, .5)}" fill="url(#${g}g)" ${st(.8)}/>` : `<circle cx="60" cy="${f1(top)}" r="5" fill="url(#${g}y)" ${st(.85)}/>`;
    if (stage === 3) s += `<path d="M60 ${f1(hy + 19)}L48 ${f1(hy + 13)}V${f1(hy + 25)}ZM60 ${f1(hy + 19)}L72 ${f1(hy + 13)}V${f1(hy + 25)}Z" fill="#ff4d6d" ${st(.8)}/><circle cx="60" cy="${f1(hy + 19)}" r="3.4" fill="#d92f52" ${st(.7)}/>`;
    return s;
  },

  /* ברבור בצורת 2: הצוואר הוא הקשת, הגוף הוא הבסיס; שלב 2: ציצית מסולסלת וכנף גדולה; שלב 3: כנף מוזהבת ופפיון */
  shnaynay(c) {
    const { E, st, stage, B, W, g } = c;
    let s = `<path d="M30 112q5 -3 10 0t10 0M74 112q5 -3 10 0t10 0" fill="none" stroke="#7fd0ff" stroke-width="${f1(W * .8)}" stroke-linecap="round" opacity=".9"/>`;
    s += tube(c, 'M70 86C88 72 92 54 82 42C74 32 58 30 48 38', 13, E.color);
    s += `<path d="M22 84C20 100 36 108 58 108C82 108 98 98 102 74C96 82 88 84 80 82C66 80 46 76 34 76C27 76 23 79 22 84Z" fill="${B}" ${st()}/>`;
    s += shine(c, 'M28 88Q30 82 36 81');
    const wing = stage === 1 ? 'M54 88C60 82 72 82 78 86C76 94 64 97 56 94Z'
      : 'M48 88C56 78 78 76 94 82C92 88 88 90 84 90C86 94 82 98 78 97C78 101 70 103 66 100C58 102 50 96 48 88Z';
    s += `<path d="${wing}" fill="${stage === 3 ? `url(#${g}g)` : E.light}" ${st(.9)}/>`;
    if (stage >= 2) s += `<path d="M42 24C38 12 50 6 56 12C52 10 46 14 50 20" fill="none" stroke="${O}" stroke-width="${f1(5 + W * 2)}" stroke-linecap="round"/><path d="M42 24C38 12 50 6 56 12C52 10 46 14 50 20" fill="none" stroke="${E.color}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<circle cx="44" cy="38" r="16.5" fill="${B}" ${st()}/>`;
    s += shine(c, 'M33 34Q34 28 39 25', .85);
    s += face(c, 44, 36, { gap: 7, r: 4.4, noMouth: true });
    const open = c.mood === 'happy' || c.mood === 'attack';
    s += open ? `<path d="M38 45Q44 42 50 45L44 49Z" fill="#ffc928" ${st(.7)}/><path d="M39.5 48.5Q44 54 48.5 48.5Z" fill="#ff9f1a" ${st(.7)}/>`
      : `<path d="M38 45Q44 42 50 45Q47 51 44 51Q41 51 38 45Z" fill="#ffc928" ${st(.7)}/>`;
    if (stage === 3) s += `<path d="M84 58L74 52L76 64ZM84 58L94 54L91 66Z" fill="#ff4d6d" ${st(.8)}/><circle cx="84" cy="58.5" r="3.4" fill="#d92f52" ${st(.7)}/>`;
    return s;
  },

  /* בועת דיבור מרחפת; שלב 2: אוזניים בצורת מירכאות; שלב 3: נזר של אותיות ABC */
  bualo(c) {
    const { E, st, stage, B, W } = c;
    let s = '';
    if (stage >= 2) s += [[39, 30, -1], [81, 30, 1]].map(([x, y, d]) =>
      `<path d="M${x} ${y - 2}a6.5 6.5 0 1 1 ${d * 0.1} 0Z" fill="${E.light}" ${st(.85)}/>`
      + `<path d="M${x + d * 5.5} ${y - 9}C${x + d * 8} ${y - 18} ${x + d * 3} ${y - 24} ${x - d * 2} ${y - 24}" fill="none" stroke="${O}" stroke-width="${f1(4 + W * 2)}" stroke-linecap="round"/><path d="M${x + d * 5.5} ${y - 9}C${x + d * 8} ${y - 18} ${x + d * 3} ${y - 24} ${x - d * 2} ${y - 24}" fill="none" stroke="${E.light}" stroke-width="4" stroke-linecap="round"/>`).join('');
    s += `<ellipse cx="18" cy="62" rx="5.5" ry="7.5" transform="rotate(20 18 62)" fill="${E.color}" ${st()}/><ellipse cx="102" cy="62" rx="5.5" ry="7.5" transform="rotate(-20 102 62)" fill="${E.color}" ${st()}/>`;
    s += `<path d="M44 30H76A24 24 0 0 1 100 54V60A24 24 0 0 1 76 84H54L36 100Q33 102 34 98L39 82.5A24 24 0 0 1 20 60V54A24 24 0 0 1 44 30Z" fill="${B}" ${st()}/>`;
    s += shine(c, 'M28 58V54Q28 42 40 39');
    s += `<circle cx="84" cy="74" r="2" fill="#fff" opacity=".6"/><circle cx="90" cy="70" r="1.4" fill="#fff" opacity=".6"/>`;
    s += face(c, 60, 54, { gap: 12, r: 6 });
    if (stage === 3) s += `<path d="M38 30Q60 14 82 30" fill="none" stroke="${O}" stroke-width="${f1(4 + W * 2)}" stroke-linecap="round"/><path d="M38 30Q60 14 82 30" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>`
      + [['A', 44, 18, -14], ['B', 60, 12, 0], ['C', 76, 18, 14]].map(([ch, x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${glyph(ch, x, y, .78, '#ffd23f', 2.8, O)}</g>`).join('');
    return s;
  },

  /* יצור בצורת A: הרגליים של האות הן הרגליים שלו והקו האמצעי הוא חגורה; שלב 2: פונפון וידיים; שלב 3: עיפרון ענק */
  eyipi(c) {
    const { E, st, stage, B, W, g } = c;
    const body = 'M60 16C67 16 71 23 74 32L96 96C98 104 92 108 86 106L74 105C70 104 68 101 66 97Q60 92 54 97C52 101 50 104 46 105L34 106C28 108 22 104 24 96L46 32C49 23 53 16 60 16Z';
    let s = '';
    if (stage >= 2) s += `<ellipse cx="30" cy="70" rx="5.5" ry="8" transform="rotate(35 30 70)" fill="${E.color}" ${st()}/>`
      + (stage < 3 ? `<ellipse cx="90" cy="70" rx="5.5" ry="8" transform="rotate(-35 90 70)" fill="${E.color}" ${st()}/>` : '');
    s += `<clipPath id="${g}c"><path d="${body}"/></clipPath>`;
    s += `<path d="${body}" fill="${B}" ${st()}/>`;
    s += `<g clip-path="url(#${g}c)"><path d="M20 76H100V86H20Z" fill="${E.light}"/><path d="M20 76H100M20 86H100" stroke="${O}" stroke-width="${f1(W * .7)}"/></g>`;
    s += `<path d="${body}" fill="none" ${st()}/>`;
    s += shine(c, 'M47 50L52 36Q54 30 57 27');
    if (stage >= 2) s += `<circle cx="60" cy="15" r="7" fill="${E.light}" ${st(.85)}/><circle cx="58" cy="13" r="2" fill="#fff"/>`;
    s += face(c, 60, 56, { gap: 8.5, r: 4.8 });
    if (stage === 3) s += `<g transform="rotate(28 92 72)"><path d="M88 52h8v34h-8z" fill="#ffc928" ${st()}/><path d="M92 52v34" stroke="#e09a12" stroke-width="${f1(W * .6)}"/><path d="M88 86h8l-4 10z" fill="#f6d6a8" ${st()}/><path d="M90.6 92h2.8l-1.4 4z" fill="${O}"/><path d="M88 48h8v4h-8z" fill="#b0b8c8" ${st(.8)}/></g>`
      + `<ellipse cx="88" cy="74" rx="5.5" ry="7" transform="rotate(-20 88 74)" fill="${E.color}" ${st()}/>`;
    return s;
  },

  /* פרפר עם כנפיים בצורת B; תינוק עם כנפונים קטנים; שלב 2: כנפיים מלאות עם נקודות; שלב 3: שוליים זהב ומחושי כוכב */
  bipar(c) {
    const { E, st, stage, B, W, g } = c, ws = stage === 1 ? .62 : stage === 2 ? 1 : 1.08;
    const wing = 'M0 -24H8C26 -24 30 -4 12 -1C36 1 36 30 10 30H0Z';
    let s = '';
    [[1, 64], [-1, 56]].forEach(([d, x]) => {
      s += `<g transform="translate(${x} 72) scale(${d * ws} ${ws}) rotate(-10)"><path d="${wing}" fill="url(#${g}w)" stroke="${stage === 3 ? '#ffd23f' : O}" stroke-width="${f1(W / ws * (stage === 3 ? 1.6 : 1))}" stroke-linejoin="round"/>`
        + (stage === 3 ? `<path d="${wing}" fill="none" stroke="${O}" stroke-width="${f1(W / ws * .7)}" stroke-linejoin="round" transform="translate(0 0)"/>` : '')
        + (stage >= 2 ? `<circle cx="13" cy="-12" r="5" fill="#fff" opacity=".7"/><circle cx="15" cy="15" r="7" fill="#fff" opacity=".7"/>` + (stage === 3 ? star4(15, 15, 5, '#ffd23f') + star4(13, -12, 3.6, '#ffd23f') : '') : '')
        + `</g>`;
    });
    [-1, 1].forEach(d => {
      const x1 = 60 + d * 16;
      s += tube(c, `M${60 + d * 6} 38C${60 + d * 7} 28 ${x1 - d * 2} 20 ${x1} 22`, 2.8, E.dark)
        + (stage === 3 ? `<path d="${starPath(x1, 21, 6.5, .5)}" fill="url(#${g}g)" ${st(.7)}/>` : `<circle cx="${x1}" cy="22" r="4" fill="${E.light}" ${st(.8)}/>`);
    });
    s += `<ellipse cx="60" cy="84" rx="10" ry="17" fill="${E.dark}" ${st()}/><path d="M52 82h16M53 90h14" stroke="${O}" stroke-width="${f1(W * .6)}" opacity=".5"/>`;
    s += `<circle cx="60" cy="56" r="19" fill="${B}" ${st()}/>`;
    s += shine(c, 'M46 52Q47 44 53 41', .9);
    s += face(c, 60, 56, { gap: 8, r: 4.8 });
    return s;
  },

  /* בלוט עם כובע; שלב 2: עלים נובטים מהגבעול; שלב 3: פרח פורח וספר קטן ביד */
  baluti(c) {
    const { E, st, stage, B, W, g } = c;
    let s = '';
    if (stage >= 2) s += [[-1, 50], [1, 70]].map(([d, x]) => `<path d="M${60 + d * 1} 26C${60 + d * 6} 12 ${60 + d * 20} 8 ${60 + d * 26} 12C${60 + d * 22} 24 ${60 + d * 8} 28 ${60 + d * 1} 26Z" fill="#7be08f" ${st(.85)}/><path d="M${60 + d * 3} 25Q${60 + d * 14} 16 ${60 + d * 22} 13" fill="none" stroke="${E.dark}" stroke-width="${f1(W * .5)}" stroke-linecap="round"/>`).join('');
    s += tube(c, 'M60 36C60 30 61 26 63 23', 4.4, '#8a5a2e');
    if (stage === 3) s += [0, 72, 144, 216, 288].map(a => `<ellipse cx="63" cy="14" rx="4.6" ry="6.4" transform="rotate(${a} 63 22)" fill="#ff8fb8" ${st(.7)}/>`).join('') + `<circle cx="63" cy="22" r="4" fill="#ffd23f" ${st(.7)}/>`;
    s += `<ellipse cx="48" cy="104" rx="7.5" ry="4.5" fill="${E.dark}" ${st()}/><ellipse cx="72" cy="104" rx="7.5" ry="4.5" fill="${E.dark}" ${st()}/>`;
    s += `<ellipse cx="29" cy="80" rx="5.5" ry="7.5" transform="rotate(25 29 80)" fill="${E.color}" ${st()}/>`;
    if (stage < 3) s += `<ellipse cx="91" cy="80" rx="5.5" ry="7.5" transform="rotate(-25 91 80)" fill="${E.color}" ${st()}/>`;
    s += `<path d="M31 60C30 86 46 102 60 107C74 102 90 86 89 60Z" fill="${B}" ${st()}/>`;
    s += `<clipPath id="${g}c"><path d="M26 62C24 44 42 34 60 34C78 34 96 44 94 62C94 67 26 67 26 62Z"/></clipPath>`;
    s += `<path d="M26 62C24 44 42 34 60 34C78 34 96 44 94 62C94 67 26 67 26 62Z" fill="url(#${g}k)"/>`;
    s += `<g clip-path="url(#${g}c)" stroke="#6a3d18" stroke-width="${f1(W * .55)}" opacity=".55">${[-30, -18, -6, 6, 18, 30, 42].map(x => `<path d="M${60 + x - 12} 66L${60 + x + 8} 30M${60 + x + 12} 66L${60 + x - 8} 30"/>`).join('')}</g>`;
    s += `<path d="M26 62C24 44 42 34 60 34C78 34 96 44 94 62C94 67 26 67 26 62Z" fill="none" ${st()}/>`;
    s += shine(c, 'M36 52Q38 44 46 40', .85) + shine(c, 'M37 72Q37 80 40 85', .85);
    s += face(c, 60, 78, { gap: 11, r: 5.4 });
    if (stage === 3) s += `<g transform="rotate(-12 92 86)"><path d="M82 76h20v22H82z" fill="#ff6a4d" ${st()}/><path d="M85 76v22" stroke="#c43e2a" stroke-width="${f1(W * .7)}"/><path d="M101 78h3v19h-3" fill="#fff6dc" ${st(.6)}/>${star4(93, 87, 4.6, '#ffd23f')}</g>`
      + `<ellipse cx="86" cy="90" rx="5.5" ry="4.5" fill="${E.color}" ${st()}/>`;
    return s;
  },

  /* כוכב שמנמן; שלב 2: שובל של כוכב נופל; שלב 3: טלסקופ קטן */
  kochavon(c) {
    const { E, st, stage, B, W, g } = c, d = starPath(60, 64, 40, .56);
    let s = '';
    if (stage >= 2) s += `<path d="M78 40Q96 26 116 20Q104 36 90 46Z" fill="${E.light}" opacity=".9"/><path d="M80 46Q98 40 114 38Q102 48 88 52Z" fill="#fff3b0" opacity=".85"/>`
      + star4(106, 28, 4, '#fff') + star4(110, 44, 2.6, '#fff');
    s += `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f1(12 + W * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${B}" stroke="${B}" stroke-width="12" stroke-linejoin="round"/>`;
    s += `<path d="${starPath(60, 66, 18, .56)}" fill="${E.light}" opacity=".35" stroke="${E.light}" stroke-width="6" stroke-linejoin="round" stroke-opacity=".35"/>`;
    s += shine(c, 'M44 30L50 18', .9) + shine(c, 'M26 54L34 52', .8);
    s += face(c, 60, 62, { gap: 10, r: 5.4 });
    if (stage === 3) s += `<g transform="rotate(-40 96 84)"><rect x="84" y="78" width="20" height="9" rx="2" fill="#a0683a" ${st()}/><rect x="102" y="76" width="10" height="13" rx="2" fill="url(#${g}g)" ${st()}/><ellipse cx="112" cy="82.5" rx="1.8" ry="5" fill="#bfe6ff" ${st(.6)}/></g>`
      + `<ellipse cx="88" cy="90" rx="5.5" ry="4.5" fill="${E.color}" ${st()}/>`;
    return s;
  },

  /* כוכב לכת עם טבעת; שלב 2: יבשות־עלים וירח מסתובב; שלב 3: טבעת זהב עם אבני חן וירח שני */
  mazalon(c) {
    const { E, st, stage, B, W, g } = c, ringC = stage === 3 ? '#ffd23f' : '#fff3b0';
    const ring = sweep => `M-48 0A48 12 0 0 ${sweep} 48 0`;
    let s = `<g transform="translate(60 70) rotate(-12)">${tube(c, ring(1), stage === 1 ? 5 : 7, ringC)}</g>`;
    s += `<circle cx="60" cy="62" r="31" fill="${B}" ${st()}/>`;
    if (stage >= 2) s += `<path d="M36 70Q40 62 48 66Q46 74 38 76Z" fill="${E.light}" opacity=".55"/><path d="M76 40Q84 38 86 46Q80 50 74 46Z" fill="${E.light}" opacity=".55"/>`;
    s += shine(c, 'M37 54Q39 42 49 36');
    s += face(c, 60, 56, { gap: 10, r: 5.4 });
    s += `<g transform="translate(60 70) rotate(-12)">${tube(c, ring(0), stage === 1 ? 5 : 7, ringC)}${stage === 3 ? [-30, 0, 30].map(x => { const y = 12 * Math.sqrt(1 - (x / 48) ** 2); return `<circle cx="${x}" cy="${f1(y)}" r="2.8" fill="#ff4d8a" ${st(.6)}/>`; }).join('') : ''}</g>`;
    if (stage >= 2) s += `<g class="cr-orbit"><circle cx="60" cy="62" r="48" fill="none"/><circle cx="108" cy="62" r="6.5" fill="#fff6dc" ${st(.8)}/><circle cx="106" cy="60" r="1.6" fill="#d9caa0"/>${stage === 3 ? `<circle cx="16" cy="58" r="4.6" fill="#ffe3f0" ${st(.7)}/>` : ''}</g>`;
    return s;
  },
};
const FLOAT = { bualo: 1, bipar: 1, mazalon: 1, kochavon: 0 };
const SCALE = { 1: .74, 2: .88, 3: 1 };

/** עטיפת svg משותפת. inner מצויר במערכת של 120×120 */
function wrap(cls, inner, o, defs = '') {
  const sz = o.size ? ` width="${o.size}" height="${o.size}"` : '';
  const d = -(Math.random() * 4).toFixed(2);
  return `<svg viewBox="0 0 120 120"${sz} class="${cls}${o.cls ? ' ' + o.cls : ''}" style="--cr-d:${d}s" aria-hidden="true" focusable="false"><defs>${defs}</defs>`
    + (o.flip ? `<g transform="translate(120 0) scale(-1 1)">${inner}</g>` : inner) + '</svg>';
}
const bodyGrad = (id, E) => `<radialGradient id="${id}" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${mix(E.color, '#ffffff', .45)}"/><stop offset=".5" stop-color="${E.color}"/><stop offset="1" stop-color="${mix(E.color, E.dark, .8)}"/></radialGradient>`;
const goldGrad = id => `<linearGradient id="${id}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${GOLD[0]}"/><stop offset=".5" stop-color="${GOLD[1]}"/><stop offset="1" stop-color="${GOLD[2]}"/></linearGradient>`;
const auraGrad = (id, col) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity=".95"/><stop offset=".55" stop-color="${col}" stop-opacity=".45"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;

/** creature art. stage 1 = baby (small, round, big eyes), 2 = grown (bigger, a distinct feature appears), 3 = great (largest, glowing aura/sparkles, special accessory).
 *  o.mood: 'idle' | 'happy' | 'hurt' | 'sleep' | 'attack'. o.size px optional (sets width/height attrs).
 *  extras: o.flip (mirror horizontally), o.cls (extra classes on the svg).
 *  Returns '<svg viewBox="0 0 120 120" ...>...</svg>' */
export function critterSVG(id, stage = 1, o = {}) {
  const sp = speciesOf(id) || SPECIES[0];
  stage = Math.max(1, Math.min(3, stage | 0 || 1));
  const mood = MOODS.includes(o.mood) ? o.mood : 'idle';
  const E = ELEMENTS[sp.el], g = 'cr' + uid(), k = SCALE[stage], W = 3.3 / k;
  const st = (m = 1) => `stroke="${O}" stroke-width="${f1(W * m)}" stroke-linejoin="round" stroke-linecap="round"`;
  const c = { E, g, k, W, st, stage, mood, B: `url(#${g}b)` };
  const defs = bodyGrad(g + 'b', E) + goldGrad(g + 'g') + auraGrad(g + 'a', E.light)
    + `<radialGradient id="${g}y" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#e8a10f"/></radialGradient>`
    + `<linearGradient id="${g}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${E.light}"/><stop offset="1" stop-color="${E.color}"/></linearGradient>`
    + `<linearGradient id="${g}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98d55"/><stop offset="1" stop-color="#8a5a2e"/></linearGradient>`;
  const fl = FLOAT[sp.id];
  let s = '';
  if (stage === 3) s += `<circle class="cr-aura" cx="60" cy="62" r="58" fill="url(#${g}a)"/>`;
  s += `<ellipse class="cr-sh" cx="60" cy="110" rx="${f1((fl ? 20 : 30) * k)}" ry="${f1(4.5 * k)}" fill="#000" opacity="${fl ? .12 : .18}"/>`;
  s += `<g class="cr-b${fl ? ' cr-fl' : ''}"><g transform="translate(60 108) scale(${k}) translate(-60 -108)">${ART[sp.id](c)}</g></g>`;
  if (mood === 'sleep') s += zzz(84, 30 + (3 - stage) * 10);
  if (stage === 3) s += [[14, 30, 6, 0], [104, 18, 5, .6], [108, 84, 4.4, 1.1], [12, 86, 4, .3], [92, 6, 3.4, .9]].map(([x, y, r, dl]) => star4(x, y, r, '#fff6c2', 'cr-spark', dl)).join('');
  return wrap(`cr cr-${mood} cr-st${stage} cr-${sp.id} cr-el-${sp.el}`, s, o, defs);
}

/* ---------------- ביצה ---------------- */
const EGG = 'M60 16C80 16 94 48 94 72C94 94 79 108 60 108C41 108 26 94 26 72C26 48 40 16 60 16Z';
const EGG_PAT = {
  read: E => [[42, 82, 1], [76, 84, .8], [60, 98, .7], [80, 56, .6]].map(([x, y, s]) => `<path d="M${x} ${y - 7 * s}C${x + 5 * s} ${y - 1 * s} ${x + 5 * s} ${y + 4 * s} ${x} ${y + 4 * s}C${x - 5 * s} ${y + 4 * s} ${x - 5 * s} ${y - 1 * s} ${x} ${y - 7 * s}Z" fill="${E.color}" opacity=".75"/>`).join(''),
  num: E => [[38, 80], [50, 92], [70, 92], [82, 80], [60, 102], [78, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${E.color}" opacity=".75"/>`).join(''),
  en: E => `<path d="M20 86L30 78L40 86L50 78L60 86L70 78L80 86L90 78L100 86V94L90 86L80 94L70 86L60 94L50 86L40 94L30 86L20 94Z" fill="${E.color}" opacity=".75"/>`,
  know: E => [[40, 84, 5], [80, 84, 5], [60, 99, 4], [79, 52, 3.6], [42, 52, 3]].map(([x, y, r]) => `<path d="${starPath(x, y, r, .5)}" fill="${E.color}" opacity=".8"/>`).join(''),
};
/** egg of an element. warmth 0..1 → cracks appear and it glows more as it approaches 1 */
export function eggSVG(el, warmth = 0, o = {}) {
  const E = ELEMENTS[el] || ELEMENTS.read, w = Math.max(0, Math.min(1, +warmth || 0)), g = 'eg' + uid();
  const W = 3.3;
  const defs = `<radialGradient id="${g}e" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="${mix(E.light, '#ffffff', .45)}"/><stop offset="1" stop-color="${mix(E.light, E.color, .45)}"/></radialGradient>`
    + auraGrad(g + 'a', mix(E.light, '#fff6c2', .4)) + `<clipPath id="${g}c"><path d="${EGG}"/></clipPath>`;
  let s = '';
  s += `<circle class="cr-aura" cx="60" cy="64" r="58" fill="url(#${g}a)" opacity="${f1(.12 + w * .85)}"/>`;
  s += `<ellipse class="cr-sh" cx="60" cy="110" rx="27" ry="4.5" fill="#000" opacity=".18"/>`;
  let e = `<path d="${EGG}" fill="url(#${g}e)"/>`;
  e += `<g clip-path="url(#${g}c)">${EGG_PAT[el in EGG_PAT ? el : 'read'](E)}<path d="M26 76C30 100 50 110 66 108C90 104 96 84 94 70C92 94 72 104 54 102C40 100 30 92 26 76Z" fill="${E.dark}" opacity=".18"/></g>`;
  e += `<path d="${EGG}" fill="none" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/>`;
  e += el === 'know' ? `<path d="${starPath(60, 56, 14, .5)}" fill="${E.color}" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>`
    : glyph(E.glyph, 60, 56, 1.55, E.color, 4.2, '#fff');
  e += `<path d="M40 50Q42 34 52 26" stroke="#fff" stroke-width="${W}" stroke-linecap="round" fill="none" opacity=".85"/>`;
  const cracks = [];
  if (w >= .3) cracks.push('M50 22L55 31L49 37L56 44');
  if (w >= .55) cracks.push('M93 64L84 66L87 74L79 78');
  if (w >= .8) cracks.push('M27 74L36 68L43 76L51 67L60 76L69 67L77 76L85 68L93 74');
  if (cracks.length) e += cracks.map(d => `<path d="${d}" fill="none" stroke="#fff6a8" stroke-width="${f1(3 + w * 4)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(.4 + w * .6)}"/>`
    + `<path d="${d}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  s += `<g class="cr-b"><g class="cr-eggb">${e}</g></g>`;
  if (w >= .5) s += [[18, 40, 5, 0], [100, 30, 4.4, .5], [102, 88, 3.6, .9], [16, 90, 3.2, .3]].map(([x, y, r, dl]) => star4(x, y, r, '#fff6c2', 'cr-spark', dl)).join('');
  return wrap(`cr cr-egg cr-el-${el}${w > .7 ? ' cr-egg-hot' : w >= .35 ? ' cr-egg-warm' : ''}`, s, o, defs);
}

/* ---------------- כתם של המוחק ---------------- */
/** the Eraser's smudge minion, lv 1..9: gray goo blob with a pink eraser hat; bigger and darker with level, lv>=7 gets a little crown.
 *  o.mood: 'idle'|'hurt'|'attack'|'defeated' (defeated = melting into a puddle, sparkles turning back into colorful ink drops). */
export function smudgeSVG(lv = 1, o = {}) {
  lv = Math.max(1, Math.min(9, Math.round(+lv) || 1));
  const mood = ['idle', 'hurt', 'attack', 'defeated'].includes(o.mood) ? o.mood : 'idle';
  const t = (lv - 1) / 8, g = 'sm' + uid(), k = .68 + t * .32, W = 3.3 / k;
  const col = mix('#aaa7bf', '#4a4360', t), dark = mix(col, '#140d22', .4), light = mix(col, '#ffffff', .4);
  const st = (m = 1) => `stroke="${O}" stroke-width="${f1(W * m)}" stroke-linejoin="round" stroke-linecap="round"`;
  const defs = `<radialGradient id="${g}b" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${dark}"/></radialGradient>` + goldGrad(g + 'g');
  const B = `url(#${g}b)`;
  const eraser = (x, y, a, sc = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${sc})"><path d="M-20 -2L-14 -9H22L16 -2Z" fill="#ffc2d3" ${st(.85)}/><path d="M16 -2L22 -9V7L16 14Z" fill="#e0607f" ${st(.85)}/>`
    + `<rect x="-20" y="-2" width="36" height="16" rx="3" fill="#ff8fab" ${st()}/><path d="M-20 9H16V11Q16 14 13 14H-17Q-20 14 -20 11Z" fill="${col}" opacity=".85"/>`
    + `<path d="M-15 2H-6" stroke="#fff" stroke-width="${f1(W * .8)}" stroke-linecap="round" opacity=".8"/></g>`;
  const crown = (x, y, a) => lv >= 7 ? `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-11 4L-13 -8L-5.5 -2L0 -11L5.5 -2L13 -8L11 4Z" fill="url(#${g}g)" ${st(.8)}/><circle cx="0" cy="-1" r="2.2" fill="#ff4d8a"/></g>` : '';
  let s = '', inner = '';
  if (mood === 'defeated') {
    const drops = [['#a06bff', 32, 50, 0], ['#ff8a3d', 50, 34, .3], ['#4a9bff', 70, 42, .6], ['#3fcf6a', 88, 30, .15]];
    inner += `<path d="M14 100C12 92 24 86 36 88C44 82 56 84 62 87C72 82 88 84 94 90C106 90 110 98 102 103C90 109 30 110 18 106C14 105 14 102 14 100Z" fill="${B}" ${st()}/>`;
    inner += `<path d="M30 92Q40 89 48 91" stroke="#fff" stroke-width="${f1(W * .8)}" stroke-linecap="round" fill="none" opacity=".6"/>`;
    inner += [46, 68].map(x => `<path d="M${x} 96.5m-4 0a4 4 0 1 1 4 4a2.4 2.4 0 1 1 2 -3" fill="none" stroke="${O}" stroke-width="${f1(W * .65)}" stroke-linecap="round"/>`).join('');
    inner += `<path d="M53 101q4 2.5 8 0" fill="none" stroke="${O}" stroke-width="${f1(W * .65)}" stroke-linecap="round"/>`;
    inner += eraser(96, 96, 72, .75);
    s += `<ellipse class="cr-sh" cx="60" cy="110" rx="${f1(42 * k)}" ry="${f1(4.5 * k)}" fill="#000" opacity=".15"/>`;
    s += `<g transform="translate(60 108) scale(${k}) translate(-60 -108)">${inner}</g>`;
    s += drops.map(([c, x, y, dl]) => `<g class="cr-rise" style="animation-delay:${dl}s"><path d="M${x} ${y - 9}C${x + 7} ${y} ${x + 7} ${y + 6} ${x} ${y + 6}C${x - 7} ${y + 6} ${x - 7} ${y} ${x} ${y - 9}Z" fill="${c}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${x - 2}" cy="${y + 1}" r="1.6" fill="#fff" opacity=".8"/></g>`).join('');
    s += [[22, 34, 5, 0], [60, 20, 4.4, .4], [100, 52, 4.4, .8], [44, 62, 3.4, .2], [80, 66, 3.4, .6]].map(([x, y, r, dl]) => star4(x, y, r, '#fff6c2', 'cr-spark', dl)).join('');
    return wrap(`cr sm sm-defeated sm-lv${lv}`, s, o, defs);
  }
  const body = 'M24 98C14 82 20 60 36 50C46 44 52 47 60 45C72 42 84 47 92 58C102 72 100 88 96 98C95 103 92 105 89 102C88 99 85 99 84 103C83 110 75 110 74 104L46 104C45 110 37 111 36 104C35 100 31 99 29 103C27 106 25 102 24 98Z';
  inner += `<ellipse cx="60" cy="104" rx="40" ry="6" fill="${dark}" ${st()}/>`;
  // פירורי מחק מסביב
  inner += [[14, 100, 20], [104, 98, -30], ...(lv >= 4 ? [[18, 86, 60], [102, 82, -10]] : [])].map(([x, y, a]) => `<rect x="${x - 3.5}" y="${y - 2}" width="7" height="4" rx="2" transform="rotate(${a} ${x} ${y})" fill="#ff8fab" ${st(.6)}/>`).join('');
  // ידיים קטנות של גו
  const armUp = mood === 'attack';
  inner += `<path d="M28 78Q16 ${armUp ? 66 : 80} 14 ${armUp ? 60 : 90}" fill="none" stroke="${O}" stroke-width="${f1(9 + W * 2)}" stroke-linecap="round"/><path d="M28 78Q16 ${armUp ? 66 : 80} 14 ${armUp ? 60 : 90}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`;
  inner += `<path d="M92 78Q104 80 106 90" fill="none" stroke="${O}" stroke-width="${f1(9 + W * 2)}" stroke-linecap="round"/><path d="M92 78Q104 80 106 90" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`;
  inner += `<path d="${body}" fill="${B}" ${st()}/>`;
  inner += `<path d="M32 72Q33 60 42 54" stroke="#fff" stroke-width="${f1(W)}" stroke-linecap="round" fill="none" opacity=".55"/>`;
  if (lv >= 4) inner += `<g transform="rotate(-18 86 90)"><rect x="78" y="85" width="15" height="9" rx="2.5" fill="#ff8fab" ${st(.75)}/><path d="M81 88h5" stroke="#fff" stroke-width="${f1(W * .6)}" stroke-linecap="round"/></g>`;
  // פנים
  if (mood === 'hurt') {
    inner += `<path d="M42 64L52 70L42 76M78 64L68 70L78 76" fill="none" stroke="${O}" stroke-width="${f1(W * 1.1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    inner += `<path d="M49 88q3.7 -4 7.3 0t7.3 0t7.3 0" fill="none" stroke="${O}" stroke-width="${f1(W)}" stroke-linecap="round"/>`;
    inner += `<path d="M90 50C94 56 95 59 92 61C89 62 87 59 90 50Z" fill="#bfe6ff" ${st(.6)}/>`;
  } else {
    const px = mood === 'attack' ? -2.4 : 2.4, py = mood === 'attack' ? 1 : -1;
    inner += [[48, 70], [72, 70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="9" fill="#fff" ${st(.85)}/><circle cx="${x + px}" cy="${y + py + 1}" r="4.2" fill="${O}"/><circle cx="${x + px + 1.4}" cy="${y + py - .6}" r="1.4" fill="#fff"/>`).join('');
    inner += mood === 'attack'
      ? `<path d="M38 58L56 63M82 58L64 63" stroke="${O}" stroke-width="${f1(W * 1.1)}" stroke-linecap="round"/>`
      : `<path d="M39 58Q46 54 54 58" stroke="${O}" stroke-width="${f1(W)}" stroke-linecap="round" fill="none"/><path d="M66 56Q74 55 81 59" stroke="${O}" stroke-width="${f1(W)}" stroke-linecap="round" fill="none"/>`;
    inner += mood === 'attack'
      ? `<path d="M46 84Q60 82 74 84Q72 96 60 96Q48 96 46 84Z" fill="#5a1530" ${st(.8)}/><path d="M50 84.4L53 88.5L56 84M64 84L67 88.5L70 84.4" fill="#fff"/>`
      : `<path d="M47 84Q58 92 74 82" fill="none" stroke="${O}" stroke-width="${f1(W)}" stroke-linecap="round"/><path d="M62 87.6L64 91.6L67 86.4" fill="#fff" ${st(.5)}/>`;
  }
  inner += eraser(60, 40, mood === 'attack' ? 10 : -12) + crown(mood === 'attack' ? 63 : 58, mood === 'attack' ? 26 : 25, mood === 'attack' ? 10 : -12);
  s += `<ellipse class="cr-sh" cx="60" cy="110" rx="${f1(36 * k)}" ry="${f1(4.5 * k)}" fill="#000" opacity=".18"/>`;
  s += `<g class="cr-b"><g transform="translate(60 108) scale(${f1(k * 100) / 100}) translate(-60 -108)">${inner}</g></g>`;
  return wrap(`cr sm sm-${mood} sm-lv${lv} cr-${mood === 'idle' ? 'wob' : mood}`, s, o, defs);
}
