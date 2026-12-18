/* 🐣 משחקוני גן חובה – משמשים את המשחק הראשי ב"מצב גן" (ילד שעוד לא קורא).
   כל משחקון: הוראה בקול, תמונות וכפתורים גדולים, טעות = עוד ניסיון ורמז זוהר אחרי שתיים.
   ctx = { mark(okFirstTry), miss(), done() }  –  done נקרא בסוף, והמשחק הראשי נותן מטבעות וממשיך. */
import { KLETTERS, LETTER_ORDER, letterOf, NUM, THINGS, PRAISE, RETRY, V, V2, KRIDDLES, KGROUPS, KSHAPES, KDRAW, LETTER_STORY, NUMBER_STORY, S as ST } from './kinder-data.js';
import { friendSVG } from './kfriend.js';
import { SOUND, SOUND_I, CHIRIK_AFTER, sameSound, READ_WORDS, readable, RHYMES, SYLL_WORDS, STROKES, R as RL, OPENERS, ENDERS, R2 } from './kreading.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dots = n => `<span class="kd-dots n${n}">${'<i></i>'.repeat(n)}</span>`;
const COLORS = ['#ff5d73', '#4a9bff', '#ffc928', '#3fcf6a', '#a06bff', '#ff8a3d', '#22c1c3'];
const colorOf = ch => COLORS[String(ch).charCodeAt(0) % COLORS.length];
const wait = ms => new Promise(r => setTimeout(r, ms));
export { friendSVG, colorOf };

/** h = { app, root, say(line) → Promise, sound(type,arg), later(fn,ms), confetti(n), kd() → מצב הגן (letters, nums, stat) } */
export function createKGames(h) {
  const { app, root, say, sound, later, confetti, kd } = h;
  const $ = s => root.querySelector(s);
  /* 📈 רמה לכל משחקון: 10 הסיבובים האחרונים. קשה לו (פחות מחצי) → רק 2 תשובות. קל לו לאורך זמן (90%+) → 4 תשובות */
  let curG = '';
  const gs = () => { const k = kd(); return (k.gs = k.gs || {}); };
  const rec = ok => { if (!curG) return; const m = gs(); m[curG] = [...(m[curG] || []), ok ? 1 : 0].slice(-10); };
  const ND = () => { const w = gs()[curG] || []; if (w.length < 5) return 2; const r = w.reduce((a, b) => a + b, 0) / w.length; return r < .5 ? 1 : r >= .9 && w.length >= 8 ? 3 : 2; };
  const noteLetter = (l, ok) => { const k = kd(); k.stat = k.stat || {}; const st = k.stat[l] = k.stat[l] || { ok: 0, bad: 0, win: [] }; if (ok) st.ok++; else st.bad++; st.win = [...st.win, ok ? 1 : 0].slice(-8); };
  /** מה מתבלבל עם מה (בשביל אזור ההורים): k.conf["מנ"] = כמה פעמים בחר נ כשחיפשנו מ */
  const noteConf = (want, got) => { if (!want || !got || want === got) return; const k = kd(); k.conf = k.conf || {}; k.conf[want + got] = (k.conf[want + got] || 0) + 1; };
  const known = () => (kd().letters || []);
  const distractors = (l, n) => [...shuffle(known().filter(x => x !== l)), ...shuffle(KLETTERS.map(x => x.l).filter(x => x !== l && !known().includes(x)))].slice(0, n);
  function star(el) {
    if (!el || !el.getBoundingClientRect) return; const r = el.getBoundingClientRect(), s = document.createElement('b'); s.className = 'kd-star fixed'; s.textContent = '⭐';
    s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(s); setTimeout(() => s.remove(), 1000);
  }
  /** אחרי טעות – רגע של הקשבה לרמז: הכפתורים ננעלים לשנייה (אי אפשר ללחוץ על הכול ברצף) */
  const hold = (ms, skip) => {
    const bs = [...root.querySelectorAll('.kd-in button:not([disabled])')].filter(x => x !== skip && !x.classList.contains('kd-ask') && !x.classList.contains('kd-pic'));
    bs.forEach(x => { x.disabled = true; }); later(() => { if (root.querySelector('.kd-in.over')) return; bs.forEach(x => { if (x.isConnected) x.disabled = false; }); }, ms);
  };
  const wiggle = el => { el.classList.remove('kd-no'); void el.offsetWidth; el.classList.add('kd-no'); hold(1300, el); };
  const good = (el, line) => { sound('ok'); star(el); return Promise.race([say(line || pick(PRAISE)), wait(2600)]); };
  const bad = (el, line) => { sound('bad'); if (el) wiggle(el); return say(line || pick(RETRY)); };
  /** טעות שנייה: מראים את התשובה הנכונה, אומרים אותה – וממשיכים (בלי כוכב). כך אין "ללחוץ עד שיוצא נכון" */
  const showAns = (el, then, extra) => {
    rec(false); root.querySelector('.kd-in')?.classList.add('over');
    root.querySelectorAll('.kd-in button').forEach(x => { x.disabled = true; x.classList.remove('glow'); });
    if (el) el.classList.add('right', 'glow');
    sound('page');
    Promise.race([say(RL.reveal).then(() => (extra ? say(extra) : null)), wait(extra ? 6000 : 3600)]).then(() => later(then, 500));
  };
  const wrap = inner => { app.innerHTML = `<div class="panel kd-in">${inner}</div>`; window.scrollTo(0, 0); };

  /* 👋 הכרות עם אות: החבר, הצורה, ושלוש מילים עם תמונה */
  function meetLetter(l, next) {
    const L = letterOf(l), st = LETTER_STORY[l];
    const SN = SOUND[l] || [l, l];
    wrap(`<div class="kd-meet"><div class="qlabel">✨ אוֹת חֲדָשָׁה</div><div class="kd-meet-top"><button class="kd-friend big" id="kdF">${friendSVG(l)}</button><button class="kd-snd" id="kdSnd" aria-label="sound">${SN[0]}<small>🔊</small></button></div>
      <div class="kd-words">${L.words.map(([w, e]) => `<button class="kd-word" data-w="${w}"><span>${e}</span><b class="${l === 'י' ? 'yod' : ''}">${l}</b></button>`).join('')}</div>
      <button class="btn go big" id="kdNext">▶</button></div>`);
    const nx = $('#kdNext'); nx.disabled = true; sound('magic');
    say(ST.meet(L)).then(() => say(st.shape)).then(() => say(ST.meetWords(L))).then(() => { nx.disabled = false; });
    later(() => { nx.disabled = false; }, 5000);
    $('#kdF').onclick = () => { sound('pop'); say(st.shape); };
    $('#kdSnd').onclick = () => { sound('pop'); say(RL.sound(L, SN)); };
    root.querySelectorAll('.kd-word').forEach(b => b.onclick = () => { sound('pop'); b.classList.add('heard'); say(b.dataset.w); });
    nx.onclick = () => { sound('page'); next(); };
  }
  /* 👋 הכרות עם מספר: הצורה, וסופרים */
  function meetNumber(n, next) {
    const st = NUMBER_STORY[n]; let c = 0;
    wrap(`<div class="kd-meet"><div class="qlabel">🔢 מִסְפָּר</div><button class="kd-friend big" id="kdF">${friendSVG(String(n))}</button>
      <div class="kd-fingers">${Array.from({ length: n }, () => `<button class="kd-fing">${st.animal[1]}</button>`).join('')}</div>
      <button class="btn go big" id="kdNext">▶</button></div>`);
    const nx = $('#kdNext'); nx.disabled = true; sound('magic');
    say(ST.meetN(n)).then(() => say(st.shape)).then(() => say(ST.countFingers(n))).then(() => { nx.disabled = false; });
    later(() => { nx.disabled = false; }, 5000);
    $('#kdF').onclick = () => { sound('pop'); say(st.shape); };
    root.querySelectorAll('.kd-fing').forEach(b => b.onclick = () => { if (b.classList.contains('on')) return; c++; b.classList.add('on'); b.dataset.n = c; sound('pop', c); say(NUM[c]); });
    nx.onclick = () => { sound('page'); next(); };
  }
  /* 🔤 באיזו אות מתחילה המילה? */
  function first(ctx, { focus, n = 3 }) {
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const l = q % 2 === 0 || known().length < 2 ? focus : pick(known().filter(x => x !== focus)) || focus;
      const L = letterOf(l), [w, e] = pick(L.words), opts = shuffle([l, ...distractors(l, ND())]); let tries = 0;
      wrap(`<div class="kd-first"><div class="qlabel">🔤</div><button class="kd-pic" id="kdPic">${e}</button><div class="kd-opts">${opts.map(x => `<button class="kd-card" data-l="${x}">${x}</button>`).join('')}</div></div>`);
      say(V.firstQ(w)); $('#kdPic').onclick = () => say(w);
      root.querySelectorAll('.kd-card').forEach(b => b.onclick = () => {
        if (b.dataset.l === l) { ctx.mark(tries === 0); noteLetter(l, tries === 0); b.classList.add('right'); root.querySelectorAll('.kd-card').forEach(c => c.disabled = true); good(b, V.firstOk(L, w)).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); if (tries === 1) noteLetter(l, false); noteConf(l, b.dataset.l); b.disabled = true;
          if (tries >= 2) { sound('bad'); wiggle(b); showAns($(`.kd-card[data-l="${l}"]`), () => { q++; ask(); }, V.memOk(L)); }
          else bad(b, V.firstNo(letterOf(b.dataset.l))).then(() => SOUND[l] && b.isConnected ? say(RL.sound(L, SOUND[l])) : null); }   // רמז: הצליל של האות הנכונה
      });
    };
    ask();
  }
  /* ✍️ כותבים את האות לפי סדר הקווים: שלב 0 – שביל עם חצים ונקודת התחלה, שלב 1 – רק נקודות, שלב 2 – לבד */
  function trace(ctx, { letters }) {
    let q = 0;
    const one = () => {
      if (q >= letters.length) { ctx.done(); return; }
      const l = letters[q], L = letterOf(l), k = kd(); k.tr = k.tr || {};
      const stage = Math.min(2, k.tr[l] || 0), line = [RL.tr0, RL.tr1, RL.tr2][stage](L);
      wrap(`<div class="kd-trace"><div class="kd-tl">${friendSVG(l)}</div><div class="kd-pad"><canvas id="kdCv"></canvas><div class="kd-stage">${[0, 1, 2].map(i => `<i class="${i < stage ? 'done' : i === stage ? 'on' : ''}"></i>`).join('')}</div></div><button class="kd-big-btn" id="kdClear">🔄</button></div>`);
      say(line); $('.kd-tl').onclick = () => say(line);
      let lastHint = 0;
      strokeTrace($('#kdCv'), l, stage, {
        stroke: (i, n) => { sound('pop', i + 3); if (i < n && stage < 2 && n > 1) say(RL.trNext); },
        hint: () => { if (Date.now() - lastHint > 4000) { lastHint = Date.now(); say(RL.trStart); } },
        done: misses => {
          const ok = misses < 3; ctx.mark(ok); noteLetter(l, ok);
          if (ok) k.tr[l] = Math.min(2, stage + 1);   // הצליח בלי הרבה ניסיונות – בפעם הבאה פחות עזרה
          sound('levelup'); confetti(40);
          Promise.race([say(V.traceOk(L)), wait(2600)]).then(() => later(() => { q++; one(); }, 300));
        },
      }, clear => { $('#kdClear').onclick = () => { sound('tap'); clear(); }; });
    };
    one();
  }
  /* 🎈 בלונים */
  function balloons(ctx, { mode, targets }) {
    let r = 0;
    const round = () => {
      if (r >= targets.length) { ctx.done(); return; }
      const target = String(targets[r]); let label, line, others;
      if (mode === 'l') { const L = letterOf(target), [w, e] = pick(L.words); label = `<b class="${target === 'י' ? 'yod' : ''}">${target}</b><span>${e}</span>`; line = V.balloons(L, w); others = distractors(target, 3); }
      else { label = `<b>${target}</b>${dots(+target)}`; line = V.numpop(+target); others = shuffle([...Array(Math.max(+target + 2, 5)).keys()].map(x => String(x + 1)).filter(x => x !== target)).slice(0, 3); }
      // 4 בלונים נכונים (צריך 3) – תמיד יש אחד בשמיים
      const items = shuffle([target, target, target, target, ...others]);
      let popped = 0, misses = 0;
      wrap(`<div class="kd-balloons"><button class="kd-target" id="kdT">${label}</button><div class="kd-sky">${items.map((x, i) => {
        // אותה מהירות לכולם ומרווח קבוע בגובה – בלונים שכנים לא עולים זה על זה
        const f = (i / (items.length - 1)).toFixed(3), dur = 10, ph = ((i * 3) % items.length) / items.length;
        return `<button class="kd-bal" data-v="${x}" style="--f:${f};--c:${COLORS[i % COLORS.length]};animation-duration:${dur}s;animation-delay:${-(ph * dur + Math.random() * .4).toFixed(2)}s"><span>${x}</span></button>`; }).join('')}</div></div>`);
      say(line); $('#kdT').onclick = () => say(line);
      root.querySelectorAll('.kd-bal').forEach(b => b.onpointerdown = e => {
        e.preventDefault();
        if (b.disabled || b.classList.contains('pop')) return;
        if (b.dataset.v === target) {
          popped++; b.classList.add('pop'); sound('pop', popped + 2); star(b);
          if (popped === 3) { ctx.mark(misses === 0); if (mode === 'l') noteLetter(target, misses === 0); root.querySelectorAll('.kd-bal').forEach(x => x.disabled = true); good(null).then(() => later(() => { r++; round(); }, 400)); }
        } else { misses++; ctx.miss(); if (mode === 'l') noteConf(target, b.dataset.v); if (misses >= 2) {   // טעות שנייה – מראים איפה הבלונים הנכונים, והם מתפוצצים לבד
            sound('bad'); wiggle(b); const left = [...root.querySelectorAll(`.kd-bal[data-v="${target}"]:not(.pop)`)];
            left.forEach((x, i) => later(() => { x.classList.add('pop'); sound('pop', i + 3); }, 500 + i * 450));
            showAns(null, () => { r++; round(); });
          } else { bad(b, mode === 'l' ? V.firstNo(letterOf(b.dataset.v)) : null); root.querySelectorAll(`.kd-bal[data-v="${target}"]`).forEach(x => x.classList.add('kd-hint')); } }
      });
    };
    round();
  }
  /* 🃏 זוגות */
  function memory(ctx, { letters }) {
    const ls = [...letters]; while (ls.length < 3) ls.push(pick(LETTER_ORDER.filter(y => !ls.includes(y))));
    const cards = shuffle(ls.flatMap(l => { const L = letterOf(l), [w, e] = pick(L.words); return [{ l, face: l, kind: 'l', say: L.name }, { l, face: e, kind: 'p', say: w }]; }));
    wrap(`<div class="kd-mem">${cards.map((c, i) => `<button class="kd-mc" data-i="${i}" data-l="${c.l}"><span class="back">?</span><span class="face ${c.kind}">${c.face}</span></button>`).join('')}</div>`);
    say(V.memory); let open = [], pairs = 0, misses = 0, busy = false;
    root.querySelectorAll('.kd-mc').forEach(b => b.onclick = () => {
      const c = cards[+b.dataset.i]; if (busy || b.classList.contains('up')) return;
      b.classList.add('up'); sound('page'); say(c.say); open.push([b, c]); if (open.length < 2) return;
      const [[b1, c1], [b2, c2]] = open; open = [];
      if (c1.l === c2.l && c1.kind !== c2.kind) { pairs++; ctx.mark(misses === 0); noteLetter(c1.l, misses === 0); misses = 0; later(() => { b1.classList.add('done'); b2.classList.add('done'); good(b2, V.memOk(letterOf(c1.l))); }, 500); if (pairs === 3) later(() => ctx.done(), 2200); }
      else { busy = true; misses++; if (misses > 2) ctx.miss(); later(() => { sound('bad'); b1.classList.remove('up'); b2.classList.remove('up'); busy = false; }, 1100); }
    });
  }
  /* 🔢 כמה יש? (החפצים מהעולם של הפרק, אם יש) */
  function count(ctx, { focus, n = 3, emoji }) {
    let q = 0; const mx = Math.max(focus, 3);
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const num = q === 0 ? focus : 1 + Math.floor(Math.random() * mx), [t, e0] = pick(THINGS), e = emoji && q === 0 ? emoji : e0;
      const choices = shuffle([num, ...shuffle([...Array(Math.max(mx, 4) + 1).keys()].slice(1).filter(x => x !== num && Math.abs(x - num) <= 3)).slice(0, ND())]); let counted = 0, tries = 0;
      wrap(`<div class="kd-count"><div class="kd-field">${scatter(num).map(([x, y]) => `<button class="kd-obj" style="left:${x}%;top:${y}%">${e}<b></b></button>`).join('')}</div>
        <div class="kd-nums">${choices.map(c => `<button class="kd-num" data-n="${c}"><b>${c}</b>${dots(c)}</button>`).join('')}</div></div>`);
      say(emoji && q === 0 ? V.countAny : V.count(t));
      root.querySelectorAll('.kd-obj').forEach(o => o.onclick = () => { if (o.classList.contains('on')) return; counted++; o.classList.add('on'); o.querySelector('b').textContent = counted; sound('pop', counted); say(NUM[counted]); if (counted === num) later(() => say(V.countPick), 700); });
      root.querySelectorAll('.kd-num').forEach(b => b.onclick = () => {
        if (+b.dataset.n === num) { ctx.mark(tries === 0); root.querySelectorAll('.kd-num').forEach(x => x.disabled = true); b.classList.add('right'); good(b, V.numOk(num, pick(PRAISE))).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); b.disabled = true;
          if (tries >= 2) { sound('bad'); wiggle(b); showAns($(`.kd-num[data-n="${num}"]`), () => { q++; ask(); }, NUM[num]); }
          else { bad(b); root.querySelectorAll('.kd-obj').forEach((o, i) => later(() => { o.classList.add('on'); o.querySelector('b').textContent = i + 1; say(NUM[i + 1]); }, 700 * i + 900)); } } // רמז: סופרים יחד
      });
    };
    ask();
  }
  /* 🐰 נותנים בדיוק כמה שצריך */
  function feed(ctx, { focus, n = 2, who }) {
    let q = 0; const w = who || NUMBER_STORY[clamp(focus, 1, 10)].animal;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const num = q === 0 ? focus : clamp(focus + pick([-1, 0, 1]), 1, Math.max(focus, 3)), [t, e] = pick(THINGS); let given = 0, tries = 0;
      const line = V.feedFor(w[0], num, t);
      wrap(`<div class="kd-feed"><div class="kd-dragon" id="kdDr"><span class="dr">${w[1]}</span><span class="want">${num}<small>${dots(num)}</small></span><span class="belly" id="kdBelly"></span></div>
        <div class="kd-pile">${Array.from({ length: Math.max(num + 2, 5) }, () => `<button class="kd-food">${e}</button>`).join('')}</div>
        <div class="kd-row"><button class="kd-big-btn undo" id="kdUndo">↩️</button><button class="btn go big" id="kdDone">✔</button></div></div>`);
      say(line); $('#kdDr').onclick = () => say(line);
      const upd = () => { $('#kdBelly').innerHTML = given ? `${given}` : ''; };
      root.querySelectorAll('.kd-food').forEach(f => f.onclick = () => { if (f.classList.contains('gone')) return; given++; f.classList.add('gone'); sound('pop', given); say(NUM[given]); upd(); });
      $('#kdUndo').onclick = () => { const g = [...root.querySelectorAll('.kd-food.gone')].pop(); if (!g) return; g.classList.remove('gone'); given--; upd(); };
      $('#kdDone').onclick = () => {
        if (given === num) { ctx.mark(tries === 0); $('#kdDr').classList.add('happy'); good($('#kdDr'), V.numOk(num, pick(PRAISE))).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); bad($('#kdDr'), given > num ? V.tooMany : V.tooFew); root.querySelectorAll('.kd-food.gone').forEach(g => g.classList.remove('gone')); given = 0; upd();
          if (tries >= 2) { root.querySelectorAll('.kd-food').forEach((f, i) => { if (i < num) later(() => { f.classList.add('gone'); given++; upd(); sound('pop', i + 2); }, 400 + i * 350); }); showAns($('#kdDr'), () => { q++; ask(); }, NUM[num]); }
          else root.querySelectorAll('.kd-food').forEach((f, i) => { if (i < num) f.classList.add('glow'); }); }
      };
    };
    ask();
  }
  /* ⚖️ איפה יש יותר */
  function more(ctx, { max = 5, n = 2 }) {
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const a = 1 + Math.floor(Math.random() * max); let b = 1 + Math.floor(Math.random() * max); while (b === a) b = 1 + Math.floor(Math.random() * max);
      const [, e] = pick(THINGS), less = max >= 6 && q === n - 1, ans = less ? (a < b ? 0 : 1) : (a > b ? 0 : 1); let tries = 0;
      wrap(`<div class="kd-more"><div class="kd-ask">${less ? '🐜' : '🐘'}</div><div class="kd-trays">${[a, b].map((m, i) => `<button class="kd-tray" data-i="${i}">${Array(m).fill(`<span>${e}</span>`).join('')}</button>`).join('')}</div></div>`);
      say(less ? V.less : V.more); $('.kd-ask').onclick = () => say(less ? V.less : V.more);
      root.querySelectorAll('.kd-tray').forEach(t => t.onclick = () => {
        if (+t.dataset.i === ans) { ctx.mark(tries === 0); t.classList.add('right'); root.querySelectorAll('.kd-tray').forEach(x => x.disabled = true); good(t).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); sound('bad'); wiggle(t); showAns($(`.kd-tray[data-i="${ans}"]`), () => { q++; ask(); }); }   // רק 2 אפשרויות – מראים מיד
      });
    };
    ask();
  }
  /* ➕ חיבור עם תמונות */
  function add(ctx, { max = 5, n = 2 }) {
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const a = 1 + Math.floor(Math.random() * (max - 1)), b = 1 + Math.floor(Math.random() * (max - a)), sum = a + b, [t, e] = pick(THINGS);
      const choices = shuffle([sum, ...shuffle([sum - 1, sum + 1, sum + 2, sum - 2].filter(x => x > 0 && x <= 10)).slice(0, ND())]); let tries = 0, counted = 0;
      wrap(`<div class="kd-add"><div class="kd-sum"><span class="grp">${Array(a).fill(`<button class="kd-o">${e}<b></b></button>`).join('')}</span><span class="op">+</span><span class="grp">${Array(b).fill(`<button class="kd-o">${e}<b></b></button>`).join('')}</span></div>
        <div class="kd-nums">${choices.map(c => `<button class="kd-num" data-n="${c}"><b>${c}</b>${dots(c)}</button>`).join('')}</div></div>`);
      say(V.add(a, b, t));
      root.querySelectorAll('.kd-o').forEach(o => o.onclick = () => { if (o.classList.contains('on')) return; counted++; o.classList.add('on'); o.querySelector('b').textContent = counted; sound('pop', counted); say(NUM[counted]); });
      root.querySelectorAll('.kd-num').forEach(btn => btn.onclick = () => {
        if (+btn.dataset.n === sum) { ctx.mark(tries === 0); root.querySelectorAll('.kd-num').forEach(x => x.disabled = true); btn.classList.add('right'); good(btn, V.addOk(a, b, pick(PRAISE))).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); btn.disabled = true;
          if (tries >= 2) { sound('bad'); wiggle(btn); showAns($(`.kd-num[data-n="${sum}"]`), () => { q++; ask(); }, NUM[sum]); }
          else { bad(btn); counted = 0; root.querySelectorAll('.kd-o').forEach((o, i) => later(() => { o.classList.add('on'); o.querySelector('b').textContent = i + 1; say(NUM[i + 1]); counted = i + 1; }, 700 * i + 900)); } }   // רמז: סופרים יחד
      });
    };
    ask();
  }

  /* ===== משחקונים חדשים: חשבון חכם יותר וחשיבה ===== */
  /** שאלה עם 3 תשובות-מספר (ומעגל של נקודות לכל מספר). onOk(btn) */
  const numChoices = (ans, max = 10) => shuffle([ans, ...shuffle([ans - 1, ans + 1, ans + 2, ans - 2].filter(x => x >= 0 && x <= max && x !== ans)).slice(0, ND())]);
  const numBtns = cs => `<div class="kd-nums">${cs.map(c => `<button class="kd-num" data-n="${c}"><b>${c}</b>${c ? dots(Math.min(c, 10)) : ''}</button>`).join('')}</div>`;
  /** לולאת שאלות גנרית: build(q) מחזיר { html, line, ans, okLine, sel } */
  function rounds(ctx, n, build) {
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const B = build(q); let tries = 0;
      wrap(B.html); say(B.line);
      const rep = root.querySelector('.kd-ask'); if (rep) rep.onclick = () => say(B.line);
      root.querySelectorAll(B.sel || '.kd-num').forEach(btn => btn.onclick = () => {
        const v = btn.dataset.n ?? btn.dataset.i;
        if (String(v) === String(B.ans)) { ctx.mark(tries === 0); root.querySelectorAll(B.sel || '.kd-num').forEach(x => x.disabled = true); btn.classList.add('right'); good(btn, B.okLine).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); btn.disabled = true; const all = [...root.querySelectorAll(B.sel || '.kd-num')], r = all.find(x => String(x.dataset.n ?? x.dataset.i) === String(B.ans));
          if (tries >= 2 || all.filter(x => !x.disabled).length <= 1) { sound('bad'); wiggle(btn); showAns(r, () => { q++; ask(); }); }
          else bad(btn).then(() => btn.isConnected ? say(B.line) : null); } // רמז: שומעים שוב את השאלה, ונשארו פחות תשובות
      });
    };
    ask();
  }
  /* ➖ חיסור: חלק מהדברים "נעלמים" באנימציה */
  function sub(ctx, { max = 5, n = 2 }) {
    rounds(ctx, n, () => {
      const a = 2 + Math.floor(Math.random() * (max - 1)), b = 1 + Math.floor(Math.random() * (a - 1)), [t, e] = pick(THINGS);
      later(() => root.querySelectorAll('.kd-o.go').forEach((o, i) => setTimeout(() => o.classList.add('poof'), i * 250)), 1600);
      return { html: `<div class="kd-add"><button class="kd-ask">➖</button><div class="kd-sum"><span class="grp">${Array(a).fill(0).map((_, i) => `<span class="kd-o ${i >= a - b ? 'go' : ''}">${e}</span>`).join('')}</span></div>${numBtns(numChoices(a - b))}</div>`,
        line: V2.sub(a, b, t), ans: a - b, okLine: V2.subOk(a, b, pick(PRAISE)) };
    });
  }
  /* 🔟 השלמה ל־5 / ל־10 – "מסגרת עשר" */
  function bond(ctx, { to = 10, n = 2 }) {
    rounds(ctx, n, () => {
      const k = 1 + Math.floor(Math.random() * (to - 1)), m = to - k, [, e] = pick(THINGS);
      return { html: `<div class="kd-bond"><button class="kd-ask">${to === 5 ? '🖐️' : '🔟'}</button><div class="kd-frame f${to}">${Array(to).fill(0).map((_, i) => `<span class="${i < k ? 'full' : ''}">${i < k ? e : ''}</span>`).join('')}</div>${numBtns(numChoices(m, to))}</div>`,
        line: V2.bond(k, to), ans: m, okLine: V2.bondOk(k, m, to, pick(PRAISE)) };
    });
  }
  /* 🔁 דפוסים: מה בא אחר כך */
  function pattern(ctx, { lv = 1, n = 2 }) {
    const SETS = [['🍎', '🍌', '🍇'], ['🔴', '🔵', '🟡'], ['🐶', '🐱', '🐭'], ['⭐', '🌙', '☀️'], ['🚗', '🚌', '🚲'], ['🟥', '🟩', '🟦']];
    rounds(ctx, n, () => {
      const set = pick(SETS), kinds = lv >= 3 ? [[0, 1, 2], [0, 0, 1], [0, 1, 1]] : lv >= 2 ? [[0, 1], [0, 0, 1], [0, 1, 1]] : [[0, 1]];
      const unit = pick(kinds), seq = Array.from({ length: unit.length * 2 + (unit.length === 2 ? 1 : 0) + 1 }, (_, i) => unit[i % unit.length]);
      const ans = seq.pop(), opts = shuffle([...new Set([ans, ...shuffle([0, 1, 2]).filter(x => x !== ans)])].slice(0, 3));
      return { html: `<div class="kd-pattern"><button class="kd-ask">🔁</button><div class="kd-seq">${seq.map(i => `<span>${set[i]}</span>`).join('')}<span class="q">?</span></div>
        <div class="kd-opts">${opts.map(i => `<button class="kd-opt" data-i="${i}">${set[i]}</button>`).join('')}</div></div>`, line: V2.pattern, ans, sel: '.kd-opt' };
    });
  }
  /* 🧐 מה לא שייך */
  function odd(ctx, { n = 2 }) {
    rounds(ctx, n, () => {
      const [A, B] = shuffle(KGROUPS).slice(0, 2), items = shuffle(A[1]).slice(0, 3), x = pick(B[1]), all = shuffle([...items, x]), ans = all.indexOf(x);
      return { html: `<div class="kd-odd"><button class="kd-ask">🧐</button><div class="kd-opts four">${all.map((e, i) => `<button class="kd-opt" data-i="${i}">${e}</button>`).join('')}</div></div>`,
        line: V2.odd, ans, sel: '.kd-opt', okLine: V2.oddOk(A[0]) };
    });
  }
  /* 🤔 חידה: שומעים רמז ובוחרים תמונה */
  function riddle(ctx, { n = 2 }) {
    const used = new Set();
    rounds(ctx, n, () => {
      let r; do r = pick(KRIDDLES); while (used.has(r[0]) && used.size < KRIDDLES.length); used.add(r[0]);
      const opts = shuffle([r[1], ...r[2]]), ans = opts.indexOf(r[1]);
      return { html: `<div class="kd-riddle"><button class="kd-ask big">🤔<small>🔊</small></button><div class="kd-opts">${opts.map((e, i) => `<button class="kd-opt" data-i="${i}">${e}</button>`).join('')}</div></div>`,
        line: r[0], ans, sel: '.kd-opt' };
    });
  }
  /* 🔺 צורות */
  const SHAPE_SVG = {
    circle: c => `<circle cx="50" cy="50" r="38" fill="${c}"/>`, triangle: c => `<path d="M50 12 L90 86 L10 86 Z" fill="${c}"/>`,
    square: c => `<rect x="15" y="15" width="70" height="70" rx="4" fill="${c}"/>`, rect: c => `<rect x="6" y="28" width="88" height="44" rx="4" fill="${c}"/>`,
    star: c => `<path d="M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z" fill="${c}"/>`, heart: c => `<path d="M50 86 C10 58 6 30 28 20 C40 15 48 22 50 30 C52 22 60 15 72 20 C94 30 90 58 50 86 Z" fill="${c}"/>`,
  };
  function shapes(ctx, { n = 2 }) {
    rounds(ctx, n, () => {
      const pickS = shuffle(KSHAPES).slice(0, 3), target = pick(pickS), ans = pickS.indexOf(target);
      return { html: `<div class="kd-shapes"><button class="kd-ask">🔺</button><div class="kd-opts">${pickS.map(([id], i) => `<button class="kd-opt" data-i="${i}"><svg viewBox="0 0 100 100">${SHAPE_SVG[id](COLORS[(i * 2 + 1) % COLORS.length])}</svg></button>`).join('')}</div></div>`,
        line: V2.shape(target[1]), ans, sel: '.kd-opt' };
    });
  }
  /* 🔢 איזה מספר גדול/קטן יותר (רק ספרות, בלי תמונות) */
  function compare(ctx, { max = 10, n = 2 }) {
    rounds(ctx, n, q => {
      const a = 1 + Math.floor(Math.random() * max); let b = 1 + Math.floor(Math.random() * max); while (b === a) b = 1 + Math.floor(Math.random() * max);
      const small = q % 2 === 1, ans = small ? Math.min(a, b) : Math.max(a, b);
      return { html: `<div class="kd-cmp"><button class="kd-ask">${small ? '🐜' : '🐘'}</button><div class="kd-nums">${[a, b].map(c => `<button class="kd-num big" data-n="${c}"><b>${c}</b></button>`).join('')}</div></div>`,
        line: small ? V2.smaller : V2.bigger, ans };
    });
  }
  /* 🐸 קפיצות על ציר המספרים */
  function hop(ctx, { max = 10, n = 2 }) {
    rounds(ctx, n, () => {
      const a = Math.floor(Math.random() * (max - 2)), b = 1 + Math.floor(Math.random() * Math.min(4, max - a)), c = a + b;
      return { html: `<div class="kd-hop"><button class="kd-ask">🐸</button><div class="kd-line" dir="ltr">${[...Array(max + 1).keys()].map(i => `<span class="${i === a ? 'frog' : ''}">${i === a ? '🐸' : ''}<b>${i}</b></span>`).join('')}</div>${numBtns(numChoices(c, max))}</div>`,
        line: V2.hop(a, b), ans: c, okLine: V2.hopOk(c, pick(PRAISE)) };
    });
  }
  /* 🎨 ציור מודרך: אומרים לילד מה לצייר ואיך, עם דוגמה (עדיף משהו שמתחיל באות של הפרק) – נשלח לאבא */
  function draw(ctx, { letter } = {}) {
    const COLS = ['#2b1d55', '#ff5d73', '#ffc928', '#3fcf6a', '#4a9bff', '#a06bff', '#ff8a3d', '#8b5a2b'];
    const k = kd(), seen = k.drawn = k.drawn || [];
    let pool = KDRAW.filter(d => !seen.includes(d[1])); if (!pool.length) { k.drawn = []; pool = KDRAW; }
    const byL = letter ? pool.filter(d => d[2] === letter) : [];
    const D = pick(byL.length ? byL : pool), [emo, what, dl, line] = D;
    k.drawn = [...(k.drawn || []), what].slice(-KDRAW.length + 1);
    wrap(`<div class="kd-draw"><div class="kd-model"><button class="kd-ask kd-ex" id="kdEx">${emo}</button><span class="kd-ex-ear">🔊</span></div><canvas id="kdPaint"></canvas>
      <div class="kd-paints">${COLS.map((c, i) => `<button class="kd-paint ${i === 1 ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}<button class="kd-paint eraser" data-c="#ffffff">🧽</button></div>
      <button class="btn go big" id="kdDrawDone">✔</button></div>`);
    const L = dl && letterOf(dl), extra = L && letter === dl ? ' ' + V2.drawLetter(L, what) : '';
    say(line + extra); $('#kdEx').onclick = () => { sound('pop'); say(line); };
    const cv = $('#kdPaint'), box = cv.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.min(box.clientWidth || 340, 520), H = Math.round(Math.min(W * 0.8, (window.innerHeight || 700) * 0.48));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const g = cv.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    let col = COLS[1], drawing = false, strokes = 0, last = null;
    root.querySelectorAll('.kd-paint').forEach(b => b.onclick = () => { col = b.dataset.c; root.querySelectorAll('.kd-paint').forEach(x => x.classList.toggle('on', x === b)); sound('tap'); });
    const pos = e => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [t.clientX - r.left, t.clientY - r.top]; };
    const start = e => { e.preventDefault(); drawing = true; last = pos(e); strokes++; };
    const move = e => { if (!drawing) return; e.preventDefault(); const p = pos(e); g.strokeStyle = col; g.lineWidth = col === '#ffffff' ? 26 : 9; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; };
    const end = () => { drawing = false; };
    cv.addEventListener('pointerdown', start); cv.addEventListener('pointermove', move); window.addEventListener('pointerup', end);
    $('#kdDrawDone').onclick = () => {
      if (strokes < 4) { bad($('#kdDrawDone'), V2.drawMore); return; }
      window.removeEventListener('pointerup', end);
      const small = document.createElement('canvas'), sw = 360, sh = Math.round(sw * H / W); small.width = sw; small.height = sh; small.getContext('2d').drawImage(cv, 0, 0, sw, sh);
      try { h.saveDrawing && h.saveDrawing(small.toDataURL('image/jpeg', 0.7), `${emo} ${what.replace(/[\u0591-\u05C7]/g, '')}`); } catch (e) { /* */ }
      ctx.mark(true); confetti(40); good($('#kdDrawDone'), V2.drawOk).then(() => later(() => ctx.done(), 300));
    };
  }

  /* ===== 📖 קריאה: משחקי הקשבה, הברות ומילה ראשונה ===== */
  /** מקריאים את התשובות אחת-אחת (עם הדגשה) – הילד לא קורא, וגם תמונה יכולה להיות לא ברורה */
  async function sayOpts(btns, words) {
    for (let i = 0; i < btns.length; i++) { if (!btns[i].isConnected) return; btns[i].classList.add('say'); await Promise.race([say(words[i]), wait(1800)]); btns[i].classList.remove('say'); }
  }
  /** לולאת שאלות עם תמונות שמוקראות: build(q) → { pic, line, opts:[[מילה, תמונה]], ans (אינדקס), ok, cls, readOpts } */
  function picRounds(ctx, n, build) {
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const B = build(q); let tries = 0;
      wrap(`<div class="kd-pq ${B.cls || ''}">${B.top}<div class="kd-opts">${B.opts.map((o, i) => `<button class="kd-opt" data-i="${i}">${o[1]}</button>`).join('')}</div></div>`);
      const btns = [...root.querySelectorAll('.kd-opt')], rep = root.querySelector('.kd-ask');
      const intro = () => say(B.line).then(() => { if (B.readOpts) return sayOpts(btns, B.opts.map(o => o[0])); });
      intro(); if (rep) rep.onclick = () => intro();
      btns.forEach((b, i) => b.onclick = () => {
        if (i === B.ans) { ctx.mark(tries === 0); btns.forEach(x => x.disabled = true); b.classList.add('right'); good(b, B.ok).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); sound('bad'); wiggle(b); b.disabled = true;
          if (tries >= 2) showAns(btns[B.ans], () => { q++; ask(); }, B.opts[B.ans][0]);
          else say(B.opts[i][0]).then(() => say(B.no || pick(RETRY))).then(() => (b.isConnected ? say(B.line) : null)); }   // רמז: שומעים שוב את השאלה
      });
    };
    ask();
  }
  /* 🎵 חרוז: איזו מילה מתחרזת? */
  function rhyme(ctx, { n = 3 }) {
    const fams = shuffle(RHYMES);
    picRounds(ctx, n, q => {
      const fam = fams[q % fams.length], [t, a] = shuffle(fam), others = shuffle(RHYMES.filter(f => f !== fam)).slice(0, ND()).map(f => pick(f));
      const opts = shuffle([a, ...others]);
      return { cls: 'kd-rhyme', top: `<button class="kd-pic kd-ask" aria-label="again">${t[1]}</button>`, line: RL.rhymeQ(t[0]), opts, ans: opts.indexOf(a), ok: RL.rhymeOk(t[0], a[0]), no: RL.rhymeNo, readOpts: true };
    });
  }
  /* 🤖 הרובוט מדבר לאט (חיבור הברות למילה) */
  function robot(ctx, { n = 3 }) {
    const pool = shuffle(SYLL_WORDS.filter(w => w[2].length >= 2));
    picRounds(ctx, n, q => {
      const W = pool[q % pool.length], others = shuffle(SYLL_WORDS.filter(x => x !== W)).slice(0, ND()), opts = shuffle([W, ...others]).map(x => [x[0], x[1]]);
      return { cls: 'kd-robot', top: `<button class="kd-ask kd-robo" aria-label="again">🤖<small>🔊</small></button>`, line: RL.robotQ(W[2]), opts, ans: opts.findIndex(o => o[0] === W[0]), ok: RL.robotOk(W[0]) };
    });
  }
  /* 👂 מה מתחיל כמו...? (אותו צליל ראשון) */
  function starts(ctx, { n = 3, focus }) {
    const wordsOf = l => { const L = letterOf(l), S = SOUND[l]; const ws = [...L.words]; if (S && !ws.some(w => w[0] === S[2])) ws.push([S[2], S[3]]); return ws; };
    const ls = known().length ? known() : ['מ', 'ל', 'ס'];
    picRounds(ctx, n, q => {
      const l = q === 0 && focus ? focus : pick(ls), [t, a] = shuffle(wordsOf(l));
      const others = shuffle(KLETTERS.map(x => x.l).filter(x => !sameSound(x, l))).slice(0, ND()).map(x => pick(wordsOf(x)));
      const opts = shuffle([a, ...others]);
      return { cls: 'kd-starts', top: `<button class="kd-pic kd-ask" aria-label="again">${t[1]}</button>`, line: RL.startsQ(t[0]), opts, ans: opts.indexOf(a), ok: RL.startsOk(t[0], a[0]), readOpts: true };
    });
  }
  /* 👏 מחיאות כף: כמה חלקים (הברות) יש במילה? */
  function clap(ctx, { n = 3 }) {
    const by = c => shuffle(SYLL_WORDS.filter(w => w[2].length === c)), seq = shuffle([...by(1).slice(0, 1), ...by(2).slice(0, 2), ...by(3).slice(0, 2)]);
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const W = seq[q % seq.length], m = W[2].length; let tries = 0;
      wrap(`<div class="kd-clap"><button class="kd-pic" id="kdPic">${W[1]}</button><div class="kd-sylls" id="kdSy"></div>
        <div class="kd-opts">${[1, 2, 3].map(c => `<button class="kd-opt kd-claps" data-n="${c}">${'👏'.repeat(c)}</button>`).join('')}</div></div>`);
      const line = RL.clapQ(W[0]); say(line); $('#kdPic').onclick = () => say(W[0]);
      const btns = [...root.querySelectorAll('.kd-claps')];
      btns.forEach(b => b.onclick = () => {
        if (+b.dataset.n === m) {
          ctx.mark(tries === 0); btns.forEach(x => x.disabled = true); b.classList.add('right'); star(b);
          // מראים את החלקים אחד-אחד, עם מחיאה לכל אחד
          W[2].forEach((sy, i) => later(() => { const sp = document.createElement('span'); sp.textContent = '👏'; $('#kdSy') && $('#kdSy').appendChild(sp); sound('pop', i + 3); }, 450 * i));
          Promise.race([say(RL.clapOk(W[2])), wait(3200)]).then(() => later(() => { q++; ask(); }, 500));
        } else { tries++; ctx.miss(); sound('bad'); wiggle(b); b.disabled = true;
          if (tries >= 2) { W[2].forEach((sy, i) => later(() => { const sp = document.createElement('span'); sp.textContent = '👏'; $('#kdSy') && $('#kdSy').appendChild(sp); sound('pop', i + 3); }, 450 * i)); showAns(btns[m - 1], () => { q++; ask(); }, RL.clapOk(W[2])); }
          else say(RL.clapHint(W[2])); }   // רמז: שומעים את המילה מפורקת לחלקים
      });
    };
    ask();
  }
  /* 🔡 הברות: איפה כתוב "מָ"? (אות + קמץ, ואחרי 8 אותיות גם חיריק) */
  function syll(ctx, { n = 3, focus }) {
    const ls = known().length >= 3 ? known() : ['מ', 'ל', 'א'], chirik = known().length >= CHIRIK_AFTER;
    const sy = (l, i) => (i ? SOUND_I(l) : SOUND[l]);
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const l = q === 0 && focus && ls.includes(focus) ? focus : pick(ls), vi = chirik && q % 2 === 1 ? 1 : 0, T = sy(l, vi);
      const opts = shuffle([l, ...shuffle(ls.filter(x => x !== l)).slice(0, ND())]); let tries = 0;
      wrap(`<div class="kd-syll"><button class="kd-ask kd-ear" aria-label="again">👂<small>🔊</small></button><div class="kd-opts">${opts.map(x => `<button class="kd-card kd-sy" data-l="${x}">${sy(x, vi)[0]}</button>`).join('')}</div></div>`);
      const line = RL.syllQ(T[1]); say(line); root.querySelector('.kd-ask').onclick = () => say(line);
      root.querySelectorAll('.kd-sy').forEach(b => b.onclick = () => {
        const x = b.dataset.l;
        if (x === l) { ctx.mark(tries === 0); noteLetter(l, tries === 0); root.querySelectorAll('.kd-sy').forEach(c => c.disabled = true); b.classList.add('right'); good(b, vi ? RL.syllOkI(letterOf(l), T[1]) : RL.syllOk(letterOf(l), T[1])).then(() => later(() => { q++; ask(); }, 300)); }
        else { tries++; ctx.miss(); if (tries === 1) noteLetter(l, false); noteConf(l, x); sound('bad'); wiggle(b); b.disabled = true;
          if (tries >= 2) showAns($(`.kd-sy[data-l="${l}"]`), () => { q++; ask(); }, T[1]);
          else say(RL.syllNo(sy(x, vi)[1])).then(() => (b.isConnected ? say(T[1]) : null)); }   // רמז: שומעים שוב את ההברה
      });
    };
    ask();
  }
  /** מילים שאפשר כבר לקרוא עם האותיות שהילד מכיר */
  const readableWords = () => READ_WORDS.filter(W => readable(W, known(), known().length >= CHIRIK_AFTER));
  /* 📖 מילה ראשונה: כוכב מחליק מתחת למילה, הצלילים מתחברים – ומה כתוב? בוחרים תמונה */
  function word(ctx, { n = 2 }) {
    const pool = shuffle(readableWords()); if (!pool.length) { ctx.done(); return; }
    let q = 0;
    const ask = () => {
      if (q >= n) { ctx.done(); return; }
      const W = pool[q % pool.length], others = shuffle([...READ_WORDS, ...SYLL_WORDS].filter(x => x[1] !== W[1])).slice(0, ND()), opts = shuffle([W, ...others]);
      let tries = 0, slid = false;
      wrap(`<div class="kd-read"><div class="kd-rword" id="kdW">${W[2].map(x => `<span>${x}</span>`).join('')}</div><div class="kd-rail"><button class="kd-glide" id="kdGl" aria-label="slide">⭐</button></div>
        <div class="kd-opts" id="kdOpts" hidden>${opts.map((o, i) => `<button class="kd-opt" data-i="${i}">${o[1]}</button>`).join('')}</div></div>`);
      const slide = () => {
        if (slid) return; slid = true; const gl = $('#kdGl'), sp = [...root.querySelectorAll('#kdW span')], m = sp.length;
        gl.style.transitionDuration = (250 + m * 750) + 'ms'; gl.classList.add('go'); sound('magic');
        sp.forEach((x, i) => later(() => { sp.forEach(y => y.classList.remove('on')); x.classList.add('on'); }, 250 + i * 750));
        later(() => { sp.forEach(y => y.classList.remove('on')); $('#kdW') && $('#kdW').classList.add('whole'); }, 250 + m * 750);
        Promise.race([say(RL.wordRead(W)), wait(1500 + m * 900)]).then(() => { const o = $('#kdOpts'); if (!o) return; o.hidden = false; say(RL.wordQ); });
      };
      say(RL.wordGo); $('#kdGl').onclick = slide; later(() => { if ($('#kdGl') && !slid) $('#kdGl').classList.add('glow'); }, 5000);
      $('#kdW').onclick = () => { if (slid) say(RL.wordRead(W)); };
      root.querySelectorAll('#kdOpts .kd-opt').forEach(b => b.onclick = () => {
        const o = opts[+b.dataset.i];
        if (o === W) {
          ctx.mark(tries === 0); root.querySelectorAll('#kdOpts .kd-opt').forEach(x => x.disabled = true); b.classList.add('right');
          const k = kd(), firstEver = !(k.readW || []).length; k.readW = [...new Set([...(k.readW || []), W[0]])];
          if (firstEver) confetti(60);
          good(b, RL.wordOk(W[0])).then(() => (firstEver ? say(RL.wordFirst) : null)).then(() => later(() => { q++; ask(); }, 300));
        } else { tries++; ctx.miss(); sound('bad'); wiggle(b); b.disabled = true;
          if (tries >= 2) showAns([...root.querySelectorAll('#kdOpts .kd-opt')][opts.indexOf(W)], () => { q++; ask(); }, W[0]);
          else say(RL.wordRead(W)); }   // רמז: קוראים שוב את המילה לאט
      });
    };
    ask();
  }

  /** ✍️ לוח הכתיבה: האות נבנית מהקווים שלה; הילד עובר על כל קו מההתחלה לסוף, לפי הסדר */
  if (typeof window !== 'undefined') window.__kgStrokes = l => STROKES[l];
  function strokeTrace(cv, l, stage, H, bindClear) {
    const SK = STROKES[l]; if (!SK) { H.done(0); return; }
    const box = cv.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = Math.min(box.clientWidth || 320, 360, Math.max(230, Math.round((window.innerHeight || 700) * .45))); cv.width = cv.height = Math.round(size * dpr); cv.style.width = cv.style.height = size + 'px';
    const g = cv.getContext('2d'), u = size / 100; g.setTransform(dpr * u, 0, 0, dpr * u, 0, 0);
    // דגימה לאורך כל קו – כל 2.5 יחידות
    const smp = SK.map(pts => { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(d / 2.5)); for (let j = 1; j <= m; j++) out.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); } return out; });
    const col = colorOf(l), R = 12, W = 13;
    let ci = 0, pi = 0, drawing = false, misses = 0, done = false, showStart = stage < 2, demo = stage === 0 ? 0 : -1, raf = 0;
    const path = (pts, upto = pts.length) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < upto; i++) g.lineTo(pts[i][0], pts[i][1]); };
    const arrow = (p, q) => { const ang = Math.atan2(q[1] - p[1], q[0] - p[0]); g.save(); g.translate(p[0], p[1]); g.rotate(ang); g.beginPath(); g.moveTo(-3, -3.2); g.lineTo(2, 0); g.lineTo(-3, 3.2); g.strokeStyle = '#8a6d2f'; g.lineWidth = 1.4; g.stroke(); g.restore(); };
    const dot = (p, n, on) => { g.beginPath(); g.arc(p[0], p[1], 5.2, 0, Math.PI * 2); g.fillStyle = on ? '#2fcf6f' : '#c9b78a'; g.fill(); g.fillStyle = '#fff'; g.font = '900 6.5px Rubik, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), p[0], p[1] + .3); };
    const draw = t => {
      g.clearRect(0, 0, 100, 100); g.lineCap = g.lineJoin = 'round';
      // הצורה של האות (בשלב "לבד" – חיוורת מאוד)
      smp.forEach(s => { path(s); g.strokeStyle = stage === 2 ? '#f4efe1' : '#efe6cf'; g.lineWidth = W; g.stroke(); });
      if (stage === 0) smp.forEach((s, i) => { if (i < ci) return; path(s); g.setLineDash([2.5, 3]); g.strokeStyle = '#c9b78a'; g.lineWidth = 1.2; g.stroke(); g.setLineDash([]);
        if (i === ci) for (let j = 8; j < s.length - 2; j += 8) arrow(s[j], s[j + 1]); });
      // מה שכבר נכתב
      smp.forEach((s, i) => { if (i < ci) { path(s); g.strokeStyle = col; g.lineWidth = W - 2; g.stroke(); } else if (i === ci && pi > 0) { path(s, pi + 1); g.strokeStyle = col; g.lineWidth = W - 2; g.stroke(); } });
      // נקודות התחלה
      if (stage === 1) smp.forEach((s, i) => { if (i >= ci) dot(s[0], i + 1, i === ci); });
      else if (showStart && ci < smp.length && pi === 0) dot(smp[ci][0], ci + 1, true);
      // הדגמה: נקודה שרצה לאורך הקו הבא (עד שהילד מתחיל)
      if (demo >= 0 && ci < smp.length && !drawing && pi === 0) { const s = smp[ci], k = Math.floor((t / 28) % (s.length + 12)); if (k < s.length) { g.beginPath(); g.arc(s[k][0], s[k][1], 3.4, 0, Math.PI * 2); g.fillStyle = 'rgba(47,207,111,.85)'; g.fill(); } }
    };
    const loop = t => { if (!cv.isConnected || done) return; draw(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 100 / r.width, (e.clientY - r.top) * 100 / r.height]; };
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    cv.onpointerdown = e => {
      if (done) return; e.preventDefault(); const p = at(e), s = smp[ci];
      if (dist(p, s[pi]) < R * 1.25) { drawing = true; demo = -1; try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
      else { misses++; showStart = true; H.hint(); }
    };
    cv.onpointermove = e => {
      if (!drawing || done) return; const p = at(e), s = smp[ci];
      let best = -1; for (let j = pi; j < Math.min(s.length, pi + 9); j++) if (dist(p, s[j]) < R) best = j;
      if (best > pi) pi = best;
      else if (dist(p, s[pi]) > R * 2.4) { drawing = false; }   // יצא מהשביל – ממשיכים מאותה נקודה
      if (pi >= s.length - 2) {   // הקו הושלם
        ci++; pi = 0; drawing = false; showStart = stage < 2;
        if (ci >= smp.length) { done = true; cancelAnimationFrame(raf); draw(0); setTimeout(() => H.done(misses), 250); }
        else { H.stroke(ci, smp.length); if (stage === 0) demo = 0; }
      }
    };
    cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
    bindClear(() => { if (done) return; ci = 0; pi = 0; drawing = false; if (stage === 0) demo = 0; });
  }


  /* 🔤 מה שומעים בהתחלה? הברה פותחת (בַּ, מָ) – לפני אות בודדת */
  function opener(ctx, { n = 3 }) {
    const gs = shuffle(OPENERS);
    picRounds(ctx, n, q => {
      const G = gs[q % gs.length], [t, a] = shuffle(G.w);
      const others = shuffle(OPENERS.filter(x => x !== G && !sameSound(x.l, G.l))).slice(0, ND()).map(x => pick(x.w));
      const opts = shuffle([a, ...others]);
      return { cls: 'kd-starts', top: `<button class="kd-pic kd-ask" aria-label="again">${t[1]}</button>`, line: R2.openQ(t[0], G.say), opts, ans: opts.indexOf(a), ok: R2.openOk(t[0], a[0], G.say), no: R2.openNo(G.say), readOpts: true };
    });
  }
  /* 🔚 מה שומעים בסוף? */
  function ends(ctx, { n = 3 }) {
    const gs = shuffle(ENDERS);
    picRounds(ctx, n, q => {
      const G = gs[q % gs.length], [t, a] = shuffle(G.w);
      const used = new Set([t[0], a[0]]);
      const others = shuffle(ENDERS.filter(x => x !== G)).slice(0, ND()).map(x => pick(x.w.filter(w => !used.has(w[0]))) || x.w[0]);
      const opts = shuffle([a, ...others]);
      return { cls: 'kd-starts', top: `<button class="kd-pic kd-ask" aria-label="again">${t[1]}</button>`, line: R2.endQ(t[0]), opts, ans: opts.indexOf(a), ok: R2.endOk(t[0], a[0]), no: R2.endNo, readOpts: true };
    });
  }
  /* 🎲 מסלול הקובייה: כמה נקודות (בלי לספור), צעדים בספירה, תחנות "למי יותר" ו"איזה מספר", וספירה לאחור עד שהטיל ממריא */
  function dice(ctx, { len = 16 } = {}) {
    let pos = 0, busy = false;
    const ST = { 4: 'more', 8: 'num', 12: 'more' }, me = '🦊', face = n => `<span class="kd-die n${n}">${'<i></i>'.repeat(n)}</span>`;
    const board = () => `<div class="kd-track">${[...Array(len + 1)].map((_, i) => `<span class="kd-sq ${ST[i] ? 'st' : ''} ${i === len ? 'end' : ''} ${i === pos ? 'me' : ''}" data-i="${i}">${i === pos ? `<b>${me}</b>` : i === len ? '🚀' : ST[i] ? '⭐' : ''}</span>`).join('')}</div>`;
    const turn = () => {
      busy = false;
      wrap(`<div class="kd-dice">${board()}<button class="kd-diebtn" id="kdRoll">🎲</button></div>`);
      say(R2.diceGo); $('#kdRoll').onclick = () => { if (busy) return; busy = true; sound('whoosh'); roll(); };
    };
    const roll = () => {
      const n = 1 + Math.floor(Math.random() * (pos < 4 ? 3 : 6)), opts = shuffle([n, ...shuffle([1, 2, 3, 4, 5, 6].filter(x => x !== n)).slice(0, ND())]); let tries = 0;
      wrap(`<div class="kd-dice">${board()}<div class="kd-diebig">${face(n)}</div><div class="kd-opts">${opts.map(x => `<button class="kd-opt kd-num" data-n="${x}">${x}</button>`).join('')}</div></div>`);
      say(R2.diceQ);
      root.querySelectorAll('.kd-num').forEach(b => b.onclick = () => {
        if (+b.dataset.n === n) { ctx.mark(tries === 0); root.querySelectorAll('.kd-num').forEach(x => x.disabled = true); b.classList.add('right'); good(b, NUM[n] + '!').then(() => walk(n)); }
        else { tries++; ctx.miss(); sound('bad'); wiggle(b); b.disabled = true; if (tries >= 2) showAns($(`.kd-num[data-n="${n}"]`), () => walk(n), NUM[n]); else say(RETRY[0]); }
      });
    };
    const walk = n => {
      const target = Math.min(len, pos + n); let k = 0;
      wrap(`<div class="kd-dice">${board()}<div class="kd-stepn" id="kdCnt"></div></div>`);
      say(R2.diceWalk(n));
      const bind = () => { const me_ = root.querySelector('.kd-sq.me'); if (me_) me_.onclick = stepOne; };
      const stepOne = () => {
        if (pos >= target) return; pos++; k++; sound('pop', Math.min(9, k + 2));
        root.querySelector('.kd-track').outerHTML = board(); $('#kdCnt').textContent = k; say(NUM[k] || String(k));
        if (pos >= target) later(() => land(), 900); else bind();
      };
      bind();
    };
    const land = () => {
      if (pos >= len) return finale();
      const kind = ST[pos];
      if (kind === 'more') {
        const a = 1 + Math.floor(Math.random() * 6); let b = 1 + Math.floor(Math.random() * 6); while (b === a) b = 1 + Math.floor(Math.random() * 6);
        const [, e] = pick(THINGS), ans = a > b ? 0 : 1;
        wrap(`<div class="kd-more"><div class="kd-ask">⭐</div><div class="kd-trays">${[a, b].map((m, i) => `<button class="kd-tray" data-i="${i}"><small>${i ? '🦉' : me}</small>${Array(m).fill(`<span>${e}</span>`).join('')}</button>`).join('')}</div></div>`);
        say(R2.diceMore);
        root.querySelectorAll('.kd-tray').forEach(t => t.onclick = () => {
          if (+t.dataset.i === ans) { ctx.mark(true); t.classList.add('right'); root.querySelectorAll('.kd-tray').forEach(x => x.disabled = true); good(t).then(() => later(turn, 300)); }
          else { ctx.miss(); sound('bad'); wiggle(t); showAns($(`.kd-tray[data-i="${ans}"]`), turn); }
        });
        return;
      }
      if (kind === 'num') {
        const m = 2 + Math.floor(Math.random() * 9), [, e] = pick(THINGS), opts = shuffle([m, ...shuffle([...Array(11).keys()].filter(x => x !== m && x > 0)).slice(0, ND())]); let tries = 0;
        wrap(`<div class="kd-pq"><div class="kd-pile">${Array(m).fill(`<span>${e}</span>`).join('')}</div><div class="kd-opts">${opts.map(x => `<button class="kd-opt kd-num" data-n="${x}">${x}</button>`).join('')}</div></div>`);
        say(R2.diceNum);
        root.querySelectorAll('.kd-num').forEach(b => b.onclick = () => {
          if (+b.dataset.n === m) { ctx.mark(tries === 0); root.querySelectorAll('.kd-num').forEach(x => x.disabled = true); b.classList.add('right'); good(b, NUM[m] + '!').then(() => later(turn, 300)); }
          else { tries++; ctx.miss(); sound('bad'); wiggle(b); b.disabled = true; if (tries >= 2) showAns($(`.kd-num[data-n="${m}"]`), turn, NUM[m]); else say(RETRY[0]); }
        });
        return;
      }
      turn();
    };
    const finale = () => {
      let c = 10;
      wrap(`<div class="kd-dice"><div class="kd-rocket" id="kdRk">🚀</div><div class="kd-cd" id="kdCd">10</div></div>`);
      say(R2.diceEnd).then(() => {
        const tick = () => {
          if (!$('#kdCd')) return;
          if (c <= 0) { $('#kdRk').classList.add('go'); sound('win'); confetti(50); say(R2.diceLaunch).then(() => later(() => ctx.done(), 800)); return; }
          $('#kdCd').textContent = c; sound('pop', Math.min(9, 11 - c)); Promise.race([say(NUM[c]), wait(1400)]).then(() => { c--; later(tick, 150); });
        };
        tick();
      });
    };
    turn();
  }
  function scatter(n) { const cells = shuffle([...Array(12).keys()]).slice(0, n); return cells.map(c => [8 + (c % 4) * 22 + Math.random() * 8, 8 + Math.floor(c / 4) * 30 + Math.random() * 10]); }
  const adapt = (name, fn) => (ctx, a) => { curG = name; return fn({ ...ctx, mark: (ok, el) => { rec(ok); return ctx.mark(ok, el); } }, a); };
  const A = { first, balloons, feed, count, more, add, sub, bond, pattern, odd, riddle, shapes, compare, hop, rhyme, robot, starts, clap, syll, word, opener, ends, dice };
  for (const k of Object.keys(A)) A[k] = adapt(k, A[k]);
  return { meetLetter, meetNumber, trace, memory, draw, ...A, readableWords, noteLetter, noteConf, distractors, levelOf: g => { const w = gs()[g] || []; return w.length < 5 ? 0 : w.reduce((a, b) => a + b, 0) / w.length; } };
}
