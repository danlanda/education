/* 🗺️ עִיר מִשֶּׁלִּי – העולם: מפה איזומטרית גדולה (45×45 משבצות, 5×5 חלקות של 9×9).
   כאן: גאומטריה, נהר, כבישים, אגם, גבעות, טבע, ערפל – והציור של השטח (SVG אחד, נבנה מחדש רק כשנפתחת אדמה).
   הכול דטרמיניסטי (זרע קבוע) – אותו עולם לכל ילד, בכל טעינה. אומנות מקורית. */

export const N = 45, PL = 9, NP = 5, U = 36;
/** הזזה של המפה הישנה (8×8) אל אמצע העולם החדש */
export const O = 18;
export const CENTER = '2,2';
export const P = (i, j, z = 0) => [(i - j) * U, (i + j) * U / 2 - z];
export const M = 300;
export const VB = { x: -N * U - M, y: -M, w: 2 * N * U + 2 * M, h: N * U + 2 * M };
/** משבצת מתוך נקודה בעולם */
export const tileAt = (x, y) => { const a = x / U, b = 2 * y / U; return [Math.floor((a + b) / 2), Math.floor((b - a) / 2)]; };

/* ---------- זרע ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- נהר, אגם, כבישים ---------- */
export const rv = j => 32 + Math.round(1.4 * Math.sin(j / 5.5));
const LAKE = { i: 4.2, j: 40, ri: 3.3, rj: 2.6 };
const inLake = (i, j) => ((i + .5 - LAKE.i) / LAKE.ri) ** 2 + ((j + .5 - LAKE.j) / LAKE.rj) ** 2 < 1;
const RING = { a: 13, b: 29 };
export function isRoad(i, j) {
  if (i < 0 || j < 0 || i >= N || j >= N) return false;
  if (j === 21 || i === 21) return true;
  if ((i === RING.a || i === RING.b) && j >= RING.a && j <= RING.b) return true;
  if ((j === RING.a || j === RING.b) && i >= RING.a && i <= RING.b) return true;
  return false;
}
export const isRiver = (i, j) => i === rv(j) || i === rv(j) + 1;
export const isBridge = (i, j) => isRiver(i, j) && isRoad(i, j);
export const isWater = (i, j) => (isRiver(i, j) && !isRoad(i, j)) || inLake(i, j);
/** חלקה (גוש 9×9) של משבצת */
export const plotOf = (i, j) => `${Math.floor(i / PL)},${Math.floor(j / PL)}`;
export const WILD = new Set(['0,0']);   // הגבעות – נוף בלבד
const ringOf = k => { const [a, b] = k.split(',').map(Number); return Math.max(Math.abs(a - 2), Math.abs(b - 2)); };
export const PLOTS = [];
for (let a = 0; a < NP; a++) for (let b = 0; b < NP; b++) { const k = `${a},${b}`; PLOTS.push({ k, a, b, ring: ringOf(k), wild: WILD.has(k) }); }
export const plotCenter = k => { const [a, b] = k.split(',').map(Number); return [a * PL + PL / 2, b * PL + PL / 2]; };
export const neighbors = k => { const [a, b] = k.split(',').map(Number); return [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < NP && y < NP).map(([x, y]) => `${x},${y}`); };
/** מה צריך כדי לפתוח חלקה: רמה ולבנים (עולה עם כל חלקה שכבר נפתחה) */
export const plotNeed = (k, bought) => { const r = ringOf(k); return { lv: r <= 1 ? 2 : 5, br: (r <= 1 ? 30 : 60) + 15 * bought }; };

/* ---------- טבע: עצים וסלעים בחלקות (מכשולים שאפשר לכרות) ---------- */
// בחלקת המרכז – אותם עצים כמו במפה הישנה, כדי ששמירות ישנות ייראו אותו דבר
const OLD_NATURE = [{ t: 'tree', i: 7, j: 0 }, { t: 'tree', i: 0, j: 7 }, { t: 'bush', i: 7, j: 4 }, { t: 'tree', i: 1, j: 6 }, { t: 'bush', i: 6, j: 1 }];
export const NATURE = (() => {
  const out = OLD_NATURE.map((n, k) => ({ ...n, i: n.i + O, j: n.j + O, id: 'c' + k }));
  const R = rng(4242), used = new Set(out.map(n => n.i + ',' + n.j));
  for (const p of PLOTS) {
    if (p.k === CENTER || p.wild) continue;
    const n = p.ring === 1 ? 7 : 11;
    for (let k = 0, guard = 0; k < n && guard < 200; guard++) {
      const i = p.a * PL + Math.floor(R() * PL), j = p.b * PL + Math.floor(R() * PL);
      if (isRoad(i, j) || isRiver(i, j) || inLake(i, j) || used.has(i + ',' + j)) continue;
      if (isRoad(i + 1, j) && isRoad(i, j + 1)) continue;
      used.add(i + ',' + j);
      const r = R();
      out.push({ t: r < .42 ? 'tree' : r < .62 ? 'pine' : r < .8 ? 'bush' : r < .92 ? 'rock' : 'flowers', i, j, id: p.k.replace(',', '') + '-' + k });
      k++;
    }
  }
  return out;
})();
/** משבצות שאי אפשר לבנות עליהן אף פעם */
export const blocked = (i, j) => i < 0 || j < 0 || i >= N || j >= N || isRoad(i, j) || isRiver(i, j) || inLake(i, j) || WILD.has(plotOf(i, j));

/* ======================================================================
   ציור השטח
   ====================================================================== */
const pt = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const poly = (a, f, x = '') => `<polygon points="${pt(a)}" fill="${f}" ${x}/>`;
const dia = (i, j, w = 1, d = 1) => [P(i, j), P(i + w, j), P(i + w, j + d), P(i, j + d)];
/** קו חלק דרך נקודות (Catmull-Rom → Bézier) */
function smooth(ps, close = false) {
  const n = ps.length; if (n < 2) return '';
  const g = k => ps[close ? (k + n) % n : Math.max(0, Math.min(n - 1, k))];
  let d = `M${ps[0][0].toFixed(1)},${ps[0][1].toFixed(1)}`;
  for (let k = 0; k < (close ? n : n - 1); k++) {
    const p0 = g(k - 1), p1 = g(k), p2 = g(k + 1), p3 = g(k + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + (close ? 'Z' : '');
}

/** סמלים משותפים (עצים, סלע, ענן) – גם מפת האובייקטים משתמשת בהם דרך <use> */
export function defsSVG() {
  return `<defs>
    <pattern id="cyGrass" width="64" height="32" patternUnits="userSpaceOnUse">
      <rect width="64" height="32" fill="#7ccf55"/>
      <path d="M6 9 l1.5 -5 M9 10 l-.5 -5 M40 22 l1.5 -5 M43 23 l-.5 -5 M24 30 l1 -4 M54 6 l1 -4" stroke="#62b543" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M30 12 l1 -4 M58 26 l1 -4 M15 24 l1 -3" stroke="#9be070" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="20" cy="6" r="1.2" fill="#a6e57c"/><circle cx="50" cy="16" r="1.1" fill="#5daf40"/><circle cx="4" cy="27" r="1" fill="#a6e57c"/>
    </pattern>
    <pattern id="cyMeadow" width="80" height="40" patternUnits="userSpaceOnUse">
      <rect width="80" height="40" fill="#69bb47"/>
      <path d="M8 12 l1.5 -5 M11 13 l-.5 -5 M50 30 l1.5 -5 M53 31 l-.5 -5 M66 10 l1 -4" stroke="#55a537" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="30" cy="20" r="1.6" fill="#fff6a8"/><circle cx="72" cy="34" r="1.4" fill="#ffd1e8"/>
    </pattern>
    <pattern id="cyField" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="#9b6a3e"/><path d="M0 4 h16" stroke="#7d5230" stroke-width="2"/></pattern>
    <linearGradient id="cyWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fd0ff"/><stop offset=".6" stop-color="#3aa7ea"/><stop offset="1" stop-color="#2b8fd6"/></linearGradient>
    <linearGradient id="cySea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc6f5"/><stop offset="1" stop-color="#2a7fc8"/></linearGradient>
    <radialGradient id="cyHill" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="#9fe07a"/><stop offset=".7" stop-color="#5fae45"/><stop offset="1" stop-color="#3f8a35"/></radialGradient>
    <radialGradient id="cyHill2" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="#b9e38b"/><stop offset=".7" stop-color="#7cbf55"/><stop offset="1" stop-color="#5a9a3e"/></radialGradient>
    <radialGradient id="cyLight" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient>
    <radialGradient id="cyDark" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2f7a2a" stop-opacity=".28"/><stop offset="1" stop-color="#2f7a2a" stop-opacity="0"/></radialGradient>
    <radialGradient id="cyShd" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1c3a12" stop-opacity=".34"/><stop offset=".7" stop-color="#1c3a12" stop-opacity=".16"/><stop offset="1" stop-color="#1c3a12" stop-opacity="0"/></radialGradient>
    <symbol id="cyTree" overflow="visible"><ellipse cx="7" cy="0" rx="17" ry="6" fill="url(#cyShd)"/><path d="M-3 0 q3 -16 0 -22 h6 q-3 6 0 22z" fill="#8a5a33"/><circle cx="0" cy="-30" r="17" fill="#2f9e4f"/><circle cx="-7" cy="-36" r="11" fill="#45bd62"/><circle cx="7" cy="-26" r="10" fill="#26894a"/><circle cx="-6" cy="-40" r="4.5" fill="#7fe08f" opacity=".8"/></symbol>
    <symbol id="cyTreeO" overflow="visible"><ellipse cx="7" cy="0" rx="17" ry="6" fill="url(#cyShd)"/><path d="M-3 0 q3 -16 0 -22 h6 q-3 6 0 22z" fill="#8a5a33"/><circle cx="0" cy="-30" r="17" fill="#e0912e"/><circle cx="-7" cy="-36" r="11" fill="#f4b447"/><circle cx="7" cy="-26" r="10" fill="#c97422"/><circle cx="-6" cy="-40" r="4.5" fill="#ffe08a" opacity=".8"/></symbol>
    <symbol id="cyPine" overflow="visible"><ellipse cx="6" cy="0" rx="14" ry="5" fill="url(#cyShd)"/><rect x="-2.5" y="-10" width="5" height="10" fill="#7a4f2e"/><path d="M0 -62 L15 -30 H-15z" fill="#2b8a4a"/><path d="M0 -48 L18 -12 H-18z" fill="#23784a"/><path d="M0 -62 L-15 -30 H-4z M0 -48 L-18 -12 H-6z" fill="#3aa65e"/></symbol>
    <symbol id="cyBush" overflow="visible"><ellipse cx="4" cy="0" rx="13" ry="4.5" fill="url(#cyShd)"/><circle cx="-5" cy="-7" r="8" fill="#3fb563"/><circle cx="5" cy="-6" r="7" fill="#2f9e52"/><circle cx="-1" cy="-12" r="6" fill="#5ccf78"/><circle cx="-6" cy="-9" r="1.8" fill="#ff7aa8"/><circle cx="5" cy="-11" r="1.6" fill="#fff"/></symbol>
    <symbol id="cyRock" overflow="visible"><ellipse cx="4" cy="0" rx="14" ry="4.5" fill="url(#cyShd)"/><path d="M-13 0 q-1 -10 7 -14 q9 -4 15 3 q5 6 2 11z" fill="#a9adb8"/><path d="M-6 -14 q9 -4 15 3 l-6 2 q-5 -4 -9 -5z" fill="#d3d6de"/><path d="M-13 0 h24 q-10 -4 -24 0z" fill="#80848f"/></symbol>
    <symbol id="cyFlw" overflow="visible">${[[-8, 0, '#ff6157'], [0, -4, '#ffc928'], [8, 0, '#a06bff'], [0, 3, '#ff9ad0'], [-3, -1, '#fff']].map(([x, y, f]) => `<path d="M${x} ${y} v-5" stroke="#2fae5a" stroke-width="1.8"/><circle cx="${x}" cy="${y - 6}" r="3.2" fill="${f}"/>`).join('')}</symbol>
    <symbol id="cyCloud" overflow="visible"><g fill="#fff"><ellipse cx="0" cy="0" rx="52" ry="18"/><circle cx="-18" cy="-10" r="20"/><circle cx="12" cy="-16" r="24"/><circle cx="34" cy="-4" r="16"/></g><ellipse cx="0" cy="8" rx="46" ry="8" fill="#dfeefa" opacity=".8"/></symbol>
  </defs>`;
}
const use = (id, x, y, s = 1, cls = '') => `<use href="#${id}" x="0" y="0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s})` : ''}"${cls ? ` class="${cls}"` : ''}/>`;

/** כל השטח: קרקע, תאורה, כבישים, נהר וגשר, אגם, גבעות, יערות, ים, שדות נוף, ערפל על חלקות סגורות */
export function terrainSVG(land) {
  const R = rng(777);
  let s = defsSVG();
  // הרקע: אחו ירוק אינסופי
  s += `<rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="url(#cyMeadow)"/>`;
  // ים מעבר לקצה השמאלי-תחתון (j=N), חוף חולי
  const shore = [], wet = [];
  for (let i = -6; i <= N + 4; i += 2.5) { const w = Math.sin(i / 3.4); shore.push(P(i, N + 1.1 + .7 * w)); wet.push(P(i, N + 2.3 + .7 * w)); }
  s += `<path d="${smooth([P(-12, N + 30), ...shore, P(N + 12, N + 30)])}" fill="#f3dda2"/>`;
  s += `<path d="${smooth([P(-12, N + 30), ...wet, P(N + 12, N + 30)])}" fill="url(#cySea)"/>`;
  s += `<path d="${smooth(wet)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8" class="cy-wave"/>`;
  for (let k = 0; k < 14; k++) { const [x, y] = P(R() * N, N + 4 + R() * 6); s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q12 -7 24 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7" class="cy-shim" style="animation-delay:${(R() * 3).toFixed(1)}s"/>`; }
  { const [x, y] = P(N * .45, N + 6.5); s += `<g class="cy-bob"><path d="M${x - 26} ${y} h52 l-9 12 h-34z" fill="#e2553f"/><path d="M${x - 26} ${y} h52 l-2 3 h-48z" fill="#fff"/><path d="M${x} ${y - 40} v40" stroke="#7a4f2e" stroke-width="3"/><path d="M${x + 2} ${y - 38} l22 30 h-22z" fill="#fff"/><path d="M${x - 2} ${y - 32} l-16 24 h16z" fill="#ffe3a0"/></g>`; }
  // גבעות מעבר לקצה העליון (צפון) – הרים רכים
  const hills = [];
  for (let k = 0; k < 16; k++) { const t = k / 15; const a = t < .5 ? P(-1 - R() * 3, 45 * (t * 2) * .9) : P(45 * ((t - .5) * 2) * .9, -1 - R() * 3); hills.push([a[0], a[1] - 30 - R() * 40, 80 + R() * 90]); }
  hills.sort((a, b) => a[1] - b[1]).forEach(([x, y, r], k) => { s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r.toFixed(0)}" ry="${(r * .55).toFixed(0)}" fill="url(#${k % 2 ? 'cyHill' : 'cyHill2'})"/>`; });
  // שדות נוף בפינה הימנית-תחתונה
  for (let k = 0; k < 6; k++) {
    const i = N + 1 + (k % 2) * 5, j = 6 + Math.floor(k / 2) * 9;
    const f = ['#e9c65a', '#9b6a3e', '#c9e06a', '#e9c65a', '#d7a74a', '#9b6a3e'][k];
    s += poly(dia(i, j, 4, 7), f, 'stroke="#8a6a3a" stroke-width="2"');
    for (let r = 1; r < 7; r++) s += `<polyline points="${pt([P(i + .3, j + r), P(i + 3.7, j + r)])}" stroke="${['#c9a23a', '#7d5230', '#a7c24a', '#c9a23a', '#b98a33', '#7d5230'][k]}" stroke-width="3" fill="none"/>`;
  }
  // הלוח עצמו: מעוין ירוק עם מרקם
  s += poly([P(0, 0), P(N, 0), P(N, N), P(0, N)], 'url(#cyGrass)');
  // כתמי אור וצל רכים – תאורת יום
  for (let k = 0; k < 34; k++) { const [x, y] = P(R() * N, R() * N), rx = 90 + R() * 160; s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${(rx * .5).toFixed(0)}" fill="url(#${k % 3 ? 'cyLight' : 'cyDark'})"/>`; }
  // שבילי עפר קטנים ופרחי בר
  for (let k = 0; k < 70; k++) { const i = R() * N, j = R() * N; if (isRoad(Math.floor(i), Math.floor(j)) || isRiver(Math.floor(i), Math.floor(j))) continue; const [x, y] = P(i, j); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.6 + R() * 1.4).toFixed(1)}" fill="${['#fff6a8', '#ffffff', '#ffd1e8', '#d6c3ff'][k % 4]}" opacity=".9"/>`; }
  // אגם
  const lake = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; lake.push(P(LAKE.i + Math.cos(a) * (LAKE.ri + .15), LAKE.j + Math.sin(a) * (LAKE.rj + .15))); }
  s += `<path d="${smooth(lake, true)}" fill="#e9d79c" transform="translate(0 3)"/><path d="${smooth(lake, true)}" fill="url(#cyWater)" stroke="#bfe9ff" stroke-width="3"/>`;
  for (let k = 0; k < 4; k++) { const [x, y] = P(LAKE.i - 1.5 + k, LAKE.j - .8 + (k % 2) * 1.2); s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q9 -5 18 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" class="cy-shim" style="animation-delay:${k * .7}s"/>`; }
  { const [x, y] = P(LAKE.i + 1.2, LAKE.j - .3); s += `<g class="cy-bob"><path d="M${x - 14} ${y} h28 l-5 7 h-18z" fill="#ff9a3d"/><path d="M${x} ${y - 20} v20" stroke="#7a4f2e" stroke-width="2"/><path d="M${x + 1} ${y - 19} l11 14 h-11z" fill="#fff"/></g>`; }
  // נהר
  const L = [], Rb = [], C = [];
  for (let j = -1; j <= N + 1; j++) { const a = rv(Math.max(0, Math.min(N - 1, j))); L.push(P(a, j + .5)); Rb.push(P(a + 2, j + .5)); C.push(P(a + 1, j + .5)); }
  const riverD = smooth(L) + ' L' + Rb[Rb.length - 1].map(v => v.toFixed(1)).join(',') + ' ' + smooth([...Rb].reverse()).replace(/^M/, 'L') + 'Z';
  s += `<path d="${smooth(L)}" fill="none" stroke="#e9d79c" stroke-width="12" stroke-linecap="round"/><path d="${smooth(Rb)}" fill="none" stroke="#e9d79c" stroke-width="12" stroke-linecap="round"/>`;
  s += `<path d="${riverD}" fill="url(#cyWater)"/>`;
  s += `<path d="${smooth(C)}" fill="none" stroke="#bfeaff" stroke-width="3" stroke-dasharray="14 26" stroke-linecap="round" class="cy-flow" opacity=".9"/>`;
  s += `<path d="${smooth(L)}" fill="none" stroke="#ffffff" stroke-width="2" opacity=".55"/><path d="${smooth(Rb)}" fill="none" stroke="#ffffff" stroke-width="2" opacity=".55"/>`;
  // כבישים
  const road = (a, b, fixed, alongI) => {
    const q = alongI ? [P(a, fixed), P(b + 1, fixed), P(b + 1, fixed + 1), P(a, fixed + 1)] : [P(fixed, a), P(fixed + 1, a), P(fixed + 1, b + 1), P(fixed, b + 1)];
    const mid = alongI ? [P(a + .2, fixed + .5), P(b + .8, fixed + .5)] : [P(fixed + .5, a + .2), P(fixed + .5, b + .8)];
    return { base: poly(q, '#cfc4ae') + poly(q, 'none', 'stroke="#f1e9d8" stroke-width="3"'), line: `<polyline points="${pt(mid)}" stroke="#fffaf0" stroke-width="2" stroke-dasharray="10 12" fill="none" opacity=".85"/>` };
  };
  const roads = [road(0, N - 1, 21, true), road(0, N - 1, 21, false), road(RING.a, RING.b, RING.a, true), road(RING.a, RING.b, RING.b, true), road(RING.a, RING.b, RING.a, false), road(RING.a, RING.b, RING.b, false)];
  s += roads.map(r => r.base).join('') + roads.map(r => r.line).join('');
  // צמתים: ריבוע בהיר
  for (const [i, j] of [[21, 21], [21, 13], [21, 29], [13, 21], [29, 21], [13, 13], [13, 29], [29, 13], [29, 29]]) s += poly(dia(i, j), '#d9cfba');
  // גשר מעץ על הנהר
  { const a = rv(21); const q = [P(a - .25, 20.85), P(a + 2.25, 20.85), P(a + 2.25, 22.15), P(a - .25, 22.15)];
    s += poly(q.map(([x, y]) => [x, y + 7]), '#7a4f2e') + poly(q, '#b07a45', 'stroke="#7a4f2e" stroke-width="2"');
    for (let k = 0; k <= 10; k++) { const t = a - .2 + k * .245; s += `<polyline points="${pt([P(t, 20.9), P(t, 22.1)])}" stroke="#8a5a33" stroke-width="1.4"/>`; }
    for (const jj of [20.85, 22.15]) { s += `<polyline points="${pt([P(a - .25, jj, 9), P(a + 2.25, jj, 9)])}" stroke="#6e4426" stroke-width="3" fill="none"/>`; for (let k = 0; k <= 4; k++) { const t = a - .25 + k * .625; s += `<polyline points="${pt([P(t, jj), P(t, jj, 10)])}" stroke="#6e4426" stroke-width="3"/>`; } } }
  // גבעות בחלקה הפראית (0,0) ויער לאורך הקצוות
  for (let k = 0; k < 7; k++) { const [x, y] = P(1.5 + R() * 6, 1.5 + R() * 6); const r = 60 + R() * 50; s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r.toFixed(0)}" ry="${(r * .5).toFixed(0)}" fill="url(#cyHill)"/>`; }
  // טחנת רוח על הגבעה + מגדלור בחוף + כבשים באחו – נקודות עניין שרואים מרחוק
  { const [x, y] = P(4.6, 4.2); s += `<ellipse cx="${x + 10}" cy="${y + 4}" rx="34" ry="11" fill="url(#cyShd)"/><path d="M${x - 18} ${y} L${x - 10} ${y - 78} h20 L${x + 18} ${y}z" fill="#f4ead6" stroke="#cdbb98" stroke-width="2"/><path d="M${x} ${y} L${x + 10} ${y - 78} L${x + 18} ${y}z" fill="#ddd0b4"/><path d="M${x - 14} ${y - 78} l14 -16 l14 16z" fill="#c8452f"/><rect x="${x - 6}" y="${y - 22}" width="12" height="22" rx="6" fill="#8a5a33"/><circle cx="${x}" cy="${y - 52}" r="5" fill="#8fd0ff" stroke="#fff" stroke-width="2"/><g class="cy-spin slow" style="transform-origin:${x}px ${y - 80}px">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} ${x} ${y - 80})"><rect x="${x - 3}" y="${y - 132}" width="6" height="52" fill="#8a5a33"/><rect x="${x + 3}" y="${y - 128}" width="14" height="42" fill="#fffaf0" stroke="#cdbb98" stroke-width="1.5"/></g>`).join('')}<circle cx="${x}" cy="${y - 80}" r="5" fill="#5e3c22"/></g>`; }
  { const [x, y] = P(5, N + 1.6); s += `<ellipse cx="${x + 8}" cy="${y + 3}" rx="22" ry="7" fill="url(#cyShd)"/><path d="M${x - 13} ${y} L${x - 8} ${y - 70} h16 L${x + 13} ${y}z" fill="#fff"/><path d="M${x - 11.6} ${y - 20} h23.2 l-1.2 -14 h-20.8z M${x - 9.5} ${y - 48} h19 l-1 -12 h-17z" fill="#e2553f"/><rect x="${x - 10}" y="${y - 84}" width="20" height="14" rx="3" fill="#ffe27a" stroke="#2b1838" stroke-width="2"/><path d="M${x - 12} ${y - 84} l12 -12 l12 12z" fill="#2b1838"/><circle cx="${x}" cy="${y - 77}" r="22" fill="#fff6a8" opacity=".35" class="cy-shim"/>`; }
  for (let k = 0; k < 9; k++) { const [x, y] = P(N + 1.5 + R() * 6, .5 + R() * 4.5); s += `<g class="cy-graze" style="animation-delay:${(-R() * 5).toFixed(1)}s"><ellipse cx="${x.toFixed(0)}" cy="${(y + 2).toFixed(0)}" rx="10" ry="3" fill="#0002"/><circle cx="${(x - 4).toFixed(0)}" cy="${(y - 7).toFixed(0)}" r="5" fill="#fff"/><circle cx="${(x + 3).toFixed(0)}" cy="${(y - 8).toFixed(0)}" r="6" fill="#fff"/><circle cx="${x.toFixed(0)}" cy="${(y - 11).toFixed(0)}" r="5" fill="#fff"/><ellipse cx="${(x + 9).toFixed(0)}" cy="${(y - 8).toFixed(0)}" rx="3.6" ry="3" fill="#3a3040"/><path d="M${(x - 3).toFixed(0)} ${(y - 3).toFixed(0)} v5 M${(x + 4).toFixed(0)} ${(y - 3).toFixed(0)} v5" stroke="#3a3040" stroke-width="1.8"/></g>`; }
  const trees = [];
  for (let k = 0; k < 26; k++) { const i = R() * 8.5, j = R() * 8.5; trees.push([i, j, R() < .5 ? 'cyPine' : 'cyTree']); }
  for (let k = 0; k < 70; k++) { const e = Math.floor(R() * 4), t = R() * N, o = -.8 - R() * 3.5; const [i, j] = e === 0 ? [t, o] : e === 1 ? [o, t] : e === 2 ? [N - o, t] : [t, N - o]; if (e === 3 && t < N - 8) continue; trees.push([i, j, R() < .35 ? 'cyPine' : R() < .85 ? 'cyTree' : 'cyTreeO']); }
  for (let k = 0; k < 16; k++) trees.push([N + 1 + R() * 9, 34 + R() * 12, 'cyTree']);
  trees.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).forEach(([i, j, id]) => { const [x, y] = P(i, j); s += use(id, x, y, .9 + R() * .35); });
  // ערפל על החלקות הסגורות + עננים
  let fog = '';
  for (const p of PLOTS) {
    if (land.has(p.k) || p.wild) continue;
    const q = dia(p.a * PL, p.b * PL, PL, PL);
    fog += poly(q, '#f2f8ff', `opacity=".58" stroke="#f2f8ff" stroke-opacity=".5" stroke-width="22" stroke-linejoin="round"`);
    const [ci, cj] = plotCenter(p.k);
    for (let k = 0; k < 3; k++) { const [x, y] = P(ci - 2.6 + k * 2.4 + R(), cj - 2 + R() * 4); fog += `<g class="cy-fogc" style="animation-delay:${(-R() * 9).toFixed(1)}s">${use('cyCloud', x, y - 10, .9 + R() * .6)}</g>`; }
  }
  s += `<g class="cy-fog" pointer-events="none">${fog}</g>`;
  // גבול האדמה הפתוחה: קו מקווקו בהיר
  let edge = '';
  for (const p of PLOTS) {
    if (!land.has(p.k)) continue;
    const [a, b] = [p.a, p.b];
    const sides = [[[a + 1, b], [P((a + 1) * PL, b * PL), P((a + 1) * PL, (b + 1) * PL)]], [[a - 1, b], [P(a * PL, b * PL), P(a * PL, (b + 1) * PL)]], [[a, b + 1], [P(a * PL, (b + 1) * PL), P((a + 1) * PL, (b + 1) * PL)]], [[a, b - 1], [P(a * PL, b * PL), P((a + 1) * PL, b * PL)]]];
    for (const [[x, y], seg] of sides) if (!land.has(`${x},${y}`)) edge += `<polyline points="${pt(seg)}"/>`;
  }
  s += `<g class="cy-edge" fill="none" stroke="#fffbe6" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9" pointer-events="none">${edge}</g>`;
  return s;
}
