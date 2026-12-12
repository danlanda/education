/* "הָאִי שֶׁלִּי" – האי שהילדים בונים מחדש אחרי שהמוחק מחק את העולם.
   הכול מצויר בקוד (SVG) באותו סגנון של icons.js / art.js:
   קו מתאר כהה ועבה, צבעים רוויים והבהקה לבנה.
   islandSVG(st) – כל הסצנה (1000×620), buildingSVG(id, level) – מבנה בודד לכרטיסים.
   האנימציות (גלים, עשן, מזרקה, דגלים, בועות) – ב־app/island.css לפי המחלקות isl-*. */
import { star4 } from './art.js';
import { decoSVG } from './decor.js';

const O = '#2b1838';
const GOLD = '#ffc928', GOLD2 = '#e59a0c';
const LIT = '#ffd45e';

/* מצב צביעה: day | night | ghost (מבנה שנמחק – אפור, קו מקווקו) | ghostn (מחוק, בלילה) */
let MODE = 'day';
let GOL = '';   // צבע קו מיוחד לרוח־רפאים של המגרש הבא (זהב – "אפשר לבנות!")
let U = 'i';

const n1 = v => Math.round(v * 10) / 10;
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function C(h) {
  if (MODE === 'day' || h[0] !== '#' || h.length !== 7) return h;
  const [r, g, b] = hx(h);
  if (MODE === 'night') return toHex([r * .52 + 14, g * .5 + 12, b * .55 + 44]);
  const L = .3 * r + .59 * g + .11 * b;
  if (MODE === 'ghostn') { const v = 92 + L * .16; return toHex([v, v - 2, v + 14]); }
  const v = 200 + L * .18; return toHex([v - 3, v - 5, v + 6]);
}
const ghost = () => MODE === 'ghost' || MODE === 'ghostn';
const night = () => MODE === 'night';
const OL = () => ghost() ? (GOL || (MODE === 'ghostn' ? '#6e6890' : '#8f86a6')) : O;
/* קו המתאר (צבע, עיגול, מקווקו) מוגדר פעם אחת על הקבוצה העוטפת – כאן רק העובי */
const sk = (w = 3) => ` stroke-width="${w}"`;
const wrapAttrs = () => ` stroke="${OL()}" stroke-width="0" stroke-linejoin="round" stroke-linecap="round"${ghost() ? ' stroke-dasharray="6 5"' : ''}`;
const fs = (h, w = 3) => ` fill="${C(h)}"${sk(w)}`;
const fl = h => ` fill="${C(h)}"`;
/* הבהקה לבנה (תמיד בתוך קבוצה עוטפת שכבר מגדירה קצוות מעוגלים) */
const shine = (d, w = 3) => ghost() ? '' : `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${night() ? .35 : .75}"/>`;
const shade = (d, op = .13) => ghost() ? '' : `<path d="${d}" fill="#000" opacity="${op}"/>`;
const line = (d, w = 2, c = O, extra = '') => `<path d="${d}"${c === O ? '' : ` stroke="${C(c)}"`} stroke-width="${w}" fill="none"${extra}/>`;
const shadow = (rx, ry = 10, y = 0) => ghost() ? '' : `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="#1a0f2a" opacity=".22"/>`;
const glowAt = (x, y, r, op = 1) => night() ? `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${U}lg)" opacity="${op}"/>` : '';

/* חלון: ביום זכוכית תכלת, בלילה אור חם */
function win(x, y, w, h, bars = true) {
  let s = glowAt(x + w / 2, y + h / 2, Math.max(w, h) * 1.3);
  const f = night() ? LIT : C('#8fe3ff');
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}"${sk(2.6)}/>`;
  if (bars) s += line(`M${x + w / 2} ${y + 1}V${y + h - 1}M${x + 1} ${y + h / 2}H${x + w - 1}`, 2);
  if (!night()) s += shine(`M${x + 3} ${y + h / 2 - 3}L${x + w / 2 - 3} ${y + 3}`, 2);
  return s;
}
function winC(cx, cy, r) {
  let s = glowAt(cx, cy, r * 2.4);
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${night() ? LIT : C('#8fe3ff')}"${sk(2.6)}/>`;
  s += line(`M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}`, 1.8);
  return s;
}
/* פנס קטן שנדלק בלילה */
function lamp(x, y, h = 34) {
  return `<rect x="${x - 2}" y="${y - h}" width="4" height="${h}"${fs('#4a3a5a', 1.5)}/>` + glowAt(x, y - h - 6, 22)
    + `<rect x="${x - 6}" y="${y - h - 13}" width="12" height="13" rx="3" fill="${night() ? LIT : C('#fff3b0')}"${sk(2.2)}/><path d="M${x - 7} ${y - h - 13}H${x + 7}L${x} ${y - h - 19}Z"${fs('#4a3a5a', 2)}/>`;
}
/* סוכך מפוספס עם גלים בתחתית */
function awning(x1, x2, y, h, c1, c2, n) {
  const w = (x2 - x1) / n;
  let s = `<path d="M${x1} ${y}H${x2}L${x2 + 4} ${y + h}H${x1 - 4}Z"${fl(c1)}/>`;
  for (let i = 0; i < n; i += 2) s += `<path d="M${n1(x1 + i * w)} ${y}H${n1(x1 + (i + 1) * w)}L${n1(x1 + (i + 1) * w + (i + 1 - n / 2) * 8 / n)} ${y + h}H${n1(x1 + i * w + (i - n / 2) * 8 / n)}Z"${fl(c2)}/>`;
  let sc = '';
  const W = (x2 - x1 + 8) / n;
  for (let i = 0; i < n; i++) sc += `<path d="M${n1(x1 - 4 + i * W)} ${y + h}a${n1(W / 2)} ${n1(W / 2.2)} 0 0 0 ${n1(W)} 0Z"${fl(i % 2 ? c2 : c1)}/>`;
  s += sc + `<path d="M${x1} ${y}H${x2}L${x2 + 4} ${y + h}H${x1 - 4}Z" fill="none"${sk(3)}/>`;
  s += line(`M${x1 - 4} ${y + h}` + Array.from({ length: n }, () => `a${n1(W / 2)} ${n1(W / 2.2)} 0 0 0 ${n1(W)} 0`).join(''), 3);
  return s;
}
/* דגל מתנופף על תורן */
function flag(x, y, h, c, w = 26, cls = 'isl-flag') {
  return `<path d="M${x} ${y}V${y - h}"${sk(3)}/><circle cx="${x}" cy="${y - h - 2}" r="3.5"${fs(GOLD, 2)}/>`
    + `<g class="${cls}"><path d="M${x + 1} ${y - h + 2}Q${x + w * .5} ${y - h - 3} ${x + w} ${y - h + 4}Q${x + w * .55} ${y - h + 9} ${x + w} ${y - h + 18}Q${x + w * .5} ${y - h + 13} ${x + 1} ${y - h + 18}Z"${fs(c, 2.5)}/></g>`;
}
/* שרשרת דגלונים */
function bunting(x1, y1, x2, y2, sag, cols) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
  let s = line(`M${x1} ${y1}Q${mx} ${my + sag} ${x2} ${y2}`, 1.8);
  const k = 7;
  for (let i = 1; i < k; i++) {
    const t = i / k; let x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * (my + sag) + t * t * y2;
    x = Math.round(x); y = Math.round(y);
    s += `<path d="M${x - 5} ${y}h10l-5 10Z"${fs(cols[i % cols.length], 1.6)}/>`;
  }
  return s;
}
/* נורות צבעוניות לאורך קו (ברמה 3 – נדלקות בלילה) */
function bulbs(x1, y1, x2, y2, sag, k = 7) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
  let s = line(`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`, 1.6);
  const cols = ['#ff5a7e', GOLD, '#5fe0ff', '#7de06a'];
  for (let i = 1; i < k; i++) {
    const t = i / k, x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2 + 3;
    s += `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${night() ? 3.8 : 3.2}" fill="${night() ? cols[i % 4] : C(cols[i % 4])}"${sk(1.4)}/>`;
  }
  return s;
}
const goldStar = (x, y, r) => `<path d="${starPath(x, y, r)}"${fs(GOLD, 2.4)}/>` + (ghost() ? '' : `<path d="${starPath(x, y, r * .45)}" fill="#fff6c8" opacity=".7"/>`);
function starPath(cx, cy, r, k = .48) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * k : r;
    d += (i ? 'L' : 'M') + n1(cx + rr * Math.cos(a)) + ' ' + n1(cy + rr * Math.sin(a));
  }
  return d + 'Z';
}
function flowers(pts) {
  const cols = ['#ff5a7e', '#ffd23f', '#b06bff', '#ff8a3d', '#5fc8ff', '#fff'];
  return pts.map(([x, y], i) => {
    return `<use href="#${U}f" x="${x}" y="${y}" fill="${C(cols[i % cols.length])}"/>`;
  }).join('');
}
function bush(x, y, r, c = '#4cbf4a') {
  return `<path d="M${x - r} ${y}a${r * .55} ${r * .55} 0 0 1 ${r * .3} ${-r * .8}a${r * .6} ${r * .6} 0 0 1 ${r * 1.1} ${-r * .3}a${r * .55} ${r * .55} 0 0 1 ${r * .6} ${r * 1.1}Z"${fs(c, 2.6)}/>`
    + shine(`M${x - r * .55} ${y - r * .75}q${r * .25} ${-r * .3} ${r * .55} ${-r * .3}`, 2);
}
function water(x1, x2, y) { // אדוות סביב עמודים במים
  return `<path d="M${x1} ${y}q6 -4 12 0t12 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`;
}

/* ───────── המבנים. (0,0) = אמצע תחתית הבסיס ───────── */
const B = {
  home(lv) {
    let s = shadow(lv > 1 ? 86 : 62, 11);
    if (lv >= 2) {
      s += `<path d="M84 0V-46H42V0Z"${fs('#ffe2b8')}/>` + shade('M84 -46H42V-40H84Z')
        + `<path d="M92 -42L76 -70H42V-42Z"${fs('#e8453c')}/>` + win(56, -34, 18, 18);
    }
    s += `<path d="M18 -84V-116H34V-84Z"${fs('#c46a4a')}/><rect x="14" y="-122" width="24" height="9" rx="2"${fs('#a3503a')}/>`;
    if (!ghost()) s += `<g class="isl-smoke isl-smoke-s"><circle cx="26" cy="-132" r="6"/><circle cx="30" cy="-132" r="5"/></g>`;
    s += `<path d="M-46 0V-64H46V0Z"${fs('#fff1d6')}/>` + shade('M-45 -62H45V-54H-45Z');
    s += `<path d="M-62 -58L0 -118L62 -58Q0 -50 -62 -58Z"${fs('#ff5a4e')}/>` + shade('M0 -116L60 -59Q36 -55 12 -54Z')
      + shine('M-48 -64L-12 -100');
    if (lv >= 3) s += line('M-62 -58L0 -118L62 -58', 4, GOLD) + `<path d="M0 -118V-136"${sk(2.5)}/>` + goldStar(0, -142, 9);
    if (lv >= 2) s += winC(0, -80, 10);
    s += `<path d="M-13 0V-30A13 13 0 0 1 13 -30V0Z"${fs('#a35a2c')}/><circle cx="7" cy="-15" r="2.2" fill="${OL()}"/>`;
    s += win(-38, -50, 20, 20) + win(18, -50, 20, 20);
    if (lv >= 2) s += `<rect x="-40" y="-29" width="24" height="7" rx="2"${fs('#a35a2c', 2.2)}/><rect x="16" y="-29" width="24" height="7" rx="2"${fs('#a35a2c', 2.2)}/>`
      + flowers([[-35, -31], [-28, -32], [-21, -31], [21, -31], [28, -32], [35, -31]]);
    if (lv >= 2) { // גדר קטנה
      s += line('M-48 -12H-82M-48 -22H-82', 3, '#fff1d6');
      for (const x of [-52, -64, -76]) s += `<path d="M${x - 4} 0V-26L${x} -31L${x + 4} -26V0Z"${fs('#fff1d6', 2.2)}/>`;
    } else s += bush(-60, 0, 14);
    if (lv >= 3) s += lamp(-24, 0, 26) + bulbs(-60, -60, 60, -60, 6) + bush(98, 0, 12, '#3fae4a');
    s += `<path d="M-10 0L-14 10H14L10 0Z"${fs('#d9c2a0', 2)}/>`;
    return s;
  },

  arcade(lv) {
    let s = '';
    // עמודים במים ורציף
    for (const x of [-70, -36, 0, 36, 70]) s += `<rect x="${x - 4}" y="-14" width="8" height="18" rx="2"${fs('#7a4a26', 2.4)}/>` + (ghost() ? '' : water(x - 12, x + 12, 4));
    s += `<path d="M-84 -26H84V-12H-84Z"${fs('#d09155')}/>` + shade('M-84 -16H84V-12H-84Z', .2);
    let pl = '';
    for (let x = -72; x < 84; x += 14) pl += `M${x} -25V-17`;
    s += line(pl, 1.6, '#8a5a2e', ' opacity=".6"');
    const cols = ['#ff5a7e', '#ffd23f', '#5fc8ff', '#7de06a'];
    // גלגל ענק (רמה 2+) – מאחור, בצד שמאל
    if (lv >= 2) {
      const cx = -36, cy = -100, r = 44;
      s += `<path d="M${cx} ${cy}L${cx - 26} -26M${cx} ${cy}L${cx + 26} -26"${sk(7)}/>` + line(`M${cx} ${cy}L${cx - 26} -26M${cx} ${cy}L${cx + 26} -26`, 3.6, '#b9c3d3');
      let w = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none"${sk(8)}/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C(lv >= 3 ? GOLD : '#3d8bff')}" stroke-width="4"/>`;
      let sp = '';
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; sp += `M${cx} ${cy}L${n1(cx + r * Math.cos(a))} ${n1(cy + r * Math.sin(a))}`; }
      w += line(sp, 2.2);
      const cc = ['#ff5a7e', '#ffd23f', '#5fc8ff', '#7de06a', '#b06bff', '#ff8a3d', '#ff5a7e', '#5fc8ff'];
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + .39, x = n1(cx + r * Math.cos(a)), y = n1(cy + r * Math.sin(a));
        w += `<circle cx="${x}" cy="${y}" r="8"${fs(cc[i], 2.4)}/>`;
        if (lv >= 3) { const a2 = a + .39, bx = n1(cx + r * Math.cos(a2)), by = n1(cy + r * Math.sin(a2)); w += glowAt(bx, by, 8) + `<circle cx="${bx}" cy="${by}" r="2.6" fill="${night() ? LIT : C('#fff6c8')}"/>`; }
      }
      s += `<g class="isl-spin">${w}</g><circle cx="${cx}" cy="${cy}" r="7"${fs(GOLD, 2.4)}/>`;
    }
    // דוכן כרטיסים – מלפנים משמאל
    s += `<path d="M-80 -26V-58H-48V-26Z"${fs('#fff1d6')}/>` + awning(-80, -48, -68, 10, '#ff5a7e', '#fff', 4)
      + glowAt(-64, -48, 18) + `<rect x="-74" y="-54" width="20" height="13" rx="2" fill="${night() ? LIT : C('#8fe3ff')}"${sk(2.2)}/><rect x="-78" y="-42" width="28" height="5"${fs('#b06bff', 2)}/>`;
    // קרוסלה – מימין
    const kx = 34;
    s += `<ellipse cx="${kx}" cy="-30" rx="42" ry="9"${fs('#b06bff')}/>`;
    s += `<rect x="${kx - 4}" y="-96" width="8" height="66"${fs(GOLD2, 2.4)}/>`;
    for (const [hx2, c, hy] of [[kx - 24, '#fff', -52], [kx + 24, '#5fc8ff', -58]]) {
      s += `<path d="M${hx2} -90V-34"${sk(4.5)}/>` + line(`M${hx2} -90V-34`, 2, GOLD);
      s += `<g transform="translate(${hx2} ${hy})"><path d="M-12 0Q-12 -8 0 -8Q8 -8 10 -14L15 -12Q14 -4 10 2Q4 7 -6 6Q-12 6 -12 0Z"${fs(c, 2.4)}/><path d="M-8 5V12M4 5V12"${sk(3)}/></g>`;
    }
    s += `<path d="M${kx - 46} -88L${kx} -128L${kx + 46} -88Z"${fl('#ffd23f')}/>`;
    for (let i = 0; i < 6; i += 2) s += `<path d="M${kx} -128L${n1(kx - 46 + i * 92 / 6)} -88H${n1(kx - 46 + (i + 1) * 92 / 6)}Z"${fl('#ff5a4e')}/>`;
    s += `<path d="M${kx - 46} -88L${kx} -128L${kx + 46} -88Z" fill="none"${sk(3)}/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${n1(kx - 46 + i * 92 / 6)} -88a7.7 7 0 0 0 15.3 0Z"${fs(i % 2 ? '#ffd23f' : '#ff5a4e', 2.4)}/>`;
    s += shine(`M${kx - 34} -94L${kx - 10} -114`, 2.5);
    // תרנים ודגלונים
    s += `<path d="M84 -26V-80"${sk(3)}/>`;
    s += bunting(kx, -126, 84, -80, 4, cols);
    if (lv < 2) s += `<path d="M-84 -26V-96"${sk(3)}/>` + bunting(-84, -96, kx, -126, 6, cols.slice(1).concat(cols[0]));
    if (lv >= 3) s += goldStar(kx, -138, 10) + bulbs(kx - 46, -86, kx + 46, -86, 3, 6) + flag(84, -80, 16, GOLD, 20);
    else s += flag(kx, -126, 14, '#5fc8ff', 18);
    return s;
  },

  hatchery(lv) {
    const W = lv >= 2 ? 72 : 60;
    let s = shadow(W + 10, 11);
    // עמודים וגגון
    s += `<rect x="${-W - 4}" y="-104" width="8" height="104" rx="2"${fs('#a35a2c', 2.6)}/><rect x="${W - 4}" y="-104" width="8" height="104" rx="2"${fs('#a35a2c', 2.6)}/>`;
    // הקן – החלק האחורי
    s += `<ellipse cx="0" cy="-36" rx="${W - 2}" ry="15"${fs('#b57d26')}/>`;
    // ביצים זוהרות
    const eggs = lv >= 2 ? [[-44, -40, 11, '#ffb0d0'], [44, -40, 11, '#c9b0ff'], [-24, -48, 14, '#ffd0e8'], [24, -48, 14, '#b8f2ff'], [0, -56, 16, lv >= 3 ? GOLD : '#fff3a0']]
      : [[-24, -46, 14, '#ffd0e8'], [24, -46, 14, '#b8f2ff'], [0, -54, 16, '#fff3a0']];
    if (!ghost()) s += `<g class="isl-eggglow"><ellipse cx="0" cy="-52" rx="${W}" ry="34" fill="url(#${U}eg)"/></g>`;
    for (const [x, y, r, c] of eggs) {
      s += `<path d="M${x} ${y - r * 1.3}C${x + r} ${y - r * 1.3} ${x + r} ${y + r * .7} ${x} ${y + r * .7}C${x - r} ${y + r * .7} ${x - r} ${y - r * 1.3} ${x} ${y - r * 1.3}Z"${fs(c, 2.6)}/>`;
      s += `<circle cx="${x + r * .3}" cy="${y - r * .2}" r="${r * .17}"${fl('#ff8ab8')} opacity=".7"/><circle cx="${x - r * .35}" cy="${y + r * .15}" r="${r * .13}"${fl('#7ad0ff')} opacity=".7"/>`
        + shine(`M${x - r * .5} ${y - r * .5}Q${x - r * .45} ${y - r * .9} ${x - r * .15} ${y - r * 1.05}`, 2.2);
    }
    if (lv >= 3 && !ghost()) s += star4(0, -80, 6, '#fff6c8') + star4(16, -74, 4, '#fff6c8');
    // הקן – החלק הקדמי עם קש
    s += `<path d="M${-W - 6} -40Q${-W} 0 0 -2Q${W} 0 ${W + 6} -40Q0 -26 ${-W - 6} -40Z"${fs('#e0aa4e')}/>`;
    let st = '';
    for (let x = -W + 6; x < W - 2; x += 13) st += `M${x} ${-30 + Math.abs(x) * .12}q6 -6 12 -2`;
    s += line(st, 2.2, '#a8701e') + line(`M${-W + 10} -16q16 6 30 2M${W - 40} -14q14 4 28 -4M-14 -10q12 4 26 0`, 2, '#a8701e');
    s += line(`M${-W - 4} -40l-8 -6M${W + 4} -40l9 -5M${-W + 14} -36l-4 -10`, 2.6, '#b57d26');
    s += shine(`M${-W + 2} -32Q${-W + 12} -14 ${-W + 30} -10`, 2.5);
    // גגון מפוספס
    s += awning(-W - 8, W + 8, -114, 14, '#3fc4b8', '#fff', lv >= 2 ? 10 : 8);
    s += `<path d="M${-W - 10} -114L0 -142L${W + 10} -114Z"${fs('#3fc4b8')}/>` + shade(`M0 -140L${W + 8} -115H0Z`) + shine(`M${-W + 4} -118L-16 -134`, 2.5);
    if (lv >= 2) s += flag(0, -142, 18, '#ff8ab8', 20);
    if (lv >= 3) s += goldStar(0, -168, 9) + lamp(-W - 18, 0, 46) + lamp(W + 18, 0, 46);
    if (lv >= 2) s += `<rect x="${W - 2}" y="-18" width="26" height="18" rx="4"${fs('#ffd36b', 2.6)}/>` + line(`M${W + 2} -12h18M${W + 2} -6h18`, 1.8, '#c9932a');
    return s;
  },

  tower(lv) {
    const top = lv >= 2 ? -132 : -100;
    let s = shadow(42, 10);
    s += `<path d="M-30 0L-26 ${top}H26L30 0Z"${fs('#b8c1dc')}/>` + shade(`M10 0L12 ${top}H26L30 0Z`, .14);
    let st = '';
    for (let y = -14, r = 0; y > top + 6; y -= 14, r++) st += `M-28 ${y}H28` + (r % 2 ? `M-8 ${y}v-14M14 ${y}v-14` : `M-18 ${y}v-14M4 ${y}v-14M22 ${y}v-14`);
    s += line(st, 1.6, '#8890b5', ' opacity=".7"');
    s += `<path d="M-11 0V-24A11 11 0 0 1 11 -24V0Z"${fs('#7a4a26')}/>` + line('M0 -34V0', 1.6);
    s += win(-6, -72, 12, 20, false);
    if (lv >= 2) s += win(-6, -108, 12, 20, false);
    // קרנלציה
    const cy = top;
    if (lv < 3) {
      s += `<path d="M-36 ${cy + 4}V${cy - 14}H36V${cy + 4}Z"${fs('#c9d0e6')}/>`;
      for (let i = 0; i < 5; i++) s += `<rect x="${-36 + i * 16}" y="${cy - 26}" width="10" height="13"${fs('#c9d0e6', 2.6)}/>`;
      s += shine(`M-32 ${cy - 4}H-12`, 2.4);
      s += flag(0, cy - 14, 40, '#ff5a4e', 30);
      if (lv >= 2) s += flag(-31, cy - 26, 16, '#ffd23f', 16) + flag(33, cy - 26, 16, '#5fc8ff', 16);
    } else {
      s += `<path d="M-36 ${cy + 4}V${cy - 12}H36V${cy + 4}Z"${fs('#c9d0e6')}/>` + line(`M-36 ${cy - 4}H36`, 3, GOLD);
      s += `<path d="M-40 ${cy - 12}L0 ${cy - 66}L40 ${cy - 12}Z"${fs('#5a6bff')}/>` + shade(`M0 ${cy - 64}L38 ${cy - 13}H8Z`) + shine(`M-28 ${cy - 18}L-8 ${cy - 46}`, 2.5);
      s += line(`M-40 ${cy - 12}H40`, 4, GOLD) + flag(0, cy - 64, 22, '#ff5a4e', 26);
      // באנר תלוי
      s += `<path d="M-20 ${cy + 6}H20V${cy + 58}L0 ${cy + 48}L-20 ${cy + 58}Z"${fs('#b06bff', 2.6)}/>` + goldStar(0, cy + 26, 9);
      s += lamp(-38, 0, 30) + lamp(38, 0, 30);
    }
    return s;
  },

  bakery(lv) {
    const wt = lv >= 2 ? -122 : -80;
    let s = shadow(64, 11);
    // ארובה ועשן
    s += `<path d="M24 ${wt - 8}V${wt - 34}H40V${wt - 8}Z"${fs('#c46a4a')}/><rect x="20" y="${wt - 40}" width="24" height="9" rx="2"${fs('#a3503a')}/>`;
    if (!ghost()) s += `<g class="isl-smoke"><circle cx="32" cy="${wt - 50}" r="8"/><circle cx="38" cy="${wt - 52}" r="6"/></g>`;
    s += `<path d="M-50 0V-80H50V0Z"${fs('#ffd9a0')}/>` + shade('M-49 -80H49V-72H-49Z');
    if (lv >= 2) {
      s += `<path d="M-42 -80V-122H42V-80Z"${fs('#ffc4d6')}/>` + shade('M20 -80V-122H42V-80Z', .08) + win(-32, -112, 18, 20) + win(14, -112, 18, 20);
      s += `<rect x="-34" y="-91" width="22" height="6" rx="2"${fs('#a35a2c', 2)}/><rect x="12" y="-91" width="22" height="6" rx="2"${fs('#a35a2c', 2)}/>` + flowers([[-29, -93], [-23, -94], [-17, -93], [17, -93], [23, -94], [29, -93]]);
    }
    // גג
    const rw = lv >= 2 ? 52 : 60;
    s += `<path d="M${-rw} ${wt + 4}L${-rw + 14} ${wt - 24}H${rw - 14}L${rw} ${wt + 4}Z"${fs('#b5653a')}/>`
      + line(`M${-rw + 6} ${wt - 6}H${rw - 6}M${-rw + 10} ${wt - 15}H${rw - 10}`, 1.8, '#7a3a1e') + shine(`M${-rw + 10} ${wt - 2}L${-rw + 18} ${wt - 18}`, 2.4);
    if (lv >= 3) { // בייגלה ענק מוזהב על הגג
      s += `<g transform="translate(0 ${wt - 38})"><path d="M-14 8C-30 -6 -16 -22 0 -8C16 -22 30 -6 14 8C6 14 -6 14 -14 8Z" fill="none"${sk(10)}/><path d="M-14 8C-30 -6 -16 -22 0 -8C16 -22 30 -6 14 8C6 14 -6 14 -14 8Z" fill="none" stroke="${C(GOLD)}" stroke-width="5.5"/><path d="M-10 6L8 -6M10 6L-8 -6" stroke="${C(GOLD2)}" stroke-width="4"/></g>`;
    }
    // חלון ראווה עם לחמים
    s += `<rect x="-42" y="-50" width="44" height="34" rx="3" fill="${night() ? LIT : C('#bff0ff')}"${sk(2.6)}/>` + glowAt(-20, -34, 34);
    s += `<rect x="-42" y="-22" width="44" height="6"${fs('#a35a2c', 2)}/>`;
    s += `<ellipse cx="-31" cy="-27" rx="8" ry="5"${fs('#d98a3a', 2)}/><ellipse cx="-12" cy="-28" rx="10" ry="6"${fs('#c9752a', 2)}/><path d="M-34 -29l3 -3M-15 -30l3 -3M-10 -30l3 -3" stroke="#fff3d0" stroke-width="1.5"/>`;
    s += awning(-48, 48, -64, 10, '#ff5a4e', '#fff', 8);
    // דלת
    s += `<path d="M12 0V-40H36V0Z"${fs('#7a3fe0')}/>` + win(18, -36, 12, 12, false) + `<circle cx="31" cy="-18" r="2" fill="${OL()}"/>`;
    // שלט לחם
    const sc = lv >= 3 ? GOLD : '#fff1d6';
    s += line('M50 -70H66', 3.4) + line('M58 -70V-64M58 -70V-64', 2);
    s += `<circle cx="66" cy="-52" r="15"${fs(sc, 3)}/><path d="M55 -48Q66 -62 78 -56Q74 -48 60 -44Q54 -44 55 -48Z"${fs('#d98a3a', 2.2)}/><path d="M61 -50l3 -4M66 -53l3 -4M71 -55l3 -3" stroke="#fff3d0" stroke-width="1.6" stroke-linecap="round"/>`;
    s += line('M66 -70V-67', 2.4);
    if (lv >= 3) s += bulbs(-48, -66, 48, -66, 3, 8) + lamp(-60, 0, 28);
    return s;
  },

  library(lv) {
    let s = shadow(lv >= 2 ? 92 : 72, 11);
    if (lv >= 2) { // אגפים
      for (const sg of [-1, 1]) {
        const x0 = sg < 0 ? -92 : 58;
        s += `<path d="M${x0} -14V-62H${x0 + 34}V-14Z"${fs('#ffe9c8')}/><rect x="${x0 - 3}" y="-70" width="40" height="9" rx="2"${fs('#fff6e6', 2.6)}/>` + win(x0 + 9, -52, 16, 22);
      }
    }
    if (lv >= 2) { // כיפה
      s += `<path d="M-34 -126A34 34 0 0 1 34 -126Z"${fs(lv >= 3 ? GOLD : '#5fc8ff')}/>` + shine('M-24 -134Q-18 -150 -4 -156', 2.6)
        + line('M-12 -126Q-12 -150 0 -160M12 -126Q12 -150 0 -160', 2, lv >= 3 ? GOLD2 : '#2f8fd0') + `<circle cx="0" cy="-163" r="4"${fs(GOLD, 2)}/>`;
    }
    // מדרגות
    s += `<rect x="-70" y="-10" width="140" height="10" rx="2"${fs('#e3dcf2', 2.6)}/><rect x="-62" y="-18" width="124" height="9" rx="2"${fs('#efe9fb', 2.6)}/>`;
    s += `<path d="M-58 -18V-84H58V-18Z"${fs('#ffdfa8')}/>` + shade('M-58 -84H58V-76H-58Z');
    s += `<path d="M-13 -18V-44A13 13 0 0 1 13 -44V-18Z"${fs('#7a3fe0')}/>`;
    for (const x of [-48, -26, 26, 48]) {
      s += `<rect x="${x - 6}" y="-80" width="12" height="62"${fs('#fff6e6', 2.6)}/>` + line(`M${x - 1} -76V-22`, 1.4, '#cfc4e0');
      s += `<rect x="${x - 9}" y="-84" width="18" height="6" rx="1.5"${fs('#fff6e6', 2.2)}/>`;
    }
    if (lv >= 3) { // באנרים בין העמודים
      for (const x of [-37, 37]) s += `<path d="M${x - 6} -76H${x + 6}V-46L${x} -50L${x - 6} -46Z"${fs('#ff5a4e', 2.2)}/>` + line(`M${x - 6} -72H${x + 6}`, 1.8, GOLD);
    }
    s += `<rect x="-66" y="-96" width="132" height="13" rx="2"${fs('#fff6e6')}/>`;
    s += `<path d="M-70 -96L0 -128L70 -96Z"${fs(lv >= 3 ? '#ffe39a' : '#ffe9c8')}/>` + shine('M-52 -100L-20 -114', 2.5);
    if (lv >= 3) s += line('M-70 -96L0 -128L70 -96', 3.5, GOLD);
    // שלט ספר גדול
    const bc = lv >= 3 ? GOLD : '#3d8bff';
    s += `<g transform="translate(0 -114)"><path d="M0 -6C-10 -14 -24 -14 -34 -10V12C-24 8 -10 8 0 16C10 8 24 8 34 12V-10C24 -14 10 -14 0 -6Z" transform="translate(0 3)"${fs(bc, 2.6)}/>`
      + `<path d="M0 -6C-10 -14 -24 -14 -32 -10V10C-24 6 -10 6 0 14C10 6 24 6 32 10V-10C24 -14 10 -14 0 -6Z"${fs('#fffaf0', 2.6)}/>${line('M0 -6V14', 2)}`
      + line('M-26 -4q10 -3 20 1M-26 2q10 -3 20 1M6 -3q10 -4 20 -1M6 3q10 -4 20 -1', 1.6, '#b08a4a') + `</g>`;
    if (lv >= 3) s += lamp(-80, 0, 40) + lamp(80, 0, 40);
    return s;
  },

  harbor(lv) {
    let s = '';
    // מגדלור (רמה 3)
    if (lv >= 3) {
      s += `<path d="M-30 -26L-24 -128H4L10 -26Z"${fs('#fff6f0')}/>`;
      s += `<path d="M-28.4 -52L-27.4 -70H7.4L8.4 -52Z"${fl('#ff5a4e')}/><path d="M-26.2 -92L-25.4 -108H5.4L6.2 -92Z"${fl('#ff5a4e')}/>`;
      s += `<path d="M-30 -26L-24 -128H4L10 -26Z" fill="none"${sk(3)}/>` + shade('M0 -26L-2 -128H4L10 -26Z', .12);
      s += `<rect x="-30" y="-134" width="40" height="8" rx="2"${fs('#5a6bff', 2.6)}/>` + glowAt(-10, -146, 44);
      s += `<rect x="-22" y="-154" width="24" height="20" rx="3" fill="${night() ? LIT : C('#fff3b0')}"${sk(2.6)}/>`;
      s += `<path d="M-26 -154L-10 -170L6 -154Z"${fs(GOLD, 2.6)}/>` + `<circle cx="-10" cy="-173" r="3.5"${fs(GOLD, 2)}/>`;
    }
    // סככה (רמה 2+)
    if (lv >= 2) {
      s += `<path d="M-80 -26V-64H-38V-26Z"${fs('#5fc8ff')}/>` + line('M-74 -64V-26M-66 -64V-26M-58 -64V-26M-50 -64V-26M-42 -64V-26', 1.4, '#2f8fd0') + `<rect x="-70" y="-50" width="22" height="24"${fs('#7a4a26', 2.4)}/>`;
      s += `<path d="M-86 -62L-59 -84L-32 -62Z"${fs('#ff5a4e')}/>` + shine('M-76 -66L-62 -78', 2.4);
    }
    // עמודים ורציף
    for (const x of [-70, -38, -6]) s += `<rect x="${x - 4}" y="-14" width="8" height="18" rx="2"${fs('#7a4a26', 2.4)}/>` + (ghost() ? '' : water(x - 12, x + 12, 4));
    s += `<path d="M-84 -26H14V-12H-84Z"${fs('#d09155')}/>` + shade('M-84 -16H14V-12H-84Z', .2);
    let pl = '';
    for (let x = -72; x < 14; x += 14) pl += `M${x} -25V-17`;
    s += line(pl, 1.6, '#8a5a2e', ' opacity=".6"');
    // ארגזים וחבל
    s += `<rect x="${lv >= 2 ? -30 : -74}" y="-44" width="18" height="18" rx="2"${fs('#e0a35a', 2.4)}/>` + line(`M${lv >= 2 ? -30 : -74} -44l18 18M${lv >= 2 ? -12 : -56} -44l-18 18`, 1.6, '#8a5a2e');
    s += `<rect x="4" y="-36" width="8" height="10" rx="2"${fs('#4a3a5a', 2)}/>`;
    // סירה עם מפרש
    s += `<g class="isl-bob">`;
    const hc = lv >= 3 ? '#3d8bff' : '#ff5a4e';
    s += `<path d="M48 -26V-108"${sk(3.4)}/>`;
    s += `<path d="M51 -104V-34H86Q72 -70 51 -104Z"${fs('#fff')}/>` + line('M51 -60H72', 4, lv >= 2 ? '#5fc8ff' : '#ff8ab8');
    if (lv >= 2) s += `<path d="M45 -98V-34H22Q30 -70 45 -98Z"${fs('#fff6e0')}/>`;
    s += `<path d="M48 -108l18 5l-18 5Z"${fs(lv >= 3 ? GOLD : '#ffd23f', 2)}/>`;
    s += `<path d="M14 -28H88L78 -8Q50 0 24 -8Z"${fs(hc)}/>` + line('M20 -20H84', 2.4, '#fff') + shine('M24 -24H40', 2);
    if (lv >= 3) s += line('M14 -28H88', 3, GOLD);
    s += (ghost() ? '' : water(28, 52, -4) + water(60, 84, -3)) + `</g>`;
    return s;
  },

  observatory(lv) {
    const bt = lv >= 2 ? -74 : -52;
    let s = shadow(lv >= 2 ? 72 : 54, 10);
    if (lv >= 2) s += `<path d="M38 0V-40H74V0Z"${fs('#d9d0f5')}/><rect x="34" y="-48" width="44" height="9" rx="2"${fs('#b06bff', 2.6)}/>` + win(48, -32, 16, 16);
    s += `<path d="M-46 0V${bt}H46V0Z"${fs('#ece6ff')}/>` + shade(`M18 0V${bt}H46V0Z`, .1);
    let st = '';
    for (let y = -13, r = 0; y > bt + 4; y -= 13, r++) st += `M-44 ${y}H44` + (r % 2 ? 'M-22 ' + y + 'v-13M10 ' + y + 'v-13' : 'M-34 ' + y + 'v-13M-4 ' + y + 'v-13M26 ' + y + 'v-13');
    s += line(st, 1.4, '#b9b0d8', ' opacity=".8"');
    s += `<path d="M-11 0V-24A11 11 0 0 1 11 -24V0Z"${fs('#5a6bff')}/>`;
    if (lv >= 2) s += win(-36, -62, 14, 14) + win(22, -62, 14, 14);
    s += `<rect x="-50" y="${bt - 6}" width="100" height="9" rx="2"${fs(lv >= 3 ? GOLD : '#b06bff', 2.6)}/>`;
    // טלסקופ
    s += `<g transform="rotate(-38 6 ${bt - 34})"><rect x="0" y="${bt - 92}" width="14" height="60" rx="4"${fs(lv >= 3 ? GOLD : '#e0a23c', 2.6)}/><rect x="-3" y="${bt - 96}" width="20" height="10" rx="3"${fs('#6a4a8a', 2.4)}/>`
      + glowAt(7, bt - 96, 18) + `<ellipse cx="7" cy="${bt - 96}" rx="9" ry="3" fill="${night() || lv >= 3 ? '#bff3ff' : C('#8fe3ff')}"${sk(1.6)}/></g>`;
    // כיפה
    s += `<path d="M-44 ${bt - 6}A44 44 0 0 1 44 ${bt - 6}Z"${fs('#5a6bff')}/>` + shade(`M14 ${bt - 46}A44 44 0 0 1 44 ${bt - 6}H22Z`, .14);
    s += `<path d="M-4 ${bt - 6}V${bt - 46}Q0 ${bt - 50} 14 ${bt - 46}V${bt - 6}Z"${fs('#2a2060', 2.4)}/>`;
    if (lv >= 3) s += line(`M-30 ${bt - 6}Q-30 ${bt - 36} -12 ${bt - 46}M30 ${bt - 6}Q34 ${bt - 26} 24 ${bt - 38}`, 2.6, GOLD) + `<circle cx="-26" cy="${bt - 50}" r="4"${fs(GOLD, 2)}/>`;
    s += shine(`M-34 ${bt - 16}Q-30 ${bt - 34} -16 ${bt - 42}`, 2.6);
    if (lv >= 2) s += flag(-24, bt - 42, 22, '#ffd23f', 18);
    if (!ghost()) s += star4(-50, bt - 54, 6, night() ? '#fff6c8' : '#fff') + star4(58, bt - 62, 5, night() ? '#fff6c8' : '#fff');
    if (lv >= 3) s += (ghost() ? '' : `<g class="isl-twinkle">${star4(40, bt - 92, 8, GOLD)}${star4(-60, bt - 30, 5, GOLD)}</g>`) + lamp(-58, 0, 28);
    return s;
  },

  garden(lv) {
    let s = shadow(70, 12);
    if (lv >= 3) { // קשת ורדים
      s += `<path d="M-64 -8V-70A64 58 0 0 1 64 -70V-8" fill="none"${sk(9)}/><path d="M-64 -8V-70A64 58 0 0 1 64 -70V-8" fill="none" stroke="${C('#3fae4a')}" stroke-width="5"/>`;
      const pts = [];
      for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; pts.push([n1(64 * Math.cos(a)), n1(-70 + 58 * Math.sin(a))]); }
      pts.push([-64, -40], [64, -40], [-64, -20], [64, -22]);
      s += flowers(pts);
    }
    if (lv >= 2) s += bush(-74, 0, 16, '#3fae4a') + bush(74, 0, 16, '#3fae4a') + flowers([[-80, -18], [-68, -24], [70, -22], [82, -16]]);
    // אגן
    s += `<ellipse cx="0" cy="-12" rx="56" ry="15"${fs('#c9d3ea')}/><ellipse cx="0" cy="-15" rx="46" ry="10" fill="${C('#5fd3ff')}"${sk(2.2)}/>`;
    s += shine('M-30 -18q10 -4 20 -4', 2);
    s += `<path d="M-56 -12V-2Q0 14 56 -2V-12Q0 4 -56 -12Z"${fs('#aeb9d6')}/>`;
    // עמוד וקערות
    const ct = lv >= 2 ? -84 : -56;
    s += `<rect x="-6" y="${ct}" width="12" height="${-ct - 14}"${fs('#d9e0f2', 2.6)}/>`;
    s += `<path d="M-24 -54Q0 -38 24 -54Z"${fs('#c9d3ea', 2.6)}/>`;
    if (lv >= 2) s += `<path d="M-15 -82Q0 -70 15 -82Z"${fs('#c9d3ea', 2.6)}/>`;
    // קשתות מים
    if (!ghost()) {
      const wt = lv >= 2 ? -86 : -58;
      s += `<g class="isl-fount"><path d="M0 ${wt}Q-30 ${wt - 22} -40 -16M0 ${wt}Q30 ${wt - 22} 40 -16M0 ${wt}Q-12 ${wt - 18} -20 -52M0 ${wt}Q12 ${wt - 18} 20 -52"/></g>`;
      s += `<path d="M0 ${wt}V${wt - 12}" stroke="#bff3ff" stroke-width="5" stroke-linecap="round"/>`;
    }
    if (lv >= 3) s += goldStar(0, (lv >= 2 ? -84 : -56) - 26, 10);
    s += flowers([[-50, -2], [-40, 4], [-28, 7], [28, 7], [40, 4], [50, -2]]);
    if (lv >= 3) s += lamp(-88, 4, 34) + lamp(88, 4, 34);
    return s;
  },
};

/* גובה וחצי־רוחב משוערים לכל רמה – לבועות, לבוץ ולאזור הלחיצה */
const H = { home: [124, 124, 152], arcade: [138, 146, 148], hatchery: [146, 162, 178], tower: [156, 188, 202], bakery: [124, 164, 168], library: [134, 166, 166], harbor: [110, 110, 174], observatory: [100, 122, 126], garden: [78, 106, 112] };
const W = { home: 64, arcade: 80, hatchery: 66, tower: 40, bakery: 58, library: 70, harbor: 76, observatory: 50, garden: 60 };
const WATER = { arcade: 1, harbor: 1 };

/** plot ids in build order; positions are in the 1000×620 scene coordinate space, (x,y) = bottom-center of the building footprint */
export const PLOTS = {
  home: { x: 440, y: 340 },
  arcade: { x: 150, y: 586 },
  hatchery: { x: 296, y: 476 },
  tower: { x: 236, y: 282 },
  bakery: { x: 744, y: 496 },
  library: { x: 806, y: 300 },
  harbor: { x: 868, y: 592 },
  observatory: { x: 606, y: 198 },
  garden: { x: 580, y: 450 },
};
const ORDER = Object.keys(PLOTS);
const scaleAt = y => Math.round((.9 + (y - 190) / 400 * .26) * 100) / 100;

/* ───────── שכבות־על: בוץ, בועות, פטיש, "?" ───────── */
function goo(h, w) {
  const t = -h - 8, m = t + Math.min(h * .6, 78), L = -w - 6, R = w + 6;
  const d = `M${L} ${m}C${L - 6} ${t + 26} ${L * .6} ${t} 0 ${t}C${R * .6} ${t} ${R + 6} ${t + 26} ${R} ${m}`
    + `Q${R - 4} ${m + 8} ${R * .7} ${m + 2}Q${R * .62} ${m + 30} ${R * .5} ${m + 4}Q${R * .3} ${m - 4} ${R * .08} ${m + 4}Q0 ${m + 44} ${L * .12} ${m + 6}`
    + `Q${L * .35} ${m - 4} ${L * .55} ${m + 2}Q${L * .66} ${m + 24} ${L * .78} ${m + 4}Q${L * .9} ${m - 2} ${L} ${m}Z`;
  const ey = t + Math.min(h * .3, 36);
  return `<g class="isl-goo"><path d="${d}" fill="#8f8aa3" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="#000" opacity=".08" transform="translate(0 4)"/>`
    + `<path d="M${L * .7} ${t + 18}Q${L * .45} ${t + 6} ${L * .15} ${t + 6}" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".55"/>`
    + `<circle cx="${R * .62}" cy="${t + 12}" r="4" fill="#fff" opacity=".45"/><circle cx="${R * .5}" cy="${m + 12}" r="3" fill="#8f8aa3" stroke="${O}" stroke-width="2"/>`
    + `<g class="isl-blink"><ellipse cx="-15" cy="${ey}" rx="10" ry="12" fill="#fff" stroke="${O}" stroke-width="2.6"/><ellipse cx="15" cy="${ey}" rx="10" ry="12" fill="#fff" stroke="${O}" stroke-width="2.6"/>`
    + `<circle cx="-10" cy="${ey + 2}" r="5.4" fill="${O}"/><circle cx="20" cy="${ey + 2}" r="5.4" fill="${O}"/><circle cx="-8" cy="${ey}" r="1.8" fill="#fff"/><circle cx="22" cy="${ey}" r="1.8" fill="#fff"/></g>`
    + `<path d="M-25 ${ey - 15}Q-16 ${ey - 24} -6 ${ey - 17}M7 ${ey - 14}L24 ${ey - 17}" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    + `<path d="M3 ${ey + 20}q4 9 10 1" fill="#ff7aa8" stroke="${O}" stroke-width="2.2"/><path d="M-10 ${ey + 16}Q4 ${ey + 25} 18 ${ey + 15}" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-24" cy="${ey + 12}" rx="5" ry="3" fill="#ff9ec0" opacity=".6"/><ellipse cx="27" cy="${ey + 12}" rx="5" ry="3" fill="#ff9ec0" opacity=".6"/></g>`;
}
function crumbs(w, dy = 0) {
  let s = '';
  const pts = dy ? [[-w * .8, -4, 20], [-w * .45, 2, -30], [-w * .1, -3, 40]] : [[-w * .9, 4, 20], [-w * .6, 12, -30], [w * .75, 8, 40], [w * .45, 14, -10], [w * 1.05, -2, 70]];
  for (const [x, y, a] of pts) s += `<g transform="translate(${n1(x)} ${y + dy}) rotate(${a})"><path d="M-7 -3Q-8 -6 -3 -5Q0 -7 4 -5Q8 -5 7 -1Q8 3 3 3Q0 5 -4 3Q-8 3 -7 -3Z" fill="#e8c9d4" stroke="#9a8aa8" stroke-width="1.6"/></g>`;
  return s;
}
function qBadge(y) {
  return `<g class="isl-q"><g transform="translate(0 ${y})"><circle r="17" fill="#fff" stroke="#8f86a6" stroke-width="3" stroke-dasharray="5 4"/>`
    + `<path d="M-5.5 -4.5a5.6 5.6 0 1 1 8 5c-1.6.9-2.5 1.8-2.5 3.6v.8" fill="none" stroke="#7a3fe0" stroke-width="4.2" stroke-linecap="round"/><circle cx="0" cy="11" r="2.6" fill="#7a3fe0"/>`
    + star4(18, -14, 7, '#ffd23f') + star4(-19, 10, 4.5, '#fff6c8') + `</g></g>`;
}
function hammer(x, y) {
  return `<g class="isl-hammer"><g transform="translate(${x} ${y})"><circle r="22" fill="${GOLD}" stroke="${O}" stroke-width="3.4"/>`
    + `<g transform="rotate(-40)"><rect x="-3.5" y="-6" width="7" height="22" rx="3" fill="#a35a2c" stroke="${O}" stroke-width="2.6"/><rect x="-12" y="-14" width="24" height="10" rx="3" fill="#b9c3d3" stroke="${O}" stroke-width="2.6"/></g>`
    + `<path d="M-12 -10a14 14 0 0 1 8 -6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g></g>`;
}
function readyBubble(x, y, e) {
  return `<g class="isl-ready"><g transform="translate(${x} ${y})"><path d="M-6 20L0 30L6 20Z" fill="#fff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
    + `<circle r="23" fill="#fff" stroke="${GOLD}" stroke-width="7"/><circle r="26.5" fill="none" stroke="${O}" stroke-width="3"/><circle r="19.5" fill="none" stroke="${O}" stroke-width="1.6" opacity=".35"/>`
    + `<text y="1" font-size="24" text-anchor="middle" dominant-baseline="central">${e}</text>`
    + `<path d="M-14 -12a17 17 0 0 1 9 -7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>${star4(24, -22, 6, '#fff6c8')}</g></g>`;
}
function reqBubble(x, y) {
  return `<g class="isl-req"><g transform="translate(${x} ${y})"><path d="M-17 -22H17Q25 -22 25 -14V6Q25 14 17 14H6L-2 24L-3 14H-17Q-25 14 -25 6V-14Q-25 -22 -17 -22Z" fill="#ff9f1a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
    + `<rect x="-3.5" y="-16" width="7" height="17" rx="3.5" fill="#fff"/><circle cx="0" cy="7.5" r="3.8" fill="#fff"/><path d="M-19 -14q2 -4 7 -4" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/></g></g>`;
}

/* ───────── נוף: עצי דקל, שיחים, סלעים ───────── */
function palm(x, y, s = 1, flip = false) {
  const k = flip ? -1 : 1;
  let p = `<g transform="translate(${x} ${y}) scale(${n1(s * k)} ${s})"><ellipse cx="6" cy="0" rx="20" ry="5" fill="#1a0f2a" opacity=".2"/>`;
  p += `<path d="M-4 0Q-2 -40 12 -78L20 -76Q8 -40 6 0Z"${fs('#b0743c', 2.8)}/>` + line('M-2 -14h8M-1 -28h9M2 -42h9M5 -56h9M9 -68h8', 1.6, '#7a4a26');
  const lv = [['M16 -78Q-8 -92 -30 -70Q-8 -80 16 -74Z'], ['M16 -78Q40 -96 60 -72Q38 -82 16 -74Z'], ['M16 -78Q0 -108 -22 -102Q-2 -96 14 -74Z'], ['M16 -78Q34 -110 54 -98Q32 -96 18 -74Z'], ['M16 -78Q6 -70 -12 -48Q10 -62 18 -74Z'], ['M16 -78Q30 -68 40 -46Q24 -64 14 -74Z']];
  for (const [d] of lv) p += `<path d="${d}"${fs('#3fbf55', 2.4)}/>`;
  p += `<circle cx="12" cy="-72" r="5"${fs('#8a5a2e', 2)}/><circle cx="21" cy="-71" r="5"${fs('#8a5a2e', 2)}/>`;
  p += shine('M-20 -76Q-4 -86 10 -80', 2) + `</g>`;
  return p;
}
function rock(x, y, r) {
  return `<path d="M${x - r} ${y}Q${x - r} ${y - r * .9} ${x - r * .2} ${y - r}Q${x + r} ${y - r * .9} ${x + r} ${y}Z"${fs('#a9a4c4', 2.4)}/>` + shine(`M${x - r * .6} ${y - r * .55}q${r * .2} ${-r * .3} ${r * .5} ${-r * .3}`, 2);
}
function tuft(x, y) { return `M${x - 5} ${y}l2 -7M${x} ${y}v-9M${x + 5} ${y}l-2 -7`; }

function blob(cx, cy, rx, ry, n = 30) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + .03 * Math.sin(3 * a + 1.3) + .022 * Math.sin(5 * a + 2.1) + .016 * Math.sin(8 * a + .4);
    p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  let d = `M${n1(p[0][0])} ${n1(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], a = p[i], b = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${n1(a[0] + (b[0] - p0[0]) / 6)} ${n1(a[1] + (b[1] - p0[1]) / 6)} ${n1(b[0] - (p3[0] - a[0]) / 6)} ${n1(b[1] - (p3[1] - a[1]) / 6)} ${n1(b[0])} ${n1(b[1])}`;
  }
  return d + 'Z';
}

function defs(night) {
  return `<radialGradient id="${U}lg"><stop offset="0" stop-color="${LIT}" stop-opacity=".75"/><stop offset=".45" stop-color="${LIT}" stop-opacity=".25"/><stop offset="1" stop-color="${LIT}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${U}eg"><stop offset="0" stop-color="#fff6b0" stop-opacity="${night ? .9 : .7}"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></radialGradient>`
    + `<g id="${U}f"><circle cx="-3" cy="0" r="3"/><circle cx="3" cy="0" r="3"/><circle cx="0" cy="-3" r="3"/><circle cx="0" cy="3" r="3"/><circle r="1.8" fill="${C('#ffe14d')}"/></g>`
    + `<radialGradient id="${U}ng"><stop offset="0" stop-color="#ffe066" stop-opacity=".95"/><stop offset=".6" stop-color="#ffd23f" stop-opacity=".45"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>`;
}

function drawBuilding(id, lv, mode) {
  const prev = MODE; MODE = mode;
  const s = `<g${wrapAttrs()}>${B[id](lv)}</g>`;
  MODE = prev;
  return s;
}

/** full scene */
export function islandSVG(st = {}) {
  const N = !!st.night, built = st.built || {}, ready = st.ready || {}, req = st.req || {};
  U = 'i' + Math.random().toString(36).slice(2, 7);
  MODE = N ? 'night' : 'day';
  const nb = ORDER.filter(k => built[k]).length;
  let s = `<svg viewBox="0 0 1000 620" class="isl-scene${N ? ' isl-night' : ''}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">`;
  s += `<defs>${defs(N)}
    <linearGradient id="${U}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N ? '#0b0a2a' : '#6cc8f5'}"/><stop offset="1" stop-color="${N ? '#3a2c70' : '#d4f2ff'}"/></linearGradient>
    <radialGradient id="${U}se" cx="50%" cy="62%" r="62%"><stop offset="0" stop-color="${N ? '#2b4a9a' : '#4fe0ee'}"/><stop offset=".55" stop-color="${N ? '#1e2c74' : '#22b2e4'}"/><stop offset="1" stop-color="${N ? '#121648' : '#1a74c8'}"/></radialGradient>
    <linearGradient id="${U}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C('#93e05e')}"/><stop offset="1" stop-color="${C('#5cc44a')}"/></linearGradient>
    <linearGradient id="${U}hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C('#b4ef74')}"/><stop offset=".55" stop-color="${C('#98e164')}"/><stop offset="1" stop-color="${C('#8bdc5f')}" stop-opacity="0"/></linearGradient>
    <path id="${U}bl" d="${blob(0, 0, 100, 100)}" vector-effect="non-scaling-stroke"/>
    <radialGradient id="${U}vg" cx="50%" cy="55%" r="72%"><stop offset=".55" stop-color="#cfcade" stop-opacity="0"/><stop offset="1" stop-color="#cfcade" stop-opacity=".95"/></radialGradient>
  </defs>`;
  // שמיים
  s += `<rect width="1000" height="130" fill="url(#${U}sk)"/>`;
  if (N) {
    let seed = 11;
    const r = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const dots = ['', '', ''];
    for (let i = 0; i < 48; i++) dots[i % 3] += `M${(r() * 1000) | 0} ${(r() * 108) | 0}h0`;
    s += dots.map((d, i) => `<path d="${d}" stroke="#fff" stroke-width="${[2, 2.8, 3.6][i]}" stroke-linecap="round" opacity="${[.5, .7, .9][i]}"/>`).join('');
    s += `<g class="isl-twinkle">${star4(140, 40, 7)}${star4(470, 26, 5)}${star4(880, 70, 6)}</g>`;
    s += `<circle cx="860" cy="48" r="44" fill="url(#${U}lg)" opacity=".5"/><circle cx="860" cy="48" r="20" fill="#fdf3c4"/><circle cx="852" cy="43" r="4" fill="#efe2a8"/><circle cx="867" cy="55" r="3" fill="#efe2a8"/>`;
  } else {
    s += `<circle cx="880" cy="44" r="60" fill="url(#${U}lg)" opacity=".8"/><circle cx="880" cy="44" r="24" fill="#fff4b8" stroke="#ffd23f" stroke-width="4"/>`;
    const cloud = (x, y, k) => `<g class="isl-cloud" transform="translate(${x} ${y}) scale(${k})"><path d="M-40 10a14 14 0 0 1 10 -22a20 20 0 0 1 36 -6a16 16 0 0 1 30 12a12 12 0 0 1 4 16Z" fill="#fff" stroke="#b9dcf0" stroke-width="2.5"/></g>`;
    s += cloud(120, 54, 1.1) + cloud(420, 34, .8) + cloud(690, 70, .95);
  }
  // ים
  s += `<rect y="112" width="1000" height="508" fill="url(#${U}se)"/>`;
  s += `<path d="M0 112H1000" stroke="${N ? '#4a5aa8' : '#bff3ff'}" stroke-width="3" opacity=".7"/>`;
  // אי קטן באופק
  s += `<path d="M60 116Q90 96 130 116Z" fill="${C('#3fa38a')}" opacity=".7"/><path d="M930 116Q950 104 972 116Z" fill="${C('#3fa38a')}" opacity=".6"/>`;
  // גלים
  const wv = [[60, 180], [190, 150], [330, 140], [700, 138], [860, 170], [950, 240], [40, 300], [960, 380], [30, 470], [980, 520], [300, 600], [500, 608], [660, 604], [960, 610], [80, 610]];
  let wd = '';
  for (const [x, y] of wv) wd += `M${x - 16} ${y}q8 -6 16 0t16 0`;
  s += `<g class="isl-wave"><path d="${wd}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="${N ? .3 : .55}"/></g>`;
  s += `<g class="isl-twinkle">${star4(240, 130, 6, '#fff', .9)}${star4(980, 300, 5, '#fff', .8)}${star4(20, 380, 6, '#fff', .8)}${star4(560, 612, 5, '#fff', .8)}</g>`;
  // מים רדודים, קצף, חול
  const bl = (cx, cy, rx, ry, a) => `<use href="#${U}bl" transform="translate(${cx} ${cy}) scale(${rx / 100} ${ry / 100})" ${a}/>`;
  s += bl(500, 394, 488, 238, `fill="${N ? '#3a6ab0' : '#8ff0ea'}" opacity=".6"`);
  s += bl(500, 390, 471, 225, `class="isl-foam" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="18 12" opacity="${N ? .35 : .8}"`);
  s += bl(500, 392, 462, 216, `fill="${C('#f0c77c')}"`);
  s += bl(500, 386, 456, 212, `fill="${C('#ffe3a3')}" stroke="${O}" stroke-width="3"`);
  // דשא: צלע תחתונה ואז משטח
  s += bl(500, 387, 424, 190, `fill="${C('#3e9a3c')}"`);
  s += bl(500, 376, 424, 188, `fill="url(#${U}gr)" stroke="${O}" stroke-width="3"`);
  // גבעה למצפה הכוכבים
  s += `<path d="M418 300C446 250 500 192 560 180Q606 170 652 180C716 196 770 250 796 300Q606 262 418 300Z" fill="url(#${U}hl)"/>`;
  s += `<path d="M448 254C486 214 524 188 560 180Q606 170 652 180C694 190 734 216 768 256" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<path d="M690 196C724 214 750 236 768 256Q720 238 686 214Z" fill="${C('#3e9a3c')}" opacity=".35"/>`;
  s += `<path d="M520 196Q546 182 574 178" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="${N ? .2 : .6}"/>`;
  // שבילים מהגן לכל מגרש
  const hub = PLOTS.garden;
  let pathsOn = '', pathsOff = '';
  for (const k of ORDER) {
    if (k === 'garden') continue;
    const p = PLOTS[k], tx = p.x + (WATER[k] ? (k === 'arcade' ? 30 : -40) : 0), ty = p.y + (WATER[k] ? -40 : 4);
    const mx = (hub.x + tx) / 2 + (ty - hub.y) * .18, my = (hub.y + ty) / 2 - (tx - hub.x) * .08;
    const d = `M${hub.x} ${hub.y}Q${n1(mx)} ${n1(my)} ${tx} ${ty}`;
    if (built[k]) pathsOn += d; else pathsOff += d;
  }
  if (pathsOn) s += `<path d="${pathsOn}" stroke="${C('#c99a52')}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="${pathsOn}" stroke="${C('#f7dfa8')}" stroke-width="19" fill="none" stroke-linecap="round"/>`;
  if (pathsOff) s += `<path d="${pathsOff}" stroke="${C('#e9e2ef')}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="2 16" opacity=".85"/>`;
  // עשב
  const tf = [[120, 360], [170, 300], [330, 420], [470, 330], [480, 510], [600, 520], [700, 380], [880, 350], [900, 470], [360, 560], [640, 290], [740, 520], [300, 350], [140, 470]];
  s += `<path d="${tf.map(([x, y]) => tuft(x, y)).join('')}" stroke="${C('#3e9a3c')}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  s += flowers([[318, 380], [326, 386], [690, 352], [700, 346], [458, 548], [466, 553], [920, 420], [106, 400], [612, 560], [868, 516]]);
  // "העולם המחוק" – שוליים אפורים שנעלמים ככל שבונים
  const vo = n1(Math.max(0, .85 - nb * .1));
  if (vo > 0) s += `<rect width="1000" height="620" fill="url(#${U}vg)" opacity="${vo}" pointer-events="none"/>`;

  // אובייקטים לפי עומק
  const objs = [];
  const deco = [
    [96, 420, palm(96, 420, 1.05)], [912, 404, palm(912, 404, 1, true)], [334, 566, palm(334, 566, .95)], [690, 566, palm(690, 566, 1, true)],
    [482, 252, palm(482, 252, .8, true)], [150, 300, bush(150, 300, 14)], [905, 300, bush(905, 300, 13, '#3fae4a')],
    [520, 560, rock(520, 560, 10)], [72, 520, rock(72, 520, 12) + rock(90, 524, 7)], [960, 470, rock(960, 470, 9)], [372, 236, bush(372, 236, 12)],
  ];
  const wa = wrapAttrs();
  for (const [, y, d] of deco) objs.push([y, `<g${wa}>${d}</g>`]);
  const spots = [[470, 512], [614, 548], [420, 552], [684, 342], [180, 362], [556, 298]];
  (st.critters || []).slice(0, 6).forEach((c, i) => {
    const [x, y] = spots[i], sz = 54;
    const svg = String(c).replace(/^\s*<svg/, `<svg x="${x - sz / 2}" y="${y - sz + 4}" width="${sz}" height="${sz}"`);
    objs.push([y, `<g class="isl-critter isl-critter${i % 3}"><ellipse cx="${x}" cy="${y}" rx="18" ry="5" fill="#1a0f2a" opacity=".22"/>${svg}</g>`]);
  });
  (st.deco || []).forEach((d, i) => { const g = decoSVG(d.id, d.x, d.y, { night: N, scale: scaleAt(d.y) }); if (g) objs.push([d.y, `<g class="isl-deco" data-d="${i}">${g}</g>`]); });
  for (const k of ORDER) objs.push([PLOTS[k].y, plot(k, st, N)]);
  objs.sort((a, b) => a[0] - b[0]);
  s += objs.map(o => o[1]).join('');
  s += '</svg>';
  MODE = 'day';
  return s;
}

function plot(k, st, N) {
  const p = PLOTS[k], lv = st.built?.[k] ? Math.max(1, Math.min(3, st.built[k] | 0)) : 0;
  const sc = scaleAt(p.y), h = H[k][Math.max(0, lv - 1)], w = W[k];
  const isNext = st.next === k, smudge = st.smudge === k;
  let cls = 'isl-b' + (lv ? ' isl-built isl-lv' + lv : ' isl-ghost') + (isNext ? ' isl-next' : '') + (smudge ? ' isl-smudged' : '');
  let s = `<g class="${cls}" data-b="${k}" role="button" tabindex="0">`;
  // אזור לחיצה נדיב
  const hw = Math.max(w + 20, 66) * sc, ht = (h + 34) * sc;
  s += `<rect class="isl-hit" x="${n1(p.x - hw)}" y="${n1(p.y - ht)}" width="${n1(hw * 2)}" height="${n1(ht + 18 * sc)}" rx="18" fill="transparent"/>`;
  if (isNext) s += `<g class="isl-next-glow"><ellipse cx="${p.x}" cy="${p.y - 30 * sc}" rx="${n1((w + 40) * sc)}" ry="${n1((H[k][0] * .55 + 20) * sc)}" fill="url(#${U}ng)"/></g>`
    + `<ellipse class="isl-next-ring" cx="${p.x}" cy="${p.y}" rx="${n1((w + 22) * sc)}" ry="${n1(20 * sc)}" fill="none" stroke="#ffd23f" stroke-width="4" stroke-dasharray="12 9"/>`;
  s += `<g transform="translate(${p.x} ${p.y}) scale(${sc})"><g class="isl-lift">`;
  if (lv) {
    s += drawBuilding(k, lv, N ? 'night' : 'day');
    if (smudge) s += goo(h, w);
  } else {
    const gm = N ? 'ghostn' : 'ghost';
    if (!WATER[k]) s += `<ellipse cx="0" cy="0" rx="${w + 14}" ry="16" fill="${N ? '#5a5680' : '#e4dfee'}" stroke="${N ? '#7a74a6' : '#b3aac6'}" stroke-width="2.4" stroke-dasharray="7 6"/>`;
    GOL = isNext ? '#e59a0c' : '';
    s += `<g class="isl-ghostart" opacity="${isNext ? 1 : N ? .8 : .88}">${drawBuilding(k, 1, gm)}</g>` + crumbs(w, WATER[k] ? -26 : 0);
    GOL = '';
    if (smudge) s += goo(H[k][0], w);
    if (!isNext && !smudge) s += qBadge(-H[k][0] * .55);
  }
  s += `</g></g>`;
  // תגים מעל המבנה
  const top = p.y - h * sc - 26;
  const both = ready_(st, k) && st.req?.[k];
  if (ready_(st, k)) s += readyBubble(both ? p.x - 26 : p.x, n1(top), st.ready[k]);
  if (st.req?.[k]) s += reqBubble(both ? p.x + 30 : p.x, n1(top - (both ? 8 : 0)));
  if (isNext) s += hammer(lv && (ready_(st, k) || st.req?.[k]) ? p.x + w * sc + 10 : p.x, n1(lv && (ready_(st, k) || st.req?.[k]) ? p.y - h * sc * .5 : top));
  s += `</g>`;
  return s;
}
const ready_ = (st, k) => st.ready && st.ready[k];

/** one building alone for cards/popups */
export function buildingSVG(id, level = 1, o = {}) {
  if (!B[id]) return '<svg viewBox="0 0 200 200" aria-hidden="true"></svg>';
  U = 'b' + Math.random().toString(36).slice(2, 7);
  MODE = o.night ? 'night' : 'day';
  const lv = Math.max(0, Math.min(3, level | 0));
  const N = !!o.night, hmax = Math.max(...H[id]), wmax = W[id] + 30;
  const sc = n1(Math.min(1.12, 168 / hmax, 94 / wmax));
  let s = `<svg viewBox="0 0 200 200" class="isl-card${N ? ' isl-night' : ''}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs(N)}</defs>`;
  if (o.bg !== false) {
    s += WATER[id] ? `<ellipse cx="100" cy="186" rx="94" ry="14" fill="${N ? '#2b4a9a' : '#4fd0ee'}"/><path d="M14 186q8 -5 16 0t16 0M150 188q8 -5 16 0t16 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/><path d="M6 178Q40 170 70 178Z" fill="${N ? '#8a7a5a' : '#ffe3a3'}"/>`
      : `<ellipse cx="100" cy="184" rx="88" ry="13" fill="${N ? '#3a5a4a' : '#8fdc5e'}" stroke="${O}" stroke-width="2.4"/>`;
  }
  s += `<g transform="translate(100 ${WATER[id] ? 182 : 182}) scale(${sc})">`;
  if (lv) s += drawBuilding(id, lv, N ? 'night' : 'day') + (o.smudge ? goo(H[id][lv - 1], W[id]) : '');
  else s += `<g opacity=".88">${drawBuilding(id, 1, N ? 'ghostn' : 'ghost')}</g>` + crumbs(W[id], WATER[id] ? -26 : 0);
  s += `</g></svg>`;
  MODE = 'day';
  return s;
}
