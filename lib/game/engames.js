/* 🇬🇧 משחקי אנגלית.
   גור: שומעים (🔊 שוב, 🐢 לאט יותר) ובוחרים – אות פותחת, פירוש בעברית, תשובה לשאלה. אחרי התשובה רואים איך זה נכתב.
   ינאי: הכרות עם אות, שומעים אות → בוחרים אות, שומעים מילה → בוחרים תמונה. ההוראות בעברית בקול, האנגלית בקול אנגלי.
   ctx = { mark(okFirstTry, el), miss(), done(score, total) } */
import { gurRound, kidRound, enState, enNote, enLetter, sayLetter, sayLetterWord, EN_ORDER } from './english.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const LTR = '<span dir="ltr" lang="en">';
const KPRAISE = ['כׇּל הַכָּבוֹד!', 'נָכוֹן!', 'יוֹפִי!', 'מְצֻיָּן!'];
const KRETRY = ['נַסֵּה שׁוּב!', 'כִּמְעַט! עוֹד פַּעַם.'];

/** h = { app, root, say(he) → Promise, enSay(text, slow) → Promise, enPrefetch(list), sound, later(fn, ms), tx, S() → מצב, save(), setKey(fn), tok() – משתנה כשעוזבים את המסך } */
export function createEnGames(h) {
  const { app, root, say, enSay, sound, later, tx, save } = h;
  const $ = s => root.querySelector(s);
  const E = () => enState(h.S());

  /* ------- גור ------- */
  const ASK = {
    snd: 'הַקְשֵׁב לַמִּלָּה. בְּאֵיזוֹ אוֹת הִיא מַתְחִילָה?',
    word: 'הַקְשֵׁב לַמִּלָּה בְּאַנְגְּלִית. מָה הִיא אוֹמֶרֶת?',
    q: 'הַקְשֵׁב לַשְּׁאֵלָה בְּאַנְגְּלִית, וּבְחַר אֶת הַתְּשׁוּבָה.',
    rd: 'קְרָא אֶת הַמִּלָּה בְּאַנְגְּלִית. מָה הִיא אוֹמֶרֶת?',
    pe: 'אֵיךְ אוֹמְרִים אֶת זֶה בְּאַנְגְּלִית? בְּחַר אֶת הַמִּלָּה.',
  };
  function gurEnglish(ctx, { items, n = 8, tag = '' } = {}) {
    const list = items || gurRound(h.S(), n);
    h.enPrefetch(list.map(x => x.say));
    let i = 0, score = 0; const t0 = h.tok(), alive = () => h.tok() === t0;
    const draw = () => {
      if (!alive()) return;
      if (i >= list.length) { h.setKey(null); ctx.done(score, list.length); return; }
      const it = list[i]; let tries = 0, busy = false;
      const opt = (o, k) => `<button class="opt ${it.latin || it.lat ? 'latin' : ''}" data-i="${k}"><span class="ob">${k + 1}</span><span>${it.latin ? `${LTR}${o}${o.toLowerCase()}</span>` : it.lat ? `${LTR}${o}</span>` : tx(o)}</span></button>`;
      app.innerHTML = `<div class="panel en-panel">
        <div class="math-top"><span class="tagp">🇬🇧 ${tag || tx('אַנְגְּלִית')}</span><span class="tagp">${i + 1}/${list.length}</span></div>
        <div class="qlabel">${tx(ASK[it.kind])}</div>
        <div class="en-hear ${it.noAuto ? 'quiet' : ''}">${it.show ? `<span class="en-pic">${it.show}</span>` : ''}${it.kind === 'pe' ? `<b class="en-he">${tx(it.he)}</b>` : ''}${it.text ? `<span class="en-read" dir="ltr" lang="en">${it.text}</span>` : ''}
          <button class="en-play" id="enPlay" title="${tx('שׁוּב')}">🔊</button><button class="en-slow" id="enSlow" title="${tx('לְאַט')}">🐢</button></div>
        <div class="en-reveal" id="enRev"></div>
        <div class="options">${it.opts.map(opt).join('')}</div>
        <div class="feedback" id="fb"></div></div>`;
      window.scrollTo(0, 0);
      const play = slow => { if (!alive()) return Promise.resolve(); const b = $(slow ? '#enSlow' : '#enPlay'); b?.classList.add('on'); return enSay(it.say, slow).then(() => b?.classList.remove('on')); };
      $('#enPlay').onclick = () => play(false); $('#enSlow').onclick = () => play(true);
      if (!it.noAuto) later(() => play(false), 350);   // קריאה / תמונה → מילה: לא משמיעים מראש (אחרת לא צריך לקרוא)
      const reveal = () => { const r = $('#enRev'); if (r) { r.innerHTML = `${LTR}${it.en}</span> <i>=</i> <b>${tx(it.he)}</b>${it.kind === 'snd' ? ` <em>${LTR}${sayLetterWord(it.opts[it.answer])}</span></em>` : ''}`; r.classList.add('on'); } };
      const go = () => { i++; draw(); };
      const choose = b => {
        if (busy || b.disabled) return;
        if (+b.dataset.i === it.answer) {
          busy = true; const first = tries === 0; if (first) score++;
          enNote(E(), it.key, first); ctx.item?.(it, first); save();
          b.classList.add('right'); root.querySelectorAll('.opt').forEach(x => x.disabled = true);
          ctx.mark(first, b); reveal();
          // שומעים שוב את המילה (או "B is for ball") – כך האוזן מחברת צליל ומשמעות
          Promise.race([enSay(it.kind === 'snd' ? sayLetterWord(it.opts[it.answer]) : it.say), wait(5000)]).then(() => later(go, 700));
        } else {
          tries++; ctx.miss(); sound('bad'); b.classList.add('wrong'); b.disabled = true;
          if (tries === 1) enNote(E(), it.key, false);
          if (tries >= 2) {
            busy = true; const r = root.querySelector(`.opt[data-i="${it.answer}"]`); r?.classList.add('right'); root.querySelectorAll('.opt').forEach(x => x.disabled = true); reveal(); ctx.item?.(it, false); save();
            Promise.race([enSay(it.say, true), wait(6000)]).then(() => later(go, 1400));
          } else later(() => play(true), 500);   // טעות ראשונה → שומעים שוב, לאט
        }
      };
      root.querySelectorAll('.opt').forEach(b => b.onclick = () => choose(b));
      h.setKey(e => { const k = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]; if (k != null) { const b = root.querySelectorAll('.opt')[k]; if (b) choose(b); } if (e.key === ' ') { e.preventDefault?.(); play(false); } });
    };
    draw();
  }

  /* ------- ינאי ------- */
  const kWrap = inner => { app.innerHTML = `<div class="panel kd-in en-kid">${inner}</div>`; window.scrollTo(0, 0); };
  const bigL = l => `${LTR}${l}<small>${l.toLowerCase()}</small></span>`;
  function kidsEnglish(ctx, { n = 3, grow = false, items: only = null, extra = [] } = {}) {
    const S = h.S(), En = E(), items = only || [...kidRound(S, n), ...extra];
    h.enPrefetch(items.map(x => x.say).filter(Boolean));
    let i = 0, firstOk = 0, newestOk = false; const t0 = h.tok(), alive = () => h.tok() === t0; const newest = EN_ORDER[Math.max(3, En.kl) - 1];
    const step = () => {
      if (!alive()) return;
      if (i >= items.length) {
        // אות חדשה נפתחת רק בפרקים, ורק אחרי שהאות האחרונה נענתה נכון
        if (grow && newestOk && (En.met || []).includes(newest) && En.kl < 26) En.kl++;
        save(); ctx.done(firstOk, items.length); return;
      }
      const it = items[i];
      if (it.kind === 'meet') {
        const [l, w, e] = enLetter(it.l);
        kWrap(`<div class="kd-meet"><div class="qlabel">🇬🇧 ${'אוֹת בְּאַנְגְּלִית'}</div>
          <button class="en-bigl" id="enL">${bigL(l)}</button>
          <div class="kd-words"><button class="kd-word" id="enW"><span>${e}</span><b dir="ltr">${w}</b></button></div>
          <button class="btn go big" id="kdNext">▶</button></div>`);
        const nx = $('#kdNext'); nx.disabled = true; sound('magic');
        say('בּוֹא נַכִּיר אוֹת בְּאַנְגְּלִית!').then(() => alive() && enSay(sayLetter(l))).then(() => wait(250)).then(() => enSay(sayLetterWord(l), true)).then(() => { nx.disabled = false; });
        later(() => { nx.disabled = false; }, 7000);
        $('#enL').onclick = () => { sound('pop'); enSay(sayLetter(l)); };
        $('#enW').onclick = () => { sound('pop'); enSay(w); };
        nx.onclick = () => { sound('page'); En.met = [...new Set([...(En.met || []), l])]; save(); i++; step(); };
        return;
      }
      let tries = 0, busy = false;
      const isL = it.kind === 'kl', answer = isL ? it.opts.indexOf(it.l) : it.answer;
      kWrap(`<div class="kd-first en-q"><button class="kd-ask big" id="enAsk">${isL ? '🔤' : '🖼️'}<small>🔊</small></button><button class="en-slow kid" id="enSlow">🐢</button>
        <div class="kd-opts">${it.opts.map((o, k) => `<button class="kd-card ${isL ? 'en-l' : 'en-p'}" data-i="${k}">${isL ? bigL(o) : o}</button>`).join('')}</div></div>`);
      const hear = slow => alive() ? enSay(it.say, slow) : Promise.resolve();
      const intro = () => say(isL ? 'אֵיזוֹ אוֹת שָׁמַעְתָּ? גַּע בָּהּ.' : 'מָה שָׁמַעְתָּ? גַּע בַּתְּמוּנָה.').then(() => wait(200)).then(() => hear(false));
      intro();
      $('#enAsk').onclick = () => hear(false); $('#enSlow').onclick = () => hear(true);
      root.querySelectorAll('.kd-card').forEach(b => b.onclick = () => {
        if (busy || b.disabled) return;
        if (+b.dataset.i === answer) {
          busy = true; const first = tries === 0; if (first) firstOk++; if (isL && it.l === newest && first) newestOk = true;
          enNote(En, it.key, first); ctx.item?.(it, first); ctx.mark(first, b); b.classList.add('right'); root.querySelectorAll('.kd-card').forEach(c => c.disabled = true); sound('ok');
          const after = isL ? sayLetterWord(it.l) : it.say;
          Promise.race([say(pick(KPRAISE)).then(() => alive() && enSay(after)), wait(6000)]).then(() => later(() => { i++; step(); }, 400));
        } else {
          tries++; ctx.miss(); b.disabled = true; sound('bad'); b.classList.remove('kd-no'); void b.offsetWidth; b.classList.add('kd-no');
          if (tries === 1) enNote(En, it.key, false);
          if (tries >= 2) {   // טעות שנייה – מראים את התשובה, שומעים אותה, וממשיכים
            busy = true; ctx.item?.(it, false); const r = root.querySelector(`.kd-card[data-i="${answer}"]`); r?.classList.add('right', 'glow'); root.querySelectorAll('.kd-card').forEach(c => c.disabled = true);
            const after = isL ? sayLetterWord(it.l) : it.say;
            Promise.race([enSay(after, true), wait(6000)]).then(() => later(() => { i++; step(); }, 900));
          } else say(pick(KRETRY)).then(() => hear(true));   // רמז: שומעים שוב, לאט
        }
      });
    };
    step();
  }
  return { gurEnglish, kidsEnglish };
}
