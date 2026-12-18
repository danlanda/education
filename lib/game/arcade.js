/* 🕹️ אַרְקֵייד: שני משחקי פעולה קצרים (60–90 שניות) – לענות על השאלה זה השליטה במשחק.
   - 'pop'   – בועות עם תשובות עולות מלמטה. נוגעים בבועה הנכונה – הגיבור יורה עליה כוכב והיא מתפוצצת.
   - 'catch' – תשובות נופלות מלמעלה. הגיבור זז ימינה/שמאלה (גרירה / חצים / A-D) ותופס בסל רק את הנכונות.
   הכול מצויר בקנבס (כמו המרוץ ב־runner.js): חלקיקים, רעידת מסך, קומבו, מהירות שעולה, צלילים.
   מצב גן (kids): לאט, גדול, מעט מסיחים, בלי לבבות ובלי לחץ, כל שאלה נאמרת בקול ואפשר לגעת בשאלה כדי לשמוע שוב.
   טעות → רמז (התשובה הנכונה זוהרת) ועוד ניסיון. */

export const ARCADE_GAMES = [
  { id: 'pop', name: 'בּוּעוֹת קֶסֶם', desc: 'פּוֹצְצוּ אֶת הַבּוּעָה עִם הַתְּשׁוּבָה הַנְּכוֹנָה!', emoji: '🫧' },
  { id: 'catch', name: 'תּוֹפְסִים בַּסַּל', desc: 'תִּפְסוּ בַּסַּל רַק אֶת הַתְּשׁוּבָה הַנְּכוֹנָה!', emoji: '🧺' },
];

const TXT = {
  go: 'קָדִימָה!',
  done: 'כָּל הַכָּבוֹד!',
  faster: 'יוֹתֵר מַהֵר!',
  combo: ['יָפֶה!', 'מְעֻלֶּה!', 'מַדְהִים!', 'אַלּוּף!'],
};

const FONT = 'Rubik, Heebo, "Noto Sans Hebrew"';
const DISP = 'Fredoka, Rubik, Heebo';
const LETTERS = '"Noto Sans Hebrew", Rubik, Heebo';   // אותיות ומילים על הבועות – כמו במסכי הגן (ד לא נראית כמו T)
const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji"';
// בלי גופן אימוג'י ברשימה: אחרת ספרות נלקחות ממנו (אפורות) כשהגופן הראשי עוד לא נטען. אימוג'י מצוירים כספרייטים.
const font = (w, px, fam = FONT, emo = false) => `${w} ${Math.max(6, Math.round(px))}px ${fam}, ${emo ? EMO + ', ' : ''}sans-serif`;
const INK = '#2b1838';
const COLS = ['#4a9bff', '#ff5d8f', '#ffc928', '#3ddc84', '#a06bff', '#ff8a3d', '#2ec5d6'];
const HEB = /[֐-׿]/;
const EMOJI = /\p{Extended_Pictographic}/u;
const LETTER = /[\p{L}\p{N}]/u;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const backOut = x => { const c = 1.9; x -= 1; return 1 + (c + 1) * x * x * x + c * x * x; };
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = c => clamp(Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k), 0, 255); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; }
function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter() : null;
const graphemes = s => (seg ? Array.from(seg.segment(s), x => x.segment) : Array.from(s)).filter(x => x.trim());
const emojiOnly = s => EMOJI.test(s) && !LETTER.test(s.replace(/\p{Extended_Pictographic}|️|‍|[\u{1F3FB}-\u{1F3FF}]/gu, ''));

/* אימוג'י מצויר פעם אחת לקנבס קטן (כמו ב־runner.js) */
const sprites = {};
function emojiSprite(e) {
  if (sprites[e]) return sprites[e];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `100px ${EMO},sans-serif`; x.fillText(e, 64, 70);
  return (sprites[e] = c);
}

/* תמונת הגיבור: SVG → data: URL (מוסיפים xmlns ומידות אם חסרים, אחרת הדפדפן לא מצייר) */
function heroImage(svg) {
  if (!svg || typeof svg !== 'string' || !svg.includes('<svg')) return null;
  let s = svg.trim();
  const tag0 = s.match(/<svg[^>]*>/)[0];
  let tag = tag0;
  if (!/\sxmlns=/.test(tag)) tag = tag.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  if (/xlink:/.test(s) && !/xmlns:xlink=/.test(tag)) tag = tag.replace('<svg', '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  if (!/\swidth=/.test(tag)) {
    const vb = tag.match(/viewBox=["']([^"']+)["']/); let h = 256;
    if (vb) { const p = vb[1].trim().split(/[\s,]+/).map(Number); if (p[2] > 0 && p[3] > 0) h = 256 * p[3] / p[2]; }
    tag = tag.replace('<svg', `<svg width="256" height="${Math.round(h)}"`);
  }
  s = s.replace(tag0, tag);
  const im = new Image();
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  return im;
}

/* יצור ברירת מחדל חמוד (כשאין SVG של הגיבור) – מצויר סביב (0,0)=כפות הרגליים */
function drawCritter(c, h, t, mood) {
  const u = h / 100, blink = (t % 3.4) < .12;
  c.lineJoin = 'round'; c.lineWidth = 3 * u; c.strokeStyle = INK;
  // רגליים
  c.fillStyle = '#6d36d6';
  [-16, 16].forEach(dx => { c.beginPath(); c.ellipse(dx * u, -5 * u, 11 * u, 6 * u, 0, 0, 7); c.fill(); c.stroke(); });
  // אנטנות
  const sw = Math.sin(t * 4) * 4 * u;
  [-1, 1].forEach(sd => {
    c.beginPath(); c.moveTo(sd * 12 * u, -78 * u); c.quadraticCurveTo(sd * 20 * u, -96 * u, sd * 24 * u + sw, -102 * u); c.stroke();
    c.fillStyle = '#ffe36e'; c.beginPath(); c.arc(sd * 24 * u + sw, -102 * u, 6.5 * u, 0, 7); c.fill(); c.stroke();
  });
  // גוף
  const gr = c.createLinearGradient(0, -86 * u, 0, -4 * u); gr.addColorStop(0, '#c7a6ff'); gr.addColorStop(1, '#7a43e6');
  c.fillStyle = gr; c.beginPath(); c.ellipse(0, -44 * u, 40 * u, 41 * u, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,240,200,.85)'; c.beginPath(); c.ellipse(0, -30 * u, 25 * u, 20 * u, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-18 * u, -66 * u, 9 * u, 6 * u, -.5, 0, 7); c.fill();
  // עיניים
  [-14, 14].forEach(dx => {
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(dx * u, -55 * u, 10 * u, blink ? 1.5 * u : 12 * u, 0, 0, 7); c.fill(); c.stroke();
    if (!blink) { c.fillStyle = INK; c.beginPath(); c.arc(dx * u + 1.5 * u, -53 * u, 5.5 * u, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(dx * u + 3.5 * u, -56 * u, 2 * u, 0, 7); c.fill(); }
  });
  // לחיים ופה
  c.fillStyle = 'rgba(255,110,150,.55)'; [-26, 26].forEach(dx => { c.beginPath(); c.ellipse(dx * u, -40 * u, 6 * u, 4 * u, 0, 0, 7); c.fill(); });
  c.lineWidth = 3 * u; c.strokeStyle = INK; c.beginPath();
  if (mood < 0) c.arc(0, -30 * u, 8 * u, Math.PI * 1.15, Math.PI * 1.85);
  else if (mood > 0) { c.fillStyle = '#c2185b'; c.arc(0, -40 * u, 10 * u, .1, Math.PI - .1); c.closePath(); c.fill(); }
  else c.arc(0, -42 * u, 8 * u, .35, Math.PI - .35);
  c.stroke();
}

/**
 * מתחיל משחק אַרְקֵייד בתוך host. מחזיר { stop() }.
 * o: { game:'pop'|'catch', next, onAnswer, onEnd, kids, say, sound, hero, duration, level, test, maxQ }
 */
export function startArcade(host, o = {}) {
  const game = o.game === 'catch' ? 'catch' : 'pop';
  const kids = !!o.kids;
  const level = clamp(Math.round(+o.level || 1), 1, 3);
  const DUR = Math.max(5, +o.duration || (kids ? 90 : 75));
  const LVL = [1, 1, 1.18, 1.36][level];
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HINT_AFTER = kids ? 1 : 2;        // אחרי כמה טעויות בשאלה התשובה הנכונה זוהרת
  const NEED = kids ? 1 : 2;              // תפיסה: כמה תפיסות נכונות עד השאלה הבאה
  const sound = s => { try { if (o.sound) o.sound(s); } catch (e) { /* */ } };
  let stopped = false, t = 0;
  let lastSay = -99;
  const say = txt => {
    if (!txt || !o.say || stopped) return Promise.resolve();
    lastSay = t;
    try { return Promise.resolve(o.say(txt)).catch(() => {}); } catch (e) { return Promise.resolve(); }
  };
  const timers = new Set();
  const later = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); if (!stopped) fn(); }, ms); timers.add(id); };

  host.classList.add('arc-host', 'arc-' + game);
  host.innerHTML = '<canvas class="arc-cv"></canvas>';
  const cv = host.querySelector('canvas'), g = cv.getContext('2d');
  const bgc = document.createElement('canvas'), bnc = document.createElement('canvas');
  const heroImg = heroImage(o.hero);

  let W = 0, H = 0, dpr = 1, L = {};
  /* ---- מצב המשחק ---- */
  let phase = 'count', cdT = 0, cdLast = -1, endT = 0, left = DUR, paused = false;
  let score = 0, shownScore = 0, combo = 0, maxCombo = 0, correct = 0, wrong = 0;
  let hearts = game === 'catch' && !kids ? 3 : 0, heartAnim = [0, 0, 0], invuln = 0;
  let q = null, ans = '', dis = [], qWrong = 0, qGot = 0, qPen = false, hint = false, pendingQ = -1, qNo = 0;
  let spawnT = 0, lastX = null, bannerT = 1, speedNote = 0, tickLast = -1;
  let shakeT = 0, shakeA = 0, flashA = 0, flashC = '#ff6157', scoreBump = 0, comboBump = 0, spkPulse = 0;
  const ents = [], parts = [], floats = [], shots = [], bgBubbles = [], clouds = [];
  const P = { x: 0, tx: 0, vx: 0, hopT: 0, sadT: 0, squash: 0, tilt: 0, walk: 0, keys: 0, aim: 0 };
  let dragging = false, keyL = false, keyR = false;

  /* ---- מידות: הכול יחסי לגודל הקנבס ---- */
  function planBanner() {
    const { pad } = L;
    const bw = Math.min(W - pad * 2, kids ? 780 : 720), ip = clamp(H * .018, 10, 18), innerW = bw - ip * 2 - (kids ? L.spk * .6 : 0);
    const B = { bw, ip, lines: [], fs: 0, fam: FONT, dir: 'rtl', show: null, bh: 0 };
    if (!q) { L.banner = B; L.bh = 0; return; }
    const pr = q.prompt != null ? String(q.prompt).trim() : '';
    let h = ip * 2;
    if (pr) {
      const heb = HEB.test(pr);
      B.fam = heb ? FONT : DISP; B.dir = heb ? 'rtl' : 'ltr';
      let fs = clamp(H * (heb ? .042 : .06), 22, heb ? 44 : 64) * (kids ? 1.1 : 1) * (q.show ? .85 : 1);
      g.font = font(700, fs, B.fam); const w = g.measureText(pr).width;
      if (w <= innerW) B.lines = [pr];
      else if (w * .8 <= innerW || !pr.includes(' ')) { fs *= innerW / w; B.lines = [pr]; }
      else {
        fs *= .86;
        for (let k = 0; k < 6; k++) {
          g.font = font(700, fs, B.fam);
          const words = pr.split(/\s+/), lines = []; let cur = '';
          for (const wd of words) { const tr = cur ? cur + ' ' + wd : wd; if (g.measureText(tr).width > innerW && cur) { lines.push(cur); cur = wd; } else cur = tr; }
          if (cur) lines.push(cur);
          B.lines = lines;
          if (lines.length <= 2 && lines.every(l => g.measureText(l).width <= innerW)) break;
          fs *= .88;
        }
      }
      B.fs = fs; h += B.lines.length * fs * 1.22;
    }
    const sh = q.show != null ? graphemes(String(q.show)) : [];
    if (sh.length) {
      const s0 = clamp(H * .068, 30, 74) * (kids ? 1.15 : 1);
      let rows = 1, per = sh.length, size = s0;
      for (rows = 1; rows <= 3; rows++) { per = Math.ceil(sh.length / rows); size = Math.min(s0, innerW / (per * 1.06)); if (size >= s0 * .72 || rows === 3) break; }
      B.show = { items: sh, rows, per, size };
      h += (pr ? ip * .5 : 0) + rows * size * 1.06;
    }
    if (!pr && !sh.length) { B.ear = clamp(H * .07, 34, 70); h += B.ear; }
    B.bh = h; L.banner = B; L.bh = h;
  }
  function layout() {
    const m = Math.min(W, H), pad = clamp(m * .03, 8, 18);
    const tbY = pad * .8, tbH = clamp(H * .012, 7, 12), pillY = tbY + tbH + pad * .6, pillH = clamp(H * .052, 30, 46);
    L = { m, pad, tbY, tbH, pillY, pillH, bY: pillY + pillH + pad * .6, spk: clamp(H * .036, 22, 34) };
    planBanner();
    L.playTop = L.bY + L.bh + pad * .8;
    L.br = clamp(m * .09, 34, 72) * (kids ? 1.2 : 1);
    L.ir = clamp(m * .075, 28, 52) * (kids ? 1.25 : 1);
    L.groundY = H - clamp(H * .07, 30, 60);
    L.heroH = (game === 'pop' ? clamp(H * .13, 64, 130) : clamp(H * .15, 66, 140)) * (kids ? 1.1 : 1);
    L.bw = Math.min(W * .45, clamp(m * .23, 86, 170) * (kids ? 1.3 : 1)); L.bkh = L.bw * .4;
    L.feet = game === 'pop' ? H - pad * .4 : L.groundY + L.heroH * .06;
    L.rimY = L.feet - L.heroH * .97 - L.bkh;
  }
  function resize() {
    const r = host.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    const oW = W, oH = H;
    W = Math.max(240, r.width); H = Math.max(320, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout(); renderBg(); renderBanner();
    if (oW && oH && (oW !== W || oH !== H)) {
      const sx = W / oW, sy = H / oH;
      for (const e of ents) { e.x *= sx; e.y *= sy; e.r = (game === 'pop' ? L.br : L.ir) * (e.rk || 1); }
      for (const b of bgBubbles) { b.x *= sx; b.y *= sy; }
      for (const c of clouds) { c.x *= sx; }
      P.x *= sx; P.tx *= sx;
    }
    if (!oW) { P.x = P.tx = W / 2; initDecor(); }
  }

  /* ---- רקעים (מצוירים פעם אחת לכל גודל) ---- */
  function renderBg() {
    bgc.width = Math.round(W * dpr); bgc.height = Math.round(H * dpr);
    const b = bgc.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (game === 'pop') {
      const gr = b.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#2a1d78'); gr.addColorStop(.42, '#2f5fd0'); gr.addColorStop(1, '#19b7cf');
      b.fillStyle = gr; b.fillRect(0, 0, W, H);
      for (let i = 0; i < 46; i++) { b.fillStyle = `rgba(255,255,255,${rnd(.08, .35)})`; b.beginPath(); b.arc(rnd(0, W), rnd(0, H * .6), rnd(.6, 1.8), 0, 7); b.fill(); }
      // אצות וגבעות חול בתחתית
      const wave = (y0, amp, col, n) => {
        b.fillStyle = col; b.beginPath(); b.moveTo(0, H);
        for (let x = 0; x <= W + 10; x += 10) b.lineTo(x, y0 + Math.sin(x / W * Math.PI * n + y0) * amp);
        b.lineTo(W, H); b.closePath(); b.fill();
      };
      for (let i = 0; i < Math.max(4, W / 90); i++) {
        const x = rnd(0, W), hh = rnd(H * .08, H * .2), sw = rnd(6, 12);
        b.strokeStyle = pick(['rgba(20,120,110,.55)', 'rgba(40,150,120,.5)', 'rgba(90,60,160,.45)']); b.lineWidth = sw; b.lineCap = 'round';
        b.beginPath(); b.moveTo(x, H); b.bezierCurveTo(x + rnd(-30, 30), H - hh * .4, x + rnd(-30, 30), H - hh * .7, x + rnd(-14, 14), H - hh); b.stroke();
      }
      wave(H * .93, H * .012, 'rgba(12,60,110,.45)', 3);
      wave(H * .965, H * .01, 'rgba(240,210,150,.55)', 5);
    } else {
      const gy = L.groundY;
      const gr = b.createLinearGradient(0, 0, 0, gy);
      gr.addColorStop(0, '#5fb4ee'); gr.addColorStop(.7, '#a9dcf6'); gr.addColorStop(1, '#e2f5fb');
      b.fillStyle = gr; b.fillRect(0, 0, W, gy + 2);
      // שמש
      const sx = W * .86, sy = L.playTop + H * .06, sr = clamp(L.m * .07, 26, 60);
      const sg = b.createRadialGradient(sx, sy, sr * .2, sx, sy, sr * 2.6); sg.addColorStop(0, 'rgba(255,240,160,.9)'); sg.addColorStop(.35, 'rgba(255,230,120,.35)'); sg.addColorStop(1, 'rgba(255,230,120,0)');
      b.fillStyle = sg; b.beginPath(); b.arc(sx, sy, sr * 2.6, 0, 7); b.fill();
      b.fillStyle = '#ffe36e'; b.beginPath(); b.arc(sx, sy, sr, 0, 7); b.fill();
      // גבעות
      const hills = (base, amp, col, n, ph) => {
        b.fillStyle = col; b.beginPath(); b.moveTo(0, gy + 2);
        for (let x = 0; x <= W + 8; x += 8) b.lineTo(x, base - Math.abs(Math.sin(x / W * Math.PI * n + ph)) * amp);
        b.lineTo(W, gy + 2); b.closePath(); b.fill();
      };
      hills(gy - H * .06, H * .13, '#a6dd8f', 1.6, .4);
      hills(gy - H * .015, H * .08, '#7cc35a', 2.4, 1.3);
      // קרקע
      const gh = H - gy;
      b.fillStyle = '#8a5a2b'; b.fillRect(0, gy, W, gh);
      b.fillStyle = '#5fb33a'; b.fillRect(0, gy, W, Math.max(10, gh * .32));
      b.fillStyle = '#3f8f26'; b.fillRect(0, gy + Math.max(10, gh * .32), W, 3);
      b.fillStyle = 'rgba(255,255,255,.18)'; b.fillRect(0, gy, W, 3);
      for (let x = 6; x < W; x += rnd(14, 30)) { b.fillStyle = 'rgba(0,0,0,.12)'; b.beginPath(); b.ellipse(x, gy + gh * .65 + rnd(-6, 6), rnd(3, 7), 2.5, 0, 0, 7); b.fill(); }
      for (let x = 10; x < W; x += rnd(40, 90)) { const s = clamp(gh * .45, 12, 24); b.drawImage(emojiSprite(pick(['🌼', '🌷', '🌱', '🍄'])), x, gy - s * .78, s, s); }
    }
  }
  function initDecor() {
    bgBubbles.length = 0; clouds.length = 0;
    if (game === 'pop') for (let i = 0; i < 26; i++) bgBubbles.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(2, 7), v: rnd(14, 40), ph: rnd(0, 7) });
    else for (let i = 0; i < 4; i++) clouds.push({ x: rnd(0, W), y: rnd(.25, .65), s: rnd(.7, 1.3), v: rnd(6, 16) });
  }

  /* ---- באנר השאלה (נבנה מחדש לכל שאלה) ---- */
  function renderBanner() {
    const B = L.banner; if (!B || !q) return;
    const bw = B.bw, bh = B.bh, sh = Math.max(4, H * .007);
    bnc.width = Math.ceil(bw * dpr); bnc.height = Math.ceil((bh + sh + 4) * dpr);
    const b = bnc.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rad = clamp(bh * .22, 12, 24);
    rr(b, 1.5, 1.5 + sh, bw - 3, bh - 3, rad); b.fillStyle = INK; b.fill();
    rr(b, 1.5, 1.5, bw - 3, bh - 3, rad);
    const gr = b.createLinearGradient(0, 0, 0, bh); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#f8ebcb');
    b.fillStyle = gr; b.fill(); b.lineWidth = 3; b.strokeStyle = INK; b.stroke();
    rr(b, 6, 5, bw - 12, bh * .3, rad * .7); b.fillStyle = 'rgba(255,255,255,.55)'; b.fill();
    let y = B.ip;
    if (B.lines.length) {
      b.font = font(700, B.fs, B.fam); b.direction = B.dir; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillStyle = INK;
      for (const ln of B.lines) { b.fillText(ln, bw / 2, y + B.fs * .62); y += B.fs * 1.22; }
    }
    if (B.show) {
      const { items, rows, per, size } = B.show;
      if (B.lines.length) y += B.ip * .5;
      for (let r = 0; r < rows; r++) {
        const row = items.slice(r * per, r * per + per), rw = row.length * size * 1.06;
        // סדר מימין לשמאל (כמו קריאה בעברית)
        row.forEach((e, i) => b.drawImage(emojiSprite(e), bw / 2 + rw / 2 - (i + 1) * size * 1.06 + size * .03, y, size, size));
        y += size * 1.06;
      }
    }
    if (B.ear) b.drawImage(emojiSprite('👂'), bw / 2 - B.ear / 2, y, B.ear, B.ear);
  }

  /* ---- שאלות ---- */
  const sayText = () => (q && (q.say || (q.prompt && HEB.test(q.prompt) ? q.prompt : ''))) || '';
  const speakQ = () => { if (kids || (q && !q.prompt && !q.show)) { spkPulse = 1; return say(sayText()); } return Promise.resolve(); };
  function newQ(first) {
    let nq = null;
    try { nq = o.next ? o.next() : null; } catch (e) { nq = null; }
    if (!nq || !Array.isArray(nq.options) || nq.options.length < 2 || !(nq.answer >= 0 && nq.answer < nq.options.length)) {
      if (!q) { endGame(); return; }
      nq = q;                                    // לא קיבלנו שאלה חדשה – ממשיכים עם הקודמת
    }
    q = nq; qNo++;
    ans = String(q.options[q.answer]);
    dis = [...new Set(q.options.map(String).filter(x => x !== ans))];
    if (kids) dis = dis.slice(0, 2);
    qWrong = 0; qGot = 0; qPen = false; hint = false; pendingQ = -1;
    // מה שנשאר מהשאלה הקודמת מתפוגג בניצוצות
    let k = 0;
    for (const e of ents) if (e.st === 'live') { e.st = 'puff'; e.life = -(k++) * .045; }
    layout(); renderBanner(); bannerT = 0;
    if (!first) { sound('page'); speakQ(); }
    if (phase === 'play') wave();
  }
  function wave() {   // גל פתיחה מהיר של שאלה חדשה, תמיד עם תשובה נכונה
    if (game === 'pop') {
      const n = kids ? 2 : 3, okAt = Math.floor(Math.random() * n);
      for (let i = 0; i < n; i++) spawn(i === okAt, i * L.br * 1.3, i !== okAt);
    } else {
      spawn(true, 0); spawnT = .45;
    }
    spawnT = Math.max(spawnT, .5);
  }

  /* ---- יצירת בועות / חפצים ---- */
  const prog = () => clamp(1 - left / DUR, 0, 1);
  const speed = () => LVL * (1 + (kids ? .2 : game === 'pop' ? .6 : .55) * prog());
  function spawn(forceOk, yOff = 0, forceBad = false) {
    const live = ents.filter(e => e.st === 'live');
    const okN = live.filter(e => e.ok).length;
    let ok = !forceBad && (forceOk || (okN < (kids ? 2 : game === 'catch' ? 3 : 2) && Math.random() < (kids ? .55 : game === 'catch' ? .45 : .38)));
    let label = ans;
    if (!ok && dis.length) {
      const cnt = d => live.filter(e => e.label === d).length;
      label = [...dis].sort((a, b) => cnt(a) - cnt(b) || Math.random() - .5)[0];
    } else ok = true;
    const rk = rnd(.94, 1.06), r = (game === 'pop' ? L.br : L.ir) * rk;
    let best = W / 2, bestD = -1;
    for (let k = 0; k < 9; k++) {
      const x = rnd(r + L.pad * .5, W - r - L.pad * .5);
      let d = 1e9;
      for (const e of live) { const near = game === 'pop' ? e.y > H - 4 * r + yOff : e.y < L.playTop + 4 * r; if (near) d = Math.min(d, Math.abs(e.x - x)); }
      if (lastX != null) d = Math.min(d, Math.abs(lastX - x) * 1.3);
      if (game === 'pop' && W > 560 && Math.abs(x - W / 2) < r + L.heroH * .45) d *= .2;   // לא ממש מעל הגיבור
      if (d > bestD) { bestD = d; best = x; }
    }
    lastX = best;
    const sp = speed();
    const e = { x: best, r, rk, label, ok: label === ans, col: pick(COLS), ph: rnd(0, 6.28), st: 'live', born: t, life: 0, rot: rnd(-.4, .4), q: qNo };
    if (game === 'pop') {
      e.y = H + r + yOff;
      e.vy = -H * (kids ? .085 : .13) * sp * rnd(.82, 1.18);
      e.wob = r * rnd(.25, .55); e.wf = rnd(1.1, 2.1);
    } else {
      e.y = L.playTop - r * .6;
      e.vy = H * (kids ? .11 : .17) * sp * rnd(.85, 1.15);
      e.sway = r * rnd(.2, .6); e.wf = rnd(1, 2); e.spin = rnd(-1.6, 1.6);
    }
    ents.push(e);
    return e;
  }

  /* ---- אפקטים ---- */
  function burst(x, y, n, cols, opt = {}) {
    n = reduce ? Math.ceil(n * .5) : n;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(opt.smin || 80, opt.smax || 340) * L.m / 700;
      const life = rnd(opt.lmin || .45, opt.lmax || .9);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (opt.up || 0), gr: opt.gr != null ? opt.gr : 700, life, max: life, c: pick(cols), r: rnd(opt.rmin || 2.5, opt.rmax || 6) * L.m / 600, k: opt.k || 'dot', rot: rnd(0, 6), vr: rnd(-8, 8) });
    }
  }
  const ring = (x, y, r0, r1, c, life = .35, w = 4) => parts.push({ k: 'ring', x, y, r0, r1, c, life, max: life, w, vx: 0, vy: 0, gr: 0 });
  const floatTxt = (x, y, txt, c, size, life = .9) => floats.push({ x, y, txt, c, size, life, max: life });
  const shake = a => { const k = reduce ? .25 : 1; shakeA = Math.max(shakeA, a * k); shakeT = .3; };
  const multOf = c => Math.min(5, 1 + Math.floor(c / 3));

  function award(x, y, report) {
    combo++; maxCombo = Math.max(maxCombo, combo);
    const mult = multOf(combo), pts = 10 * mult;
    score += pts; scoreBump = 1; comboBump = 1;
    floatTxt(x, y, '+' + pts, mult > 1 ? '#ffe36e' : '#ffffff', L.m * (mult > 1 ? .075 : .06));
    if (combo % 5 === 0) {
      floatTxt(W / 2, L.playTop + (H - L.playTop) * .3, `🔥 ${TXT.combo[Math.min(3, combo / 5 - 1)]}`, '#ffe36e', L.m * .1, 1.3);
      sound('magic'); burst(W / 2, L.playTop + (H - L.playTop) * .3, 26, ['#ffe36e', '#ff8a3d', '#fff'], { k: 'star', gr: 200 });
    }
    flashA = .22; flashC = '#7cf29a';
    P.hopT = .45;
    if (report) { correct++; try { if (o.onAnswer) o.onAnswer(q, true); } catch (e) { /* */ } }
  }
  function miss(x, y) {
    wrong++; qWrong++; combo = 0;
    try { if (o.onAnswer) o.onAnswer(q, false); } catch (e) { /* */ }
    sound('bad'); P.sadT = .7;
    if (!qPen || game === 'catch') { if (!kids) shake(L.m * .022); flashA = kids ? .12 : .3; flashC = '#ff6157'; }
    qPen = true;
    if (qWrong >= HINT_AFTER && !hint) {
      hint = true;
      later(380, () => sound('magic'));
      if (game === 'pop' && !ents.some(e => e.st === 'live' && e.ok && e.y < H - e.r * .5)) spawn(true, -H * .25);
    }
    if (kids && t - lastSay > 2.2) later(650, () => speakQ());
  }

  /* ---- בועות ---- */
  function tapPop(p) {
    let best = null, bd = 1e9;
    for (const e of ents) {
      if (e.st !== 'live' || e.y - e.r > H || e.y < L.playTop - e.r * .3) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < e.r * (kids ? 1.3 : 1.12) && d < bd) { bd = d; best = e; }
    }
    if (!best) { ring(p.x, p.y, 4, L.m * .05, 'rgba(255,255,255,.7)', .3, 3); return; }
    P.aim = clamp((best.x - W / 2) / W, -.5, .5);
    if (best.ok) {
      best.st = 'hit'; sound('tap');
      const sx = W / 2, sy = L.feet - L.heroH * 1.25;
      shots.push({ x: sx, y: sy, sx, sy, e: best, t: 0, dur: .13 });
      award(best.x, best.y - best.r, true);
      pendingQ = .2;
    } else {
      best.st = 'sad'; best.life = 0; best.vx = 0; best.vy = 0;
      burst(best.x, best.y, 8, ['#9aa0b4', '#c9cbd6'], { smax: 160 });
      miss(best.x, best.y);
    }
  }
  function popBubble(e) {
    e.st = 'gone';
    sound('pop'); sound(combo >= 3 ? 'coin' : 'ok');
    ring(e.x, e.y, e.r * .8, e.r * 2.1, '#ffffff', .38, Math.max(3, e.r * .12));
    ring(e.x, e.y, e.r * .5, e.r * 1.5, e.col, .3, Math.max(2, e.r * .08));
    burst(e.x, e.y, 22, [e.col, '#ffffff', shade(e.col, .5)], { k: 'drop', gr: 500 });
    burst(e.x, e.y, 10, ['#ffe36e', '#ffffff'], { k: 'star', gr: 120, smax: 260 });
    shake(L.m * .008);
  }

  /* ---- תפיסה ---- */
  function catchGood(e) {
    e.st = 'caught'; e.life = 0; e.sx = e.x; e.sy = e.y;
    qGot++;
    award(e.x, L.rimY - e.r, qGot === 1);
    P.squash = 1;
    burst(P.x, L.rimY, 16, ['#ffe36e', '#fff6c8', e.col], { k: 'star', up: 200, gr: 500 });
    ring(P.x, L.rimY, L.bw * .2, L.bw * .7, '#ffe36e', .35, 4);
    if (qGot >= NEED) { sound('ok'); pendingQ = .3; } else sound('coin');
  }
  function catchBad(e) {
    e.st = 'bad'; e.life = 0; e.vx = (e.x - P.x) * 3 + rnd(-60, 60); e.vy = -H * .45;
    if (invuln > 0) { sound('tap'); return; }
    miss(e.x, L.rimY);
    burst(e.x, L.rimY, 10, ['#8b8f9e', '#c9cbd6'], { smax: 200 });
    if (hearts > 0) {
      hearts--; heartAnim[hearts] = 1; invuln = .8;
      if (hearts <= 0) later(500, () => { if (phase === 'play') endGame(); });
    }
  }

  /* ---- שליטה ---- */
  const loc = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function hitBanner(p) {
    if (!q || !L.banner) return false;
    const bx = (W - L.banner.bw) / 2, by = L.bY;
    if (p.x >= bx && p.x <= bx + L.banner.bw && p.y >= by && p.y <= by + L.bh) return true;
    const sp = spkPos(); return Math.hypot(p.x - sp.x, p.y - sp.y) < sp.r * 1.25;
  }
  const spkPos = () => ({ x: (W - L.banner.bw) / 2 + L.spk * .7, y: L.bY + L.bh, r: L.spk });
  const onDown = e => {
    if (stopped) return;
    const p = loc(e);
    if (kids && phase !== 'end' && hitBanner(p)) { sound('tap'); spkPulse = 1; say(sayText()); return; }
    if (game === 'catch') { dragging = true; P.keys = 0; P.tx = p.x; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* */ } }
    if (phase === 'play' && game === 'pop' && !paused) tapPop(p);
    e.preventDefault();
  };
  const onMove = e => {
    if (game !== 'catch' || stopped) return;
    // עכבר: הגיבור הולך אחרי הסמן (רק בזמן משחק, ולא אחרי תזוזה "מדומה" של הדפדפן)
    const hover = e.pointerType === 'mouse' && phase === 'play' && (e.movementX || e.movementY);
    if (dragging || hover) { P.keys = 0; P.tx = loc(e).x; }
  };
  const onUp = () => { dragging = false; };
  const isL = e => e.key === 'ArrowLeft' || e.code === 'KeyA', isR = e => e.key === 'ArrowRight' || e.code === 'KeyD';
  const onKey = e => {
    if (game !== 'catch' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (isL(e)) { keyL = true; P.keys = 1; e.preventDefault(); } else if (isR(e)) { keyR = true; P.keys = 1; e.preventDefault(); }
  };
  const onKeyUp = e => { if (isL(e)) keyL = false; else if (isR(e)) keyR = false; };
  const onVis = () => { paused = document.hidden; last = 0; if (paused) { keyL = keyR = false; dragging = false; } };
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
  document.addEventListener('visibilitychange', onVis);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (!stopped) resize(); }) : null;
  if (ro) ro.observe(host); else window.addEventListener('resize', resize);

  /* ---- עדכון ---- */
  function update(dt) {
    t += dt;
    if (phase === 'count') {
      cdT += dt; const n = Math.floor(cdT);
      if (n !== cdLast) { cdLast = n; sound(n < 3 ? 'beep' : 'go'); }
      if (cdT >= 3.6) { phase = 'play'; wave(); }
    } else if (phase === 'play') {
      left -= dt;
      const secs = Math.ceil(left);
      if (!kids && left <= 10 && secs !== tickLast && secs > 0) { tickLast = secs; sound('tick'); }
      if (!kids) {
        const pg = prog(), mark = pg > .66 ? 2 : pg > .33 ? 1 : 0;
        if (mark > speedNote) { speedNote = mark; sound('whoosh'); floatTxt(W / 2, L.playTop + (H - L.playTop) * .45, '⚡ ' + TXT.faster, '#8fd3ff', L.m * .085, 1.4); }
      }
      if (left <= 0) { left = 0; endGame(); }
    } else if (phase === 'end') {
      endT += dt;
      if (endT < 1.4 && Math.random() < dt * 9) burst(rnd(W * .1, W * .9), rnd(H * .2, H * .6), 24, ['#ffe36e', '#7cf29a', '#ff8fb1', '#8fd3ff', '#ffffff'], { k: 'conf', gr: 380, up: 120, lmin: 1, lmax: 1.8, smax: 420 });
      if (endT > 2.8) { finish(); return; }
    }
    if (pendingQ >= 0) { pendingQ -= dt; if (pendingQ < 0 && phase === 'play') { if (o.maxQ && correct >= o.maxQ) endGame(); else newQ(false); } }   // maxQ: משחק קצר (בתוך פרק בגן) – נגמר אחרי כמה תשובות נכונות
    bannerT = Math.min(1, bannerT + dt / .4);
    invuln = Math.max(0, invuln - dt);

    // יצירה
    if (phase === 'play' && pendingQ < 0) {
      const live = ents.filter(e => e.st === 'live'), maxN = kids ? 3 : game === 'pop' ? Math.min(5 + level, Math.max(4, Math.floor(W / (L.br * 2.1)) + 2)) : 3 + level;
      spawnT -= dt;
      if (!live.some(e => e.ok)) spawn(true, game === 'pop' ? -L.br * .8 : 0);
      else if (spawnT <= 0 && live.length < maxN) { spawn(false); spawnT = (kids ? 1.5 : (game === 'pop' ? .85 : .8) / LVL) * (1 - .35 * prog()) * rnd(.8, 1.2); }
    }

    // ישויות
    for (const e of ents) {
      if (game === 'pop') {
        if (e.st === 'live') {
          const hk = hint && e.ok ? .55 : 1;
          e.y += e.vy * dt * hk;
          e.x += Math.sin(t * e.wf + e.ph) * e.wob * dt;
          if (e.y < L.playTop + e.r * .2) { e.st = 'puff'; e.life = 0; }
        } else if (e.st === 'sad') {
          e.life += dt; e.vy += H * 1.2 * dt; e.y += e.vy * dt; e.x += Math.sin(t * 30) * dt * 30;
          if (e.life > .55) { e.st = 'gone'; burst(e.x, e.y, 10, ['#9aa0b4', '#d5d7e0'], { k: 'drop', smax: 160 }); sound('pop'); }
        }
      } else {
        if (e.st === 'live') {
          const hk = hint && e.ok ? .7 : 1;
          e.y += e.vy * dt * hk; e.x += Math.sin(t * e.wf + e.ph) * e.sway * dt; e.rot += e.spin * dt * .4;
          e.x = clamp(e.x, e.r, W - e.r);
          if (phase === 'play' && e.y + e.r * .2 >= L.rimY && e.y - e.r * .6 <= L.rimY + L.bkh * .35 && Math.abs(e.x - P.x) < L.bw * .5 + e.r * (kids ? .6 : .25)) {
            if (e.ok) catchGood(e); else catchBad(e);
          } else if (e.y - e.r > L.groundY) { e.st = 'gone'; burst(e.x, L.groundY, 6, ['#d9c2a0', '#fff'], { up: 120, smax: 120, gr: 400 }); }
        } else if (e.st === 'caught') {
          e.life += dt; const k = clamp(e.life / .22, 0, 1);
          e.x = e.sx + (P.x - e.sx) * k; e.y = e.sy + (L.rimY + L.bkh * .35 - e.sy) * k;
          if (k >= 1) e.st = 'gone';
        } else if (e.st === 'bad') {
          e.life += dt; e.vy += H * 1.6 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += dt * 8;
          if (e.y - e.r > H) e.st = 'gone';
        }
      }
      if (e.st === 'puff') {
        e.life += dt;
        if (e.life >= 0 && !e.puffed) { e.puffed = true; burst(e.x, e.y, 8, ['#ffffff', e.col], { k: 'star', gr: 0, smax: 120, lmax: .5 }); if (game === 'pop') ring(e.x, e.y, e.r * .7, e.r * 1.3, 'rgba(255,255,255,.8)', .25, 2); }
        if (e.life > .25) e.st = 'gone';
      }
    }
    // בועות לא נוגעות זו בזו
    if (game === 'pop') {
      const live = ents.filter(e => e.st === 'live');
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
        const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, ov = a.r + b.r + 4 - d;
        if (ov > 0) { const ux = dx / d, uy = dy / d, k = Math.min(ov, 60 * dt * 6) * .5; a.x -= ux * k; b.x += ux * k; a.y -= uy * k * .5; b.y += uy * k * .5; }
      }
      for (const e of live) e.x = clamp(e.x, e.r + 2, W - e.r - 2);
    }
    for (let i = ents.length - 1; i >= 0; i--) if (ents[i].st === 'gone') ents.splice(i, 1);

    // יריות כוכב (בועות)
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t += dt; const k = clamp(s.t / s.dur, 0, 1);
      s.x = s.sx + (s.e.x - s.sx) * k; s.y = s.sy + (s.e.y - s.sy) * k - Math.sin(k * Math.PI) * L.m * .05;
      if (!reduce) parts.push({ k: 'dot', x: s.x, y: s.y, vx: rnd(-30, 30), vy: rnd(-30, 30), gr: 0, life: .25, max: .25, c: pick(['#ffe36e', '#fff']), r: L.m * .008 });
      if (k >= 1) { shots.splice(i, 1); popBubble(s.e); }
    }

    // הגיבור
    if (game === 'catch') {
      if (keyL || keyR) { P.keys = 1; P.tx = P.x + ((keyR ? 1 : 0) - (keyL ? 1 : 0)) * W * (kids ? .9 : 1.25) * dt * 4; }
      P.tx = clamp(P.tx, L.bw * .5, W - L.bw * .5);
      const nx = P.x + (P.tx - P.x) * Math.min(1, dt * (P.keys ? 14 : 16));
      P.vx = (nx - P.x) / Math.max(dt, .001); P.x = nx;
      P.tilt += (clamp(P.vx / W * .35, -.22, .22) - P.tilt) * Math.min(1, dt * 10);
      P.walk += Math.min(Math.abs(P.vx) / W * 18, 14) * dt;
    } else { P.x = W / 2; P.tilt += (P.aim * .35 - P.tilt) * Math.min(1, dt * 6); P.aim *= Math.pow(.2, dt); }
    P.hopT = Math.max(0, P.hopT - dt); P.sadT = Math.max(0, P.sadT - dt); P.squash = Math.max(0, P.squash - dt * 4);

    // רקע חי
    for (const b of bgBubbles) { b.y -= b.v * dt; if (b.y < -10) { b.y = H + 10; b.x = rnd(0, W); } }
    for (const c of clouds) { c.x += c.v * dt; if (c.x > W + 160) c.x = -160; }

    // חלקיקים וטקסטים
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(.35, dt); if (p.rot != null) p.rot += p.vr * dt;
    }
    for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.life -= dt; f.y -= L.m * .07 * dt; if (f.life <= 0) floats.splice(i, 1); }
    shownScore += (score - shownScore) * Math.min(1, dt * 10); if (Math.abs(score - shownScore) < .5) shownScore = score;
    scoreBump = Math.max(0, scoreBump - dt * 4); comboBump = Math.max(0, comboBump - dt * 4); spkPulse = Math.max(0, spkPulse - dt * .7);
    flashA = Math.max(0, flashA - dt * 1.4); shakeT = Math.max(0, shakeT - dt); if (!shakeT) shakeA = 0;
    for (let i = 0; i < 3; i++) heartAnim[i] = Math.max(0, heartAnim[i] - dt * 1.5);
  }

  /* ---- ציור ---- */
  function drawLabel(x, y, label, maxW, maxH, opt = {}) {
    if (emojiOnly(label)) {
      const gs = graphemes(label), s = Math.min(maxH * 1.05, maxW / gs.length);
      gs.forEach((e, i) => g.drawImage(emojiSprite(e), x + (gs.length / 2 - i - 1) * s, y - s * .55, s, s));
      return;
    }
    const heb = HEB.test(label), fam = heb ? LETTERS : DISP, emo = EMOJI.test(label), wt = heb ? 800 : 700;
    let fs = maxH * (label === 'י' ? 1.35 : 1); g.font = font(wt, fs, fam, emo);
    const w = g.measureText(label).width; if (w > maxW) { fs *= maxW / w; g.font = font(wt, fs, fam, emo); }
    g.direction = heb ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const oy = heb ? fs * .1 : fs * .04;
    g.lineJoin = 'round'; g.lineWidth = Math.max(2, fs * (heb ? .15 : .2)); g.strokeStyle = opt.stroke || INK; g.strokeText(label, x, y + oy);
    g.fillStyle = opt.fill || '#fff'; g.fillText(label, x, y + oy);
  }
  function drawGlow(x, y, r) {
    const pu = .5 + .5 * Math.sin(t * 8);
    g.save(); g.globalAlpha = .55 + .35 * pu;
    const gr = g.createRadialGradient(x, y, r * .8, x, y, r * 1.6); gr.addColorStop(0, 'rgba(255,227,110,.9)'); gr.addColorStop(1, 'rgba(255,227,110,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 1.6, 0, 7); g.fill();
    g.lineWidth = Math.max(3, r * .1); g.strokeStyle = '#ffe36e'; g.beginPath(); g.arc(x, y, r * (1.12 + .08 * pu), 0, 7); g.stroke();
    g.restore();
    if (!reduce && Math.random() < .25) parts.push({ k: 'star', x: x + rnd(-r, r), y: y + rnd(-r, r), vx: 0, vy: -40, gr: 0, life: .5, max: .5, c: '#fff6c8', r: L.m * .01, rot: 0, vr: 3 });
  }
  function drawBubble(e) {
    let { x, y, r } = e;
    const age = t - e.born, pin = clamp(age / .3, 0, 1), sc = .35 + .65 * backOut(pin);
    let alpha = 1, col = e.col;
    if (e.st === 'sad') { col = '#8b8f9e'; const k = e.life / .55; r *= 1 - k * .35; alpha = 1 - k * .3; }
    if (e.st === 'puff') { if (e.life < 0) { /* ממתין */ } else { r *= 1 + e.life * 1.5; alpha = 1 - e.life / .25; } }
    if (e.st === 'hit') r *= 1 + .1 * Math.sin(t * 40);
    if (hint && e.ok && e.st === 'live') drawGlow(x, y, r);
    const wq = Math.sin(t * 5 + e.ph) * .045;
    g.save(); g.globalAlpha = clamp(alpha, 0, 1); g.translate(x, y); g.scale(sc * (1 + wq), sc * (1 - wq));
    const gr = g.createRadialGradient(-r * .35, -r * .4, r * .05, 0, 0, r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, hexA(col.startsWith('#') ? col : '#8b8f9e', .38));
    gr.addColorStop(.82, hexA(col.startsWith('#') ? col : '#8b8f9e', .62)); gr.addColorStop(1, hexA(col.startsWith('#') ? col : '#8b8f9e', .95));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.lineWidth = Math.max(2, r * .07); g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-r * .42, -r * .5, r * .2, r * .11, -.7, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1.5, r * .05); g.beginPath(); g.arc(0, 0, r * .8, .2, 1.1); g.stroke();
    if (e.st !== 'puff' || e.life < .08) drawLabel(0, 0, e.label, r * 1.45, r * .9, { stroke: e.st === 'sad' ? '#4b4f5e' : INK, fill: e.st === 'sad' ? '#e6e7ec' : '#fff' });
    if (e.st === 'sad') { g.lineWidth = Math.max(3, r * .1); g.strokeStyle = 'rgba(255,97,87,.9)'; g.beginPath(); g.moveTo(-r * .45, -r * .45); g.lineTo(r * .45, r * .45); g.moveTo(r * .45, -r * .45); g.lineTo(-r * .45, r * .45); g.globalAlpha *= .35; g.stroke(); }
    g.restore();
  }
  function drawItem(e) {
    let { x, y, r } = e, alpha = 1, col = e.col;
    if (e.st === 'caught') { const k = clamp(e.life / .22, 0, 1); r *= 1 - k * .6; }
    if (e.st === 'bad') { col = '#8b8f9e'; alpha = clamp(1 - e.life * .8, 0, 1); }
    if (e.st === 'puff') { if (e.life >= 0) { r *= 1 + e.life * 1.5; alpha = 1 - e.life / .25; } }
    if (e.st === 'live') alpha = clamp((t - e.born) / .2, 0, 1);
    if (hint && e.ok && e.st === 'live') drawGlow(x, y, r);
    g.save(); g.globalAlpha = clamp(alpha, 0, 1); g.translate(x, y);
    // צל קטן מתחת
    g.save(); g.rotate(e.rot);
    // מטבע/סוכריה: טבעת צבעונית, דיסק פנימי
    g.fillStyle = shade(col.startsWith('#') ? col : '#8b8f9e', -.35); g.beginPath(); g.arc(0, r * .1, r, 0, 7); g.fill();
    const gr = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
    gr.addColorStop(0, shade(col.startsWith('#') ? col : '#8b8f9e', .45)); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.lineWidth = Math.max(2.5, r * .09); g.strokeStyle = INK; g.stroke();
    // שיניים קטנות סביב (נראה כמו סוכריה/מדליה מסתובבת)
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * r * .82, Math.sin(a) * r * .82, r * .07, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-r * .38, -r * .45, r * .22, r * .12, -.6, 0, 7); g.fill();
    g.restore();
    drawLabel(0, 0, e.label, r * 1.45, r * .95, { stroke: e.st === 'bad' ? '#4b4f5e' : INK });
    g.restore();
  }
  function drawHero(x, feet, h) {
    const hop = P.hopT > 0 ? Math.sin((1 - P.hopT / .45) * Math.PI) * h * .2 : 0;
    const walkB = game === 'catch' ? Math.abs(Math.sin(P.walk * 2.2)) * h * .04 : 0;
    const sad = P.sadT > 0 ? Math.sin(t * 46) * h * .035 * (P.sadT / .7) : 0;
    const breathe = 1 + Math.sin(t * 3) * .015;
    // צל
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, feet, h * .32 * (1 - hop / h), h * .07, 0, 0, 7); g.fill();
    g.save(); g.translate(x + sad, feet - hop - walkB); g.rotate(P.tilt); g.scale(1 / breathe, breathe);
    if (invuln > 0 && Math.floor(t * 16) % 2) g.globalAlpha = .45;
    if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
      const ar = heroImg.naturalWidth / heroImg.naturalHeight, w = h * ar;
      g.drawImage(heroImg, -w / 2, -h, w, h);
    } else drawCritter(g, h, t, P.sadT > 0 ? -1 : P.hopT > 0 ? 1 : 0);
    g.restore();
    if (P.sadT > 0) { const s = h * .25; g.globalAlpha = clamp(P.sadT * 2, 0, 1); g.drawImage(emojiSprite('💦'), x + h * .3, feet - h * 1.05 - (1 - P.sadT) * h * .2, s, s); g.globalAlpha = 1; }
  }
  function drawWand() {   // כוכב קסם מעל הגיבור – ממנו יוצאות היריות
    const x = W / 2 + P.tilt * L.heroH, y = L.feet - L.heroH * 1.25 + Math.sin(t * 3) * L.heroH * .04, r = L.heroH * .16;
    const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.4); gr.addColorStop(0, 'rgba(255,240,170,.9)'); gr.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill();
    star(x, y, r, '#ffe36e', t * 1.5); g.lineWidth = Math.max(2, r * .15); g.strokeStyle = INK; g.stroke();
  }
  function star(x, y, r, c, rot = 0, pts = 5) {
    g.beginPath();
    for (let i = 0; i < pts * 2; i++) { const a = rot + i * Math.PI / pts - Math.PI / 2, rr2 = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
    g.closePath(); g.fillStyle = c; g.fill();
  }
  function drawBasket(front) {
    const x = P.x, w = L.bw, h = L.bkh, top = L.rimY, sq = P.squash;
    const sx = 1 + sq * .14, sy = 1 - sq * .18;
    g.save(); g.translate(x, top + h); g.rotate(P.tilt * .6); g.scale(sx, sy); g.translate(0, -h);
    if (!front) {
      g.fillStyle = '#6b3d14'; g.beginPath(); g.ellipse(0, 0, w * .5, h * .2, 0, 0, 7); g.fill();
      g.fillStyle = '#4a2a0c'; g.beginPath(); g.ellipse(0, h * .02, w * .44, h * .14, 0, 0, 7); g.fill();
    } else {
      g.beginPath(); g.moveTo(-w * .5, 0); g.lineTo(w * .5, 0); g.lineTo(w * .38, h); g.quadraticCurveTo(0, h * 1.12, -w * .38, h); g.closePath();
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9954a'); gr.addColorStop(1, '#a8652a');
      g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(2.5, w * .02); g.strokeStyle = INK; g.stroke();
      g.save(); g.clip();
      g.strokeStyle = 'rgba(90,45,10,.45)'; g.lineWidth = Math.max(1.5, w * .012);
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-w * .5, h * i / 4); g.lineTo(w * .5, h * i / 4); g.stroke(); }
      for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * w * .1, 0); g.lineTo(i * w * .08, h * 1.1); g.stroke(); }
      g.restore();
      rr(g, -w * .53, -h * .12, w * 1.06, h * .24, h * .12); g.fillStyle = '#e8a85c'; g.fill(); g.lineWidth = Math.max(2.5, w * .02); g.strokeStyle = INK; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-w * .45, -h * .07, w * .9, h * .05);
    }
    g.restore();
  }
  function drawArms() {   // ידיים שמחזיקות את הסל
    const h = L.heroH, img = heroImg && heroImg.complete && heroImg.naturalWidth > 0;
    const sh = img ? h * .17 : h * .34, sy = L.feet - h * (img ? .6 : .52), by = L.rimY + L.bkh * .75, bx = L.bw * .36;
    g.save(); g.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const x0 = P.x + sd * sh, x1 = P.x + sd * bx + P.tilt * h * .3;
      g.beginPath(); g.moveTo(x0, sy); g.quadraticCurveTo(x0 + sd * h * .12, (sy + by) / 2, x1, by);
      g.lineWidth = h * .09; g.strokeStyle = INK; g.stroke();
      g.lineWidth = h * .055; g.strokeStyle = img ? '#f1c39b' : '#8b55ee'; g.stroke();
    }
    g.restore();
  }
  function drawPill(xEdge, y, h, icon, text, alignRight, bump, bg = 'rgba(20,14,50,.78)') {
    g.font = font(700, h * .62, DISP); const tw = g.measureText(text).width, is = h * .72;
    const w = is + tw + h * .75, x = alignRight ? xEdge - w : xEdge, s = 1 + bump * .18;
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(s, s); g.translate(-(x + w / 2), -(y + h / 2));
    rr(g, x, y, w, h, h / 2); g.fillStyle = bg; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.22)'; g.stroke();
    g.drawImage(emojiSprite(icon), x + w - is - h * .2, y + (h - is) / 2 - is * .04, is, is);
    g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.fillText(text, x + h * .3 + tw / 2, y + h * .54);
    g.restore();
    return w;
  }
  function drawHUD() {
    const { pad, tbY, tbH, pillY, pillH } = L;
    // סרגל זמן (מימין לשמאל)
    const bw = W - pad * 2, frac = clamp(left / DUR, 0, 1);
    rr(g, pad, tbY, bw, tbH, tbH / 2); g.fillStyle = 'rgba(10,6,30,.5)'; g.fill();
    const col = frac > .5 ? '#3ddc84' : frac > .2 ? '#ffc928' : '#ff6157', fw = Math.max(tbH, bw * frac);
    rr(g, pad + bw - fw, tbY, fw, tbH, tbH / 2); g.fillStyle = col;
    if (!kids && left <= 10 && phase === 'play') g.globalAlpha = .6 + .4 * Math.abs(Math.sin(t * 6));
    g.fill(); g.globalAlpha = 1;
    rr(g, pad + bw - fw + 2, tbY + 1.5, Math.max(0, fw - 4), tbH * .35, tbH * .2); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
    // ניקוד (ימין)
    drawPill(W - pad, pillY, pillH, '⭐', String(Math.round(shownScore)), true, scoreBump);
    // שמאל: לבבות + קומבו
    let x = pad;
    if (game === 'catch' && !kids) {
      const hs = pillH * .82;
      for (let i = 0; i < 3; i++) {
        const lost = i >= hearts, a = heartAnim[i], s = hs * (1 + a * .6);
        g.globalAlpha = lost ? .5 + a * .5 : 1;
        g.drawImage(emojiSprite(lost && a < .5 ? '🤍' : '❤️'), x + (hs - s) / 2 + (a ? Math.sin(t * 50) * 3 : 0), pillY + (pillH - s) / 2, s, s);
        g.globalAlpha = 1; x += hs * 1.02;
      }
      x += pad * .4;
    }
    if (combo >= 2) {
      const bg = combo >= 10 ? 'rgba(200,40,120,.9)' : combo >= 5 ? 'rgba(230,110,20,.9)' : 'rgba(20,14,50,.78)';
      const w = drawPill(x, pillY, pillH, '🔥', String(combo), false, comboBump, bg);
      const m = multOf(combo);
      if (m > 1) {
        const cx = x + w + pillH * .42, cy = pillY + pillH / 2, r = pillH * .42 * (1 + comboBump * .25);
        g.fillStyle = '#ffc928'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
        g.font = font(700, r * .95, DISP); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('×' + m, cx, cy + r * .06);
      }
    }
  }
  function drawBannerOn() {
    if (!q || !L.banner) return;
    const B = L.banner, x = (W - B.bw) / 2, y = L.bY, k = backOut(clamp(bannerT, 0, 1));
    g.save(); g.translate(x + B.bw / 2, y + B.bh / 2); g.scale(.85 + .15 * k, Math.max(.05, k)); g.translate(-(x + B.bw / 2), -(y + B.bh / 2));
    g.drawImage(bnc, x, y, bnc.width / dpr, bnc.height / dpr);
    g.restore();
    if (kids) {   // 🔊 לשמוע שוב
      const s = spkPos(), pu = spkPulse > 0 ? 1 + .12 * Math.sin(t * 12) * spkPulse : 1 + .04 * Math.sin(t * 3), r = s.r * pu;
      g.fillStyle = INK; g.beginPath(); g.arc(s.x, s.y + 3, r, 0, 7); g.fill();
      g.fillStyle = '#ffc928'; g.beginPath(); g.arc(s.x, s.y, r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.drawImage(emojiSprite('🔊'), s.x - r * .7, s.y - r * .72, r * 1.4, r * 1.4);
    }
  }
  function drawText(txt, x, y, size, fill, stroke = INK, scale = 1) {
    let icon = null; const m = txt.match(/^(\S+)\s+(.+)$/u);
    if (m && emojiOnly(m[1])) { icon = m[1]; txt = m[2]; }      // אימוג'י בהתחלה → ספרייט מימין לטקסט
    const heb = HEB.test(txt);
    g.save(); g.translate(x, y); g.scale(scale, scale);
    g.font = font(700, size, heb ? FONT : DISP); g.direction = heb ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const is = size * 1.05, tw = icon ? g.measureText(txt).width : 0, ox = icon ? -(is * 1.1) / 2 : 0;
    g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * .16); g.strokeStyle = stroke; g.strokeText(txt, ox, size * .04);
    g.fillStyle = fill; g.fillText(txt, ox, size * .04);
    if (icon) g.drawImage(emojiSprite(icon), ox + tw / 2 + is * .1, -is * .55, is, is);
    g.restore();
  }
  function drawParts() {
    for (const p of parts) {
      const a = clamp(p.life / p.max, 0, 1);
      g.globalAlpha = p.k === 'ring' ? a : Math.min(1, a * 1.6);
      if (p.k === 'ring') {
        const r = p.r1 + (p.r0 - p.r1) * a;
        g.lineWidth = p.w * a + .5; g.strokeStyle = p.c; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.stroke();
      } else if (p.k === 'star') star(p.x, p.y, p.r * 1.6, p.c, p.rot, 4);
      else if (p.k === 'conf') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); g.restore(); }
      else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (p.k === 'drop' ? .9 + a * .4 : 1), 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sk = shakeT > 0 ? shakeA * (shakeT / .3) : 0;
    if (sk) g.translate(rnd(-sk, sk), rnd(-sk, sk));
    g.drawImage(bgc, 0, 0, W, H);
    if (game === 'pop') {
      // קרני אור
      g.save(); g.globalAlpha = .07;
      for (let i = 0; i < 4; i++) {
        const a = Math.sin(t * .3 + i * 1.7) * .25, x0 = W * (.15 + i * .25);
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x0 - W * .03, 0); g.lineTo(x0 + W * .03, 0); g.lineTo(x0 + W * .12 + a * W, H); g.lineTo(x0 - W * .02 + a * W, H); g.closePath(); g.fill();
      }
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2;
      for (const b of bgBubbles) { g.beginPath(); g.arc(b.x + Math.sin(t + b.ph) * 6, b.y, b.r, 0, 7); g.stroke(); }
      drawHero(P.x, L.feet, L.heroH); drawWand();
      for (const e of ents) drawBubble(e);
      for (const s of shots) { star(s.x, s.y, L.m * .03, '#ffe36e', t * 12); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
    } else {
      for (const c of clouds) {
        const cx = c.x, cy = L.playTop + (L.rimY - L.playTop) * c.y, s = L.m * .07 * c.s;
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath();
        g.arc(cx, cy, s, 0, 7); g.arc(cx + s * 1.1, cy + s * .2, s * .8, 0, 7); g.arc(cx - s * 1.1, cy + s * .25, s * .75, 0, 7); g.arc(cx + s * .4, cy - s * .5, s * .7, 0, 7); g.fill();
      }
      for (const e of ents) if (e.st !== 'caught') drawItem(e);
      drawHero(P.x, L.feet, L.heroH);
      drawArms();
      drawBasket(false);
      for (const e of ents) if (e.st === 'caught') drawItem(e);
      drawBasket(true);
    }
    drawParts();
    drawBannerOn();
    drawHUD();
    for (const f of floats) {
      const a = clamp(f.life / f.max, 0, 1), pin = clamp((f.max - f.life) / .18, 0, 1);
      g.globalAlpha = Math.min(1, a * 2.5); drawText(f.txt, f.x, f.y, f.size, f.c, INK, .4 + .6 * backOut(pin)); g.globalAlpha = 1;
    }
    if (flashA > 0) {
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75);
      gr.addColorStop(0, hexA(flashC, 0)); gr.addColorStop(1, hexA(flashC, flashA));
      g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (phase === 'count') {
      g.fillStyle = 'rgba(14,10,40,.5)'; g.fillRect(0, 0, W, H);
      const n = Math.floor(cdT), f = cdT - n, label = n < 3 ? String(3 - n) : TXT.go;
      const k = backOut(clamp(f / .35, 0, 1)), size = n < 3 ? L.m * .32 : L.m * .15;
      const cy = L.playTop + (H - L.playTop) * .42;
      g.globalAlpha = n < 3 ? clamp(1.25 - f, 0, 1) : 1;
      g.lineWidth = L.m * .02; g.strokeStyle = 'rgba(255,227,110,.6)'; g.beginPath(); g.arc(W / 2, cy, L.m * (.16 + f * .12), 0, 7); g.stroke();
      drawText(label, W / 2, cy, size, n < 3 ? '#ffe36e' : '#7cf29a', '#1a1006', .3 + .7 * k);
      g.globalAlpha = 1;
      const info = ARCADE_GAMES.find(x => x.id === game);
      drawText(`${info.emoji} ${info.name}`, W / 2, cy - L.m * .3, L.m * .075, '#ffffff');
      if (!kids) {
        g.font = font(700, clamp(L.m * .042, 16, 28)); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = '#fff6e0'; g.fillText(info.desc, W / 2, cy + L.m * .27, W - L.pad * 2);
      }
    } else if (phase === 'end') {
      g.fillStyle = `rgba(14,10,40,${Math.min(.45, endT * .6)})`; g.fillRect(0, 0, W, H);
      drawParts();
      const k = backOut(clamp(endT / .5, 0, 1)), cy = H * .42;
      drawText(TXT.done, W / 2, cy, Math.min(L.m * .14, W * .13), '#ffe36e', '#1a1006', .3 + .7 * k);
      const k2 = backOut(clamp((endT - .35) / .45, 0, 1));
      if (endT > .35) drawText(`⭐ ${score}`, W / 2, cy + L.m * .17, L.m * .11, '#ffffff', '#1a1006', .3 + .7 * k2);
      if (endT > .6 && maxCombo >= 3) drawText(`🔥 ${maxCombo}`, W / 2, cy + L.m * .3, L.m * .065, '#ffb36b', '#1a1006', .3 + .7 * backOut(clamp((endT - .6) / .45, 0, 1)));
    }
  }

  /* ---- לולאה ---- */
  let raf = 0, last = 0, finished = false;
  function frame(now) {
    if (stopped) return;
    if (!host.isConnected || !cv.isConnected) { stop(); return; }
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    if (!paused) update(dt);
    if (!stopped) draw();
    raf = requestAnimationFrame(frame);
  }
  function endGame() {
    if (phase === 'end' || finished) return;
    phase = 'end'; endT = 0; pendingQ = -1;
    for (const e of ents) if (e.st === 'live') { e.st = 'puff'; e.life = -Math.random() * .3; }
    sound('win'); later(500, () => sound('cheer'));
    burst(W / 2, H * .42, 60, ['#ffe36e', '#7cf29a', '#ff8fb1', '#8fd3ff', '#ffffff'], { k: 'conf', gr: 380, up: 200, lmin: 1, lmax: 1.9, smax: 520 });
    if (kids) say(TXT.done);
  }
  function finish() {
    if (finished) return; finished = true;
    const res = { score, correct, wrong, maxCombo };
    stop();
    try { if (o.onEnd) o.onEnd(res); } catch (e) { /* */ }
  }
  function stop() {
    if (stopped) return;
    stopped = true; cancelAnimationFrame(raf);
    timers.forEach(clearTimeout); timers.clear();
    cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove);
    cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp);
    window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp);
    document.removeEventListener('visibilitychange', onVis);
    if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
    if (o.test && typeof window !== 'undefined' && window.__arcade && window.__arcade._id === hookId) delete window.__arcade;
  }

  resize();
  newQ(true);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.load) {   // הבאנר נשמר כתמונה – מציירים שוב כשהגופנים נטענים
    Promise.all([document.fonts.load(font(700, 32, DISP), '0123456789×'), document.fonts.load(font(700, 32, FONT), 'אבגדה')]).catch(() => {}).then(() => { if (!stopped) { layout(); renderBanner(); } });
  }
  paused = typeof document !== 'undefined' && document.hidden;
  if (kids) {
    const info = ARCADE_GAMES.find(x => x.id === game);
    const intro = say(info.desc);
    Promise.race([intro, new Promise(r => later(4500, r))]).then(() => { if (!stopped && qNo === 1) speakQ(); });
  } else if (q && !q.prompt && !q.show) later(3600, () => speakQ());

  /* ---- וו לבדיקות (רק כש־o.test) ---- */
  const hookId = Math.random();
  if (o.test && typeof window !== 'undefined') {
    window.__arcade = {
      _id: hookId,
      state: () => {
        const r = cv.getBoundingClientRect();
        return {
          game, kids, phase, score, combo, maxCombo, correct, wrong, hearts, left, hint, qNo,
          q: q && { prompt: q.prompt, show: q.show, options: q.options, answer: q.answer },
          player: game === 'catch' ? { x: r.left + P.x, y: r.top + L.rimY, w: L.bw } : null,
          targets: ents.filter(e => e.st === 'live').map(e => ({ x: r.left + e.x, y: r.top + e.y, r: e.r, label: e.label, ok: e.ok, visible: e.y + e.r * .5 < H && e.y > L.playTop + e.r * .3 })),
        };
      },
    };
  }
  raf = requestAnimationFrame(frame);
  return { stop };
}
