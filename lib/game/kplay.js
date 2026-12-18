/* 🎪 משחקי גן אמיתיים – לא "שאלה ושלוש תשובות", אלא משחק: דמות שזזה, גרירה, מטרה והפתעה בסוף.
   🎣 fish   – דגים עם אותיות שוחים בבריכה; נוגעים בדג הנכון והחכה תופסת אותו לדלי.
   🍪 munch  – גּוּלִי הרעב: גוררים לו אוכל לפה (ספירה, ו"יש לו כבר 2 – תן עוד 3"). בסוף הוא מגהק וגדל.
   🐸 frog   – צפרדע קופצת על עלים 0–10: לאן תגיע? הצפרדע באמת קופצת וסופרת את הקפיצות.
   🚂 train  – רכבת האותיות: גוררים כל תמונה לקרון של האות שבה היא מתחילה, והרכבת יוצאת לדרך.
   🙈 hide   – מחבואים: חיה מתחבאת מאחורי שיח עם אות/מספר. נוגעים בשיח – והיא קופצת "קוּקוּ!".
   🚀 build  – בונים טיל / מכונית / בית מצורות: גוררים כל צורה לצללית שלה, ובסוף זה ממריא / נוסע / נדלק.
   🫧 pop / 🧺 catch – משחקי האַרְקֵייד (arcade.js) עם אותיות או מספרים.
   אותו חוזה כמו kgames.js: ctx = { mark(okFirstTry), miss(), done() }. טעות = ctx.miss() (עולה מטבע),
   אחרי טעות ראשונה – רמז (זוהר), אחרי טעות שנייה – מראים את התשובה וממשיכים.
   גרירה: Pointer Events בלבד (אצבע ועכבר), touch-action:none על אזור המשחק – עובד באייפד. */
import { letterOf, NUM, THINGS, PRAISE, V, KSHAPES, KP, KP_ANIMALS, KP_FOOD } from './kinder-data.js';
import { friendSVG, colorOf } from './kgames.js';
import { SOUND, R as RL } from './kreading.js';
import { startArcade } from './arcade.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const wait = ms => new Promise(r => setTimeout(r, ms));
const dots = n => `<span class="kd-dots n${n}">${'<i></i>'.repeat(n)}</span>`;
const COLORS = ['#ff5d73', '#4a9bff', '#ffc928', '#3fcf6a', '#a06bff', '#ff8a3d', '#22c1c3'];
/** כל המילים של אות (עם תמונה), כולל המילה של הצליל */
const wordsOf = l => { const L = letterOf(l), S = SOUND[l], ws = [...L.words]; if (S && !ws.some(w => w[0] === S[2])) ws.push([S[2], S[3]]); return ws; };
const yod = l => (l === 'י' ? ' yod' : '');

/* ---------- ציורים (מקוריים) ---------- */
const fishSVG = c => `<svg viewBox="0 0 130 76" aria-hidden="true"><path d="M30 38 L4 14 Q12 38 4 62 Z" fill="${c}"/><path d="M62 10 Q74 0 88 8 L80 16 Z" fill="${c}" opacity=".8"/>
  <ellipse cx="74" cy="38" rx="50" ry="30" fill="${c}"/><ellipse cx="80" cy="46" rx="34" ry="14" fill="#fff" opacity=".22"/>
  <circle cx="106" cy="30" r="9" fill="#fff"/><circle cx="108" cy="30" r="4.5" fill="#2b1d55"/><path d="M114 46 q6 3 0 7" stroke="#2b1d55" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
/** גּוּלִי: מפלצת עגולה וחמודה עם עיניים על אנטנות. .open = פה פתוח */
const monsterSVG = () => `<svg viewBox="0 0 200 210" class="kp-mon-svg" aria-hidden="true">
  <ellipse cx="100" cy="204" rx="70" ry="6" fill="#000" opacity=".12"/>
  <ellipse cx="62" cy="192" rx="22" ry="12" fill="#4fae46"/><ellipse cx="138" cy="192" rx="22" ry="12" fill="#4fae46"/>
  <path d="M78 66 L64 26 M122 66 L136 26" stroke="#4fae46" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="100" cy="128" rx="84" ry="72" fill="#7bd46a"/>
  <circle cx="46" cy="108" r="8" fill="#5fbf55"/><circle cx="160" cy="140" r="10" fill="#5fbf55"/><circle cx="150" cy="96" r="6" fill="#5fbf55"/>
  <g class="kp-eye"><circle cx="64" cy="24" r="17" fill="#fff" stroke="#2b1d55" stroke-width="4"/><circle cx="67" cy="26" r="7" fill="#2b1d55"/><circle cx="70" cy="23" r="2.4" fill="#fff"/></g>
  <g class="kp-eye"><circle cx="136" cy="24" r="17" fill="#fff" stroke="#2b1d55" stroke-width="4"/><circle cx="133" cy="26" r="7" fill="#2b1d55"/><circle cx="136" cy="23" r="2.4" fill="#fff"/></g>
  <circle cx="54" cy="122" r="9" fill="#ff8fb1" opacity=".6"/><circle cx="146" cy="122" r="9" fill="#ff8fb1" opacity=".6"/>
  <g class="m-c"><path d="M66 110 Q100 140 134 110" stroke="#2b1d55" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M84 120 l5 9 l5 -7 M106 122 l5 7 l5 -9" fill="#fff" stroke="none"/></g>
  <g class="m-o"><ellipse cx="100" cy="116" rx="40" ry="32" fill="#5a1a3a"/><path d="M72 96 l8 11 l8 -11 M112 96 l8 11 l8 -11" fill="#fff"/><ellipse cx="100" cy="134" rx="24" ry="10" fill="#ff7aa2"/></g>
  </svg>`;
const bushSVG = () => `<svg viewBox="0 0 160 118" aria-hidden="true"><g fill="#2f9447"><circle cx="38" cy="78" r="36"/><circle cx="80" cy="54" r="46"/><circle cx="124" cy="78" r="34"/><rect x="16" y="72" width="128" height="44" rx="22"/></g>
  <g fill="#47b35c"><circle cx="58" cy="50" r="20"/><circle cx="104" cy="58" r="18"/><circle cx="36" cy="84" r="16"/><circle cx="128" cy="86" r="14"/></g>
  <g fill="#ff8fb1"><circle cx="70" cy="34" r="4"/><circle cx="118" cy="70" r="4"/><circle cx="30" cy="70" r="4"/></g></svg>`;
/** צורות (ב־100×100, נמתחות לגודל המקום) */
const SH = {
  circle: `<ellipse cx="50" cy="50" rx="46" ry="46"/>`, square: `<rect x="4" y="4" width="92" height="92" rx="6"/>`, rect: `<rect x="4" y="4" width="92" height="92" rx="6"/>`,
  triangle: `<path d="M50 4 L96 96 L4 96 Z"/>`, star: `<path d="M50 4 L61 37 L96 37 L68 58 L79 93 L50 72 L21 93 L32 58 L4 37 L39 37 Z"/>`,
  heart: `<path d="M50 92 C8 62 4 30 27 18 C39 12 48 20 50 30 C52 20 61 12 73 18 C96 30 92 62 50 92 Z"/>`,
};
const shapeSVG = (id, fill, cls = '') => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="${cls}"><g fill="${fill}" ${cls === 'ghost' ? 'stroke="#8f7fc8" stroke-width="3" stroke-dasharray="7 6" vector-effect="non-scaling-stroke"' : ''}>${SH[id]}</g></svg>`;
const shapeName = id => (KSHAPES.find(s => s[0] === id) || [, ''])[1];
/** התמונות לבנייה: [צורה, x, y, w, h, צבע] באחוזים של ריבוע התמונה */
const PICS = {
  rocket: [['triangle', 34, 2, 32, 26, '#ff5d73'], ['rect', 34, 28, 32, 46, '#9ec5ff'], ['circle', 41, 37, 18, 18, '#ffc928'], ['star', 37, 74, 26, 24, '#ff8a3d']],
  car: [['square', 34, 20, 30, 30, '#4a9bff'], ['rect', 6, 46, 88, 26, '#ff5d73'], ['circle', 14, 64, 24, 24, '#2b1d55'], ['circle', 62, 64, 24, 24, '#2b1d55']],
  house: [['triangle', 12, 4, 76, 36, '#ff5d73'], ['square', 22, 40, 56, 56, '#ffc928'], ['rect', 42, 66, 16, 30, '#8b5a2b'], ['circle', 28, 50, 14, 14, '#9ec5ff']],
};

/** h = { app, root, say, sound, later, confetti, kd, noteLetter, noteConf, distractors } */
export function createKPlay(h) {
  const { app, root, say, sound, later, confetti, kd } = h;
  const $ = s => root.querySelector(s);
  let curG = '';
  const gs = () => { const k = kd(); return (k.gs = k.gs || {}); };
  const rec = ok => { if (!curG) return; const m = gs(); m[curG] = [...(m[curG] || []), ok ? 1 : 0].slice(-10); };
  /** כמה מסיחים: קשה לו → פחות, קל לו לאורך זמן → יותר (כמו ב־kgames) */
  const ND = () => { const w = gs()[curG] || []; if (w.length < 5) return 2; const r = w.reduce((a, b) => a + b, 0) / w.length; return r < .5 ? 1 : r >= .9 && w.length >= 8 ? 3 : 2; };
  const known = () => (kd().letters || []);
  const noteLetter = (l, ok) => { try { h.noteLetter(l, ok); } catch (e) { /* */ } };
  const noteConf = (want, got) => { try { h.noteConf && h.noteConf(want, got); } catch (e) { /* */ } };
  const hook = o => { if (typeof window !== 'undefined') window.__kp = { g: curG, ...o }; };
  function star(el) {
    if (!el || !el.getBoundingClientRect) return; const r = el.getBoundingClientRect(), s = document.createElement('b'); s.className = 'kd-star fixed'; s.textContent = '⭐';
    s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(s); setTimeout(() => s.remove(), 1000);
  }
  const good = (el, line) => { sound('ok'); star(el); return Promise.race([say(line || pick(PRAISE)), wait(2600)]); };
  const wiggle = el => { if (!el) return; el.classList.remove('kd-no'); void el.offsetWidth; el.classList.add('kd-no'); };
  /** אחרי טעות: רגע של הקשבה – אי אפשר לגעת בכלום (בלי "ללחוץ עד שיוצא נכון") */
  const hold = (stage, ms = 1300) => { stage.classList.add('kp-hold'); later(() => stage.classList.remove('kp-hold'), ms); };
  const wrap = (cls, inner) => { app.innerHTML = `<div class="panel kd-in kp ${cls}">${inner}</div>`; window.scrollTo(0, 0); return root.querySelector('.kp-stage'); };
  const ask = line => { const b = $('.kp-ask'); if (b) { b.onclick = () => { sound('pop'); say(typeof line === 'function' ? line() : line); }; fast(b); } };
  const askBtn = '<button class="kp-ask" aria-label="again">🔊</button>';
  const rel = (el, stage) => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height }; };
  const inside = (r, x, y, pad = 0) => x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  /** כפתור מגע אמין: מפעיל ב־pointerup (גם אם הדפדפן לא שולח click אחרי גרירה), וה־click שבא אחריו לא מפעיל פעמיים */
  const fast = el => {
    const fn = el && el.onclick; if (!fn) return;
    let pid = null, pt = 0;
    el.onclick = e => { if (Date.now() - pt > 800) fn.call(el, e); };
    el.onpointerdown = e => { pid = e.pointerId; };
    el.onpointerup = e => { if (pid !== e.pointerId) return; pid = null; if (!inside(el.getBoundingClientRect(), e.clientX, e.clientY, 8)) return; pt = Date.now(); fn.call(el, e); };
    el.onpointercancel = () => { pid = null; };
  };

  /** 🤏 גרירה עם אצבע או עכבר. נגיעה בלי תזוזה = tap. drop(el, x, y) → true אם נקלט (אחרת חוזר למקום) */
  function draggable(el, { start, drop, tap, can }) {
    let id = null, sx = 0, sy = 0, moved = false;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => {
      if (id !== null || (can && !can(el)) || el.closest('.kp-hold')) return;
      e.preventDefault(); id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; el._dx = el._dy = 0;
      try { el.setPointerCapture(id); } catch (x) { /* */ }
      el.classList.add('drag'); if (start) start(el);
    });
    el.addEventListener('pointermove', e => {
      if (id !== e.pointerId) return; const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) > 10) moved = true;
      if (moved) { el._dx = dx; el._dy = dy; el.style.transform = `translate(${dx}px,${dy}px) scale(1.1)`; }
    });
    const back = () => { el._dx = el._dy = 0; el.classList.add('back'); el.style.transform = ''; setTimeout(() => el.classList.remove('back'), 320); };
    el.addEventListener('pointerup', e => {
      if (id !== e.pointerId) return; id = null; el.classList.remove('drag');
      if (!moved) { el.style.transform = ''; if (tap) tap(el); return; }
      let ok = false; try { ok = drop(el, e.clientX, e.clientY); } catch (x) { /* */ }
      if (!ok && el.isConnected) back();
    });
    el.addEventListener('pointercancel', e => { if (id !== e.pointerId) return; id = null; el.classList.remove('drag'); back(); });
  }

  /* ===================== 🎣 דיג אותיות ===================== */
  function fish(ctx, { focus, targets, need = 3 } = {}) {
    const ks = known().filter(x => x !== focus), T = targets && targets.length ? targets : [focus || pick(known()) || 'מ', ...(ks.length ? [pick(ks)] : [])];
    let r = 0;
    const round = () => {
      if (r >= T.length) return finale();
      const l = T[r], L = letterOf(l), [w, e] = pick(wordsOf(l)), others = h.distractors(l, Math.max(2, ND()));
      const line = KP.fishGo(L, w); let misses = 0, got = 0, busy = false, over = false;
      const stage = wrap('kp-fishg', `<div class="kp-stage kp-pond">
        <button class="kp-sign" id="kpSign"><span class="kp-sign-f">${friendSVG(l)}</span><span class="kp-sign-e">${e}</span></button>
        <div class="kp-boat">🛶<i>🧒</i></div><div class="kp-bucket" id="kpBucket"><span>🪣</span><i>${'<b></b>'.repeat(need)}</i></div>
        <svg class="kp-rod" aria-hidden="true"><line id="kpLine" stroke="#2b1d55" stroke-width="2.5"/></svg><div class="kp-hook" id="kpHook">🪝</div>
        <div class="kp-water"><i></i><i></i><i></i></div></div>`);
      say(line); ask(line); $('#kpSign').onclick = () => { sound('pop'); say(line); }; fast($('#kpSign'));
      hook({ want: l, need });
      const W = () => stage.clientWidth, H = () => stage.clientHeight;
      const fishW = () => (W() < 500 ? 104 : 128), lanes = [.42, .62, .82];
      const F = [];
      const add = (lab, lane, x, dir) => {
        const el = document.createElement('button'); el.className = 'kp-fish' + (dir < 0 ? ' left' : ''); el.dataset.v = lab;
        const c = COLORS[(F.length * 3 + lab.charCodeAt(0)) % COLORS.length];
        el.innerHTML = `${fishSVG(c)}<b class="${yod(lab).trim()}">${lab}</b>`; stage.appendChild(el);
        const f = { el, lab, lane, x, dir, v: (W() / 11) * (.8 + Math.random() * .4), st: 'swim', bob: Math.random() * 6 };
        el.onpointerdown = ev => { ev.preventDefault(); tapFish(f); };
        F.push(f); return f;
      };
      // 6 דגים: 3 נכונים (צריך 3), והשאר מסיחים
      const labs = shuffle([l, l, l, ...others.slice(0, 3)]);
      labs.forEach((lab, i) => { const lane = i % 3, dir = lane % 2 ? -1 : 1; add(lab, lane, (i < 3 ? .1 : .58) * W() + Math.random() * 40, dir); });
      let hookPos = null;
      const rodTip = () => { const b = stage.querySelector('.kp-boat'); const p = rel(b, stage); return { x: p.x - p.w * .1, y: p.y }; };
      let last = 0;
      const tick = t => {
        if (!stage.isConnected) return;
        const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
        const fw = fishW(), ww = W(), hh = H();
        for (const f of F) {
          if (f.st === 'swim' || f.st === 'flee') {
            const sp = f.st === 'flee' ? 5 : stage.classList.contains('kp-slow') && f.lab === l ? .45 : 1;
            f.x += f.dir * f.v * sp * dt; f.bob += dt * 2;
            if (f.dir > 0 && f.x > ww + 10) { if (f.st === 'flee') { f.st = 'gone'; f.el.remove(); continue; } f.x = -fw - 10; }
            if (f.dir < 0 && f.x < -fw - 10) { if (f.st === 'flee') { f.st = 'gone'; f.el.remove(); continue; } f.x = ww + 10; }
            f.el.style.transform = `translate(${f.x}px,${hh * lanes[f.lane] - 38 + Math.sin(f.bob) * 5}px)`;
          } else if (f.st === 'up' && hookPos) {
            f.el.style.transform = `translate(${hookPos.x - fw / 2}px,${hookPos.y + 4}px) rotate(${f.dir > 0 ? -70 : 70}deg)`;
          }
        }
        const tip = rodTip(), hp = hookPos || { x: tip.x, y: tip.y + 40 }, ln = $('#kpLine'), hk = $('#kpHook');
        if (ln) { ln.setAttribute('x1', tip.x); ln.setAttribute('y1', tip.y); ln.setAttribute('x2', hp.x); ln.setAttribute('y2', hp.y); }
        if (hk) hk.style.transform = `translate(${hp.x - 16}px,${hp.y - 10}px)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      /** החכה יורדת לדג, ומעלה אותו לדלי */
      const reel = f => new Promise(res => {
        f.st = 'hooked'; f.el.classList.add('hooked'); sound('whoosh');
        const tip = rodTip(), fw = fishW(), target = { x: f.x + fw / 2, y: H() * lanes[f.lane] - 10 }, t0 = performance.now();
        const down = now => {
          if (!stage.isConnected) return res();
          const k = Math.min(1, (now - t0) / 380); hookPos = { x: tip.x + (target.x - tip.x) * k, y: tip.y + 40 + (target.y - tip.y - 40) * k };
          if (k < 1) return requestAnimationFrame(down);
          f.st = 'up'; sound('pop'); const b = rel($('#kpBucket'), stage), t1 = performance.now();
          const up = now2 => {
            if (!stage.isConnected) return res();
            const q = Math.min(1, (now2 - t1) / 650), e2 = q * q * (3 - 2 * q); hookPos = { x: target.x + (b.x - target.x) * e2, y: target.y + (b.y - 30 - target.y) * e2 - Math.sin(Math.PI * q) * 60 };
            if (q < 1) return requestAnimationFrame(up);
            f.st = 'gone'; f.el.remove(); hookPos = null; got++;
            const dot = stage.querySelectorAll('#kpBucket b')[got - 1]; if (dot) dot.classList.add('on'); star($('#kpBucket')); sound('coin');
            res();
          };
          requestAnimationFrame(up);
        };
        requestAnimationFrame(down);
      });
      const refill = () => {   // תמיד יש דג נכון במים
        if (F.filter(f => f.st === 'swim' && f.lab === l).length < 1 + (need - got > 1 ? 1 : 0)) { const lane = rint(0, 2), dir = lane % 2 ? -1 : 1; add(l, lane, dir > 0 ? -fishW() : W() + 10, dir); }
      };
      const tapFish = f => {
        if (busy || over || f.st !== 'swim' || stage.classList.contains('kp-hold')) return;
        if (f.lab === l) {
          busy = true; f.el.classList.remove('glow');
          reel(f).then(() => {
            if (!stage.isConnected) return; busy = false;
            if (got >= need) {
              over = true; ctx.mark(misses === 0); if (misses === 0) noteLetter(l, true);
              good($('#kpBucket'), V.memOk(L)).then(() => later(() => { r++; round(); }, 300));
            } else { say(SOUND[l] ? SOUND[l][1] : L.name); refill(); }
          });
        } else {
          misses++; ctx.miss(); noteConf(l, f.lab); sound('bad'); f.st = 'flee'; f.el.classList.add('flee'); hold(stage);
          if (misses === 1) { noteLetter(l, false); stage.classList.add('kp-slow'); F.forEach(x => { if (x.lab === l && x.st === 'swim') x.el.classList.add('glow'); }); say(KP.fishNo(letterOf(f.lab))).then(() => (stage.isConnected && !over ? say(RL.sound(L, SOUND[l] || [l, l, w])) : null)); }   // רמז: הדגים הנכונים זוהרים ושוחים לאט
          else {   // טעות שנייה – החכה תופסת לבד את מה שנשאר
            over = true; rec(false);
            const auto = () => { if (!stage.isConnected) return; if (got >= need) { Promise.race([say(RL.reveal), wait(3600)]).then(() => later(() => { r++; round(); }, 400)); return; } refill(); const g = F.find(x => x.st === 'swim' && x.lab === l); if (!g) return later(auto, 300); g.el.classList.add('glow'); reel(g).then(auto); };
            later(auto, 900);
          }
          refill();
        }
      };
    };
    const finale = () => {
      const stage = wrap('kp-fishg', `<div class="kp-stage kp-pond"><div class="kp-water"><i></i><i></i><i></i></div><div class="kp-gold">🐠</div><div class="kp-splash">💦</div></div>`);
      sound('win'); confetti(50); hook({ end: true });
      Promise.race([say(KP.fishEnd), wait(4200)]).then(() => later(() => ctx.done(), 400));
      return stage;
    };
    round();
  }

  /* ===================== 🍪 להאכיל את גּוּלִי ===================== */
  function munch(ctx, { max = 5, add = false, rounds = 2 } = {}) {
    let q = 0, size = 1;
    const one = () => {
      if (q >= rounds) return finale();
      const [t, e] = pick(KP_FOOD), isAdd = add && q > 0 || add === 'all';
      let a = 0, b;
      if (isAdd) { a = rint(1, Math.max(1, max - 2)); b = rint(1, Math.max(1, Math.min(5, max - a))); } else b = rint(2, Math.max(2, max));
      const line = isAdd ? KP.munchAdd(a, b, t) : KP.munchGo(b, t), total = a + b;
      let given = 0, tries = 0, over = false;
      const stage = wrap('kp-munchg', `<div class="kp-stage kp-kitchen">${askBtn}
        <div class="kp-want" id="kpWant"><b>${isAdd ? '+' + b : b}</b><span class="kp-want-d">${dots(Math.min(b, 10))}</span></div>
        <div class="kp-mon" id="kpMon" style="--sz:${size}">${monsterSVG()}<div class="kp-belly" id="kpBelly"></div><div class="kp-burp" id="kpBurp">💨</div></div>
        <div class="kp-pile" id="kpPile">${Array.from({ length: Math.min(10, b + 3) }, (_, i) => `<button class="kp-food" data-i="${i}">${e}</button>`).join('')}</div>
        <button class="kp-bell" id="kpBell" aria-label="done">🔔</button></div>`);
      say(line); ask(line); hook({ want: b, have: a });
      const mon = $('#kpMon'), belly = $('#kpBelly');
      const drawBelly = () => { belly.innerHTML = `${Array(a).fill(`<i class="had">${e}</i>`).join('')}${Array(given).fill(`<i>${e}</i>`).join('')}`; belly.dataset.n = a + given; };
      drawBelly();
      const eat = el => {
        if (over || el.classList.contains('used')) return false;
        el.classList.add('used'); given++;
        const m = mon.getBoundingClientRect(), r = el.getBoundingClientRect();
        el.style.transition = 'transform .28s ease-in, opacity .28s'; el.style.transform = `translate(${m.left + m.width / 2 - (r.left + r.width / 2) + (el._dx || 0)}px,${m.top + m.height * .55 - (r.top + r.height / 2) + (el._dy || 0)}px) scale(.2)`; el.style.opacity = '0';
        mon.classList.add('open');
        later(() => { mon.classList.remove('open'); mon.classList.remove('chew'); void mon.offsetWidth; mon.classList.add('chew'); sound('pop'); drawBelly(); say(NUM[a + given] || String(a + given)); }, 260);
        return true;
      };
      root.querySelectorAll('.kp-food').forEach(f => draggable(f, {
        can: x => !over && !x.classList.contains('used'),
        start: () => { mon.classList.add('open'); say(''); },
        drop: (x, cx, cy) => { mon.classList.remove('open'); return inside(mon.getBoundingClientRect(), cx, cy, 30) ? eat(x) : false; },
        tap: x => eat(x),
      }));
      const reset = () => { given = 0; drawBelly(); root.querySelectorAll('.kp-food').forEach(f => { f.classList.remove('used'); f.style.transition = ''; f.style.transform = ''; f.style.opacity = ''; }); };
      $('#kpBell').onclick = () => {
        if (over) return; sound('ring');
        if (given === b) {
          over = true; ctx.mark(tries === 0); mon.classList.add('happy');
          good(mon, isAdd ? V.addOk(a, b, pick(PRAISE)) : V.numOk(b, pick(PRAISE))).then(() => later(() => { q++; size = Math.min(1.25, size + .1); one(); }, 300));
          return;
        }
        tries++; ctx.miss(); sound('bad'); wiggle(mon); hold(stage, 1600);
        if (given > b) { $('#kpBurp').classList.remove('on'); void mon.offsetWidth; $('#kpBurp').classList.add('on'); }
        const msg = given > b ? KP.munchMany : KP.munchFew;
        if (tries >= 2) {   // מראים: גּוּלִי מקבל בדיוק כמה שצריך
          over = true; rec(false); reset();
          const fs = [...root.querySelectorAll('.kp-food')];
          say(msg).then(() => { fs.slice(0, b).forEach((f, i) => later(() => { f.classList.add('glow'); over = false; eat(f); over = true; }, 300 + i * 700)); later(() => Promise.race([say(isAdd ? V.addOk(a, b, '') : NUM[b]), wait(3000)]).then(() => later(() => { q++; one(); }, 500)), 600 + b * 700); });
        } else { reset(); stage.classList.add('kp-hint'); say(msg).then(() => (stage.isConnected ? say(line) : null)); }   // רמז: הנקודות על השלט מראות כמה
      };
      fast($('#kpBell'));
    };
    const finale = () => {
      wrap('kp-munchg', `<div class="kp-stage kp-kitchen"><div class="kp-mon big happy" style="--sz:1.35">${monsterSVG()}<div class="kp-burp on">💨</div></div><div class="kp-hearts">💚 💛 💜</div></div>`);
      sound('win'); confetti(50); hook({ end: true });
      Promise.race([say(KP.munchEnd), wait(5000)]).then(() => later(() => ctx.done(), 400));
    };
    one();
  }

  /* ===================== 🐸 צפרדע קופצת ===================== */
  function frog(ctx, { max = 10, mode = 'add', rounds = 3 } = {}) {
    let q = 0; const used = new Set();
    const one = () => {
      if (q >= rounds) return finale();
      const md = mode === 'mix' ? (q % 2 ? 'sub' : 'add') : mode;
      let a, b, c;
      for (let k = 0; k < 20; k++) {
        if (md === 'to') { a = 0; c = rint(1, max); b = c; }
        else if (md === 'sub') { a = rint(3, max); b = rint(1, Math.min(4, a)); c = a - b; }
        else { a = rint(0, max - 2); b = rint(1, Math.min(4, max - a)); c = a + b; }
        if (!used.has(md + a + ':' + c)) break;
      }
      used.add(md + a + ':' + c);
      const line = md === 'to' ? KP.frogTo(c) : md === 'sub' ? KP.frogSub(a, b) : KP.frogAdd(a, b);
      let pos = a, tries = 0, busy = false, over = false;
      const stage = wrap('kp-frogg', `<div class="kp-stage kp-lake">${askBtn}<div class="kp-pads" id="kpPads">${[...Array(max + 1).keys()].map(i => `<button class="kp-pad" data-n="${i}"><b>${i}</b></button>`).join('')}</div>
        <div class="kp-frog" id="kpFrog"><span>🐸</span><i class="kp-hops" id="kpHops"></i></div><div class="kp-fly" id="kpFly">🪰</div></div>`);
      say(line); ask(line); hook({ want: c, from: a, mode: md });
      const pads = [...root.querySelectorAll('.kp-pad')], fr = $('#kpFrog');
      // פריסה בנחש: כמה עלים בשורה לפי הרוחב
      const lay = () => {
        const W = stage.clientWidth - 20, per = W >= 760 ? Math.min(max + 1, 11) : W >= 520 ? 6 : 4, rows = Math.ceil((max + 1) / per), cw = W / per;
        const sz = Math.min(84, cw - 8), rh = Math.min(sz + 34, (stage.clientHeight - 90) / rows);
        const top0 = Math.max(70, (stage.clientHeight - rows * rh) / 2 + 20);
        pads.forEach((p, i) => { const row = Math.floor(i / per), col = row % 2 ? per - 1 - (i % per) : i % per;   // שורה זוגית משמאל לימין (ציר מספרים), אי־זוגית חוזרת
          p.style.width = p.style.height = sz + 'px'; p.style.left = (10 + col * cw + (cw - sz) / 2) + 'px'; p.style.top = (top0 + row * rh) + 'px'; });
        place(pos, false);
      };
      const place = (n, anim = true) => { const p = pads[n]; if (!p) return; fr.style.transition = anim ? 'left .32s ease-in-out, top .32s ease-in-out' : 'none'; fr.style.left = (p.offsetLeft + p.offsetWidth / 2) + 'px'; fr.style.top = (p.offsetTop + p.offsetHeight * .42) + 'px'; };
      lay(); requestAnimationFrame(lay);
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (stage.isConnected) lay(); else ro.disconnect(); }) : null; if (ro) ro.observe(stage);
      /** קופצים מ־pos ל־to, עלה אחרי עלה; סופרים בקול אם count */
      const hopTo = (to, count, ms = 720) => new Promise(res => {
        const dir = to > pos ? 1 : -1; let k = 0;
        const step = () => {
          if (!stage.isConnected) return res(k);
          if (pos === to) return res(k);
          pos += dir; k++; place(pos); fr.classList.remove('hop'); void fr.offsetWidth; fr.classList.add('hop'); sound('pop');
          if (count) say(NUM[k] || String(k));
          later(step, ms);
        };
        step();
      });
      const win = () => {
        over = true; ctx.mark(tries === 0); const fly = $('#kpFly'), p = pads[c];
        fly.style.left = (p.offsetLeft + p.offsetWidth / 2) + 'px'; fly.style.top = (p.offsetTop - 30) + 'px'; fly.classList.add('on');
        later(() => { fr.classList.add('gulp'); fly.classList.add('eaten'); sound('magic'); }, 700);
        later(() => good(p, KP.frogOk(c)).then(() => later(() => { q++; one(); }, 300)), 1100);
      };
      pads.forEach(p => p.onclick = () => {
        const x = +p.dataset.n;
        if (busy || over || stage.classList.contains('kp-hold') || x === pos) return;
        busy = true; sound('tap');
        hopTo(x, true).then(k => {
          if (!stage.isConnected) return; busy = false;
          if (x === c) return win();
          tries++; ctx.miss(); sound('bad'); wiggle(fr); hold(stage, 1800);
          const msg = md === 'to' ? KP.frogNoTo(x, c) : KP.frogNo(k, b);
          if (tries >= 2) {   // מראים: הצפרדע חוזרת וקופצת נכון
            over = true; rec(false);
            say(msg).then(() => { if (!stage.isConnected) return; pos = a; place(a); later(() => hopTo(c, true).then(() => { if (!stage.isConnected) return; pads[c].classList.add('glow'); Promise.race([say(RL.reveal), wait(3600)]).then(() => later(() => { q++; one(); }, 400)); }), 600); });
          } else {
            say(msg).then(() => { if (!stage.isConnected) return; pos = a; place(a); pads[a].classList.add('glow');
              if (md !== 'to') { $('#kpHops').innerHTML = dots(Math.min(b, 10)); fr.classList.add('show-hops'); }   // רמז: כמה קפיצות – נקודות מעל הצפרדע
              later(() => say(line), 400); });
          }
        });
      });
      pads.forEach(fast);
    };
    const finale = () => {
      wrap('kp-frogg', `<div class="kp-stage kp-lake"><div class="kp-party">${'<span>🐸</span>'.repeat(5)}</div><div class="kp-party2">🪷 🪷 🪷</div></div>`);
      sound('win'); confetti(50); hook({ end: true });
      Promise.race([say(KP.frogEnd), wait(4500)]).then(() => later(() => ctx.done(), 400));
    };
    one();
  }

  /* ===================== 🚂 רכבת האותיות ===================== */
  function train(ctx, { letters, per = 2 } = {}) {
    let ls = [...new Set((letters && letters.length ? letters : known().slice(-2)).filter(l => letterOf(l)))];
    if (ls.length < 2) ls = [...ls, ...h.distractors(ls[0] || 'מ', 2 - ls.length)].slice(0, 2);
    ls = ls.slice(0, 3);
    const usedE = new Set(), cargo = shuffle(ls.flatMap(l => shuffle(wordsOf(l)).filter(([, e]) => !usedE.has(e) && usedE.add(e)).slice(0, per).map(([w, e]) => ({ l, w, e, tries: 0 }))));
    const cars = shuffle(ls);
    const stage = wrap('kp-traing', `<div class="kp-stage kp-station">${askBtn}
      <div class="kp-train" id="kpTrain" dir="ltr"><span class="kp-engine">🚂<i class="kp-smoke">☁️</i></span>${cars.map(l => `<button class="kp-car" data-l="${l}" style="--c:${colorOf(l)}"><b class="${yod(l).trim()}">${l}</b><span class="kp-load"></span><i></i><i></i></button>`).join('')}</div>
      <div class="kp-rail"></div>
      <div class="kp-cargo" id="kpCargo">${cargo.map((c, i) => `<button class="kp-ci" data-i="${i}">${c.e}</button>`).join('')}</div></div>`);
    say(KP.trainGo); ask(KP.trainGo); hook({ cargo: cargo.map(c => [c.e, c.l]) });
    let sel = null, left = cargo.length, busy = false;
    const carsEl = [...root.querySelectorAll('.kp-car')];
    const place = (item, car) => {
      const c = cargo[+item.dataset.i], L = letterOf(car.dataset.l);
      if (busy) return false;
      if (c.l === car.dataset.l) {
        item.classList.add('used'); item.style.transform = ''; item.remove(); left--;
        const s = document.createElement('span'); s.textContent = c.e; car.querySelector('.kp-load').appendChild(s);
        carsEl.forEach(x => x.classList.remove('glow')); car.classList.remove('bump'); void car.offsetWidth; car.classList.add('bump'); sound('pop'); star(car);
        ctx.mark(c.tries === 0); noteLetter(c.l, c.tries === 0);
        if (left <= 0) { busy = true; later(go, 900); Promise.race([say(KP.trainOk(c.w, L)), wait(1600)]); }
        else Promise.race([say(KP.trainOk(c.w, L)), wait(1600)]);
        return true;
      }
      c.tries++; ctx.miss(); noteConf(c.l, car.dataset.l); sound('bad'); wiggle(car); hold(stage, 1300);
      if (c.tries === 1) noteLetter(c.l, false);
      if (c.tries >= 2) {   // מראים: התמונה נוסעת לבד לקרון הנכון
        rec(false); const right = carsEl.find(x => x.dataset.l === c.l); right.classList.add('glow');
        say(KP.trainNo(c.w, L)).then(() => { if (!stage.isConnected || !item.isConnected) return; item.remove(); left--; const s = document.createElement('span'); s.textContent = c.e; right.querySelector('.kp-load').appendChild(s); right.classList.remove('glow'); sound('page');
          say(`${c.w}, ${letterOf(c.l).name}!`); if (left <= 0) { busy = true; later(go, 1400); } });
      } else {
        say(KP.trainNo(c.w, L)).then(() => { if (stage.isConnected && item.isConnected) carsEl.find(x => x.dataset.l === c.l).classList.add('glow'); });   // רמז: הקרון הנכון זוהר
      }
      return false;
    };
    const carAt = (x, y) => carsEl.find(c => inside(c.getBoundingClientRect(), x, y, 14));
    root.querySelectorAll('.kp-ci').forEach(it => draggable(it, {
      can: () => !busy,
      start: x => { const c = cargo[+x.dataset.i]; say(c.w); },
      drop: (x, cx, cy) => { const car = carAt(cx, cy); return car ? place(x, car) : false; },
      tap: x => { root.querySelectorAll('.kp-ci').forEach(y => y.classList.toggle('sel', y === x)); sel = x; say(cargo[+x.dataset.i].w); },
    }));
    carsEl.forEach(car => car.onclick = () => {
      if (stage.classList.contains('kp-hold')) return;
      if (sel && sel.isConnected) { const s = sel; sel = null; s.classList.remove('sel'); place(s, car); return; }
      const L = letterOf(car.dataset.l); sound('pop'); say(RL.sound(L, SOUND[L.l] || [L.l, L.l, L.l]));
    });
    carsEl.forEach(fast);
    const go = () => {
      if (!stage.isConnected) return; hook({ end: true });
      sound('go'); later(() => sound('whoosh'), 500); $('#kpTrain').classList.add('go'); confetti(40);
      Promise.race([say(KP.trainEnd), wait(4000)]).then(() => later(() => { sound('win'); ctx.done(); }, 500));
    };
  }

  /* ===================== 🙈 מחבואים ===================== */
  function hide(ctx, { mode = 'l', targets, max = 10, sum = false, n = 3 } = {}) {
    const T = targets && targets.length ? targets : mode === 'l' ? [known().slice(-1)[0] || 'מ', ...shuffle(known()).slice(0, n - 1)] : Array.from({ length: n }, () => rint(1, max));
    const animals = shuffle(KP_ANIMALS); let r = 0; const found = [];
    const round = () => {
      if (r >= T.length) return finale();
      const tg = mode === 'l' ? String(T[r]) : +T[r], A = animals[r % animals.length], cnt = 2 + ND();
      const opts = shuffle([tg, ...(mode === 'l' ? h.distractors(tg, cnt - 1) : shuffle([...Array(max + 1).keys()].filter(x => x !== tg && x > 0)).slice(0, cnt - 1))]);
      const [x1, y1] = sum && mode === 'n' && tg >= 2 ? (() => { const x = rint(1, tg - 1); return [x, tg - x]; })() : [0, 0];
      const line = mode === 'l' ? KP.hideL(A[0], letterOf(tg)) : x1 ? KP.hideSum(A[0], x1, y1) : KP.hideN(A[0], tg);
      let tries = 0, over = false, ready = false;
      const stage = wrap('kp-hideg', `<div class="kp-stage kp-garden">${askBtn}
        <div class="kp-bushes n${opts.length}">${opts.map(o => `<button class="kp-bush" data-v="${o}"><span class="kp-peek">${String(o) === String(tg) ? A[1] : pick(['🐌', '🍄', '🧦', '🦔', '🐞', '🥾'])}</span>${bushSVG()}<b class="kp-btag${mode === 'l' ? yod(String(o)) : ''}">${mode === 'l' ? o : `${o}`}</b></button>`).join('')}</div>
        <div class="kp-cover" id="kpCover"><span>🙈</span><i id="kpCnt"></i></div></div>`);
      hook({ want: tg });
      // עוצמים עיניים: אחת, שתיים, שלוש – והחיה מתחבאת
      const cover = $('#kpCover');
      [1, 2, 3].forEach(i => later(() => { const c = $('#kpCnt'); if (c) c.textContent = i; sound('tick'); }, 500 + i * 550));
      Promise.race([say(KP.hideClose), wait(3200)]).then(() => {
        if (!stage.isConnected) return; cover.classList.add('off'); sound('whoosh'); ready = true;
        root.querySelectorAll('.kp-bush').forEach((b, i) => later(() => { b.classList.add('rustle'); later(() => b.classList.remove('rustle'), 500); }, i * 120));
        say(line); ask(line);
      });
      root.querySelectorAll('.kp-bush').forEach(b => b.onclick = () => {
        if (!ready || over || b.classList.contains('open') || stage.classList.contains('kp-hold')) return;
        b.classList.add('open');
        if (b.dataset.v === String(tg)) {
          over = true; ctx.mark(tries === 0); if (mode === 'l') noteLetter(tg, tries === 0); found.push(A[1]); sound('magic'); star(b);
          later(() => good(b, KP.hideOk(A[0])).then(() => later(() => { r++; round(); }, 400)), 300);
          return;
        }
        tries++; ctx.miss(); sound('bad'); hold(stage, 1500); if (mode === 'l') { noteConf(tg, b.dataset.v); if (tries === 1) noteLetter(tg, false); }
        const no = mode === 'l' ? KP.hideNoL(letterOf(b.dataset.v)) : KP.hideNoN(+b.dataset.v);
        const right = [...root.querySelectorAll('.kp-bush')].find(x => x.dataset.v === String(tg));
        if (tries >= 2) { over = true; rec(false); say(no).then(() => { if (!stage.isConnected) return; right.classList.add('open', 'glow'); sound('magic'); found.push(A[1]); Promise.race([say(RL.reveal), wait(3600)]).then(() => later(() => { r++; round(); }, 400)); }); }
        else say(no).then(() => { if (!stage.isConnected) return; right.classList.add('glow'); say(line); });   // רמז: השיח הנכון זוהר
      });
      root.querySelectorAll('.kp-bush').forEach(fast);
    };
    const finale = () => {
      wrap('kp-hideg', `<div class="kp-stage kp-garden"><div class="kp-party">${found.map(e => `<span>${e}</span>`).join('')}</div></div>`);
      sound('cheer'); confetti(50); hook({ end: true });
      Promise.race([say(KP.hideEnd), wait(4000)]).then(() => later(() => ctx.done(), 400));
    };
    round();
  }

  /* ===================== 🚀 בונים מצורות ===================== */
  function build(ctx, { pic } = {}) {
    const id = PICS[pic] ? pic : pick(Object.keys(PICS)), P = PICS[id], name = KP.buildName[id];
    const pieces = shuffle(P.map((s, i) => ({ i, sh: s[0], tries: 0 })));
    const stage = wrap('kp-buildg', `<div class="kp-stage kp-yard">${askBtn}<div class="kp-pic pic-${id}" id="kpPic">${P.map(([sh, x, y, w, hh], i) => `<div class="kp-slot" data-i="${i}" data-sh="${sh}" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%">${shapeSVG(sh, 'rgba(255,255,255,.55)', 'ghost')}</div>`).join('')}<div class="kp-fx" id="kpFx"></div></div>
      <div class="kp-tray" id="kpTray">${pieces.map((p, k) => { const [, , , w, hh, col] = P[p.i], ar = w / hh; let pw, ph; if (ar >= 1) { ph = clamp(150 / ar, 56, 96); pw = Math.min(200, ph * ar); } else { pw = clamp(96 * ar, 56, 96); ph = pw / ar; }
        return `<button class="kp-piece" data-k="${k}" data-sh="${p.sh}" style="width:${Math.round(pw)}px;height:${Math.round(ph)}px">${shapeSVG(p.sh, col)}</button>`; }).join('')}</div></div>`);
    const line = KP.buildGo(name); say(line); ask(line); hook({ pic: id, slots: P.map(s => s[0]) });
    const slots = [...root.querySelectorAll('.kp-slot')];
    let left = pieces.length, sel = null, over = false;
    const fill = (pc, slot, auto) => {
      const p = pieces[+pc.dataset.k], col = P[+slot.dataset.i][5];
      slot.classList.add('in'); slot.innerHTML = shapeSVG(slot.dataset.sh, col); pc.remove(); left--; sound(auto ? 'page' : 'pop'); if (!auto) star(slot);
      slots.forEach(s => s.classList.remove('glow'));
      if (!auto) ctx.mark(p.tries === 0);
      if (left <= 0) { over = true; later(finale, 700); }
    };
    const tryPut = (pc, slot) => {
      const p = pieces[+pc.dataset.k];
      if (slot.classList.contains('in')) return false;
      if (slot.dataset.sh === p.sh) { fill(pc, slot); if (left > 0) Promise.race([say(shapeName(p.sh)), wait(1500)]); return true; }
      p.tries++; ctx.miss(); sound('bad'); wiggle(slot); hold(stage, 1300);
      const right = slots.find(s => !s.classList.contains('in') && s.dataset.sh === p.sh);
      if (p.tries >= 2 && right) { rec(false); say(KP.buildNo(shapeName(p.sh))).then(() => { if (stage.isConnected && pc.isConnected) fill(pc, right, true); }); }
      else say(KP.buildNo(shapeName(p.sh))).then(() => { if (stage.isConnected && pc.isConnected && right) right.classList.add('glow'); });   // רמז: המקום הנכון זוהר
      return false;
    };
    /** איפה נפל: מעדיפים מקום ריק מאותה צורה מתחת לאצבע; אחרת מקום ריק אחר (= טעות); בחוץ = סתם חוזר */
    const slotAt = (x, y, sh) => {
      const under = slots.filter(s => !s.classList.contains('in') && inside(s.getBoundingClientRect(), x, y, 18));
      return under.find(s => s.dataset.sh === sh) || under.sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)[0] || null;
    };
    root.querySelectorAll('.kp-piece').forEach(pc => draggable(pc, {
      can: () => !over,
      start: x => say(shapeName(x.dataset.sh)),
      drop: (x, cx, cy) => { const s = slotAt(cx, cy, x.dataset.sh); return s ? tryPut(x, s) : false; },
      tap: x => { root.querySelectorAll('.kp-piece').forEach(y => y.classList.toggle('sel', y === x)); sel = x; say(shapeName(x.dataset.sh)); },
    }));
    slots.forEach(s => s.onclick = () => { if (over || !sel || !sel.isConnected || stage.classList.contains('kp-hold')) return; const x = sel; sel = null; x.classList.remove('sel'); tryPut(x, s); });
    slots.forEach(fast);
    function finale() {
      if (!stage.isConnected) return; hook({ end: true });
      const pc = $('#kpPic'); sound(id === 'rocket' ? 'drumroll' : 'go'); if (id === 'house') $('#kpFx').innerHTML = '<span class="kp-cat">🐱</span><span class="kp-chim">💨</span>';
      if (id === 'rocket') $('#kpFx').innerHTML = '<span class="kp-flame">🔥</span>';
      Promise.race([say(KP.buildEnd[id]), wait(4500)]).then(() => {
        if (!stage.isConnected) return; pc.classList.add('go'); sound(id === 'rocket' ? 'whoosh' : 'win'); confetti(50);
        later(() => ctx.done(), 1800);
      });
    }
  }

  /* ===================== 🫧 בועות / 🧺 סל (arcade.js) ===================== */
  function bubbles(ctx, { game = 'pop', mode = 'l', targets, max = 6, n = 4 } = {}) {
    const T = targets && targets.length ? targets : mode === 'l' ? [known().slice(-1)[0] || 'מ', ...shuffle(known()).slice(0, 2)] : [];
    wrap('kp-arcg', `<div class="kp-stage kp-arcade" id="kpArc"></div>`);
    let qi = 0, cur = null, wrong = 0;
    const next = () => {
      wrong = 0;
      if (mode === 'l') {
        const l = T[qi++ % T.length], L = letterOf(l), [w, e] = pick(wordsOf(l)), opts = shuffle([l, ...h.distractors(l, 2)]);
        cur = { l }; hook({ want: l });
        return { prompt: '', show: e, say: game === 'catch' ? KP.catchL(L, w) : KP.popL(L, w), options: opts, answer: opts.indexOf(l) };
      }
      const k = rint(1, max), [t, e] = pick(THINGS), opts = shuffle([k, ...shuffle([k - 2, k - 1, k + 1, k + 2].filter(x => x > 0 && x <= Math.max(max, 3))).slice(0, 2)]).map(String);
      cur = { n: k }; qi++; hook({ want: String(k) });
      return { prompt: '', show: e.repeat(k), say: game === 'catch' ? KP.catchN(t) : KP.popN(t), options: opts, answer: opts.indexOf(String(k)) };
    };
    startArcade($('#kpArc'), {
      game, kids: true, level: 1, duration: 80, maxQ: n, test: typeof window !== 'undefined' && !!window.__kpTest,
      next, say: t => say(t), sound,
      onAnswer: (q, ok) => {
        if (ok) { ctx.mark(wrong === 0); if (cur && cur.l) noteLetter(cur.l, wrong === 0); return; }
        wrong++; ctx.miss();
        if (cur && cur.l) { if (wrong === 1) noteLetter(cur.l, false); }
      },
      onEnd: () => { hook({ end: true }); later(() => ctx.done(), 200); },
    });
  }
  const pop = (ctx, a = {}) => bubbles(ctx, { ...a, game: 'pop' });
  const catchG = (ctx, a = {}) => bubbles(ctx, { ...a, game: 'catch' });

  const adapt = (name, fn) => (ctx, a) => { curG = name; return fn({ ...ctx, mark: (ok, el) => { rec(ok); return ctx.mark(ok, el); } }, a || {}); };
  const A = { fish, munch, frog, train, hide, build, pop, catch: catchG };
  for (const k of Object.keys(A)) A[k] = adapt(k, A[k]);
  return A;
}
/** שמות המשחקים החדשים (בשביל הפרק וחדר המשחקים) */
export const KPLAY_GAMES = ['fish', 'munch', 'frog', 'train', 'hide', 'build', 'pop', 'catch'];
