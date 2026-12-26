import { tierOf, GRACE_MIN } from '../energy.js';
/* מנוע המשחק "שומרי הזמן".
   מקבל store – שכבת שמירה (Supabase או מצב הדגמה) – ומצייר את המשחק בתוך root. */
import { GUIDE, CARDS, WORLDS, LEVELS, RANKS, PRAISE, RETRY, DEFAULT_SETTINGS, settingsOf, ALUF, TIPS } from './content.js';
import { femKid } from '../gender.js';
import { quickFact, TABLE_ORDER, timesState, currentTable, tableMastery, knownCount, makeRound, noteFact, maybeAdvance, factKey, isKnown, planToday, planLabel, challengeProgress, CHALLENGE_TABLES, CHALLENGE_REWARD, CHALLENGE_REASON } from './times.js';
import { keeperSVG, itemThumb, ITEMS, SLOTS, RARITY, LOOK_OPTIONS, DEFAULT_LOOK, GIRL_LOOK } from './avatar.js';
import { scene, guideSVG, guideAvatar, GUIDE_CREDIT, LOGO, worldArt, CHEST_CLOSED, CHEST_OPEN, eraserFig } from './art.js';
import { startRun } from './runner.js';
import { createKGames, friendSVG } from './kgames.js';
import { createKPlay } from './kplay.js';
import { createEnGames } from './engames.js';
import { enState, gurLevelAfter, gurRound } from './english.js';
import { revState, revAdd, revMark, revDue, revKnown, lessonWords, gurReviewItems, kidReviewItems, course, certEarned, REV_COINS, CERT_COINS, REV_KID } from './review.js';
import { tutorState, tutorVars, nextTopic, nextLesson, lessonsFor, todayLessons, parseWords, TUTOR_STAR_COINS, TUTOR_DONE_COINS } from './tutor.js';
import { progAreas, progWeek } from './myprogress.js';
import { RIVAL, OPEN_COST, POP_COST, SIGN_COST, PRICES, FRIDGE, WEATHER, dayNews, bizState, capOf, simulate, bizTip, bankState, bankBal, bankTick, bankDeposit, bankWithdraw, bankNext, PIG_MAX, pigState, pigTick, SHOP_ITEMS, NEED_WANT, ML } from './money.js';
import { TOPICS, topicOfSeason, videosFor, videoKey, ytThumb, expVideos, expHasVideo } from './videos.js';
import { LETTER_ORDER, letterOf, NUMBER_STORY, S as KST, NUM as KNUM, PRAISE as KPRAISE, RETRY as KRETRY, K_SCREEN } from './kinder-data.js';
import { worldMapSVG, themeMapSVG, WORLD_MAP, MAPPOS, MAP_W, MAP_H } from './worldmap.js';
import { icon } from './icons.js';
import { SEASON_FILES } from './seasons/index.js';
import { createAudio } from './audio.js';
import { RIVALS, pickRivals, buildQuiz, speedPts, allowedAbove, settleRound, ensureWeek, updateWeek, leaderboard, weekKey as weekKeyNow } from './arena.js';
import { makeProblem, orderProblem, START_LEVEL, PROMPTS, RIDDLES } from './practice.js';
import { speakNumbers } from './hebnum.js';
import { maleHe } from '../male.js';
import { MT, currState, noteMath, noteRound, roundTopics, topicProblem, episodeProblem, frontier, gradeProgress, answerOk, clampGrade, fmt as nfmt } from './mathcurr.js';
import { JOINT, JOINT_CATS, JOINT_REWARD, JOINT_EVERY } from './joint.js';
import { PAPER, PAPER_REWARD, paperWrites, spellNorm, parseFixWords, shrinkPhoto, photoFromFile } from './paper.js';
import { rewardsOf, isOwed, isGiven, prizeTitle, itemTitle, AMOUNT, rewardsToSave, minutesPerTicket, REWARD_ICONS, guessIcon } from './rewards.js';
import { duelQuestions, kidsDuelQuestions, botPlan, pickDuelRival, timesQ, storyQ } from './duel.js';
import { compState, noteComp, rivalTier, compFactor, raceField, winRate } from './compete.js';
import { ANIMALS, ANIMAL_SET, ANIMAL_COINS, GOLD_GEM_CHANCE, MAP_TREASURE_COINS, hiddenState, nextAnimal } from './hidden.js';
import { syncSkill, noteRead, noteAnswer, noteWrite, CAT, readMode, bigFont, writeMin, arenaSec, arenaQs, sessionMin, readAloudEvery, mathChallenge, runLevel, noteRun, runOptions } from './learner.js';
import { dayIdx, ACT_KEY, STATIONS as NUDGE_ST, nudgeState, nudgeTouch, rankNudges, IDLE_W, IDLE_MIN, IDLE_COMBO, nudgeDue, nudgeSet, nudgeNorm, nudgeLive, GAP as NUDGE_GAP, CHEST as NUDGE_CHEST, CHEST_BIG as NUDGE_CHEST_BIG } from './nudge.js';
import { FEATHER_WORLDS, loreState, loreFinale, feathersFound, WORLD_LORE, WORLD_LORE_AFTER, STATION_LORE, NEWS, NEWS_KID, CLUES, CLUES_END, CLUES_END_AFTER, FEATHER } from './lore.js';
import { TOPICS as PF_TOPICS, topicsFor as pfTopicsFor, STYLES as PF_STYLES, PRIZES as PF_PRIZES, FOCUS as PF_FOCUS, FOCUS_KID as PF_FOCUS_KID, STATION_ID as PF_ST, profileOf as pfOf, topicWorlds, focusStations, focusGames, featNeed, nudgeBonus, wheelWeight, STYLE_FX, PRIZE_FX, PF, PF_KID } from './profile.js';
import { runPassage, wcpm, runState, testWords, testDue, clusters, letterAt, blankHTML, spellState, spellRound, spellNote, weekGroup, areaSplit, needsArea, family, axisOf, valOf, nearEnough, timeState, timeQs, cardParts, checkCard, cardState, LINK_WORDS, G3_KINDS, g3State, g3Round, g3Note, lvl3 } from './g3.js';
import { SPELL, SPELL_GROUPS, SPELL_NAMES } from './g3spell.js';
import { TIMELINE, HERO_CARDS } from './g3time.js';
import { ANCHORS, anchorsFor, DAYS, DAYS_SHORT, DAYS_P, GOALS, MINS, WEEK_TICKETS, anchorOf, newPlan, timeOf, freeDays, fixGoal, shiftTime, nowParts, weekState, planTick } from './plan.js';
import { FEATURES, featureReady, OWL_STAGES, owlStage, owlSVG, countWords, LEAGUES, DAILY_GIFTS, SHIELD_PRICE, SHIELD_MAX, SPIN_MAX, GOLDEN_CHANCE, GOLDEN_BONUS, BADGES, roadGap, roadKind } from './progress.js';

const NIKUD = /[֑-ׇֽֿׁׂׅׄ]/g;
export const plain = s => String(s ?? '').replace(NIKUD, '');
const norm = s => plain(s).replace(/[^א-ת0-9a-zA-Z]/g, '');
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const todayStr = () => new Date().toDateString();
/** כמה ימים עברו מתאריך (toDateString) – לבקשות "קרא להורה" שלא יחזרו כל יום */
const daysSince = d => { const t = Date.parse(d || ''); return isNaN(t) ? 99 : Math.round((Date.parse(todayStr()) - t) / 864e5); };
const ASK_EVERY = 3;   // 👨‍👩‍👦 הזמנה שהילד דחה ("אחר כך") חוזרת רק אחרי 3 ימים – פחות "קרא לאבא"
const PAPER_EVERY = 3; // 📄 משימת דף – פעם ב־3 ימים (לא כל יום)

const BASE_STATE = {
  name:'', coins:0, stars:{}, cards:[], done:[], streak:{ last:null, count:0 }, minutes:0, firstTry:0, tasks:0,
  owned:[], equipped:{}, today:{ date:null, pages:0, tickets:0, goalDone:false, lifelines:0 },
  tips:{}, tutorialDone:false, aluf:{},
};

export function createGame(root, store, opts = {}) {
  let S, SET, child, L = null, screen = 'worlds', mapWorld = 'history';
  const T = { balance:0, pending:null, riddle:null };
  const audio = createAudio();
  const timers = [];
  const sessionStart = Date.now();
  let destroyed = false;

  /* ---------------- כלים ---------------- */
  const $ = s => root.querySelector(s);
  // 👧 בת: כל מה שהמשחק אומר לה עובר המרה ללשון נקבה (lib/gender.js)
  const GIRL = () => !!(SET && SET.gender === 'f');
  const tx = s => { s = String(s ?? '').replace(/\{name\}/g, (S && S.name) || (GIRL() ? 'שׁוֹמֶרֶת' : 'שׁוֹמֵר')); if (GIRL()) s = femKid(s); return SET.nikud ? s : maleHe(s); };
  const helper = () => tx(SET.helperName || 'אַבָּא');
  /** פועל של ההורה (אבא אישר / אמא אישרה) – בלי המרת המגדר של הילד */
  /** טקסט נעילה של עולם: {helper} {writes} ← "אִמָּא כּוֹתֶבֶת" / "אַבָּא כּוֹתֵב" (הפועל לפי מי שעוזר, לא לפי הילד) */
  const lockTx = t => String(t || '').includes('{helper}') ? `${helper()} ${hv('כּוֹתֵב', 'כּוֹתֶבֶת')} ${tx(String(t).replace(/\{helper\}\s*\{writes\}\s*/, ''))}` : tx(t);
  const hv = (m, f) => { const s = helperF() ? f : m; return SET.nikud ? s : maleHe(s); };
  const minutesText = n => n === 1 ? tx('דַּקָּה אַחַת') : `${n} ${tx('דַּקּוֹת')}`;
  const ticketsText = n => n === 1 ? tx('כַּרְטִיס אֶחָד') : `${n} ${tx('כַּרְטִיסִים')}`;
  // ⚡ דקות שימוש: כל 5 שניות סופרים זמן פעיל – המסך גלוי והילד נגע ב־2 הדקות האחרונות, או מדבר עכשיו עם דיאנה.
  //    התעריף לפי המסך (למידה / משחק חופשי / שיעור חי). נשלח לשרת פעם בדקה. נגמר? מסיימים את מה שהתחילו –
  //    עוצרים רק כשחוזרים למסך הבית, או אחרי GRACE_MIN דקות.
  const EN_HOST = opts.energy || null;
  const ENM = { touch: Date.now(), acc: {}, flushAt: Date.now() + 60000, out: 0, stopped: false };
  const enTouch = () => { ENM.touch = Date.now(); };
  function energyFlush() {
    if (!EN_HOST) return;
    ENM.flushAt = Date.now() + 60000;
    for (const t of Object.keys(ENM.acc)) {
      const secs = ENM.acc[t]; if (!secs) continue; ENM.acc[t] = 0;
      Promise.resolve(EN_HOST.use(t, secs)).then(r => { if (r && r.empty && r.enforced && !ENM.out) ENM.out = Date.now(); }).catch(() => {});
    }
  }
  function energyStep() {
    if (!EN_HOST || destroyed || !S || ENM.stopped) return;
    const now = Date.now(), live = !!tutorConv;
    const vis = typeof document === 'undefined' || document.visibilityState !== 'hidden';
    if (vis && (live || now - ENM.touch < 120000)) { const t = tierOf(screen, live); if (t) ENM.acc[t] = (ENM.acc[t] || 0) + 5; }
    if (now >= ENM.flushAt) energyFlush();
    if (ENM.out && (screen === 'worlds' || now - ENM.out > GRACE_MIN * 60000)) {
      ENM.stopped = true; energyFlush(); store.flush?.();
      try { EN_HOST.onEmpty(); } catch (e) {}
    }
  }
  const save = () => { planHook(); return store.saveState(S); };
  // 🧭 כל רישום ביומן עובר גם דרך onActivity – כדי לדעת מתי ביקר בכל עולם ותחנה (ההצעה של יובל)
  if (!store.__rawLog) { store.__rawLog = store.log; store.log = (t, d, ...r) => { try { store.__onLog && store.__onLog(t, d); } catch (e) { console.warn('nudge', e); } return store.__rawLog.call(store, t, d, ...r); }; }
  store.__onLog = (t, d) => { onActivity(t, d); };

  function ensureToday() {
    if (S.today.date !== todayStr()) S.today = { date: todayStr(), pages:0, tickets:0, goalDone:false, lifelines:0 };
  }
  function rankInfo() {
    let i = 0; RANKS.forEach((x, k) => { if (S.done.length >= x.min) i = k; });
    const cur = RANKS[i], nx = RANKS[i + 1];
    return { name: cur.name, pct: nx ? Math.round((S.done.length - cur.min) / (nx.min - cur.min) * 100) : 100 };
  }
  function rank() { return rankInfo().name; }
  function refreshBar() {
    $('#coins').textContent = S.coins;
    $('#tickets').textContent = T.balance;
    $('#streak').textContent = S.streak.count;
    const ri = rankInfo();
    $('#rank').textContent = tx(ri.name);
    $('#meName').textContent = S.name || tx('שׁוֹמֵר');
    $('#xpBar').style.width = Math.max(6, ri.pct) + '%';
    $('#meAv').innerHTML = keeperSVG(S.equipped, { head: true, look: S.look });
    refreshBadges(); refreshTabs();
  }
  /* ---- טאבים, תגיות ומצב מיקוד ---- */
  let focusClose = null;
  function setTab(id) {
    if (id !== kTabLast) { kScreenLast = ''; kTabLast = id; }
    kgTok++; if (KIDS()) { kTok++; try { tts && tts.cancel(); } catch (e) {} }
    stopTutor();
    kgEl.classList.remove('focus', 'bare', 'onhub', 'golden', 'citymode', 'dramamode'); focusClose = null; audio.music('lobby'); audio.ambience(null); stopSpeak();
    root.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === id));
    if (S && S.newTab && S.newTab[id]) { delete S.newTab[id]; save(); }
    try { refreshBadges(); } catch (e) {}
    setActions(''); hideSheet(); keyHandler = null; window.scrollTo(0, 0);
  }
  // 🎯 משימת היום לא יכולה לבקש יותר דפים ממה שנפתחים ביום
  const goalN = () => Math.max(1, SET.noDailyLimit ? +SET.dailyGoal : Math.min(+SET.dailyGoal, +SET.pagesPerDay || +SET.dailyGoal));
  function setFocus(onClose, theme = 'story') { kInstrAt = Date.now(); kInstr = ''; kgEl.classList.remove('bare', 'onhub'); kgEl.classList.add('focus'); focusClose = onClose; setActions(''); audio.music(theme); }
  function setActions(html) { const a = $('#actionbar'); if (a) a.innerHTML = html ? `<div class="ab">${html}</div>` : ''; }
  function setBadge(tab, n) {
    const b = $(`#tab-${tab} .badge`); if (!b) return;
    if (n) { b.textContent = n; b.classList.remove('hidden'); } else b.classList.add('hidden');
  }
  function refreshBadges() {
    if (!S || !SET) return;
    const anyNew = anyPagesLeft();
    const P = pr();
    const afford = ITEMS.filter(it => !S.owned.includes(it.id) && it.price <= S.coins && !lockInfo(it)).length;
    // רק נקודה אדומה אחת בכל רגע – הדבר הכי חשוב לעשות עכשיו (כמה נקודות ביחד = רעש, הילד מפסיק לשים לב)
    const all = [
      ['map', anyNew && pagesLeftToday() > 0 ? '!' : 0],
      ['practice', !has('practice') || KIDS() || P.day.bonus ? 0 : 3 - practiceDone(P).filter(Boolean).length],   // בגן אין אימון יומי של 3 תחנות
      ['home', T.riddle ? '!' : 0],
      ['shop', afford ? Math.min(afford, 9) : 0],
    ];
    const cur = root.querySelector('.tab.on')?.dataset.tab;
    const pick = all.find(([id, n]) => n && id !== cur);
    all.forEach(([id]) => setBadge(id, pick && pick[0] === id ? pick[1] : 0));
  }
  /* ---- גיליון המשוב בתחתית (כמו בדואולינגו) ---- */
  let sheetT = null;
  function showSheet(kind, title, sub = '', ms = 1300, btn = '') {
    const sh = $('#sheet'); if (!sh) return; clearTimeout(sheetT);
    sh.className = 'show ' + kind;
    if (KIDS()) setTimeout(() => { if (Date.now() - kLastAt > 1200) kNarrate(title); }, 60);
    sh.querySelector('.sh').innerHTML = `${icon(kind === 'good' ? 'check' : 'cross')}<div class="grow"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${btn}`;
    if (ms) sheetT = setTimeout(hideSheet, ms);
  }
  function hideSheet() { clearTimeout(sheetT); const sh = $('#sheet'); if (sh) sh.className = ''; }
  const plus = n => `<bdi dir="ltr">+${n}</bdi>`;
  /* 🤖 היריבים בתחרויות הם דמויות של המשחק – כתוב את זה בגלוי (הוגנות לילדים) */
  const BOT_TAG = () => `<small class="bot-tag">🤖 ${tx('דְּמוּת בַּמִּשְׂחָק')}</small>`;
  const gain = (n, ic = 'coin') => `<span class="gain">${plus(n)} ${icon(ic)}</span>`;
  /* 🪙 כלכלת המטבעות: כל הפרסים × COIN_RATE (בערך 75 מטבעות לפרק). כך החנות נקנית לאט, לאורך כל המשחק – לא ביומיים */
  const COIN_RATE = 0.35;
  const C = n => n > 0 ? Math.max(1, Math.round(n * COIN_RATE)) : 0;
  const earn = n => { const b = C(n), k = (L && L.replay) ? Math.max(1, Math.round(b * 0.2)) : b; return L && L.golden ? k * 2 : k; };   // דף זהב = כל מטבע כפול
  function fly(html, el) {
    const r = (el || $('#coinsPill')).getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'floattxt'; f.innerHTML = html;
    f.style.left = (r.left + r.width / 2 - 24) + 'px'; f.style.top = r.top + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
  }
  function bump(el) { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  /** מטבעות שעפים מהמקום שבו הרווחת אותם אל המונה למעלה */
  function flyIcons(n, el, target, ic = 'coin') {
    if (!target || !target.getBoundingClientRect().width) return;
    const a = (el || target).getBoundingClientRect(), b = target.getBoundingClientRect();
    const k = Math.min(6, Math.max(1, Math.round(n / 5)));
    for (let i = 0; i < k; i++) {
      const c = document.createElement('div'); c.className = 'coinfly'; c.innerHTML = icon(ic);
      const x0 = a.left + a.width / 2 - 17 + (Math.random() - .5) * 50, y0 = a.top + a.height / 2 - 17 + (Math.random() - .5) * 30;
      c.style.left = x0 + 'px'; c.style.top = y0 + 'px'; document.body.appendChild(c);
      const dx = b.left - 6 - x0, dy = b.top - 2 - y0;
      if (!c.animate) { c.remove(); continue; }
      const an = c.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 },
        { transform: `translate(${(Math.random() - .5) * 70}px,-46px) scale(1.15)`, opacity: 1, offset: .3 },
        { transform: `translate(${dx}px,${dy}px) scale(.75)`, opacity: 1 }], { duration: 650 + i * 80, easing: 'cubic-bezier(.5,0,.3,1)' });
      an.onfinish = () => { c.remove(); bump(target); };
    }
  }
  /** סופר מספר מ־0 עד n (פרס שמתמלא לאט – מרגיש גדול יותר) */
  function countUp(el, n, ms = 900) {
    if (!el) return; const t0 = performance.now();
    const step = t => { if (!el.isConnected) return; const k = Math.min(1, (t - t0) / ms), v = Math.round(n * (1 - Math.pow(1 - k, 3)));
      el.textContent = '+' + v; if (k < 1) requestAnimationFrame(step); else { el.textContent = '+' + n; el.parentElement?.classList.add('done'); } };
    requestAnimationFrame(step);
  }
  function addCoins(n, el) {
    if (n <= 0) return; S.coins += n; ensureToday(); S.today.coins = (S.today.coins || 0) + n; save(); refreshBar();
    flyIcons(n, el, $('#coinsPill'));
    if (n >= 5) setTimeout(() => sound('coin'), 120);
  }
  /** ⚠️ סיכון לטעויות (בקשת ההורה): טעות = מטבע אחד פחות – כדי שלא סתם ילחצו. לא יורדים מתחת ל־0.
      תקרה: עד LOSS_CAP מטבעות בכל 10 דקות (בערך דף) – כך ילד שמתקשה לא "מפסיד" את הדף (מחקר: מסגור הפסד פוגע בחלשים).
      בגן (5): רק על ניחוש מהיר – 3 טעויות תוך 5 שניות. טעות רגילה היא חלק מהלמידה */
  const LOSS_CAP = 3;
  let lossT = [], wrongT = [];
  function loseCoin(el) {
    if (!S || !(S.coins > 0)) return;   // לא יורדים מתחת ל-0
    const now = Date.now();
    if (KIDS()) { wrongT = wrongT.filter(t => now - t < 5000); wrongT.push(now); if (wrongT.length < 3) return; wrongT = []; }
    lossT = lossT.filter(t => now - t < 10 * 60000);
    if (lossT.length >= LOSS_CAP) return;
    lossT.push(now);
    S.coins -= 1; S.lostToday = (S.lostToday || 0) + 1; save(); refreshBar();
    fly(`<span class="lose"><bdi dir="ltr">−1</bdi> ${icon('coin')}</span>`, el && el.getBoundingClientRect && el.getBoundingClientRect().width ? el : $('#coinsPill'));
    bump($('#coinsPill'));
  }
  async function awardTickets(n, reason, force = false) {
    ensureToday();
    const give = force ? n : Math.min(n, Math.max(0, SET.dailyTicketCap - S.today.tickets));
    if (give <= 0) return 0;
    if (!force) S.today.tickets += give;   // פרס של אבא (חידה) לא נספר במכסה היומית
    save();
    T.balance = await store.addTickets(give, reason);
    refreshBar(); flyIcons(5, null, $('#ticketsBtn'), 'ticket'); fly(plus(give), $('#ticketsBtn'));
    return give;
  }
  function confetti(n = 40) {
    const col = ['#ffc928', '#ff5a7e', '#4a9bff', '#2fcf6f', '#a06bff', '#ff9a2e', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'); c.className = 'confetti'; c.style.background = pick(col);
      c.style.width = (8 + Math.random() * 8) + 'px'; c.style.height = (12 + Math.random() * 10) + 'px';
      c.style.left = Math.random() * 100 + 'vw'; c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; c.style.animationDelay = (Math.random() * .3) + 's';
      document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
    }
  }
  /* צלילים ומוזיקה – lib/game/audio.js */
  function sound(type, arg) { audio.sfx(type, arg); }
  /* ---- הקראה בתשלום: הקול של המכשיר בעברית. השורה שמוקראת מודגשת – כך הילד עוקב בעיניים וממשיך ללמוד לקרוא ---- */
  const tts = typeof window !== 'undefined' && window.speechSynthesis;
  let heVoice = null;
  const findVoice = () => { if (!tts) return null; heVoice = tts.getVoices().find(v => /^(he|iw)/i.test(v.lang)) || null; return heVoice; };
  if (tts) { findVoice(); tts.onvoiceschanged = () => { findVoice(); if (screen === 'level' && L && L.lvl.steps[L.step]?.t === 'read' && !$('#tts') && heVoice) renderStep(); }; }
  /* קול טבעי של מספר סיפורים מהשרת (/api/tts). בלי קול טבעי – אין כפתור הקראה (לא קול רובוטי) */
  let niceVoice = false, voiceVer = '', enVer = '';
  const NM = t => /\d/.test(String(t)) ? '&nm=1' : '';   // 🔢 שורה עם מספרים – השרת הופך אותם למילים (כתובת חדשה = הקלטה חדשה ונכונה)
  if (typeof fetch !== 'undefined') fetch('/api/tts?probe=1').then(r => r.json()).then(j => {
    niceVoice = !!j.ok; voiceVer = j.ver || ''; enVer = j.en || ''; if (niceVoice && screen === 'level' && L && L.lvl.steps[L.step]?.t === 'read' && !$('#tts')) renderStep();
  }).catch(() => {});
  const ttsOn = () => niceVoice && SET.readAloud !== false;
  const player = typeof Audio !== 'undefined' ? new Audio() : null;   // נגן אחד לכל ההקראה – כך הוא עובד גם באייפון
  /* 🔓 באייפד/אייפון הנגן "נפתח" רק אם מנגנים בו בתוך נגיעה. בלי זה – ההקראות שמתחילות לבד (פתיחת מסך, המשך הסיפור) שותקות.
     לכן בנגיעה הראשונה מנגנים בו רגע של שקט (או ממשיכים את ההקראה שנחסמה) – ומאז הוא מדבר גם לבד */
  let kPrimed = false;
  const SILENT = (() => { try { const n = 800, b = new Uint8Array(44 + n), d = new DataView(b.buffer), w = (o, x) => { for (let i = 0; i < x.length; i++) b[o + i] = x.charCodeAt(i); };
    w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44);
    let x = ''; b.forEach(c => { x += String.fromCharCode(c); }); return 'data:audio/wav;base64,' + btoa(x); } catch (e) { return ''; } })();
  if (player) player.addEventListener('playing', () => { kPrimed = true; });
  /* 📥 כל קטע קול נטען קודם במלואו (fetch → blob) ורק אז מנוגן. כך:
     – באייפד/אייפון הוא מתנגן גם כשהשרת לא תומך ב"טווחים" (Range) – בלי זה ספארי לפעמים פשוט שותק;
     – יודעים מיד אם השרת סירב (403/429/502) – ולא מחכים סתם;
     – מה שהוכן מראש (השורות הבאות) באמת מוכן ומתנגן מיד. */
  const aCache = new Map();
  function getAudio(url) {
    if (aCache.has(url)) { const p = aCache.get(url); aCache.delete(url); aCache.set(url, p); return p; }
    const get = () => fetch(url).then(r => { if (!r.ok) { const e = new Error('tts ' + r.status); e.status = r.status; throw e; } return r.blob(); });
    const p = get().catch(e => (e && (e.status === 403 || e.status === 404)) ? Promise.reject(e) : new Promise(r => setTimeout(r, 1200)).then(get))   // תקלה רגעית – עוד ניסיון אחד
      .then(b => URL.createObjectURL(b));
    p.catch(() => { if (aCache.get(url) === p) aCache.delete(url); });
    aCache.set(url, p);
    while (aCache.size > 40) { const [k, old] = aCache.entries().next().value; aCache.delete(k); old.then(u => setTimeout(() => { if (!player || player.src !== u) URL.revokeObjectURL(u); }, 60000), () => {}); }
    return p;
  }
  const preload = url => { getAudio(url).catch(() => {}); };
  /* 🔊 הדפדפן חסם את הקול (עוד לא נגעו במסך)? מופיע כפתור רמקול גדול – נגיעה בו ממשיכה את ההקראה */
  let kBlocked = null;
  function hearBtn(show) {
    let b = document.getElementById('kHear');
    if (!show) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'kHear'; b.className = 'k-hear'; b.setAttribute('aria-label', '🔊'); b.innerHTML = '🔊'; document.body.appendChild(b);
      b.addEventListener('click', e => { e.stopPropagation(); primeVoice(); }); }
  }
  function primeVoice() {
    if (!player) return;
    if (kBlocked) { const k = kBlocked; kBlocked = null; hearBtn(false); try { player.play().catch(() => k.fail()); } catch (e) { k.fail(); } return; }   // הקראה שנחסמה – ממשיכים אותה עכשיו, בתוך הנגיעה
    if (kPrimed || !SILENT) return;
    try {
      if (player.src && player.src.startsWith('blob:') && !player.paused) return;   // קטע קול כבר מתחיל לנגן – לא מחליפים אותו
      player.onended = player.onerror = player.onplaying = null; player.src = SILENT; player.play().catch(() => {});
    } catch (e) {}
  }
  let voiceTok = 0;
  function stopSpeak() {
    voiceTok++; if (kBlocked) { kBlocked = null; hearBtn(false); } if (player) { player.onended = player.onerror = null; try { player.pause(); } catch (e) {} }
    if (tts) tts.cancel(); audio.duck(false); root.querySelectorAll('.story p.speaking').forEach(p => p.classList.remove('speaking')); const b = $('#tts'); if (b) b.classList.remove('on');
  }
  /** מקריא שורות מהסיפור (כמו שהן כתובות בתוכן, עם {name}), ומדגיש כל שורה בזמן שהיא מוקראת */
  /** גוללים כך שהאלמנט כולו גלוי – מעל סרגל הפעולה הקבוע בתחתית */
  function showAbove(el) {
    if (!el) return; const r = el.getBoundingClientRect(), bar = $('#actionbar .ab'), top = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    const limit = top - 14; if (r.bottom > limit) window.scrollBy({ top: r.bottom - limit, behavior: 'smooth' }); else if (r.top < 70) window.scrollBy({ top: r.top - 70, behavior: 'smooth' });
  }
  function speakStory(raw) {
    stopSpeak(); if (!ttsOn() || !player) return;
    const tok = voiceTok, ps = [...root.querySelectorAll('#app .story p')];
    const urls = raw.map(l => `/api/tts?vv=${voiceVer}&t=${encodeURIComponent(l)}&n=${encodeURIComponent(S.name || '')}${NM(l)}`);
    urls.slice(1).forEach(preload);   // מכינים מראש את השורות הבאות
    audio.duck(true); $('#tts')?.classList.add('on');
    const play = i => {
      if (tok !== voiceTok) return;
      if (i >= urls.length) { stopSpeak(); return; }
      ps.forEach(p => p.classList.remove('speaking')); ps[i]?.classList.add('speaking'); showAbove(ps[i]);
      getAudio(urls[i]).then(src => {
        if (tok !== voiceTok) return;
        player.onended = () => play(i + 1); player.onerror = () => play(i + 1);
        player.src = src; player.play().catch(() => { if (tok === voiceTok) stopSpeak(); });
      }, () => play(i + 1));
    };
    play(0);
  }
  function speakLines(lines) {
    stopSpeak(); if (!ttsOn()) return;
    const ps = [...root.querySelectorAll('#app .story p')]; audio.duck(true); $('#tts')?.classList.add('on');
    lines.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(speakNumbers(line).replace(/[^\u0590-\u05FF0-9a-zA-Z\s.,!?:;"'()–-]/g, ' '));
      u.voice = heVoice; u.lang = heVoice.lang; u.rate = .85;
      u.onstart = () => { ps.forEach(p => p.classList.remove('speaking')); ps[i]?.classList.add('speaking'); showAbove(ps[i]); };
      u.onend = () => { if (i === lines.length - 1) stopSpeak(); };
      tts.speak(u);
    });
  }
  /* ---------------- 🐣 מצב גן: ילד שעוד לא קורא – אותו משחק, אבל הסיפור מוקרא, המסכים מדברים, והמשימות הן אותיות וחשבון ראשון ---------------- */
  const KIDS = () => !!(SET && (SET.mode === 'kinder' || (child && child.grade === 0)));
  /* 🔊 כיתה א (או ילד שההורה סימן לו "הקראה מלאה"): המשחק והתוכן של הכיתה שלו – אבל הכול מוקרא: הסיפור (עם הדגשת השורה), השאלה והתשובות */
  const EARLY = () => !KIDS() && !!(SET && (SET.narrate ?? (child && +child.grade === 1)));
  const VOICE = () => KIDS() || EARLY();
  const BIG = () => !KIDS() && +(child && child.grade) >= 5;   // כיתות ה–ו: ניסוחים ופרסים בוגרים יותר
  const plainTxt = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\{name\}/g, S && S.name || '').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, ' ').replace(/\s+/g, ' ').trim();
  let kTok = 0, kPlaying = false;
  /** טקסט נקי להקראה: בלי ישויות HTML, וסימנים שהשרת לא מקבל (· × ÷ → וכו') הופכים למילים או לרווח */
  const sayTxt = h => plainTxt(String(h || '').replace(/&nbsp;/g, ' ').replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, ' וְ ').replace(/&[a-z#0-9]+;/gi, ' '))
    .replace(/×/g, ' כָּפוּל ').replace(/÷/g, ' חֶלְקִי ').replace(/[·•|]/g, ', ').replace(/[→←⬅➡]/g, ' ').replace(/[“”„]/g, '"').replace(/[‘’]/g, "'")
    .replace(/[^֐-׿a-zA-Z0-9\s.,!?:;"'()\-–—…%+=/]/g, ' ').replace(/\s+([.,!?:;])/g, '$1').replace(/\s+/g, ' ').trim();
  const bare = t => t.replace(/[֑-ׇ]/g, '');
  /** טקסט ארוך → משפטים קצרים (עד ~150 אותיות). כל חלק מוכן מהר בשרת, וגם הקול של המכשיר לא נקטע באמצע (באג של כרום בטקסט ארוך) */
  function sayChunks(t) {
    if (bare(t).length <= 160) return [t];
    const out = []; let cur = '';
    const push = x => { x = x.trim(); if (x) out.push(x); };
    const pieces = t.split(/(?<=[.!?…:])\s+/);
    for (let pc of pieces) {
      while (bare(pc).length > 170) {   // משפט ארוך מאוד – חותכים בפסיק/מקף, ואם אין – ברווח
        const lim = 150; let cut = -1, n = 0;
        for (let k = 0; k < pc.length; k++) { if (!/[֑-ׇ]/.test(pc[k])) n++; if (n > lim) break; if (/[,–—;]/.test(pc[k])) cut = k + 1; else if (cut < 0 && pc[k] === ' ' && n > 60) cut = k; }
        if (cut < 0) cut = pc.lastIndexOf(' ', pc.length / 2) || pc.length;
        if (cur) { push(cur); cur = ''; } push(pc.slice(0, cut)); pc = pc.slice(cut);
      }
      if (cur && bare(cur + ' ' + pc).length > 150) { push(cur); cur = pc; } else cur = cur ? cur + ' ' + pc : pc;
    }
    push(cur);
    return out.length ? out : [t];
  }
  const ttsUrl = (t, vo) => `/api/tts?vv=${voiceVer}&t=${encodeURIComponent(t)}&n=${encodeURIComponent(S.name || '')}${NM(t)}${vo && vo !== 'n' ? '&vo=' + vo : ''}`;
  /** מקריא טקסט עד הסוף (חלק אחרי חלק). מחזיר Promise שמסתיים כשהכול נגמר – או כשהתחילה הקראה אחרת */
  let kAbort = null;   // מסיים את החלק שמוקרא עכשיו (כשמתחילה הקראה אחרת)
  /** ⏩ מכינים מראש את הקול של השורות הבאות – כדי שלא תהיה הפסקה בין שורה לשורה (כל שורה חדשה לוקחת לשרת כמה שניות) */
  const kPrefetch = (...texts) => { if (!niceVoice || !player || SET.kVoice === false) return;
    texts.forEach(x => { if (!x) return; const t = sayTxt(GIRL() ? femKid(x) : x); if (t) sayChunks(t).slice(0, 2).forEach(p => preload(ttsUrl(p))); }); };
  function kSay(text, vo = '', force = false) {
    const t = sayTxt(GIRL() ? femKid(text) : text); kTok++; const tok = kTok;
    if (kAbort) { const f = kAbort; kAbort = null; f(); }
    try { if (tts) tts.cancel(); } catch (e) {}
    try { if (kPlaying && player) { player.onended = player.onerror = null; player.pause(); } } catch (e) {} kPlaying = false;
    if (!t || (SET.kVoice === false && !force)) return Promise.resolve(tok);
    const parts = sayChunks(t);
    if (niceVoice) parts.slice(1, 3).forEach(x => preload(ttsUrl(x, vo)));   // מכינים מראש את ההמשך
    return (async () => {
      for (let i = 0; i < parts.length; i++) {
        if (tok !== kTok) break;
        if (niceVoice && parts[i + 3]) preload(ttsUrl(parts[i + 3], vo));
        await sayPart(parts[i], tok, vo);
      }
      return tok;
    })();
  }
  /** חלק אחד: קול טבעי מהשרת, ואם אין / לא הגיע בזמן – הקול העברי של המכשיר */
  function sayPart(t, tok, vo = '') {
    const len = bare(t).length, est = 900 + len * 110;   // רק רשת ביטחון – בדרך כלל נגמר באירוע "הסתיים"
    return new Promise(res => {
      let ended = false; const end = () => { if (ended) return; ended = true; if (kAbort === end) kAbort = null; if (tok === kTok) { kPlaying = false; if (kBlocked) { kBlocked = null; hearBtn(false); } } res(); };
      kAbort = end;
      const device = () => {
        if (tok !== kTok) return end();
        if (tts && (heVoice || findVoice())) {
          try { const u = new SpeechSynthesisUtterance(speakNumbers(t)); u.voice = heVoice; u.lang = heVoice.lang; u.rate = .88; u.pitch = 1.08; u.onend = end; u.onerror = end; tts.speak(u); setTimeout(end, est + 1500); return; } catch (e) {}
        }
        setTimeout(end, 350);
      };
      if (niceVoice && player) {
        kPlaying = true; let started = false;
        // משפט חדש לוקח לשרת כמה שניות להכין – מחכים עד 15 שניות לפני שעוברים לקול של המכשיר
        const slow = setTimeout(() => { if (!started && !ended && tok === kTok && !kBlocked) { try { player.pause(); } catch (e) {} kPlaying = false; device(); } }, 15000);
        const fail = () => { clearTimeout(slow); if (ended || tok !== kTok) return; kPlaying = false; if (!started) device(); else end(); };
        getAudio(ttsUrl(t, vo)).then(src => {
          if (ended || tok !== kTok) return;
          player.onended = end; player.onerror = fail;
          player.onplaying = () => { started = true; clearTimeout(slow); setTimeout(() => { if (tok === kTok) end(); }, Math.max(est, (player.duration || 0) * 1000 + 1500) + 4000); };
          player.src = src;
          player.play().catch(e => {
            if (ended || tok !== kTok || started) return;
            // הדפדפן חוסם קול עד נגיעה – לא מוותרים: כפתור 🔊 גדול, ונגיעה בו (או בכל מקום במסך) ממשיכה
            if (e && e.name === 'NotAllowedError') { clearTimeout(slow); kBlocked = { fail }; hearBtn(true); return; }
            fail();
          });
        }, fail);
        return;
      }
      device();
    });
  }
  /* 🇬🇧 קול אנגלי: לאט וברור (slow → עוד יותר לאט). קול טבעי מהשרת, ואם אין – הקול האנגלי של המכשיר. מחזיר Promise שמסתיים כשסיים */
  let enVoice = null;
  const findEn = () => { if (!tts) return null; const vs = tts.getVoices(); enVoice = vs.find(v => /^en-US/i.test(v.lang) && /Google|Samantha|Aria|Jenny|Zira/i.test(v.name)) || vs.find(v => /^en-US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; return enVoice; };
  function enSay(text, slow = false) {
    const t = String(text || '').trim(); kTok++; const tok = kTok;
    try { if (tts) tts.cancel(); } catch (e) {}
    try { if (player) { player.onended = player.onerror = null; player.pause(); } } catch (e) {} kPlaying = false;
    if (!t) return Promise.resolve();
    const est = 900 + t.length * (slow ? 130 : 100);
    return new Promise(res => {
      let ended = false; const end = () => { if (ended) return; ended = true; kPlaying = false; res(); };
      const device = () => {
        if (tok !== kTok) return end();
        if (tts && (enVoice || findEn())) {
          try { const u = new SpeechSynthesisUtterance(t); u.voice = enVoice; u.lang = enVoice.lang; u.rate = slow ? .55 : .7; u.onend = end; u.onerror = end; tts.speak(u); setTimeout(end, est + 1500); return; } catch (e) {}
        }
        setTimeout(end, 400);
      };
      if (niceVoice && player) {
        kPlaying = true; let started = false;
        const fail = () => { if (ended || tok !== kTok) return; kPlaying = false; if (!started) device(); else end(); };
        getAudio(`/api/tts?l=en&s=${slow ? 1 : 0}&vv=${enVer}&t=${encodeURIComponent(t)}`).then(src => {
          if (ended || tok !== kTok) return;
          player.onended = end; player.onerror = fail; player.onplaying = () => { started = true; };
          player.src = src; player.play().catch(fail);
        }, fail);
        setTimeout(() => { if (!started && !ended && tok === kTok) { try { player.pause(); } catch (e) {} kPlaying = false; device(); } }, 6000);
        setTimeout(end, est + 6000); return;
      }
      device();
    });
  }
  const enPrefetch = list => { if (niceVoice) list.forEach(t => preload(`/api/tts?l=en&s=0&vv=${enVer}&t=${encodeURIComponent(t)}`)); };
  let kLast = '';
  let kLastAt = 0;
  // 🔁 ההוראה של המשחק/השלב הנוכחי – ❓ בתוך משחק בגן מקריא אותה שוב
  let kInstr = '', kInstrAt = 0;   // כל מה שנאמר ב-3 השניות הראשונות של שלב/משחק = ההוראה
  let kOvAt = 0;   // מתי נפתח חלון קופץ אחרון – כדי שהקראת הכפתור לא תדרוס את הקראת החלון
  let kPend = '';   // מה שרצינו להקריא לפני הנגיעה הראשונה (▶) – הדפדפן חוסם, אז מקריאים מיד אחרי הנגיעה
  const kNarrate = text => { if (!VOICE()) return Promise.resolve(); kLast = text; kLastAt = Date.now(); if (text && Date.now() - kInstrAt < 3000 && !kInstr.includes(text)) kInstr = kInstr ? kInstr + ' ' + text : text; if (kLocked) { kPend = text; return Promise.resolve(); } return kSay(text); };
  /* מה מקריאים בכל מסך בפעם הראשונה (וגם כשלוחצים על ❓) */
  /** פעם ראשונה במסך → מקריאים מה יש בו. אחר כך – רק כשלוחצים על ❓ (או משפט קצר אם יש) */
  let kScreenLast = '', kTabLast = null;
  /* 🐣 מה עוד כתוב על המסך – כותרות, משימות, פרסים – כדי שהילד ישמע הכול ולא רק משפט פתיחה */
  const kT = el => el ? plainTxt(el.innerHTML).replace(/\s*[·←]\s*/g, ', ').replace(/\s+([,.!?])/g, '$1').trim() : '';
  const kAll = (sel, max = 6) => [...app.querySelectorAll(sel)].map(kT).filter(t => /[\u05D0-\u05EA]{2}/.test(t)).slice(0, max);
  const kJoin = l => l.map(t => /[.!?:]$/.test(t) ? t : t + '.').join(' ');
  const K_MORE = {
    worlds: () => { const q = [...new Set(['#qPages:not(.done)', '.quest.hot:not(.done)', '#qPractice:not(.done)'].flatMap(q => [...app.querySelectorAll(q)]))].map(e => kT(e.querySelector('.qb > b'))).filter(Boolean).slice(0, 4), nx = kT(app.querySelector('.hero-txt h2'));
      return `${nx ? `הַפֶּרֶק הַבָּא: ${nx}.` : ''} ${q.length ? 'מְשִׂימוֹת הַיּוֹם: ' + kJoin(q) : ''}`; },
    map: () => { const c = kT($('#nextCta')); return c ? `${c}. גַּע בַּכַּפְתּוֹר הַיָּרֹק!` : ''; },
    tickets: () => { const it = [...app.querySelectorAll('.rw-item')].slice(0, 6).map(b => { const n = +((b.querySelector('.rw-price') || {}).textContent || '').replace(/\D/g, ''); return `${kT(b.querySelector('b'))}${n ? ` – ${n === 1 ? 'כַּרְטִיס אֶחָד' : n + ' כַּרְטִיסִים'}` : ''}`; });
      const n = +kT(app.querySelector('.tk-big b')) || 0, pend = kT(app.querySelector('.tickets-panel .hint'));
      const bal = n ? `יֵשׁ לְךָ ${n === 1 ? 'כַּרְטִיס אֶחָד' : n + ' כַּרְטִיסִים'}.` : pend; return `${bal ? bal + ' ' : ''}${it.length ? 'אֶפְשָׁר לִבְחֹר פְּרָס: ' + kJoin(it) : ''}`; },
    progress: () => kJoin(kAll('.prog-head .story', 1)),
    cards: () => kJoin(kAll('.uicard > h3, .uicard > p', 2)),
  };
  const kMore = key => { try { return K_MORE[key] ? K_MORE[key]().replace(/\s+/g, ' ').trim() : ''; } catch (e) { return ''; } };
  function kScreen(key, short) {
    if (!KIDS() || !K_SCREEN[key]) return;
    // מציירים שוב את אותו מסך (למשל נגיעה בפריט בחנות) – לא מקריאים שוב "זאת החנות". רק כשבאמת נכנסים למסך
    if (key === kScreenLast) return;
    kScreenLast = key;
    S.kd = S.kd || {}; const seen = S.kd.seen = S.kd.seen || {};
    setTimeout(() => {
      if (overlayOpen() || tour || kLocked) return;
      if (kScreenLast !== key || destroyed) return;
      const more = kMore(key), add = t => more && !bare(t).includes(bare(more)) ? `${t} ${more}` : t;
      if (!seen[key]) { seen[key] = 1; save(); kNarrate(add(K_SCREEN[key])); } else kNarrate(add(short || K_SCREEN[key + 'Short'] || K_SCREEN[key]));
    }, 500);
  }
  let kLocked = false;
  /** הדפדפן לא נותן לדבר לפני נגיעה ראשונה – אז בגן כל כניסה מתחילה בכפתור ▶ גדול */
  function kUnlock(then) {
    if (!VOICE()) { then(); return; }
    kLocked = true;
    const d = document.createElement('div'); d.className = 'k-unlock';
    d.innerHTML = `<button class="k-unlock-btn" aria-label="▶"><img src="/guide/yuval.jpg" alt=""><span>▶</span></button><button class="k-unlock-par" id="kuPar">👨‍👩‍👧 אֵזוֹר הַהוֹרִים</button>`;
    root.appendChild(d);
    d.querySelector('#kuPar').onclick = e => { e.stopPropagation(); store.flush?.(); opts.onExit?.(); };
    d.querySelector('button').onclick = () => {
      try { audio.unlock(); } catch (e) {}
      primeVoice();
      try { if (tts) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; tts.speak(u); } } catch (e) {}
      d.remove(); kLocked = false; sound('magic'); then();
    };
  }
  let kgames = null;
  let kgTok = 0;   // מתחלף בכל מעבר מסך/צעד – כך משחקון שעזבו לא "קופץ" חזרה
  let engames = null;
  const EN = () => engames || (engames = createEnGames({ app, root, say: t => kNarrate(t), enSay, enPrefetch, sound, tx, S: () => S, save: () => save(), setKey: fn => { keyHandler = fn; }, tok: () => kgTok,
    later: (fn, ms) => { const tok = kgTok; setTimeout(() => { if (!destroyed && tok === kgTok) fn(); }, ms); } }));
  const KG = () => kgames || (kgames = createKGames({ app, root, say: t => kNarrate(t), sound, saveDrawing: (img, prompt) => { store.log('drawing', { img, prompt, level: L && L.lvl && L.lvl.id }); store.notify('drawing', {}); }, later: (fn, ms) => { const tok = kgTok; setTimeout(() => { if (!destroyed && tok === kgTok) fn(); }, ms); }, confetti, kd: () => S.kd }));
  let kplay = null;   // 🎪 משחקי הגן האמיתיים (דיג, גּוּלִי, צפרדע, רכבת, מחבואים, בנייה, בועות)
  const KP = () => kplay || (kplay = createKPlay({ app, root, say: t => kNarrate(t), sound, later: (fn, ms) => { const tok = kgTok; setTimeout(() => { if (!destroyed && tok === kgTok) fn(); }, ms); }, confetti, kd: () => S.kd, noteLetter: (l, ok) => KG().noteLetter(l, ok), noteConf: (a, b) => KG().noteConf(a, b), distractors: (l, n) => KG().distractors(l, n) }));
  const readEvery = () => Math.max(1, readAloudEvery(S.skill, SET.readAloudEvery ?? 3));          // הקראה פעם אחת בכל 3 דפי סיפור
  const readWait = () => Math.max(0, S.ttsWait || 0);              // כמה דפים עוד צריך לקרוא לבד
  const overlayOpen = () => !$('#overlay').classList.contains('hidden');
  function overlay(html) {
    $('#overlayBody').innerHTML = html; $('#overlay').classList.remove('hidden'); $('#overlayBody').scrollTop = 0;
    const ovAt = Date.now(); kOvAt = ovAt;
    if (KIDS()) setTimeout(() => { const b = $('#overlayBody'); if (b && overlayOpen() && kLastAt < ovAt) { const go = [...b.querySelectorAll('button.go, button.gold, button.primary')].map(kT).filter(t => /[\u05D0-\u05EA]{2}/.test(t)).slice(0, 2);
        const body = [...b.querySelectorAll('h2,h3,.story,p,li,[data-k-say]')].filter(x => !x.closest('.story') || x.classList.contains('story')).map(x => x.getAttribute('data-k-say') || kT(x)).filter(t => /[\u05D0-\u05EA]{2}/.test(t));
        kNarrate(kJoin(body) + (go.length ? ' גַּע בַּכַּפְתּוֹר: ' + go.join(', אוֹ ') : '')); } }, 250);
  }
  function closeOverlay() { $('#overlay').classList.add('hidden'); }
  function shake(el) { if (!el) return; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); }
  /* 🌟 בונוס התמדה: מי ששיחק לפחות 3 ימים שונים בשבוע האחרון – לפעמים (35%) מקבל כרטיס מפתיע. לכל היותר פעם ב־4 ימים */
  const daysAgo = d => Math.round((new Date(todayStr()) - new Date(d)) / 86400000);
  function notePlayDay() { const t = todayStr(); S.playDays = (S.playDays || []).filter(d => daysAgo(d) < 7); if (!S.playDays.includes(t)) S.playDays.push(t); }
  const persistBonusDue = () => (S.playDays || []).length >= 3 && !(S.persistAt && daysAgo(S.persistAt) < 4) && Math.random() < .35;
  /** מעדכן רצף ימים. מחזיר את הרצף החדש אם השתנה היום, אחרת null */
  function updateStreak() {
    const today = todayStr();
    if (S.streak.last === today) return null;
    const diff = S.streak.last ? Math.round((new Date(today) - new Date(S.streak.last)) / 86400000) : 99;
    const need = diff - 2;   // סלחני: יום אחד שפוספס לא מאפס. על כל יום נוסף – מגן רצף אחד
    if (diff <= 2) S.streak.count++;
    else if (S.streak.count && diff < 99 && (S.shields || 0) >= need) { S.shields -= need; S.streak.count++; S.shieldSaved = need; store.log('shield_used', { days: need }); }
    else S.streak.count = 1;
    S.bestStreak = Math.max(S.bestStreak || 0, S.streak.count);
    S.streak.last = today; save();
    return S.streak.count;
  }

  /* ---------------- שלד ---------------- */
  const TABS = [['home', 'book', 'שׁוֹמְרֵי הַזְּמַן'], ['map', 'map', 'מַפָּה'], ['practice', 'practice', 'אִימּוּן'], ['shop', 'shop', 'חֲנוּת'], ['cards', 'cards', 'אֹסֶף']];
  root.innerHTML = `<div class="kg">
    <div id="topbar">
      <button class="player" id="me" title="הַשּׁוֹמֵר שֶׁלִּי"><span class="pav" id="meAv"></span>
        <span class="pinfo"><b id="meName"></b><span class="prank">${icon('crown')}<span id="rank"></span></span><span class="xp"><i id="xpBar"></i></span></span></button>
      <div id="lvlbar"><button class="iconbtn" id="lvlClose" title="יְצִיאָה">${icon('close')}</button><div class="lprog"><i id="lvlProg"></i><span id="lvlMarks"></span><span id="lvlMe"></span></div><span id="lvlPow"></span></div>
      <button class="iconbtn hubbtn" id="hubBtn" title="הַבַּיִת שֶׁלִּי" aria-label="הַבַּיִת שֶׁלִּי">🏠<span class="hb-l">הַבַּיִת</span></button>
      <div class="spacer"></div>
      <button class="res" id="streakPill" title="יָמִים בָּרֶצֶף">${icon('flame')}<span id="streak">0</span></button>
      <button class="res" id="ticketsBtn" title="כַּרְטִיסִים">${icon('ticket')}<span id="tickets">0</span></button>
      <div class="res" id="coinsPill" title="מַטְבְּעוֹת">${icon('coin')}<span id="coins">0</span></div>
      <button class="iconbtn" id="soundBtn" title="מוּזִיקָה וּצְלִילִים"></button>
      <button class="iconbtn" id="helpBtn" title="אֵיךְ מְשַׂחֲקִים">${icon('help')}</button>
      <button class="iconbtn exitbtn" id="exitBtn" title="תַּפְרִיט: מוּזִיקָה, הַחְלָפַת שַׂחְקָן, אֵזוֹר הוֹרִים" aria-label="יְצִיאָה וְאֵזוֹר הוֹרִים">${icon('gear')}<span class="lbl">תפריט</span></button>
    </div>
    <button class="pdoor" id="pdoor" title="יְצִיאָה וְאֵזוֹר הוֹרִים" aria-label="יְצִיאָה וְאֵזוֹר הוֹרִים">👨‍👩‍👧</button>
    <main id="app"><div class="loading">⏳</div></main>
    <nav id="tabbar"><div class="tabs">${TABS.map(([id, ic, name]) => `<button class="tab" id="tab-${id}" data-tab="${id}">${icon(ic)}<span>${name}</span><i class="badge hidden"></i></button>`).join('')}</div></nav>
    <div id="actionbar"></div>
    <div id="sheet"><div class="sh"></div></div>
    <div class="rotate-hint" aria-hidden="true"><span>📱</span><b>סוֹבֵב אֶת הַטֵּלֵפוֹן</b></div>
    <div id="overlay" class="hidden"><div class="panel" id="overlayBody"></div></div>
    <div id="coach" class="hidden"><div class="coach-hole" id="coachHole"></div><div class="coach-card" id="coachCard"></div></div>
  </div>`;
  const app = $('#app'), kgEl = $('.kg');

  /* ---------------- תיבת דואר: אישורים ומכתבים מאבא ---------------- */
  let inboxBusy = false;
  async function checkInbox() {
    if (inboxBusy || overlayOpen() || tour) return;
    inboxBusy = true;
    try {
      const decisions = await store.unseenDecisions();
      for (const d of decisions) {
        await store.markDecisionSeen(d.id);
        T.balance = await store.ticketBalance(); T.pending = await store.pendingRedemption(); refreshBar();
        if (d.status === 'approved') {
          sound('win'); confetti();
          await popup(`${icon('ticket', 'bigico')}<h2 class="display" style="font-size:32px">${helper()} ${hv('אִשֵּׁר!', 'אִשְּׁרָה!')}</h2>
            <p class="story" style="font-size:28px">${minutesText(d.minutes)} ${tx('שֶׁל מָסָךְ – מַגִּיעַ לְךָ!')}</p>`, tx('יֵשׁ!'));
        } else {
          await popup(`${icon('ticket', 'bigico')}<p class="story" style="font-size:26px">${helper()} ${hv('אָמַר: לֹא עַכְשָׁו.', 'אָמְרָה: לֹא עַכְשָׁו.')}<br>${tx('הַכַּרְטִיסִים שֶׁלְּךָ נִשְׁמָרִים בְּצַד.')}</p>`, tx('בְּסֵדֶר'));
        }
      }
      const replies = await store.unreadReplies();
      for (const r of replies) {
        sound('ok');
        await popup(`<div class="letter">
            <div class="letter-head">${icon('letter')} ${tx('מִכְתָּב מֵ')}${helper()}!</div>
            <div class="small" style="text-align:right">${tx('כָּתַבְתָּ:')} "${esc(r.text).slice(0, 120)}${r.text.length > 120 ? '…' : ''}"</div>
            <div class="story letter-body">${esc(SET.nikud ? (r.reply_nikud || r.reply) : maleHe(r.reply_nikud || r.reply))}</div>
          </div>`, tx('תּוֹדָה!') + ' ❤️');
        await store.markReplySeen(r.id);
      }
    } catch (e) { console.warn('inbox', e); }
    inboxBusy = false;
  }
  function popup(html, okText, after) {
    return new Promise(res => {
      overlay(html + `<div class="row" style="justify-content:center"><button class="btn go" id="ppOk">${okText}</button></div>`);
      if (after) after();
      $('#ppOk').onclick = () => { closeOverlay(); res(); };
    });
  }

  /* ---------------- 🌱 משחק שגדל: לא מציגים הכול בהתחלה. כל יום-יומיים מתגלה הפתעה אחת חדשה ----------------
     ההפתעות ותנאי הפתיחה – lib/game/progress.js (FEATURES). כל הפתעה מוצגת פעם אחת, בחלון קצר עם משפט הסבר אחד,
     ברגע רגוע (אחרי ניצחון או בכניסה לבית). ההורה יכול לבטל את ההדרגה ולפתוח הכול (SET.gradual = false). */
  const gradual = () => SET.gradual !== false;
  const has = id => id === 'practice' || !gradual() || !!(S.feat || {})[id];   // 🏋️ חדר האימונים פתוח תמיד – מהיום הראשון
  const isFree = id => !!(LEVELS.history.find(l => l.id === id) || {}).free;
  const epsDone = () => S.done.filter(id => !isFree(id)).length;
  const heroesDoneN = () => heroesOf('history').filter(chDone).length;
  const stats = () => ({ eps: epsDone(), days: (S.days || {}).n || 1, streak: S.streak.count, arena: (S.arena || {}).played || 0, heroes: heroesDoneN() });
  const owlName = () => (S.owl && S.owl.name) ? esc(S.owl.name) : tx('יַנְשׁוּפִי');
  function refreshTabs() {
    const pt = $('#tab-practice'); if (pt) pt.classList.toggle('hidden', !has('practice'));
    root.querySelectorAll('.tab').forEach(t => t.classList.toggle('isnew', !!(S.newTab || {})[t.dataset.tab]));
  }
  const markNew = tab => { S.newTab = { ...(S.newTab || {}), [tab]: true }; save(); refreshTabs(); };
  /** חלון "חדש!" אחיד: ציור, כותרת, משפט אחד. go = כפתור "להציץ" שלוקח לשם. מחזיר true אם הילד הלך לשם */
  function revealPopup(art, title, text, o = {}) {
    return new Promise(res => {
      overlay(`<div class="modal reveal"><div class="rv-new">${tx(o.kicker || 'חָדָשׁ!')}</div><div class="rv-art">${art}</div>
        <h2 class="display">${tx(title)}</h2><p class="story">${tx(text)}</p>${o.extra || ''}
        <div class="row" style="justify-content:center">${o.go ? `<button class="btn go" id="rvGo">${tx(o.goText)} ${icon('next')}</button><button class="btn ghost" id="rvLater">${tx('אַחַר כָּךְ')}</button>`
          : `<button class="btn go" id="rvLater">${tx(o.okText || 'יֵשׁ!')}</button>`}</div></div>`);
      sound('magic'); confetti(35);
      if (o.go) $('#rvGo').onclick = () => { closeOverlay(); res(true); o.go(); };
      $('#rvLater').onclick = () => { closeOverlay(); res(false); };
    });
  }
  const bigE = e => `<span class="rv-emoji">${e}</span>`;
  const REVEAL = {
    owl: () => new Promise(res => {
      S.owl = { words: 0, name: '', ...(S.owl || {}) };
      const st = owlStage(S.owl.words);
      overlay(`<div class="modal reveal"><div class="rv-new">${tx('הַפְתָּעָה!')}</div>
        <button class="rv-art egg" id="egg">${owlSVG(-1, { crack: true })}</button>
        <h2 class="display" id="owlH">${tx('בֵּיצַת קֶסֶם!')}</h2><p class="story" id="owlP">${tx('מַשֶּׁהוּ זָז בִּפְנִים... גַּע בַּבֵּיצָה!')}</p>
        <div id="owlName"></div></div>`);
      sound('magic'); kNarrate('מַשֶּׁהוּ זָז בִּפְנִים... גַּע בַּבֵּיצָה!');
      $('#egg').onclick = () => {
        $('#egg').onclick = null; $('#egg').classList.add('hatch'); sound('pop');
        setTimeout(() => {
          $('#egg').innerHTML = owlSVG(st); $('#egg').classList.add('born'); sound('levelup'); confetti(50);
          $('#owlH').textContent = tx('זֶה הַיַּנְשׁוּף שֶׁלְּךָ!');
          $('#owlP').innerHTML = tx(KIDS() ? 'כָּל מִשְׂחָק שֶׁאַתָּה מְשַׂחֵק – מַאֲכִיל אוֹתוֹ, וְהוּא גָּדֵל.' : 'כָּל מִלָּה שֶׁאַתָּה קוֹרֵא אוֹ כּוֹתֵב – מַאֲכִילָה אוֹתוֹ, וְהוּא גָּדֵל.') + (S.owl.words ? `<br><small>${tx('כְּבָר קָרָאתָ')} ${S.owl.words} ${tx('מִלִּים!')}</small>` : '');
          // שמות מוכנים לבחירה בנגיעה (ילד בגן לא צריך להקליד); הגדול יכול גם לכתוב שם משלו
          const NAMES = ['הוּפִּי', 'נוֹצָה', 'יַנְשׁוּפִי', 'שׁוֹקוֹ', 'כּוֹכָבִי', 'פִּיפּוֹ'];
          const done = nm => { S.owl.name = String(nm || '').trim().slice(0, 14) || plain(NAMES[0]); S.owl.stage = st; save(); store.log('owl_hatch', { name: S.owl.name }); closeOverlay(); res(false); };
          $('#owlName').innerHTML = `<div class="chips" style="justify-content:center;min-height:0;margin:6px 0 10px">${NAMES.map(n => `<button class="chip" data-n="${esc(tx(n))}">${tx(n)}</button>`).join('')}</div>`
            + (KIDS() ? '' : `<input type="text" id="owlIn" maxlength="14" autocomplete="off" placeholder="${tx('אוֹ כְּתֹב שֵׁם מִשֶּׁלְּךָ...')}">
            <div class="row" style="justify-content:center"><button class="btn go" id="owlOk">${tx('זֶה הַשֵּׁם שֶׁלּוֹ!')}</button></div>`);
          $('#owlName').querySelectorAll('.chip').forEach(c => c.onclick = () => { sound('tap'); if (KIDS()) { if (c.classList.contains('on')) { done(c.dataset.n); return; } $('#owlName').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); kNarrate(`${c.dataset.n}? גַּע שׁוּב כְּדֵי לִבְחֹר!`); } else { $('#owlIn').value = c.dataset.n; $('#owlName').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); } });
          if (KIDS()) kNarrate(`${K_SCREEN.owl} הַשֵּׁמוֹת: ${NAMES.join(', ')}.`);
          else {
            $('#owlIn').onkeydown = e => { if (e.key === 'Enter') $('#owlOk').click(); };
            $('#owlOk').onclick = () => done($('#owlIn').value);
          }
        }, 700);
      };
    }),
    practice: () => { markNew('practice'); return revealPopup(`<span class="rv-ico">${icon('practice')}</span>`, 'נִפְתַּח חֲדַר הָאִימּוּנִים!',
      KIDS() ? 'מְלֵא מִשְׂחָקִים שֶׁל אוֹתִיּוֹת וּמִסְפָּרִים. מְשַׂחֲקִים – וּמְקַבְּלִים מַטְבְּעוֹת!' : 'חֶשְׁבּוֹן, כְּתִיבָה וְחִידָה. עוֹשִׂים אֶת שְׁלָשְׁתָּם בְּיוֹם אֶחָד – וּמְקַבְּלִים עוֹד כַּרְטִיס!', { go: showPractice, goText: 'לְהָצִיץ' }); },
    gift: () => openGift(true).then(() => false),
    arena: () => SET.endGame === 'arena' ? revealPopup(`<span class="rv-ico">${icon('trophy')}</span>`, 'זִירַת הַחִידוֹן נִפְתְּחָה!',
      'מֵעַכְשָׁו כָּל פֶּרֶק נִגְמָר בְּחִידוֹן מוּל שׁוֹמְרֵי זְמַן אֲחֵרִים. מִי זוֹכֵר הֲכִי טוֹב אֶת הַסִּפּוּר – וְעוֹנֶה הֲכִי מַהֵר?')
      : revealPopup(bigE('🏃'), 'מֵרוֹץ הַסִּפּוּר נִפְתַּח!',
      KIDS() ? 'מֵעַכְשָׁו כָּל פֶּרֶק נִגְמָר בְּמֵרוֹץ: רָצִים, קוֹפְצִים, וְאוֹסְפִים כּוֹכָבִים עִם הָאוֹת הַנְּכוֹנָה!' : 'מֵעַכְשָׁו כָּל פֶּרֶק נִגְמָר בְּמֵרוֹץ: רָצִים בָּעוֹלָם שֶׁל הַסִּפּוּר, קוֹפְצִים מֵעַל מִכְשׁוֹלִים וְאוֹסְפִים מַטְבְּעוֹת. וּבְכָל שַׁעַר – שְׁאֵלָה עַל הַסִּפּוּר. מִי שֶׁזּוֹכֵר – מְנַצֵּחַ!'),
    badges: () => {
      checkBadges(true); markNew('cards');
      const mine = badgeList().filter(b => (S.badges || {})[b.id]);
      return revealPopup(bigE('🏅'), 'תָּגִים!', mine.length ? `עַל כָּל הֶשֵּׂג מְקַבְּלִים תָּג. כְּבָר יֵשׁ לְךָ ${mine.length === 1 ? 'תָּג אֶחָד' : mine.length + ' תָּגִים'}${KIDS() ? ': ' + mine.slice(0, 6).map(b => bName(b)).join(', ') + '.' : ':'}` : 'עַל כָּל הֶשֵּׂג מְקַבְּלִים תָּג.',
        { extra: `<div class="rv-badges">${mine.slice(0, 6).map(b => `<span class="bdg mini"><span class="be">${b.e}</span><b>${tx(bName(b))}</b></span>`).join('')}</div>`, go: showCards, goText: 'לְכָל הַתָּגִים' });
    },
    shield: () => {
      S.shields = Math.max(1, S.shields || 0); save();
      return revealPopup(bigE('🛡️'), 'מָגֵן רֶצֶף!', '3 יָמִים בָּרֶצֶף – וָאוּ! אִם תְּפַסְפֵס יוֹם, הַמָּגֵן שׁוֹמֵר לְךָ עַל הָרֶצֶף. הִנֵּה מָגֵן רִאשׁוֹן בְּמַתָּנָה!',
        { extra: `<p class="small">${tx('רוֹצֶה עוֹד מָגֵן? לוֹחֲצִים עַל הָאֵשׁ')} ${icon('flame')} ${tx('לְמַעְלָה.')}</p>` });
    },
    wheel: () => {
      S.spins = Math.max(1, S.spins || 0); save();
      return revealPopup(bigE('🎡'), 'גַּלְגַּל הַמַּזָּל!', 'מֵעַכְשָׁו, כְּשֶׁמַּשְׁלִימִים אֶת מְשִׂימַת הַיּוֹם אוֹ אֶת הָאִימּוּן הַיּוֹמִי – מְקַבְּלִים סִבּוּב בַּגַּלְגַּל. וְהִנֵּה סִבּוּב רִאשׁוֹן בְּמַתָּנָה!',
        { go: () => showWheel(() => { if (screen === 'level') afterLevelNav(); else if (screen === 'worlds') showWorlds(true); }), goText: 'לְסוֹבֵב!' });
    },
    joint: () => {
      const h = SET.helperName || 'אַבָּא';
      if (!ensureJoint()) return Promise.resolve(false);
      return revealPopup(bigE('🤝'), `מְשִׂימוֹת עִם ${h}!`, `מִדֵּי כַּמָּה יָמִים תְּקַבֵּל מְשִׂימָה מְיֻחֶדֶת שֶׁעוֹשִׂים יַחַד עִם ${h} – בְּלִי מָסָךְ: קוֹרְאִים, כּוֹתְבִים, מְצַיְּרִים וּבוֹנִים. סִיַּמְתֶּם וְקִבַּלְתֶּם אִשּׁוּר? יֵשׁ פְּרָס!`,
        { go: () => { if (screen === 'level') afterLevelNav(); showJoint(); }, goText: 'לַמְּשִׂימָה הָרִאשׁוֹנָה' });
    },
    golden: () => { S.goldenNext = true; save(); },      // שקט: דף הזהב הראשון מגיע בפרק הבא, והוא עצמו ההסבר
    league: () => {
      S.league = { tier: 0, ...(S.league || {}) }; save();
      const lg = LEAGUES[S.league.tier], nx = LEAGUES[S.league.tier + 1];
      return revealPopup(bigE(lg.e), 'לִיגוֹת!', `אַתָּה בְּלִיגַת ${lg.name}. מְסַיְּמִים אֶת הַשָּׁבוּעַ בְּ־3 הַמְּקוֹמוֹת הָרִאשׁוֹנִים בַּטַּבְלָה – וְעוֹלִים לְלִיגַת ${nx ? nx.name : ''}!`);
    },
    bonus: () => { markNew('shop'); return revealPopup(bigE('⭐'), 'בּוֹנוּסִים בַּחֲנוּת!',
      'הִצַּלְתָּ גִּבּוֹר שָׁלֵם! בַּחֲנוּת נִפְתְּחוּ סִפּוּרֵי בּוֹנוּס אֲמִתִּיִּים וַחֲבִילוֹת שֶׁל עֻבְדּוֹת מַדְהִימוֹת עַל הַגִּבּוֹרִים שֶׁפָּגַשְׁתָּ.',
      { go: () => { shopTab = 'bonus'; showShop(); }, goText: 'לַחֲנוּת' }); },
  };
  /** 🎨 ההפתעות נפתחות לפי מה שהילד בחר באונבורדינג (מוקדם יותר למה שהוא אוהב) */
  const pfFeat = f => { const P = pfOf(S); return P ? { ...f, need: featNeed(f, P) } : f; };
  /** פותח את ההפתעה הבאה שהגיע זמנה (אחת בכל פעם). מחזיר true אם הילד הלך למסך אחר */
  async function revealNext() {
    if (!gradual() || tour || !S.tutorialDone) return false;
    S.feat = S.feat || {};
    let f;
    while ((f = FEATURES.find(x => !S.feat[x.id] && featureReady(pfFeat(x), stats())))) {
      S.feat[f.id] = todayStr(); save(); store.log('feature_unlock', { feature: f.id });
      if (f.silent) { REVEAL[f.id](); continue; }
      const went = await REVEAL[f.id]();
      refreshTabs(); refreshBar();
      return !!went;
    }
    return false;
  }
  /** "הַפְתָּעָה בְּעוֹד N פְּרָקִים" – מה מחכה, בלי לגלות מה */
  function teaserHTML(bar) {
    if (!gradual()) return '';
    const x = stats(); if (!x.eps) return '';   // לפני הפרק הראשון – לא מבטיחים הפתעה (עוד לא ברור מה זה פרק)
    const f = FEATURES.map(pfFeat).find(q => !(S.feat || {})[q.id] && q.need.eps != null && !featureReady(q, x));
    if (!f) return '';
    const left = Math.max(1, f.need.eps - x.eps), prev = Math.max(0, ...FEATURES.map(pfFeat).filter(q => q.need.eps != null && q.need.eps < f.need.eps).map(q => q.need.eps));
    return `<button class="quest surprise" id="qSurprise"><span class="qi"><span class="qe">🎁</span></span>
      <span class="qb"><b>${left === 1 ? tx('עוֹד פֶּרֶק אֶחָד – וְנִפְתַּחַת הַפְתָּעָה!') : `${tx('עוֹד')} ${left} ${tx('פְּרָקִים – וְנִפְתַּחַת הַפְתָּעָה!')}`}</b>${bar(Math.max(0, Math.min(x.eps - prev, f.need.eps - prev)), Math.max(1, f.need.eps - prev))}</span><span class="qr"><span class="qe">❓</span></span></button>`;
  }

  /* ---- 🏁 מסלול הפרסים: תמיד רואים כמה נשאר לפרס הבא ("עוֹד 7 מְשִׂימוֹת – וְהַכּוֹבַע שֶׁלְּךָ!") ---- */
  function roadState() {
    if (!S.road) { S.road = { base: S.tasks || 0, k: 0 }; save(); }
    const R = S.road, need = roadGap(R.k), done = Math.max(0, Math.min(need, (S.tasks || 0) - R.base));
    let kind = roadKind(R.k);
    if (kind === 'item' && !roadItem(R)) kind = 'chest';
    return { R, need, done, left: need - done, kind };
  }
  /** הפריט שמחכה בתחנת "פריט מהחנות" – נבחר מראש ונשמר, כדי שהילד יראה בדיוק מה הוא מקבל */
  function roadItem(R = S.road) {
    let it = R.item && ITEMS.find(x => x.id === R.item && !S.owned.includes(x.id));
    if (!it) {
      const pool = ITEMS.filter(x => !S.owned.includes(x.id) && !x.lock);
      const nice = pool.filter(x => x.price >= 150); it = (nice.length ? nice : pool).sort((a, b) => a.price - b.price)[0] || null;
      R.item = it ? it.id : null;
    }
    return it;
  }
  const leftTasks = n => n === 1 ? tx('עוֹד מְשִׂימָה אַחַת') : `${tx('עוֹד')} ${n} ${tx('מְשִׂימוֹת')}`;
  function roadPrize(kind) {
    const wheel = has('wheel'), it = kind === 'item' ? roadItem() : null;
    if (kind === 'item' && it) return { e: '🎁', art: `<span class="road-thumb">${itemThumb(it, S.look)}</span>`, short: tx(it.name), text: `${tx(it.name)} ${tx('מֵהַחֲנוּת – בְּמַתָּנָה!')}` };
    if (kind === 'ticket') return { e: '🎟️', short: tx('כַּרְטִיס בּוֹנוּס'), text: `${tx('כַּרְטִיס בּוֹנוּס')} ${tx('+ מַטְבְּעוֹת')}` };
    if (kind === 'spins' && wheel) return { e: '🎡', short: tx('2 סִבּוּבִים בַּגַּלְגַּל'), text: tx('2 סִבּוּבִים בְּגַלְגַּל הַמַּזָּל + מַטְבְּעוֹת') };
    return { e: '💰', short: tx('תֵּבַת אוֹצָר'), text: tx(wheel ? 'תֵּבַת אוֹצָר גְּדוֹלָה + סִבּוּב בַּגַּלְגַּל' : 'תֵּבַת אוֹצָר גְּדוֹלָה') };
  }
  /** שורה קצרה: "🏁 עוד 4 משימות → 🎁 כובע פיראטים" */
  function roadLine() {
    const r = roadState(), p = roadPrize(r.kind);
    return r.left ? `🏁 ${leftTasks(r.left)} ← ${p.e} ${p.short}` : `🏁 ${tx('הִגַּעְתָּ לַפְּרָס!')} ${p.e}`;
  }
  function roadRowHTML(bar) {
    const r = roadState(), p = roadPrize(r.kind);
    return `<button class="quest road ${r.left ? '' : 'hot'}" id="qRoad"><span class="qi"><span class="qe">🏁</span></span>
      <span class="qb"><b>${r.left ? `${leftTasks(r.left)} ← ${p.short}` : tx('הִגַּעְתָּ לַפְּרָס! פְּתַח')}</b>${bar(r.done, r.need)}</span>
      <span class="qr">${p.art || `<span class="qe">${p.e}</span>`}</span></button>`;
  }
  /** המסלול: התחנה הבאה ועוד 3 אחריה */
  function showRoad() {
    const r = roadState(); if (!r.left) { roadMoment().then(() => { if (screen === 'worlds') showWorlds(true); }); return; }
    let at = r.left; const stops = [];
    for (let i = 0; i < 4; i++) {
      const k = r.R.k + i; let kind = roadKind(k); if (kind === 'item' && !roadItem()) kind = 'chest';
      if (i) at += roadGap(k);
      const p = roadPrize(kind);
      stops.push(`<div class="road-stop ${i ? '' : 'next'}"><span class="rs-e">${p.art || p.e}</span><b>${p.short}</b><small>${at === 1 ? tx('עוֹד מְשִׂימָה אַחַת') : `${tx('בְּעוֹד')} ${at} ${tx('מְשִׂימוֹת')}`}</small></div>`);
    }
    sound('pop');
    popup(`<div class="reveal"><div class="rv-new">🏁 ${tx('מַסְלוּל הַפְּרָסִים')}</div>
      <p class="story">${tx('כָּל מְשִׂימָה שֶׁפּוֹתְרִים – עוֹד צַעַד. בְּכָל תַּחֲנָה מְחַכֶּה פְּרָס!')}</p>
      <div class="road-bar"><i style="width:${Math.round(r.done / r.need * 100)}%"></i><span>${r.done}/${r.need}</span></div>
      <div class="road-stops">${stops.join('')}</div></div>`, tx('יוֹפִי!'));
    kNarrate(`${leftTasks(r.left)}, וּמְקַבְּלִים פְּרָס!`);
  }
  let roadBusy = false;
  /** הגעת לתחנה → חגיגה ופרס (אחד אחרי השני, אם עברת כמה) */
  async function roadMoment() {
    if (roadBusy || !S.tutorialDone) return false;
    roadBusy = true; let shown = false;
    try {
      for (let r = roadState(); !r.left && !destroyed; r = roadState()) {
        const p = roadPrize(r.kind), it = r.kind === 'item' ? roadItem() : null;
        r.R.base += r.need; r.R.k++; r.R.item = null;
        let coins = 0;
        if (r.kind === 'item' && it) { S.owned.push(it.id); }
        else if (r.kind === 'ticket') { await awardTickets(1, 'מסלול הפרסים', true); coins = C(40); }
        else if (r.kind === 'spins' && has('wheel')) { grantSpin('road'); grantSpin('road'); coins = C(60); }
        else { coins = C(150); grantSpin('road'); }
        save(); store.log('road', { stop: r.R.k, kind: r.kind, item: it ? it.id : null });
        sound('cheer'); confetti(80); shown = true;
        const after = () => { if (coins) setTimeout(() => addCoins(coins, $('#roadPrize') || $('#coinsPill')), 500); };
        kNarrate(`הִגַּעְתָּ לַתַּחֲנָה! קִבַּלְתָּ פְּרָס: ${it ? it.name : p.short}!`);
        await popup(`<div class="reveal"><div class="rv-new">🏁 ${tx('תַּחֲנָה')} ${r.R.k} ${tx('בַּמַּסְלוּל!')}</div>
          <div class="rv-art" id="roadPrize">${p.art || bigE(p.e)}</div>
          <h2 class="display">${tx('הִגַּעְתָּ לַפְּרָס!')}</h2><p class="story">${p.text}${coins ? ` · ${plus(coins)} ${icon('coin')}` : ''}</p>
          ${it ? `<p class="small">${tx('הוּא כְּבָר מְחַכֶּה לְךָ בַּחֲנוּת – לְהִתְלַבֵּשׁ!')}</p>` : ''}
          <p class="small">${tx('הַתַּחֲנָה הַבָּאָה:')} ${roadLine().replace('🏁 ', '')}</p></div>`, tx('יֵשׁ!'), after);
      }
    } finally { roadBusy = false; }
    if (shown) { refreshBar(); checkBadges(); }
    return shown;
  }

  /* ---- 🦉 ינשוף הזמן: גדל מכל מילה שקוראים וכותבים ---- */
  function feedOwl(n) {
    if (!n) return;
    S.owl = { words: 0, name: '', ...(S.owl || {}) }; S.owl.words += n;
    if (L) L.words = (L.words || 0) + n;
  }
  function owlInfo() {
    const O = S.owl || { words: 0 }, st = owlStage(O.words), cur = OWL_STAGES[st];
    return { O, st, cur, pct: cur.next ? Math.round((O.words - cur.min) / (cur.next - cur.min) * 100) : 100, left: cur.next ? cur.next - O.words : 0 };
  }
  function owlRowHTML(bar) {
    if (!has('owl') || !S.owl) return '';
    const { O, st, cur } = owlInfo();
    return `<button class="quest owlq" id="qOwl"><span class="qi owl-qi">${owlSVG(st)}</span>
      <span class="qb"><b>${owlName()} · ${tx(cur.name)}</b>${cur.next ? bar(O.words - cur.min, cur.next - cur.min) : `<span class="small" style="color:#ffe7a6">${tx('גָּדַל עַד הַסּוֹף!')}</span>`}</span>
      <span class="qr"><span class="qe">📖</span><small>${tx('מִלִּים')}</small></span></button>`;
  }
  function showOwl() {
    const { O, st, cur, left } = owlInfo(), nx = OWL_STAGES[st + 1];
    overlay(`<div class="reveal"><div class="rv-art owl-big">${owlSVG(st)}</div>
      <h2 class="display">${owlName()}</h2><div class="rv-new soft">${tx(cur.name)}</div>
      <p class="story">${O.words} ${tx('מִלִּים שֶׁקָּרָאתָ וְכָתַבְתָּ.')}${nx ? `<br>${tx('עוֹד')} ${left} ${tx('מִלִּים – וְהוּא יִהְיֶה')} ${tx(nx.name)}!` : `<br>${tx('הוּא שׁוֹמֵר זְמַן אֲמִתִּי – בִּזְכוּתְךָ!')}`}</p>
      <div class="owl-steps">${OWL_STAGES.map((s, i) => `<span class="${i <= st ? 'on' : ''}">${i <= st ? owlSVG(i) : '<i>?</i>'}</span>`).join('')}</div>
      <p class="small">${tx('כָּל דַּף שֶׁקּוֹרְאִים, וְכָל מִכְתָּב שֶׁכּוֹתְבִים – מַאֲכִילִים אוֹתוֹ.')}</p>
      <div class="row" style="justify-content:center"><button class="btn go" id="owlClose">${tx('סָגוּר')}</button></div></div>`);
    $('#owlClose').onclick = closeOverlay;
  }
  /** הינשוף גדל? חגיגה – ברגע רגוע, לא באמצע קריאה */
  async function owlMoment() {
    if (!has('owl') || !S.owl) return;
    const st = owlStage(S.owl.words);
    if ((S.owl.stage || 0) >= st) return;
    S.owl.stage = st; save(); store.log('owl_stage', { stage: st, words: S.owl.words });
    sound('levelup'); confetti(60);
    await popup(`<div class="reveal"><div class="rv-new">${tx('הַיַּנְשׁוּף גָּדַל!')}</div><div class="rv-art owl-big evolve">${owlSVG(st)}</div>
      <h2 class="display">${owlName()} ${tx('הוּא עַכְשָׁו')} ${tx(OWL_STAGES[st].name)}!</h2>
      <p class="story">${S.owl.words} ${tx('מִלִּים שֶׁקָּרָאתָ וְכָתַבְתָּ – הֵן מָה שֶׁגִּדֵּל אוֹתוֹ.')}</p></div>`, tx('וָאוּ!'));
    checkBadges();
  }

  /* ---- 🎡 גלגל המזל: מקבלים סיבוב על משימת היום, על האימון היומי ועל עלייה בליגה (עד 3 שמורים).
     על הגלגל מופיעים רק פרסים שאפשר באמת לקבל עכשיו, וגודל כל פלח = הסיכוי שלו ---- */
  const grantSpin = why => { if (!has('wheel')) return false; S.spins = Math.min(SPIN_MAX, (S.spins || 0) + 1); save(); store.log('wheel_earn', { why }); return true; };
  const freeItems = () => ITEMS.filter(it => !S.owned.includes(it.id) && !it.lock && it.price <= 150);
  const factPool = () => BONUS ? BONUS.BONUS_FACTS.filter(f => heroMet(f.hero) && !bonusState().facts.includes(f.id)) : [];
  const anyPagesLeft = () => openWorlds().some(w => chaptersOf(w).some(c => chAvail(w, c) && !chDone(c)));
  function wheelPrizes() {
    const all = [
      { id: 'c20', e: '🪙', label: String(C(20)), w: 22, col: '#ffc928' },
      { id: 'page', e: '📖', label: 'דַּף נוֹסָף', w: 12, col: '#4a9bff', ok: anyPagesLeft },
      { id: 'c50', e: '🪙', label: String(C(50)), w: 16, col: '#ff9a2e' },
      { id: 'item', e: '🎁', label: 'בֶּגֶד', w: 10, col: '#a06bff', ok: () => freeItems().length > 0 },
      { id: 'golden', e: '✨', label: 'דַּף זָהָב', w: 9, col: '#ffe36e', ok: () => has('golden') && !S.goldenNext },
      { id: 'fact', e: '🃏', label: 'עֻבְדָּה', w: 12, col: '#2fcf6f', ok: () => has('bonus') && factPool().length > 0 },
      { id: 'shield', e: '🛡️', label: 'מָגֵן', w: 8, col: '#9fb4c8', ok: () => has('shield') && (S.shields || 0) < SHIELD_MAX },
      { id: 'c100', e: '💰', label: String(C(100)), w: 5, col: '#ffd24a' },
    ];
    const Pf = pfOf(S);   // 🎨 מה שהילד אוהב לזכות בו – יוצא יותר
    return all.filter(p => !p.ok || p.ok()).map(p => ({ ...p, w: wheelWeight(Pf, p.id, p.w) }));
  }
  let wheelRot = 0, wheelBusy = false;
  function wheelSVG(P) {
    const tot = P.reduce((a, p) => a + p.w, 0), R = 140, C = 150; let a0 = 0, h = '';
    const pt = (deg, r) => { const t = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(t), C + r * Math.sin(t)]; };
    P.forEach(p => {
      const a1 = a0 + p.w / tot * 360, [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), m = (a0 + a1) / 2, [ex, ey] = pt(m, 104), [lx, ly] = pt(m, 70);
      const mid = m > 90 && m < 270 ? m + 180 : m;   // כתוב תמיד בכיוון קריא (לא הפוך)
      p.a0 = a0; p.a1 = a1;
      h += `<path d="M${C} ${C}L${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${p.col}" stroke="#2b1838" stroke-width="3"/>`;
      h += `<text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" font-size="${a1 - a0 < 22 ? 20 : 26}" text-anchor="middle" dominant-baseline="central" transform="rotate(${mid.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)})">${p.e}</text>`;
      if (a1 - a0 >= 30) h += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="14" font-weight="700" fill="#2b1838" text-anchor="middle" dominant-baseline="central" transform="rotate(${mid.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})">${tx(p.label)}</text>`;
      a0 = a1;
    });
    for (let i = 0; i < 16; i++) { const [x, y] = pt(i * 22.5, R + 1); h += `<circle class="bulb ${i % 2 ? 'b2' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#fff6c8" stroke="#2b1838" stroke-width="1.5"/>`; }
    return `<svg viewBox="0 0 300 300" aria-hidden="true"><g id="whRot" style="transform-origin:150px 150px;transform:rotate(${wheelRot}deg)">${h}</g>
      <circle cx="${C}" cy="${C}" r="26" fill="#ffe36e" stroke="#2b1838" stroke-width="4"/><text x="${C}" y="${C + 1}" font-size="22" text-anchor="middle" dominant-baseline="central">⭐</text></svg>`;
  }
  async function showWheel(onClose) {
    if (has('bonus')) await loadBonus().catch(() => {});
    const P = wheelPrizes(), n = S.spins || 0;
    const close = () => { closeOverlay(); if (onClose) onClose(); else if (screen === 'worlds') showWorlds(true); };
    overlay(`<div class="modal wheel-pop"><div class="ar-banner small">🎡<span>${tx('גַּלְגַּל הַמַּזָּל')}</span></div>
      <div class="wh-wrap"><div class="wh-pointer"></div><div class="wh" id="wh">${wheelSVG(P)}</div></div>
      <div id="whOut"><p class="small wh-n">${n ? `${tx('יֵשׁ לְךָ')} <b>${n}</b> ${tx(n === 1 ? 'סִבּוּב' : 'סִבּוּבִים')}` : tx('אֵין סִבּוּבִים כָּרֶגַע. מַשְׁלִימִים אֶת מְשִׂימַת הַיּוֹם אוֹ אֶת הָאִימּוּן – וּמְקַבְּלִים סִבּוּב!')}</p>
        <div class="row" style="justify-content:center">${n ? `<button class="btn gold big" id="whSpin">${tx('סוֹבֵב!')}</button>` : ''}<button class="btn ghost" id="whClose">${tx(n ? 'אַחַר כָּךְ' : 'סָגוּר')}</button></div></div></div>`);
    $('#whClose').onclick = close;
    if ($('#whSpin')) $('#whSpin').onclick = () => spinWheel(P, close);
  }
  function spinWheel(P, close) {
    if (wheelBusy || !(S.spins > 0)) return;
    wheelBusy = true; S.spins--; save();
    const tot = P.reduce((a, p) => a + p.w, 0); let r = Math.random() * tot, prize = P[P.length - 1];
    for (const p of P) { if ((r -= p.w) < 0) { prize = p; break; } }
    const span = prize.a1 - prize.a0, land = prize.a0 + span / 2 + (Math.random() - .5) * span * .6;
    const base = wheelRot - (wheelRot % 360);
    wheelRot = base + 360 * 6 + (360 - land);
    const g = $('#whRot'); $('#whSpin').disabled = true; $('#whClose').disabled = true; sound('whoosh'); $('.wheel-pop')?.classList.add('spinning');
    g.style.transition = 'transform 4.4s cubic-bezier(.12,.62,.08,1)'; g.style.transform = `rotate(${wheelRot}deg)`;
    // טיק־טיק בכל פעם שעובר פלח
    let last = -1; const t0 = performance.now();
    const tick = () => {
      if (!g.isConnected || performance.now() - t0 > 4500) return;
      const m = getComputedStyle(g).transform; let deg = 0;
      if (m && m !== 'none') { const v = m.match(/matrix\(([^)]+)\)/)[1].split(',').map(Number); deg = (Math.atan2(v[1], v[0]) * 180 / Math.PI + 360) % 360; }
      const at = (360 - deg) % 360, k = P.findIndex(p => at >= p.a0 && at < p.a1);
      if (k !== last) { if (last !== -1) sound('tick'); last = k; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { wheelBusy = false; if (!destroyed && g.isConnected) givePrize(prize, close); }, 4600);
  }
  async function givePrize(p, close) {
    let art = `<span class="rv-emoji">${p.e}</span>`, title = '', text = '', extra = '';
    store.log('wheel_spin', { prize: p.id });
    if (p.id === 'c20' || p.id === 'c50' || p.id === 'c100') {
      const raw = +p.id.slice(1), n = C(raw); addCoins(n, $('#wh')); title = `${n} ${tx('מַטְבְּעוֹת!')}`; if (raw === 100) { title = tx('הַקֻּפָּה הַגְּדוֹלָה!') + ` ${n} 🪙`; }
    } else if (p.id === 'page') {
      ensureToday(); S.today.extra = (S.today.extra || 0) + 1; save();
      title = tx('דַּף נוֹסָף לְהַיּוֹם!'); text = tx('הַיּוֹם אֶפְשָׁר לְהַצִּיל עוֹד פֶּרֶק אֶחָד – מֵעֵבֶר לָרָגִיל.');
    } else if (p.id === 'item') {
      const it = pick(freeItems()); S.owned.push(it.id); save();
      art = `<span class="wh-item">${itemThumb(it, S.look)}</span>`; title = `${tx('קִבַּלְתָּ:')} ${tx(it.name)}!`; text = tx('זֶה מְחַכֶּה לְךָ בַּחֲנוּת – בְּחִנָּם.');
      extra = `<button class="btn go" id="whWear">${tx('לִלְבֹּשׁ עַכְשָׁו')}</button>`;
      p.item = it;
    } else if (p.id === 'golden') {
      S.goldenNext = true; save(); title = tx('דַּף זָהָב!'); text = tx('הַפֶּרֶק הֶחָדָשׁ הַבָּא שֶׁלְּךָ יִהְיֶה דַּף זָהָב – כָּל מַטְבֵּעַ כָּפוּל!');
    } else if (p.id === 'fact') {
      const f = pick(factPool()); bonusState().facts.push(f.id); save();
      art = `<div class="fcard flat wh-fact"><span class="fe">${f.e}</span><small>${heroName(f.hero)}</small><p>${tx(f.text)}</p></div>`; title = tx('עֻבְדָּה מַדְהִימָה לָאֹסֶף!');
    } else if (p.id === 'shield') {
      S.shields = Math.min(SHIELD_MAX, (S.shields || 0) + 1); save(); title = tx('מָגֵן רֶצֶף!'); text = tx('אִם תְּפַסְפֵס יוֹם – הָרֶצֶף שֶׁלְּךָ שָׁמוּר.');
    } else if (p.id === 'ticket') {
      const g = await awardTickets(1, 'גלגל המזל');
      if (g) { title = tx('כַּרְטִיס!'); text = tx('כַּרְטִיס בּוֹנוּס – בִּזְכוּת הַמַּזָּל! בּוֹחֲרִים עָלָיו פְּרָס.'); }
      else { addCoins(C(40), $('#wh')); title = C(40) + ' ' + tx('מַטְבְּעוֹת!'); }
    }
    sound(p.id === 'c100' || p.id === 'ticket' ? 'cheer' : 'win'); confetti(p.id === 'c100' ? 90 : 45);
    $('.wheel-pop')?.classList.add('won');
    const left = S.spins || 0;
    $('#whOut').innerHTML = `<div class="wh-prize"><div class="wh-art"><span class="rays" aria-hidden="true"></span>${art}</div><h2 class="display">${title}</h2>${text ? `<p class="story">${text}</p>` : ''}</div>
      <div class="row" style="justify-content:center">${extra}${left ? `<button class="btn gold" id="whAgain">${tx('עוֹד סִבּוּב')} (${left})</button>` : ''}<button class="btn ${extra || left ? 'ghost' : 'go'}" id="whClose">${tx('יֵשׁ!')}</button></div>`;
    $('#whClose').onclick = close;
    if ($('#whAgain')) $('#whAgain').onclick = () => showWheel(close === undefined ? undefined : close);
    if ($('#whWear')) $('#whWear').onclick = () => { S.equipped[p.item.slot] = p.item.id; save(); refreshBar(); closeOverlay(); showShop(); };
    if (KIDS()) kNarrate(`${plainTxt(title)}${text ? ' ' + plainTxt(text) : ''}${left ? ' רוֹצֶה עוֹד סִבּוּב?' : ''}`);
    checkBadges(); refreshBar();
  }

  /* ---- 🤝 משימה משותפת עם ההורה: משימה בלי מסך מדי כמה ימים. הילד לוחץ "סִיַּמְנוּ!", ההורה מאשר באזור ההורים (SET.jointOk) ---- */
  const jointOn = () => has('joint') && SET.jointTasks !== false;
  const jointText = t => t.replace(/\{helper\}/g, SET.helperName || 'אַבָּא');
  const jointTask = () => S.joint && JOINT.find(j => j.id === S.joint.id);
  const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  function ensureJoint(exclude) {
    if (!jointOn()) return null;
    const cur = jointTask(), today = todayStr();
    if (cur && S.joint.status !== 'done') return cur;
    const forced = SET.jointNow === today && !(S.joint && S.joint.at === today);   // ההורה ביקש משימה עכשיו
    if (S.joint && !forced && daysBetween(S.joint.doneAt || S.joint.at, today) < JOINT_EVERY) return null;
    let pool = JOINT.filter(j => !(S.jointDone || []).includes(j.id) && j.id !== exclude);
    if (!pool.length) { S.jointDone = []; pool = JOINT.filter(j => j.id !== exclude); }
    const ok = pool.filter(j => !j.hero || heroMet(j.hero)), mine = ok.filter(j => j.hero);
    const t = pick(mine.length && Math.random() < .5 ? mine : ok.length ? ok : pool);   // לפעמים – משימה על גיבור שהוא פגש
    S.joint = { id: t.id, at: today, status: 'active' }; save(); store.log('joint_new', { id: t.id });
    return t;
  }
  function jointRowHTML() {
    const t = ensureJoint(); if (!t) return '';
    const asked = S.joint.status === 'asked';
    return `<button class="quest joint ${asked ? '' : 'hot'}" id="qJoint"><span class="qi"><span class="qe">🤝</span></span>
      <span class="qb"><b>${tx('מְשִׂימָה עִם')} ${helper()}: ${tx(t.title)}</b><span class="small" style="color:#ffe7a6">${tx(asked ? 'מְחַכִּים לְאִשּׁוּר...' : 'בְּלִי מָסָךְ – יַחַד!')}</span></span>
      <span class="qr">${icon('ticket')}${plus(JOINT_REWARD.tickets)}</span></button>`;
  }
  function showJoint() {
    const t = ensureJoint(); if (!t) return;
    const c = JOINT_CATS[t.cat], asked = S.joint.status === 'asked', canSwap = !asked && S.joint.swap !== todayStr();
    overlay(`<div class="modal joint-pop"><div class="ar-banner small">🤝<span>${tx('מְשִׂימָה עִם')} ${helper()}</span></div>
      <div class="jt-art">${t.e}</div><span class="jt-cat">${c.e} ${tx(c.name)}</span>
      <h2 class="display">${tx(t.title)}</h2><p class="story">${tx(jointText(t.text))}</p>
      <div class="jt-reward">${tx('הַפְּרָס:')} ${icon('ticket')} ${plus(JOINT_REWARD.tickets)} <span>·</span> ${icon('coin')} ${plus(JOINT_REWARD.coins)}</div>
      ${asked ? `<div class="hint">⏳<span>${tx('נִשְׁלְחָה הוֹדָעָה. מְחַכִּים לָאִשּׁוּר שֶׁל')} ${helper()}...</span></div>`
        : `<p class="small">${tx('בְּלִי מָסָךְ! כְּשֶׁתְּסַיְּמוּ – לְחַץ "סִיַּמְנוּ!", וְתִשָּׁלַח הוֹדָעָה לְ')}${helper()}.</p>`}
      <div class="row" style="justify-content:center">${asked ? `<button class="btn go" id="jtClose">${tx('סָגוּר')}</button>`
        : `<button class="btn go big" id="jtDone">${tx('סִיַּמְנוּ!')} 🙌</button><button class="btn ghost" id="jtClose">${tx('אַחַר כָּךְ')}</button>`}</div>
      ${canSwap ? `<button class="jt-swap" id="jtSwap">🔄 ${tx('מְשִׂימָה אַחֶרֶת')}</button>` : ''}</div>`);
    $('#jtClose').onclick = () => { closeOverlay(); if (screen === 'worlds') showWorlds(true); };
    if ($('#jtSwap')) $('#jtSwap').onclick = () => { const old = S.joint.id; S.joint = null; ensureJoint(old); S.joint.swap = todayStr(); save(); sound('page'); showJoint(); };
    if ($('#jtDone')) $('#jtDone').onclick = () => {
      S.joint.status = 'asked'; S.joint.askedAt = todayStr(); save();
      store.notify('joint', { title: plain(tx(t.title)) }); store.log('joint_ask', { id: t.id });
      sound('ok'); confetti(25); showJoint();
    };
  }
  /** ההורה אישר? פרס + חגיגה. נקרא בכניסה לבית ובבדיקה התקופתית */
  async function jointCheck() {
    const ok = SET.jointOk, t = jointTask();
    if (!ok || !t || ok.id !== S.joint.id || S.joint.status === 'done') return false;
    S.joint.status = 'done'; S.joint.doneAt = todayStr(); S.jointDone = [...(S.jointDone || []), t.id]; save();
    const g = await awardTickets(JOINT_REWARD.tickets, 'משימה משותפת: ' + plain(t.title), true);
    store.log('joint_done', { id: t.id });
    sound('cheer'); confetti(80);
    await popup(`<div class="reveal"><div class="rv-new">🤝 ${tx('מְשִׂימָה מְשֻׁתֶּפֶת')}</div><div class="rv-art"><span class="rv-emoji">${t.e}</span></div>
      <h2 class="display">${helper()} ${hv('אִשֵּׁר!', 'אִשְּׁרָה!')}</h2><p class="story">${tx('"')}${tx(t.title)}${tx('" – הֻשְׁלְמָה. אַתֶּם צֶוֶת מְנַצֵּחַ!')}</p>
      ${ok.note ? `<div class="letter"><div class="letter-head">${icon('letter')} ${helper()} ${hv('כָּתַב:', 'כָּתְבָה:')}</div><div class="story letter-body">${esc(SET.nikud ? (ok.note_nikud || ok.note) : maleHe(ok.note_nikud || ok.note))}</div></div>` : ''}
      <div class="rewards">${g ? `<span class="rchip">${icon('ticket')} ${plus(g)}</span>` : ''}<span class="rchip">${icon('coin')} ${plus(JOINT_REWARD.coins)}</span></div></div>`, tx('יֵשׁ!'));
    addCoins(JOINT_REWARD.coins, $('#coinsPill')); checkBadges();
    return true;
  }

  /* ---- 📄 משימת דף: מציירים / כותבים על דף אמיתי, קוראים להורה שיצלם – ורק אז הפרס. הדף נתלה ב"תערוכה".
     שתי דרכים לצלם: כאן במכשיר (מצלמה / קובץ) או מהטלפון של ההורה באזור ההורים (SET.paperOk).
     במשימה עם כתיבה ההורה בודק ורושם מילים לתיקון – והילד מתקן אותן (מסתכל → מכוסה → כותב) לפני הפרס. */
  const paperOn = () => !!S.tutorialDone && SET.paperTasks !== false;
  const paperPool = () => PAPER.filter(p => !!p.kids === !!KIDS());
  const paperTask = () => S.paper && PAPER.find(p => p.id === S.paper.id);
  const paperText = t => t.replace(/\{helper\}/g, SET.helperName || 'אַבָּא');
  const helperPlain = () => plain(SET.helperName || 'אַבָּא');
  function ensurePaper(exclude) {
    if (!paperOn()) return null;
    const cur = paperTask(), today = todayStr();
    if (cur && S.paper.status !== 'done' && !!cur.kids === !!KIDS()) return cur;
    if (cur && S.paper.status === 'done' && daysSince(S.paper.doneAt) < PAPER_EVERY) return null;   // דף אחד בכמה ימים
    let pool = paperPool().filter(p => !(S.paperDone || []).includes(p.id) && p.id !== exclude);
    if (!pool.length) { S.paperDone = []; pool = paperPool().filter(p => p.id !== exclude); }
    const t = pick(pool);
    S.paper = { id: t.id, at: today, atIso: new Date().toISOString(), status: 'active' }; save(); store.log('paper_new', { id: t.id, title: plain(t.title) });
    return t;
  }
  function paperRowHTML() {
    const t = ensurePaper(); if (!t) return '';
    const st = S.paper.status, wait = st === 'asked', fix = st === 'fix';
    return `<button class="quest joint paper ${wait ? '' : 'hot'}" id="qPaper"><span class="qi"><span class="qe">📄</span></span>
      <span class="qb"><b>${tx('מְשִׂימַת דַּף:')} ${tx(t.title)}</b><span class="small" style="color:#ffe7a6">${fix ? tx('נִשְׁאֲרוּ מִלִּים לְתַקֵּן – וְהַפְּרָס שֶׁלְּךָ!') : wait ? `${tx('מְחַכִּים לָאִשּׁוּר שֶׁל')} ${helper()}...` : tx('מְצַיְּרִים וְכוֹתְבִים עַל דַּף אֲמִתִּי!')}</span></span>
      <span class="qr">${icon('ticket')}${plus(PAPER_REWARD.tickets)}</span></button>`;
  }
  function showPaper() {
    const t = ensurePaper(); if (!t) return;
    if (S.paper.status === 'fix') { closeOverlay(); paperFinish(t, { thumb: S.paper.thumb, fix: S.paper.fix || [], note: S.paper.note }); return; }
    const wait = S.paper.status === 'asked', canSwap = !wait && S.paper.swap !== todayStr(), n = S.paperN || 0;
    overlay(`<div class="modal joint-pop paper-pop"><div class="ar-banner small">📄<span>${tx('מְשִׂימַת דַּף')}</span></div>
      <div class="jt-art">${t.e}</div>
      <h2 class="display">${tx(t.title)}</h2><p class="story">${tx(paperText(t.text))}</p>
      <ol class="pp-steps"><li><span>✏️</span>${tx('עוֹשִׂים עַל דַּף אֲמִתִּי')}</li><li><span>👀</span>${tx('מַרְאִים לְ')}${helper()}${paperWrites(t) ? ` – ${hv('הוּא יִבְדֹּק', 'הִיא תִּבְדֹּק')}` : ''}</li><li><span>🎁</span>${tx('מְקַבְּלִים פְּרָס – וְהַדַּף נִתְלֶה בַּתַּעֲרוּכָה!')}</li></ol>
      <div class="jt-reward">${tx('הַפְּרָס:')} ${icon('ticket')} ${plus(PAPER_REWARD.tickets)} <span>·</span> ${icon('coin')} ${plus(PAPER_REWARD.coins)}</div>
      ${wait ? `<div class="hint">⏳<span>${tx('הַרְאֵה אֶת הַדַּף לְ')}${helper()}. ${tx('הָאִשּׁוּר בַּטֶּלֶפוֹן שֶׁל הַהוֹרִים – אוֹ צַלְּמוּ כָּאן:')}</span></div>` : ''}
      <div class="row" style="justify-content:center">${wait ? `<button class="btn go big" id="ppCam">📸 ${tx('לְצַלֵּם כָּאן')}</button><button class="btn ghost" id="ppClose">${tx('סָגוּר')}</button>`
        : `<button class="btn go big" id="ppDone">${tx('סִיַּמְתִּי!')} 📸</button><button class="btn ghost" id="ppClose">${tx('אַחַר כָּךְ')}</button>`}</div>
      <div class="pp-links">${canSwap ? `<button class="jt-swap" id="ppSwap">🔄 ${tx('מְשִׂימָה אַחֶרֶת')}</button>` : ''}${n ? `<button class="jt-swap" id="ppGal">🖼️ ${tx('הַתַּעֲרוּכָה שֶׁלִּי')} (${n})</button>` : ''}</div></div>`);
    $('#ppClose').onclick = () => { kSay(''); closeOverlay(); if (screen === 'worlds') showWorlds(true); };
    if ($('#ppSwap')) $('#ppSwap').onclick = () => { const old = S.paper.id; S.paper = null; ensurePaper(old); S.paper.swap = todayStr(); save(); sound('page'); showPaper(); };
    if ($('#ppGal')) $('#ppGal').onclick = () => { sound('tap'); showGallery(); };
    if ($('#ppCam')) $('#ppCam').onclick = () => { sound('tap'); paperShoot(t); };
    if ($('#ppDone')) $('#ppDone').onclick = () => { sound('ok'); paperCall(t); };
  }
  /** "סיימתי!" → קוראים להורה: מצלם כאן, או מהטלפון שלו */
  function paperCall(t) {
    overlay(`<div class="modal joint-pop paper-pop"><div class="jt-art">📣</div>
      <h2 class="display">${tx('קְרָא לְ')}${helper()}!</h2>
      <p class="story">${hv('הוּא יְצַלֵּם אֶת הַדַּף', 'הִיא תְּצַלֵּם אֶת הַדַּף')}${paperWrites(t) ? ` ${hv('וְיִבְדֹּק אֶת הַכְּתִיבָה', 'וְתִבְדֹּק אֶת הַכְּתִיבָה')}` : ''}. ${tx('אֵיפֹה מְצַלְּמִים?')}</p>
      <div class="pp-choice"><button class="btn go big" id="ppHere">📸 ${tx('כָּאן, בַּמַּכְשִׁיר הַזֶּה')}</button>
        <button class="btn ghost big" id="ppPhone">📱 ${tx('בַּטֶּלֶפוֹן שֶׁל')} ${helper()}</button></div>
      <button class="jt-swap" id="ppBack">${tx('חֲזָרָה')}</button></div>`);
    $('#ppBack').onclick = () => { sound('tap'); showPaper(); };
    $('#ppHere').onclick = () => { sound('tap'); paperShoot(t); };
    $('#ppPhone').onclick = () => {
      S.paper.status = 'asked'; S.paper.askedAt = todayStr(); save();
      store.notify('paper', { title: plain(t.title), writes: paperWrites(t) }); store.log('paper_ask', { id: t.id, title: plain(t.title) });
      sound('ok'); confetti(25); showPaper();
    };
  }
  /** מצלמה בתוך המשחק (או קובץ). מחזיר {img, thumb} או null */
  function paperCamera() {
    return new Promise(res => {
      let stream = null, shot = null, done = false;
      const stop = () => { if (stream) { stream.getTracks().forEach(x => x.stop()); stream = null; } };
      const finish = v => { if (done) return; done = true; stop(); res(v); };
      overlay(`<div class="modal cam-pop"><h2 class="display">📸 ${tx('מְצַלְּמִים אֶת הַדַּף')}</h2>
        <p class="small">${tx('שִׂימוּ אֶת הַדַּף בְּאוֹר טוֹב, כָּךְ שֶׁכָּל הַדַּף יִכָּנֵס לַתְּמוּנָה.')}</p>
        <div class="cam-box" id="camBox"><video id="camV" autoplay playsinline muted></video><img id="camImg" class="hidden" alt=""><div class="cam-msg" id="camMsg">${tx('פּוֹתְחִים מַצְלֵמָה...')}</div></div>
        <div class="row" style="justify-content:center" id="camRow1"><button class="btn go big hidden" id="camSnap">📸 ${tx('צַלֵּם')}</button></div>
        <div class="row hidden" style="justify-content:center" id="camRow2"><button class="btn go big" id="camUse">✔ ${tx('זֶה טוֹב!')}</button><button class="btn ghost" id="camAgain">🔄 ${tx('עוֹד פַּעַם')}</button></div>
        <label class="btn ghost cam-file" id="camFileL">🖼️ ${tx('אוֹ – הַעֲלוּ תְּמוּנָה מֵהַמַּכְשִׁיר')}<input type="file" accept="image/*" capture="environment" id="camFile" hidden></label>
        <button class="jt-swap" id="camX">${tx('בִּטּוּל')}</button></div>`);
      const v = $('#camV'), msg = $('#camMsg');
      const preview = p => { shot = p; stop(); v.classList.add('hidden'); $('#camImg').src = p.img; $('#camImg').classList.remove('hidden'); msg.classList.add('hidden');
        $('#camRow1').classList.add('hidden'); $('#camRow2').classList.remove('hidden'); };
      const live = async () => {
        shot = null; $('#camImg').classList.add('hidden'); $('#camRow2').classList.add('hidden'); $('#camRow1').classList.remove('hidden');
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no camera');
          stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
          if (done) { stop(); return; }
          v.srcObject = stream; v.classList.remove('hidden'); await v.play().catch(() => {});
          msg.classList.add('hidden'); $('#camSnap').classList.remove('hidden');
        } catch (e) {
          v.classList.add('hidden'); $('#camSnap').classList.add('hidden'); msg.classList.remove('hidden');
          msg.textContent = plain(tx('אֵין גִּישָׁה לַמַּצְלֵמָה – אֶפְשָׁר לְהַעֲלוֹת תְּמוּנָה 👇'));
        }
      };
      $('#camSnap').onclick = () => { try { sound('page'); preview(shrinkPhoto(v)); } catch (e) { shake($('#camBox')); } };
      $('#camAgain').onclick = () => { sound('tap'); live(); };
      $('#camUse').onclick = () => { if (shot) { sound('ok'); finish(shot); } };
      $('#camFile').onchange = async e => { const f = e.target.files && e.target.files[0]; if (!f) return; try { preview(await photoFromFile(f)); } catch (er) { shake($('#camBox')); } };
      $('#camX').onclick = () => { sound('tap'); finish(null); };
      live();
    });
  }
  /** ✍️ הבדיקה של ההורה (במכשיר של הילד): מילים לתיקון, בכתיב הנכון */
  function paperCheckForm() {
    return new Promise(res => {
      overlay(`<div class="modal joint-pop paper-pop pp-check"><div class="ar-banner small">✍️<span>${tx('הַבְּדִיקָה שֶׁל')} ${helper()}</span></div>
        <p class="story">${helper()}, ${tx(GIRL() ? 'יֵשׁ בַּדַּף מִלִּים עִם שְׁגִיאַת כְּתִיב? כִּתְבוּ כָּאן אֶת הַכְּתִיב הַנָּכוֹן – וְהִיא תְּתַקֵּן אוֹתָן בַּמִּשְׂחָק לִפְנֵי הַפְּרָס.' : 'יֵשׁ בַּדַּף מִלִּים עִם שְׁגִיאַת כְּתִיב? כִּתְבוּ כָּאן אֶת הַכְּתִיב הַנָּכוֹן – וְהוּא יְתַקֵּן אוֹתָן בַּמִּשְׂחָק לִפְנֵי הַפְּרָס.')}</p>
        <div class="pp-fix" id="ppFix">${[0, 1, 2].map(i => `<input class="answer pp-w" dir="rtl" maxlength="24" placeholder="${tx('מִלָּה')} ${i + 1}">`).join('')}</div>
        <button class="jt-swap" id="ppMore">➕ ${tx('עוֹד מִלָּה')}</button>
        <div class="row" style="justify-content:center"><button class="btn go big" id="ppChecked">✔ ${tx('סִיַּמְתִּי לִבְדֹּק')}</button><button class="btn ghost" id="ppAllOk">👍 ${tx('הַכֹּל כָּתוּב נָכוֹן!')}</button></div></div>`);
      $('#ppMore').onclick = () => { const n = $('#ppFix').children.length; if (n >= 6) return; $('#ppFix').insertAdjacentHTML('beforeend', `<input class="answer pp-w" dir="rtl" maxlength="24" placeholder="${tx('מִלָּה')} ${n + 1}">`); if (n + 1 >= 6) $('#ppMore').remove(); };
      $('#ppAllOk').onclick = () => { sound('ok'); res([]); };
      $('#ppChecked').onclick = () => { sound('ok'); res(parseFixWords([...root.querySelectorAll('#ppFix .pp-w')].map(x => x.value))); };
    });
  }
  /** מילים → [{w, n}] (n = עם ניקוד, להצגה) */
  async function fixWithNikud(words) {
    const out = [];
    for (const w of words) {
      let n = '';
      try { const r = await fetch('/api/nikud', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: w }) }); if (r.ok) n = (await r.json()).nikud || ''; } catch (e) { /* */ }
      out.push({ w, n: n && spellNorm(n) === w ? n : '' });
    }
    return out;
  }
  /** צילום במכשיר הזה → בדיקה (בכתיבה) → שמירה → פרס */
  async function paperShoot(t) {
    const shot = await paperCamera();
    if (!shot) { showPaper(); return; }
    let fix = [];
    if (paperWrites(t)) fix = await fixWithNikud(await paperCheckForm());
    overlay(`<div class="modal joint-pop paper-pop"><div class="jt-art">⏳</div><h2 class="display">${tx('תּוֹלִים אֶת הַדַּף בַּתַּעֲרוּכָה...')}</h2></div>`);
    try { await store.savePaper({ id: t.id, title: plain(t.title), img: shot.img, thumb: shot.thumb, fix: fix.map(f => f.w), by: 'kid' }); }
    catch (e) { console.warn('paper', e); await popup(`<div class="jt-art">😕</div><h2 class="display">${tx('הַשְּׁמִירָה לֹא הִצְלִיחָה')}</h2><p class="story">${tx('בּוֹדְקִים שֶׁיֵּשׁ אִינְטֶרְנֶט – וּמְנַסִּים שׁוּב.')}</p>`, tx('בְּסֵדֶר')); showPaper(); return; }
    S.paperN = (S.paperN || 0) + 1; save();
    store.notify('paper_up', { title: plain(t.title), fix: fix.map(f => f.w).join(', ') });
    paperFinish(t, { thumb: shot.thumb, fix, note: null });
  }
  /** ההורה העלה מהטלפון? (נקרא בכניסה לבית ובבדיקה התקופתית) */
  async function paperCheck() {
    const t = paperTask(); if (!t || !S.paper) return false;
    if (S.paper.status === 'fix') { await paperFinish(t, { thumb: S.paper.thumb, fix: S.paper.fix || [], note: S.paper.note }); return true; }
    const ok = SET.paperOk;
    if (!ok || ok.id !== S.paper.id || S.paper.status === 'done' || (ok.at || '') < (S.paper.atIso || '')) return false;
    let thumb = null; if (!ok.nophoto) try { const r = await store.papers(1); thumb = r && r[0] && r[0].thumb; } catch (e) { /* */ }   // ההורה אישר בקליק בלי צילום
    S.paperN = (S.paperN || 0) + 1; save();
    await paperFinish(t, { thumb, fix: (ok.fix || []).map(f => (typeof f === 'string' ? { w: f, n: '' } : f)), note: ok.note ? { t: ok.note, n: ok.note_nikud } : null });
    return true;
  }
  /** הדף התקבל: אם יש מילים לתיקון – קודם מתקנים, ורק אז הפרס */
  async function paperFinish(t, { thumb, fix, note }) {
    fix = (fix || []).filter(f => f && f.w);
    if (fix.length) {
      S.paper.status = 'fix'; S.paper.fix = fix; S.paper.thumb = thumb || S.paper.thumb || null; S.paper.note = note || null;
      // 🕵️ המילים שתוקנו נכנסות גם לבלש האותיות – חוזרות אחרי יומיים ואחרי שבוע
      const had = new Set((S.spellPaper || []).map(f => plain(f.n || f.w)));
      S.spellPaper = [...(S.spellPaper || []), ...fix.filter(f => !had.has(plain(f.n || f.w))).map(f => ({ w: f.w, n: f.n || '' }))].slice(-30); save();
      const fixed = await paperFixWords(fix, thumb);
      if (!fixed) { if (screen === 'worlds') showWorlds(true); return; }
    }
    S.paper.status = 'done'; S.paper.doneAt = todayStr(); delete S.paper.thumb; delete S.paper.fix;
    S.paperDone = [...(S.paperDone || []), t.id]; save();
    const g = await awardTickets(PAPER_REWARD.tickets, 'משימת דף: ' + plain(t.title), true);
    store.log('paper_done', { id: t.id, title: plain(t.title), fixed: fix.length });
    sound('cheer'); confetti(90);
    if (KIDS()) kNarrate(`${helperPlain()} צִלֵּם! הַדַּף שֶׁלְּךָ נִתְלָה בַּתַּעֲרוּכָה. כָּל הַכָּבוֹד!`);
    await popup(`<div class="reveal"><div class="rv-new">📄 ${tx('מְשִׂימַת דַּף')}</div>
      <div class="pp-frame">${thumb ? `<img src="${thumb}" alt="">` : `<span class="rv-emoji">${t.e}</span>`}</div>
      <h2 class="display">${tx('נִתְלָה בַּתַּעֲרוּכָה!')}</h2><p class="story">${tx('"')}${tx(t.title)}${tx('"')}${fix.length ? ` – ${tx('וְתִקַּנְתָּ')} ${fix.length} ${tx(fix.length === 1 ? 'מִלָּה' : 'מִלִּים')}! ✍️` : ` – ${tx('כָּל הַכָּבוֹד!')}`}</p>
      ${note ? `<div class="letter"><div class="letter-head">${icon('letter')} ${helper()} ${hv('כָּתַב:', 'כָּתְבָה:')}</div><div class="story letter-body">${esc(SET.nikud ? (note.n || note.t) : maleHe(note.n || note.t))}</div></div>` : ''}
      <div class="rewards">${g ? `<span class="rchip">${icon('ticket')} ${plus(g)}</span>` : ''}<span class="rchip">${icon('coin')} ${plus(PAPER_REWARD.coins)}</span></div></div>`, tx('יֵשׁ!'));
    addCoins(PAPER_REWARD.coins, $('#coinsPill')); checkBadges();
    if (screen === 'worlds') showWorlds(true);
    return true;
  }
  /** ✍️ תיקון מילים: מסתכלים על המילה → היא מתכסה → כותבים. טעות = מטבע, ואחרי 3 ניסיונות – מעתיקים */
  function paperFixWords(fix, thumb) {
    return new Promise(res => {
      let i = 0, tries = 0, timer = null;
      const show = w => (SET.nikud !== false && w.n ? w.n : w.w);
      const step = () => {
        clearTimeout(timer);
        if (i >= fix.length) { res(true); return; }
        const w = fix[i], copy = tries >= 3;
        overlay(`<div class="modal joint-pop paper-pop pp-fixer"><div class="ar-banner small">✍️<span>${tx('תִּקּוּן')} <bdi dir="ltr">${i + 1}/${fix.length}</bdi></span></div>
          ${i === 0 && !tries ? `${thumb ? `<div class="pp-frame small"><img src="${thumb}" alt=""></div>` : ''}<p class="story">${helper()} ${hv('בָּדַק', 'בָּדְקָה')} ${tx('אֶת הַדַּף. יֵשׁ')} ${fix.length} ${tx(fix.length === 1 ? 'מִלָּה לְתַקֵּן' : 'מִלִּים לְתַקֵּן')} – ${tx('וְאָז הַפְּרָס שֶׁלְּךָ!')}</p>` : ''}
          <p class="small">${copy ? tx('הַעְתֵּק אֶת הַמִּלָּה:') : tx('תִּסְתַּכֵּל טוֹב עַל הַמִּלָּה. עוֹד רֶגַע הִיא תִּתְכַּסֶּה – וְאַתָּה תִּכְתֹּב אוֹתָהּ!')}</p>
          <div class="pp-word" id="ppWord">${esc(show(w))}</div>
          <input class="answer pp-in ${copy ? '' : 'hidden'}" id="ppIn" dir="rtl" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${tx('כְּתֹב כָּאן')}">
          <div class="row" style="justify-content:center">${copy ? `<button class="btn go big" id="ppChk">${tx('בְּדֹק')}</button>` : `<button class="btn go big" id="ppHide">🙈 ${tx('זָכַרְתִּי – לְכַסּוֹת')}</button>`}</div></div>`);
        const hide = () => {
          clearTimeout(timer); const wd = $('#ppWord'); if (!wd) return;
          wd.classList.add('covered'); wd.textContent = '❓'; $('#ppIn').classList.remove('hidden'); $('#ppIn').focus();
          const b = $('#ppHide'); if (b) { b.id = 'ppChk'; b.textContent = plain(tx('בְּדֹק')); b.onclick = check; }
        };
        const check = () => {
          const v = spellNorm($('#ppIn').value); if (!v) { shake($('#ppIn')); return; }
          if (v === w.w) { sound('ok'); confetti(20); showSheet('good', tx('נָכוֹן!') + ' ✍️', '', 900); i++; tries = 0; setTimeout(step, 700); return; }
          tries++; sound('bad'); shake($('#ppIn')); loseCoin($('#ppIn'));
          showSheet('bad', tx(tries >= 3 ? 'לֹא נוֹרָא – עַכְשָׁו מַעְתִּיקִים' : 'כִּמְעַט! תִּסְתַּכֵּל שׁוּב'), '', 1300);
          setTimeout(step, 900);
        };
        if (copy) { $('#ppChk').onclick = check; $('#ppIn').focus(); }
        else { $('#ppHide').onclick = () => { sound('tap'); hide(); }; timer = setTimeout(hide, 4000); }
        $('#ppIn').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check(); } };
      };
      step();
    });
  }
  /** 🖼️ התערוכה: כל הדפים שצולמו */
  async function showGallery() {
    overlay(`<div class="modal gal-pop"><h2 class="display">🖼️ ${tx('הַתַּעֲרוּכָה שֶׁלִּי')}</h2><div class="gal-grid" id="galGrid"><p class="small">${tx('טוֹעֵן...')}</p></div>
      <div class="row" style="justify-content:center"><button class="btn go" id="galX">${tx('סָגוּר')}</button></div></div>`);
    $('#galX').onclick = () => { sound('tap'); closeOverlay(); if (screen === 'worlds') showWorlds(true); };
    let list = []; try { list = await store.papers(40); } catch (e) { /* */ }
    const g = $('#galGrid'); if (!g) return;
    if (!list.length) { g.innerHTML = `<p class="story">${tx('עוֹד אֵין דַּפִּים. סַיֵּם מְשִׂימַת דַּף – וְהַדַּף הָרִאשׁוֹן יִתָּלֶה כָּאן!')}</p>`; return; }
    if ((S.paperN || 0) < list.length) { S.paperN = list.length; save(); }
    g.innerHTML = list.map((p, k) => `<button class="gal-it" data-k="${k}"><img src="${p.thumb || ''}" alt=""><b>${esc(p.title || '')}</b></button>`).join('');
    g.querySelectorAll('.gal-it').forEach(b => { b.onclick = async () => {
      const p = list[+b.dataset.k]; sound('page');
      overlay(`<div class="modal gal-pop gal-big"><img src="${p.thumb || ''}" id="galImg" alt=""><h3>${esc(p.title || '')}</h3>
        <div class="row" style="justify-content:center"><button class="btn go" id="galBack">${tx('חֲזָרָה לַתַּעֲרוּכָה')}</button></div></div>`);
      $('#galBack').onclick = () => { sound('tap'); showGallery(); };
      try { const full = await store.paperImg(p.id); if (full && $('#galImg')) $('#galImg').src = full; } catch (e) { /* */ }
    }; });
  }

  /* ---- 🧪 ניסויים מהמעבדה לעשות עם ההורה בבית: הילד בוחר בפרק, הניסוי מחכה במשימות. עושים יחד, הוא כותב מה קרה, ההורה מאשר (SET.labOk) ---- */
  const labOpen = () => (S.labs || []).filter(t => t.status !== 'done');
  function addLab(x) {
    S.labs = S.labs || [];
    if (S.labs.some(t => t.id === x.id && t.status !== 'done')) return false;
    S.labs = S.labs.filter(t => t.id !== x.id);
    S.labs.push({ id: x.id, e: x.e, title: x.title, need: x.need || [], how: x.how || [], ask: x.ask || '', why: x.why || [], safe: x.safe || '', parent: x.parent || '', kid: x.kid || null, at: todayStr(), atIso: new Date().toISOString(), status: 'active' });
    save(); store.log('exp', { id: x.id, title: plain(x.title), choice: 'home' });
    store.notify('lab_new', { title: plain(x.title), need: (x.need || []).map(plain).join(', ') });
    return true;
  }
  function labRowHTML() {
    const open = labOpen(); if (!open.length) return '';
    const t = open[0], asked = t.status === 'asked';
    return `<button class="quest joint ${asked ? '' : 'hot'}" id="qLab"><span class="qi"><span class="qe">🧪</span></span>
      <span class="qb"><b>${tx('נִסּוּי עִם')} ${helper()}: ${tx(t.title)}</b><span class="small" style="color:#ffe7a6">${tx(asked ? 'מְחַכִּים לְאִשּׁוּר...' : open.length > 1 ? `עוֹד ${open.length - 1} נִסּוּיִים מְחַכִּים` : 'נִסּוּי אֲמִתִּי בַּבַּיִת!')}</span></span>
      <span class="qr">${icon('ticket')}${plus(1)}</span></button>`;
  }
  function showLab(id) {
    const open = labOpen(); const t = open.find(x => x.id === id) || open[0]; if (!t) return;
    const K = KIDS(), asked = t.status === 'asked', how = K && t.kid ? t.kid.how : t.how, i = open.indexOf(t);
    overlay(`<div class="modal joint-pop lab-pop"><div class="ar-banner small">🧪<span>${tx('נִסּוּי עִם')} ${helper()}</span></div>
      <h2 class="display">${t.e} ${tx(t.title)}</h2>
      <div class="lab-need"><b>${tx('מָה צָרִיךְ:')}</b> ${t.need.map(n => `<span class="lab-chip">${tx(n)}</span>`).join('')}</div>
      <ol class="lab-how story">${how.map(h => `<li>${tx(h)}</li>`).join('')}</ol>
      ${t.safe ? `<div class="hint">⚠️<span>${tx(t.safe)}</span></div>` : ''}
      ${t.ask && !K ? `<p class="small"><b>🔍 ${tx(t.ask)}</b></p>` : ''}
      ${asked ? `<div class="hint">⏳<span>${tx('נִשְׁלְחָה הוֹדָעָה. מְחַכִּים לָאִשּׁוּר שֶׁל')} ${helper()}...</span></div>`
        : K ? `<p class="small">${tx('תַּרְאֶה אֶת זֶה לְ')}${helper()} – ${tx('וְעוֹשִׂים יַחַד!')}</p>`
        : `<p class="small">${tx('קְרָא אֶת הַהוֹרָאוֹת בְּקוֹל לְ')}${helper()}${tx(', וַעֲשׂוּ אֶת הַנִּסּוּי יַחַד. בַּסּוֹף – כְּתֹב מָה קָרָה!')}</p>
          <textarea class="lab-report" id="labRep" rows="2" placeholder="${tx('מָה קָרָה בַּנִּסּוּי? (לְפָחוֹת 5 מִלִּים)')}"></textarea>`}
      <div class="jt-reward">${tx('הַפְּרָס:')} ${icon('ticket')} ${plus(1)} <span>·</span> ${icon('coin')} ${plus(20)}</div>
      <div class="row" style="justify-content:center">${asked ? `<button class="btn go" id="labClose">${tx('סָגוּר')}</button>`
        : `<button class="btn go big" id="labDone">${tx('עָשִׂינוּ!')} 🙌</button><button class="btn ghost" id="labClose">${tx('אַחַר כָּךְ')}</button>`}</div>
      ${open.length > 1 ? `<button class="jt-swap" id="labNext">🔄 ${tx('הַנִּסּוּי הַבָּא בָּרְשִׁימָה')} (${i + 1}/${open.length})</button>` : ''}</div>`);
    if (K) kNarrate(`נִסּוּי עִם ${plain(SET.helperName || 'אַבָּא')}: ${t.title}. ${how.join(' ')}`);
    $('#labClose').onclick = () => { kSay(''); closeOverlay(); if (screen === 'worlds') showWorlds(true); };
    if ($('#labNext')) $('#labNext').onclick = () => { sound('page'); showLab(open[(i + 1) % open.length].id); };
    if ($('#labDone')) $('#labDone').onclick = () => {
      const rep = $('#labRep') ? $('#labRep').value.trim() : '';
      if (!K && countWords(rep) < 5) { shake($('#labRep')); showSheet('bad', '✍️ ' + tx('כְּתֹב קֹדֶם מָה קָרָה בַּנִּסּוּי – לְפָחוֹת 5 מִלִּים'), '', 1800); return; }
      t.status = 'asked'; t.askedAt = todayStr(); if (rep) t.report = rep; save();
      store.notify('lab', { title: plain(t.title), report: rep }); store.log('lab_ask', { id: t.id, title: plain(t.title), report: rep });
      sound('ok'); confetti(25); showLab(t.id);
    };
  }
  /** ההורה אישר ניסוי? פרס + ההסבר המדעי + הפתק שלו */
  async function labCheck() {
    const ok = SET.labOk || {}, t = labOpen().find(x => ok[x.id] && x.status !== 'done' && (ok[x.id].at || '') >= (x.atIso || ''));
    if (!t) return false;
    const o = ok[t.id], K = KIDS();
    t.status = 'done'; t.doneAt = todayStr(); save();
    const g = await awardTickets(1, 'ניסוי: ' + plain(t.title), true);
    store.log('lab_done', { id: t.id, title: plain(t.title) });
    sound('cheer'); confetti(80);
    const why = K && t.kid && t.kid.why ? [t.kid.why] : t.why;
    if (K) kNarrate(`${plain(SET.helperName || 'אַבָּא')} ${helperF() ? 'אִשְּׁרָה' : 'אִשֵּׁר'}! עֲשִׂיתֶם יַחַד אֶת הַנִּסּוּי. ${why.join(' ')}`);
    await popup(`<div class="reveal"><div class="rv-new">🔬 ${tx('נִסּוּי מֻצְלָח!')}</div><div class="rv-art"><span class="rv-emoji">${t.e}</span></div>
      <h2 class="display">${helper()} ${hv('אִשֵּׁר!', 'אִשְּׁרָה!')}</h2><p class="story">${tx('"')}${tx(t.title)}${tx('" – עֲשִׂיתֶם אֶת זֶה יַחַד. אַתָּה מַדְעָן אֲמִתִּי!')}</p>
      ${why.length ? `<div class="lab-why"><b>💡 ${tx('לָמָּה זֶה קָרָה?')}</b>${why.map(l => `<p class="story">${tx(l)}</p>`).join('')}</div>` : ''}
      ${o.note ? `<div class="letter"><div class="letter-head">${icon('letter')} ${helper()} ${hv('כָּתַב:', 'כָּתְבָה:')}</div><div class="story letter-body">${esc(SET.nikud ? (o.note_nikud || o.note) : maleHe(o.note_nikud || o.note))}</div></div>` : ''}
      <div class="rewards">${g ? `<span class="rchip">${icon('ticket')} ${plus(g)}</span>` : ''}<span class="rchip">${icon('coin')} ${plus(20)}</span></div></div>`, tx('יֵשׁ!'));
    addCoins(20, $('#coinsPill')); checkBadges();
    return true;
  }

  /* ---- 🎁 מתנה יומית: 7 קופסאות, אחת בכל יום שמשחקים. ביום ה־7 – תיבת אוצר ---- */
  const giftDue = () => has('gift') && (S.gift || {}).last !== todayStr();
  function openGift(first) {
    return new Promise(res => {
      const G = S.gift = { n: 0, last: null, ...(S.gift || {}) }, k = G.n % 7, amount = DAILY_GIFTS[k], due = G.last !== todayStr();
      overlay(`<div class="modal gift-pop"><div class="ar-banner small">🎁<span>${tx('מַתָּנָה יוֹמִית')}</span></div>
        <p class="small" style="margin:4px 0 10px">${tx(first ? 'חָדָשׁ! כָּל יוֹם שֶׁאַתָּה בָּא – פּוֹתְחִים קֻפְסָה אַחַת. בַּיּוֹם הַ־7 מְחַכָּה תֵּבַת אוֹצָר!' : 'כָּל יוֹם שֶׁאַתָּה בָּא – קֻפְסָה אַחַת. בַּיּוֹם הַ־7: תֵּבַת אוֹצָר!')}</p>
        <div class="gcal">${DAILY_GIFTS.map((c, i) => `<button class="gday ${i < k ? 'got' : ''} ${i === k ? (due ? 'today' : 'tmrw') : ''} ${i === 6 ? 'big' : ''}" ${i === k && due ? 'id="gOpen"' : 'disabled'}>
          <small>${tx('יוֹם')} ${i + 1}</small><span class="gi">${i < k ? icon('check') : i === 6 ? icon('chest') : '🎁'}</span><b>${c} ${icon('coin')}</b></button>`).join('')}</div>
        <p class="display v-tap" id="gMsg">${tx(due ? 'גַּע בַּמַּתָּנָה שֶׁל הַיּוֹם!' : 'אֶת הַמַּתָּנָה שֶׁל הַיּוֹם כְּבָר פָּתַחְתָּ. הַקֻּפְסָה הַבָּאָה – מָחָר!')}</p>
        <div id="gFoot">${due ? '' : `<div class="row" style="justify-content:center"><button class="btn go" id="gOk">${tx('סָגוּר')}</button></div>`}</div></div>`);
      if (!due) { $('#gOk').onclick = () => { closeOverlay(); res(); }; return; }
      sound('magic');
      $('#gOpen').onclick = () => {
        const b = $('#gOpen'); b.onclick = null; b.disabled = true;
        G.n++; G.last = todayStr(); save(); store.log('daily_gift', { day: k + 1, coins: amount });
        b.classList.add('opened'); b.querySelector('.gi').innerHTML = k === 6 ? CHEST_OPEN : '✨';
        addCoins(amount, b); sound(k === 6 ? 'chest' : 'coin'); confetti(k === 6 ? 70 : 25);
        $('#gMsg').textContent = `${tx('קִבַּלְתָּ')} ${amount} ${tx('מַטְבְּעוֹת!')} ${k === 6 ? tx('הִשְׁלַמְתָּ שָׁבוּעַ שָׁלֵם!') : tx('נִתְרָאֶה מָחָר')} 👋`;
        kNarrate(`קִבַּלְתָּ ${amount} מַטְבְּעוֹת! ${k === 6 ? 'הִשְׁלַמְתָּ שָׁבוּעַ שָׁלֵם!' : 'נִתְרָאֶה מָחָר!'}`);
        $('#gFoot').innerHTML = `<div class="row" style="justify-content:center"><button class="btn go" id="gOk">${tx('יֵשׁ!')}</button></div>`;
        $('#gOk').onclick = () => { closeOverlay(); res(); };
      };
    });
  }

  /* ---- 🎁 תֵּבַת מָחָר: כל משימה היום מוסיפה לתבה. היא נפתחת רק אם חוזרים מחר (יום אחרי). פספס יום – התבה נעלמת.
     זה מה שמחזיר אותו למשחק למחרת (בקשת ההורה). כמה ימים ברצף של חזרות – התבה גדלה ---- */
  const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  function tmrContents(X, streak = S.tmrStreak || 0) {
    const n = Math.max(0, S.tasks - (X.base || 0));
    if (!n) return { n: 0, coins: 0, mats: {} };
    const coins = Math.min(35, 5 + n) + Math.min(15, 5 * streak);
    return { n, coins, mats: {} };
  }
  /** מעבר יום: התבה של אתמול → מוכנה לפתיחה; של לפני יומיים ויותר → נעלמה. ואז מתחילה תבה חדשה להיום */
  function tmrRoll() {
    const t = todayStr(), X = S.tmr;
    if (X && X.day === t) return X;
    if (X && X.day) {
      const c = tmrContents(X), d = dayDiff(X.day, t);
      if (c.n && d === 1) { S.tmrOpen = { ...c, streak: (S.tmrStreak || 0) + 1 }; S.tmrStreak = (S.tmrStreak || 0) + 1; }
      else if (c.n && d > 1) { S.tmrLost = { coins: c.coins }; S.tmrStreak = 0; }
    }
    S.tmr = { day: t, base: S.tasks }; save();
    return S.tmr;
  }
  const tmrChips = c => `<span class="rchip">${icon('coin')} ${plus(c.coins)}</span>`;
  /** בכניסה ביום חדש: פותחים את התבה (או מספרים שנעלמה) */
  async function tmrMoment() {
    tmrRoll();
    if (S.tmrOpen) {
      const c = S.tmrOpen; delete S.tmrOpen; save();
      const line = 'חָזַרְתָּ! תֵּבַת מָחָר שֶׁשָּׁמַרְתִּי לְךָ אֶתְמוֹל – נִפְתַּחַת עַכְשָׁו!';
      if (KIDS()) kNarrate(line);
      sound('chest');
      await popup(`<div class="tmr-pop"><div class="tmr-chest open">${CHEST_OPEN}</div><h2 class="display">🎁 ${tx('תֵּבַת מָחָר')}</h2>
        <p class="story">${tx(line)}</p><div class="rewards">${tmrChips(c)}</div>
        ${c.streak >= 2 ? `<p class="small">🔥 ${c.streak} ${tx('יָמִים שֶׁחָזַרְתָּ בָּרֶצֶף – הַתֵּבָה גְּדֵלָה!')}</p>` : ''}</div>`, tx('יֵשׁ!'), () => confetti(50));
      addCoins(c.coins, $('#coinsPill'));
      store.log('tmr_open', { coins: c.coins, mats: c.mats, streak: c.streak });
      return true;
    }
    if (S.tmrLost) {
      delete S.tmrLost; save();
      const line = 'אוֹי! תֵּבַת מָחָר נֶעֶלְמָה, כִּי לֹא חָזַרְתָּ אֶתְמוֹל. אֲבָל הַיּוֹם מַתְחִילָה תֵּבָה חֲדָשָׁה – תַּחְזֹר מָחָר כְּדֵי לִפְתֹּחַ אוֹתָהּ!';
      if (KIDS()) kNarrate(line);
      await popup(`<div class="tmr-pop"><div class="tmr-chest gone">${icon('chest')}</div><h2 class="display">💨 ${tx('הַתֵּבָה נֶעֶלְמָה')}</h2><p class="story">${tx(line)}</p></div>`, tx('הֵבַנְתִּי'));
      store.log('tmr_lost', {});
      return true;
    }
    return false;
  }
  /** שורה בבית + בלוק במסך "סוף היום": מה מחכה מחר */
  function tmrRowHTML() {
    const c = tmrContents(tmrRoll());
    return `<button class="quest ${c.n ? 'hot' : ''}" id="qTmr"><span class="qi"><span class="qe">🎁</span></span>
        <span class="qb"><b>${tx('תֵּבַת מָחָר')}${c.n ? `: <span class="tmr-mini">${tmrChips(c)}</span>` : ''}</b><span class="small" style="color:#ffe7a6">${tx(c.n ? 'נִפְתַּחַת רַק אִם תַּחְזֹר מָחָר! כָּל מְשִׂימָה מוֹסִיפָה' : 'כָּל מְשִׂימָה הַיּוֹם מוֹסִיפָה לָהּ – וּמָחָר הִיא נִפְתַּחַת')}</span></span>
        <span class="qr">🔒</span></button>`;
  }
  function tmrBlockHTML() {
    const c = tmrContents(tmrRoll()); if (!c.n) return '';
    return `<div class="tmr-block"><div class="tmr-chest">${icon('chest')}<i>🔒</i></div><div><b>🎁 ${tx('תֵּבַת מָחָר מְחַכָּה לְךָ:')}</b><div class="rewards">${tmrChips(c)}</div>
      <small>${tx('הִיא נִפְתַּחַת רַק אִם תַּחְזֹר מָחָר. אִם לֹא – הִיא נֶעֱלֶמֶת!')}</small></div></div>`;
  }
  function tmrInfo() {
    const c = tmrContents(tmrRoll()), line = c.n ? 'זֹאת תֵּבַת מָחָר. כָּל מְשִׂימָה שֶׁאַתָּה עוֹשֶׂה הַיּוֹם מוֹסִיפָה לָהּ. מָחָר, כְּשֶׁתַּחְזֹר – הִיא נִפְתַּחַת. אִם לֹא תַּחְזֹר מָחָר – הִיא נֶעֱלֶמֶת!' : 'כָּל מְשִׂימָה שֶׁתַּעֲשֶׂה הַיּוֹם תּוֹסִיף מַתָּנוֹת לַתֵּבָה. מָחָר, כְּשֶׁתַּחְזֹר – הִיא נִפְתַּחַת!';
    if (KIDS()) kNarrate(line);
    return popup(`<div class="tmr-pop"><div class="tmr-chest">${icon('chest')}<i>🔒</i></div><h2 class="display">🎁 ${tx('תֵּבַת מָחָר')}</h2><p class="story">${tx(line)}</p>${c.n ? `<div class="rewards">${tmrChips(c)}</div>` : ''}</div>`, tx('הֵבַנְתִּי'));
  }

  /* ---- 📅 הַזְּמַן שֶׁלָּנוּ (בקשת ההורה): קובעים יחד עם הילד מתי משחקים, באילו ימים עמוס, וכמה ימים בשבוע.
     ההורה מקבל תזכורת בטלפון בזמן שנקבע – רק אם עוד לא שיחקו (השרת: /api/cron/slots). עמדו ביעד השבועי = כרטיסים ---- */
  const helperF = () => /אִמָּא|סַבְתָּא|אמא|סבתא/.test(SET.helperName || '');
  const planTime = (P, id) => timeOf(P, id, SET.planTimes);
  /** נקרא בכל שמירה: יום שבו נעשתה משימה = יום ששיחקנו. הגיעו ליעד – פתק לבית + הודעה להורה */
  function planHook() {
    if (!S || !S.plan) return;
    const r = planTick(S, nowParts());
    if (r === 'goal') {
      const w = weekState(S, nowParts());
      (S.notes = S.notes || []).push({ t: 'plan_goal', done: w.done, goal: w.goal });
      store.log('plan_goal', { done: w.done, goal: w.goal }); store.notify('plan_goal', { done: w.done, goal: w.goal });
    }
  }
  function planWhenHTML(P) {
    const K = KIDS();
    return `<div class="pf-ptag plan">📅 ${tx('הַזְּמַן שֶׁלָּנוּ')}</div>
      <h1 class="display">${tx('מָתַי נְשַׂחֵק?')}</h1>
      <p class="pf-sub">${tx('בּוֹחֲרִים יַחַד רֶגַע קָבוּעַ בַּיּוֹם.')} ${helper()} ${tx(helperF() ? 'תְּקַבֵּל' : 'יְקַבֵּל')} ${tx('תִּזְכֹּרֶת בַּטֶּלֶפוֹן – רַק אִם עוֹד לֹא שִׂחַקְתָּ.')}</p>
      <div class="pl-anchors">${anchorsFor(BIG()).map(a => { const on = P.at === a.id, sub = K ? (a.subGan || a.sub) : a.sub;
        return `<div class="pl-a ${on ? 'on' : ''}"><button class="pf-tile pl-pick ${on ? 'on' : ''}" data-a="${a.id}"><span class="pe">${a.e}</span><b>${tx(a.t)}</b>${sub ? `<small>${tx(sub)}</small>` : ''}<i class="pf-ok">✓</i></button>
          <div class="pl-time">${on ? `<button class="pl-t" data-d="-15" aria-label="מוקדם יותר">−</button>` : ''}<bdi dir="ltr">${planTime(P, a.id)}</bdi>${on ? `<button class="pl-t" data-d="15" aria-label="מאוחר יותר">+</button>` : ''}</div></div>`; }).join('')}</div>
      <p class="pl-note">⏰ ${tx('הַשָּׁעָה – בְּעֵרֶךְ. אֶפְשָׁר לְכַוֵּן עִם − / +')}</p>`;
  }
  function planGoalHTML(P) {
    const free = freeDays(P);
    return `<div class="pf-ptag plan">📅 ${tx('הַזְּמַן שֶׁלָּנוּ')}</div>
      <h1 class="display">${tx('אֵיזֶה שָׁבוּעַ יֵשׁ לָנוּ?')}</h1>
      <div class="pf-sec"><h2>🏃 ${tx('בְּאֵילוּ יָמִים עָמוּס?')}</h2><p class="pf-sub">${tx('חוּג, אוֹרְחִים, יוֹם אָרֹךְ – בַּיָּמִים הָאֵלֶּה אֵין תִּזְכֹּרֶת.')}</p>
        <div class="pl-days">${DAYS.map((d, k) => { const b = P.busy.includes(k); return `<button class="pl-d ${b ? 'busy' : ''}" data-k="${k}" aria-pressed="${b}"><b>${tx(d)}</b><small>${b ? '🏃 ' + tx('עָמוּס') : '✓'}</small></button>`; }).join('')}</div></div>
      <div class="pf-sec"><h2>🎯 ${tx('כַּמָּה יָמִים בַּשָּׁבוּעַ מְשַׂחֲקִים?')}</h2>
        <div class="pl-chips">${GOALS.map(g => `<button class="pl-g ${P.goal === g ? 'on' : ''}" data-g="${g}" ${g > free ? 'disabled' : ''}>${g}</button>`).join('')}</div></div>
      <div class="pf-sec"><h2>⏱️ ${tx('כַּמָּה דַּקּוֹת כָּל פַּעַם?')}</h2>
        <div class="pl-chips">${MINS.map(m => `<button class="pl-m ${P.mins === m ? 'on' : ''}" data-m="${m}">${m}</button>`).join('')}</div></div>
      <p class="pl-prize">🎟️ ${tx('עֲמַדְתֶּם בַּיַּעַד הַשְּׁבוּעִי? עוֹד')} ${ticketsText(WEEK_TICKETS)} ${tx('בּוֹנוּס!')}</p>`;
  }
  function planSumHTML(P) {
    const a = anchorOf(P.at);
    return `<div class="pl-sum">
      <div><span>${a.e}</span><b>${tx(a.t)}</b><bdi dir="ltr">${planTime(P, P.at)}</bdi></div>
      <div><span>🎯</span><b>${P.goal} ${tx('יָמִים בַּשָּׁבוּעַ')}</b><small>${minutesText(P.mins)} ${tx('כָּל פַּעַם')}</small></div>
      ${P.busy.length ? `<div><span>🏃</span><b>${tx('יָמִים עֲמוּסִים:')}</b><small>${P.busy.map(k => tx(DAYS[k])).join(', ')}</small></div>` : ''}
      <div><span>🔔</span><b>${helper()} ${tx(helperF() ? 'תְּקַבֵּל תִּזְכֹּרֶת' : 'יְקַבֵּל תִּזְכֹּרֶת')}</b><small>${tx('רַק אִם עוֹד לֹא שִׂחַקְתָּ')}</small></div></div>`;
  }
  function wirePlan(P, redraw) {
    const K = KIDS();
    app.querySelectorAll('.pl-pick').forEach(b => b.onclick = () => { P.at = b.dataset.a; sound('pop'); redraw(); if (K) kNarrate(anchorOf(P.at).t); });
    app.querySelectorAll('.pl-t').forEach(b => b.onclick = () => {
      const t = shiftTime(planTime(P, P.at), +b.dataset.d); P.times[P.at] = t; P._times = true;
      if (SET.planTimes && SET.planTimes[P.at]) SET = { ...SET, planTimes: { ...SET.planTimes, [P.at]: t } };
      sound('tap'); redraw();
    });
    app.querySelectorAll('.pl-d').forEach(b => b.onclick = () => {
      const k = +b.dataset.k, j = P.busy.indexOf(k);
      if (j >= 0) P.busy.splice(j, 1); else if (freeDays(P) > 1) P.busy.push(k); else return;
      fixGoal(P); sound(j >= 0 ? 'tap' : 'pop'); redraw();
    });
    app.querySelectorAll('.pl-g').forEach(b => b.onclick = () => { P.goal = +b.dataset.g; sound('pop'); redraw(); if (K) kNarrate(`${P.goal} יָמִים בַּשָּׁבוּעַ`); });
    app.querySelectorAll('.pl-m').forEach(b => b.onclick = () => { P.mins = +b.dataset.m; sound('pop'); redraw(); });
  }
  function planSave(P) {
    const fresh = !S.plan, C0 = fixGoal({ v: 1, at: P.at, times: { ...(P.times || {}) }, busy: [...P.busy].sort(), goal: P.goal, mins: P.mins, made: todayStr() });
    S.plan = C0; S.planSeenPrev = (S.planPrev || {}).key || ''; save();
    const a = anchorOf(C0.at), time = planTime(C0, C0.at), busy = C0.busy.map(k => DAYS_P[k]).join(', ');
    store.log('plan_set', { at: a.p, time, goal: C0.goal, mins: C0.mins, busy, edit: !fresh });
    store.notify('plan_set', { at: a.p, e: a.e, time, goal: C0.goal, mins: C0.mins, busy });
    if (P._times && store.saveChildSettings) {   // השעה שכיוונו יחד – גם בהגדרות (שם ההורה יכול לשנות אותה מרחוק, ומשם השרת שולח)
      const pt = { ...(SET.planTimes || {}), [C0.at]: time }; SET = { ...SET, planTimes: pt };
      store.saveChildSettings({ planTimes: pt }).catch(() => {});
    }
  }
  /** המתכנן לבד (ילד שכבר משחק / שינוי): מתי ← איזה שבוע ← לוחצים ידיים */
  /** opts.dots = {before, total} – כשזה חלק מ"בונים יחד" (אותה שורת נקודות); opts.back – "חֲזָרָה" בצעד הראשון חוזר למסך הקודם */
  function showPlan(done, opts = {}) {
    const K = KIDS(), P = S.plan ? JSON.parse(JSON.stringify(S.plan)) : newPlan(BIG());
    P.times = P.times || {}; P.busy = P.busy || [];
    const STEPS = ['when', 'goal', 'promise'], hands = { kid: false, adult: false };
    let i = 0, saved = false;
    screen = 'plan'; closeOverlay(); setTab(null); kgEl.classList.remove('onhub'); kgEl.classList.add('bare'); audio.music('story'); keyHandler = null;
    const leave = () => { kgEl.classList.remove('bare', 'onhub'); if (done) done(); else goHome(); };
    const render = () => {
      if (destroyed || screen !== 'plan') return;
      const D = opts.dots || { before: 0, total: STEPS.length }, cur = D.before + i;
      const st = STEPS[i], dots = `<div class="pf-dots">${Array.from({ length: D.total }, (_, j) => `<i class="${j < cur ? 'ok' : j === cur ? 'on' : ''}"></i>`).join('')}</div>`;
      const body = st === 'when' ? planWhenHTML(P) : st === 'goal' ? planGoalHTML(P)
        : `<div class="pf-ptag plan">🤝 ${tx('הַהַבְטָחָה שֶׁלָּנוּ')}</div><h1 class="display">${tx('סוֹגְרִים יַחַד?')}</h1>${planSumHTML(P)}
          <p class="pf-sub">${tx('כָּל אֶחָד לוֹחֵץ עַל הַיָּד שֶׁלּוֹ:')}</p>
          <div class="pl-hands"><button class="pl-h ${hands.kid ? 'on' : ''}" id="plKid"><span>✋</span><b>${tx('{name}')}</b></button><button class="pl-h ${hands.adult ? 'on' : ''}" id="plAdult"><span>✋</span><b>${helper()}</b></button></div>
          ${saved ? `<div class="pl-deal">🤝 ${tx('סָגַרְנוּ!')}</div>` : ''}`;
      app.innerHTML = `<div class="pf"><div class="pf-card plan">${dots}${body}
        <div class="row" style="justify-content:center">${saved ? '' : `<button class="btn ghost" id="pfBack">${tx(i || opts.back ? 'חֲזָרָה' : 'לֹא עַכְשָׁו')}</button>`}${st === 'promise' ? '' : `<button class="btn go big" id="pfNext">${tx('הָלְאָה')}</button>`}</div></div></div>`;
      window.scrollTo(0, 0);
      wirePlan(P, render);
      if ($('#pfNext')) $('#pfNext').onclick = () => { sound('page'); i++; render(); if (K) kNarrate(i === 1 ? 'בְּאֵילוּ יָמִים עָמוּס? וְכַמָּה יָמִים בַּשָּׁבוּעַ נְשַׂחֵק?' : 'סוֹגְרִים יַחַד? כָּל אֶחָד לוֹחֵץ עַל הַיָּד שֶׁלּוֹ.'); };
      if ($('#pfBack')) $('#pfBack').onclick = () => { sound('tap'); if (!i) { if (opts.back) { screen = 'profile'; opts.back(); } else leave(); return; } i--; render(); };
      const hand = (k, el) => { if (saved) return; hands[k] = true; sound('pop'); bump(el); el.classList.add('on');
        if (hands.kid && hands.adult) { saved = true; planSave(P); sound('levelup'); confetti(60); render(); if (K) kNarrate('סָגַרְנוּ! נִתְרָאֶה בַּזְּמַן שֶׁבְּחַרְתֶּם.'); setTimeout(() => { if (screen === 'plan') leave(); }, 2200); } };
      if ($('#plKid')) $('#plKid').onclick = () => hand('kid', $('#plKid'));
      if ($('#plAdult')) $('#plAdult').onclick = () => hand('adult', $('#plAdult'));
    };
    render();
    if (K) kNarrate(`מָתַי נְשַׂחֵק? בְּחַר יַחַד עִם ${helper()} רֶגַע קָבוּעַ בַּיּוֹם.`);
  }
  /** שורה בבית: היום + השבוע. בלי תוכנית – הזמנה לקבוע יחד */
  function planRowHTML() {
    if (!S.tutorialDone) return '';
    if (!S.plan) return pfOf(S) ? `<button class="quest hot" id="qPlan"><span class="qi"><span class="qe">📅</span></span>
        <span class="qb"><b>${tx('מָתַי מְשַׂחֲקִים?')}</b><span class="small" style="color:#ffe7a6">${tx('קוֹבְעִים יַחַד עִם')} ${helper()} – ${tx('וּמְקַבְּלִים בּוֹנוּס כְּשֶׁעוֹמְדִים בַּיַּעַד')}</span></span>
        <span class="qr">${icon('ticket')}</span></button>` : '';
    const w = weekState(S, nowParts()), a = anchorOf(S.plan.at);
    return `<button class="quest ${w.reached ? 'done' : w.played ? '' : 'hot'}" id="qPlan"><span class="qi"><span class="qe">📅</span></span>
        <span class="qb"><b>${tx('הַזְּמַן שֶׁלָּנוּ:')} ${w.played ? tx('שִׂחַקְנוּ הַיּוֹם ✓') : w.busyToday ? tx('הַיּוֹם יוֹם עָמוּס') : `${a.e} ${tx(a.t)}`}</b>
        <span class="week">${Array.from({ length: w.goal }, (_, k) => `<i class="${k < w.done ? 'on' : ''}"></i>`).join('')}</span></span>
        <span class="qr">${w.reached ? icon('check') : `<b class="pl-n">${w.done}/${w.goal}</b>`}</span></button>`;
  }
  /** חלון: השבוע שלנו (ימים ששיחקנו / עמוסים / היום) + לשנות */
  function planInfo() {
    const P = S.plan, np = nowParts(), w = weekState(S, np), a = anchorOf(P.at);
    const iso0 = new Date(w.key + 'T12:00:00Z');
    const cells = DAYS_SHORT.map((d, k) => { const x = new Date(iso0); x.setUTCDate(x.getUTCDate() + k); const iso = x.toISOString().slice(0, 10);
      const st = w.days.includes(iso) ? 'ok' : P.busy.includes(k) ? 'busy' : k < np.dow ? 'miss' : '';
      return `<span class="pl-c ${st} ${k === np.dow ? 'today' : ''}"><b>${d}</b><i>${st === 'ok' ? '✓' : st === 'busy' ? '🏃' : st === 'miss' ? '·' : ''}</i></span>`; }).join('');
    const line = w.reached ? 'עֲמַדְתֶּם בַּיַּעַד הַשָּׁבוּעַ! 🏆' : `${'הַשָּׁבוּעַ'} ${w.done} ${'מִתּוֹךְ'} ${w.goal}. ${'עוֹד'} ${w.need} – ${'וּמְקַבְּלִים'} ${WEEK_TICKETS} ${'כַּרְטִיסִים בּוֹנוּס'}.`;
    if (KIDS()) kNarrate(line);
    overlay(`<div class="modal reveal pl-pop"><h2 class="display">📅 ${tx('הַזְּמַן שֶׁלָּנוּ')}</h2>
      <div class="pl-when">${a.e} <b>${tx(a.t)}</b> <bdi dir="ltr">${planTime(P, P.at)}</bdi> · ${minutesText(P.mins)}</div>
      <div class="pl-wk">${cells}</div><p class="story">${tx(line)}</p>
      <div class="row" style="justify-content:center"><button class="btn ghost" id="plEdit">✏️ ${tx('לְשַׁנּוֹת יַחַד')}</button><button class="btn go" id="plOk">${tx('סָגוּר')}</button></div></div>`);
    $('#plOk').onclick = closeOverlay;
    $('#plEdit').onclick = () => { closeOverlay(); showPlan(); };
  }
  /** במסך "נגמרו הדפים": מה מחר */
  function planTmrHTML() {
    if (!S.plan) return '';
    const P = S.plan, dow = (nowParts().dow + 1) % 7, a = anchorOf(P.at), busy = P.busy.includes(dow);
    return `<div class="pl-tmr"><span class="pe">📅</span><div><b>${tx('מָחָר')} (${tx(DAYS[dow])}):</b> ${busy ? tx('יוֹם עָמוּס – גַּם 3 דַּקּוֹת נֶחְשָׁבוֹת') : `${a.e} ${tx(a.t)} <bdi dir="ltr">${planTime(P, P.at)}</bdi>`}</div>
      <button class="btn ghost" id="plChange">${tx('לְשַׁנּוֹת')}</button></div>`;
  }
  /** רגעים בבית: הזמנה לקבוע (פעם ביום), ו"שָׁבוּעַ חָדָשׁ" עם התוצאה של השבוע שעבר */
  function planMoment() {
    if (!S.plan) {
      if (!pfOf(S) || daysSince(S.planLater) < ASK_EVERY || !S.done.length) return Promise.resolve(false);
      return new Promise(res => {
        overlay(`<div class="modal reveal pl-pop"><div class="rv-new">📅 ${tx('חָדָשׁ!')}</div><div class="rv-art">${bigE('⏰')}</div>
          <h2 class="display">${tx('מָתַי מְשַׂחֲקִים?')}</h2>
          <p class="story">${tx('קְרָא לְ')}${helper()}${tx('. קוֹבְעִים יַחַד רֶגַע קָבוּעַ בַּיּוֹם וְכַמָּה יָמִים בַּשָּׁבוּעַ – וְכָל שָׁבוּעַ שֶׁעוֹמְדִים בַּיַּעַד:')} ${ticketsText(WEEK_TICKETS)} ${tx('בּוֹנוּס!')}</p>
          <div class="row" style="justify-content:center"><button class="btn ghost" id="plLater">${tx('אַחַר כָּךְ')}</button><button class="btn go big pulse" id="plGo">${tx('בּוֹאוּ נִקְבַּע!')}</button></div></div>`);
        sound('magic'); if (KIDS()) kNarrate(`מָתַי מְשַׂחֲקִים? קְרָא לְ${plain(SET.helperName || 'אַבָּא')} וְנִקְבַּע יַחַד.`);
        store.log('plan_invite', {});
        $('#plGo').onclick = () => { closeOverlay(); res(true); showPlan(); };
        $('#plLater').onclick = () => { S.planLater = todayStr(); save(); closeOverlay(); res(false); };
      });
    }
    const pv = S.planPrev;
    if (!pv || S.planSeenPrev === pv.key) return Promise.resolve(false);
    S.planSeenPrev = pv.key; save();
    const ok = pv.done >= pv.goal, line = ok ? `בַּשָּׁבוּעַ שֶׁעָבַר שִׂחַקְתֶּם ${pv.done} מִתּוֹךְ ${pv.goal} – עֲמַדְתֶּם בַּיַּעַד! מַמְשִׁיכִים כָּכָה?`
      : `בַּשָּׁבוּעַ שֶׁעָבַר שִׂחַקְתֶּם ${pv.done} מִתּוֹךְ ${pv.goal}. אוּלַי לְשַׁנּוֹת אֶת הַזְּמַן? אֶפְשָׁר לִקְבֹּעַ יַחַד מֵחָדָשׁ.`;
    if (KIDS()) kNarrate(line);
    return new Promise(res => {
      overlay(`<div class="modal reveal pl-pop"><div class="rv-new">${tx('שָׁבוּעַ חָדָשׁ!')}</div><div class="rv-art">${bigE(ok ? '🏆' : '📅')}</div>
        <p class="story">${tx(line)}</p>${planSumHTML(S.plan)}
        <div class="row" style="justify-content:center"><button class="btn ghost" id="plEdit">✏️ ${tx('מְשַׁנִּים יַחַד')}</button><button class="btn go big" id="plKeep">${tx('מַמְשִׁיכִים ✓')}</button></div></div>`);
      $('#plKeep').onclick = () => { closeOverlay(); res(true); };
      $('#plEdit').onclick = () => { closeOverlay(); res(true); showPlan(); };
    });
  }

  /* ---- 🔥 הרצף + 🛡️ מגן רצף ---- */
  function showStreak() {
    const n = S.streak.count, wk = n % 7 || (n ? 7 : 0), sh = S.shields || 0;
    overlay(`<div class="reveal streak-pop"><div class="rv-art">${icon('flame')}</div>
      <h2 class="display">${n === 1 ? tx('יוֹם רִאשׁוֹן בָּרֶצֶף') : `${n} ${tx('יָמִים בָּרֶצֶף')}`}</h2>
      <div class="week big">${Array.from({ length: 7 }, (_, k) => `<i class="${k < wk ? 'on' : ''}"></i>`).join('')}</div>
      <p class="story">${tx('כָּל יוֹם שֶׁמַּצִּילִים דַּף – הָאֵשׁ גְּדֵלָה. 3 יָמִים = כַּרְטִיס, 7 יָמִים = 2 כַּרְטִיסִים!')}</p>
      ${has('shield') ? `<div class="shields"><div class="sh-row">${Array.from({ length: SHIELD_MAX }, (_, k) => `<span class="${k < sh ? 'on' : ''}">🛡️</span>`).join('')}</div>
        <p class="small">${tx('מָגֵן שׁוֹמֵר עַל הָרֶצֶף אִם מְפַסְפְסִים יוֹם. אֶפְשָׁר לְהַחְזִיק עַד')} ${SHIELD_MAX}.</p>
        ${sh >= SHIELD_MAX ? `<span class="hint">${icon('check')}<span>${tx('יֵשׁ לְךָ מַקְסִימוּם מְגִנִּים')}</span></span>`
          : `<button class="btn gold" id="shBuy" ${S.coins < SHIELD_PRICE ? 'disabled' : ''}>🛡️ ${tx('לִקְנוֹת מָגֵן')} · ${SHIELD_PRICE} ${icon('coin')}</button>`}</div>` : ''}
      <div class="row" style="justify-content:center"><button class="btn go" id="stClose">${tx('סָגוּר')}</button></div></div>`);
    $('#stClose').onclick = closeOverlay;
    if ($('#shBuy')) $('#shBuy').onclick = () => {
      if (S.coins < SHIELD_PRICE || (S.shields || 0) >= SHIELD_MAX) return;
      S.coins -= SHIELD_PRICE; S.shields = (S.shields || 0) + 1; save(); refreshBar(); sound('win'); confetti(20);
      store.log('shield_buy', { price: SHIELD_PRICE }); showStreak();
    };
  }

  /* ---- 🏅 תגים ---- */
  function badgeStats() {
    const P = pr();
    return { pages: epsDone(), heroes: heroesDoneN(), perfect: Object.entries(S.stars || {}).filter(([id, v]) => v >= 3 && !isFree(id)).length,
      heroesAll: heroesOf('history').length, wins: (S.arena || {}).wins || 0, streak: Math.max(S.streak.count, S.bestStreak || 0), letters: S.letters || 0, mathLevel: P.level,
      golden: S.goldenCount || 0, joint: (S.jointDone || []).length, owl: owlStage((S.owl || {}).words || 0), league: (S.league || {}).tier || 0 };
  }
  // תגים: בגן מסתירים תגים שאי אפשר להשיג שם (מכתבים, רמת חשבון, ליגות), ולבת – שם בלשון נקבה
  const badgeList = () => KIDS() ? BADGES.filter(b => !b.noKids) : BADGES;
  const bName = b => GIRL() ? ((KIDS() && b.kf) || b.f || (KIDS() && b.k) || b.name) : ((KIDS() && b.k) || b.name);
  const bDesc = b => (KIDS() && b.kd) || b.desc;
  function checkBadges(silent) {
    S.badges = S.badges || {};
    const x = badgeStats(), got = badgeList().filter(b => !S.badges[b.id] && b.test(x));
    if (!got.length) return [];
    got.forEach(b => { S.badges[b.id] = todayStr(); store.log('badge', { badge: b.id }); });
    save();
    if (has('badges') && !silent) { got.forEach((b, i) => setTimeout(() => toast({ e: b.e, name: bName(b) }), 500 + i * 2700)); markNew('cards'); }
    return got;
  }
  function toast(b, label = 'תָּג חָדָשׁ!', quiet = false) {
    if (destroyed) return;
    if (KIDS() && !quiet && Date.now() - kLastAt > 1500) kNarrate(`${label ? tx(label) + ' ' : ''}${tx(b.name)}`);
    const t = document.createElement('div'); t.className = 'btoast';
    t.innerHTML = `<span class="be">${b.e}</span><span class="bt"><small>${tx(label)}</small><b>${tx(b.name)}</b></span>`;
    kgEl.appendChild(t); sound('star', 2);
    setTimeout(() => t.classList.add('out'), 2500); setTimeout(() => t.remove(), 3000);
  }

  /* ---- 🥉 ליגות: בסוף כל שבוע – 3 המקומות הראשונים בטבלה עולים ליגה. לא יורדים אף פעם ---- */
  function checkWeek() {
    const w = S.arena && S.arena.week;
    if (!w || w.key === weekKeyNow()) return;
    if (has('league') && w.games) {
      S.league = { tier: 0, ...(S.league || {}) };
      const rank = w.lastRank || 9, from = S.league.tier;
      if (rank <= 3 && from < LEAGUES.length - 1) {
        S.league.tier++; (S.notes = S.notes || []).push({ t: 'league', from, to: S.league.tier, rank });
        store.log('league_up', { to: S.league.tier, rank });
      }
    }
    ensureWeek(S); save();
  }
  async function showNote(n) {
    if (n.t === 'plan_goal') {   // 📅 עמדו ביעד השבועי שקבעו יחד
      sound('cheer'); confetti(80); awardTickets(WEEK_TICKETS, 'plan_goal', true); addCoins(C(30), $('#coinsPill'));
      if (KIDS()) kNarrate(`עֲמַדְתֶּם בַּיַּעַד! ${n.done} יָמִים הַשָּׁבוּעַ. ${WEEK_TICKETS} כַּרְטִיסִים בּוֹנוּס!`);
      await popup(`<div class="reveal"><div class="rv-new">📅 ${tx('הַזְּמַן שֶׁלָּנוּ')}</div><div class="rv-art">${bigE('🏆')}</div>
        <h2 class="display">${tx('עֲמַדְתֶּם בַּיַּעַד הַשְּׁבוּעִי!')}</h2>
        <p class="story">${n.done} ${tx('יָמִים מִתּוֹךְ')} ${n.goal}. ${tx('פְּרָס:')} ${ticketsText(WEEK_TICKETS)} 🎟️ + ${plus(C(30))} ${icon('coin')}</p>
        <p class="small">${helper()} ${tx(helperF() ? 'קִבְּלָה' : 'קִבֵּל')} ${tx('הוֹדָעָה בַּטֶּלֶפוֹן 📱')}</p></div>`, tx('יֵשׁ!'));
      return;
    }
    if (n.t === 'league') {
      const lg = LEAGUES[n.to]; sound('cheer'); confetti(70); addCoins(C(50), $('#coinsPill')); const sp = grantSpin('league');
      await popup(`<div class="reveal"><div class="rv-new">${tx('שָׁבוּעַ חָדָשׁ!')}</div><div class="rv-art">${bigE(lg.e)}</div>
        <h2 class="display">${tx('עָלִיתָ לְלִיגַת')} ${tx(lg.name)}!</h2>
        <p class="story">${tx('בַּשָּׁבוּעַ שֶׁעָבַר סִיַּמְתָּ בְּמָקוֹם')} ${n.rank} ${tx('בַּטַּבְלָה. פְּרָס:')} ${plus(C(50))} ${icon('coin')}${sp ? ` + 🎡 ${tx('סִבּוּב')}` : ''}</p></div>`, tx('יֵשׁ!'));
      checkBadges();
    }
  }
  const leagueTag = () => has('league') && S.league ? `${LEAGUES[S.league.tier].e} ${tx('לִיגַת')} ${tx(LEAGUES[S.league.tier].name)}` : '';

  /** רגעים בכניסה לבית: הודעות, מתנה יומית, ינשוף שגדל, הפתעה חדשה – אחד אחרי השני, אף פעם לא באמצע משהו */
  let momentBusy = false;
  async function homeMoments() {
    if (momentBusy || tour || !S.tutorialDone || overlayOpen() || screen !== 'worlds' || destroyed) return;
    momentBusy = true; let shown = false, cnt = 0;
    const here = () => screen === 'worlds' && !destroyed;
    const room = () => here() && cnt < 2;   // לכל היותר 2 חלונות בכל כניסה לבית – השאר מחכים לפעם הבאה, כדי שהילד יוכל פשוט לשחק
    try {
      checkWeek();
      if (await jointCheck()) { shown = true; cnt++; }
      if (await labCheck()) { shown = true; cnt++; }
      if (await paperCheck()) { shown = true; cnt++; }
      if (await tmrMoment()) { shown = true; cnt++; }
      const notes = (S.notes || []).splice(0); if (notes.length) save();
      for (const n of notes) { await showNote(n); shown = true; cnt++; }
      if (room() && await profileInvite()) return;   // 🎨 בונים יחד את המשחק (ילדים שכבר משחקים)
      if (room()) { const r = await planMoment(); if (!here()) return; if (r) { shown = true; cnt++; } }   // 📅 מתי משחקים / שבוע חדש
      if (room() && await worldsMoment()) return;   // עולם חדש – לפני כל השאר (קורה פעם אחת)
      if (room() && await loreNews()) { shown = true; cnt++; }   // 🖋️ המוחק מוחק את כל הידע (פעם אחת)
      if (room() && await featherMoment()) { shown = true; cnt++; }
      if (room() && await nudgePay()) { shown = true; cnt++; }
      if (room() && await nudgeMoment()) { if (!here()) return; shown = true; cnt++; }
      if (room() && giftDue()) { await openGift(false); shown = true; cnt++; }
      if (room() && await roadMoment()) { shown = true; cnt++; }
      const st = S.owl ? S.owl.stage || 0 : 0;
      if (room()) { await owlMoment(); if (S.owl && (S.owl.stage || 0) !== st) { shown = true; cnt++; } }
      const before = Object.keys(S.feat || {}).length;
      if (room() && await revealNext()) return;
      if (Object.keys(S.feat || {}).length !== before) shown = true;
      if (shown && here() && !overlayOpen()) showWorlds(true);   // מציירים שוב – כדי שמה שנפתח יופיע בבית
    } finally { momentBusy = false; }
  }

  /* ---------------- 🖋️ סיפור המסגרת: המוחק מוחק את כל מה שבני האדם למדו (lib/game/lore.js) ----------------
     חדשות מיובל (פעם אחת), נוצה שחורה בכל עולם (עם רמז על המוחק), שורה בראש כל מפה, ומשפט בכניסה הראשונה לכל תחנה */
  const loreWorlds = () => FEATHER_WORLDS.filter(w => openWorlds().includes(w));
  const featherRow = () => { const Lr = loreState(S), gold = loreFinale(S);
    return `<div class="fth-row">${loreWorlds().map(w => { const wd = WORLDS.find(x => x.id === w), got = Lr.f[w];
      return `<span class="fth ${got ? 'got' : ''} ${got && gold ? 'gold' : ''}" title="${tx(wd.title)}"><i>🪶</i><small>${wd.e}</small></span>`; }).join('')}</div>`; };
  function loreNews() {
    const Lr = loreState(S);
    if (Lr.news || !S.done.includes(LEVELS.history[0].id) || !(S.seenWorlds || []).some(w => w !== 'history')) return Promise.resolve(false);
    Lr.news = 1; save(); store.log('lore_news', {});
    const after = loreFinale(S);
    return new Promise(res => {
      if (KIDS()) {
        overlay(`<div class="modal lore-news kid"><div class="ln-art">📖🔤🔢</div><h2 class="display">${tx('חֲדָשׁוֹת!')}</h2>${featherRow()}
          <div class="row" style="justify-content:center"><button class="btn go big" id="lnOk">${tx('יַאלְלָה!')}</button></div></div>`);
        sound('magic'); if (kLocked) kNarrate(NEWS_KID.join(' '));   // לפני ▶ נשמר רק משפט אחד – אז שומרים את כולם יחד
        else NEWS_KID.reduce((pr, l) => pr.then(() => (!destroyed && $('#lnOk') ? kNarrate(l) : null)), Promise.resolve());
        $('#lnOk').onclick = () => { closeOverlay(); res(true); };
        return;
      }
      const page = n => {
        const lines = n === 1 ? (after ? NEWS.p1After : NEWS.p1) : (after ? NEWS.p2After : NEWS.p2);
        overlay(`<div class="modal lore-news"><div class="ln-head"><img class="ln-yuval" src="/guide/yuval.jpg" alt=""><div><small>📰 ${tx('מִבְזָק')}</small><h2 class="display">${tx(NEWS.title)}</h2></div></div>
          ${n === 1 ? '<div class="ln-art">⭐ 🐟 🗺️ 🔢 🔤</div>' : ''}
          <div class="story ln-lines">${lines.map(l => `<p>${tx(l)}</p>`).join('')}</div>
          ${n === 2 ? featherRow() : ''}
          <div class="row" style="justify-content:center"><button class="btn go big" id="lnOk">${tx(n === 1 ? 'מָה עוֹשִׂים?' : 'מוּכָן!')}</button></div></div>`);
        $('#lnOk').onclick = () => { if (n === 1) { sound('page'); page(2); } else { closeOverlay(); sound('cheer'); res(true); } };
      };
      sound('magic'); page(1);
    });
  }
  /** 🪶 נוצה שחורה: אחרי פרק חדש בעולם שעוד לא מצאו בו נוצה (S.lore.pend) */
  function featherMoment() {
    const Lr = loreState(S), w = Lr.pend;
    if (!w) return Promise.resolve(false);
    delete Lr.pend;
    const wd = WORLDS.find(x => x.id === w);
    if (Lr.f[w] || !wd) { save(); return Promise.resolve(false); }
    const n = feathersFound(S); Lr.f[w] = n + 1;
    const all = loreWorlds().every(x => Lr.f[x]), K = KIDS(), after = loreFinale(S), coins = C(60);
    addCoins(coins, $('#coinsPill')); const sp = all && grantSpin('feathers'); save();
    store.log('feather', { world: w, n: n + 1, all });
    const clue = CLUES[Math.min(n, CLUES.length - 1)];
    return new Promise(res => {
      overlay(`<div class="modal reveal fth-pop ${after ? 'gold' : ''}"><div class="rv-new">🪶 ${n + 1}/${loreWorlds().length}</div>
        <div class="fth-big">🪶</div>
        <h2 class="display">${tx(after ? FEATHER.titleAfter : FEATHER.title)}</h2>
        <p class="fth-where">${tx(FEATHER.where)} <b>${wd.e} ${tx(wd.title)}</b></p>
        ${K ? '' : `<div class="fth-note">📜 ${tx(clue)}${all ? `<p class="fth-end">${tx(after ? CLUES_END_AFTER : CLUES_END)}</p>` : ''}</div>`}
        ${featherRow()}
        <div class="fth-prize">${plus(coins)} ${icon('coin')}${sp ? ` &nbsp; 🎡 ${plus(1)}` : ''}</div>
        <div class="row" style="justify-content:center"><button class="btn go big" id="fthOk">${tx('יֵשׁ!')}</button></div></div>`);
      sound('chest'); confetti(all ? 80 : 40); if (K) kNarrate(all ? FEATHER.kidAll : FEATHER.kid);
      $('#fthOk').onclick = () => { closeOverlay(); res(true); };
    });
  }

  /* ---------------- 🎨 "בּוֹנִים יַחַד אֶת הַמִּשְׂחָק": אונבורדינג משותף להורה ולילד (lib/game/profile.js) ----------------
     הילד בוחר נושאים, איך כיף לו לשחק ועל מה הוא רוצה לזכות; ההורה – מה לחזק עכשיו.
     מזה נגזרים: סדר העולמות והעולם הראשון, ההצעות של יובל, הפרסים בגלגל, אילו הפתעות נפתחות מוקדם, וסדר התחנות בחדר האימונים */
  const pfName = s => tx(String(s).replace(/\{helper\}/g, SET.helperName || 'אַבָּא').replace(/\{name\}/g, S.name || 'שׁוֹמֵר'));
  const INTAKE_FOCUS = { 'קריאה': 'reading', 'הבנת הנקרא': 'reading', 'כתיבה': 'writing', 'חשבון': 'math' };
  const pfTopics = () => pfTopicsFor(BIG()).filter(t => !t.world || openWorlds().includes(t.world));
  function showProfile(done) {
    const K = KIDS(), old = pfOf(S), it = (child && child.intake) || {};
    // 🧩 אם ההורה כבר מילא את "התמונה של הילד" באזור ההורים – מה לחזק מסומן מראש לפי התמונה
    const dg = SET.diagFocus && SET.diagFocus.at ? SET.diagFocus : null;   // רק מה שנגזר מהשאלון – התשובות עצמן לא מגיעות למשחק
    let rec = dg ? [...((K ? dg.focusKid : dg.focus) || [])] : [];
    if (!rec.length && !K) rec = [...new Set((profileOf().challenges || it.challenges || []).map(k => INTAKE_FOCUS[k]).filter(Boolean))].slice(0, 2);
    const sel = old ? { topics: [...old.topics], styles: [...old.styles], prizes: [...old.prizes], focus: [...old.focus] }
      : { topics: [], styles: [], prizes: [], focus: [...rec] };
    const focusOpts = K ? PF_FOCUS_KID : PF_FOCUS;
    const STEPS = [
      { id: 'intro' },
      { id: 'topics', key: 'topics', max: 3, opts: pfTopics(), q: PF.topics, sub: PF.topicsSub },
      { id: 'styles', key: 'styles', max: 2, opts: PF_STYLES, q: PF.styles, sub: PF.stylesSub },
      // 🎁 "על מה הכי בא לך לזכות?" הוסר – הפרסים נקבעים ממילא יחד בשלב העסקה (הבא)
      { id: 'deal' },   // 🤝 העסקה שלנו: ההורה והילד קובעים יחד כמה שווה כרטיס ועל אילו פרסים חוסכים
      // מה לחזק – לא שואלים כאן שוב: זה נגזר מהשאלון של ההורה ("התמונה של הילד") ונקבע באזור ההורים
      { id: 'done' },
    ];
    // 🤝 העסקה: מתחילים ממה שכבר נקבע (או מברירת המחדל), והכול נשמר בהגדרות הילד – אותן הגדרות שבאזור ההורים
    // מסך וקלפי כדורגל הם פרסים כמו כל השאר – באותה רשימה
    // בפעם הראשונה אף פרס לא מסומן – הילד וההורה בוחרים בעצמם. אם כבר נקבעה רשימה (כאן או באזור ההורים) – היא מסומנת
    const chosenBefore = Array.isArray(SET.rewards) && SET.rewards.length > 0;
    const deal = { list: rewardsOf(child, SET).map(r => ({ ...r, on: chosenBefore })), goal: chosenBefore ? S.goalReward || null : null };
    let i = 0;
    screen = 'profile'; closeOverlay(); setTab(null); kgEl.classList.remove('onhub'); kgEl.classList.add('bare'); audio.music('story');
    // 📅 בפעם הראשונה – אחרי העסקה קובעים יחד מתי משחקים, ורק אז "הַמִּשְׂחָק מוּכָן!" (אותה שורת נקודות לכל הדרך)
    const withPlan = !old && !S.plan, nDots = STEPS.length - 2 + (withPlan ? 3 : 0);
    const dots = () => `<div class="pf-dots">${Array.from({ length: nDots }, (_, j) => `<i class="${j + 1 < i ? 'ok' : j + 1 === i ? 'on' : ''}"></i>`).join('')}</div>`;
    const finish = () => {
      const fresh = !old;
      S.profile = { ...sel, at: todayStr(), v: 1 }; delete S.profileLater;
      saveDeal();
      const fav = topicWorlds(S.profile).find(w => openWorlds().includes(w) && worldHasNext(w));
      if (fav && (fresh || !S.lastWorld)) S.lastWorld = fav;   // 🗺️ העולם שהוא הכי אוהב – בבית, בכפתור הגדול
      save();
      const nm = (list, ids) => ids.map(x => { const o = list.find(q => q.id === x); return o ? pfName(o.name) : x; });
      store.log('profile_set', { topics: nm(pfTopicsFor(BIG()), sel.topics), styles: nm(PF_STYLES, sel.styles), prizes: nm(PF_PRIZES, sel.prizes), focus: nm(focusOpts, sel.focus), edit: !fresh });
      kgEl.classList.remove('bare', 'onhub'); sound('levelup'); confetti(60);
      if (done) done(); else goHome();
    };
    function saveDeal() {
      const rewards = rewardsToSave(deal.list.filter(r => r.on));
      S.goalReward = deal.goal && rewards.some(r => r.id === deal.goal) ? deal.goal : null;
      const patch = () => { const p = { rewards, rewardsV: 2 }, m = minutesPerTicket(child, p); return m ? { ...p, ticketMinutes: m } : p; };
      SET = { ...SET, ...patch() };
      store.log('rewards_set', { prizes: rewards.map(r => `${plain(itemTitle(r))} (${r.price})`), goal: plain(itemTitle(rewards.find(r => r.id === S.goalReward) || {}) || '') });
      (async () => {
        // פרס שהמשפחה כתבה בלי ניקוד – מנקדים (הילד קורא עם ניקוד)
        for (const r of rewards) if (!r.kind && r.title === plain(r.title)) {
          try { const res = await fetch('/api/nikud', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: r.title }) });
            if (res.ok) { const j = await res.json(); if (j.nikud) r.title = j.nikud; } } catch (e) {}
        }
        SET = { ...SET, ...patch() };
        if (store.saveChildSettings) await store.saveChildSettings(patch());
      })().catch(() => {});
    }
    function renderDeal() {
      app.innerHTML = `<div class="pf"><div class="pf-card deal">${dots()}
        <div class="pf-ptag deal">🤝 ${pfName(PF.dealTag)}</div>
        <h1 class="display">${tx(PF.deal)}</h1>
        <div class="pf-sec"><h2>🎟️ ${tx(PF.dealPrizes)}</h2><p class="pf-sub">${tx(PF.dealPrizesSub)}</p>
          <ol class="pf-how">${PF.dealHow.map((h, k) => `<li><i>${k + 1}</i><span>${tx(h)}</span></li>`).join('')}</ol>
          <div class="pf-count" id="pfCount"></div>
          <div class="pf-prz">${deal.list.map((r, j) => `<div class="pf-pz ${r.on ? 'on' : ''} ${deal.goal === r.id ? 'goal' : ''}" data-j="${j}">
            <button class="pz-main" data-j="${j}"><span class="pe">${r.e || '🎁'}</span>${r.kind ? '' : `<b>${tx(r.title)}</b>`}<i class="pf-ok">✓</i><span class="pz-pick">👆 ${tx(PF.dealPick)}</span></button>
            ${r.kind ? `<div class="pz-amt"><button class="pz-a" data-j="${j}" data-d="-1" aria-label="פחות">−</button><b class="pz-t">${tx(itemTitle(r))}</b><button class="pz-a" data-j="${j}" data-d="1" aria-label="יותר">+</button></div>` : ''}
            <div class="pz-price"><button class="pz-step" data-j="${j}" data-d="-1" aria-label="פחות">−</button><span class="pz-n">${r.price}</span> 🎟️<button class="pz-step" data-j="${j}" data-d="1" aria-label="יותר">+</button></div>
            <button class="pz-goal" data-j="${j}">🎯 ${tx(PF.dealGoal)}</button></div>`).join('')}</div>
          <div class="pf-add"><button class="pf-ico" id="pfIco" aria-label="${plain(PF.dealIcon)}">${deal.icon || '🎁'}</button><input id="pfAddT" maxlength="40" placeholder="${tx(PF.dealAddPh)}" aria-label="${plain(PF.dealAdd)}"><button class="btn" id="pfAdd">➕ ${tx(PF.dealAdd)}</button></div>
          <div class="pf-icons ${deal.icons ? 'open' : ''}" id="pfIcons"><small>${tx(PF.dealIcon)}</small><div>${REWARD_ICONS.map(e => `<button class="pf-ic ${e === (deal.icon || '🎁') ? 'on' : ''}" data-e="${e}">${e}</button>`).join('')}</div></div></div>
        <div class="row" style="justify-content:center"><button class="btn ghost" id="pfBack">${tx('חֲזָרָה')}</button><button class="btn go big" id="pfNext">${tx('הָלְאָה')}</button></div></div></div>`;
      const card = j => app.querySelector(`.pf-pz[data-j="${j}"]`);
      const paint = () => { deal.list.forEach((r, j) => { const c = card(j); if (!c) return; c.classList.toggle('on', r.on); c.classList.toggle('goal', deal.goal === r.id); c.querySelector('.pz-n').textContent = r.price;
        const t = c.querySelector('.pz-t'); if (t) t.innerHTML = tx(itemTitle(r)); });
        const n = deal.list.filter(r => r.on).length, cnt = $('#pfCount'), nx = $('#pfNext');
        if (cnt) { cnt.classList.toggle('none', !n); cnt.innerHTML = n ? `✓ ${tx(PF.dealChosen)}: <b>${n}</b>` : `👇 ${tx(PF.dealNone)}`; }
        if (nx) nx.classList.toggle('wait', !n); };
      setTimeout(paint, 0);
      // 📺⚽ כמה מקבלים (דקות / קלפים) – כמו שם הפרס, רק עם − / +
      app.querySelectorAll('.pz-a').forEach(b => b.onclick = () => { const r = deal.list[+b.dataset.j], A = AMOUNT[r.kind];
        r[A.key] = Math.min(A.max, Math.max(A.min, (+r[A.key] || A.min) + +b.dataset.d * A.step)); r.on = true; sound('tap'); paint(); });
      app.querySelectorAll('.pz-main').forEach(b => b.onclick = () => { const r = deal.list[+b.dataset.j]; r.on = !r.on; if (!r.on && deal.goal === r.id) deal.goal = null; sound(r.on ? 'pop' : 'tap'); paint(); if (r.on) { bump(card(b.dataset.j)); if (K) kNarrate(itemTitle(r)); } });
      app.querySelectorAll('.pz-step').forEach(b => b.onclick = () => { const r = deal.list[+b.dataset.j], d = +b.dataset.d, step = r.price + (d > 0 ? 0 : -1) >= 20 ? 5 : 1;
        r.price = Math.min(500, Math.max(1, r.price + d * step)); r.on = true; sound('tap'); paint(); });
      app.querySelectorAll('.pz-goal').forEach(b => b.onclick = () => { const r = deal.list[+b.dataset.j]; deal.goal = deal.goal === r.id ? null : r.id; r.on = true; sound(deal.goal ? 'magic' : 'tap'); paint(); if (deal.goal) { bump(card(b.dataset.j)); confetti(18); } });
      // 🖼️ אייקון לפרס החדש – כדי שגם מי שלא קורא יזהה. מנחשים לפי השם, ואפשר לבחור מהרשימה
      const setIcon = (e, picked) => { deal.icon = e; if (picked) deal.iconPicked = 1; $('#pfIco').textContent = e;
        app.querySelectorAll('.pf-ic').forEach(b => b.classList.toggle('on', b.dataset.e === e)); };
      $('#pfIco').onclick = () => { deal.icons = !deal.icons; $('#pfIcons').classList.toggle('open', deal.icons); sound('tap'); };
      app.querySelectorAll('.pf-ic').forEach(b => b.onclick = () => { setIcon(b.dataset.e, true); deal.icons = false; $('#pfIcons').classList.remove('open'); sound('pop'); bump($('#pfIco')); });
      $('#pfAddT').oninput = () => { if (deal.iconPicked) return; const g = guessIcon($('#pfAddT').value); setIcon(g || '🎁'); };
      const add = () => { const t = ($('#pfAddT').value || '').trim().slice(0, 40); if (!t) { $('#pfAddT').focus(); deal.icons = true; $('#pfIcons').classList.add('open'); return; }
        deal.list.push({ id: 'r' + Date.now().toString(36), e: deal.icon || guessIcon(t) || '🎁', title: t, price: 10, on: true });
        deal.icon = ''; deal.iconPicked = 0; deal.icons = false; sound('pop'); render(); const c = card(deal.list.length - 1); if (c) { bump(c); c.scrollIntoView({ block: 'center' }); } };
      $('#pfAdd').onclick = add; $('#pfAddT').onkeydown = e => { if (e.key === 'Enter') add(); };
      if (K && !deal.said) { deal.said = 1; kNarrate(pfKid('deal')); }
    }
    const render = () => {
      if (destroyed) return;
      const st = STEPS[i];
      if (st.id === 'deal') {
        renderDeal();
      } else if (st.id === 'intro') {
        app.innerHTML = `<div class="pf"><div class="pf-card intro">
          <div class="pf-pair"><span class="pf-av">${keeperSVG(S.equipped, { look: S.look })}</span><span class="pf-plus">🤝</span><span class="pf-big">${K ? '👨‍👧' : '🧑'}</span></div>
          <h1 class="display">${pfName(PF.title)}</h1>
          <p class="story">${pfName(PF.intro)}</p>
          <div class="pf-preview">${pfTopics().map(t => `<span>${t.e}</span>`).join('')}<span>⚡</span><span>🎡</span><span>🎟️</span></div>
          <div class="row" style="justify-content:center">${old ? `<button class="btn ghost" id="pfBack">${tx('לֹא עַכְשָׁו')}</button>` : ''}<button class="btn go big pulse" id="pfNext">${tx('בּוֹאוּ נַתְחִיל!')}</button></div></div></div>`;
        if (K) kNarrate(pfKid('intro'));
      } else if (st.id === 'done') {
        const fav = topicWorlds(sel).find(w => openWorlds().includes(w)), wd = fav && WORLDS.find(x => x.id === fav);
        const g = deal.list.find(r => r.on && r.id === deal.goal);
        app.innerHTML = `<div class="pf"><div class="pf-card done">
          <div class="pf-burst">✨</div>
          <h1 class="display">${pfName(PF.done)}</h1>
          ${wd ? `<div class="pf-first"><span class="art">${worldArt(wd.id)}</span><div><small>${tx(PF.doneFirst)}</small><b>${wd.e} ${tx(wd.title)}</b></div></div>` : ''}
          ${g ? `<p class="pf-goal1">🎯 ${tx(PF.doneGoal)} ${g.e || '🎁'} ${tx(itemTitle(g))}</p>` : ''}
          <div class="row" style="justify-content:center"><button class="btn ghost" id="pfBack">${tx('חֲזָרָה')}</button><button class="btn go big pulse" id="pfNext">${tx(PF.doneBtn)}</button></div></div></div>`;
        sound('cheer'); confetti(40); if (K) kNarrate(PF_KID.done);
      } else {
        const chosen = sel[st.key];
        app.innerHTML = `<div class="pf"><div class="pf-card ${st.parent ? 'parent' : ''}">${dots()}
          ${st.parent ? `<div class="pf-ptag">👨‍👩‍👦 ${pfName(PF.parent)}</div>` : ''}
          <h1 class="display">${tx(st.q)}</h1><p class="pf-sub">${tx(st.sub)}</p>
          <div class="pf-tiles ${st.id}">${st.opts.map(o => `<button class="pf-tile ${chosen.includes(o.id) ? 'on' : ''}" data-id="${o.id}">
            ${st.id === 'topics' ? `<span class="art">${worldArt(o.world)}</span>` : ''}<span class="pe">${o.e}</span><b>${pfName(o.name)}</b>${o.desc ? `<small>${tx(o.desc)}</small>` : ''}${st.parent && rec.includes(o.id) ? `<small class="pf-rec">🧩 ${tx('לְפִי הַתְּמוּנָה')}</small>` : ''}<i class="pf-ok">✓</i></button>`).join('')}</div>
          ${st.parent && !(SET.diagFocus && SET.diagFocus.at) ? `<p class="pf-diag">🧩 ${tx(PF.diagHint)}</p>` : ''}
          <div class="row" style="justify-content:center"><button class="btn ghost" id="pfBack">${tx('חֲזָרָה')}</button><button class="btn go big" id="pfNext" ${chosen.length ? '' : 'disabled'}>${tx('הָלְאָה')}</button></div></div></div>`;
        if (K) kNarrate(pfKid(st.id));
        app.querySelectorAll('.pf-tile').forEach(b => b.onclick = () => {
          const id = b.dataset.id, arr = sel[st.key], j = arr.indexOf(id);
          if (j >= 0) arr.splice(j, 1); else { arr.push(id); if (arr.length > st.max) arr.shift(); }
          sound(j >= 0 ? 'tap' : 'pop');
          app.querySelectorAll('.pf-tile').forEach(t => t.classList.toggle('on', arr.includes(t.dataset.id)));
          $('#pfNext').disabled = !arr.length;
          if (j < 0) { bump(b); if (K && !st.parent) { const o = st.opts.find(q => q.id === id); kNarrate(pfName(o.name)); } }
        });
      }
      $('#pfNext').onclick = () => {
        if (STEPS[i].id === 'done') { finish(); return; }
        if (STEPS[i].id === 'deal' && !deal.list.some(r => r.on)) {   // בלי אף פרס אין עסקה – מבקשים לבחור לפחות אחד
          sound('bad'); const cnt = $('#pfCount'); if (cnt) { bump(cnt); cnt.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
          fly(tx(PF.dealNone), $('#pfNext')); if (K) kNarrate(PF.dealNone); return;
        }
        sound('page');
        if (STEPS[i].id === 'deal' && withPlan && !S.plan) {
          showPlan(() => { screen = 'profile'; kgEl.classList.remove('onhub'); kgEl.classList.add('bare'); i++; render(); }, { dots: { before: STEPS.length - 2, total: nDots }, back: () => { kgEl.classList.remove('onhub'); kgEl.classList.add('bare'); render(); } });
          return;
        }
        i++; render();
      };
      if ($('#pfBack')) $('#pfBack').onclick = () => { sound('tap'); if (i === 0) { kgEl.classList.remove('bare', 'onhub'); if (done) done(); else goHome(); return; } i--; render(); };
      readHelp();
    };
    // 📖 קושי בקריאה (מהשאלון של ההורה, או שהמשחק כבר מדד קריאה איטית): אותיות גדולות, והמסך מוקרא בקול – כבר כאן
    const RH = !K && !!((SET.diagFocus && SET.diagFocus.readHelp) || bigFont(S.skill));
    let saidStep = -1;
    function readHelp() {
      if (!RH) return;
      const card = app.querySelector('.pf-card'); if (!card) return;
      card.closest('.pf').classList.add('rh');
      const text = () => [...card.querySelectorAll('h1, .pf-sub, .story')].map(e => e.textContent.trim()).filter(Boolean).join('. ');
      const b = document.createElement('button'); b.className = 'pf-say'; b.id = 'pfSay'; b.type = 'button'; b.innerHTML = '🔊'; b.setAttribute('aria-label', plain(tx('הַקְרָאָה')));
      b.onclick = () => { sound('tap'); kSay(text()); };
      card.prepend(b);
      if (saidStep !== i) { saidStep = i; kSay(text()); }
    }
    render();
  }
  /** הזמנה לילדים שכבר משחקים: "קרא ל{helper} – בונים יחד" (פעם ביום, עד שעושים) */
  function profileInvite() {
    if (pfOf(S) || !S.done.includes(LEVELS.history[0].id) || (S.profileLater && daysSince(S.profileLater) < ASK_EVERY)) return Promise.resolve(false);
    return new Promise(res => {
      overlay(`<div class="modal reveal pf-inv"><div class="rv-new">🎨 ${tx('חָדָשׁ!')}</div>
        <div class="pf-preview big">${pfTopics().slice(0, 5).map(t => `<span>${t.e}</span>`).join('')}<span>🎡</span></div>
        <h2 class="display">${tx('בּוֹנִים יַחַד אֶת הַמִּשְׂחָק!')}</h2>
        <p class="story">${pfName(PF.invite)}</p>
        <div class="row" style="justify-content:center"><button class="btn ghost" id="pfLater">${tx(PF.later)}</button><button class="btn go big pulse" id="pfGo">${tx(PF.inviteGo)}</button></div></div>`);
      sound('magic'); if (KIDS()) kNarrate(`בּוֹנִים יַחַד אֶת הַמִּשְׂחָק! ${pfKid('invite')} גַּע בַּכַּפְתּוֹר הַיָּרֹק: ${PF.inviteGo}`);
      store.log('profile_invite', {});
      $('#pfGo').onclick = () => { closeOverlay(); res(true); showProfile(); };
      $('#pfLater').onclick = () => { S.profileLater = todayStr(); save(); closeOverlay(); res(false); };
    });
  }

  /** 🐣 משפטי "בונים יחד" עם השם של מי שמשחק עם הילד (אַבָּא / אִמָּא / סַבְתָּא...) במקום "אבא או אמא" */
  const pfKid = k => String(PF_KID[k] || '').replace(/(לְ)?אַבָּא אוֹ (?:לְ)?אִמָּא/g, (m, l) => (l || '') + helper());
  /** 🌍 נפתחו עולמות חדשים (סיפורים, חלל, קסם, טבע) – מספרים לילד פעם אחת, אחרי הפתיחה */
  function worldsMoment() {
    const fresh = openWorlds().filter(w => w !== 'history' && !(S.seenWorlds || []).includes(w));
    if (!fresh.length || !S.done.includes(LEVELS.history[0].id)) return Promise.resolve(false);
    const favs = topicWorlds(pfOf(S)); fresh.sort((a, b) => (favs.includes(a) ? favs.indexOf(a) : 99) - (favs.includes(b) ? favs.indexOf(b) : 99));
    if (gradual() && epsDone() < 3 && !favs.some(w => fresh.includes(w))) return Promise.resolve(false);   // שחקן חדש: קודם מתמקמים בעולם הגיבורים, ואז – הפתעה
    S.seenWorlds = [...(S.seenWorlds || []), ...fresh]; save(); store.log('worlds_new', { worlds: fresh });
    return new Promise(res => {
      overlay(`<div class="modal reveal"><div class="rv-new">${tx('חָדָשׁ!')}</div>
        <h2 class="display">${tx(fresh.length > 1 ? 'נִפְתְּחוּ עוֹלָמוֹת חֲדָשִׁים!' : 'נִפְתַּח עוֹלָם חָדָשׁ!')}</h2>
        <p class="story">${tx('בַּסִּפְרִיָּה שֶׁל יוּבַל הוֹפִיעוּ סְפָרִים חֲדָשִׁים. בְּאֵיזֶה תַּתְחִיל?')}</p>
        <div class="rv-worlds">${fresh.map(id => { const w = WORLDS.find(x => x.id === id);
          return `<button class="rvw" data-w="${id}"><span class="art">${worldArt(id)}</span><b>${w.e} ${tx(w.title)}</b><small>${tx(w.desc)}</small></button>`; }).join('')}</div>
        <div class="row" style="justify-content:center"><button class="btn ghost" id="rvLater">${tx('אַחַר כָּךְ')}</button></div></div>`);
      sound('magic'); confetti(35);
      if (KIDS()) { kLastAt = Date.now(); kNarrate(`${fresh.length > 1 ? 'נִפְתְּחוּ עוֹלָמוֹת חֲדָשִׁים!' : 'נִפְתַּח עוֹלָם חָדָשׁ!'} ${fresh.map(id => WORLDS.find(x => x.id === id).title).join(', ')}. גַּע בָּעוֹלָם שֶׁאַתָּה רוֹצֶה – וְעוֹד פַּעַם כְּדֵי לְהִכָּנֵס.`); }
      root.querySelectorAll('#overlayBody .rvw').forEach(b => b.onclick = () => {
        if (KIDS() && !b.classList.contains('on')) {   // 🐣 נגיעה ראשונה – שומעים מה זה; שנייה – נכנסים
          root.querySelectorAll('#overlayBody .rvw').forEach(x => x.classList.toggle('on', x === b)); kLastAt = Date.now();
          const w = WORLDS.find(x => x.id === b.dataset.w); kNarrate(`${w.title}. ${w.desc} גַּע שׁוּב כְּדֵי לְהִכָּנֵס!`); return;
        }
        closeOverlay(); sound('page'); res(true); showMap(b.dataset.w); });
      $('#rvLater').onclick = () => { closeOverlay(); res(false); };
    });
  }

  /* ---------------- דפים יומיים: "להשאיר טעם של עוד" ---------------- */
  const bonusToday = () => { const b = SET.bonusPages; return b && b.date === todayStr() ? (b.n || 0) : 0; };
  function pagesLeftToday() { ensureToday(); if (SET.noDailyLimit) return Infinity;   // ההורה ביטל את המגבלה היומית
    return SET.pagesPerDay + bonusToday() + (S.today.extra || 0) - S.today.pages; }   // extra = דף נוסף מגלגל המזל
  /* ---- התקדמות: בוחרים גיבור במפה. בתוך גיבור – פרק אחרי פרק, ותמיד אפשר לחזור לפרק שנגמר ---- */
  const playableOf = c => c.levels.filter(l => !l.locked);
  /* ---- טעינת עונה רק כשצריך: הסיפורים והמשימות של גיבור נטענים כשבוחרים אותו ---- */
  const seasonLoads = {};
  function loadSeason(file) {
    if (!file) return Promise.resolve();
    if (!seasonLoads[file]) {
      const f = SEASON_FILES.find(x => x.file === file);
      seasonLoads[file] = (f ? f.load() : Promise.reject(new Error('no season ' + file))).then(m => {
        (m[f.exp] || []).forEach(ep => { const tgt = Object.values(LEVELS).flat().find(l => l.id === ep.id); if (tgt) Object.assign(tgt, ep); });
      }).catch(e => { delete seasonLoads[file]; throw e; });
    }
    return seasonLoads[file];
  }
  const prefetch = c => { const l = c && c.levels.find(x => x.season); if (l && !l.steps) loadSeason(l.season).catch(() => {}); };
  const chDone = c => playableOf(c).length > 0 && playableOf(c).every(l => S.done.includes(l.id));
  const chStarted = c => c.levels.some(l => S.done.includes(l.id));
  /** 🦸 כל הגיבורים (עונה = פרק עם קובץ עונה) בעולמות הפתוחים + כל מי שכבר הושלם – לאי */
  function heroList() {
    const out = [], seen = new Set(), open = openWorlds();
    Object.keys(LEVELS).forEach(w => chaptersOf(w).forEach(c => {
      const l = c.levels.find(x => x.season); if (!l || c.levels[0].free || seen.has(l.season)) return;
      const done = chDone(c); if (!done && !open.includes(w)) return;
      seen.add(l.season); out.push({ file: l.season, name: c.name, world: w, done });
    }));
    return out;
  }
  const chNext = c => (c ? playableOf(c).find(l => !S.done.includes(l.id)) : null) || null;
  const freeMode = () => SET.heroOrder !== 'ordered';
  const heroesOf = world => chaptersOf(world).filter(c => playableOf(c).length && !c.levels[0].free);
  const openWorlds = () => WORLDS.filter(w => w.open && LEVELS[w.id]).map(w => w.id);
  const worldHasNext = w => chaptersOf(w).some(c => chAvail(w, c) && !chDone(c));
  /** העולם שבדף הבית: העולם האחרון ששיחקו בו (אם יש בו עוד דפים), אחרת – גיבורי ההיסטוריה */
  const homeWorld = () => { const w = S.lastWorld; if (w && w !== 'history' && openWorlds().includes(w) && worldHasNext(w)) return w;
    if (w) return 'history';
    const fav = topicWorlds(pfOf(S)).find(x => openWorlds().includes(x) && worldHasNext(x)); return fav || 'history'; };   // 🎨 עוד לא בחר עולם – העולם שהוא הכי אוהב
  function chAvail(world, c) {
    if (!playableOf(c).length) return false;                       // "עונה 2" – בקרוב
    if (c.levels[0].free) return true;                             // הפתיחה
    if (!S.done.includes(LEVELS.history[0].id)) return false;      // קודם עושים את הפתיחה (גם לפני העולמות האחרים)
    if (chDone(c) || chStarted(c)) return true;
    const heroes = heroesOf(world), finale = heroes[heroes.length - 1];
    if (!freeMode()) return c === heroes.find(x => !chDone(x));    // לפי הסדר: רק הגיבור הבא
    if (world === 'history' && c === finale) return heroes.filter(x => x !== finale).every(chDone);   // הגילוי של המוחק – בסוף
    return true;
  }
  /** הגיבור שהילד באמצע שלו (או הפתיחה). בבחירה חופשית – null עד שבוחרים במפה */
  function curChapter(world) {
    const chs = chaptersOf(world), pro = chs.find(c => c.levels[0].free);
    if (pro && !chDone(pro)) return pro;
    const c = chs.find(x => x.id === (S.curSeason || {})[world]);
    if (c && !chDone(c) && chAvail(world, c)) return c;
    if (!freeMode() || world !== 'history') return chs.find(x => chAvail(world, x) && !chDone(x)) || null;   // בעולמות האחרים – העונה הבאה
    return null;
  }
  const nextNewLevel = world => chNext(curChapter(world));
  const chapterOfLevel = (world, id) => chaptersOf(world).find(c => c.levels.some(l => l.id === id));
  const isSleeping = lvl => lvl && !lvl.free && !S.done.includes(lvl.id) && pagesLeftToday() <= 0;
  function untilTomorrow() {
    const d = new Date(); d.setHours(24, 0, 0, 0);
    const ms = d - Date.now(), h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    const hs = h === 1 ? tx('שָׁעָה אַחַת') : h === 2 ? tx('שְׁעָתַיִם') : `${h} ${tx('שָׁעוֹת')}`;
    return h > 0 ? `${hs} ${tx('וְעוֹד')} ${minutesText(m)}` : minutesText(Math.max(1, m));
  }
  const profileOf = () => ({ ...((child && child.intake) || {}), ...(SET.profile || {}) });
  /** 🎙️ איפוס שיעורי דיאנה: חד־פעמי לגור (ההורה ניסה את השיעורים בפרופיל שלו), ובכל פעם שההורה לוחץ "אפס" באזור ההורים */
  function tutorResetCheck() {
    if (!S) return;
    let reset = false;
    if (!KIDS() && !S.tutorV) { S.tutorV = 2; reset = !!S.tutor; }
    if (SET.tutorReset && S.tutorResetAt !== SET.tutorReset) { S.tutorResetAt = SET.tutorReset; reset = true; }
    if (reset) { delete S.tutor; save(); }
  }
  async function refreshSettings() {
    try { const st = await store.childSettings(); if (st) { SET = settingsOf(st); tutorResetCheck(); if (S) { S.skill = syncSkill(S.skill, profileOf()); kgEl.classList.toggle('bigread', bigFont(S.skill)); } } } catch (e) {}
  }
  /** המסך שאומר שנגמרו הדפים של היום, עם הצצה לדף של מחר */
  async function showSleep(world, celebrate) {
    await refreshSettings();
    const next = nextNewLevel(world);
    if (pagesLeftToday() > 0) { showMap(world); return; }
    const allDone = !chaptersOf(world).some(c => chAvail(world, c) && !chDone(c));
    screen = 'sleep'; closeOverlay(); setTab('map');
    kScreen('sleep', K_SCREEN.sleep);   // אחרי setTab – אחרת החלפת הלשונית מבטלת את ההקראה
    app.innerHTML = `<div class="panel sleep">
      ${celebrate ? `<div class="sleep-trophy">${icon('trophy')}</div><h2>${tx('הִצַּלְתָּ אֶת כָּל הַדַּפִּים שֶׁל הַיּוֹם!')}</h2>` : `<div class="sleep-trophy">${icon('moon')}</div><h2>${tx('נִגְמְרוּ הַדַּפִּים שֶׁל הַיּוֹם')}</h2>`}
      <div class="guide flat"><div class="avatar">${guideAvatar()}</div><div class="guide-name">${tx(GUIDE.name)}</div></div>
      <div class="story" style="font-size:26px">
        <p>${tx('{name}, עָבַדְתָּ מְצֻיָּן!')}</p>
        <p>${tx('סֵפֶר הַזְּמַן צָרִיךְ לָנוּחַ בַּלַּיְלָה, כְּדֵי לְהַחְזִיר אֶת הַכֹּחַ הַקָּסוּם שֶׁלּוֹ.')}</p>
        <p>${tx('מָחָר יִפָּתַח דַּף חָדָשׁ...')}</p>
      </div>
      ${next ? `<div class="teaser"><div class="teaser-art">${scene(next.scene, { night: true })}<span>?</span></div>
        <div><small>${tx('הַדַּף שֶׁל מָחָר:')}</small><b>${tx(next.title)}</b></div></div>`
        : allDone ? `<div class="hint">${icon('pencil')}<span>${tx('יוּבַל כּוֹתֵב עַכְשָׁיו דַּפִּים חֲדָשִׁים בִּשְׁבִילְךָ!')}</span></div>`
        : `<div class="hint">${icon('map')}<span>${tx('מָחָר תּוּכַל לִבְחֹר גִּבּוֹר בַּמַּפָּה – וּלְהַמְשִׁיךְ לְהַצִּיל.')}</span></div>`}
      <div class="countdown">${icon('moon')} ${tx('נִפְתָּח בְּעוֹד')} <b>${untilTomorrow()}</b></div>
      ${tmrBlockHTML()}
      ${planTmrHTML()}
      <div class="small" style="margin-top:14px">${tx('בֵּינְתַיִם אֶפְשָׁר:')}</div>
      <div class="row" style="justify-content:center;margin-top:8px">
        ${has('practice') ? `<button class="btn go" id="slPractice">${icon('practice')} ${tx('לְהִתְאַמֵּן')}</button>` : ''}
        <button class="btn gold" id="slShop">${icon('shop')} ${tx('לְהִתְלַבֵּשׁ')}</button>
        ${T.riddle ? `<button class="btn purple" id="slRiddle">${icon('scroll')} ${tx('לִפְתֹּר חִידָה')}</button>` : ''}
        <button class="btn ghost" id="slMap">${icon('star')} ${tx('לְשַׁפֵּר כּוֹכָבִים')}</button>
      </div></div>`;
    $('#slShop').onclick = showShop;
    if ($('#slPractice')) $('#slPractice').onclick = showPractice;
    $('#slMap').onclick = () => showMap(world);
    if ($('#slRiddle')) $('#slRiddle').onclick = () => showRiddle();
    if ($('#plChange')) $('#plChange').onclick = () => showPlan(() => showSleep(world));
    refreshBar();
  }

  /* ---------------- משימת היום + חידה ---------------- */
  let dadLater = false;   // "חִידָה אַחֶרֶת": החידה של אבא מחכה לפעם אחרת (נשארת פתוחה בבית)
  function showRiddle(fromPractice) {
    const r = T.riddle; if (!r) return;
    const q = SET.nikud ? (r.question_nikud || r.question) : maleHe(r.question_nikud || r.question);
    const h = r.hint ? (SET.nikud ? (r.hint_nikud || r.hint) : maleHe(r.hint_nikud || r.hint)) : '';
    let tries = 0;
    if (KIDS()) {   // 🐣 בגן: לא קוראים ולא מקלידים – שומעים את החידה, עונים בקול, ושומעים את התשובה
      const qn = r.question_nikud || r.question, hn = r.hint ? (r.hint_nikud || r.hint) : '', an = (r.answers || [])[0] || '';
      overlay(`${icon('scroll', 'bigico')}<h2 class="display">${tx('חִידָה מֵ')}${helper()}</h2>
        <div class="story" style="font-size:28px">${esc(q)}</div><div class="feedback" id="rdFb"></div>
        <div class="row" style="justify-content:center"><button class="btn go" id="rdShow">👂 ${tx('מָה הַתְּשׁוּבָה?')}</button>
          ${h ? `<button class="btn ghost" id="rdHint">${icon('bulb')} ${tx('רֶמֶז')}</button>` : ''}<button class="btn ghost" id="rdClose">${tx('אַחַר כָּךְ')}</button></div>`);
      kNarrate(`חִידָה מֵ${plainTxt(helper())}! ${qn} תַּחְשֹׁב, וְתַגִּיד אֶת הַתְּשׁוּבָה בְּקוֹל. וְאָז – גַּע בַּכַּפְתּוֹר הַיָּרֹק.`);
      $('#rdClose').onclick = closeOverlay;
      if (h) $('#rdHint').onclick = () => { $('#rdFb').innerHTML = `<div class="hint">${icon('bulb')}<span>${esc(h)}</span></div>`; kNarrate(`רֶמֶז: ${hn}`); };
      $('#rdShow').onclick = () => {
        $('#rdFb').innerHTML = `<div class="hint">👂 <span>${esc(an)}</span></div><div class="row" style="justify-content:center"><button class="btn go" id="rdYes">👍 ${tx('צָדַקְתִּי!')}</button><button class="btn ghost" id="rdNo">${tx('לֹא נוֹרָא')}</button></div>`;
        $('#rdShow').remove(); kNarrate(`הַתְּשׁוּבָה: ${an}. צָדַקְתָּ?`);
        $('#rdNo').onclick = () => { sound('tap'); dadLater = true; closeOverlay(); };
        $('#rdYes').onclick = async () => {
          $('#rdYes').disabled = true; sound('win'); confetti();
          await store.solveRiddle(r.id); pr().day.riddle++; save();
          addCoins(r.reward_coins || 20, $('#rdYes'));
          if (r.reward_tickets) await awardTickets(r.reward_tickets, 'חידה נפתרה', true);
          store.notify('riddle', { answer: '(בקול)' }); store.log('riddle_solved', { id: r.id, tries: 0, aloud: true });
          T.riddle = await store.activeRiddle();
          setTimeout(() => { closeOverlay(); checkPracticeBonus().then(rerender); }, 1600);
        };
      };
      return;
    }
    overlay(`${icon('scroll', 'bigico')}<h2 class="display">${tx('חִידָה מֵ')}${helper()}</h2>
      <div class="story" style="font-size:28px">${esc(q)}</div>
      <input type="text" id="rdIn" autocomplete="off" placeholder="${tx('הַתְּשׁוּבָה שֶׁלִּי...')}" style="margin-top:12px">
      <div class="feedback" id="rdFb"></div>
      <div class="row" style="justify-content:center"><button class="btn go" id="rdOk">${tx('בְּדִיקָה')}</button>
${h ? `<button class="btn ghost" id="rdHint">${icon('bulb')} ${tx('רֶמֶז')}</button>` : ''}
        ${fromPractice ? `<button class="btn ghost" id="rdOther">🔄 ${tx('חִידָה אַחֶרֶת')}</button>` : ''}
        <button class="btn ghost" id="rdClose">${tx('אַחַר כָּךְ')}</button></div>`);
    $('#rdClose').onclick = closeOverlay;
    if ($('#rdOther')) $('#rdOther').onclick = () => { sound('tap'); dadLater = true; closeOverlay(); playPracticeRiddle(); };
    if (h) $('#rdHint').onclick = () => { $('#rdFb').innerHTML = `<div class="hint">${icon('bulb')}<span>${esc(h)}</span></div>`; };
    $('#rdIn').focus();
    $('#rdIn').onkeydown = e => { if (e.key === 'Enter') $('#rdOk').click(); };
    $('#rdOk').onclick = async () => {
      const v = norm($('#rdIn').value); if (!v) return;
      const ok = (r.answers || []).some(a => { const n = norm(a); return n && (v === n || (n.length >= 3 && v.includes(n))); });
      if (!ok) {
        tries++; sound('bad'); shake($('#rdIn')); $('#rdIn').value = '';
        if (tries >= 2) {   // טעות שנייה – החידה מחכה לפעם אחרת (אפשר לשאול את מי ששלח אותה)
          $('#rdOk').disabled = true; dadLater = true;
          $('#rdFb').innerHTML = `<div class="hint">${icon('bulb')}<span>${tx('חִידָה קָשָׁה! נַחְזֹר אֵלֶיהָ בְּפַעַם אַחֶרֶת – אוֹ שֶׁתִּשְׁאַל אֶת')} ${helper()}</span></div>`;
          setTimeout(closeOverlay, 2600); return;
        }
        $('#rdFb').style.color = 'var(--gold2)';
        $('#rdFb').innerHTML = h ? `<div class="hint">${icon('bulb')}<span>${esc(h)}</span></div><div>${tx('עוֹד נִסָּיוֹן אֶחָד!')}</div>` : tx('לֹא בְּדִיּוּק... עוֹד נִסָּיוֹן אֶחָד!');
        return;
      }
      $('#rdOk').disabled = true; sound('win'); confetti();
      await store.solveRiddle(r.id);
      pr().day.riddle++; save();
      addCoins(r.reward_coins || 20, $('#rdOk'));
      if (r.reward_tickets) await awardTickets(r.reward_tickets, 'חידה נפתרה', true);
      store.notify('riddle', { answer: $('#rdIn').value });
      store.log('riddle_solved', { id: r.id, tries });
      T.riddle = await store.activeRiddle();
      overlay(`${icon('trophy', 'bigico')}<h2 class="display" style="font-size:32px">${tx('פָּתַרְתָּ אֶת הַחִידָה!')}</h2>
        <p class="story" style="font-size:24px">${helper()} ${hv('יְקַבֵּל', 'תְּקַבֵּל')} ${tx('הוֹדָעָה שֶׁפָּתַרְתָּ.')}</p>
        <div class="row" style="justify-content:center"><button class="btn go" id="rdDone">${tx('יֵשׁ!')}</button></div>`);
      $('#rdDone').onclick = async () => { closeOverlay(); await checkPracticeBonus(); rerender(); };
    };
  }

  /* ---------------- מסכים ---------------- */
  function rerender() {
    if (screen === 'level' && L) renderStep(); else if (screen === 'map') showMap(mapWorld); else if (screen === 'sleep') showSleep(mapWorld, false);
    else if (screen === 'practice') showPractice(); else if (screen === 'cards') showCards(); else if (screen === 'shop') showShop(); else if (screen === 'tickets') showTickets();
    else if (screen === 'hub') showHub(true); else if (screen === 'worlds') showWorlds(true);
    // שאר המסכים (עיר, שחמט, דרמה, משחקים...) – לא זורקים את הילד באמצע לבית הישן; הם מתעדכנים לבד
  }

  function questsHTML() {
    ensureToday();
    if (has('wheel') && S.spinDay !== todayStr()) { S.spinDay = todayStr(); grantSpin('daily'); grantSpin('daily'); }   // 🎡 שני סיבובי מתנה בכל יום חדש
    const g = goalN(), p = Math.min(S.today.pages, g), P = pr(), d = practiceDone(P), dn = d.filter(Boolean).length;
    const reward = (done, n = 1, ic = 'ticket') => done ? `<span class="qr">${icon('check')}</span>` : `<span class="qr">${icon(ic)}${plus(n)}</span>`;
    const bar = (v, max) => `<div class="qbar"><i style="width:${Math.round(v / max * 100)}%"></i><span>${v}/${max}</span></div>`;
    const wk = S.streak.count % 7 || (S.streak.count ? 7 : 0);
    // רק מה שכבר נפתח לילד. מה שעוד לא נפתח – "הַפְתָּעָה בְּעוֹד N פְּרָקִים"
    let h = `<button class="quest ${S.today.goalDone ? 'done' : ''}" id="qPages"><span class="qi">${icon('book')}</span>
        <span class="qb"><b>${tx(g === 1 ? 'לְהַצִּיל דַּף אֶחָד חָדָשׁ' : `לְהַצִּיל ${g} דַּפִּים חֲדָשִׁים`)}</b>${bar(p, g)}</span>${reward(S.today.goalDone)}</button>`;
    if (KIDS()) h += `<button class="quest" id="qPractice"><span class="qi">${icon('practice')}</span>
        <span class="qb"><b>${tx('חֲדַר הָאִימּוּנִים: מִשְׂחָקִים שֶׁל אוֹתִיּוֹת וּמִסְפָּרִים')}</b></span><span class="qr"><span class="qe">🎪</span></span></button>`;
    else if (has('practice')) h += `<button class="quest ${P.day.bonus ? 'done' : ''}" id="qPractice"><span class="qi">${icon('practice')}</span>
        <span class="qb"><b>${tx('אִימּוּן: חֶשְׁבּוֹן, כְּתִיבָה, חִידָה')}</b>
        <span class="qsteps">${['math', 'pencil', 'puzzle'].map((ic, k) => `<i class="${d[k] ? 'on' : ''}">${icon(d[k] ? 'check' : ic)}</i>`).join('')}</span></span>${reward(P.day.bonus)}</button>`;
    { const gr = S.goalReward && rewardsOf(child, SET).find(r => r.id === S.goalReward);
      if (gr) { const bal = Math.max(0, T.balance || 0), ok = bal >= gr.price;
        h += `<button class="quest ${ok ? 'hot' : ''}" id="qGoal"><span class="qi"><span class="qe">${gr.e || '🎁'}</span></span>
        <span class="qb"><b>🎯 ${tx('הַיַּעַד שֶׁלִּי:')} ${tx(gr.title)}</b>${bar(Math.min(bal, gr.price), gr.price)}</span><span class="qr">${ok ? '🎉' : icon('ticket')}</span></button>`; } }
    if (!KIDS() && has('practice')) { const D = duelState();
      h += `<button class="quest ${D.day.wins ? 'done' : 'hot'}" id="qDuel"><span class="qi"><span class="qe">⚡</span></span>
        <span class="qb"><b>${tx('דּוּ־קְרָב: נַצֵּחַ יָרִיב')}</b><span class="small" style="color:#ffe7a6">${D.day.wins ? `${tx('נִצַּחְתָּ הַיּוֹם')} ${D.day.wins} ${tx('פְּעָמִים')} 🏆` : tx('לוּחַ הַכֶּפֶל, סֵדֶר פְּעֻלּוֹת וְהַסִּפּוּרִים')}</span></span>
        <span class="qr">${D.day.wins ? icon('check') : '🎡'}</span></button>`; }
    if (T.riddle) h += `<button class="quest hot" id="qRiddle"><span class="qi">${icon('scroll')}</span>
        <span class="qb"><b>${tx('חִידָה מֵ')}${helper()}!</b><span class="small" style="color:#ffe7a6">${tx('פְּתֹר וְתַרְוִיחַ')}</span></span>${reward(false, T.riddle.reward_tickets || T.riddle.reward_coins || 20, T.riddle.reward_tickets ? 'ticket' : 'coin')}</button>`;
    if (has('wheel')) h += `<button class="quest ${S.spins ? 'hot' : ''}" id="qWheel"><span class="qi"><span class="qe">🎡</span></span>
        <span class="qb"><b>${tx('גַּלְגַּל הַמַּזָּל')}</b><span class="small" style="color:#ffe7a6">${S.spins ? `${tx('יֵשׁ לְךָ')} ${S.spins} ${tx(S.spins === 1 ? 'סִבּוּב – סוֹבֵב!' : 'סִבּוּבִים – סוֹבֵב!')}` : tx('מְשִׂימַת הַיּוֹם אוֹ אִימּוּן = סִבּוּב')}</span></span>
        <span class="qr">${S.spins ? `<span class="qe">${S.spins}</span>` : ''}</span></button>`;
    if (has('gift')) h += `<button class="quest ${giftDue() ? 'hot' : 'done'}" id="qGift"><span class="qi"><span class="qe">🎁</span></span>
        <span class="qb"><b>${tx('מַתָּנָה יוֹמִית')}</b><span class="small" style="color:#ffe7a6">${tx(giftDue() ? 'מְחַכָּה לְךָ – פְּתַח!' : 'הַקֻּפְסָה הַבָּאָה – מָחָר')}</span></span>
        <span class="qr">${giftDue() ? icon('coin') : icon('check')}</span></button>`;
    if (S.done.length >= 1) { const due = treasureDue();
      h += `<button class="quest ${due ? 'hot' : 'done'}" id="qTreas"><span class="qi"><span class="qe">🗝️</span></span>
        <span class="qb"><b>${tx('אוֹצָר מֻסְתָּר בַּמַּפָּה')}</b><span class="small" style="color:#ffe7a6">${tx(due ? 'הוּא מִתְחַבֵּא אֵי שָׁם בַּמַּפָּה – חַפֵּשׂ!' : 'מָצָאתָ הַיּוֹם! מָחָר – בְּמָקוֹם אַחֵר')}</span></span>
        <span class="qr">${due ? icon('coin') : icon('check')}</span></button>`; }
    h += owlRowHTML(bar);
    h += `<button class="quest" id="qStreak"><span class="qi">${icon('flame')}</span>
        <span class="qb"><b>${S.streak.count === 1 ? tx('יוֹם רִאשׁוֹן בָּרֶצֶף') : `${S.streak.count} ${tx('יָמִים בָּרֶצֶף')}`}${has('shield') && S.shields ? ` <span class="shtag">${'🛡️'.repeat(S.shields)}</span>` : ''}</b><span class="week">${Array.from({ length: 7 }, (_, k) => `<i class="${k < wk ? 'on' : ''}"></i>`).join('')}</span></span>
        <span class="qr">${icon('ticket')}${plus(S.streak.count < 3 ? 1 : 2)}</span></button>`;
    const aw = S.arena && S.arena.week && S.arena.week.key === weekKeyNow() ? S.arena.week : null;
    if (has('arena') && aw && aw.games) { const wr = leaderboard(S).findIndex(r => r.me) + 1;
      h += `<button class="quest" id="qBoard"><span class="qi">${icon('crown')}</span><span class="qb"><b>${tx(SET.endGame === 'arena' ? 'זִירַת הַטְּרִיוְיָה' : 'מֵרוֹץ הַסִּפּוּר')}</b><span class="small" style="color:#ffe7a6">${leagueTag() ? leagueTag() + ' · ' : ''}${tx('מָקוֹם')} ${wr} ${tx('בְּטַבְלַת הַשָּׁבוּעַ')}</span></span><span class="qr">${icon('trophy')}</span></button>`; }
    h = labRowHTML() + jointRowHTML() + paperRowHTML() + nudgeRowHTML() + (S.tutorialDone ? roadRowHTML(bar) : '') + planRowHTML() + tmrRowHTML() + teaserHTML(bar) + h + progRowHTML();
    return `<div class="uicard quests"><h3>${icon('chest')} ${tx('מְשִׂימוֹת הַיּוֹם')}<small>${icon('ticket')} ${S.today.tickets}/${SET.dailyTicketCap} ${tx('הַיּוֹם')}</small></h3>${h}</div>`;
  }

  /* ---------------- 📈 הַהִתְקַדְּמוּת שֶׁלִּי: 5 תחומים – רמה, פס עד הרמה הבאה, ומה השתפר השבוע (גור) ---------------- */
  const progData = () => { if (progWeek(S, weekKeyNow())) save(); return progAreas(S, (S.practice || {}).level || 1); };
  function progRowHTML() {
    if (KIDS()) return '';
    const A = progData(), up = A.filter(a => a.week).length;
    return `<button class="quest prog-row" id="qProg"><span class="qi"><span class="qe">📈</span></span>
      <span class="qb"><b>${tx('הַהִתְקַדְּמוּת שֶׁלִּי')}</b><span class="small prog-mini">${A.map(a => `${a.e} ${a.lv}`).join(' · ')}</span></span>
      <span class="qr">${up ? `<span class="prog-up">⬆️ ${up}</span>` : icon('next')}</span></button>`;
  }
  function showProgress() {
    closeOverlay(); screen = 'progress'; setTab('home');
    const A = progData(), total = A.reduce((t, a) => t + a.lv, 0), wk = A.filter(a => a.week);
    app.innerHTML = `<div class="prog-page"><div class="prog-head"><span class="prog-me">${keeperSVG(S.equipped, { head: true, look: S.look })}</span>
        <div><h1 class="big-title">${tx('הַהִתְקַדְּמוּת שֶׁלִּי')}</h1>
        <p class="story">${tx(wk.length ? `הַשָּׁבוּעַ הִשְׁתַּפַּרְתָּ בְּ־${wk.length} ${wk.length === 1 ? 'תְּחוּם' : 'תְּחוּמִים'}! 🎉` : 'כָּל דַּף, כָּל תְּשׁוּבָה וְכָל מִלָּה – מְקַדְּמִים אוֹתְךָ לָרָמָה הַבָּאָה.')}</p></div>
        <div class="prog-total"><b>${total}</b><small>${tx('רָמוֹת')}<br>${tx('בְּסַךְ הַכֹּל')}</small></div></div>
      <div class="prog-grid">${A.map(a => `<div class="prog-card pc-${a.id}">
        <div class="pc-top"><span class="pc-e">${a.e}</span><b class="pc-name">${tx(a.name)}</b><span class="pc-lv">${tx('רָמָה')} ${a.lv}<small>/${a.max}</small></span></div>
        <div class="pc-title">${tx(a.title)}</div>
        <div class="pc-bar"><i style="width:${a.pct}%"></i>${a.bar ? `<span>${tx(a.bar)}</span>` : ''}</div>
        <div class="pc-next">🎯 ${tx(a.next)}</div>
        <ul class="pc-facts">${a.facts.map(f => `<li>${tx(f)}</li>`).join('')}</ul>
        ${a.week ? `<div class="pc-week">⬆️ ${tx(a.week)}</div>` : ''}</div>`).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:16px"><button class="btn go" id="progBack">${tx('לְשַׂחֵק!')} ▶</button></div></div>`;
    $('#progBack').onclick = () => { sound('tap'); goHome(); };
    store.log('progress_view', {}); kScreen('progress');
  }

  /* ---------------- 🧭 הַמְּשִׂימָה שֶׁל יוּבַל: פרק בעולם שלא ביקר בו מזמן + אימון שלא עשה מזמן – תיבת הפתעה (גור) ---------------- */
  const nudgeOn = () => S && !KIDS() && S.tutorialDone && epsDone() >= 3;
  /** 🏝️ כל למידה מחוץ לאי (פרק, אימון) מביאה חומרים לאי – הם מגיעים "בסירה" בכניסה הבאה לאי */
  function onActivity(t, d) {
    if (!S || KIDS()) return;
    let key = ACT_KEY[t];
    if (t === 'level_done' && L && L.world && LEVELS[L.world]) key = 'w:' + L.world;
    if (!key) return;
    const N = nudgeState(S), today = dayIdx(); nudgeTouch(N, key, today);
    const s = nudgeLive(N, today);
    if (s) for (const pt of s.parts) {
      if (pt.got) continue;
      const alt = (pt.alts || []).find(a => a.key === key);
      if (alt) { pt.alts = [{ key: pt.key, idle: pt.idle, known: pt.known }, ...pt.alts.filter(a => a !== alt)]; Object.assign(pt, { key: alt.key, idle: alt.idle, known: alt.known }); }   // עולם אחר מהרשימה – גם נחשב
      if (pt.key !== key) continue;
      pt.got = today; store.__rawLog.call(store, 'nudge', { act: 'done', key });
      if (s.parts.every(x => x.got)) { s.done = today; N.pay = s.parts.length; }
      else N.part = key;   // חלק אחד מתוך שניים – מספרים לו מה נשאר
      break;
    }
    save();
  }
  function nudgeCands() {
    const P = pr(), Bz = bizState(S), today = todayStr(), pages = pagesLeftToday() > 0;
    const out = openWorlds().map(w => ({ key: 'w:' + w, ok: pages && worldHasNext(w) }));
    if (has('practice')) out.push(
      { key: 's:math', ok: true }, { key: 's:times', ok: true }, { key: 's:en', ok: true }, { key: 's:tutor', ok: true }, { key: 's:duel', ok: true },
      { key: 's:write', ok: !P.day.write },
      { key: 's:riddle', ok: !T.riddle && P.day.seen < 3 && RIDDLES.some(r => !P.solved.includes(r.id)) },
      { key: 's:money', ok: !(Bz.today && Bz.today.d === today) && (!!Bz.open || S.coins >= OPEN_COST) });
    const Pf = pfOf(S);   // 🎨 עולמות שהילד אוהב ותחנות שההורה רוצה לחזק – יוצעו יותר
    return Pf ? out.map(c => ({ ...c, bonus: nudgeBonus(Pf, c.key) })) : out;
  }
  /** המשימה הפעילה (בוחרים חדשה כשהגיע הזמן): עולם קודם, ואיתו – אימון */
  function nudgeNow() {
    if (!nudgeOn()) return null;
    const N = nudgeState(S), today = dayIdx();
    if (nudgeDue(N, today)) {
      const lv = Object.fromEntries(progData().map(a => [a.id, [a.lv, a.max]])), cs = nudgeCands();
      const isW = c => c.key[0] === 'w', W = rankNudges(N, cs.filter(isW), lv, IDLE_W, today);
      const waitPages = !W.length && pagesLeftToday() <= 0 && rankNudges(N, cs.filter(isW).map(c => ({ ...c, ok: worldHasNext(c.key.slice(2)) })), lv, IDLE_W, today).length;
      if (!waitPages) {   // הדפים של היום נגמרו ויש עולם שמחכה – מחכים למחר, כדי שהמשימה תכלול עולם
        const St = rankNudges(N, cs.filter(c => !isW(c)), lv, W.length ? IDLE_COMBO : IDLE_MIN, today);
        if (W.length || St.length) { nudgeSet(N, W[0], St[0], today, W.slice(1, 3)); save(); }
        else if (!N.sug || today - N.sug.d >= NUDGE_GAP) { N.sug = { d: today, none: true, done: true }; save(); }   // אין מה להציע – בודקים שוב בעוד יומיים
      }
    }
    return nudgeLive(N, today);
  }
  function partInfo(pt) {
    const [kind, id] = pt.key.split(':'), days = pt.known ? `${tx('כְּבָר')} ${pt.idle} ${tx('יָמִים')}` : tx('מִזְּמַן');
    if (kind === 'w') {
      const w = WORLDS.find(x => x.id === id) || { title: id }, c = curChapter(id), nx = chNext(c);
      return { w: true, e: '🗺️', art: worldArt(id), name: w.title, what: c && nx ? `${c.name}: ${nx.title}` : w.desc || '',
        why: `${days} ${tx('לֹא בִּקַּרְתָּ כָּאן')}`, task: tx('פֶּרֶק אֶחָד בָּעוֹלָם') };
    }
    const st = NUDGE_ST[id];
    return { w: false, e: st.e, art: `<span class="ng-e">${st.e}</span>`, name: st.name, what: st.pitch, why: `${days} ${tx('לֹא הָיִיתָ כָּאן')}`, task: tx('סִבּוּב אִימּוּן') };
  }
  const nextPart = s => s.parts.find(p => !p.got);
  function nudgeRowHTML() {
    const N = S && S.nudge, today = dayIdx();
    const s = nudgeNow() || (N && N.sug && !N.sug.none && N.sug.done === today ? nudgeNorm(N.sug) : null);
    if (!s) return '';
    const P = s.parts.map(p => ({ ...partInfo(p), got: p.got })), n = P.filter(p => p.got).length;
    return `<button class="quest ng-row ${s.done ? 'done' : 'hot'}" id="qNudge"><span class="qi"><span class="qe">🧭</span></span>
      <span class="qb"><b>${tx('הַמְּשִׂימָה שֶׁל יוּבַל')}${P.length > 1 ? ` <small>${n}/${P.length}</small>` : ''}</b>
        <span class="ng-parts">${P.map(p => `<i class="${p.got ? 'on' : ''}">${p.got ? '✅' : p.e} ${tx(p.name)}</i>`).join('<em>+</em>')}</span></span>
      <span class="qr">${s.done ? icon('check') : '🎁'}</span></button>`;
  }
  function nudgeGo(key) {
    sound('tap'); closeOverlay(); store.log('nudge', { act: 'go', key });
    const [kind, id] = key.split(':');
    if (kind === 'w') { showMap(id); return; }
    setTab('practice');
    ({ math: playMath, times: playTimes, en: playEnglish, tutor: playTutor, duel: () => playDuel(showPractice), write: playWrite, riddle: playPracticeRiddle, money: showMoney }[id] || showPractice)();
  }
  /** חלון המשימה – פעם אחת לכל משימה, בכניסה לבית */
  function nudgeMoment() {
    const s = nudgeNow();
    if (!s || s.shown) return Promise.resolve(false);
    s.shown = true; save(); store.log('nudge', { act: 'offer', key: s.parts.map(p => p.key).join('+'), idle: s.parts[0].idle });
    const two = s.parts.length > 1;
    const card = (pt, i) => { const I = partInfo(pt);
      return `<div class="ng-part ${pt.got ? 'got' : ''}"><div class="ng-step">${two ? `${i + 1}. ` : ''}${I.task}</div>
        <button class="ng-card" data-k="${pt.key}"><span class="ng-art">${I.art}</span><b>${tx(I.name)}</b><span class="ng-why">${I.why}</span><span class="ng-what">${tx(I.what)}</span></button>
        ${(pt.alts || []).length ? `<div class="ng-alts"><span>${tx('אוֹ:')}</span>${pt.alts.map(a => { const w = WORLDS.find(x => x.id === a.key.slice(2)) || { title: a.key };
          return `<button class="ng-alt" data-k="${a.key}"><span class="art">${worldArt(a.key.slice(2))}</span><b>${tx(w.title)}</b></button>`; }).join('')}</div>` : ''}</div>`; };
    return new Promise(res => {
      overlay(`<div class="modal ng-pop ${two ? 'two' : ''}"><div class="ng-yuval"><img src="/guide/yuval.jpg" alt=""><span>🧭</span></div>
        <div class="rv-new">${tx('הַמְּשִׂימָה שֶׁל יוּבַל')}</div>
        <p class="story">${tx(two ? 'יֵשׁ מְקוֹמוֹת שֶׁמִּתְגַּעְגְּעִים אֵלֶיךָ! עוֹלָם אֶחָד וְאִימּוּן אֶחָד:' : 'יֵשׁ מָקוֹם שֶׁמִּתְגַּעְגֵּעַ אֵלֶיךָ!')}</p>
        <div class="ng-cards">${s.parts.map(card).join(two ? '<div class="ng-plus">+</div>' : '')}</div>
        <div class="ng-prize">🎁 ${tx(two ? 'עוֹשִׂים אֶת שְׁנֵיהֶם – וּמְקַבְּלִים תֵּבַת הַפְתָּעָה גְּדוֹלָה: מַטְבְּעוֹת וְסִבּוּב בַּגַּלְגַּל!' : 'מְסַיְּמִים – וּמְקַבְּלִים תֵּבַת הַפְתָּעָה: מַטְבְּעוֹת וְסִבּוּב בַּגַּלְגַּל!')}</div>
        <div class="row" style="justify-content:center"><button class="btn go big" id="ngGo">${tx('יַאלְלָה!')} ▶</button>
          <button class="btn ghost" id="ngLater">${tx('אוּלַי אַחַר כָּךְ')}</button></div></div>`);
      sound('pop');
      $('#ngGo').onclick = () => { res(true); nudgeGo(nextPart(s).key); };
      $('#ngLater').onclick = () => { sound('tap'); closeOverlay(); res(true); };
      root.querySelectorAll('.ng-alt, .ng-card').forEach(b => b.onclick = () => { res(true); nudgeGo(b.dataset.k); });
    });
  }
  /** 🎁 תיבת ההפתעה (או: "חצי דרך!") – כשחוזרים לבית / לחדר האימונים / למפה */
  async function nudgePay() {
    const N = S && S.nudge;
    if (!N || overlayOpen() || destroyed) return false;
    if (!N.pay && N.part) {   // חלק אחד הושלם – מה נשאר?
      const s = nudgeLive(N); N.part = null; save();
      if (!s || !nextPart(s)) return false;
      const I = partInfo(nextPart(s)); sound('star', 1);
      await new Promise(res => { overlay(`<div class="modal ng-pop ng-half"><div class="rv-new">${tx('הַמְּשִׂימָה שֶׁל יוּבַל')} · 1/2 ✅</div>
        <h2 class="display">${tx('חֲצִי דֶּרֶךְ!')}</h2><p class="story">${tx('נִשְׁאַר עוֹד חֵלֶק אֶחָד – וְהַתֵּבָה שֶׁלְּךָ:')}</p>
        <button class="ng-card" data-k="${nextPart(s).key}"><span class="ng-art">${I.art}</span><b>${tx(I.name)}</b><span class="ng-what">${tx(I.what)}</span></button>
        <div class="row" style="justify-content:center"><button class="btn go big" id="ngGo">${tx('לְהַמְשִׁיךְ')} ▶</button><button class="btn ghost" id="ngLater">${tx('אַחַר כָּךְ')}</button></div></div>`);
        $('#ngGo').onclick = () => { res(); nudgeGo(nextPart(s).key); };
        root.querySelector('.ng-half .ng-card').onclick = () => { res(); nudgeGo(nextPart(s).key); };
        $('#ngLater').onclick = () => { sound('tap'); closeOverlay(); res(); }; });
      return true;
    }
    if (!N.pay) return false;
    const big = N.pay > 1; N.pay = false; N.part = null;
    const n = C(pick(big ? NUDGE_CHEST_BIG : NUDGE_CHEST)), sp = grantSpin('nudge'); save();
    sound('chest'); confetti(big ? 90 : 50); store.log('nudge', { act: 'paid', coins: n });
    await popup(`<div class="reveal ng-pay"><div class="rv-new">${tx('הַמְּשִׂימָה שֶׁל יוּבַל')} ✓</div><div class="rv-art">${CHEST_OPEN}</div>
      <h2 class="display">${tx(big ? 'תֵּבַת הַהַפְתָּעָה הַגְּדוֹלָה!' : 'תֵּבַת הַהַפְתָּעָה שֶׁלְּךָ!')}</h2>
      <p class="story">${tx('חָזַרְתָּ – וְזֶה בְּדִיּוּק מָה שֶׁשּׁוֹמְרֵי זְמַן עוֹשִׂים. בְּתוֹךְ הַתֵּבָה:')}</p>
      <div class="ng-loot"><span>${plus(n)} ${icon('coin')}</span>${sp ? `<span>🎡 ${plus(1)} ${tx('סִבּוּב')}</span>` : ''}</div></div>`, tx('יֵשׁ!'), () => setTimeout(() => addCoins(n, $('.ng-loot') || $('#coinsPill')), 500));
    return true;
  }
  const nudgePayLater = () => setTimeout(() => { if (!destroyed && !KIDS() && S.nudge && (S.nudge.pay || S.nudge.part) && !overlayOpen()) nudgePay(); }, 450);

  /* ---------------- 🏠 הבית: במה חיה – העולם של הגיבור הנוכחי, יובל מברך, השומר והינשוף, כפתור ענק ---------------- */
  const greetWord = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'בֹּקֶר טוֹב' : h >= 12 && h < 17 ? 'צָהֳרַיִם טוֹבִים' : h >= 17 && h < 21 ? 'עֶרֶב טוֹב' : 'לַיְלָה טוֹב'; };
  const dayNo = () => Math.floor(Date.now() / 86400000);
  const sparkles = n => `<div class="st-spark">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37 + 11) % 96}%;top:${(i * 53 + 7) % 70}%;animation-delay:${(i * .7) % 4}s;width:${6 + (i % 3) * 3}px;height:${6 + (i % 3) * 3}px"></i>`).join('')}</div>`;
  /** משפט של יובל – מילה אחרי מילה, כאילו הוא מדבר */
  const words = t => tx(t).split(' ').map((w, i) => `<i style="animation-delay:${(.25 + i * .07).toFixed(2)}s">${w}</i>`).join(' ');
  function yuvalLines() {
    const mine = S.cards.map(id => CARDS[id]).filter(c => c && c.fact).sort(() => Math.random() - .5).slice(0, 5).map(c => `הֲיָדַעְתָּ? ${c.name}: ${c.fact}`);
    return [...mine,
      'הַמּוֹחֵק שׂוֹנֵא קוֹרְאִים. אָז מָה עוֹשִׂים? קוֹרְאִים עוֹד! 😄',
      'הַדָּבָר שֶׁאֲנִי הֲכִי אוֹהֵב? סִפּוּרִים אֲמִתִּיִּים שֶׁנִּשְׁמָעִים כְּמוֹ אַגָּדוֹת.',
      'לִפְנֵי בְּעֵרֶךְ 600 שָׁנָה, בְּאֵירוֹפָּה כָּל סֵפֶר נִכְתַּב בַּיָּד. סֵפֶר אֶחָד – חֳדָשִׁים שֶׁל עֲבוֹדָה!',
      'שָׁמַעְתִּי שֶׁאַתָּה אַלּוּף בְּחֶשְׁבּוֹן... נִרְאֶה אוֹתְךָ בַּפֶּרֶק הַבָּא!',
      'כָּל דַּף שֶׁאַתָּה מַצִּיל – מַחְזִיר לָעוֹלָם עוֹד חֲתִיכָה מִמָּה שֶׁבְּנֵי הָאָדָם לָמְדוּ.',
      ...pfTopics().filter(t => t.world && WORLDS.some(x => x.id === t.world) && (pfOf(S) || { topics: [] }).topics.includes(t.id)).map(t => { const w = WORLDS.find(x => x.id === t.world); return `שָׁמַעְתִּי שֶׁאַתָּה אוֹהֵב ${t.name}! בְּ${w.title} מְחַכִּים לְךָ דַּפִּים שֶׁרַק אַתָּה יָכוֹל לְהַצִּיל.`; }),
      ...(loreState(S).news ? ['הַמּוֹחֵק מוֹחֵק גַּם מִסְפָּרִים וּמִלִּים. כָּל תַּרְגִּיל בַּחֲדַר הָאִימּוּנִים מַחְזִיר אוֹתָם לַסֵּפֶר!', `מָצָאתָ ${feathersFound(S)} נוֹצוֹת שֶׁל הַמּוֹחֵק. בְּאֵיזֶה עוֹלָם מִסְתַּתֶּרֶת הַבָּאָה?`] : [])];
  }
  const heroHTML = o => `<div class="hero ${o.night ? 'night' : ''}"><div class="hero-art">${scene(o.scene || 'library', { night: o.night })}</div>
      <button class="hero-keeper" id="keeperBtn" title="${tx('לְהִתְלַבֵּשׁ')}">${keeperSVG(S.equipped, { look: S.look })}</button>
      <div class="hero-txt"><span class="kicker">${o.kicker}</span><h2>${o.title}</h2>${o.text ? `<p>${o.text}</p>` : ''}
        <div class="hero-yuval talk" id="stGreet"><button class="hy-pic" id="yuvalBtn" title="${tx('יוּבַל')}"><img src="/guide/yuval.jpg" alt=""><span class="hy-mic">🎙️</span></button>
          <span class="hy-txt"><b>${o.hi}</b> <span id="yuvalSay">${words(o.say)}</span></span></div>
        <div class="row">${o.btn}</div></div></div>`;
  /** 🎨 העולמות שהילד אוהב – ראשונים (השאר בסדר הרגיל) */
  function pfWorlds(list) { const favs = topicWorlds(pfOf(S)); if (!favs.length) return list;
    const r = w => { const i = favs.indexOf(w.id); return i < 0 ? 99 : i; }; return [...list].sort((a, b) => (b.open ? 1 : 0) - (a.open ? 1 : 0) || r(a) - r(b)); }
  function showWorlds(quiet) {
    closeOverlay(); screen = 'worlds'; setTab('home');
    const world = homeWorld(), hist = world === 'history', cur = curChapter(world), next = chNext(cur), sleeping = isSleeping(next) || (!next && pagesLeftToday() <= 0);
    const allDone = !chaptersOf(world).some(c => chAvail(world, c) && !chDone(c));
    const place = cur && MAPPOS[cur.id] ? MAPPOS[cur.id].place : '';
    const epNo = cur && next ? playableOf(cur).indexOf(next) + 1 : 0;
    const hi = `${tx(greetWord())}, ${esc(S.name || tx('שׁוֹמֵר'))}!`;
    const toMap = `<button class="btn go big pulse" id="playBtn">${icon('map')} ${tx('לַמַּפָּה')}</button>`;
    // מה יובל אומר: לפי המצב, ולפעמים – רמז לדף זהב או למשימה עם ההורה
    let say;
    if (allDone) say = 'הִצַּלְתָּ אֶת כָּל הַדַּפִּים! עַכְשָׁו אֲנִי כּוֹתֵב בִּשְׁבִילְךָ דַּפִּים חֲדָשִׁים...';
    else if (sleeping) say = has('practice') ? 'סֵפֶר הַזְּמַן נָח בַּלַּיְלָה. בֵּינְתַיִם – בּוֹא נִתְאַמֵּן!' : 'סֵפֶר הַזְּמַן נָח בַּלַּיְלָה. מָחָר – דַּפִּים חֲדָשִׁים!';
    else if (!next) say = 'הַמּוֹחֵק תָּלַשׁ דַּפִּים שֶׁל גִּבּוֹרִים מִכָּל הָעוֹלָם. בּוֹא לַמַּפָּה – וּבְחַר אֶת מִי נַצִּיל!';
    else {
      const lines = S.goldenNext ? ['✨ יֵשׁ לִי הַרְגָּשָׁה שֶׁהַדַּף הַבָּא יִהְיֶה מְיֻחָד מְאוֹד...']
        : cur.levels[0].free || S.done.length <= 1 ? ['הַהַרְפַּתְקָה מַתְחִילָה! מוּכָן?']
        : epNo === 1 ? [`הַיּוֹם מַתְחִילִים סִפּוּר חָדָשׁ: ${cur.name}!`]
        : !hist ? [`${cur.name} – הַפֶּרֶק הַבָּא מְחַכֶּה לְךָ!`, 'מָה יִקְרֶה בַּפֶּרֶק הַבָּא? יֵשׁ לִי הַפְתָּעָה...', 'מוּכָן? הַסִּפּוּר מַמְשִׁיךְ!']
        : [`${cur.name} מְחַכֶּה לְךָ – וְהַמּוֹחֵק כְּבָר בַּדֶּרֶךְ!`, 'הַדַּף הַבָּא כְּבָר רוֹעֵד... מַהֵר, לִפְנֵי שֶׁהוּא נִמְחָק!', 'מוּכָן לְעוֹד קְפִיצָה בַּזְּמַן? 🌀', 'רַק אַתָּה יָכוֹל לְהַצִּיל אֶת הַדַּף הַזֶּה!'];
      say = lines[(dayNo() + S.done.length) % lines.length];
    }
    if (!allDone && jointOn() && S.joint && S.joint.status === 'active' && S.joint.at === todayStr()) say = `יֵשׁ לְךָ מְשִׂימָה מְיֻחֶדֶת עִם ${SET.helperName || 'אַבָּא'}! 🤝 הִיא מְחַכָּה לְמַטָּה, בַּמְּשִׂימוֹת.`;
    const fresh = !S.done.includes('p1');   // 🆕 עוד לא פתח את סֵפֶר הַזְּמַן
    if (fresh) say = 'בָּרוּךְ הַבָּא לְשׁוֹמְרֵי הַזְּמַן! הַהַרְפַּתְקָה מַתְחִילָה בַּכַּפְתּוֹר הַיָּרֹק.';
    const hero = fresh ? heroHTML({ scene: 'library', kicker: icon('book') + tx('סֵפֶר הַזְּמַן'), title: tx('הַסֵּפֶר שֶׁנִּמְחַק'), hi, say,
        btn: `<button class="btn go big pulse" id="playBtn">${icon('book')} ${tx('מַתְחִילִים אֶת הַסִּפּוּר')}</button>` })
      : allDone ? heroHTML({ scene: 'library', kicker: icon('book') + tx('סֵפֶר הַזְּמַן'), title: tx('הִצַּלְתָּ אֶת כָּל הַדַּפִּים!'), hi, say,
        btn: `<button class="btn gold big" id="playBtn">${icon('map')} ${tx('לַמַּפָּה')}</button>` })
      : sleeping ? heroHTML({ scene: next ? next.scene : 'library', night: true, kicker: icon('moon') + tx(next ? 'הַפֶּרֶק הַבָּא' : 'סֵפֶר הַזְּמַן'), title: tx(next ? next.title : 'נִגְמְרוּ הַדַּפִּים שֶׁל הַיּוֹם'), hi, say,
        btn: `<span class="countdown">${icon('moon')} ${tx('נִפְתָּח בְּעוֹד')} <b>${untilTomorrow()}</b></span>${has('practice') ? `<button class="btn go" id="playBtn">${icon('practice')} ${tx('לַחֲדַר הָאִימּוּנִים')}</button>` : `<button class="btn gold" id="playBtn">${icon('shop')} ${tx('לְהִתְלַבֵּשׁ בַּחֲנוּת')}</button>`}` })
      : !next ? heroHTML({ scene: 'library', kicker: icon('map') + tx('מַפַּת סֵפֶר הַזְּמַן'), title: tx('אֶת מִי תַּצִּיל?'), hi, say, btn: toMap })
      : heroHTML({ scene: next.scene, kicker: icon('map') + tx(cur.name) + (place ? ' · ' + tx(place) : ''), title: tx(next.title), hi, say,
        text: cur.levels[0].free ? '' : `${tx('פֶּרֶק')} ${epNo} ${tx('מִתּוֹךְ')} ${playableOf(cur).length}`, btn: toMap });
    const owlPerch = has('owl') && S.owl ? `<button class="hero-owl" id="owlBtn" title="${owlName()}">${owlSVG(owlStage(S.owl.words))}</button>` : '';
    app.innerHTML = `<div class="lobby">${hero.replace('<div class="hero-txt">', owlPerch + '<div class="hero-txt">')}
      <div class="lobby-grid">${questsHTML()}
        <div class="uicard"><h3>${icon('map')} ${tx('הָעוֹלָמוֹת')}</h3><div class="worlds">${pfWorlds(WORLDS).map(w => `
          <button class="world ${w.open ? '' : 'locked'}" data-w="${w.id}">
            <span class="art">${worldArt(w.id)}</span>
            <span class="wtxt"><b>${tx(w.title)}</b><span>${tx(w.desc)}</span>${w.open ? '' : `<span class="lock-tag">${icon('lock')} ${lockTx(w.lockText)}</span>`}</span>
            ${w.open && loreState(S).news && FEATHER_WORLDS.includes(w.id) ? `<span class="w-fth ${loreState(S).f[w.id] ? 'got' : ''}" title="${tx(loreState(S).f[w.id] ? FEATHER.got : FEATHER.hint)}">🪶</span>` : ''}
          </button>`).join('')}</div></div>
      </div>
      <div class="lobby-foot"><button class="howto" id="pfMine">🎨 ${tx(PF.mine)}</button><button class="howto" id="howto">${icon('help')} ${tx('מָה זֶה מָה?')}</button>
        <button class="howto only-small" id="parentLink">${icon('gear')} ${tx('הַחְלָפַת שַׂחְקָן / הוֹרִים')}</button></div></div>`;
    prefetch(cur);
    // תמיד דרך המפה: שם בוחרים גיבור וממשיכים לפרק הבא שלו
    const firstStory = () => { sound('magic'); showCover(); };
    // לפני הפתיחה: כל דרך מובילה לספר. נוגעים בעולם – יובל מסביר ומצביע על הכפתור הירוק
    const firstFirst = () => { const ln = 'קֹדֶם פּוֹתְחִים אֶת סֵפֶר הַזְּמַן – וְאָז כָּל הָעוֹלָמוֹת נִפְתָּחִים! גַּע בַּכַּפְתּוֹר הַיָּרֹק.';
      if ($('#yuvalSay')) $('#yuvalSay').innerHTML = words(ln); talk(); kNarrate(ln); sound('pop'); window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => bump($('#playBtn')), 350); };
    $('#playBtn').onclick = () => { if (fresh) firstStory(); else if (sleeping && !allDone) { if (has('practice')) showPractice(); else showShop(); } else showMap(world); };
    $('#keeperBtn').onclick = () => { sound('pop'); setTimeout(showShop, 200); };
    $('#pfMine').onclick = () => { sound('tap'); showProfile(); };
    // יובל חי: לוחצים עליו – והוא מספר עוד משהו (עובדה מהקלפים שאספת, או בדיחה על המוחק)
    let yi = 0; const yl = [say, ...yuvalLines()];
    const talk = () => { const g = $('#stGreet'); if (!g) return; g.classList.add('talk'); clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove('talk'), 2600); };
    talk(); if (KIDS()) setTimeout(() => { if (screen !== 'worlds' || overlayOpen() || kLocked || tour) return; const seen = (S.kd.seen = S.kd.seen || {}); const more = kMore('worlds'), full = S.kd.homeDay !== todayStr(); if (full) { S.kd.homeDay = todayStr(); save(); }
      if (!seen.worlds) { seen.worlds = 1; save(); kNarrate(`${K_SCREEN.worlds} ${more}`); } else kNarrate(full ? `${say} ${more}` : say); }, 600);
    $('#yuvalBtn').onclick = () => { yi = (yi + 1) % yl.length; $('#yuvalSay').innerHTML = words(yl[yi]); sound('pop'); bump($('#yuvalBtn')); talk(); kNarrate(yl[yi]); };
    // 🔊 ינאי (לא קורא): נגיעה ראשונה באריח – אומרים בקול מה זה; נגיעה שנייה באותו אריח – נכנסים
    if (KIDS()) { let armed = null, armT = 0;
      app.querySelector('.lobby').addEventListener('click', e => {
        const t = e.target.closest('.quest, .world'); if (!t) return;
        if (armed === t && Date.now() - armT < 8000) { t.classList.remove('armed'); armed = null; return; }   // נגיעה שנייה – ממשיכים כרגיל
        e.stopPropagation(); e.preventDefault();
        if (armed) armed.classList.remove('armed'); armed = t; armT = Date.now(); t.classList.add('armed');
        const name = (t.querySelector('b')?.textContent || '').replace(/[←→]/g, ' ').trim();
        const n = S.kd.tapHint = (S.kd.tapHint || 0) + 1; if (n <= 4) save();
        sound('pop'); bump(t); kNarrate(n <= 4 ? `${name}. ${'גַּע שׁוּב כְּדֵי לְהִכָּנֵס!'}` : name);
      }, true); }
    if ($('#qWheel')) $('#qWheel').onclick = () => { sound('tap'); showWheel(); };
    if ($('#qTreas')) $('#qTreas').onclick = () => { sound('tap'); TAB_GO.map(); };
    if ($('#qTmr')) $('#qTmr').onclick = () => { sound('tap'); tmrInfo(); };
    if ($('#qPlan')) $('#qPlan').onclick = () => { sound('tap'); if (S.plan) planInfo(); else showPlan(); };
    if ($('#qGift')) $('#qGift').onclick = () => { sound('tap'); openGift(false).then(() => showWorlds(true)); };
    $('#qPages').onclick = () => { if (fresh) firstFirst(); else if (sleeping) showSleep(world, false); else showMap(world); };
    if ($('#qPractice')) $('#qPractice').onclick = showPractice;
    if ($('#qGoal')) $('#qGoal').onclick = () => showTickets();
    if ($('#qDuel')) $('#qDuel').onclick = () => { setTab('practice'); playDuel(showPractice); };
    if ($('#qJoint')) $('#qJoint').onclick = () => { sound('tap'); showJoint(); };
    if ($('#qLab')) $('#qLab').onclick = () => { sound('tap'); showLab(); };
    if ($('#qPaper')) $('#qPaper').onclick = () => { sound('tap'); showPaper(); };
    if ($('#qProg')) $('#qProg').onclick = () => { sound('tap'); showProgress(); };
    if ($('#qNudge')) $('#qNudge').onclick = () => { const s = nudgeLive(nudgeState(S)), pt = s && nextPart(s); if (pt) nudgeGo(pt.key); else { sound('tap'); bump($('#qNudge')); } };
    if ($('#qSurprise')) $('#qSurprise').onclick = () => { if (sleeping) showSleep(world, false); else showMap(world); };
    if ($('#qOwl')) $('#qOwl').onclick = showOwl;
    if ($('#qRoad')) $('#qRoad').onclick = showRoad;
    if ($('#owlBtn')) $('#owlBtn').onclick = () => { sound('pop'); showOwl(); };
    $('#qStreak').onclick = showStreak;
    if ($('#qRiddle')) $('#qRiddle').onclick = () => showRiddle();
    if ($('#qBoard')) $('#qBoard').onclick = showBoard;
    app.querySelectorAll('.world').forEach(b => b.onclick = () => {
      const w = WORLDS.find(x => x.id === b.dataset.w);
      if (fresh && w.open) { firstFirst(); return; }
      if (w.open) showMap(w.id); else shake(b);
    });
    $('#howto').onclick = () => startTour('worlds', false);
    $('#parentLink').onclick = askExit;
    window.scrollTo(0, 0);
    refreshBar();
    if (!quiet) { checkInbox().then(() => setTimeout(homeMoments, 350)); maybeTutorial(); }
  }

  /* ---------------- מפת העולם ---------------- */
  const chCache = {};
  function chaptersOf(world) {   // התוכן לא משתנה – מחשבים פעם אחת, כדי שהשוואות בין פרקים יעבדו
    if (chCache[world]) return chCache[world];
    const out = [];
    LEVELS[world].forEach((l, i) => {
      if (l.chapter || !out.length) out.push({ id: l.id, name: l.chapter || l.title, levels: [] });
      out[out.length - 1].levels.push({ ...l, idx: i });
    });
    return (chCache[world] = out);
  }
  let mapSel = null;
  // 🗝️ אוצר יומי: מתחבא כל יום במקום אחר במפה (אחרי הפרק הראשון)
  const treasureDue = () => S.done.length >= 1 && hiddenState(S).map !== todayStr();
  function mapTreasure() {
    if (!treasureDue()) return '';
    const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), r = k => ((seed * 9301 + k * 49297) % 233280) / 233280;
    return `<button class="mtreas" id="mTreas" style="left:${Math.round(6 + r(1) * 84)}%;top:${Math.round(12 + r(2) * 72)}%" aria-label="🗝️">🗝️</button>`;
  }
  function showMap(world) {
    closeOverlay(); screen = 'map'; mapWorld = world; if (LEVELS[world] && S.lastWorld !== world) { S.lastWorld = world; save(); } setTab('map'); nudgePayLater();
    const chs = chaptersOf(world), cur = curChapter(world), noPages = pagesLeftToday() <= 0;
    const chState = c => {
      if (!chAvail(world, c)) return 'locked';
      if (chDone(c)) return 'done';
      if (c === cur) return noPages && !c.levels[0].free ? 'sleep' : 'current';
      return chStarted(c) ? 'started' : 'open';
    };
    // מסלולים: בתוך גיבור שהתחילו, ובין גיבורים שכבר הצילו (לפי סדר הסיפור)
    const segs = [];
    chs.forEach((c, k) => {
      const pos = MAPPOS[c.id]; if (!pos) return;
      if (pos.route && chStarted(c)) { let prev = pos.from || pos.dot; pos.route.forEach((r, n) => { const lvDone = c.levels[n + 1] && S.done.includes(c.levels[n + 1].id); segs.push({ from: prev, to: [r[0], r[1]], done: !!lvDone }); prev = [r[0], r[1]]; }); }
      const nc = chs[k + 1], nx = nc && MAPPOS[nc.id];
      if (nx && chDone(c) && (chDone(nc) || chStarted(nc))) segs.push({ from: pos.dot, to: nx.dot, done: chDone(nc) });
    });
    const firstOpen = chs.find(c => chAvail(world, c) && !chDone(c));
    if (!mapSel || !chs.find(c => c.id === mapSel)) mapSel = (cur || firstOpen || chs[0]).id;
    const pct = (v, m) => (v / m * 100).toFixed(2) + '%';
    const wmeHTML = `<span class="wme">${keeperSVG(S.equipped, { head: true, look: S.look })}</span>`;
    const pins = chs.map(c => {
      const pos = MAPPOS[c.id]; if (!pos) return '';
      const st = chState(c), first = c.levels.find(l => !l.locked) || c.levels[0];
      const doneN = c.levels.filter(l => S.done.includes(l.id)).length, total = c.levels.filter(l => !l.locked).length;
      const art = pos.art || first.scene;   // לכל גיבור ציור משלו (לא חוזר על עצמו)
      const inner = st === 'locked' && !art ? '<span class="wq">?</span>' : scene(art || 'library', { night: st === 'sleep' }) + (st === 'locked' ? `<div class="lockveil">${icon('lock')}</div>` : '');
      const ring = st === 'done' ? 100 : total && doneN ? Math.round(doneN / total * 100) : 0;
      return `<button class="wpin ${st} ${c.id === mapSel ? 'sel' : ''}" data-ch="${c.id}" style="left:${pct(pos.pin[0], MAP_W)};top:${pct(pos.pin[1], MAP_H)};--p:${ring}">
          ${c.id === mapSel ? wmeHTML : ''}
          <span class="wdw">${ring ? '<span class="wring"></span>' : ''}<span class="wdisc">${inner}</span>${st === 'done' ? '<span class="wcrown">👑</span>' : ''}</span>${pos.e && st !== 'locked' ? `<span class="wemb ${pos.eside === 'r' ? 'r' : ''}">${pos.e}</span>` : ''}
          <span class="wlabel">${tx(c.name)}${total ? ` <small>${doneN}/${total}</small>` : ''}</span>
        </button>`;
    }).join('');
    // סיכה אדומה במקום האמיתי של כל גיבור + קו אל העיגול שלו. הגיבור שבחרת – קו זהב, סיכה קופצת ושם המקום
    const stemsSVG = () => [...chs].sort((a, b) => (a.id === mapSel) - (b.id === mapSel)).map(c => {
      const p2 = MAPPOS[c.id]; if (!p2 || (p2.pin[0] === p2.dot[0] && p2.pin[1] === p2.dot[1])) return '';
      const sel = c.id === mapSel, lk = !chAvail(world, c), [dx, dy] = p2.dot, [px, py] = p2.pin;
      const place = tx(p2.place || '').split(' – ')[0];
      return `<g class="wst ${sel ? 'sel' : ''} ${lk ? 'lk' : ''}"><path class="wst-l" d="M${px} ${py}L${dx} ${dy}"/>
        <g transform="translate(${dx} ${dy})"><g class="wst-m"><path d="M0 0C-2.6 -4.5 -7 -8 -7 -12.5A7 7 0 1 1 7 -12.5C7 -8 2.6 -4.5 0 0Z"/><circle cy="-12.5" r="2.8"/></g></g>
        ${sel ? `<text class="wst-t" x="${dx}" y="${dy + 15}" text-anchor="middle">${place}</text>` : ''}</g>`;
    }).join('');
    // תחנות בדרך (🏜️ 🏯 🐘 ...) – רק לגיבורים שכבר התחלת, כדי שהמפה תישאר ברורה
    const waypoints = chs.filter(c => chStarted(c) || c.id === mapSel).map(c => (MAPPOS[c.id]?.route || []).map(r => `<span class="wway" style="left:${pct(r[0], MAP_W)};top:${pct(r[1], MAP_H)}">${r[2]}</span>`).join('')).join('');
    const ctaFor = c => {
      const st = chState(c), nx = chNext(c), name = tx(c.name);
      if (st === 'locked') return `<button class="btn ghost next-cta" disabled>${icon('lock')} ${!playableOf(c).length ? tx('בְּקָרוֹב...')
        : !S.done.includes(LEVELS.history[0].id) ? tx('נִפְתָּח אַחֲרֵי הַפְּתִיחָה בְּעוֹלַם הַגִּבּוֹרִים')
        : freeMode() ? tx('הַגִּבּוֹר הַזֶּה נִפְתָּח אַחֲרֵי שֶׁתַּצִּיל אֶת כָּל הַשְּׁאָר') : tx('נִפְתָּח אַחֲרֵי הַגִּבּוֹר הַקּוֹדֵם')}</button>`;
      if (st === 'done') return `<button class="btn ghost next-cta" disabled>${icon('check')} ${tx('הִצַּלְתָּ אֶת כָּל הַפְּרָקִים שֶׁל')} ${name}!</button>`;
      if (noPages && !c.levels[0].free) return `<button class="btn next-cta sleep" id="nextCta">${icon('moon')} ${tx('הַפֶּרֶק הַבָּא נִפְתָּח מָחָר')}</button>`;
      const n = playableOf(c).indexOf(nx) + 1;
      return `<button class="btn go next-cta pulse" id="nextCta">${icon('play')} ${c.levels[0].free ? tx(nx.title) : `${name} · ${tx('פֶּרֶק')} ${n}: ${tx(nx.title)}`}</button>`;
    };
    let newDot = false; const wantDot = id => { if (newDot || id === world || !worldHasNext(id) || chaptersOf(id).some(chStarted)) return false; newDot = true; return true; };
    const wm = WORLD_MAP[world], bgMap = !wm ? worldMapSVG(segs) : wm.kind === 'world' ? worldMapSVG(segs, { inset: false, title: tx(wm.title) }) : themeMapSVG(world, segs);
    const ows = openWorlds(), wtabs = ows.length < 2 ? '' : `<div class="wtabs">${ows.map(id => { const w = WORLDS.find(x => x.id === id);
      return `<button class="wtab ${id === world ? 'on' : ''}" data-w="${id}"><span>${w.e}</span>${tx(w.short || w.title)}${wantDot(id) ? '<i class="wnew"></i>' : ''}</button>`; }).join('')}</div>`;
    const Lr = loreState(S), loreLine = Lr.news && WORLD_LORE[world] ? (loreFinale(S) ? WORLD_LORE_AFTER : WORLD_LORE[world]) : '', fw = FEATHER_WORLDS.includes(world);
    const loreStrip = loreLine ? `<button class="lore-strip" id="loreStrip"><span class="ls-ic">🖋️</span><span class="ls-t">${tx(loreLine)}</span>${fw ? `<span class="ls-f ${Lr.f[world] ? 'got' : ''}">🪶 ${Lr.f[world] ? icon('check') : '?'}</span>` : ''}</button>` : '';
    app.innerHTML = `${wtabs}${loreStrip}<div class="wmap-scroll ${wm && wm.kind === 'scene' ? 'theme' : ''}"><div class="wmap">${bgMap}
        <svg class="wstems" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="xMidYMid meet">${stemsSVG()}</svg>
        ${waypoints}${pins}${mapTreasure()}${mapProgress(chs)}</div></div>
      <div class="cta-wrap" id="ctaWrap"></div>
      <div id="chSheet"></div>`;
    const drawSheet = () => {
      const c = chs.find(x => x.id === mapSel), st = chState(c), pos = MAPPOS[c.id], next = st === 'locked' ? null : chNext(c), nextSleeping = noPages && !c.levels[0].free;
      $('#ctaWrap').innerHTML = ctaFor(c);
      const nc = $('#nextCta');
      if (nc) nc.onclick = () => { if (nextSleeping) showSleep(world, false); else playLevel(world, next.idx); };
      $('#chSheet').innerHTML = `<div class="sheet uicard"><div class="sheet-head"><b>${tx(c.name)}</b><span>📍 ${tx(pos?.place || '')}</span></div>
        <div class="pages">${c.levels.map((l, k) => {
          const done = S.done.includes(l.id), isNext = next && l.id === next.id, sleeping = isNext && nextSleeping;
          const avail = !l.locked && (done || (isNext && !sleeping));
          const stars = S.stars[l.id] || 0;
          return `<button class="page ${done ? 'done' : ''} ${isNext && !sleeping ? 'next' : ''} ${avail ? '' : 'off'}" data-i="${l.idx}" ${l.locked ? 'disabled' : ''}>
            <span class="pthumb">${l.locked ? '<span class="wq">?</span>' : scene(l.scene, { night: sleeping })}${!avail && !sleeping && !l.locked ? `<span class="lockveil">${icon('lock')}</span>` : ''}${sleeping ? `<span class="lockveil moon">${icon('moon')}</span>` : ''}</span>
            ${c.levels.length > 1 && !l.locked ? `<span class="pep">${tx('פֶּרֶק')} ${k + 1}</span>` : ''}<span class="ptitle">${tx(l.title)}</span>
            <span class="pstate">${done ? `${icon('star').repeat(stars)}${icon('starOff').repeat(3 - stars)}${S.aluf[l.id] ? icon('trophy') : ''}` : isNext && !sleeping ? `${tx('שַׂחֵק')}` : sleeping ? tx('נִפְתָּח מָחָר') : icon('lock')}</span>
          </button>`;
        }).join('')}</div></div>`;
      $('#chSheet').querySelectorAll('.page').forEach(b => b.onclick = () => {
        const l = LEVELS[world][+b.dataset.i];
        if (S.done.includes(l.id)) playLevel(world, +b.dataset.i);
        else if (next && l.id === next.id) { if (nextSleeping) showSleep(world, false); else playLevel(world, +b.dataset.i); }
        else { shake(b); sound('bad'); toast({ e: '🔒', name: K_SCREEN.pageLocked }, 'עוֹד נָעוּל'); kNarrate(K_SCREEN.pageLocked); }
      });
    };
    drawSheet(); prefetch(chs.find(x => x.id === mapSel));
    if ($('#mTreas')) $('#mTreas').onclick = e => { const b = e.currentTarget, H = hiddenState(S); if (H.map === todayStr()) return;
      H.map = todayStr(); b.disabled = true; b.classList.add('got'); sound('chest'); confetti(30); addCoins(MAP_TREASURE_COINS, b); save(); store.log('map_treasure');
      toast({ e: '🗝️', name: `${plus(MAP_TREASURE_COINS)} מַטְבְּעוֹת` }, 'מָצָאתָ אֶת הָאוֹצָר שֶׁל הַיּוֹם!', true);
      kNarrate('מָצָאתָ אֶת הָאוֹצָר שֶׁל הַיּוֹם! מָחָר הוּא יִתְחַבֵּא בְּמָקוֹם אַחֵר.');
      setTimeout(() => b.remove(), 900); };
    app.querySelectorAll('.wtab').forEach(b => b.onclick = () => { if (b.dataset.w !== world) { sound('page'); showMap(b.dataset.w); } });
    if ($('#loreStrip')) $('#loreStrip').onclick = () => { sound('pop'); const t = fw ? (Lr.f[world] ? FEATHER.got : FEATHER.hint) : loreLine; toast({ e: '🪶', name: t }, 'יוּבַל:', true); kNarrate(KIDS() ? loreLine : ''); };
    // 🪶 עולם שכבר סיימו בו הכול (לפני שהסיפור התרחב) – הנוצה מחכה כבר עכשיו
    if (Lr.news && fw && !Lr.f[world] && !worldHasNext(world) && chaptersOf(world).some(chDone)) Lr.pend = world;
    if (Lr.pend) setTimeout(() => { if (screen === 'map' && !overlayOpen() && !destroyed) featherMoment().then(r => { if (r && screen === 'map') showMap(world); }); }, 700);
    app.querySelectorAll('.wpin').forEach(b => b.onclick = () => {
      mapSel = b.dataset.ch; app.querySelectorAll('.wpin').forEach(x => x.classList.toggle('sel', x === b));
      app.querySelector('.wme')?.remove(); b.insertAdjacentHTML('afterbegin', wmeHTML); app.querySelector('.wstems').innerHTML = stemsSVG(); drawSheet(); sound('page');
      const cta = $('#ctaWrap .next-cta'); if (cta) { cta.classList.remove('wob'); void cta.offsetWidth; cta.classList.add('wob'); }
      if (KIDS()) { const c = chs.find(x => x.id === mapSel); kNarrate(`${c && c.name ? c.name + '. ' : ''}${chState(c) === 'locked' ? K_SCREEN.mapLocked : (kMore('map') || K_SCREEN.mapGo)}`); }
      prefetch(chs.find(x => x.id === mapSel));
    });
    kScreen('map', $('#nextCta') ? 'נַמְשִׁיךְ בַּסִּפּוּר!' : 'בְּחַר גִּבּוֹר בַּמַּפָּה!');
    // בטלפון: גוללים את המפה לפרק הנוכחי
    const sc = app.querySelector('.wmap-scroll'), cp = app.querySelector('.wpin.sel');
    if (sc && cp && sc.scrollWidth > sc.clientWidth) setTimeout(() => cp.scrollIntoView({ inline: 'center', block: 'nearest' }), 100);
    { const wt = app.querySelector('.wtabs'), on = wt && wt.querySelector('.wtab.on'); if (on && wt.scrollWidth > wt.clientWidth) wt.scrollLeft += on.getBoundingClientRect().left - wt.getBoundingClientRect().left - (wt.clientWidth - on.offsetWidth) / 2; }
    window.scrollTo(0, 0);
    refreshBar(); checkInbox(); maybeTutorial();
  }

  /** 🏆 כמה גיבורים/סיפורים כבר הצלת בעולם הזה – פס התקדמות קטן בפינת המפה */
  function mapProgress(chs) {
    const hs = chs.filter(c => !c.levels[0].free && playableOf(c).length); if (hs.length < 2) return '';
    const d = hs.filter(chDone).length, eps = hs.reduce((a, c) => a + playableOf(c).length, 0), epd = hs.reduce((a, c) => a + playableOf(c).filter(l => S.done.includes(l.id)).length, 0);
    return `<div class="wprog" title="${d}/${hs.length}"><span class="wp-ic">🏆</span><b><bdi dir="ltr">${d}/${hs.length}</bdi></b><span class="wp-bar"><i style="width:${Math.max(4, Math.round(epd / Math.max(1, eps) * 100))}%"></i></span></div>`;
  }

  function showCards() {
    closeOverlay(); screen = 'cards'; setTab('cards');
    kScreen('cards');
    const total = Object.keys(CARDS).length;
    const BL = badgeList(), nb = BL.filter(b => (S.badges || {})[b.id]).length;
    // בגן: נוגעים בתג / קלף / חיה – ושומעים מה זה (data-say)
    const sayAttr = t => KIDS() ? ` data-say="${esc(t)}" role="button" tabindex="0"` : '';
    const badgesHTML = has('badges') ? `<h2 class="big-title sub">${tx('הַתָּגִים שֶׁלִּי')}</h2>
        <div class="cards-meter"><div class="qbar"><i style="width:${Math.round(nb / BL.length * 100)}%"></i><span>${nb}/${BL.length}</span></div></div>
        <div class="badges">${BL.map(b => { const got = (S.badges || {})[b.id];
          return `<div class="bdg ${got ? '' : 'off'}"${sayAttr(got ? `${bName(b)}! ${bDesc(b)}` : `${bName(b)}. עוֹד לֹא קִבַּלְתָּ אֶת הַתָּג הַזֶּה. ${bDesc(b)}`)}><span class="be">${got ? b.e : icon('lock')}</span><b>${tx(bName(b))}</b><small>${tx(bDesc(b))}</small></div>`; }).join('')}</div>` : '';
    // התגים קודם (מעט ומרגשים), אחר כך הקלפים
    const H = hiddenState(S);
    const albumHTML = `<h2 class="big-title sub">🐾 ${tx('הַחַיּוֹת הַנִּסְתָּרוֹת')}</h2>
      <p class="story album-tip">${tx('בְּכָל פֶּרֶק מִתְחַבֵּאת חַיָּה בְּאַחַד הַצִּיּוּרִים. תִּסְתַּכֵּל טוֹב – וְגַע בָּהּ!')}</p>
      <div class="cards-meter"><div class="qbar"><i style="width:${Math.round(H.found.length / ANIMALS.length * 100)}%"></i><span>${H.found.length}/${ANIMALS.length}</span></div></div>
      <div class="album">${(() => { const got = ANIMALS.map((a, i) => [a, i]).filter(([, i]) => H.found.includes(i)), left = ANIMALS.length - got.length, show = Math.min(left, 6);
        return got.map(([[e, n]]) => `<div class="alb on"${sayAttr(n)}><span>${e}</span><b>${tx(n)}</b></div>`).join('') + '<div class="alb"><span>❔</span><b>???</b></div>'.repeat(show)
          + (left > show ? `<div class="alb more"><span>+${left - show}</span><b>${tx('מְחַכּוֹת לְךָ')}</b></div>` : ''); })()}</div>`;
    // 🪶 הנוצות של המוחק – והרמזים שכבר נמצאו (אפשר לקרוא שוב)
    const nf = feathersFound(S), featherHTML = !loreState(S).news ? '' : `<h2 class="big-title sub">🪶 ${tx('הַנּוֹצוֹת שֶׁל הַמּוֹחֵק')}</h2>${featherRow()}
      ${KIDS() ? '' : `<div class="fth-clues uicard">${nf ? CLUES.slice(0, nf).map((c, i) => `<p><b>${i + 1}.</b> ${tx(c)}</p>`).join('') : `<p>${tx('עוֹד לֹא מָצָאתָ נוֹצוֹת. סַיֵּם פֶּרֶק בְּאֶחָד הָעוֹלָמוֹת – וְתִמְצָא אֶת הָרִאשׁוֹנָה!')}</p>`}</div>`}`;
    const galHTML = (S.paperN || 0) > 0 ? `<button class="btn gold gal-open" id="galOpen">🖼️ ${tx('הַתַּעֲרוּכָה שֶׁלִּי')} <bdi>(${S.paperN})</bdi></button>` : '';
    app.innerHTML = `<h1 class="big-title">${tx('הָאֹסֶף שֶׁלִּי')}</h1>${galHTML}${featherHTML}${badgesHTML}${albumHTML}
      ${badgesHTML ? `<h2 class="big-title sub">${tx('הַקְּלָפִים')}</h2>` : ''}
      <div class="cards-meter"><div class="qbar"><i style="width:${Math.round(S.cards.length / total * 100)}%"></i><span>${S.cards.length}/${total}</span></div></div>
      <div class="cards">${(() => { const all = Object.entries(CARDS), mine = all.filter(([id]) => S.cards.includes(id)), rest = all.filter(([id]) => !S.cards.includes(id)), show = rest.slice(0, 4);
        return [...mine, ...show].map(([id, c]) => {
          const has = S.cards.includes(id);
          return `<div class="ccard ${has ? '' : 'off'}"${sayAttr(has ? `${c.name}. ${c.fact}` : 'קְלָף שֶׁעוֹד לֹא מָצָאתָ. מַצִּילִים עוֹד דַּפִּים – וּמְגַלִּים אוֹתוֹ.')}><div class="e">${c.e}</div><b>${has ? tx(c.name) : '???'}</b><small>${tx(has ? c.fact : 'הַצֵּל עוֹד דַּפִּים כְּדֵי לְגַלּוֹת')}</small></div>`;
        }).join('') + (rest.length > show.length ? `<div class="ccard off more"><div class="e">+${rest.length - show.length}</div><b>${tx('עוֹד קְלָפִים')}</b><small>${tx('מְחַכִּים בַּפְּרָקִים הַבָּאִים')}</small></div>` : ''); })()}</div>
      <div id="factsBox"></div>
      <div class="credit">${GUIDE_CREDIT}</div>`;
    if ($('#galOpen')) $('#galOpen').onclick = () => { sound('tap'); showGallery(); };
    if (KIDS()) app.querySelectorAll('[data-say]').forEach(el => { el.onclick = () => { sound('tap'); app.querySelectorAll('.k-said').forEach(x => x.classList.remove('k-said')); el.classList.add('k-said'); kNarrate(el.dataset.say); }; });
    if (has('bonus')) loadBonus().then(() => {
      const box = $('#factsBox'); if (!box || screen !== 'cards') return;
      const B = bonusState(), mine = BONUS.BONUS_FACTS.filter(f => B.facts.includes(f.id));
      box.innerHTML = `<h2 class="big-title" style="font-size:34px;margin-top:28px">${tx('עֻבְדּוֹת מַדְהִימוֹת')}</h2>
        <div class="cards-meter"><div class="qbar"><i style="width:${Math.round(mine.length / BONUS.BONUS_FACTS.length * 100)}%"></i><span>${mine.length}/${BONUS.BONUS_FACTS.length}</span></div></div>
        ${mine.length ? `<div class="facts-list">${mine.map(f => `<div class="fcard flat"><span class="fe">${f.e}</span><small>${heroName(f.hero)}</small><p>${tx(f.text)}</p></div>`).join('')}</div>`
          : `<p class="subtitle">${tx('קוֹנִים חֲבִילוֹת עֻבְדּוֹת בַּחֲנוּת – בַּלְּשׁוֹנִית "בּוֹנוּסִים".')}</p>`}`;
    }).catch(() => {});
  }

  /* ---------------- חנות הציוד ---------------- */
  let shopTab = 'hat', tryOn = null;
  /* ---- בונוסים בחנות: סיפורי בונוס וחבילות עובדות מדהימות (נטענים רק כשצריך) ---- */
  let BONUS = null, bonusLoading = null;
  const loadBonus = () => bonusLoading || (bonusLoading = import('./bonus.js').then(m => (BONUS = m)).catch(e => { bonusLoading = null; throw e; }));
  const FACT_PRICE = () => SET.factPackPrice ?? 50;
  const bonusState = () => (S.bonus = { owned: [], read: [], facts: [], ...(S.bonus || {}) });
  const heroMet = heroId => { const ch = chaptersOf('history').find(c => c.id === heroId); return !!ch && chStarted(ch); };
  const heroName = heroId => tx(chaptersOf('history').find(c => c.id === heroId)?.name || '');
  function bonusGridHTML() {
    if (!BONUS) return `<div class="loading-page small">${icon('book')}<b>${tx('פּוֹתְחִים...')}</b></div>`;
    const B = bonusState();
    const pool = BONUS.BONUS_FACTS.filter(f => heroMet(f.hero) && !B.facts.includes(f.id));
    const allFacts = BONUS.BONUS_FACTS.length;
    let h = `${tipHTML('bonus')}<button class="bitem pack ${pool.length ? '' : 'off'}" id="factPack">
        <span class="bpack">${['❓', '❓', '❓'].map((q, i) => `<i style="--r:${(i - 1) * 9}deg">${q}</i>`).join('')}</span>
        <span class="btxt"><b>${tx('חֲבִילַת עֻבְדּוֹת מַדְהִימוֹת')}</b><small>${pool.length ? `${Math.min(3, pool.length)} ${tx('עֻבְדּוֹת מַפְתִּיעוֹת עַל הַגִּבּוֹרִים שֶׁפָּגַשְׁתָּ')}` : tx('פְּגֹשׁ עוֹד גִּבּוֹרִים כְּדֵי לְגַלּוֹת עוֹד עֻבְדּוֹת')}</small>
          <small class="bcount">${icon('cards')} ${B.facts.length}/${allFacts} ${tx('בָּאֹסֶף')}</small></span>
        <span class="sprice">${pool.length ? FACT_PRICE() + ' ' + icon('coin') : icon('lock')}</span></button>`;
    h += `<div class="bstories">${BONUS.BONUS_STORIES.map(b => {
      const own = B.owned.includes(b.id), read = B.read.includes(b.id), met = heroMet(b.hero);
      return `<button class="bitem story ${own ? 'own' : ''} ${met || own ? '' : 'off'}" data-b="${b.id}">
        <span class="bthumb">${scene(b.scene, {})}${met || own ? '' : `<span class="lockveil">${icon('lock')}</span>`}${read ? `<span class="bdone">${icon('check')}</span>` : ''}</span>
        <span class="btxt"><small class="bhero">${heroName(b.hero)}</small><b>${tx(b.title)}</b></span>
        <span class="sprice">${own ? (read ? tx('קְרָא שׁוּב') : tx('לִקְרֹא')) : met ? b.price + ' ' + icon('coin') : tx('פְּגֹשׁ קֹדֶם אֶת') + ' ' + heroName(b.hero)}</span>
      </button>`;
    }).join('')}</div>`;
    return h;
  }
  function bindBonus() {
    if (!BONUS) return;
    const B = bonusState();
    $('#factPack').onclick = () => {
      const pool = BONUS.BONUS_FACTS.filter(f => heroMet(f.hero) && !B.facts.includes(f.id));
      if (!pool.length) { shake($('#factPack')); return; }
      if (S.coins < FACT_PRICE()) { sound('bad'); shake($('#factPack')); fly(`${tx('חֲסֵרִים')} ${FACT_PRICE() - S.coins}`, $('#coinsPill')); return; }
      S.coins -= FACT_PRICE(); refreshBar();
      const got = pool.sort(() => Math.random() - .5).slice(0, 3);
      B.facts.push(...got.map(f => f.id)); save(); store.log('facts_pack', { facts: got.map(f => f.id) });
      openFactPack(got);
    };
    app.querySelectorAll('.bitem.story').forEach(el => el.onclick = () => {
      const b = BONUS.BONUS_STORIES.find(x => x.id === el.dataset.b), own = B.owned.includes(b.id);
      if (own) { playBonus(b); return; }
      if (!heroMet(b.hero)) { shake(el); return; }
      overlay(`<div class="bprev">${scene(b.scene, {})}</div><div class="qlabel">${icon('book')} ${tx('סִפּוּר בּוֹנוּס')} · ${heroName(b.hero)}</div>
        <h2 class="display" style="font-size:28px;margin:6px 0">${tx(b.title)}</h2>
        <p class="small">${tx('סִפּוּר אֲמִתִּי שֶׁלֹּא מוֹפִיעַ בָּעוֹנָה. אַחֲרֵי שֶׁקּוֹנִים – אֶפְשָׁר לִקְרֹא אוֹתוֹ שׁוּב וָשׁוּב.')}</p>
        <div class="row" style="justify-content:center">${S.coins >= b.price ? `<button class="btn go" id="bBuy">${tx('לִקְנוֹת וְלִקְרֹא')} · ${b.price} ${icon('coin')}</button>`
          : `<span class="hint">${icon('coin')}<span>${tx('חֲסֵרִים לְךָ עוֹד')} ${b.price - S.coins} ${tx('מַטְבְּעוֹת')}</span></span>`}<button class="btn ghost" id="bNo">${tx('אַחַר כָּךְ')}</button></div>`);
      $('#bNo').onclick = closeOverlay;
      if ($('#bBuy')) $('#bBuy').onclick = () => {
        S.coins -= b.price; B.owned.push(b.id); save(); refreshBar(); sound('win'); confetti(30);
        store.log('bonus_buy', { story: b.id, price: b.price }); playBonus(b);
      };
    });
  }
  function openFactPack(got) {
    sound('magic');
    overlay(`<div class="ar-banner small">${icon('cards')}<span>${tx('עֻבְדּוֹת מַדְהִימוֹת!')}</span></div>
      <div class="facts-open">${got.map((f, i) => `<div class="fcard" style="animation-delay:${.25 + i * .45}s"><span class="fe">${f.e}</span><small>${heroName(f.hero)}</small><p>${tx(f.text)}</p></div>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn go" id="fOk">${tx('וָאוּ!')} ${icon('next')}</button></div>`);
    got.forEach((_, i) => setTimeout(() => sound('star', i), 300 + i * 450));
    $('#fOk').onclick = () => { closeOverlay(); showShop(); };
  }
  function playBonus(b) {
    const lvl = { id: b.id, title: b.title, scene: b.scene, steps: b.steps, free: true, bonus: true };
    L = { world: 'bonus', idx: -1, lvl, step: 0, mistakes: 0, lastRead: null, replay: bonusState().read.includes(b.id), start: Date.now(), words: 0 };
    screen = 'level'; closeOverlay(); setFocus(askLeave);
    renderStep();
  }
  function finishBonus() {
    const B = bonusState(), id = L.lvl.id, first = !B.read.includes(id);
    if (first) B.read.push(id); S.cards = S.cards || []; save();
    store.log('bonus_read', { story: id, mistakes: L.mistakes, seconds: Math.round((Date.now() - L.start) / 1000) });
    sound('win'); confetti(50); setProg(100); setActions('');
    overlay(`<div class="vbanner">${tx('סִפּוּר בּוֹנוּס!')}</div><div class="restored">${scene(L.lvl.scene, {})}</div>
      <p class="story" style="font-size:22px">${tx(first ? 'קָרָאתָ סִפּוּר שֶׁרַק מְעַטִּים מַכִּירִים. עַכְשָׁו אַתָּה יוֹדֵעַ!' : 'כָּל הַכָּבוֹד – קָרָאתָ אוֹתוֹ שׁוּב!')}</p>
      <div class="row" style="justify-content:center"><button class="btn go big" id="bDone">${tx('לַחֲנוּת')} ${icon('next')}</button></div>`);
    $('#bDone').onclick = () => { closeOverlay(); shopTab = 'bonus'; showShop(); };
  }
  function lockInfo(it) {
    if (!it.lock) return null;
    const have = { aluf: Object.keys(S.aluf || {}).length, pages: S.done.length, streak: S.streak.count };
    const [k, need] = Object.entries(it.lock)[0];
    const label = { aluf: 'גְּבִיעֵי אַלּוּף 🏆', pages: 'דַּפִּים שֶׁהִצַּלְתָּ 📖', streak: 'יָמִים בָּרֶצֶף 🔥' }[k];
    return have[k] >= need ? null : { have: have[k], need, label };
  }
  function showShop() {
    closeOverlay(); screen = 'shop'; setTab('shop');
    kScreen('shop');
    if (shopTab === 'bonus' && !has('bonus')) shopTab = 'hat';
    const eq = tryOn ? { ...S.equipped, [tryOn.slot]: tryOn.id } : S.equipped;
    const items = ITEMS.filter(i => i.slot === shopTab);
    let bar = '';
    if (tryOn) {
      const lk = lockInfo(tryOn), miss = tryOn.price - S.coins;
      bar = `<div class="buybar r-${tryOn.r}"><b>${tx(tryOn.name)}</b>
        ${lk ? `<span>${icon('lock')} ${tx('נִפְתָּח אַחֲרֵי')} ${lk.need} ${tx(lk.label)} (${lk.have}/${lk.need})</span>`
          : miss > 0 ? `<span>${tx('חֲסֵרִים לְךָ עוֹד')} ${miss} ${icon('coin')}</span>`
          : `<button class="btn go" id="buyNow">${tx('לִקְנוֹת')} · ${tryOn.price} ${icon('coin')}</button>`}
        <button class="btn ghost" id="tryOff">${icon('close')}</button></div>`;
    }
    app.innerHTML = `<div class="shop2">
      <div class="stage uicard"><div class="stage-keeper">${keeperSVG(eq, { look: S.look })}<div class="pedestal"></div></div>
        <div class="stage-info"><div class="stage-name">${esc(S.name || '')}</div><div class="stage-rank">${icon('crown')} ${tx(rank())}</div>
          <div class="res stage-coins">${icon('coin')}<span>${S.coins}</span></div>
          <button class="btn ghost" id="editLook">${icon('pencil')} ${tx('שַׁנֵּה מַרְאֶה')}</button></div></div>
      ${bar}
      <div class="shop-tabs">${[...SLOTS, ...(has('bonus') ? [{ id: 'bonus', name: 'בּוֹנוּסִים', e: '⭐' }] : [])].map(t => `<button class="stab ${t.id === shopTab ? 'on' : ''} ${t.id === 'bonus' ? 'bonus' : ''}" data-t="${t.id}"><span>${t.e}</span>${tx(t.name)}</button>`).join('')}</div>
      ${shopTab === 'bonus' ? `<div class="bonus-grid">${bonusGridHTML()}</div>` : ''}
      <div class="shop-grid">${items.map(it => {
        const own = S.owned.includes(it.id), on = S.equipped[it.slot] === it.id, lk = !own && lockInfo(it), trying = tryOn && tryOn.id === it.id;
        const can = !own && !lk && S.coins >= it.price;
        return `<button class="sitem r-${it.r} ${own ? 'own' : ''} ${on ? 'on' : ''} ${trying ? 'trying' : ''} ${can ? 'can' : !own && !lk ? 'cant' : ''}" data-id="${it.id}">
          <span class="rarity">${tx(RARITY[it.r].name)}</span>
          <span class="sthumb">${itemThumb(it, S.look)}${lk ? `<span class="slock">${icon('lock')}</span>` : ''}</span>
          <b>${tx(it.name)}</b>
          <span class="sprice">${on ? '✔ ' + tx('לָבוּשׁ') : own ? tx('שֶׁלְּךָ') : lk ? `${lk.have}/${lk.need} ${lk.label.split(' ').pop()}` : it.price + ' ' + icon('coin')}</span>
        </button>`;
      }).join('')}</div></div>`;
    app.querySelectorAll('.stab').forEach(b => b.onclick = () => {
      shopTab = b.dataset.t; tryOn = null; sound('page'); showShop();
      // בגן: אומרים באיזו לשונית נמצאים (ההסבר על החנות נאמר רק פעם אחת, בכניסה)
      if (KIDS()) { const t = [...SLOTS, { id: 'bonus', name: 'בּוֹנוּסִים' }].find(x => x.id === shopTab); if (t) kNarrate(`${t.name}. גַּע בְּמַשֶּׁהוּ כְּדֵי לִרְאוֹת אוֹתוֹ עָלֶיךָ.`); }
    });
    app.querySelectorAll('.sitem').forEach(b => b.onclick = () => {
      const it = ITEMS.find(x => x.id === b.dataset.id);
      if (S.owned.includes(it.id)) {
        tryOn = null;
        if (S.equipped[it.slot] === it.id) delete S.equipped[it.slot]; else S.equipped[it.slot] = it.id;
        save(); refreshBar(); sound('ok'); showShop(); return;
      }
      tryOn = tryOn && tryOn.id === it.id ? null : it; sound('page'); showShop();
      if (KIDS() && tryOn) {   // 🐣 הילד שומע אם אפשר לקנות – לא רק את השם
        const lk = lockInfo(it), miss = it.price - S.coins;
        kNarrate(`${it.name}. ${lk ? `נִפְתָּח אַחֲרֵי ${lk.need} ${lk.label}.` : miss > 0 ? 'חָסֵר לְךָ עוֹד קְצָת מַטְבְּעוֹת – נְשַׂחֵק וְנַחֲזֹר!' : 'רוֹצֶה לִקְנוֹת? גַּע בַּכַּפְתּוֹר הַיָּרֹק.'}`);
      }
    });
    $('#editLook').onclick = () => showCreator(() => showShop());
    if (shopTab === 'bonus') { if (BONUS) bindBonus(); else loadBonus().then(() => { if (screen === 'shop' && shopTab === 'bonus') showShop(); }).catch(() => {}); }
    if ($('#tryOff')) $('#tryOff').onclick = () => { tryOn = null; showShop(); };
    if ($('#buyNow')) $('#buyNow').onclick = () => {
      const it = tryOn; tryOn = null;
      S.coins -= it.price; S.owned.push(it.id); S.equipped[it.slot] = it.id; save(); refreshBar();
      sound('win'); confetti(40); store.log('shop_buy', { item: it.id }); showShop(); bump(root.querySelector('.stage-keeper'));
      if (KIDS()) kNarrate(`אֵיזֶה יֹפִי! ${it.name} שֶׁלְּךָ!`);
    };
    refreshBar();
  }

  /* ---------------- יצירת הדמות ---------------- */
  // 👦/👧 בחירת דמות: כשעוברים לבת/בן עם השיער והחולצה של ברירת המחדל – מחליפים גם אותם, כדי שרואים הבדל
  const bodyLook = (L, body) => { if (L.body === body) return L; const from = L.body === 'girl' ? GIRL_LOOK : DEFAULT_LOOK, to = body === 'girl' ? GIRL_LOOK : DEFAULT_LOOK;
    return { ...L, body, hair: L.hair === from.hair ? to.hair : L.hair, shirt: L.shirt === from.shirt ? to.shirt : L.shirt }; };
  function showCreator(onDone, onClose) {
    closeOverlay(); screen = 'creator'; setFocus(onClose || onDone); setProg(100);
    kScreen('creator');
    let L = { ...DEFAULT_LOOK, ...(S.look || {}) };
    const draw = () => {
      const sw = (key, arr) => `<div class="cr-row"><div class="cr-swatches">${arr.map(c => `<button class="sw ${L[key] === c ? 'on' : ''}" data-k="${key}" data-v="${c}" style="background:${c}"></button>`).join('')}</div></div>`;
      app.innerHTML = `<h1 class="big-title">${tx('צוֹר אֶת הַשּׁוֹמֵר שֶׁלְּךָ')}</h1>
        <div class="creator">
          <div class="cr-preview uicard"><div class="stage-keeper">${keeperSVG(S.equipped, { look: L })}<div class="pedestal"></div></div></div>
          <div class="cr-panel panel">
            <h3>${tx('דְּמוּת')}</h3><div class="cr-opts">${LOOK_OPTIONS.body.map(o => `<button class="cr-opt ${L.body === o.id ? 'on' : ''}" data-k="body" data-v="${o.id}">${keeperSVG({}, { look: bodyLook(L, o.id), viewBox: '20 0 80 110' })}<span>${tx(o.name)}</span></button>`).join('')}</div>
            <h3>${tx('תִּסְפֹּרֶת')}</h3><div class="cr-opts">${LOOK_OPTIONS.hair.map(o => `<button class="cr-opt small ${L.hair === o.id ? 'on' : ''}" data-k="hair" data-v="${o.id}">${keeperSVG({}, { look: { ...L, hair: o.id }, head: true })}</button>`).join('')}</div>
            <h3>${tx('צֶבַע שֵׂעָר')}</h3>${sw('hairColor', LOOK_OPTIONS.hairColor)}
            <h3>${tx('צֶבַע עוֹר')}</h3>${sw('skin', LOOK_OPTIONS.skin)}
            <h3>${tx('צֶבַע בֶּגֶד')}</h3>${sw('shirt', LOOK_OPTIONS.shirt)}
            <div class="cr-toggles"><button class="cr-tog ${L.glasses ? 'on' : ''}" data-t="glasses">👓 ${tx('מִשְׁקָפַיִם')}</button><button class="cr-tog ${L.freckles ? 'on' : ''}" data-t="freckles">✨ ${tx('נְמָשִׁים')}</button></div>
          </div></div>`;
      setActions(`<div class="grow"></div><button class="btn go" id="crDone">${tx('זֶה אֲנִי!')} ${icon('next')}</button>`);
      app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { L = b.dataset.k === 'body' ? bodyLook(L, b.dataset.v) : { ...L, [b.dataset.k]: b.dataset.v }; sound('page'); draw(); });
      app.querySelectorAll('.cr-tog').forEach(b => b.onclick = () => { L = { ...L, [b.dataset.t]: !L[b.dataset.t] }; sound('page'); draw(); });
      $('#crDone').onclick = () => { S.look = L; save(); refreshBar(); sound('win'); confetti(25); store.log('avatar', L); onDone && onDone(); };
    };
    draw();
  }

  /* ---------------- כרטיסים (פרסים בעולם האמיתי) ---------------- */
  async function showTickets() {
    closeOverlay(); screen = 'tickets'; setTab(null);
    kScreen('tickets');
    T.balance = await store.ticketBalance(); T.pending = await store.pendingRedemption(); refreshBar();
    ensureToday();
    const RW = rewardsOf(child, SET); let mine = [];
    const loadMine = async () => { try { mine = store.myPrizes ? await store.myPrizes() : []; } catch (e) { mine = []; } };
    await loadMine();
    // 🎟️ כל הפרסים ברשימה אחת – מסך, קלפי כדורגל, אוכל שאבא מכין, סרט... (מה שההורה והילד קבעו יחד ב"העסקה שלנו")
    const shopHTML = () => {
      const owed = mine.filter(r => isOwed(r.reason)), got = mine.filter(r => isGiven(r.reason)).slice(0, 3);
      return `<div class="rw-shop"><h3 class="rw-h">🎁 ${tx('עַל מָה מוֹצִיאִים?')}</h3><p class="small rw-sub">${tx('אוֹסְפִים כַּרְטִיסִים – וּבוֹחֲרִים פְּרָס!')}</p>
        <div class="rw-grid">${RW.map(r => { const can = T.balance >= r.price, goal = S.goalReward === r.id;
          return `<button class="rw-item ${can ? 'can' : ''} ${goal ? 'goal' : ''}" data-id="${esc(r.id)}">${goal ? '<span class="rw-goal">🎯</span>' : ''}<span class="rw-e">${r.e || '🎁'}</span><b>${tx(r.title)}</b>
            <span class="rw-price">${icon('ticket')} ${r.price}</span>${can ? `<span class="rw-tag ok">${tx('אֶפְשָׁר לִקְנוֹת!')}</span>`
              : `<span class="rw-bar"><i style="width:${Math.round(Math.min(1, T.balance / r.price) * 100)}%"></i></span><span class="rw-tag">${tx('עוֹד')} ${r.price - T.balance}</span>`}</button>`; }).join('')}</div>
        ${owed.length ? `<div class="rw-owed"><b>⏳ ${tx('מְחַכֶּה מֵ')}${helper()}:</b> ${owed.map(r => `<span class="rw-chip">${esc(prizeTitle(r.reason))}</span>`).join('')}</div>` : ''}
        ${got.length ? `<div class="rw-owed done"><b>✅ ${tx('קִבַּלְתָּ:')}</b> ${got.map(r => `<span class="rw-chip">${esc(prizeTitle(r.reason))}</span>`).join('')}</div>` : ''}</div>`;
    };
    const buyPrize = r => {
      if (T.balance < r.price) {
        const n = r.price - T.balance, q = `${n === 1 ? 'עוֹד כַּרְטִיס אֶחָד' : n === 2 ? 'עוֹד שְׁנֵי כַּרְטִיסִים' : `עוֹד ${n} כַּרְטִיסִים`} וְהַפְּרָס "${r.title}" שֶׁלְּךָ! לָשִׂים אוֹתוֹ בַּיַּעַד?`;
        overlay(`<div class="rv-art">${bigE(r.e || '🎁')}</div><p class="story" style="font-size:24px;text-align:center">${tx(q)}</p>
          <div class="row" style="justify-content:center"><button class="btn ghost" id="rwNo">${tx('לֹא עַכְשָׁו')}</button><button class="btn gold" id="rwGoal">🎯 ${tx('זֶה הַיַּעַד שֶׁלִּי!')}</button></div>`);
        kNarrate(q);
        $('#rwNo').onclick = () => { sound('tap'); closeOverlay(); };
        $('#rwGoal').onclick = () => { S.goalReward = r.id; save(); sound('magic'); closeOverlay(); draw(); };
        return;
      }
      const q = r.price === 1 ? `לִקְנוֹת "${r.title}" בְּכַרְטִיס אֶחָד? ${helper()} ${helperF() ? 'תְּקַבֵּל' : 'יְקַבֵּל'} הוֹדָעָה.` : `לִקְנוֹת "${r.title}" בְּ־${r.price} כַּרְטִיסִים? ${helper()} ${helperF() ? 'תְּקַבֵּל' : 'יְקַבֵּל'} הוֹדָעָה.`;
      overlay(`<div class="rv-art">${bigE(r.e || '🎁')}</div><p class="story" style="font-size:24px;text-align:center">${tx(q)}</p>
        <div class="row" style="justify-content:center"><button class="btn ghost" id="rwNo">${tx('לֹא עַכְשָׁו')}</button><button class="btn gold" id="rwYes">${tx('כֵּן!')} ${r.e || '🎁'}</button></div>`);
      kNarrate(q);
      $('#rwNo').onclick = () => { sound('tap'); closeOverlay(); };
      $('#rwYes').onclick = async () => {
        $('#rwYes').disabled = true; $('#rwNo').disabled = true;
        // מסך → נרשם כזמן מסך (מיידי); קלפים → כמו פרס שמחכה מההורה; כל השאר – פרס
        const kind = r.kind === 'screen' ? 'screen' : r.kind === 'cards' ? 'football' : 'reward', mins = r.kind === 'screen' ? +r.minutes : 0, cards = r.kind === 'cards' ? +r.cards : 0;
        try { T.balance = await store.useTickets(r.price, mins, kind, cards, plain(r.title)); } catch (err) {
          overlay(`<p class="story" style="text-align:center">${tx('מַשֶּׁהוּ לֹא עָבַד. נְנַסֶּה שׁוּב עוֹד רֶגַע.')}</p><div class="row" style="justify-content:center"><button class="btn go" id="tkErr">${tx('בְּסֵדֶר')}</button></div>`);
          $('#tkErr').onclick = closeOverlay; return;
        }
        if (S.goalReward === r.id) { S.goalReward = null; save(); }
        store.notify('used', { tickets: r.price, kind, minutes: mins, cards, title: plain(r.title) }); store.log(kind === 'reward' ? 'reward_bought' : 'tickets_used', { id: r.id, title: plain(r.title), tickets: r.price, minutes: mins, kind, cards });
        await loadMine(); refreshBar(); sound('win'); confetti(90);
        const done = r.kind === 'screen' ? `תֵּהָנֶה! ${r.title}. ${helper()} ${helperF() ? 'קִבְּלָה' : 'קִבֵּל'} הוֹדָעָה.` : `יֵשׁ! קָנִיתָ: ${r.title}! ${helper()} ${helperF() ? 'קִבְּלָה' : 'קִבֵּל'} הוֹדָעָה, וְזֶה יְחַכֶּה לְךָ.`;
        overlay(`<div class="rv-art">${bigE(r.e || '🎁')}</div><h2 class="display" style="text-align:center">🎉</h2><p class="story" style="font-size:24px;text-align:center">${tx(done)}</p>
          <div class="row" style="justify-content:center"><button class="btn go" id="tkOk">${tx('יוֹפִי!')}</button></div>`);
        kNarrate(done);
        $('#tkOk').onclick = () => { closeOverlay(); draw(); };
      };
    };
    const draw = () => {
      app.innerHTML = `<h1 class="big-title">${tx('הַכַּרְטִיסִים שֶׁלִּי')}</h1>
        <div class="panel tickets-panel">
          <div class="tk-big">${icon('ticket')}<b>${T.balance}</b></div>
          <div class="story" style="font-size:22px;text-align:center"><span class="small">${tx('הַיּוֹם הִרְוַחְתָּ')} ${S.today.tickets} ${tx('מִתּוֹךְ')} ${SET.dailyTicketCap}</span></div>
          ${T.pending ? `<div class="hint" style="justify-content:center;text-align:center">${icon('moon')}<span>${tx('בִּקַּשְׁתָּ')} ${ticketsText(T.pending.tickets)} (${minutesText(T.pending.minutes)}).<br>${tx('מְחַכִּים לְאִשּׁוּר שֶׁל')} ${helper()}.</span></div>
              <div class="row" style="justify-content:center"><button class="btn ghost" id="tkCancel">${icon('close')} ${tx('בַּטֵּל אֶת הַבַּקָּשָׁה')}</button></div>`
          : T.balance > 0 ? '' : `<div class="hint" style="justify-content:center">${icon('book')}<span>${tx('עוֹד אֵין כַּרְטִיסִים. מַצִּילִים דַּף בְּהַצְלָחָה – וּמְקַבְּלִים כַּרְטִיס!')}</span></div>`}
          ${shopHTML()}
          <div class="tk-rules">
            <div>${icon('book')} ${tx('דַּף חָדָשׁ שֶׁהִצַּלְתָּ')} <b>+1</b></div>
            <div>${icon('chest')} ${tx('מְשִׂימַת הַיּוֹם')} <b>+1</b></div>
            <div>${icon('flame')} ${tx('3 יָמִים בָּרֶצֶף')} · ${tx('7 יָמִים')} <b>+1 / +2</b></div>
            ${has('practice') && !KIDS() ? `<div>${icon('practice')} ${tx('אִימּוּן יוֹמִי: חֶשְׁבּוֹן + כְּתִיבָה + חִידָה')} <b>+1</b></div>` : ''}
            <div>${icon('scroll')} ${tx('חִידָה מֵ')}${helper()} <b>${icon('ticket')}</b></div>
          </div>
        </div>`;
      app.querySelectorAll('.rw-item').forEach(b => b.onclick = () => { sound('tap'); const r = RW.find(x => String(x.id) === b.dataset.id); if (r) buyPrize(r); });
      if ($('#tkCancel')) $('#tkCancel').onclick = async () => { $('#tkCancel').disabled = true; await store.cancelRedemption(T.pending.id); T.pending = await store.pendingRedemption(); draw(); };
    };
    draw();
  }

  /* ---------------- חדר האימונים ---------------- */
  const PR0 = { level: 0, up: 0, rounds: 0, best: 0, writes: 0, solved: [], skipped: [], day: null };
  const STATIONS = ['🧮', '✍️', '🧩'];
  /* 📚 תוכנית הלימודים: הכיתה של הילד (א–ו) קובעת את נושאי החשבון; ההורה יכול לסמן "מה לומדים עכשיו בכיתה" */
  const mathGrade = () => clampGrade(+(child && child.grade) || 3);
  const GRADE_HE = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳'];
  /** שבר "3/4" ומספר מעורב "1 2/3" → שבר אמיתי (מונה מעל מכנה) */
  const fracHTML = t => String(t).replace(/(\d+) (\d+)\/(\d+)/g, '<span class="mx">$1<span class="fr"><i>$2</i><i>$3</i></span></span>').replace(/(\d+)\/(\d+)/g, '<span class="fr"><i>$1</i><i>$2</i></span>');
  function pr() {
    // מעדכנים את אותו אובייקט (לא מחליפים אותו) – אחרת מונים שנשמרו באמצע סבב הולכים לאיבוד
    if (!S.practice) S.practice = {};
    const P = S.practice;
    for (const k in PR0) if (P[k] === undefined) P[k] = Array.isArray(PR0[k]) ? [] : PR0[k];
    if (!P.level) P.level = START_LEVEL(+(child && child.grade) || 3);
    if (!P.day || P.day.date !== todayStr()) P.day = { date: todayStr(), math: 0, write: false, riddle: 0, seen: 0, bonus: false };
    return P;
  }
  const practiceDone = P => [P.day.math > 0, !!P.day.write, P.day.riddle > 0];
  const dayPrompt = () => { const d = new Date(), n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); return PROMPTS[n % PROMPTS.length]; };
  const minWordsPractice = P => Math.max(5, Math.round(Math.min(20, 10 + Math.floor(P.writes / 3)) * (S.skill ? S.skill.write.f : 1)));
  /** האימון היומי: חשבון + כתיבה + חידה = כרטיס בונוס */
  async function checkPracticeBonus() {
    const P = pr();
    if (P.day.bonus || !practiceDone(P).every(Boolean)) return false;
    P.day.bonus = true; save();
    const got = await awardTickets(1, 'אימון יומי בחדר האימונים');
    const spin = grantSpin('practice');
    store.log('practice_daily', {});
    sound('magic'); confetti(50);
    await popup(`${icon('trophy', 'bigico')}<h2 class="display" style="font-size:32px">${tx('הָאִימּוּן הַיּוֹמִי הֻשְׁלַם!')}</h2>
      <p class="story" style="font-size:24px">${tx('חֶשְׁבּוֹן, כְּתִיבָה וְחִידָה – כְּמוֹ שׁוֹמֵר זְמַן אֲמִתִּי.')}<br>
      ${got ? tx('קִבַּלְתָּ כַּרְטִיס בּוֹנוּס!') + ' ' + icon('ticket') : tx('הַכַּרְטִיסִים שֶׁל הַיּוֹם כְּבָר אָזְלוּ, אָז קִבַּלְתָּ מַטְבְּעוֹת בּוֹנוּס!')}
      ${spin ? `<br>🎡 ${tx('וְגַם סִבּוּב בְּגַלְגַּל הַמַּזָּל!')}` : ''}</p>`, tx('יֵשׁ!'));
    addCoins(C(got ? 15 : 30), $('#coinsPill'));
    return true;
  }
  /* 🏆 אתגר לוח הכפל: התקדמות (45 תרגילים של 2–10), קריאה להורה למבדק בעל פה, ו־40 כרטיסים כשההורה מאשר */
  function challengeHTML() {
    const C = S.timesChallenge || {}, p = challengeProgress(timesState(S));
    if (C.passed) return `<div class="tch uicard done"><span class="tch-e">🏆</span><div class="tch-b"><b>${tx('עָבַרְתָּ אֶת אֶתְגַּר לוּחַ הַכֶּפֶל!')}</b><span>${tx('קִבַּלְתָּ')} ${CHALLENGE_REWARD} ${tx('כַּרְטִיסִים. אַלּוּף לוּחַ הַכֶּפֶל!')}</span></div></div>`;
    const chips = CHALLENGE_TABLES.map(t => `<span class="tch-t ${p.tables[t] >= 9 ? 'ok' : p.tables[t] ? 'mid' : ''}">${p.tables[t] >= 9 ? '✔ ' : ''}${t}</span>`).join('');
    const body = C.asked ? `${tx('שָׁלַחְתִּי לְ')}${helper()} ${tx('שֶׁאַתָּה מוּכָן! הַמִּבְדָּק בְּעַל פֶּה – וְאִם תַּצְלִיחַ:')} ${CHALLENGE_REWARD} ${icon('ticket')}`
      : p.ready ? `${tx('אַתָּה יוֹדֵעַ אֶת כָּל לוּחַ הַכֶּפֶל! 🎉 עַכְשָׁו מִבְדָּק אֲמִתִּי, בְּעַל פֶּה, מוּל')} ${helper()}.`
      : `${tx('אַתָּה יוֹדֵעַ')} ${p.known} ${tx('מִתּוֹךְ')} 45 ${tx('תַּרְגִּילִים. כְּשֶׁתֵּדַע אֶת כֻּלָּם – מִבְדָּק אֲמִתִּי מוּל')} ${helper()}, ${tx('וְאִם תַּצְלִיחַ:')} ${CHALLENGE_REWARD} ${icon('ticket')}!`;
    const btn = C.asked ? (C.asked !== todayStr() ? `<button class="btn ghost tch-go" id="tchAsk">📣 ${tx('לְהַזְכִּיר לְ')}${helper()}</button>` : '')
      : p.ready ? `<button class="btn gold tch-go" id="tchAsk">📣 ${tx('אֲנִי מוּכָן לַמִּבְדָּק!')}</button>` : '';
    return `<div class="tch uicard ${p.ready || C.asked ? 'ready' : ''}"><span class="tch-e">🏆</span><div class="tch-b"><b>${tx('אֶתְגַּר לוּחַ הַכֶּפֶל')} · ${CHALLENGE_REWARD} ${icon('ticket')}</b><span>${body}</span>
      <div class="tch-bar"><i style="width:${Math.round(p.known / 45 * 100)}%"></i></div><div class="tch-ts" dir="ltr">${chips}</div>${btn}</div></div>`;
  }
  function bindChallenge(rerender) {
    const b = $('#tchAsk'); if (b) b.onclick = () => {
      const p = challengeProgress(timesState(S));
      S.timesChallenge = { ...(S.timesChallenge || {}), asked: todayStr() }; save();
      store.notify('times-ready', { known: p.known }); store.log('times_ready', { known: p.known });
      sound('magic'); confetti(40);
      popup(`<div style="font-size:60px">📣</div><h2 class="display" style="font-size:28px">${tx('שָׁלַחְתִּי לְ')}${helper()}!</h2>
        <p class="story" style="font-size:22px">${tx('עַכְשָׁו בַּקֵּשׁ מִבְדָּק בְּעַל פֶּה. עָבַרְתָּ? תְּקַבֵּל')} ${CHALLENGE_REWARD} ${tx('כַּרְטִיסִים!')}</p>`, tx('יֵשׁ!')).then(rerender);
    };
    // ההורה כבר נתן את הפרס? חוגגים פעם אחת
    if (!(S.timesChallenge || {}).passed && store.hasLedgerReason) store.hasLedgerReason(CHALLENGE_REASON).then(ok => {
      if (!ok || (S.timesChallenge || {}).passed) return;
      S.timesChallenge = { ...(S.timesChallenge || {}), passed: todayStr() }; save(); store.log('times_passed', {});
      store.ticketBalance().then(b => { T.balance = b; refreshBar(); }).catch(() => {});
      sound('cheer'); confetti(120);
      popup(`<div style="font-size:70px">🏆</div><h2 class="display" style="font-size:30px">${tx('עָבַרְתָּ אֶת אֶתְגַּר לוּחַ הַכֶּפֶל!')}</h2>
        <p class="story" style="font-size:22px">${tx('אַתָּה יוֹדֵעַ אֶת כָּל לוּחַ הַכֶּפֶל – כְּמוֹ שׁוֹמֵר זְמַן אֲמִתִּי.')}<br>${CHALLENGE_REWARD} ${icon('ticket')} ${tx('כַּרְטִיסִים נִכְנְסוּ לְךָ!')}</p>`, tx('אֲנִי אַלּוּף!')).then(() => { if (screen === 'practice') rerender(); });
    }).catch(() => {});
  }
  function showPractice() {
    if (KIDS()) { showKidsPractice(); return; }
    closeOverlay(); screen = 'practice'; setTab('practice');
    const P = pr(), d = practiceDone(P), pm = dayPrompt(), left = RIDDLES.filter(r => !P.solved.includes(r.id)).length;
    const st = (id, cls, done, art, title, body, foot) => `<button class="station ${cls} ${done ? 'done' : ''}" id="${id}">
        <span class="st-art">${art}</span>${done ? `<span class="st-check">${icon('check')}</span>` : ''}
        <span class="st-body"><b>${title}</b><span>${body}</span></span><span class="st-foot">${foot}</span></button>`;
    const riddleFoot = T.riddle ? `${tx('יֵשׁ חִידָה חֲדָשָׁה מֵ')}${helper()}!`
      : P.day.seen >= 3 ? tx('חִידוֹת חֲדָשׁוֹת מָחָר') : !left ? tx('פָּתַרְתָּ אֶת כֻּלָּן!') : tx('לַחִידָה הַבָּאָה');
    const timesSt = (() => { const TT = timesState(S), t = currentTable(TT), k = knownCount(TT), pl = planToday();
          return st('stTimes', 'st-times', false, '<span class="st-x">✖️</span>', tx('לוּחַ הַכֶּפֶל וְהַחִלּוּק'), `${pl ? `${tx('הַיּוֹם: כְּפוּלוֹת שֶׁל')} ${tx(planLabel(pl))}.` : `${tx('עַכְשָׁו מִתְאַמְּנִים עַל לוּחַ הַ־')}${t}.`} ${tx('8 תַּרְגִּילִים בְּכָל סִבּוּב – כֶּפֶל וְחִלּוּק.')}`,
            `<span class="st-lv">${k}/100 ${tx('תַּרְגִּילִים שֶׁאַתָּה כְּבָר יוֹדֵעַ')}</span>${tx('לְהִתְאַמֵּן')}`); })();
    app.innerHTML = `<div class="practice">
      <div class="pr-head"><div class="avatar">${guideAvatar()}</div>
        <div><h1 class="big-title">${tx('חֲדַר הָאִימּוּנִים')}</h1>
        <p>${tx(loreState(S).news ? 'הַמּוֹחֵק מוֹחֵק גַּם מִסְפָּרִים וּמִלִּים – כָּל תַּרְגִּיל כָּאן מַחְזִיר אוֹתָם לַסֵּפֶר! עֲבֹר בִּשְׁלוֹשׁ הַתַּחֲנוֹת – וְקַבֵּל כַּרְטִיס בּוֹנוּס.' : 'כָּל שׁוֹמֵר זְמַן מִתְאַמֵּן כָּל יוֹם. עֲבֹר בִּשְׁלוֹשׁ הַתַּחֲנוֹת – וְקַבֵּל כַּרְטִיס בּוֹנוּס!')}</p></div></div>
      <div class="pr-goal uicard ${P.day.bonus ? 'done' : ''}">
        ${['math', 'pencil', 'puzzle'].map((ic, i) => `<span class="${d[i] ? 'on' : ''}">${icon(d[i] ? 'check' : ic)}</span>`).join('<i></i>')}
        <b>${P.day.bonus ? tx('הֻשְׁלַם הַיּוֹם!') + ' ' + icon('check') : `${d.filter(Boolean).length}/3 → ${plus(1)} ${icon('ticket')}`}</b></div>
      ${challengeHTML()}
      <div class="stations">
        ${(() => { const Tu = tutorState(S), n = todayLessons(Tu, todayStr()), [, tHe, tE] = nextTopic(Tu, false); return st('stTutor', 'st-tutor', n > 0, '<img class="st-face" src="/tutor/diana.webp" alt="">', tx('שִׁעוּר עִם דִּיאָנָה'),
          `${tx('שִׂיחָה אֲמִתִּית בְּאַנְגְּלִית עִם הַמּוֹרָה – בְּקוֹל!')} ${tx('הַשִּׁעוּר הַבָּא:')} ${tE} ${tx(tHe)}`,
          `<span class="st-lv">🎙️ ${Tu.n} ${tx('שִׁעוּרִים')}${Tu.stars ? ` · ⭐ ${Tu.stars}` : ''}</span>${tx(n ? 'עוֹד שִׁעוּר' : 'לְהַתְחִיל שִׁעוּר')}`); })()}
        ${(() => { const CU = currState(S), g = mathGrade(), gp = gradeProgress(CU, g), f = frontier(CU, g, SET.mathNow)[0];
          return st('stMath', 'st-math', d[0], icon('math'), `${tx('זִירַת הַחֶשְׁבּוֹן')} · ${tx('כִּתָּה')} ${GRADE_HE[g]}`,
            `${f ? `${tx('עַכְשָׁו:')} <b class="st-topic">${tx(MT[f].name)}</b>. ` : tx('אַתָּה שׁוֹלֵט בְּכָל הַנּוֹשְׂאִים שֶׁל הַכִּתָּה – עַכְשָׁו חֲזָרוֹת! ')}${tx('5 תַּרְגִּילִים לְפִי מָה שֶׁלּוֹמְדִים בַּכִּתָּה.')}`,
            `<span class="st-lv">📚 ${gp.done}/${gp.all} ${tx('נוֹשְׂאִים')}</span>${d[0] ? tx('אֶפְשָׁר עוֹד סִבּוּב') : tx('לְהַתְחִיל')}`); })()}
        ${timesSt}
        ${(() => { const B = S.brain || {}, nd = Object.entries(B.tr || {}).filter(([k, r]) => !/^pw/.test(k) && r && r.done).length; return st('stTricks', 'st-tricks', false, '<span class="st-x">🪄</span>', tx('מַעְבֶּדֶת הַטְּרִיקִים'),
          tx('טְרִיקִים שֶׁל חֶשְׁבּוֹן בָּרֹאשׁ – וְאָז מְגַלִּים לָמָּה הֵם עוֹבְדִים, וּמָתַי הֵם נִשְׁבָּרִים.'),
          `<span class="st-lv">🪄 ${nd}/8 ${tx('טְרִיקִים')}</span>${tx(nd ? 'לַטְּרִיק הַבָּא' : 'לְהַתְחִיל')}`); })()}
        ${(() => { const B = S.brain || {}, np = Object.entries(B.tr || {}).filter(([k, r]) => /^pw/.test(k) && r && r.done).length; return st('stPowers', 'st-powers', false, '<span class="st-x">🔲</span>', tx('חֲזָקוֹת וְשֹׁרֶשׁ'),
          tx('רִבּוּעַ, חֶזְקָה וְשֹׁרֶשׁ – לוֹמְדִים מֵהַהַתְחָלָה, צַעַד אַחַר צַעַד, עִם צִיּוּרִים שֶׁל נְקֻדּוֹת.'),
          `<span class="st-lv">🔲 ${np}/4 ${tx('שִׁעוּרִים')}</span>${tx(np >= 4 ? 'לַחֲזֹר' : np ? 'לַשִּׁעוּר הַבָּא' : 'לְהַתְחִיל')}`); })()}
        ${(() => { const B = S.brain || {}, n = Object.values(B.lg || {}).reduce((a, x) => a + ((x && x.n) || 0), 0); return st('stLogic', 'st-logic', false, '<span class="st-x">🧩</span>', tx('מִשְׂחֲקֵי חֲשִׁיבָה'),
          tx('נַחֵשׁ אֶת הַמִּסְפָּר, חוֹתְכִים מַלְבֵּנִים, מִגְדַּל הַטַּבָּעוֹת וּפוֹרֵץ הַקּוֹד.'),
          `<span class="st-lv">🏆 ${n} ${tx('נִצְחוֹנוֹת')}</span>${tx('לְשַׂחֵק')}`); })()}
        ${(() => { const G = g3Day(); return st('stG3', 'st-g3', G.bonus, '<span class="st-x">🎒</span>', tx('מַסְלוּל כִּתָּה ג'),
          tx('רִיצַת קְרִיאָה, בַּלַּשׁ הָאוֹתִיּוֹת, קַו הַזְּמַן, כַּרְטִיס הַגִּבּוֹר וְאֶתְגָּרִים – מָה שֶׁלּוֹמְדִים הַשָּׁנָה בַּכִּתָּה.'),
          `<span class="st-lv">🎒 ${Math.min(3, G.done.length)}/3 ${tx('הַיּוֹם')} → ${icon('ticket')}</span>${tx(G.bonus ? 'עוֹד תִּרְגּוּל' : 'לְהַתְחִיל')}`); })()}
        ${(() => { const D = duelState(); return st('stDuel', 'st-duel', D.day.wins > 0, '<span class="st-x">⚡</span>', tx('זִירַת הַדּוּ־קְרָב'), tx('מִי עוֹנֶה רִאשׁוֹן? אַתָּה מוּל יָרִיב – לוּחַ הַכֶּפֶל, סֵדֶר פְּעֻלּוֹת וּשְׁאֵלוֹת עַל הַסִּפּוּרִים.'),
          `<span class="st-lv">🏆 ${D.wins} ${tx('נִצְחוֹנוֹת')}${D.best >= 2 ? ` · 🔥 ${D.best}` : ''}</span>${tx(D.day.wins ? 'עוֹד דּוּ־קְרָב' : 'נִצָּחוֹן רִאשׁוֹן הַיּוֹם = סִבּוּב בַּגַּלְגַּל!')}`); })()}
        ${(() => { const En = enState(S), dd = (En.day || {}).d === todayStr() ? En.day.n : 0; return st('stEn', 'st-en', dd > 0, '<span class="st-x">🇬🇧</span>', tx('אַנְגְּלִית בָּאֹזֶן'),
          tx('שׁוֹמְעִים בְּאַנְגְּלִית – לְאַט וּבָרוּר – וְעוֹנִים בְּעִבְרִית: אוֹתִיּוֹת, מִלִּים וּשְׁאֵלוֹת.'),
          `<span class="st-lv">${tx('רָמָה')} ${En.lv} <em>${icon('star').repeat(En.lv)}${icon('starOff').repeat(3 - En.lv)}</em></span>${tx(dd ? 'עוֹד סִבּוּב' : 'לְהַתְחִיל')}`); })()}
        ${(() => { const Bz = bizState(S), dn = Bz.today && Bz.today.d === todayStr(), bal = bankBal(bankState(S)); return st('stMoney', 'st-money', dn, '<span class="st-x">🍦🏦</span>', tx('הָעֵסֶק וְהַבַּנְק'),
          tx(Bz.open ? 'הַדּוּכָן בַּחוֹף מְחַכֶּה: קוֹרְאִים אֶת הָעִתּוֹן, קוֹנִים סְחוֹרָה, קוֹבְעִים מְחִיר – וּמְחַשְּׁבִים רֶוַח.' : 'פּוֹתְחִים עֵסֶק קָטָן בַּחוֹף עִם הַמַּטְבְּעוֹת שֶׁלְּךָ – וְחוֹסְכִים בַּבַּנְק שֶׁנּוֹתֵן רִבִּית.'),
          `<span class="st-lv">${Bz.open ? `🍦 ${tx('רֶוַח:')} ${Bz.total}` : '🆕'}${bal ? ` · 🏦 ${bal}` : ''}</span>${tx(dn ? 'הַדּוּכָן סָגוּר עַד מָחָר' : Bz.open ? 'לִפְתֹּחַ אֶת הַדּוּכָן' : 'לְהַתְחִיל')}`); })()}
        ${st('stWrite', 'st-write', d[1], icon('pencil'), tx('סַדְנַת הַכְּתִיבָה'), `${tx('הַנּוֹשֵׂא שֶׁל הַיּוֹם:')} <q>${tx(pm.q)}</q>`,
          d[1] ? `${tx('נִשְׁלַח לְ')}${helper()} · ${tx('נוֹשֵׂא חָדָשׁ מָחָר')}` : `${tx('לִכְתֹּב לְ')}${helper()} (${minWordsPractice(P)} ${tx('מִלִּים')})`)}
        ${st('stRiddle', 'st-riddle', d[2], icon('puzzle'), tx('מְעָרַת הַחִידוֹת'), `${tx('פָּתַרְתָּ')} ${P.solved.length} ${tx('מִתּוֹךְ')} ${RIDDLES.length} ${tx('חִידוֹת')}`, riddleFoot)}
      </div></div>`;
    $('#stMath').onclick = playMath;
    $('#stTimes').onclick = playTimes;
    $('#stTricks').onclick = () => { sound('tap'); showBrain('tricks'); };
    $('#stLogic').onclick = () => { sound('tap'); showBrain('logic'); };
    $('#stPowers').onclick = () => { sound('tap'); showBrain('powers'); };
    $('#stG3').onclick = () => { sound('tap'); showG3(); };
    bindChallenge(showPractice);
    $('#stDuel').onclick = () => playDuel(showPractice);
    $('#stEn').onclick = playEnglish;
    $('#stTutor').onclick = () => { sound('tap'); showCourse(); };
    $('#stMoney').onclick = showMoney;
    $('#stWrite').onclick = () => {
      if (pr().day.write) { popup(`${icon('letter', 'bigico')}<p class="story" style="font-size:26px">${tx('כְּבָר כָּתַבְתָּ הַיּוֹם – כָּל הַכָּבוֹד!')}<br>${tx('מָחָר יְחַכֶּה לְךָ נוֹשֵׂא חָדָשׁ.')}</p>`, tx('בְּסֵדֶר')); return; }
      playWrite();
    };
    $('#stRiddle').onclick = playPracticeRiddle;
    // 🖋️ בכניסה הראשונה לכל תחנה (אחרי החדשות של יובל): משפט אחד – מה המוחק מחק כאן, ולמה התחנה חשובה
    if (loreState(S).news) app.querySelectorAll('.station').forEach(b => {
      const sl = STATION_LORE[b.id]; if (!sl || loreState(S).st[b.id]) return;
      b.addEventListener('click', e => {
        const Lr = loreState(S); if (Lr.st[b.id]) return;
        e.stopImmediatePropagation(); e.preventDefault(); Lr.st[b.id] = 1; save(); store.log('lore_station', { st: b.id }); sound('magic');
        popup(`<div class="lore-st"><img class="ln-yuval" src="/guide/yuval.jpg" alt=""><div class="ls-big">${sl.e}</div><p class="story">${tx(sl.t)}</p></div>`, tx('יַאלְלָה!')).then(() => { if (b.isConnected) b.click(); });
      }, true);
    });
    // 🎨 מה שההורה רוצה לחזק – ראשון בחדר, עם תג קטן
    const fsts = focusStations(pfOf(S)).map(k => PF_ST[k]).filter(Boolean), box = app.querySelector('.stations');
    if (box && fsts.length) [...fsts].reverse().forEach(id => { const b = $('#' + id), first = box.querySelector('.station'); if (b && first && b.parentNode === box) { box.insertBefore(b, first); b.classList.add('pf-focus'); } });
    refreshBar(); nudgePayLater();
  }

  /* ---------------- 🎒 מסלול כיתה ג: ריצת השומר, בלש האותיות, קו הזמן, כרטיס הגיבור, אתגרי כיתה ג (הלוגיקה ב־g3.js) ---------------- */
  const g3Day = () => (S.g3day && S.g3day.d === todayStr() ? S.g3day : (S.g3day = { d: todayStr(), done: [], bonus: false }));
  /** סיום תרגול: מטבעות, ושלושה תרגולים שונים ביום = כרטיס */
  async function g3Finish(id, coins) {
    const G = g3Day(); if (!G.done.includes(id)) G.done.push(id);
    if (coins) addCoins(C(coins), $('#coinsPill'));
    save();
    if (!G.bonus && G.done.length >= 3) {
      G.bonus = true; save(); const got = await awardTickets(1, 'מסלול כיתה ג'); sound('magic'); confetti(40);
      await popup(`<div style="font-size:60px">🎒</div><h2 class="display">${tx('שְׁלוֹשָׁה תִּרְגּוּלִים שֶׁל כִּתָּה ג!')}</h2><p class="story">${got ? tx('קִבַּלְתָּ כַּרְטִיס!') + ' ' + icon('ticket') : tx('הַכַּרְטִיסִים שֶׁל הַיּוֹם אָזְלוּ – אָז קִבַּלְתָּ מַטְבְּעוֹת בּוֹנוּס!')}</p>`, tx('יֵשׁ!'));
      if (!got) addCoins(C(25), $('#coinsPill'));
    }
  }
  /** מקריא מילה או משפט בקול הטבעי (אם ההקראה פתוחה) */
  function g3Say(t) {
    stopSpeak(); if (!ttsOn() || !player || !t) return;
    const tok = voiceTok; audio.duck(true);
    getAudio(`/api/tts?vv=${voiceVer}&t=${encodeURIComponent(t)}&n=${encodeURIComponent(S.name || '')}${NM(t)}`).then(src => {
      if (tok !== voiceTok) return;
      player.onended = player.onerror = () => audio.duck(false); player.src = src; player.play().catch(() => audio.duck(false));
    }, () => audio.duck(false));
  }
  const g3Clean = l => String(l || '').replace(/<[^>]+>/g, ' ').replace(/\*\*/g, '').replace(/\{name\}/g, S.name || 'שׁוֹמֵר').replace(/\s+/g, ' ').trim();
  /** שורות מהסיפורים שכבר קרא (בשביל מבחן 45 השניות) */
  async function g3StoryLines() {
    const done = Object.values(LEVELS).flat().filter(l => l.season && S.done.includes(l.id));
    const files = [...new Set(done.map(l => l.season))].slice(-3);
    await Promise.all(files.map(f => loadSeason(f).catch(() => {})));
    return done.filter(l => Array.isArray(l.steps)).flatMap(l => l.steps.filter(s => s.t === 'read' && Array.isArray(s.lines)).flatMap(s => s.lines)).map(g3Clean);
  }

  function showG3() {
    if (KIDS()) { showKidsPractice(); return; }
    closeOverlay(); screen = 'g3'; setFocus(showPractice); keyHandler = null; window.scrollTo(0, 0); stopSpeak();
    const G = g3Day(), Rn = runState(S), Sp = spellState(S), Tm = timeState(S), Cd = cardState(S);
    const due = Object.values(Sp.w).filter(r => r.due && r.due <= Date.now()).length, gk = weekGroup(Object.keys(SPELL_GROUPS));
    const card = (id, e, title, body, foot) => `<button class="g3-card ${G.done.includes(id) ? 'done' : ''}" id="g3_${id}"><span class="g3-e">${e}</span>
        ${G.done.includes(id) ? `<i class="g3-ok">${icon('check')}</i>` : ''}<b>${tx(title)}</b><span>${tx(body)}</span><em>${foot}</em></button>`;
    app.innerHTML = `<div class="g3-hub">
      <div class="pr-head"><div class="avatar">${guideAvatar()}</div><div><h1 class="big-title">🎒 ${tx('מַסְלוּל כִּתָּה ג')}</h1>
        <p>${tx('מָה שֶׁלּוֹמְדִים הַשָּׁנָה בַּכִּתָּה – בְּתוֹךְ הַהַרְפַּתְקָה. שְׁלוֹשָׁה תִּרְגּוּלִים שׁוֹנִים הַיּוֹם = כַּרְטִיס!')}</p></div></div>
      <div class="pr-goal uicard ${G.bonus ? 'done' : ''}">${[0, 1, 2].map(i => `<span class="${G.done.length > i ? 'on' : ''}">${icon(G.done.length > i ? 'check' : 'star')}</span>`).join('<i></i>')}
        <b>${G.bonus ? tx('הֻשְׁלַם הַיּוֹם!') + ' ' + icon('check') : `${Math.min(3, G.done.length)}/3 → ${plus(1)} ${icon('ticket')}`}</b></div>
      <div class="g3-grid">
        ${card('run', '🏃', 'רִיצַת הַשּׁוֹמֵר', 'קוֹרְאִים בְּקוֹל אֶת תְּחִלַּת הַפֶּרֶק הַבָּא – וּמְנַסִּים לִשְׁבֹּר אֶת הַשִּׂיא שֶׁלְּךָ.', Rn.best ? `🏆 ${tx('הַשִּׂיא שֶׁלְּךָ:')} ${Rn.best} ${tx('מִלִּים בְּדַקָּה')}` : tx('רִיצָה רִאשׁוֹנָה!'))}
        ${card('spell', '🕵️', 'בַּלַּשׁ הָאוֹתִיּוֹת', 'ס אוֹ שׂ? ט אוֹ ת? הַשֹּׁרֶשׁ מְגַלֶּה אֶת הָאוֹת הַנְּכוֹנָה.', `${tx('הַשָּׁבוּעַ:')} <b>${tx(SPELL_NAMES[gk] || '')}</b>${due ? ` · 🔁 ${due} ${tx('לַחֲזָרָה')}` : ''}`)}
        ${card('time', '📏', 'קַו הַזְּמַן', 'מְסַדְּרִים גִּבּוֹרִים עַל צִיר הַשָּׁנִים – מִסְפָּרִים עַד 10,000.', `📍 ${Tm.placed.length} ${tx('עַל הַצִּיר שֶׁלְּךָ')}`)}
        ${card('card', '🃏', 'כַּרְטִיס הַגִּבּוֹר', 'מַשְׁלִימִים מִלִּים חֲסֵרוֹת – וְכוֹתְבִים כַּרְטִיס מֵידָע מִשֶּׁלְּךָ.', `🃏 ${Object.keys(Cd.done).length}/${HERO_CARDS.length} ${tx('כַּרְטִיסִים')}`)}
        ${card('mix', '🎯', 'אֶתְגְּרֵי כִּתָּה ג', 'שְׁאֵרִית, שָׁעוֹן, הֶקֵּף, עֹדֶף, שַׁרְשֶׁרֶת – וְגַם לִתְפֹּס אֶת הַמּוֹחֵק בְּטָעוּת.', tx('6 שְׁאֵלוֹת'))}
      </div></div>`;
    $('#g3_run').onclick = () => { sound('tap'); playRun(); };
    $('#g3_spell').onclick = () => { sound('tap'); playSpell(); };
    $('#g3_time').onclick = () => { sound('tap'); playTimeline(); };
    $('#g3_card').onclick = () => { sound('tap'); playHeroCard(); };
    $('#g3_mix').onclick = () => { sound('tap'); playMix(); };
    refreshBar();
  }

  /* ---- 🏃 ריצת השומר ---- */
  async function runPassageNow() {
    const St = runState(S);
    const w = homeWorld(), cur = curChapter(w); let lv = chNext(cur);
    if (!lv) lv = Object.values(LEVELS).flat().find(l => l.season && !l.locked && !S.done.includes(l.id)) || null;
    if (St.cur && lv && St.cur.id === lv.id && St.cur.words && St.cur.words.length) return St.cur;
    if (lv && lv.season && !lv.steps) { try { await loadSeason(lv.season); } catch (e) { /* */ } }
    const reads = ((lv && lv.steps) || []).filter(s => s.t === 'read' && Array.isArray(s.lines) && !s.night);
    let lines = (reads[1] || reads[0] || {}).lines;
    if (!lines) { const all = await g3StoryLines(); const i = Math.floor(Math.random() * Math.max(1, all.length - 4)); lines = all.slice(i, i + 4); }
    const words = runPassage((lines || []).map(g3Clean));
    St.cur = { id: lv ? lv.id : 'x', title: lv ? lv.title : '', words, tries: 0 }; save();
    return St.cur;
  }
  async function playRun() {
    screen = 'g3-run'; setFocus(showG3); window.scrollTo(0, 0); keyHandler = null;
    app.innerHTML = `<div class="panel g3-run"><p class="story">${tx('פּוֹתְחִים אֶת הַדַּף הַבָּא...')}</p></div>`;
    const St = runState(S), P = await runPassageNow(), tok = kgTok;
    if (screen !== 'g3-run' || tok !== kgTok) return;
    const words = P.words, hard = [...new Set(words.map(w => w.replace(/[^ְ-ׇא-ת]/g, '')).filter(w => plain(w).length >= 6))].sort((a, b) => plain(b).length - plain(a).length).slice(0, 3);
    if (!words.length) { app.innerHTML = `<div class="panel"><p class="story">${tx('אֵין עַכְשָׁו דַּף לִקְרֹא. נַסֵּה מָחָר!')}</p></div>`; return; }
    const test = testDue(St) && St.runs.length >= 1;
    app.innerHTML = `<div class="panel g3-run">
      <div class="math-top"><span class="tagp">🏃 ${tx('רִיצַת הַשּׁוֹמֵר')}</span><span class="tagp">${St.best ? `🏆 ${St.best}` : ''}</span></div>
      <h2 class="display">${tx('הַצָּצָה לַפֶּרֶק הַבָּא')}${P.title ? `: ${tx(P.title)}` : ''}</h2>
      <p class="story">${tx(`קְרָא אֶת הַקֶּטַע בְּקוֹל רָם, כְּמוֹ קַרְיָן. ${helper()} ${helperF() ? 'מַקְשִׁיבָה – וְנוֹגַעַת' : 'מַקְשִׁיב – וְנוֹגֵעַ'} בְּמִלָּה שֶׁנִּתְקַעְתָּ בָּהּ.`)}</p>
      ${hard.length ? `<div class="g3-pre"><b>${tx('לִפְנֵי שֶׁמַּתְחִילִים – שָׁלוֹשׁ מִלִּים קָשׁוֹת:')}</b>${hard.map(w => `<button class="g3-chip" data-w="${esc(w)}">🔊 ${esc(tx(w))}</button>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center"><button class="btn go big" id="rrGo">▶ ${tx('מוּכָן! מַתְחִילִים')}</button>
        ${test ? `<button class="btn gold" id="rrTest">⏱️ ${tx('מִבְחַן 45 הַשְּׁנִיּוֹת הַשְּׁבוּעִי')}</button>` : ''}</div>
      ${St.runs.length ? `<div class="small">${tx('הָרִיצוֹת הָאַחֲרוֹנוֹת:')} ${St.runs.slice(-5).map(r => `<b>${r.wcpm}</b>`).join(' · ')} ${tx('מִלִּים בְּדַקָּה')}</div>` : ''}
    </div>`;
    app.querySelectorAll('.g3-chip').forEach(b => b.onclick = () => g3Say(b.dataset.w));
    $('#rrGo').onclick = () => runGo(P);
    if ($('#rrTest')) $('#rrTest').onclick = () => runTest();
  }
  function runGo(P) {
    const St = runState(S), words = P.words, wrong = new Set(); let t0 = 0, tm = null, sec = 0;
    screen = 'g3-run'; setFocus(showG3); const tok = kgTok;
    app.innerHTML = `<div class="panel g3-run reading">
      <div class="math-top"><span class="tagp">🏃 ${tx('קְרָא בְּקוֹל!')}</span><span class="tagp rr-clock" id="rrClock">0:00</span></div>
      <div class="rr-text" dir="rtl">${words.map((w, i) => `<span class="rr-w" data-i="${i}">${esc(tx(w))}</span>`).join(' ')}</div>
      <p class="small">${tx(`${helper()}: נוֹגְעִים בְּמִלָּה שֶׁהָיְתָה קָשָׁה אוֹ שֶׁנִּקְרְאָה לֹא נָכוֹן (נְגִיעָה נוֹסֶפֶת מְבַטֶּלֶת).`)}</p></div>`;
    setActions(`<div class="grow"></div><button class="btn go big" id="rrStop">⏹ ${tx('סִיַּמְתִּי!')}</button>`);
    t0 = Date.now(); tm = setInterval(() => { if (destroyed || tok !== kgTok) { clearInterval(tm); return; } sec = Math.round((Date.now() - t0) / 1000); const c = $('#rrClock'); if (c) c.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }, 250);
    app.querySelectorAll('.rr-w').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (wrong.has(i)) wrong.delete(i); else wrong.add(i); b.classList.toggle('bad', wrong.has(i)); });
    $('#rrStop').onclick = () => {
      clearInterval(tm); sec = Math.max(Math.round((Date.now() - t0) / 1000), Math.ceil(words.length / 4));   // יותר מ־4 מילים בשנייה – לא אמיתי
      setActions('');
      const v = wcpm(words.length, wrong.size, sec);
      popup(`<div style="font-size:54px">🏁</div><h2 class="display">${words.length - wrong.size} ${tx('מִלִּים נְכוֹנוֹת')} · ${sec} ${tx('שְׁנִיּוֹת')}</h2>
        <p class="story">${tx('מִי הִקְשִׁיב לְךָ?')}</p>
        <div class="row" style="justify-content:center"><button class="btn go" id="rrAdult">👂 ${tx(helper() + (helperF() ? ' הִקְשִׁיבָה' : ' הִקְשִׁיב'))}</button><button class="btn" id="rrSelf">🙋 ${tx('קָרָאתִי לְבַד')}</button></div>`, '').then(() => {});
      const fin = async adult => {
        closeOverlay();
        const prev = St.best, isBest = v > prev; P.tries = (P.tries || 0) + 1;
        St.runs = [...St.runs, { t: Date.now(), w: words.length, err: wrong.size, sec, wcpm: v, adult, id: P.id }].slice(-40);
        if (isBest) St.best = v;
        const firstToday = St.day !== todayStr(); St.day = todayStr(); save();
        store.log('g3_run', { wcpm: v, w: words.length, err: wrong.size, sec, adult, best: isBest, tries: P.tries });
        sound(isBest ? 'win' : 'ok'); if (isBest) confetti(40);
        app.innerHTML = `<div class="panel pr-result">
          <div style="font-size:56px">${isBest ? '🏆' : '⭐'}</div>
          <h2 class="display">${v} ${tx('מִלִּים בְּדַקָּה')}</h2>
          ${isBest ? `<div class="lvup">${icon('crown')} ${prev ? tx(`שִׂיא חָדָשׁ! (הַקּוֹדֵם: ${prev})`) : tx('הַשִּׂיא הָרִאשׁוֹן שֶׁלְּךָ!')}</div>` : `<div class="hint">${icon('bulb')}<span>${tx(`הַשִּׂיא שֶׁלְּךָ: ${St.best}. קְרִיאָה נוֹסֶפֶת שֶׁל אוֹתוֹ קֶטַע – וְהַמִּסְפָּר עוֹלֶה!`)}</span></div>`}
          ${wrong.size ? `<p class="story">${tx('מִלִּים לְתַרְגֵּל:')} ${[...wrong].map(i => `<button class="g3-chip" data-w="${esc(words[i])}">🔊 ${esc(tx(words[i]))}</button>`).join(' ')}</p>` : ''}
          ${runBars(St)}
          <div class="row" style="justify-content:center"><button class="btn gold" id="rrAgain">🔁 ${tx('לִקְרֹא שׁוּב – לִשְׁבֹּר אֶת הַשִּׂיא')}</button><button class="btn go" id="rrBack">${tx('לַמַּסְלוּל')} ${icon('next')}</button></div></div>`;
        app.querySelectorAll('.g3-chip').forEach(b => b.onclick = () => g3Say(b.dataset.w));
        $('#rrAgain').onclick = () => runGo(P); $('#rrBack').onclick = showG3;
        await g3Finish('run', (adult ? 10 : 6) + (isBest && prev ? 15 : 0));
        if (firstToday && isBest && prev) { /* שיא ביום חדש – כבר קיבל מטבעות */ }
      };
      setTimeout(() => { if ($('#rrAdult')) { $('#rrAdult').onclick = () => fin(true); $('#rrSelf').onclick = () => fin(false); } }, 0);
    };
  }
  const runBars = St => { const rs = St.runs.slice(-8); if (rs.length < 2) return ''; const mx = Math.max(...rs.map(r => r.wcpm), 1);
    return `<div class="rr-bars" dir="ltr">${rs.map(r => `<span style="height:${Math.round(12 + 70 * r.wcpm / mx)}px" title="${r.wcpm}"><i>${r.wcpm}</i></span>`).join('')}</div>`; };
  /** ⏱️ מבחן 45 שניות: רשימת מילים, וכמה מילים נכונות הספקת */
  async function runTest() {
    const St = runState(S); screen = 'g3-run'; setFocus(showG3); const tok = kgTok;
    const ws = testWords(await g3StoryLines(), 70);
    if (screen !== 'g3-run' || tok !== kgTok) return;
    if (ws.length < 20) { popup(`<p class="story">${tx('צָרִיךְ לִקְרֹא עוֹד כַּמָּה פְּרָקִים לִפְנֵי הַמִּבְחָן.')}</p>`, tx('בְּסֵדֶר')); return; }
    const wrong = new Set(); let left = 45, tm = null, last = -1;
    app.innerHTML = `<div class="panel g3-run reading"><div class="math-top"><span class="tagp">⏱️ ${tx('מִבְחַן 45 הַשְּׁנִיּוֹת')}</span><span class="tagp rr-clock" id="rrClock">0:45</span></div>
      <p class="story" id="rrMsg">${tx(`קְרָא אֶת הַמִּלִּים בְּקוֹל, אַחַת אַחֲרֵי הַשְּׁנִיָּה, מִימִין לִשְׂמֹאל. ${helper()} ${helperF() ? 'נוֹגַעַת' : 'נוֹגֵעַ'} בְּמִלָּה שֶׁלֹּא נִקְרְאָה נָכוֹן.`)}</p>
      <div class="rr-list" id="rrList" style="visibility:hidden">${ws.map((w, i) => `<span class="rr-w" data-i="${i}">${esc(tx(w))}</span>`).join('')}</div></div>`;
    setActions(`<div class="grow"></div><button class="btn go big" id="rrStart">▶ ${tx('הִתְחַלְנוּ!')}</button>`);
    const end = () => {
      clearInterval(tm); setActions(''); $('#rrMsg').innerHTML = `<b>${tx(`הַזְּמַן נִגְמַר! ${helper()}: נוֹגְעִים בַּמִּלָּה הָאַחֲרוֹנָה שֶׁנִּקְרְאָה.`)}</b>`; $('#rrMsg').classList.add('hot');
      app.querySelectorAll('.rr-w').forEach(b => b.onclick = () => {
        last = +b.dataset.i; const n = last + 1 - [...wrong].filter(i => i <= last).length;
        St.tests = [...St.tests, { t: Date.now(), n }].slice(-30); save(); store.log('g3_test45', { n, of: last + 1 }); sound('win'); confetti(30);
        const prev = St.tests.length > 1 ? St.tests[St.tests.length - 2].n : 0;
        app.innerHTML = `<div class="panel pr-result"><div style="font-size:56px">⏱️</div><h2 class="display">${n} ${tx('מִלִּים נְכוֹנוֹת בְּ־45 שְׁנִיּוֹת')}</h2>
          ${prev ? `<div class="hint">${icon('bulb')}<span>${tx(n > prev ? `עָלִיתָ בְּ־${n - prev} מִלִּים מֵהַמִּבְחָן הַקּוֹדֵם!` : `בַּמִּבְחָן הַקּוֹדֵם: ${prev}. הַשָּׁבוּעַ הַבָּא – עוֹד נִסָּיוֹן!`)}</span></div>` : ''}
          <div class="rr-bars" dir="ltr">${St.tests.slice(-8).map(x => `<span style="height:${Math.round(12 + 70 * x.n / Math.max(...St.tests.slice(-8).map(y => y.n), 1))}px"><i>${x.n}</i></span>`).join('')}</div>
          <div class="row" style="justify-content:center"><button class="btn go" id="rrBack">${tx('לַמַּסְלוּל')} ${icon('next')}</button></div></div>`;
        $('#rrBack').onclick = showG3; g3Finish('run', 15);
      });
    };
    $('#rrStart').onclick = () => {
      $('#rrList').style.visibility = 'visible'; setActions(`<div class="grow"></div><button class="btn" id="rrEnd">⏹ ${tx('סִיַּמְנוּ אֶת כָּל הָרְשִׁימָה')}</button>`); $('#rrEnd').onclick = end;
      app.querySelectorAll('.rr-w').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (wrong.has(i)) wrong.delete(i); else wrong.add(i); b.classList.toggle('bad', wrong.has(i)); });
      tm = setInterval(() => { if (destroyed || tok !== kgTok) { clearInterval(tm); return; } left--; const c = $('#rrClock'); if (c) c.textContent = `0:${String(Math.max(0, left)).padStart(2, '0')}`; if (left <= 0) end(); }, 1000);
    };
  }

  /* ---- 🕵️ בלש האותיות ---- */
  function playSpell() {
    const St = spellState(S), items = spellRound(St, SPELL, S.spellPaper || [], 6, SPELL_GROUPS);
    let i = 0, score = 0; screen = 'g3-spell'; setFocus(showG3); const tok = kgTok;
    const mark = (w, ch) => { const target = ch; let done = false; return clusters(w).map(c => (!done && /[א-ת]/.test(c[0]) && ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }[c[0]] || c[0]) === target ? (done = true, `<b class="sp-mark">${c}</b>`) : c)).join(''); };
    const draw = () => {
      if (destroyed || tok !== kgTok) return;
      if (i >= items.length) return finish();
      const it = items[i], ans = letterAt(it.w, it.at), opts = SPELL_GROUPS[it.g] || [ans]; let tries = 0, busy = false;
      setProg(i / items.length * 100); hideSheet();
      app.innerHTML = `<div class="panel g3-spell">
        <div class="math-top"><span class="tagp">🕵️ ${tx(SPELL_NAMES[it.g] || '')}</span>${it.paper ? `<span class="tagp">📄 ${tx('מֵהַדַּף שֶׁלְּךָ')}</span>` : ''}<span class="tagp">${i + 1}/${items.length}</span></div>
        ${i === 0 && !St.rounds ? `<div class="tip"><img src="/guide/yuval.jpg" alt=""><span>${tx('הַמּוֹחֵק מָחַק אוֹת אַחַת מִכָּל מִלָּה! תַּקְשִׁיב לַמִּלָּה – וּבְחַר אֶת הָאוֹת הַנְּכוֹנָה. טָעִיתָ? הַמִּשְׁפָּחָה שֶׁל הַמִּלָּה תְּגַלֶּה לְךָ.')}</span></div>` : ''}
        <button class="sp-word" id="spSay">${blankHTML(it.w, it.at)}<small>🔊</small></button>
        <div class="sp-opts">${opts.map(l => `<button class="sp-opt" data-l="${l}">${l}</button>`).join('')}</div>
        <div id="spHint"></div></div>`;
      $('#spSay').onclick = () => g3Say(it.w); g3Say(it.w);
      app.querySelectorAll('.sp-opt').forEach(b => b.onclick = () => {
        if (busy) return; const l = b.dataset.l;
        if (l === ans) {
          busy = true; const first = tries === 0; spellNote(St, it, first); if (first) score++; save();
          sound('ok'); b.classList.add('right'); $('#spSay').innerHTML = blankHTML(it.w, it.at, `<b>${ans}</b>`) + '<small>🔊</small>';
          const fam = (it.fam || []).length ? `<div class="sp-fam">${it.fam.map(f => `<span>${mark(f, ans)}</span>`).join('')}</div>` : '';
          const c = C(first ? 5 : 2); addCoins(c, b);
          showSheet('good', tx(pick(PRAISE)), gain(c), 1200);
          if (fam && !$('#spHint').innerHTML) $('#spHint').innerHTML = `<div class="hint">${icon('bulb')}<span>${tx('אוֹתָהּ מִשְׁפָּחָה:')}</span></div>${fam}`;
          setTimeout(() => { i++; draw(); }, fam ? 2200 : 1200);
        } else {
          tries++; sound('bad'); shake(b); loseCoin(b); b.disabled = true;
          if (tries === 1) {
            $('#spHint').innerHTML = (it.fam || []).length
              ? `<div class="hint">${icon('bulb')}<span>${tx('רֶמֶז – מִלִּים מֵאוֹתָהּ מִשְׁפָּחָה:')}${it.root ? ` (${tx('שֹׁרֶשׁ')} <b dir="rtl">${it.root}</b>)` : ''}</span></div><div class="sp-fam">${it.fam.map(f => `<span>${mark(f, ans)}</span>`).join('')}</div>`
              : `<div class="hint">${icon('bulb')}<span>${tx('תִּסְתַּכֵּל רֶגַע עַל הַמִּלָּה הַשְּׁלֵמָה:')}</span></div><div class="sp-fam"><span>${mark(it.w, ans)}</span></div>`;
            if (!(it.fam || []).length) setTimeout(() => { const f = $('.sp-fam'); if (f) f.classList.add('gone'); }, 2500);
            showSheet('bad', tx('כִּמְעַט! תִּסְתַּכֵּל עַל הַמִּשְׁפָּחָה'), '', 1500);
          } else {
            busy = true; spellNote(St, it, false); save();
            $('#spSay').innerHTML = blankHTML(it.w, it.at, `<b>${ans}</b>`) + '<small>🔊</small>'; app.querySelector(`.sp-opt[data-l="${ans}"]`)?.classList.add('right');
            showSheet('bad', `${tx('כּוֹתְבִים')} <b>${tx(it.w)}</b> ${tx('בְּ־')}${ans}`, tx('הַמִּלָּה תַּחֲזֹר בְּעוֹד יוֹמַיִם!'), 2400); setTimeout(() => { i++; draw(); }, 2400);
          }
        }
      });
    };
    const finish = async () => {
      setProg(100); St.rounds++; save(); store.log('g3_spell', { score, of: items.length, g: weekGroup(Object.keys(SPELL_GROUPS)) });
      if (score >= items.length - 1) { sound('win'); confetti(30); }
      const gs = Object.keys(SPELL_GROUPS).map(g => { const r = St.g[g] || { n: 0, ok: 0 }; return `<span class="sp-g lv${lvl3(r.n, r.ok)}">${SPELL_GROUPS[g].join('/')}</span>`; }).join('');
      app.innerHTML = `<div class="panel pr-result"><div style="font-size:54px">${score >= items.length - 1 ? '🕵️' : '🔍'}</div>
        <h2 class="display">${score} ${tx('מִתּוֹךְ')} ${items.length} ${tx('בְּנִסָּיוֹן רִאשׁוֹן')}</h2>
        <p class="small">${tx('הַזּוּגוֹת שֶׁלְּךָ:')} 🟩 ${tx('יַצִּיב')} · 🟨 ${tx('בַּדֶּרֶךְ')} · ⬜ ${tx('עוֹד לֹא')}</p><div class="sp-gs">${gs}</div>
        <div class="row" style="justify-content:center"><button class="btn gold" id="spAgain">🕵️ ${tx('עוֹד תִּיק חֲקִירָה')}</button><button class="btn go" id="spBack">${tx('לַמַּסְלוּל')} ${icon('next')}</button></div></div>`;
      $('#spAgain').onclick = playSpell; $('#spBack').onclick = showG3;
      await g3Finish('spell', score >= items.length - 1 ? 15 : 8);
    };
    draw();
  }

  /* ---- שאלה עם מקלדת מספרים / בחירה (לקו הזמן ולאתגרים) ---- */
  function g3Ask(q, tag, onDone) {
    let val = '', tries = 0, busy = false; hideSheet();
    const isOpt = !!q.opts;
    const extra = q.rect ? `<div class="g3-rect" style="--w:${q.rect[1]};--h:${q.rect[0]}">${'<i></i>'.repeat(q.rect[0] * q.rect[1])}<span class="rw">${q.rect[1]}</span><span class="rh">${q.rect[0]}</span></div>`
      : q.vert ? `<div class="g3-vert" dir="ltr"><span>${q.vert[0]}</span><span>− ${q.vert[1]}</span><span class="bad-ans">${q.vert[2]}</span></div>` : '';
    app.innerHTML = `<div class="panel math-panel g3-ask">
      <div class="math-top">${tag}</div>
      <p class="story g3-q">${tx(q.q)}</p>${q.eq ? `<div class="g3-eq" dir="ltr">${esc(q.eq)}</div>` : ''}${extra}
      ${isOpt ? `<div class="g3-opts">${q.opts.map(o => `<button class="ans g3-o" data-o="${esc(o)}" dir="ltr">${esc(o)}</button>`).join('')}</div>`
        : `<div class="eq" dir="ltr"><span class="box" id="tgt">?</span></div>
      <div class="numwrap"><div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="del" id="del">${icon('backspace')}</button></div></div>`}
      <div id="ghint"></div></div>`;
    window.scrollTo(0, 0);
    const right = el => { busy = true; const first = tries === 0; sound('ok'); const c = C(first ? 5 : 2); addCoins(c, el); showSheet('good', tx(pick(PRAISE)), gain(c), 1000); setTimeout(() => onDone(first), 1000); };
    const wrong = (el, reveal) => {
      tries++; sound('bad'); shake(el); loseCoin(el);
      if (tries === 1) { $('#ghint').innerHTML = `<div class="hint">${icon('bulb')}<span>${tx(q.hint)}</span></div>`; showSheet('bad', tx('כִּמְעַט! הִנֵּה רֶמֶז'), '', 1400); return; }
      busy = true; reveal(); showSheet('bad', `${tx('הַתְּשׁוּבָה:')} <bdi dir="ltr">${esc(String(q.answerS ?? q.answer))}</bdi>`, '', 2300); setTimeout(() => onDone(false), 2300);
    };
    if (isOpt) {
      app.querySelectorAll('.g3-o').forEach(b => b.onclick = () => { if (busy) return; if (b.dataset.o === q.answerS) { b.classList.add('right'); right(b); } else { b.disabled = true; wrong(b, () => app.querySelector(`.g3-o[data-o="${CSS.escape(q.answerS)}"]`)?.classList.add('right')); } });
      keyHandler = null; return;
    }
    const tgt = $('#tgt'), upd = () => { tgt.textContent = val || '?'; };
    const press = n => { if (!busy && val.length < 5) { val += n; upd(); } };
    app.querySelectorAll('.numpad button[data-n]').forEach(b => b.onclick = () => press(b.dataset.n));
    $('#del').onclick = () => { val = val.slice(0, -1); upd(); };
    setActions(`<div class="grow"></div><button class="btn go" id="ok">${tx('בְּדִיקָה')}</button>`);
    $('#ok').onclick = () => { if (!val || busy) return; if (+val === q.answer) { tgt.classList.add('good'); right(tgt); } else { val = ''; upd(); wrong(tgt, () => { val = String(q.answer); upd(); tgt.classList.add('reveal'); }); } };
    const scr = screen;
    keyHandler = e => { if (screen !== scr || overlayOpen()) return; if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') { val = val.slice(0, -1); upd(); } if (e.key === 'Enter') $('#ok')?.click(); };
  }

  /* ---- 📏 קו הזמן ---- */
  function playTimeline() {
    const St = timeState(S); screen = 'g3-time'; setFocus(showG3); const tok = kgTok; let score = 0, n = 0;
    const fresh = TIMELINE.filter(e => !St.placed.includes(e.id)), pool = fresh.length ? fresh : TIMELINE;
    const placeEv = pick(pool), ys = TIMELINE.filter(e => e.y && !e.big);
    const trio = (() => { for (let k = 0; k < 30; k++) { const t = [...ys].sort(() => Math.random() - .5).slice(0, 3); if (new Set(t.map(e => e.y)).size === 3 && Math.max(...t.map(e => e.y)) - Math.min(...t.map(e => e.y)) >= 30) return t; } return ys.slice(0, 3); })();
    const qs = timeQs(TIMELINE, 3), steps = ['place', 'order', ...qs.map((q, k) => k)];
    let si = 0;
    const tag = k => `<span class="tagp">📏 ${tx('קַו הַזְּמַן')}</span><span class="tagp">${k + 1}/${steps.length}</span>`;
    const nextStep = first => { n++; if (first) score++; si++; save(); go(); };
    const go = () => { if (destroyed || tok !== kgTok || screen !== 'g3-time') return; setProg(si / steps.length * 100); setActions('');
      const s = steps[si]; if (s === undefined) return finish(); if (s === 'place') return place(); if (s === 'order') return order(); g3Ask(qs[s], tag(si), nextStep); };
    const place = () => {
      const ev = placeEv, A = axisOf(ev), v0 = valOf(ev); let tries = 0, pickV = null, busy = false;
      const ticks = []; for (let x = A.lo; x <= A.hi; x += A.step) ticks.push(x);
      const lab = ev.ago ? tx('לִפְנֵי כַּמָּה שָׁנִים?') : tx('בְּאֵיזוֹ שָׁנָה?');
      app.innerHTML = `<div class="panel g3-time"><div class="math-top">${tag(si)}</div>
        <div class="tl-ev"><span>${ev.e}</span><b>${tx(ev.t)}</b></div>
        <p class="story">${lab} <b>${ev.ago ? `${tx('לִפְנֵי')} ${v0.toLocaleString('en-US')} ${tx('שָׁנִים')}` : v0}</b> – ${tx('גַּע בַּמָּקוֹם הַנָּכוֹן עַל הַצִּיר.')}</p>
        <div class="tl-axis" id="tlAx" dir="ltr"><div class="tl-line"></div>${ticks.map((x, k) => `<span class="tl-tick ${k % (ticks.length > 12 ? 2 : 1) ? 'minor' : ''}" style="left:${(x - A.lo) / (A.hi - A.lo) * 100}%"><i>${(k % (ticks.length > 12 ? 2 : 1)) ? '' : x.toLocaleString('en-US')}</i></span>`).join('')}<span class="tl-pin" id="tlPin" hidden>${ev.e}<i></i></span><span class="tl-true" id="tlTrue" hidden></span></div>
        <div id="ghint"></div></div>`;
      setActions(`<div class="grow"></div><button class="btn go" id="ok" disabled>📍 ${tx('כָּאן!')}</button>`);
      const ax = $('#tlAx'), pin = $('#tlPin');
      ax.onclick = e => { if (busy) return; const r = ax.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); pickV = Math.round((A.lo + f * (A.hi - A.lo)) / (A.step / 10)) * (A.step / 10);
        pin.hidden = false; pin.style.left = (f * 100) + '%'; pin.querySelector('i').textContent = pickV.toLocaleString('en-US'); $('#ok').disabled = false; sound('tap'); };
      $('#ok').onclick = () => {
        if (pickV === null || busy) return;
        if (nearEnough(ev, pickV)) { busy = true; if (!St.placed.includes(ev.id)) St.placed.push(ev.id); const first = tries === 0; sound('ok'); const c = C(first ? 6 : 3); addCoins(c, pin); showSheet('good', tx('בְּדִיּוּק בַּמָּקוֹם!'), gain(c), 1100); setTimeout(() => nextStep(first), 1200); return; }
        tries++; sound('bad'); shake(pin); loseCoin(pin);
        const later = pickV < v0;
        if (tries === 1) { $('#ghint').innerHTML = `<div class="hint">${icon('bulb')}<span>${tx(later ? 'יוֹתֵר יָמִינָה – הַמִּסְפָּר גָּדוֹל יוֹתֵר!' : 'יוֹתֵר שְׂמֹאלָה – הַמִּסְפָּר קָטָן יוֹתֵר!')} ${tx('בְּדֹק אֵיזֶה קַו הֲכִי קָרוֹב.')}</span></div>`; showSheet('bad', tx('לֹא בְּדִיּוּק'), '', 1300); return; }
        busy = true; const tr = $('#tlTrue'); tr.hidden = false; tr.style.left = ((v0 - A.lo) / (A.hi - A.lo) * 100) + '%'; tr.textContent = v0.toLocaleString('en-US');
        if (!St.placed.includes(ev.id)) St.placed.push(ev.id);
        showSheet('bad', tx('הִנֵּה הַמָּקוֹם'), '', 2200); setTimeout(() => nextStep(false), 2300);
      };
    };
    const order = () => {
      let tries = 0, got = [], busy = false; const sorted = [...trio].sort((a, b) => a.y - b.y);
      const drawO = (showY) => {
        app.innerHTML = `<div class="panel g3-time"><div class="math-top">${tag(si)}</div>
          <p class="story">${tx('מָה קָרָה קֹדֶם? גַּע בַּסֵּדֶר – מֵהַמֻּקְדָּם לַמְּאֻחָר.')}</p>
          <div class="tl-order">${trio.map(e => `<button class="tl-o ${got.includes(e.id) ? 'on' : ''}" data-id="${e.id}"><span>${e.e}</span><b>${tx(e.t)}</b>${showY ? `<em>${e.y}</em>` : ''}${got.includes(e.id) ? `<i>${got.indexOf(e.id) + 1}</i>` : ''}</button>`).join('')}</div>
          <div id="ghint">${showY ? `<div class="hint">${icon('bulb')}<span>${tx('עַכְשָׁו רוֹאִים אֶת הַשָּׁנִים. הַשָּׁנָה הַקְּטַנָּה יוֹתֵר – קָרְתָה קֹדֶם.')}</span></div>` : ''}</div></div>`;
        app.querySelectorAll('.tl-o').forEach(b => b.onclick = () => {
          if (busy || got.includes(b.dataset.id)) return;
          if (b.dataset.id === sorted[got.length].id) { got.push(b.dataset.id); sound('pop', got.length + 2); drawO(showY);
            if (got.length === 3) { busy = true; const first = tries === 0; const c = C(first ? 6 : 3); addCoins(c, $('.tl-order')); showSheet('good', `${sorted.map(e => e.y).join(' → ')}`, gain(c), 1500); setTimeout(() => nextStep(first), 1600); } }
          else { tries++; sound('bad'); shake(b); loseCoin(b); got = []; if (tries >= 3) { busy = true; got = sorted.map(e => e.id); drawO(true); showSheet('bad', sorted.map(e => e.y).join(' → '), '', 2400); setTimeout(() => nextStep(false), 2500); } else { showSheet('bad', tx('לֹא בַּסֵּדֶר. נַתְחִיל מֵהַהַתְחָלָה!'), '', 1300); setTimeout(() => drawO(true), 900); } }
        });
      };
      drawO(false);
    };
    const finish = async () => {
      setProg(100); St.rounds++; St.n += n; St.ok += score; save(); store.log('g3_time', { score, of: n, placed: St.placed.length });
      const mine = TIMELINE.filter(e => St.placed.includes(e.id) && e.y && !e.big).sort((a, b) => a.y - b.y);
      const lo = Math.min(...mine.map(e => e.y), 1200), hi = Math.max(...mine.map(e => e.y), 2000);
      app.innerHTML = `<div class="panel pr-result"><div style="font-size:54px">${score >= n - 1 ? '🏆' : '📏'}</div>
        <h2 class="display">${score} ${tx('מִתּוֹךְ')} ${n} ${tx('בְּנִסָּיוֹן רִאשׁוֹן')}</h2>
        <p class="small">${tx('הַצִּיר שֶׁלְּךָ')} (${St.placed.length}/${TIMELINE.length})</p>
        <div class="tl-mine" dir="ltr"><div class="tl-line"></div>${mine.map((e, k) => `<span class="tl-m ${k % 2 ? 'dn' : ''}" style="left:${(e.y - lo) / Math.max(1, hi - lo) * 92 + 4}%" title="${esc(plain(e.t))}">${e.e}<i>${e.y}</i></span>`).join('')}</div>
        <div class="row" style="justify-content:center"><button class="btn gold" id="tlAgain">📏 ${tx('עוֹד סִבּוּב')}</button><button class="btn go" id="tlBack">${tx('לַמַּסְלוּל')} ${icon('next')}</button></div></div>`;
      $('#tlAgain').onclick = playTimeline; $('#tlBack').onclick = showG3;
      await g3Finish('time', score >= n - 1 ? 15 : 8);
    };
    go();
  }

  /* ---- 🃏 כרטיס הגיבור ---- */
  function playHeroCard() {
    const St = cardState(S); screen = 'g3-card'; setFocus(showG3); const tok = kgTok;
    const doneHeroes = new Set(Object.values(LEVELS).flat().filter(l => l.season && S.done.includes(l.id)).map(l => l.season));
    const left = HERO_CARDS.filter(c => !St.done[c.id]), cd = (left.find(c => doneHeroes.has(c.id)) || left[0] || pick(HERO_CARDS));
    const { parts, blanks } = cardParts(cd.text); const fill = blanks.map(() => null); let cur = 0, tries = 0, miss = 0, busy = false;
    const bank = [...blanks, ...(cd.extra || [])].sort(() => Math.random() - .5);
    const drawA = () => {
      if (destroyed || tok !== kgTok) return;
      app.innerHTML = `<div class="panel g3-card"><div class="math-top"><span class="tagp">🃏 ${tx('כַּרְטִיס הַגִּבּוֹר')}</span><span class="tagp">${cd.e} ${tx(cd.name)}</span></div>
        <p class="small">${tx('הַמּוֹחֵק מָחַק מִלִּים מִדַּף הַמֵּידָע! גַּע בַּמִּלָּה שֶׁמַּתְאִימָה לַחוֹר הַצָּהֹב.')}</p>
        <div class="hc-text story">${parts.map(p => p.s !== undefined ? esc(tx(p.s)) : `<span class="hc-b ${p.b === cur ? 'cur' : ''} ${fill[p.b] ? 'ok' : ''}">${fill[p.b] ? esc(tx(fill[p.b])) : '&nbsp;?&nbsp;'}</span>`).join('')}</div>
        <div class="hc-bank">${bank.map((w, k) => `<button class="g3-chip hc-w" data-k="${k}" ${fill.includes(w) ? 'disabled' : ''}>${esc(tx(w))}</button>`).join('')}</div><div id="ghint"></div></div>`;
      app.querySelectorAll('.hc-w').forEach(b => b.onclick = () => {
        if (busy) return; const w = bank[+b.dataset.k];
        if (w === blanks[cur]) { fill[cur] = w; sound('ok'); const c = C(tries ? 1 : 3); addCoins(c, b); tries = 0; cur++; if (cur >= blanks.length) { busy = true; sound('win'); setTimeout(() => { g3Say(plainTxt(cd.text.replace(/[{}]/g, ''))); drawB(); }, 700); } drawA(); }
        else { tries++; miss++; sound('bad'); shake(b); loseCoin(b);
          if (tries >= 2) { fill[cur] = blanks[cur]; tries = 0; cur++; showSheet('bad', `${tx('הַמִּלָּה:')} ${tx(blanks[cur - 1])}`, '', 1600); if (cur >= blanks.length) { busy = true; setTimeout(drawB, 1700); } setTimeout(drawA, 100); }
          else { const h = $('#ghint'); if (h) h.innerHTML = `<div class="hint">${icon('bulb')}<span>${tx('קְרָא שׁוּב אֶת כָּל הַמִּשְׁפָּט שֶׁל הַחוֹר הַצָּהֹב – מָה מַתְאִים שָׁם?')}</span></div>`; } }
      });
    };
    const drawB = () => {
      if (destroyed || tok !== kgTok || screen !== 'g3-card') return;
      app.innerHTML = `<div class="panel g3-card"><div class="math-top"><span class="tagp">✍️ ${tx('הַכַּרְטִיס שֶׁלְּךָ')}</span><span class="tagp">${cd.e} ${tx(cd.name)}</span></div>
        <p class="story">${tx('עַכְשָׁו כְּתֹב כַּרְטִיס מֵידָע מִשֶּׁלְּךָ: כּוֹתֶרֶת, וְ־3 מִשְׁפָּטִים – מִי זֶה, מָה הוּא עָשָׂה, וְלָמָּה זֶה חָשׁוּב.')}<br><b>${tx(cd.q || '')}</b></p>
        <input class="hc-title" id="hcT" maxlength="40" placeholder="${esc(plain(tx('כּוֹתֶרֶת')))}">
        <textarea class="hc-body" id="hcB" rows="4" placeholder="${esc(plain(tx('שְׁלוֹשָׁה מִשְׁפָּטִים...')))}"></textarea>
        <div class="hc-links">${tx('מִלּוֹת קִשּׁוּר:')} ${LINK_WORDS.slice(0, 6).map(l => `<button class="g3-chip hc-l" data-l="${esc(plain(l))}">${esc(tx(l))}</button>`).join('')}</div>
        <div class="hc-check" id="hcC"></div></div>`;
      setActions(`<div class="grow"></div><button class="btn go" id="hcOk" disabled>🃏 ${tx('לְהוֹסִיף לָאוֹסֶף')}</button>`);
      const T = $('#hcT'), B = $('#hcB');
      const chk = () => { const r = checkCard(T.value, B.value), it = (ok, t) => `<span class="${ok ? 'on' : ''}">${ok ? '✔' : '○'} ${tx(t)}</span>`;
        $('#hcC').innerHTML = it(r.title, 'כּוֹתֶרֶת') + it(r.sent >= 3, `3 מִשְׁפָּטִים (${Math.min(3, r.sent)}/3)`) + it(r.link, 'מִלַּת קִשּׁוּר'); $('#hcOk').disabled = !r.ok; return r; };
      T.oninput = chk; B.oninput = chk; chk();
      app.querySelectorAll('.hc-l').forEach(b => b.onclick = () => { const p = B.selectionStart ?? B.value.length; B.value = B.value.slice(0, p) + (B.value[p - 1] && B.value[p - 1] !== ' ' ? ' ' : '') + b.dataset.l + ' ' + B.value.slice(p); B.focus(); chk(); });
      $('#hcOk').onclick = async () => {
        const r = chk(); if (!r.ok) return; setActions('');
        St.done[cd.id] = { t: T.value.trim(), b: B.value.trim(), at: todayStr(), miss }; St.n++; save();
        store.log('g3_card', { id: cd.id, title: T.value.trim(), body: B.value.trim(), words: r.words });
        sound('win'); confetti(40);
        app.innerHTML = `<div class="panel pr-result"><div class="hc-mine"><div class="hc-top">${cd.e}</div><h3>${esc(T.value.trim())}</h3><p>${esc(B.value.trim())}</p><small>${tx('נִכְתַּב עַל יְדֵי')} ${esc(S.name || '')}</small></div>
          <h2 class="display">${tx('הַכַּרְטִיס נִכְנַס לָאוֹסֶף!')}</h2>
          <div class="row" style="justify-content:center"><button class="btn go" id="hcBack">${tx('לַמַּסְלוּל')} ${icon('next')}</button></div></div>`;
        $('#hcBack').onclick = showG3;
        await g3Finish('card', 20);
      };
    };
    drawA();
  }

  /* ---- 🎯 אתגרי כיתה ג ---- */
  function playMix() {
    const St = g3State(S), qs = g3Round(St, 6); let i = 0, score = 0; screen = 'g3-mix'; setFocus(showG3); const tok = kgTok;
    const go = () => { if (destroyed || tok !== kgTok || screen !== 'g3-mix') return; setProg(i / qs.length * 100); setActions(''); if (i >= qs.length) return finish();
      const q = qs[i], K = G3_KINDS[q.k]; g3Ask(q, `<span class="tagp">${K.e} ${tx(K.name)}</span><span class="tagp">${i + 1}/${qs.length}</span>`, first => { g3Note(St, q.k, first); if (first) score++; i++; save(); go(); }); };
    const finish = async () => {
      setProg(100); St.rounds++; save(); store.log('g3_mix', { score, of: qs.length });
      if (score >= qs.length - 1) { sound('win'); confetti(30); }
      app.innerHTML = `<div class="panel pr-result"><div style="font-size:54px">${score >= qs.length - 1 ? '🏆' : '🎯'}</div><h2 class="display">${score} ${tx('מִתּוֹךְ')} ${qs.length} ${tx('בְּנִסָּיוֹן רִאשׁוֹן')}</h2>
        <div class="sp-gs">${Object.keys(G3_KINDS).map(k => { const r = St.k[k] || { n: 0, ok: 0 }; return `<span class="sp-g lv${lvl3(r.n, r.ok, 4)}">${G3_KINDS[k].e} ${tx(G3_KINDS[k].name)}</span>`; }).join('')}</div>
        <div class="row" style="justify-content:center"><button class="btn gold" id="mxAgain">🎯 ${tx('עוֹד סִבּוּב')}</button><button class="btn go" id="mxBack">${tx('לַמַּסְלוּל')} ${icon('next')}</button></div></div>`;
      $('#mxAgain').onclick = playMix; $('#mxBack').onclick = showG3;
      await g3Finish('mix', score >= qs.length - 1 ? 15 : 8);
    };
    go();
  }

  /* ---------------- 💰 העסק והבנק (גור) · חזיר החיסכון והמכולת (ינאי) – החוקים ב־money.js ---------------- */
  const coinTxt = n => `<b class="mn-c">${n} ${icon('coin')}</b>`;
  function moneyTick() {   // ריבית בבנק / כפל בחזיר – כשנכנסים
    if (KIDS()) return 0;
    const B = bankState(S), p = bankTick(B);
    if (p) { save(); store.log('bank', { act: 'interest', n: p, bal: bankBal(B) }); }
    return p;
  }
  function showMoney() {
    if (KIDS()) { showKidsPractice(); return; }
    screen = 'money'; setFocus(showPractice); window.scrollTo(0, 0);
    const paid = moneyTick(), Bz = bizState(S), Bk = bankState(S), today = todayStr(), nx = bankNext(Bk);
    const doneToday = Bz.today && Bz.today.d === today;
    app.innerHTML = `<div class="mn-hub">
      <h1 class="big-title">💰 ${tx('הָעֵסֶק וְהַבַּנְק שֶׁלִּי')}</h1>
      <p class="mn-sub">${tx('בָּאַרְנָק שֶׁלְּךָ:')} ${coinTxt(S.coins)}</p>
      <div class="mn-cards">
        <button class="mn-card stand" id="mnStand"><span class="mn-art">🏖️🍦</span><b>${tx('הַדּוּכָן בַּחוֹף')}</b>
          <span>${!Bz.open ? tx(`פּוֹתְחִים עֵסֶק קָטָן: מוֹכְרִים אַרְטִיקִים בַּחוֹף. הַשְׁקָעָה רִאשׁוֹנָה: ${OPEN_COST} מַטְבְּעוֹת.`)
            : doneToday ? tx('הַדּוּכָן סָגוּר לְהַיּוֹם. מָחָר – יוֹם חָדָשׁ!') : tx('הַדּוּכָן מְחַכֶּה לְךָ! קְרָא אֶת הָעִתּוֹן וְהַחְלֵט מָה לִקְנוֹת.')}</span>
          <em>${Bz.open ? `${Bz.log.length} ${tx('יָמִים')} · ${tx('רֶוַח כּוֹלֵל:')} ${Bz.total}` : tx('לִפְתֹּחַ דּוּכָן')}</em></button>
        <button class="mn-card bank" id="mnBank"><span class="mn-art">🏦</span><b>${tx('הַבַּנְק')}</b>
          <span>${tx('כָּל מַטְבֵּעַ שֶׁנִּשְׁאָר בַּבַּנְק שָׁבוּעַ שָׁלֵם – גָּדֵל בְּ־10%. כֶּסֶף שֶׁעוֹשֶׂה כֶּסֶף!')}</span>
          <em>${tx('בַּבַּנְק:')} ${bankBal(Bk)}${nx ? ` · ${tx('רִבִּית בְּעוֹד')} ${nx.days} ${tx('יָמִים')}` : ''}</em></button>
      </div></div>`;
    $('#mnStand').onclick = () => { sound('tap'); playStand(); };
    $('#mnBank').onclick = () => { sound('tap'); showBank(); };
    if (paid) { sound('coin'); confetti(20); popup(`<div style="font-size:64px">🏦</div><h2 class="display">${tx('הַבַּנְק שִׁלֵּם לְךָ רִבִּית!')}</h2><p class="story">${tx('הַכֶּסֶף שֶׁחִכָּה בַּבַּנְק גָּדַל בְּ־')}${paid} ${tx('מַטְבְּעוֹת – בְּלִי שֶׁעָשִׂיתָ כְּלוּם!')}</p>`, tx('יֵשׁ!')); }
  }
  /* 🍦 הדוכן */
  function playStand() {
    screen = 'money-stand'; setFocus(showMoney); window.scrollTo(0, 0);
    const Bz = bizState(S), today = todayStr();
    if (!Bz.open) {
      const can = S.coins >= OPEN_COST;
      app.innerHTML = `<div class="panel mn-intro"><div class="mn-big">🏖️🍦</div><h2 class="display">${tx('פּוֹתְחִים דּוּכַן אַרְטִיקִים!')}</h2>
        <p class="story">${tx(`כָּל יוֹם אַתָּה קוֹנֶה אַרְטִיקִים מֵהַסַּפָּק (${POP_COST} מַטְבְּעוֹת לְאַרְטִיק), קוֹבֵעַ בְּכַמָּה לִמְכֹּר – וּמְקַוֶּה שֶׁיָּבוֹאוּ הַרְבֵּה קוֹנִים.`)}</p>
        <p class="story">${tx('לִפְנֵי כֵן קוֹרְאִים אֶת הָעִתּוֹן: יוֹם חַם = הַרְבֵּה קוֹנִים. יוֹם קַר = מְעַטִּים. אַרְטִיקִים שֶׁלֹּא נִמְכְּרוּ – נְמַסִּים.')}</p>
        <div class="mn-cost">${tx('כְּדֵי לִפְתֹּחַ צָרִיךְ לְהַשְׁקִיעַ:')} ${coinTxt(OPEN_COST)} <small>(${tx('דּוּכָן, שִׁמְשִׁיָּה וּמְקָרֵר קָטָן')})</small></div>
        <button class="btn gold big" id="mnOpen" ${can ? '' : 'disabled'}>🏗️ ${tx('לְהַשְׁקִיעַ וְלִפְתֹּחַ')}</button>
        ${can ? '' : `<div class="small">${tx('חָסֵר לְךָ עוֹד')} ${OPEN_COST - S.coins} ${tx('מַטְבְּעוֹת. אֶפְשָׁר לְהַרְוִיחַ אוֹתָם בַּפְּרָקִים וּבַחֲדַר הָאִימּוּנִים.')}</div>`}</div>`;
      $('#mnOpen').onclick = () => { if (S.coins < OPEN_COST) return; S.coins -= OPEN_COST; Bz.open = today; Bz.invest = OPEN_COST; save(); refreshBar(); sound('levelup'); confetti(30); store.log('biz_open', { cost: OPEN_COST }); playStand(); };
      return;
    }
    if (Bz.today && Bz.today.d === today) { standResult(); return; }
    const N = dayNews(today, { surprises: Bz.log.length >= 2 }), cap = capOf(Bz);
    const P = { stock: Math.min(cap, Bz.lastStock || 10), price: Bz.lastPrice || 4, sign: false };
    app.innerHTML = `<div class="mn-stand">
      <div class="panel mn-paper"><div class="mn-mast">📰 ${tx('עִתּוֹן הַחוֹף')} <small>${new Date().toLocaleDateString('he-IL')}</small></div>
        ${N.ev.map(ev => `<div class="mn-ev ev-${ev.id}"><span>${ev.e}</span><div><h3>${tx(ev.head)}</h3><p>${tx(ev.body)}</p></div></div>`).join('')}
        <div class="mn-wx">${N.w.e}</div><h2>${tx(N.w.head)}</h2><p>${tx(N.w.body)}</p><hr><p class="mn-more">🗞️ ${tx(N.news)}</p></div>
      <div class="panel mn-plan">
        <div class="mn-row"><b>🍦 ${tx('כַּמָּה אַרְטִיקִים לִקְנוֹת?')}</b><small>${tx('אַרְטִיק מֵהַסַּפָּק:')} <b class="${N.cost !== POP_COST ? 'mn-chg' : ''}">${N.cost}</b> · ${tx('בַּמְּקָרֵר יֵשׁ מָקוֹם לְ־')}${cap}</small></div>
        <div class="mn-step"><button class="btn" data-d="-5">−5</button><button class="btn" data-d="-1">−1</button><span id="mnStock"></span><button class="btn" data-d="1">+1</button><button class="btn" data-d="5">+5</button></div>
        <div class="mn-row"><b>🏷️ ${tx('בְּכַמָּה לִמְכֹּר אַרְטִיק אֶחָד?')}</b></div>
        <div class="mn-prices">${PRICES.map(p => `<button class="mn-price" data-p="${p}">${p} ${icon('coin')}</button>`).join('')}</div>
        ${N.rival ? `<div class="mn-rivaltag">${RIVAL.e} ${tx(`"${RIVAL.name}" מוֹכֵר בְּ־`)}${N.rival} ${icon('coin')}</div>` : ''}
        <label class="mn-sign"><input type="checkbox" id="mnSign"> 📣 ${tx('שֶׁלֶט פִּרְסוּם')} (${SIGN_COST} ${tx('מַטְבְּעוֹת')}) – ${tx('יוֹתֵר אֲנָשִׁים יָשִׂימוּ לֵב לַדּוּכָן')}</label>
        <div class="mn-bill" id="mnBill"></div>
        <button class="btn go big" id="mnGo">🏖️ ${tx('לִפְתֹּחַ אֶת הַדּוּכָן!')}</button></div></div>`;
    const draw = () => {
      $('#mnStock').innerHTML = `${P.stock} 🍦`;
      app.querySelectorAll('.mn-price').forEach(b => b.classList.toggle('on', +b.dataset.p === P.price));
      if (!P.stock) P.sign = false;
      const cost = P.stock * N.cost + (P.sign ? SIGN_COST : 0), ok = cost <= S.coins;
      $('#mnBill').innerHTML = P.stock ? `${tx('תְּשַׁלֵּם עַכְשָׁיו לַסַּפָּק:')} <bdi dir="ltr">${P.stock} × ${N.cost}${P.sign ? ` + ${SIGN_COST}` : ''} = </bdi>${coinTxt(cost)}
        <span class="${ok ? '' : 'bad'}">${tx('בָּאַרְנָק:')} ${S.coins}</span>` : tx('0 אַרְטִיקִים = הַדּוּכָן סָגוּר הַיּוֹם (בְּלִי רֶוַח וּבְלִי הֶפְסֵד)');
      $('#mnSign').checked = P.sign; $('#mnSign').disabled = !P.stock;
      $('#mnGo').disabled = !ok; $('#mnGo').innerHTML = P.stock ? `🏖️ ${tx('לִפְתֹּחַ אֶת הַדּוּכָן!')}` : `🔒 ${tx('לֹא פּוֹתְחִים הַיּוֹם')}`;
    };
    app.querySelectorAll('.mn-step [data-d]').forEach(b => b.onclick = () => { sound('tap'); P.stock = Math.max(0, Math.min(cap, P.stock + +b.dataset.d)); draw(); });
    app.querySelectorAll('.mn-price').forEach(b => b.onclick = () => { sound('tap'); P.price = +b.dataset.p; draw(); });
    $('#mnSign').onchange = e => { P.sign = e.target.checked; draw(); };
    $('#mnGo').onclick = () => {
      const cost = P.stock * N.cost + (P.sign ? SIGN_COST : 0); if (cost > S.coins) return;
      const r = simulate(N, P.stock, P.price, P.sign);
      S.coins -= cost; if (P.stock) Bz.lastStock = P.stock; Bz.lastPrice = P.price;
      Bz.today = { d: today, w: N.w.id, stock: P.stock, price: P.price, sign: P.sign, ev: N.ev.map(x => x.id), evE: N.ev.map(x => x.e).join(''), rival: N.rival, ...r, paid: false, q: 0 };
      save(); refreshBar(); sound('whoosh');
      if (!P.stock) { standResult(); return; }
      standDay(() => standResult());
    };
    draw();
  }
  function standDay(then) {   // היום עובר: הקונים מגיעים
    const t = bizState(S).today, tok = kgTok, w = WEATHER.find(x => x.id === t.w) || WEATHER[2];
    app.innerHTML = `<div class="panel mn-day"><div class="mn-sky">${w.e}${t.evE || ''}</div><div class="mn-beach"><span class="mn-booth">🏪</span><div class="mn-people" id="mnPpl"></div>${t.rival ? `<span class="mn-booth rival">${RIVAL.e}<small>${t.rival}</small></span>` : ''}</div>
      <div class="mn-count">${tx('נִמְכְּרוּ:')} <b id="mnSold">0</b> / ${t.stock} 🍦</div></div>`;
    const ppl = ['🧒', '👩', '👨', '👧', '👦', '🧑', '👵', '👴'];
    let i = 0;
    const step = () => {
      if (destroyed || tok !== kgTok) return;
      if (i >= t.passers) { setTimeout(() => { if (!destroyed && tok === kgTok) then(); }, 700); return; }
      const buys = i < t.wanted && i < t.stock, toR = !buys && i >= t.wanted && i < t.wanted + (t.toRival || 0), d = document.createElement('span');
      d.className = 'mn-p ' + (buys ? 'buy' : toR ? 'rival' : 'pass'); d.textContent = ppl[i % ppl.length] + (buys ? '🍦' : toR ? RIVAL.e : '');
      $('#mnPpl').appendChild(d);
      if (buys) { $('#mnSold').textContent = Math.min(t.stock, i + 1); sound('coin'); }
      i++; setTimeout(step, Math.max(90, 1800 / Math.max(1, t.passers)));
    };
    step();
  }
  function standResult() {
    const Bz = bizState(S), t = Bz.today, w = WEATHER.find(x => x.id === t.w) || WEATHER[2];
    const lossy = t.profit < 0, ans2 = Math.abs(t.profit);
    const finish = () => {
      if (!t.paid) {
        t.paid = true; Bz.total += t.profit; Bz.log.push({ d: t.d, w: t.w, evE: t.evE || '', stock: t.stock, price: t.price, sign: t.sign, sold: t.sold, profit: t.profit }); Bz.log = Bz.log.slice(-60);
        if (t.revenue > 0) addCoins(t.revenue, $('#coinsPill'));
        if (t.q > 0) addCoins(t.q, $('#coinsPill'));
        save(); store.log('biz_day', { w: t.w, ev: t.ev || [], rival: t.rival || 0, unit: t.unit, stock: t.stock, price: t.price, sign: t.sign, sold: t.sold, left: t.left, revenue: t.revenue, cost: t.cost, profit: t.profit, math: t.q });
        if (t.profit > 0) { sound('win'); confetti(t.profit >= 15 ? 35 : 15); } else sound('page');
      }
      standSummary();
    };
    if (t.paid) { standSummary(); return; }
    if (!t.stock) { finish(); return; }   // לא פתח היום – אין מה לחשב
    // 🧮 שתי שאלות חשבון אמיתיות: כמה נכנס, וכמה הרווחת. טעות → רמז ועוד ניסיון אחד
    const qs = [
      { q: `${tx('מָכַרְתָּ')} ${t.sold} ${tx('אַרְטִיקִים, כָּל אֶחָד בְּ־')}${t.price} ${tx('מַטְבְּעוֹת.')}<br><b>${tx('כַּמָּה כֶּסֶף נִכְנַס לַקֻּפָּה?')}</b>`, a: t.revenue,
        hint: `${tx('רֶמֶז: כֶּפֶל!')} <bdi dir="ltr">${t.sold} × ${t.price}</bdi>` },
      { q: `${tx('נִכְנְסוּ')} ${t.revenue} ${tx('מַטְבְּעוֹת, וְשִׁלַּמְתָּ לַסַּפָּק')} ${t.cost}.<br><b>${tx(lossy ? 'כַּמָּה הִפְסַדְתָּ הַיּוֹם?' : 'כַּמָּה הִרְוַחְתָּ הַיּוֹם?')}</b>`, a: ans2,
        hint: `${tx('רֶמֶז: חִסּוּר!')} <bdi dir="ltr">${lossy ? `${t.cost} − ${t.revenue}` : `${t.revenue} − ${t.cost}`}</bdi>` },
    ];
    let qi = 0, tries = 0;
    const ask = () => {
      if (qi >= qs.length) { finish(); return; }
      const Q = qs[qi]; tries = 0;
      app.innerHTML = `<div class="panel mn-res">
        <div class="mn-facts"><span>${w.e} ${tx('עָבְרוּ לְיַד הַדּוּכָן:')} <b>${t.passers}</b></span><span>🍦 ${tx('נִמְכְּרוּ:')} <b>${t.sold}</b></span>
          <span>💧 ${tx('נָמַסּוּ:')} <b>${t.left}</b></span>${t.missed ? `<span>😕 ${tx('רָצוּ וְלֹא קִבְּלוּ:')} <b>${t.missed}</b></span>` : ''}${t.toRival ? `<span>${RIVAL.e} ${tx('הָלְכוּ לַמִּתְחָרֶה:')} <b>${t.toRival}</b></span>` : ''}</div>
        <div class="mn-q">${Q.q}</div>
        <div class="mn-ans"><input id="mnA" type="number" inputmode="numeric" autocomplete="off"><button class="btn go" id="mnOk">${tx('בְּדִיקָה')}</button></div>
        <div class="mn-hint" id="mnHint"></div><div class="small">${tx('תְּשׁוּבָה נְכוֹנָה בַּפַּעַם הָרִאשׁוֹנָה = עוֹד מַטְבֵּעַ בּוֹנוּס')} ${icon('coin')}</div></div>`;
      const inp = $('#mnA'); inp.focus();
      const check = () => {
        const v = parseInt(inp.value, 10); if (isNaN(v)) return;
        if (v === Q.a) { if (tries === 0) t.q++; save(); sound('ok'); showSheet('good', tx('נָכוֹן!'), tries === 0 ? gain(1) : '', 1100); qi++; setTimeout(ask, 1200); return; }
        tries++; sound('bad'); inp.value = '';
        if (tries >= 2) { $('#mnHint').innerHTML = `${tx('הַתְּשׁוּבָה:')} <b>${Q.a}</b>`; $('#mnOk').disabled = true; qi++; setTimeout(ask, 2200); return; }
        $('#mnHint').innerHTML = `${icon('bulb')} ${Q.hint}`; inp.focus();
      };
      $('#mnOk').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
    };
    ask();
  }
  function standSummary() {
    const Bz = bizState(S), t = Bz.today, w = WEATHER.find(x => x.id === t.w) || WEATHER[2], nf = FRIDGE[(Bz.fridge || 0) + 1];
    const last = Bz.log.slice(-7), mx = Math.max(5, ...last.map(x => Math.abs(x.profit)));
    app.innerHTML = `<div class="panel mn-sum">
      <h2 class="display">${t.profit > 0 ? `🎉 ${tx('הִרְוַחְתָּ')} ${t.profit} ${tx('מַטְבְּעוֹת!')}` : t.profit < 0 ? `😬 ${tx('הִפְסַדְתָּ')} ${-t.profit} ${tx('מַטְבְּעוֹת')}` : tx('יָצָאתָ בְּדִיּוּק בְּאֶפֶס')}</h2>
      <div class="mn-calc"><span>${tx('נִכְנַס')} <b class="g">+${t.revenue}</b></span><span>${tx('יָצָא')} <b class="r">−${t.cost}</b></span><span>${tx('רֶוַח')} <b class="${t.profit >= 0 ? 'g' : 'r'}">${t.profit}</b></span></div>
      <div class="mn-tip">💡 ${tx(bizTip(t, t.price, w, t.ev || [], t.rival || 0, capOf(Bz)))}</div>
      <div class="mn-chart">${last.map(x => `<span title="${x.profit}"><i class="${x.profit >= 0 ? 'up' : 'dn'}" style="height:${Math.round(Math.abs(x.profit) / mx * 100)}%"></i><b>${x.profit}</b><em>${x.evE || (WEATHER.find(y => y.id === x.w) || {}).e || ''}</em></span>`).join('')}</div>
      <div class="small">${tx('הָרֶוַח בַּיָּמִים הָאַחֲרוֹנִים')} · ${tx('רֶוַח כּוֹלֵל:')} ${Bz.total} · ${tx('הִשְׁקַעְתָּ בַּהַתְחָלָה:')} ${Bz.invest || OPEN_COST}</div>
      ${nf ? `<div class="mn-up"><span>🧊 ${tx(nf.name)}: ${tx('מָקוֹם לְ־')}${nf.cap} ${tx('אַרְטִיקִים')}</span><button class="btn gold" id="mnFridge" ${S.coins >= nf.price ? '' : 'disabled'}>${tx('לִקְנוֹת בְּ־')}${nf.price} ${icon('coin')}</button></div>` : ''}
      <p class="story">${tx('הַדּוּכָן סָגוּר עַד מָחָר. מָחָר יֵשׁ עִתּוֹן חָדָשׁ!')}</p>
      <div class="row" style="justify-content:center"><button class="btn go" id="mnBack">${tx('חֲזָרָה')} ${icon('next')}</button></div></div>`;
    $('#mnBack').onclick = showMoney;
    const fb = $('#mnFridge'); if (fb) fb.onclick = () => { if (S.coins < nf.price) return; S.coins -= nf.price; Bz.fridge = (Bz.fridge || 0) + 1; Bz.invest = (Bz.invest || OPEN_COST) + nf.price; save(); refreshBar(); sound('levelup'); confetti(25); store.log('biz_up', { what: 'fridge', lv: Bz.fridge, cost: nf.price }); standSummary(); };
  }
  /* 🏦 הבנק */
  function showBank() {
    screen = 'money-bank'; setFocus(showMoney); window.scrollTo(0, 0);
    moneyTick();
    const B = bankState(S), bal = bankBal(B), nx = bankNext(B), h = B.hist.slice(-12), mx = Math.max(10, ...h.map(x => x[1]));
    const amts = [10, 20, 50];
    app.innerHTML = `<div class="panel mn-bank">
      <div class="mn-big">🏦</div><h2 class="display">${tx('בַּבַּנְק:')} ${coinTxt(bal)}</h2>
      <p class="story">${tx('כָּל מַטְבֵּעַ שֶׁנִּשְׁאָר בַּבַּנְק 7 יָמִים – גָּדֵל בְּ־10%. 10 מַטְבְּעוֹת נֶהֱפָכִים לְ־11, וְ־100 לְ־110. כְּכָל שֶׁמְּחַכִּים יוֹתֵר – הַכֶּסֶף גָּדֵל יוֹתֵר!')}</p>
      ${nx ? `<div class="mn-next">⏳ ${nx.days ? `${tx('עוֹד')} ${nx.days} ${tx('יָמִים')}` : tx('הַיּוֹם')} → <b>+${nx.n}</b> ${icon('coin')} ${tx('רִבִּית')}</div>` : ''}
      ${h.length > 1 ? `<div class="mn-chart bank">${h.map(x => `<span><i class="up" style="height:${Math.round(x[1] / mx * 100)}%"></i><b>${x[1]}</b></span>`).join('')}</div>` : ''}
      <div class="small">${tx('הַבַּנְק כְּבָר שִׁלֵּם לְךָ:')} ${B.earned} ${tx('מַטְבְּעוֹת רִבִּית')} · ${tx('בָּאַרְנָק:')} ${S.coins}</div>
      <div class="mn-acts"><div><b>⬇️ ${tx('לְהַפְקִיד')}</b>${amts.map(n => `<button class="btn" data-in="${n}" ${S.coins >= n ? '' : 'disabled'}>${n}</button>`).join('')}<button class="btn" data-in="all" ${S.coins > 0 ? '' : 'disabled'}>${tx('הַכֹּל')}</button></div>
        <div><b>⬆️ ${tx('לִמְשֹׁךְ')}</b>${[10, 20].map(n => `<button class="btn" data-out="${n}" ${bal >= n ? '' : 'disabled'}>${n}</button>`).join('')}<button class="btn" data-out="all" ${bal > 0 ? '' : 'disabled'}>${tx('הַכֹּל')}</button></div></div>
      <div class="small">${tx('מִי שֶׁמּוֹשֵׁךְ – לוֹקֵחַ קֹדֶם אֶת הַכֶּסֶף הֶחָדָשׁ. הַכֶּסֶף הַוָּתִיק מַמְשִׁיךְ לִגְדֹּל.')}</div></div>`;
    app.querySelectorAll('[data-in]').forEach(b => b.onclick = () => { const n = b.dataset.in === 'all' ? S.coins : +b.dataset.in; if (n <= 0 || n > S.coins) return; S.coins -= n; bankDeposit(B, n); save(); refreshBar(); sound('coin'); store.log('bank', { act: 'in', n, bal: bankBal(B) }); showBank(); });
    app.querySelectorAll('[data-out]').forEach(b => b.onclick = () => { const n = bankWithdraw(B, b.dataset.out === 'all' ? bankBal(B) : +b.dataset.out); if (!n) return; addCoins(n, b); save(); store.log('bank', { act: 'out', n, bal: bankBal(B) }); showBank(); });
  }

  /* 🐷 חזיר החיסכון (ינאי) */
  function playPiggy() {
    screen = 'practice'; setFocus(showKidsPractice); window.scrollTo(0, 0);
    const P = pigState(S), today = todayStr(), got = pigTick(P, today); if (got) save();
    const coinB = n => Array.from({ length: n }, () => `<button class="kp-coin">${icon('coin')}</button>`).join('');
    const draw = () => {
      const room = P.addD === today ? PIG_MAX - P.add : PIG_MAX, show = Math.min(room, S.coins);
      app.innerHTML = `<div class="panel kd-in kp-pig">
        <div class="kp-pigbox" id="kpPig"><span class="kp-pigE">🐷</span><span class="kp-in">${P.bal + P.add}<small>${icon('coin')}</small></span>${P.add ? `<span class="kp-wait">⏳ ${P.add} → ${P.add * 2}</span>` : ''}</div>
        <div class="kp-purse">${show ? coinB(show) : '<span class="kp-empty">👛 0</span>'}</div>
        <div class="kd-row"><button class="kd-big-btn" id="kpOut" ${P.bal + P.add ? '' : 'disabled'}>🔓🐷</button></div></div>`;
      $('#kpPig').onclick = () => kNarrate(P.add ? ML.pigWait : ML.pigHi);
      app.querySelectorAll('.kp-coin').forEach(c => c.onclick = () => {
        if (S.coins <= 0) return;
        if (P.addD === today && P.add >= PIG_MAX) { kNarrate(ML.pigMax); return; }
        if (P.addD !== today) { P.addD = today; }
        S.coins--; P.add++; save(); refreshBar(); sound('coin'); c.classList.add('gone');
        const pig = $('#kpPig'); pig.classList.remove('bump'); void pig.offsetWidth; pig.classList.add('bump');
        app.querySelector('.kp-in').innerHTML = `${P.bal + P.add}<small>${icon('coin')}</small>`;
        kNarrate(KNUM[P.add] || '');
        clearTimeout(playPiggy.t); playPiggy.t = setTimeout(() => { if (screen === 'practice' && app.querySelector('.kp-pig')) { store.log('piggy', { act: 'in', n: P.add, bal: P.bal }); draw(); kNarrate(P.add >= PIG_MAX ? ML.pigMax : ML.pigIn); } }, 1600);
      });
      $('#kpOut').onclick = () => {
        const take = () => { const n = P.bal + P.add; P.bal = 0; P.add = 0; P.addD = ''; save(); addCoins(n, $('#kpOut')); sound('coin'); store.log('piggy', { act: 'out', n }); kNarrate(ML.pigOut); draw(); };
        if (!P.add) { take(); return; }
        overlay(`<div style="font-size:70px">🐷⏳</div><div class="row" style="justify-content:center;gap:24px"><button class="kd-big-btn" id="kpNo">⏳👍</button><button class="kd-big-btn" id="kpYes">🔓</button></div>`);
        kNarrate(ML.pigWarn);
        $('#kpNo').onclick = () => { closeOverlay(); sound('tap'); kNarrate(ML.pigWait); };
        $('#kpYes').onclick = () => { closeOverlay(); take(); };
      };
    };
    draw();
    if (got) { sound('win'); confetti(40); kNarrate(ML.pigDouble); store.log('piggy', { act: 'double', n: got }); }
    else kNarrate(!S.coins && !P.bal && !P.add ? ML.pigEmpty : P.add ? ML.pigWait : ML.pigHi);
  }
  /* 🛒 המכולת (ינאי): 3 קניות במטבעות של משחק + שאלה אחת "צריך או רוצה" */
  function playGrocery() {
    screen = 'practice'; setFocus(showKidsPractice); window.scrollTo(0, 0);
    const tok = kgTok, alive = () => !destroyed && tok === kgTok && screen === 'practice';
    const mx = ((S.kd || {}).mlv || 3) >= 4 ? 8 : 5;
    const items = [...SHOP_ITEMS].sort(() => Math.random() - .5).slice(0, 3);
    let qi = 0, miss = 0; const basket = [];
    const buy = () => {
      if (!alive()) return;
      if (qi >= items.length) { needWant(); return; }
      const it = items[qi], price = 1 + Math.floor(Math.random() * mx); let on = 0, tries = 0;
      app.innerHTML = `<div class="panel kd-in kp-shop">
        <div class="kp-top"><span class="kp-basket">🧺 ${basket.join('')}</span></div>
        <button class="kp-item" id="kpItem"><span>${it[1]}</span><b class="kp-tag">${price} ${icon('coin')}</b></button>
        <div class="kp-counter" id="kpCnt"></div>
        <div class="kp-purse">${Array.from({ length: 10 }, (_, i) => `<button class="kp-coin" data-i="${i}">${icon('coin')}</button>`).join('')}</div>
        <div class="kd-row"><button class="kd-big-btn undo" id="kpUndo">↩️</button><button class="btn go big" id="kpPay">✔</button></div></div>`;
      const line = ML.buy(it, price); if (qi === 0) kNarrate(ML.shopHi).then(() => { if (alive() && app.querySelector('#kpItem')) kNarrate(line); }); else kNarrate(line);
      $('#kpItem').onclick = () => kNarrate(line);
      const upd = () => { $('#kpCnt').innerHTML = on ? `${Array.from({ length: on }, () => icon('coin')).join('')}<b>${on}</b>` : ''; };
      app.querySelectorAll('.kp-coin').forEach(c => c.onclick = () => { if (c.classList.contains('gone')) return; c.classList.add('gone'); on++; sound('pop', on); kNarrate(KNUM[on] || ''); upd(); });
      $('#kpUndo').onclick = () => { const g = [...app.querySelectorAll('.kp-coin.gone')].pop(); if (!g) return; g.classList.remove('gone'); on--; upd(); };
      $('#kpPay').onclick = () => {
        if (on === price) { sound('ok'); basket.push(it[1]); kNarrate(ML.paid); $('#kpItem').classList.add('sold'); qi++; setTimeout(buy, 1900); return; }
        tries++; miss++; sound('bad'); kNarrate(on < price ? ML.few : ML.many);
        if (tries >= 2) { app.querySelectorAll('.kp-coin').forEach((c, i) => c.classList.toggle('gone', i < price)); on = price; upd(); $('#kpCnt').classList.add('glow'); setTimeout(() => { if (alive()) { basket.push(it[1]); qi++; buy(); } }, 2600); }
      };
    };
    const needWant = () => {
      const [need, want] = NEED_WANT[Math.floor(Math.random() * NEED_WANT.length)], two = Math.random() < .5 ? [need, want] : [want, need]; let tries = 0;
      app.innerHTML = `<div class="panel kd-in kp-need"><div class="kp-q">🤔</div><div class="kp-two">${two.map(x => `<button class="kp-pick" data-n="${x === need ? 1 : 0}"><span>${x[0]}</span></button>`).join('')}</div></div>`;
      kNarrate(ML.needQ);
      app.querySelectorAll('.kp-pick').forEach(b => b.onclick = () => {
        if (b.dataset.n === '1') { sound('ok'); b.classList.add('right'); kNarrate(ML.needOk); setTimeout(done, 3600); return; }
        tries++; miss++; sound('bad'); b.classList.add('kd-no'); kNarrate(ML.needNo);
        if (tries >= 2) { app.querySelector('.kp-pick[data-n="1"]').classList.add('right', 'glow'); setTimeout(done, 2600); }
      });
    };
    const done = () => {
      if (!alive()) return;
      const n = C(10 - Math.min(6, miss * 2)); addCoins(n, $('#coinsPill')); sound('levelup'); S.tasks++; save();
      store.log('grocery', { miss, max: mx });
      showSheet('good', '⭐', gain(n), 1300); setTimeout(() => { if (alive()) showKidsPractice(); }, 1400);
    };
    buy();
  }

  /* --- 🇬🇧 אנגלית באוזן: 8 שאלות שמיעה, הרמה עולה ויורדת לפי ההצלחה --- */
  function playEnglish() {
    const En = enState(S); if ((En.day || {}).d !== todayStr()) En.day = { d: todayStr(), n: 0 };
    const extra = En.day.n >= 3, lv = En.lv;
    screen = 'practice-en'; setFocus(showPractice); const pTok = kgTok;
    const due = revDue(revState(S), dayIdx()).slice(0, 3), dueItems = gurReviewItems(due, null);   // 🔁 מילים מהשיעורים עם דיאנה שהגיע זמנן לחזור
    EN().gurEnglish({
      item: revItem,
      mark: (ok, el) => { if (ok) { addCoins(extra ? 1 : C(4), el); sound('ok'); } },
      miss: () => { loseCoin(); },
      done: async (score, total) => {
        if (destroyed || pTok !== kgTok || screen !== 'practice-en') return;
        keyHandler = null; setTab('practice'); setProg(0);
        En.day.n++; const change = gurLevelAfter(En, score, total); save(); store.log('practice_english', { level: lv, score, total, newLevel: En.lv }); checkBadges();
        if (!extra) addCoins(C(score >= total - 1 ? 15 : 8), $('#coinsPill'));
        if (score >= total - 1) { sound('win'); confetti(score === total ? 45 : 20); }
        app.innerHTML = `<div class="panel pr-result">
          <div style="font-size:64px">🇬🇧</div>
          <h2 class="display">${score === total ? tx('מֻשְׁלָם!') + ` ${score}/${total}` : `${score} ${tx('מִתּוֹךְ')} ${total} ${tx('בְּנִסָּיוֹן רִאשׁוֹן')}`}</h2>
          <div class="pr-dots">${Array.from({ length: total }, (_, k) => icon(k < score ? 'star' : 'starOff')).join('')}</div>
          ${change > 0 ? `<div class="lvup">${icon('crown')} ${tx('עָלִיתָ לְרָמָה')} ${En.lv}!</div>`
            : change < 0 ? `<div class="hint">${icon('bulb')}<span>${tx('נִתְאַמֵּן קְצָת בְּרָמָה')} ${En.lv}, ${tx('וְאָז נַעֲלֶה שׁוּב.')}</span></div>` : ''}
          ${extra ? `<div class="small">${tx('אַחֲרֵי 3 סִבּוּבִים בַּיּוֹם – מַטְבֵּעַ אֶחָד לְכָל תְּשׁוּבָה.')}</div>` : ''}
          <div class="row" style="justify-content:center"><button class="btn gold" id="again">🇬🇧 ${tx('עוֹד סִבּוּב')}</button><button class="btn go" id="back">${tx('לַחֲדַר הָאִימּוּנִים')} ${icon('next')}</button></div></div>`;
        if (change > 0) sound('magic');
        $('#again').onclick = playEnglish; $('#back').onclick = showPractice;
      },
    }, { items: [...dueItems, ...gurRound(S, 8 - dueItems.length)] });
  }

  /* --- 🎙️ שיעור עם המורה: שיחה קולית אמיתית באנגלית (סוכנת ElevenLabs). אפשר לענות גם בעברית --- */
  let tutorConv = null;
  function stopTutor() { const c = tutorConv; tutorConv = null; if (c) { try { c.endSession(); } catch (e) {} } }
  /** 🎙️ דיאנה: חוזרים למקום שממנו נכנסו (מהבית הכללי – לבית, מחדר האימונים – לחדר האימונים) */
  let tutorFrom = '';
  const tuBack = () => { const f = tutorFrom; tutorFrom = ''; if (f === 'hub') showHub(); else if (KIDS()) showKidsPractice(); else showPractice(); };
  const tuBackLbl = () => (tutorFrom === 'hub' ? `🏠 ${tx('הַבַּיִת')}` : tx('לַחֲדַר הָאִימּוּנִים'));
  const tuFace = (cls, id = '') => `<div class="tu-face ${cls}"${id ? ` id="${id}"` : ''}><i></i><i></i><img src="/tutor/diana.webp" alt="" draggable="false"></div>`;
  /* 🔄 מי מדבר עכשיו? דיאנה מול הילד – פנים מול פנים. מי שתורו גדול ומואר, והשני קטן ושקט. */
  const tuTurnHTML = K => `<div class="tu-turn" id="tuTurn" data-t="connecting">
      <div class="tt-who tt-diana">${tuFace('connecting', 'tuFace')}<span class="tt-tag">${K ? '🔊' : '🔊 Diana'}</span></div>
      <div class="tt-arrow" aria-hidden="true"><i></i></div>
      <div class="tt-who tt-me"><span class="tt-av" id="tuMe">${keeperSVG(S.equipped, { head: true, look: S.look })}<em id="tuRing"></em></span><span class="tt-tag">${K ? '🎤' : '🎤 ' + esc(S.name || tx('אֲנִי'))}</span></div>
    </div>
    <div class="tu-state" id="tuState">${K ? '⏳' : tx('מִתְחַבְּרִים לְדִיאָנָה…')}</div>`;
  function playTutor() {
    const K = KIDS(), Tu = tutorState(S);
    const { lesson: [, topicHe, topicE], i, total, round } = nextLesson(Tu, K);
    screen = 'practice-tutor'; setFocus(() => { stopTutor(); tuBack(); }); audio.duck(true); window.scrollTo(0, 0);
    const myTok = kgTok;
    const L = lessonsFor(K), path = Array.from({ length: Math.min(4, total) }, (_, k) => L[(i + k) % total]);
    if (K) {
      app.innerHTML = `<div class="panel tu-intro tu-kid-intro">${tuFace('idle')}
        <div class="tu-kid-topic">${topicE}</div>
        <button class="tu-kgo" id="tuGo" aria-label="start">▶</button>
        <div class="tu-path">${path.map((l, k) => `<span class="${k ? '' : 'now'}">${l[2]}</span>`).join('')}</div></div>`;
      $('#tuGo').onclick = () => { stopSpeak(); startTutor(myTok); };
      kNarrate('רוֹצֶה לְדַבֵּר עִם דִּיאָנָה בְּאַנְגְּלִית? לְחַץ עַל הַכַּפְתּוֹר הַיָּרֹק!');
      return;
    }
    app.innerHTML = `<div class="panel tu-intro">
      ${tuFace('idle')}
      <h2 class="display">${tx('שִׁעוּר')} ${Tu.n + 1}: ${topicE} ${tx(topicHe)}</h2>
      <p class="story">${tx('דִּיאָנָה, הַמּוֹרָה שֶׁלְּךָ – בְּגִרְסַת בִּינָה מְלָאכוּתִית! מְדַבְּרִים בְּאַנְגְּלִית, בְּמִשְׁפָּטִים שְׁלֵמִים – וְאִם נִתְקָעִים, אֶפְשָׁר בְּעִבְרִית.')}</p>
      <div class="tu-path big">${path.map((l, k) => `<span class="${k ? '' : 'now'}"><i>${l[2]}</i>${tx(l[1])}</span>`).join('<b>‹</b>')}</div>
      <div class="tu-prog"><b style="width:${Math.round(i / total * 100)}%"></b></div>
      <div class="small">${tx('מַסְלוּל')} ${round > 1 ? `${tx('מִתְקַדֵּם')} (${tx('סִבּוּב')} ${round}) ` : ''}· ${i + 1}/${total} · ${tx('עַל כָּל כּוֹכָב')} ${plus(C(TUTOR_STAR_COINS))} ${icon('coin')}</div>
      <div class="row" style="justify-content:center"><button class="btn gold big" id="tuGo">🎙️ ${tx('לְהַתְחִיל אֶת הַשִּׁעוּר')}</button></div>
      <div class="small">🎤 ${tx('צָרִיךְ מִיקְרוֹפוֹן')}</div>
    </div>`;
    $('#tuGo').onclick = () => startTutor(myTok);
  }
  async function startTutor(myTok) {
    const alive = () => !destroyed && myTok === kgTok && screen === 'practice-tutor';
    const K = KIDS(), Tu = tutorState(S), [topicEn, topicHe, topicE] = nextTopic(Tu, K);
    const L = { stars: 0, words: [], finished: null, start: Date.now(), lines: 0, said: 0 }; window.scrollTo(0, 0);
    app.innerHTML = K ? `<div class="tutor kid">
      <div class="tu-main panel">
        <div class="tu-top"><span class="tu-topic">${topicE}</span><span class="tu-stars" id="tuStars">⭐ 0</span><button class="btn red" id="tuEnd" aria-label="stop">⏹</button></div>
        ${tuTurnHTML(K)}
        <div class="tu-card" id="tuCard" hidden></div>
        <div class="tu-words" id="tuWords"></div>
        <span id="tuMeter" hidden></span><span id="tuTime" hidden></span>
      </div></div>` : `<div class="tutor">
      <div class="tu-main panel">
        <div class="tu-top"><span class="tu-topic">${topicE} ${tx(topicHe)}</span><span class="tu-time" id="tuTime">0:00</span><span class="tu-stars" id="tuStars">⭐ 0</span></div>
        ${tuTurnHTML(K)}
        <div class="tu-card" id="tuCard" hidden></div>
        <div class="tu-mic"><span class="tu-meter"><b id="tuMeter"></b></span><span>${tx('אֶפְשָׁר לַעֲנוֹת בְּאַנְגְּלִית אוֹ בְּעִבְרִית')}</span></div>
        <button class="btn red" id="tuEnd">⏹ ${tx('לְסַיֵּם אֶת הַשִּׁעוּר')}</button>
      </div>
      <div class="tu-side panel"><h3>${tx('מָה אָמַרְנוּ')}</h3><div class="tu-log" id="tuLog"></div>
        <h3>${tx('מִלִּים חֲדָשׁוֹת')}</h3><div class="tu-words" id="tuWords"><span class="small">${tx('יוֹפִיעוּ כָּאן')}</span></div></div>
    </div>`;
    const face = $('#tuFace'), state = $('#tuState');
    /* 🔄 התור: speaking = דיאנה מדברת · listening = תורך · thinking = היא שמעה וחושבת. כשמגיע תורך – צליל קטן. */
    const turn = $('#tuTurn'), ring = $('#tuRing');
    const TXT = K ? { speaking: '🔊 👂', listening: '🎤', thinking: '💭', idle: '👋', wait: '✋ 🤫', nudge: '🎤 🙂 ❗' }
      : { speaking: 'דִּיאָנָה מְדַבֶּרֶת – מַקְשִׁיבִים 👂', listening: '🎤 תּוֹרְךָ! דַּבֵּר עַכְשָׁיו', thinking: '💭 דִּיאָנָה חוֹשֶׁבֶת…', idle: 'מְסַיְּמִים…', wait: '✋ רֶגַע… תֵּן לְדִיאָנָה לְסַיֵּם', nudge: '🎤 עֲדַיִן תּוֹרְךָ! אֶפְשָׁר לַעֲנוֹת גַּם בְּעִבְרִית' };
    const T2 = { cur: 'connecting', since: Date.now(), chime: 0, loud: 0, voice: 0, hint: 0, nudged: false };
    const say = (k, extra = '') => { state.textContent = K ? TXT[k] : tx(TXT[k]); state.className = 'tu-state ' + k + (extra ? ' ' + extra : ''); };
    const setState = (cls) => {
      if (!alive()) return;
      const prev = T2.cur, now = Date.now(); T2.cur = cls; T2.since = now; T2.hint = 0; T2.loud = 0; T2.nudged = false;
      face.className = 'tu-face ' + cls; if (turn) turn.dataset.t = cls; say(cls);
      if (cls === 'listening' && prev === 'speaking' && now - T2.chime > 2500) { T2.chime = now; sound('myturn'); }
    };
    const addLine = (who, text) => {
      const log = $('#tuLog'); if (!log || !text) return;
      const d = document.createElement('div'); d.className = 'tu-line ' + who;
      d.dir = /[א-ת]/.test(text) && !/[a-z]{3}/i.test(text) ? 'rtl' : 'ltr';
      d.innerHTML = `${who === 'agent' ? '<img src="/tutor/diana.webp" alt="">' : '<b>🙂</b>'}<span>${esc(text)}</span>`;
      log.appendChild(d); while (log.children.length > 40) log.firstChild.remove(); log.scrollTop = log.scrollHeight;
    };
    const showWord = (w) => {
      const card = $('#tuCard'); if (!card) return;
      card.hidden = false; card.innerHTML = `<span class="tu-emo">${esc(w.e || '✨')}</span><b dir="ltr">${esc(w.en)}</b><span>${esc(w.he)}</span>`;
      card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
      if (!L.words.some(x => x.en.toLowerCase() === w.en.toLowerCase())) L.words.push(w);
      const ws = $('#tuWords'); if (ws) ws.innerHTML = L.words.map(x => K ? `<span class="tu-chip"><i>${esc(x.e || '✨')}</i></span>` : `<span class="tu-chip"><i>${esc(x.e || '✨')}</i><b dir="ltr">${esc(x.en)}</b>${esc(x.he)}</span>`).join('');
      sound('pop');
    };
    const tick = setInterval(() => {
      if (!alive()) { clearInterval(tick); return; }
      const s = Math.floor((Date.now() - L.start) / 1000), t = $('#tuTime'); if (t) t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (tutorConv) { try { const o = Math.min(1, tutorConv.getOutputVolume() * 2.5); face.style.setProperty('--v', o.toFixed(2)); } catch (e) {} }
      if (tutorConv) {
        let v = 0; try { v = Math.min(1, tutorConv.getInputVolume() * 3); } catch (e) {}
        const m = $('#tuMeter'), now = Date.now(); if (m) m.style.width = Math.round(v * 100) + '%';
        if (ring) ring.style.setProperty('--v', (T2.cur === 'listening' ? v : 0).toFixed(2));
        if (v > .12) T2.voice = now;
        // מדבר בזמן שדיאנה מדברת → תזכורת עדינה לחכות
        if (T2.cur === 'speaking') {
          T2.loud = v > .5 ? T2.loud + 1 : 0;
          if (T2.loud >= 5 && !T2.hint) { T2.hint = now; say('wait', 'flash'); }
          else if (T2.hint && now - T2.hint > 2500) { T2.hint = 0; say('speaking'); }
        }
        // תורו, אבל שקט כבר כמה שניות → "עדיין תורך"
        if (T2.cur === 'listening' && !T2.nudged && now - T2.since > 8000 && now - T2.voice > 6000) { T2.nudged = true; say('nudge', 'flash'); }
        // היא "חושבת" יותר מדי זמן (למשל רק רעש) → חוזרים לתור שלו
        if (T2.cur === 'thinking' && now - T2.since > 7000) { T2.cur = 'speaking'; setState('listening'); }
      }
    }, 120);
    timers.push(tick);
    let ended = false;
    const finish = (why) => {
      if (ended) return; ended = true; clearInterval(tick); tutorConv = null;
      if (!alive()) return;
      tutorDone(L, why);
    };
    $('#tuEnd').onclick = () => { $('#tuEnd').disabled = true; setState('idle'); stopTutor(); setTimeout(() => finish('user'), 600); };

    if (EN_HOST) {   // 🎙️ שיעור עם דיאנה – בתשלום נפרד (יתרת דיאנה) + תקרה יומית – בודקים לפני שמתחילים
      const g = await EN_HOST.checkAI().catch(() => ({ ok: true }));
      if (!alive()) return;
      if (!g.ok) { tutorError(g.reason === 'cap' ? 'limit' : 'energy'); return; }
    }
    let signedUrl;
    try {
      const q = [K ? 'k=gan' : '', EN_HOST && EN_HOST.childId ? 'c=' + encodeURIComponent(EN_HOST.childId) : ''].filter(Boolean).join('&');
      const r = await fetch('/api/tutor' + (q ? '?' + q : ''), { cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.error || 'http ' + r.status), { code: r.status });
      signedUrl = j.signedUrl;
    } catch (e) { if (alive()) tutorError(e.code === 429 ? 'limit' : e.code === 402 ? 'energy' : e.code === 503 ? 'off' : 'net'); return; }
    if (!alive()) return;
    try {
      const { Conversation } = await import('@elevenlabs/client');
      if (!alive()) return;
      const conv = await Conversation.startSession({
        signedUrl, connectionType: 'websocket',
        dynamicVariables: tutorVars(S, S.name || (child && child.name) || '', K),
        clientTools: {
          show_picture: (p) => { showWord({ e: String(p.emoji || '✨').slice(0, 8), en: String(p.english || '').slice(0, 30), he: String(p.hebrew || '').slice(0, 30) }); return 'shown'; },
          give_star: (p) => {
            if (L.stars >= 12) return 'ok';
            L.stars++; const st = $('#tuStars'); if (st) { st.textContent = '⭐ ' + L.stars; bump(st); }
            addCoins(C(TUTOR_STAR_COINS), st || face); sound('star', 1); confetti(14); return 'star given';
          },
          finish_lesson: (p) => { L.finished = { new_words: String(p.new_words || '').slice(0, 300), went_well: String(p.went_well || '').slice(0, 300), practice_next: String(p.practice_next || '').slice(0, 300) }; return 'saved'; },
        },
        onConnect: () => { setState('thinking'); },
        onModeChange: ({ mode }) => { if (mode === 'speaking') setState('speaking'); else if (T2.cur !== 'thinking' || Date.now() - T2.since > 400) setState('listening'); },
        onMessage: ({ message, role, source }) => { const who = (role || (source === 'ai' ? 'agent' : 'user')) === 'agent' ? 'agent' : 'user'; if (!/[\p{L}\p{N}]/u.test(message || '')) return; if (who === 'user') { L.said++; if (T2.cur === 'listening') setState('thinking'); } L.lines++; addLine(who, message); },
        onError: (m) => { console.warn('tutor', m); },
        onDisconnect: () => finish('end'),
      });
      if (!alive()) { try { conv.endSession(); } catch (e) {} return; }
      tutorConv = conv;
    } catch (e) {
      console.warn('tutor start', e);
      const msg = String(e && (e.name + ' ' + e.message) || e);
      if (alive()) tutorError(/NotAllowed|Permission|denied|NotFound|getUserMedia/i.test(msg) ? 'mic' : 'net');
    }
  }
  function tutorError(kind) {
    const T = {
      mic: ['🎤', 'צָרִיךְ לְאַשֵּׁר אֶת הַמִּיקְרוֹפוֹן', 'לְמַעְלָה בַּדַּפְדְּפָן יֵשׁ סֵמֶל שֶׁל מַנְעוּל אוֹ מִיקְרוֹפוֹן – לוֹחֲצִים עָלָיו וּמְאַשְּׁרִים. אִם אֵין מִיקְרוֹפוֹן – בַּקֵּשׁ עֶזְרָה מִמְּבֻגָּר.'],
      limit: ['🌙', 'לְהַיּוֹם סִיַּמְנוּ אֶת הַשִּׁעוּרִים', 'דִּיאָנָה מְחַכָּה לְךָ מָחָר!'],
      off: ['🛠️', 'הַמּוֹרָה עוֹד לֹא מְחֻבֶּרֶת', 'הַהוֹרִים צְרִיכִים לְחַבֵּר אוֹתָהּ בַּהַגְדָּרוֹת.'],
      net: ['📡', 'לֹא הִצְלַחְנוּ לְהִתְחַבֵּר לְדִיאָנָה', 'אוּלַי אֵין אִינְטֶרְנֶט. נְנַסֶּה שׁוּב עוֹד רֶגַע?'],
      energy: ['🎙️', 'נִגְמְרוּ הַשִּׁעוּרִים עִם דִּיאָנָה', 'אֶפְשָׁר לְבַקֵּשׁ מֵהַהוֹרִים עוֹד שִׁעוּרִים. בֵּינְתַיִם – אֶפְשָׁר לְהַמְשִׁיךְ בְּכָל שְׁאָר הַמִּשְׂחָק!'],
    }[kind];
    app.innerHTML = `<div class="panel tu-intro"><div style="font-size:64px">${T[0]}</div><h2 class="display">${tx(T[1])}</h2><p class="story">${tx(T[2])}</p>
      <div class="row" style="justify-content:center">${kind === 'net' || kind === 'mic' ? `<button class="btn gold" id="tuRetry">${tx('לְנַסּוֹת שׁוּב')}</button>` : ''}${kind === 'energy' && EN_HOST ? `<button class="btn gold" id="tuAsk">🎙️ ${tx('לְבַקֵּשׁ מֵהַהוֹרִים')}</button>` : ''}<button class="btn go" id="tuBack">${KIDS() ? '🏠' : tuBackLbl()} ${icon('next')}</button></div></div>`;
    $('#tuBack').onclick = tuBack; const rt = $('#tuRetry'); if (rt) rt.onclick = playTutor;
    const ask = $('#tuAsk'); if (ask) ask.onclick = () => { sound('tap'); ask.disabled = true; EN_HOST.ask('ai').catch(() => {}); ask.textContent = '✅ ' + tx('שָׁלַחְנוּ לַהוֹרִים'); };
    kNarrate(T[1] + '. ' + T[2]);
  }
  function tutorDone(L, why) {
    const K = KIDS(), Tu = tutorState(S), today = todayStr(), [topicEn, topicHe, topicE] = nextTopic(Tu, K);
    const secs = Math.round((Date.now() - L.start) / 1000), real = L.said >= 2 && secs >= 45;
    const allW = [...L.words]; parseWords(L.finished && L.finished.new_words).forEach(w => { if (!allW.some(x => x.en.toLowerCase() === w.en.toLowerCase())) allW.push(w); });
    audio.duck(false);
    if (real) {
      if ((Tu.day || {}).d !== today) Tu.day = { d: today, n: 0 };
      Tu.day.n++; Tu.n++; Tu.stars += L.stars;
      const words = allW;
      words.forEach(w => { if (!Tu.words.some(x => x.en.toLowerCase() === w.en.toLowerCase())) Tu.words.push({ en: w.en, he: w.he, e: w.e || '' }); });
      Tu.words = Tu.words.slice(-80);
      L.rev = lessonWords(topicEn, allW, K ? 4 : 6); revAdd(revState(S), L.rev, dayIdx());   // 🔁 המילים של השיעור נכנסות לחזרה
      L.cert = certEarned(Tu, K); if (L.cert) { store.log('en_cert', { level: L.cert.tag, name: L.cert.en, round: L.cert.round, lessons: Tu.n }); store.notify('english', { cert: L.cert.tag }); }
      Tu.last = { d: today, topic: topicEn, new_words: words.map(w => `${w.en}=${w.he}`).join(', '), went_well: L.finished ? L.finished.went_well : '', practice_next: L.finished ? L.finished.practice_next : '' };
      if (L.finished || secs >= 150) addCoins(C(TUTOR_DONE_COINS), $('#coinsPill'));
      save(); checkBadges();
      store.log('english_lesson', { topic: topicEn, secs, stars: L.stars, words: Tu.last.new_words, good: Tu.last.went_well, next: Tu.last.practice_next, finished: !!L.finished });
      store.notify('english', { words: Tu.last.new_words, good: Tu.last.went_well });
      sound('win'); confetti(L.stars >= 3 ? 45 : 22);
    }
    const words = allW; window.scrollTo(0, 0);
    app.innerHTML = `<div class="panel pr-result tu-result">
      <div style="font-size:64px">${real ? '🎉' : '👋'}</div>
      <h2 class="display">${real ? tx('כׇּל הַכָּבוֹד! דִּבַּרְתָּ אַנְגְּלִית!') : tx('הַשִּׁעוּר הִסְתַּיֵּם')}</h2>
      ${real ? `<div class="pr-dots">${'⭐'.repeat(Math.min(L.stars, 10)) || '🙂'}</div>
        <p class="story">${secs < 90 ? tx('דַּקָּה') : Math.round(secs / 60) + ' ' + tx('דַּקּוֹת')} ${tx('שֶׁל שִׂיחָה בְּאַנְגְּלִית')} · ${L.stars} ${tx('כּוֹכָבִים')}</p>` : `<p class="story">${tx('הַשִּׁעוּר הָיָה קָצָר מִדַּי – אֶפְשָׁר לְנַסּוֹת שׁוּב.')}</p>`}
      ${words.length ? `<h3>${tx('הַמִּלִּים שֶׁלָּמַדְתָּ:')}</h3><div class="tu-words big">${words.map(x => `<span class="tu-chip"><i>${esc(x.e || '✨')}</i><b dir="ltr">${esc(x.en)}</b>${esc(x.he)}</span>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center">${real && (L.rev || []).length ? `<button class="btn gold big pulse" id="tuRev">🔁 ${K ? '' : tx('מִשְׂחַק חֲזָרָה עַל הַמִּלִּים')}</button>` : ''}
        <button class="btn ${real && (L.rev || []).length ? 'ghost' : 'go'}" id="tuBack">${K ? '🏠' : real ? tx('אַחַר כָּךְ') : tuBackLbl()} ${icon('next')}</button></div></div>`;
    $('#tuBack').onclick = tuBack;
    if ($('#tuRev')) $('#tuRev').onclick = () => { sound('tap'); playReview(L.rev, topicEn, true); };
    kNarrate(real ? 'כׇּל הַכָּבוֹד! דִּבַּרְתָּ אַנְגְּלִית עִם דִּיאָנָה!' : 'נְנַסֶּה שׁוּב עוֹד מְעַט!');
    if (L.cert) setTimeout(() => { if (!destroyed) showCert(L.cert); }, 1600);
  }

  /* --- 🔁 חזרה על המילים של דיאנה (חזרה מרווחת) · 🗺️ מסלול השיעורים · 🎓 תעודות --- */
  const revItem = (it, ok) => { if (it && it.rev) revMark(revState(S), it.rev, ok, dayIdx()); };
  function playReview(ens, topic, fresh) {
    const K = KIDS(), back = K ? tuBack : showCourse, pTok = kgTok;
    screen = 'practice-rev'; setFocus(back);
    let got = 0;
    const ctx = {
      item: revItem,
      mark: (ok, el) => { if (ok) { got++; addCoins(C(REV_COINS), el); if (!K) sound('ok'); } },
      miss: () => { loseCoin(); },
      done: (score, total) => {
        if (destroyed || pTok !== kgTok || screen !== 'practice-rev') return;
        keyHandler = null; setProg(0); save();
        store.log('en_review', { n: total, score, words: ens.join(', '), fresh: !!fresh });
        if (score >= total - 1) { sound('win'); confetti(score === total ? 45 : 22); }
        const R = revState(S), nx = Math.min(...ens.map(e => (R.w[e.toLowerCase()] || {}).due || 0)) - dayIdx();
        app.innerHTML = `<div class="panel pr-result rv-result">
          <div style="font-size:64px">🔁</div>
          <h2 class="display">${score === total ? tx('זָכַרְתָּ הַכֹּל!') : `${score} ${tx('מִתּוֹךְ')} ${total}`}</h2>
          <div class="pr-dots">${Array.from({ length: total }, (_, k) => icon(k < score ? 'star' : 'starOff')).join('')}</div>
          ${K ? '' : `<p class="story">${tx('הַמִּלִּים הָאֵלֶּה יַחְזְרוּ אֵלֶיךָ')} ${nx <= 1 ? tx('מָחָר') : `${tx('בְּעוֹד')} ${nx} ${tx('יָמִים')}`} ${tx('– כָּכָה הֵן נִשְׁאָרוֹת בַּזִּכָּרוֹן לְתָמִיד.')}</p>`}
          <div class="row" style="justify-content:center"><button class="btn go" id="rvBack">${K ? '🏠' : tx('לַמַּסְלוּל שֶׁלִּי')} ${icon('next')}</button></div></div>`;
        $('#rvBack').onclick = back;
        if (K) kNarrate(REV_KID.done);
      },
    };
    if (K) { app.innerHTML = `<div class="panel kd-in"><div style="font-size:90px;text-align:center">🔁 🇬🇧</div></div>`; Promise.race([kNarrate(REV_KID.start), new Promise(r => setTimeout(r, 4500))]).then(() => { if (pTok === kgTok && !destroyed) EN().kidsEnglish(ctx, { items: kidReviewItems(ens) }); }); }
    else EN().gurEnglish(ctx, { items: gurReviewItems(ens, topic), tag: tx('חֲזָרָה עִם דִּיאָנָה') });
  }
  /** 🗺️ המסלול של דיאנה: שלבים (עם תעודה), יחידות, שיעורים – ומשם מתחילים שיעור או חזרה */
  function showCourse() {
    if (KIDS()) { playTutor(); return; }
    closeOverlay(); screen = 'course'; setFocus(showPractice); window.scrollTo(0, 0);
    const Tu = tutorState(S), Co = course(Tu, false), R = revState(S), today = dayIdx(), due = revDue(R, today), n = todayLessons(Tu, todayStr());
    const lvNow = Co.levels[Co.lv], certs = Tu.certs || [];
    let li = 0;
    const lessonHTML = l => `<div class="co-l ${l.done ? 'done' : l.next ? 'next' : 'lock'} ${l.review ? 'rev' : ''}" title="${esc(l.topic)}">
        <span class="co-e">${l.done ? '✅' : l.e}</span><b>${tx(l.he)}</b>${l.next ? `<em>${tx('הַבָּא')}</em>` : ''}</div>`;
    const levelsHTML = Co.levels.map((lv, k) => {
      const from = k ? Co.levels[k - 1].upto : 0, units = Co.units.filter(u => u[0].i >= from && u[0].i < lv.upto);
      const got = certs.some(c => c.endsWith('L' + k));
      return `<section class="co-level ${k === Co.lv ? 'cur' : k < Co.lv ? 'past' : ''}">
        <div class="co-lh"><span class="co-badge ${got ? 'got' : ''}">${lv.e}</span><div><b>${tx('שָׁלָב')} ${lv.tag} · ${tx(lv.name)}</b>
          <small>${got ? tx('🎓 יֵשׁ לְךָ תְּעוּדָה!') : `🎓 ${tx('בְּסוֹף הַשָּׁלָב – תְּעוּדָה')}`}</small></div></div>
        ${units.map(u => `<div class="co-unit"><span class="co-un">${tx('יְחִידָה')} ${++li}</span><div class="co-ls">${u.map(lessonHTML).join('<i class="co-dot"></i>')}</div></div>`).join('')}
      </section>`;
    }).join('');
    app.innerHTML = `<div class="course">
      <div class="co-head"><img class="st-face" src="/tutor/diana.webp" alt=""><div>
        <h1 class="big-title">${tx('הַמַּסְלוּל שֶׁלִּי עִם דִּיאָנָה')}</h1>
        <p class="story">${tx('שִׁעוּר')} ${Co.at + 1} ${tx('מִתּוֹךְ')} ${Co.total}${Co.round > 1 ? ` · ${tx('סִבּוּב')} ${Co.round} ⭐` : ''}${revKnown(R) ? ` · ${revKnown(R)} ${tx('מִלִּים שֶׁאַתָּה כְּבָר יוֹדֵעַ')}` : ''}</p>
        <div class="co-bar"><i style="width:${Math.round(Co.inLevel / Co.levelLen * 100)}%"></i><span>${lvNow.e} ${Co.levelLen - Co.inLevel === 1 ? tx('עוֹד שִׁעוּר אֶחָד לַתְּעוּדָה') : `${tx('עוֹד')} ${Co.levelLen - Co.inLevel} ${tx('שִׁעוּרִים לַתְּעוּדָה')}`} ${lvNow.tag}</span></div></div></div>
      <div class="co-actions"><button class="btn go big" id="coGo">🎙️ ${tx(n ? 'עוֹד שִׁעוּר' : 'לְהַתְחִיל אֶת הַשִּׁעוּר')}: ${tx(Co.units.flat().find(l => l.next).he)}</button>
        ${due.length ? `<button class="btn gold big" id="coRev">🔁 ${tx('חֲזָרָה עַל מִלִּים')} (${Math.min(due.length, 8)})</button>` : `<span class="co-ok">✅ ${tx('אֵין מִלִּים לַחֲזָרָה הַיּוֹם')}</span>`}</div>
      <div class="co-levels">${levelsHTML}</div></div>`;
    $('#coGo').onclick = () => { sound('tap'); playTutor(); };
    if ($('#coRev')) $('#coRev').onclick = () => { sound('tap'); playReview(due.slice(0, 8), null, false); };
    const cur = app.querySelector('.co-l.next'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
    store.log('course_view', {});
  }
  /** 🎓 תעודה – בסוף כל שלב במסלול */
  function showCert(ct) {
    const K = KIDS(), n = C(CERT_COINS), sp = grantSpin('cert');
    sound('levelup'); confetti(110);
    const nm = esc(S.name || (child && child.name) || ''), d = new Date().toLocaleDateString('he-IL');
    popup(`<div class="cert"><div class="cert-in">
        <div class="cert-top">🎓 ${tx('תְּעוּדָה')}</div>
        <div class="cert-badge">${ct.e}</div>
        <div class="cert-name">${nm}</div>
        <p>${tx('סִיֵּם אֶת שָׁלָב')} <b dir="ltr">${ct.tag}</b> ${tx('בְּאַנְגְּלִית –')} «${tx(ct.name)}»${ct.round > 1 ? ' ⭐' : ''}</p>
        <p class="cert-en" dir="ltr" lang="en">English Level ${ct.tag} · ${ct.en}</p>
        <div class="cert-sign"><img src="/tutor/diana.webp" alt=""><span>Diana<small>${d}</small></span></div></div>
      <div class="ng-loot"><span>${plus(n)} ${icon('coin')}</span>${sp ? `<span>🎡 ${plus(1)}</span>` : ''}</div></div>`, tx('יֵשׁ!'), () => setTimeout(() => addCoins(n, $('.ng-loot') || $('#coinsPill')), 600));
    if (K) kNarrate(REV_KID.cert);
  }

  /* --- זירת החשבון: 5 תרגילים, הרמה מתאימה את עצמה --- */
  let curQ = null;
  function playMath() {
    const P = pr(), lv = P.level, extra = P.day.math >= 3, CU = currState(S), g = mathGrade();
    const seenP = new Set(), qs = roundTopics(CU, g, 5, SET.mathNow).map(id => { let q; for (let k = 0; k < 10; k++) { q = topicProblem(CU, id); if (!seenP.has(q.text || q.eq)) break; } seenP.add(q.text || q.eq); return q; });   // בלי אותו תרגיל פעמיים בסבב
    let i = 0, score = 0, combo = 0; const mastered = [];
    screen = 'practice-math'; setFocus(showPractice); const pTok = kgTok;
    const draw = () => {
      const q = qs[i]; curQ = q; let tries = 0, val = '', busy = false;
      const T = MT[q.topic], lab = T ? `<div class="qlabel">📚 ${tx(T.name)}</div>` : '';
      const box = `<span class="box" id="tgt"></span>`;
      const eqH = q.eq ? `<div class="eq${q.opts && !q.sym ? ' eq-sm' : ''}" dir="ltr">${q.missing ? fracHTML(q.eq).replace('□', box) : `${fracHTML(q.eq)} = ${box}`}</div>` : '';
      const shown = lab + (q.text ? `<div class="question">${fracHTML(tx(q.text))}</div>${q.opts ? '' : '<div class="numdisplay" id="tgt"></div>'}` : '') + (q.q && q.eq ? `<div class="question small">${tx(q.q)}</div>` : '') + eqH
        + (q.opts && !q.eq ? '<span id="tgt" hidden></span>' : '');
      setProg(i / qs.length * 100); hideSheet();
      const pad = q.opts ? `<div class="mopts ${q.sym ? 'sym' : ''}" dir="ltr">${q.opts.map((o, k) => `<button class="mopt" data-k="${k}">${fracHTML(tx(o))}</button>`).join('')}</div>`
        : `<div class="numwrap"><div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="del" id="del">${icon('backspace')}</button>${q.dec ? '<button data-n="." class="dot">.</button>' : ''}</div></div>`;
      app.innerHTML = `<div class="panel math-panel">
          <div class="math-top"><span class="tagp">${icon('math')} ${tx('כִּתָּה')} ${GRADE_HE[g]}</span><span class="combo ${combo >= 2 ? 'hot' : ''}">${combo >= 2 ? icon('flame') + ' ' + tx('רֶצֶף') + ' ' + combo : ''}</span><span class="tagp">${i + 1}/5</span></div>
          ${i === 0 ? tipHTML('pmath') : ''}${shown}
          ${pad}
          <div class="feedback" id="fb"></div></div>`;
      setActions(q.opts ? '<div class="grow"></div>' : `<div class="grow"></div><button class="btn go" id="ok">${tx('בְּדִיקָה')}</button>`);
      const tgt = $('#tgt'), upd = () => { if (tgt) tgt.textContent = val || (q.text ? '' : '?'); };
      upd();
      const press = n => { if (busy) return; if (n === '.' && (!q.dec || val.includes('.'))) return; if (val.length < 8) { val += n; upd(); } };
      app.querySelectorAll('.numpad button[data-n]').forEach(b => b.onclick = () => press(b.dataset.n));
      const del = $('#del'); if (del) del.onclick = () => { val = val.slice(0, -1); upd(); };
      const go = () => { if (destroyed || pTok !== kgTok || screen !== 'practice-math') return; i++; if (i < qs.length) draw(); else finish(); };
      const showAns = () => (q.opts ? fracHTML(tx(q.answer)) : `<bdi dir="ltr">${q.answer}</bdi>`);
      const check = (v, btn) => {
        if (busy || v === '') return;
        if (answerOk(q, v)) {
          busy = true; const first = tries === 0;
          if (first) { score++; combo++; } else combo = 0;
          if (noteMath(CU, q.topic, first) === 'mastered') mastered.push(q.topic);
          const c = extra ? 1 : first ? C4(combo) : 1;
          sound('ok'); addCoins(c, btn || tgt);
          if (btn) btn.classList.add('good'); if (tgt) { tgt.innerHTML = q.opts ? fracHTML(tx(q.answer)) : val; tgt.classList.add('good'); }
          showSheet('good', tx(pick(PRAISE)), gain(c), 950);
          setTimeout(go, 900);
        } else {
          tries++; combo = 0; sound('bad'); shake(btn || tgt); loseCoin(btn || tgt);
          if (btn) { btn.disabled = true; btn.classList.add('bad'); }
          if (tries >= 2) {
            busy = true; noteMath(CU, q.topic, false);
            showSheet('bad', `${tx('הַתְּשׁוּבָה הַנְּכוֹנָה:')} ${showAns()}`, tx('לֹא נוֹרָא – מַמְשִׁיכִים!'), 2600);
            if (q.opts) app.querySelectorAll('.mopt').forEach(b => { if (q.opts[+b.dataset.k] === q.answer) b.classList.add('reveal'); b.disabled = true; });
            if (tgt) { tgt.innerHTML = showAns(); tgt.classList.add('reveal'); }
            setTimeout(go, 2600);
          } else { showSheet('bad', tx(q.hint || pick(RETRY)), '', q.hint ? 2800 : 1300); val = ''; upd(); }
        }
      };
      app.querySelectorAll('.mopt').forEach(b => b.onclick = () => check(q.opts[+b.dataset.k], b));
      const ok = $('#ok'); if (ok) ok.onclick = () => check(val);
      keyHandler = e => {
        if (screen !== 'practice-math' || overlayOpen()) return;
        if (q.opts) { const k = +e.key - 1; const b = app.querySelectorAll('.mopt')[k]; if (b && !b.disabled) b.click(); return; }
        if (/^[\d.]$/.test(e.key)) press(e.key);
        if (e.key === 'Backspace') { val = val.slice(0, -1); upd(); }
        if (e.key === 'Enter') $('#ok')?.click();
      };
    };
    const C4 = cb => C(4 + Math.min(cb, 4));
    const finish = async () => {
      keyHandler = null; setTab('practice');
      P.rounds++; P.day.math++; P.best = Math.max(P.best || 0, score);
      let change = 0;
      const up = () => { P.up = 0; if (P.level < 5) { P.level++; change = 1; } };
      if (score === 5) up();
      else if (score === 4) { P.up++; if (P.up >= 2) up(); }
      else { P.up = 0; if (score <= 2 && P.level > 1) { P.level--; change = -1; } }
      noteRound(CU, score); save(); store.log('practice_math', { level: lv, score, newLevel: P.level, grade: g, topics: [...new Set(qs.map(q => q.topic))] }); checkBadges();
      if (!extra) addCoins(C(score === 5 ? 20 : 10), $('#coinsPill'));
      if (score >= 4) { sound('win'); confetti(score === 5 ? 45 : 20); }
      const gp = gradeProgress(CU, g), nxt = frontier(CU, g, SET.mathNow)[0];
      app.innerHTML = `<div class="panel pr-result">
        ${icon(score === 5 ? 'trophy' : score >= 3 ? 'star' : 'bulb', 'bigico')}
        <h2 class="display">${score === 5 ? tx('מֻשְׁלָם! 5 מִתּוֹךְ 5') : `${score} ${tx('מִתּוֹךְ')} 5 ${tx('בְּנִסָּיוֹן רִאשׁוֹן')}`}</h2>
        <div class="pr-dots">${Array.from({ length: 5 }, (_, k) => icon(k < score ? 'star' : 'starOff')).join('')}</div>
        <div class="mc-prog"><b>📚 ${tx('כִּתָּה')} ${GRADE_HE[g]}: ${gp.done}/${gp.all} ${tx('נוֹשְׂאִים בִּשְׁלִיטָה')}</b><div class="tch-bar"><i style="width:${Math.round(gp.done / gp.all * 100)}%"></i></div>${nxt ? `<span>${tx('הַנּוֹשֵׂא הַבָּא:')} ${tx(MT[nxt].name)}</span>` : ''}</div>
        ${extra ? `<div class="small">${tx('אַחֲרֵי 3 סִבּוּבִים בַּיּוֹם – מַטְבֵּעַ אֶחָד לְכָל תְּשׁוּבָה.')}</div>` : ''}
        <div class="row" style="justify-content:center"><button class="btn gold" id="again">${icon('math')} ${tx('עוֹד סִבּוּב')}</button><button class="btn go" id="back">${tx('לַחֲדַר הָאִימּוּנִים')} ${icon('next')}</button></div></div>`;
      $('#again').onclick = playMath; $('#back').onclick = showPractice;
      for (const id of mastered) {   // 🏅 נושא חדש בשליטה: חגיגה + מטבעות + סיבוב בגלגל
        store.log('math_topic', { topic: id, grade: g }); sound('magic'); confetti(80); addCoins(C(30), $('#coinsPill')); const sp = grantSpin('topic');
        await popup(`<div style="font-size:64px">🏅</div><h2 class="display" style="font-size:28px">${tx('נוֹשֵׂא חָדָשׁ בִּשְׁלִיטָה!')}</h2>
          <p class="story" style="font-size:24px"><b>${tx(MT[id].name)}</b><br>${tx('הַמּוֹחֵק לֹא יַצְלִיחַ לִמְחֹק אֶת זֶה מִמְּךָ.')} ${plus(C(30))} ${icon('coin')}${sp ? `<br>🎡 ${tx('וְגַם סִבּוּב בְּגַלְגַּל הַמַּזָּל!')}` : ''}</p>`, tx('יֵשׁ!'));
      }
      await checkPracticeBonus();
    };
    draw();
  }

  /* --- ✖️ לוח הכפל: 8 תרגילים, לוח אחרי לוח. טעות → רמז של שורות נקודות; שתי טעויות → מראים את התשובה והתרגיל חוזר בסוף הסבב --- */
  const timesGrid = (TT, hl) => `<div class="tgrid" dir="ltr">${[...Array(10)].map((_, i) => [...Array(10)].map((_, j) => { const a = i + 1, b = j + 1, f = TT.facts[factKey(a, b)];
    return `<i class="${isKnown(f) ? 'k' : f && f.streak === 1 ? 'k1' : f && f.n ? 'p' : ''} ${a === hl || b === hl ? 'hl' : ''}" title="${a}×${b}">${a * b}</i>`; }).join('')).join('')}</div>`;
  /** ✂️ רמז מלבן מחולק (כמו שמשרד החינוך מלמד): 7×8 = 7×5 + 7×3 */
  const areaHint = (a, b) => { const A = areaSplit(a, b);
    return `<div class="t-area" dir="ltr"><div class="ta-grid" style="--r:${A.r};--c:${A.c}">${[...Array(A.r)].map(() => [...Array(A.c)].map((_, j) => `<i class="${j < A.c1 ? 'p1' : 'p2'}"></i>`).join('')).join('')}</div>
      <div class="ta-eq"><span class="p1">${A.r} × ${A.c1} = ${A.p1}</span> + <span class="p2">${A.r} × ${A.c2} = ${A.p2}</span></div></div>
      <div class="small">${tx('חִבַּרְתָּ אֶת שְׁנֵי הַחֲלָקִים? זֹאת הַתְּשׁוּבָה!')}</div>`; };
  const dotsHint = (a, b) => `<div class="tdots" dir="ltr">${[...Array(a)].map(() => `<span>${'●'.repeat(b)}</span>`).join('')}</div>
    <div class="small" dir="rtl">${a} ${tx('שׁוּרוֹת שֶׁל')} ${b} = ${[...Array(a)].map(() => b).join(' + ')}</div>`;
  function playTimes() {
    const TT = timesState(S), P = pr(), t = currentTable(TT), qs = makeRound(TT, 8), total = qs.length, pl = planToday();
    const tag = pl ? `✖️ ${pl.review ? tx(pl.review) : `${tx('כְּפוּלוֹת שֶׁל')} ${tx(planLabel(pl))}`}` : `✖️ ${tx('לוּחַ הַ־')}${t}`;
    let i = 0, score = 0, combo = 0, again = [];
    screen = 'practice-times'; setFocus(showPractice); const pTok = kgTok;
    const draw = () => {
      const q = qs[i]; let tries = 0, val = '', busy = false; const qT0 = Date.now();
      setProg(i / qs.length * 100); hideSheet();
      app.innerHTML = `<div class="panel math-panel times-panel">
          <div class="math-top"><span class="tagp">${tag}</span><span class="combo ${combo >= 2 ? 'hot' : ''}">${combo >= 2 ? icon('flame') + ' ' + tx('רֶצֶף') + ' ' + combo : ''}</span><span class="tagp">${Math.min(i + 1, qs.length)}/${qs.length}</span></div>
          ${i === 0 && !TT.rounds ? `<div class="tip"><img src="/guide/yuval.jpg" alt=""><span>${tx('כַּמָּה זֶה? הַקְלֵד אֶת הַתְּשׁוּבָה. טָעִיתָ? אֶרְאֶה לְךָ אֶת זֶה בִּנְקֻדּוֹת.')}</span></div>` : ''}
          <div class="eq" dir="ltr">${q.div ? `${q.a * q.b} ÷ ${q.a}` : `${q.a} × ${q.b}`} = <span class="box" id="tgt"></span></div>
          <div id="thint"></div>
          <div class="numwrap"><div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="del" id="del">${icon('backspace')}</button></div></div>
          <div class="feedback" id="fb"></div></div>`;
      setActions(`<div class="grow"></div><button class="btn go" id="ok">${tx('בְּדִיקָה')}</button>`);
      const tgt = $('#tgt'), upd = () => { tgt.textContent = val || '?'; }; upd();
      const press = n => { if (!busy && val.length < 3) { val += n; upd(); } };
      app.querySelectorAll('.numpad button[data-n]').forEach(b => b.onclick = () => press(b.dataset.n));
      $('#del').onclick = () => { val = val.slice(0, -1); upd(); };
      const go = () => { if (destroyed || pTok !== kgTok || screen !== 'practice-times') return; i++; if (i < qs.length) draw(); else finish(); };
      $('#ok').onclick = () => {
        if (!val || busy) return;
        const ans = q.div ? q.b : q.a * q.b;
        if (+val === ans) {
          busy = true; const first = tries === 0; if (q.div) { TT.div = TT.div || { n: 0, ok: 0 }; TT.div.n++; if (first) TT.div.ok++; } else noteFact(TT, q.a, q.b, first, first ? Date.now() - qT0 : 0);
          if (first && i < total) score++; if (first) combo++; else combo = 0;
          sound('ok'); const c = C(first ? 4 + Math.min(combo, 4) : 2); addCoins(c, tgt);
          // 👨‍👩‍👧 תרגיל קשה – מראים את כל המשפחה שלו (2 כפל + 2 חילוק)
          const fam = !q.div && needsArea(q.a, q.b) && q.a !== q.b ? `<span class="t-fam" dir="ltr">${family(q.a, q.b).join(' · ')}</span>` : '';
          tgt.classList.add('good'); showSheet('good', tx(pick(PRAISE)), gain(c) + fam, fam ? 1700 : 950); setTimeout(go, fam ? 1650 : 900);
        } else {
          tries++; combo = 0; sound('bad'); shake(tgt); loseCoin(tgt);
          if (tries === 1 && !q.div && needsArea(q.a, q.b)) { $('#thint').innerHTML = areaHint(q.a, q.b); showSheet('bad', tx('כִּמְעַט! פָּרֵק לִשְׁנֵי חֲלָקִים'), '', 1500); val = ''; upd(); }
          else if (tries === 1) { $('#thint').innerHTML = q.div ? `${dotsHint(q.a, q.b)}<div class="small">${tx('כַּמָּה בְּכָל שׁוּרָה, אִם יֵשׁ')} ${q.a} ${tx('שׁוּרוֹת וּבְסַךְ הַכֹּל')} ${q.a * q.b}?</div>` : dotsHint(q.a, q.b); showSheet('bad', tx('כִּמְעַט! סְפֹר אֶת הַנְּקֻדּוֹת'), '', 1500); val = ''; upd(); }
          else {
            busy = true; if (!q.div) noteFact(TT, q.a, q.b, false);
            if (!again.includes(q)) { again.push(q); qs.push({ a: q.a, b: q.b, div: q.div }); }   // התרגיל חוזר בסוף הסבב
            showSheet('bad', `<bdi dir="ltr">${q.div ? `${q.a * q.b} ÷ ${q.a} = ${q.b}` : `${q.a} × ${q.b} = ${q.a * q.b}`}</bdi>`, tx('נַחְזֹר עָלָיו עוֹד רֶגַע!'), 2300);
            val = String(ans); upd(); tgt.classList.add('reveal'); setTimeout(go, 2300);
          }
        }
      };
      keyHandler = e => {
        if (screen !== 'practice-times' || overlayOpen()) return;
        if (/^\d$/.test(e.key)) press(e.key);
        if (e.key === 'Backspace') { val = val.slice(0, -1); upd(); }
        if (e.key === 'Enter') $('#ok')?.click();
      };
    };
    const finish = async () => {
      keyHandler = null; setTab('practice');
      TT.rounds++; P.day.math++;   // סבב בלוח הכפל נחשב גם כתחנת החשבון של היום
      const opened = maybeAdvance(TT), k = knownCount(TT);
      save(); store.log('practice_times', { table: t, score, of: total, known: k, opened, plan: pl ? pl.d : null }); checkBadges();
      addCoins(C(score >= total - 1 ? 20 : 10), $('#coinsPill'));
      if (score >= total - 1) { sound('win'); confetti(30); }
      if (opened) { sound('magic'); confetti(60); }
      app.innerHTML = `<div class="panel pr-result">
        <div style="font-size:54px">${score >= total - 1 ? '🏆' : score >= total / 2 ? '⭐' : '💪'}</div>
        <h2 class="display">${score} ${tx('מִתּוֹךְ')} ${total} ${tx('בְּנִסָּיוֹן רִאשׁוֹן')}</h2>
        ${opened ? `<div class="lvup">${icon('crown')} ${tx('נִפְתַּח לוּחַ הַ־')}${opened}!</div>`
          : (() => { const half = [...Array(10)].filter((_, j) => (TT.facts[factKey(t, j + 1)] || {}).streak === 1).length, m = Math.round(tableMastery(TT, t) * 10);
              return `<div class="hint">${icon('bulb')}<span>${tx('לוּחַ הַ־')}${t}: ${m ? `${m} ${tx('תַּרְגִּילִים כְּבָר יוֹשְׁבִים')} 🟩` : ''}${half ? `${m ? ' · ' : ''}${half} ${tx('בַּדֶּרֶךְ – עוֹד תְּשׁוּבָה נְכוֹנָה אַחַת וְהֵם יוֹשְׁבִים')}` : ''}${!m && !half ? tx('מַתְחִילִים! כָּל תְּשׁוּבָה נְכוֹנָה מְקָרֶבֶת') : ''}. ${pl ? tx('כָּל סִבּוּב נוֹסָף מְחַזֵּק אֶת הַזִּכָּרוֹן!') : tx('כְּשֶׁ־8 יוֹשְׁבִים – נִפְתָּח לוּחַ חָדָשׁ!')}</span></div>`; })()}
        <p class="small" style="margin:8px 0 4px">${tx('הַלּוּחַ שֶׁלְּךָ')}: 🟩 ${tx('יוֹדֵעַ')} (${k}/100) · 🟢 ${tx('כִּמְעַט')} · 🟨 ${tx('מִתְאַמֵּן')}</p>
        ${timesGrid(TT, opened || t)}
        ${challengeHTML()}
        <div class="row" style="justify-content:center"><button class="btn gold" id="again">✖️ ${tx('עוֹד סִבּוּב')}</button><button class="btn go" id="back">${tx('לַחֲדַר הָאִימּוּנִים')} ${icon('next')}</button></div></div>`;
      $('#again').onclick = playTimes; $('#back').onclick = showPractice;
      bindChallenge(showPractice);
      await checkPracticeBonus();
    };
    draw();
  }

  /* --- ⚡ זירת הדו־קרב: מול יריב, מי עונה נכון ראשון. נקודה לכל שאלה; היריב מתאים את עצמו --- */
  const duelState = () => { const D = S.duel = { lvl: 2, wins: 0, played: 0, best: 0, streak: 0, ...(S.duel || {}) };
    if (!KIDS() && !D.v2) { D.lvl = Math.min(9, 1 + (D.lvl - 1) * 2); D.v2 = 1; }   // סולם חדש לגור: 1–9 (היה 1–5)
    if (!D.day || D.day.date !== todayStr()) D.day = { date: todayStr(), games: 0, wins: 0 }; return D; };
  async function duelStoryPool() {
    const done = Object.values(LEVELS).flat().filter(l => l.season && S.done.includes(l.id));
    const recent = [...new Set(S.done.slice(-12).map(id => (done.find(l => l.id === id) || {}).season).filter(Boolean))].slice(-3);
    await Promise.all(recent.map(f => loadSeason(f).catch(() => {})));
    return done.filter(l => Array.isArray(l.quiz)).flatMap(l => l.quiz);
  }
  let curDuelQ = null;   // לבדיקות: השאלה הנוכחית בדו־קרב/ספרינט
  /** ⚡ דו־קרב. opts.inLevel – "קרב בזק" קצר בתוך פרק (opts.qs, opts.onEnd({win, tie, me, rv, riv, lv})) */
  async function playDuel(back = KIDS() ? showKidsPractice : showPractice, opts = {}) {
    const inL = !!opts.inLevel, myL = L, myStep = L && L.step;
    const D = duelState(), kids = KIDS(), bk = kids ? 'kblitz' : 'blitz', CB = inL ? compState(S, bk) : null, lv = inL ? CB.lv : D.lvl;
    const riv = pickDuelRival(RIVALS, kids ? Math.round(lv) : rivalTier(lv), S.name), girl = riv.look && riv.look.body === 'girl';
    const qs = opts.qs || (kids ? kidsDuelQuestions(S.kd) : duelQuestions(timesState(S), pr().level, await duelStoryPool().catch(() => []), D.seenQ || [], { n: 10, hard: lv }));
    if (!kids && !inL) { D.seenQ = [...(D.seenQ || []), ...qs.filter(q => q.kind === 'story').map(q => plain(q.q).trim())].slice(-60); save(); }
    if (!kids && qs.length >= 8) qs[qs.length - 1].double = true;   // ⚡⚡ השאלה האחרונה שווה 2 נקודות – אפשר להפוך את התוצאה עד הרגע האחרון
    let i = 0, me = 0, rv = 0, timer = null, tick = null;
    // ⏱️ קצב בתוך הקרב: מתחילים לאט (פי 1.3) ומאיצים רק כשהוא עונה נכון; טעות או נקודה ליריב → שוב לאט
    let pace = kids ? 1 : 1.3;
    if (!inL) { screen = 'practice-duel'; setFocus(back, 'arena'); }
    const pTok = kgTok;
    const alive = inL ? () => !destroyed && screen === 'level' && L === myL && L.step === myStep : () => !destroyed && pTok === kgTok && screen === 'practice-duel';
    const av = (eq, look) => `<span class="du-av">${keeperSVG(eq, { head: true, look })}</span>`;
    const said = (m, f) => (girl ? f : m);
    const clear = () => { clearTimeout(timer); clearInterval(tick); timer = tick = null; };
    const draw = () => {
      clear(); if (!alive()) return;
      const q = qs[i]; curDuelQ = q; let done = false, botTried = false; const tried = new Set();
      if (!inL) setProg(i / qs.length * 100); hideSheet();
      const ask = q.q ? `<div class="question du-qt">${tx(q.q)}</div>` : '';
      const eq = q.eq ? `<div class="eq" dir="ltr">${q.noEq ? q.eq : q.eq + ' = ?'}</div>` : '';
      const show = q.show ? `<div class="du-show" dir="ltr">${q.show}</div>` : '';
      const big = q.kind === 'letter' || q.kind === 'more' || kids;
      app.innerHTML = `<div class="panel duel">
        <div class="du-top"><div class="du-p me">${av(S.equipped, S.look)}<b>${esc(S.name || tx('אֲנִי'))}</b><span class="du-sc" id="duMe">${me}</span></div>
          <span class="du-vs">⚡<small>${i + 1}/${qs.length}</small></span>
          <div class="du-p riv">${av(riv.eq || {}, riv.look)}<b>${tx(riv.name)}</b><span class="du-sc" id="duRv">${rv}</span></div></div>
        ${q.double ? `<div class="du-double">⚡⚡ ${tx('שְׁאֵלַת הַכֶּפֶל – 2 נְקֻדּוֹת!')}</div>` : q.sd ? `<div class="du-double">⚖️ ${tx('שְׁאֵלַת הַכְרָעָה!')}</div>` : ''}${kids ? `<button class="btn ghost du-say" id="duSay">🔊</button>` : ''}${ask}${eq}${show}
        <div class="du-think"><span id="duTxt">${tx(riv.name)} ${tx(said('חוֹשֵׁב...', 'חוֹשֶׁבֶת...'))}</span><div class="du-tbar"><i id="duT"></i></div></div>
        <div class="du-opts ${big ? 'big' : ''}">${q.options.map((o, k) => `<button class="du-o" data-k="${k}" dir="auto">${q.kind === 'story' ? tx(o) : esc(o)}</button>`).join('')}</div></div>`;
      if (kids) { kNarrate(q.say || ''); $('#duSay').onclick = () => kNarrate(q.say || ''); }
      const plan = botPlan(lv, q, kids); plan.ms = Math.round(plan.ms * pace); const t0 = Date.now(), bar = $('#duT'), pts = q.double ? 2 : 1;
      if (q.double) sound('magic');
      tick = setInterval(() => { if (!alive() || done) return clear(); bar.style.width = Math.min(100, (Date.now() - t0) / plan.ms * 100) + '%'; }, 120);
      const next = ms => setTimeout(() => { if (!alive()) return; i++; if (i < qs.length) draw(); else finish(); }, ms);
      const mark = (k, cls) => app.querySelector(`.du-o[data-k="${k}"]`)?.classList.add(cls);
      const kidOut = () => tried.size >= Math.min(2, q.options.length - 1);
      const botGo = () => {
        if (!alive() || done) return; botTried = true; clearInterval(tick); bar.style.width = '100%';
        if (plan.right) {
          done = true; rv += pts; if (!kids) pace = Math.min(1.45, pace + .12); $('#duRv').textContent = rv; $('#duRv').classList.add('pop'); sound('bad'); mark(q.answer, 'right'); app.querySelectorAll('.du-o').forEach(b => b.disabled = true);
          const m = `${tx(riv.name)} ${tx(said('עָנָה רִאשׁוֹן!', 'עָנְתָה רִאשׁוֹנָה!'))}`; $('#duTxt').textContent = m; if (kids) kNarrate(plain(m)); next(1800);
        } else if (kidOut()) { done = true; clear(); mark(q.answer, 'right'); app.querySelectorAll('.du-o').forEach(x => x.disabled = true); $('#duTxt').textContent = tx('אַף אֶחָד לֹא קִבֵּל נְקֻדָּה'); next(1800); }
        else { $('#duTxt').textContent = `${tx(riv.name)} ${tx(said('טָעָה! עַכְשָׁו הַתּוֹר שֶׁלְּךָ', 'טָעֲתָה! עַכְשָׁו הַתּוֹר שֶׁלְּךָ'))} 😮`; bar.classList.add('miss'); }
      };
      timer = setTimeout(botGo, plan.ms);
      app.querySelectorAll('.du-o').forEach(b => b.onclick = () => {
        if (done || !alive()) return; const k = +b.dataset.k; if (tried.has(k)) return; tried.add(k);
        if (k === q.answer) {
          done = true; clear(); me += pts; S.tasks++; if (!kids && tried.size === 1) pace = Math.max(.95, pace - .07); $('#duMe').textContent = me; $('#duMe').classList.add('pop'); mark(k, 'right'); sound('ok'); addCoins(C(2), b);
          app.querySelectorAll('.du-o').forEach(x => x.disabled = true); $('#duTxt').textContent = tx('נְקֻדָּה לְךָ! ⚡'); next(1100);
        } else {
          mark(k, 'wrong'); b.disabled = true; sound('bad'); shake(b); loseCoin(b); if (!kids) pace = Math.min(1.45, pace + .08);
          // 2 ניסיונות בלבד (בשאלה עם 2 תשובות – אחד) – אי אפשר "ללחוץ על הכול" ולנצח
          if (kidOut()) {
            app.querySelectorAll('.du-o').forEach(x => x.disabled = true);
            if (botTried) { done = true; clear(); mark(q.answer, 'right'); app.querySelectorAll('.du-o').forEach(x => x.disabled = true); $('#duTxt').textContent = tx('אַף אֶחָד לֹא קִבֵּל נְקֻדָּה'); next(1800); }
            else { $('#duTxt').textContent = `${tx('נִגְמְרוּ הַנִּסְיוֹנוֹת – עַכְשָׁו הַתּוֹר שֶׁל')} ${tx(riv.name)}`; if (kids) kNarrate(plain($('#duTxt').textContent)); clearTimeout(timer); timer = setTimeout(botGo, 1500); }
          } else {   // עוד ניסיון אחד – אבל קודם 2 שניות לחשוב (לא לוחצים על הכול ברצף)
            const rest = [...app.querySelectorAll('.du-o')].filter(x => !x.disabled); rest.forEach(x => x.disabled = true);
            setTimeout(() => { if (!done && alive()) rest.forEach(x => x.disabled = false); }, 2000);
            if (!botTried) $('#duTxt').textContent = tx('עוֹד נִסָּיוֹן אֶחָד – תַּחְשֹׁב רֶגַע...');
          }
        }
      });
    };
    let sd = false;
    const finish = async () => {
      clear();
      // 🤝 תיקו? שְׁאֵלַת הַכְרָעָה אחת – מי שעונה נכון ראשון מנצח
      if (me === rv && !sd && (!kids || inL) && alive()) { sd = true; qs.push({ ...(kids ? kidsDuelQuestions(S.kd)[0] : timesQ(timesState(S), lv)), sd: true }); showSheet('good', `⚖️ ${tx('תֵּיקוּ!')}`, tx('שְׁאֵלַת הַכְרָעָה – מִי שֶׁעוֹנֶה רִאשׁוֹן מְנַצֵּחַ!'), 1700); sound('magic'); setTimeout(() => { if (alive()) draw(); }, kids ? 2600 : 1800); return; }
      const win = me > rv, tie = me === rv;
      if (inL) { noteComp(S, bk, win, tie, kids ? 5 : 9); save(); store.log('mini', { kind: 'blitz', kids, win, tie, me, rv, lv }); opts.onEnd && opts.onEnd({ win, tie, me, rv, riv, lv }); return; }
      setTab('practice');
      D.played++; D.day.games++; if (win) { D.wins++; D.day.wins++; D.streak++; D.best = Math.max(D.best, D.streak); } else if (!tie) D.streak = 0;
      // 🎯 70% ניצחונות: ניצחון → יריב חזק קצת יותר, הפסד → חלש יותר (תיקו – בלי שינוי)
      const old = D.lvl; if (!tie) D.lvl = Math.round(Math.max(1, Math.min(kids ? 5 : 9, D.lvl + (win ? .3 : -.7))) * 100) / 100;
      D.hist = [...(D.hist || []), tie ? .5 : win ? 1 : 0].slice(-20);
      const coins = C(win ? 20 : tie ? 10 : 5); addCoins(coins, $('#coinsPill'));
      const spin = win && D.day.wins <= 2 ? grantSpin('duel') : false;
      save(); store.log('duel', { win, me, rv, rival: riv.id, lvl: old }); checkBadges();
      if (win) { sound('win'); confetti(70); } else sound(tie ? 'ok' : 'tap');
      const head = win ? `🏆 ${tx('נִצַּחְתָּ!')}` : tie ? `🤝 ${tx('תֵּיקוּ!')}` : `💪 ${tx(riv.name)} ${tx(said('נִצַּח הַפַּעַם', 'נִצְּחָה הַפַּעַם'))}`;
      app.innerHTML = `<div class="panel pr-result duel-res">
        <div class="du-top"><div class="du-p me ${win ? 'won' : ''}">${av(S.equipped, S.look)}<b>${esc(S.name || '')}</b><span class="du-sc">${me}</span></div><span class="du-vs">⚡</span>
          <div class="du-p riv ${!win && !tie ? 'won' : ''}">${av(riv.eq || {}, riv.look)}<b>${tx(riv.name)}</b><span class="du-sc">${rv}</span></div></div>
        <h2 class="display">${head}</h2>
        <div class="lvup" style="background:none;color:inherit">${icon('coin')} ${plus(coins)}${spin ? ` · 🎡 ${plus(1)} ${tx('סִבּוּב בְּגַלְגַּל הַמַּזָּל!')}` : ''}</div>
        ${D.streak >= 2 ? `<div class="small">🔥 ${D.streak} ${tx('נִצְחוֹנוֹת בָּרֶצֶף!')}</div>` : ''}
        ${Math.floor(D.lvl) > Math.floor(old) ? `<div class="hint">${icon('crown')}<span>${tx('עָלִיתָ לְדַרְגַּת יְרִיבִים')} ${Math.floor(D.lvl)}! ${tx('הַיְּרִיבִים הַבָּאִים יִהְיוּ חֲזָקִים יוֹתֵר.')}</span></div>` : Math.floor(D.lvl) < Math.floor(old) ? `<div class="hint">${icon('bulb')}<span>${tx('נִמְצָא לְךָ יְרִיב מַתְאִים יוֹתֵר.')}</span></div>` : ''}
        <div class="row" style="justify-content:center"><button class="btn gold" id="again">⚡ ${tx('עוֹד דּוּ־קְרָב')}</button><button class="btn go" id="back">${tx('חֲזָרָה')} ${icon('next')}</button></div></div>`;
      if (kids) kNarrate(plain(head));
      $('#again').onclick = () => playDuel(back); $('#back').onclick = back;
    };
    // פתיחה: הצגת היריב
    app.innerHTML = `<div class="panel duel du-intro"><div class="du-top"><div class="du-p me">${av(S.equipped, S.look)}<b>${esc(S.name || '')}</b></div><span class="du-vs big">⚡</span>
      <div class="du-p riv">${av(riv.eq || {}, riv.look)}<b>${tx(riv.name)}</b>${BOT_TAG()}</div></div>
      <h2 class="display">${tx(inL ? 'קְרַב בָּזָק!' : 'דּוּ־קְרָב!')}</h2>${!kids ? `<div class="du-lv">${'⚡'.repeat(rivalTier(lv))}<span>${tx('דַּרְגַּת יָרִיב')} ${Math.floor(lv)}</span></div>` : ''}<p class="story" style="text-align:center">${tx(kids ? (inL ? 'מִי שֶׁעוֹנֶה נָכוֹן רִאשׁוֹן – מְקַבֵּל נְקֻדָּה! מְנַצֵּחַ – מְקַבֵּל כֹּחַ לַמֵּרוֹץ!' : 'מִי שֶׁעוֹנֶה נָכוֹן רִאשׁוֹן – מְקַבֵּל נְקֻדָּה!') : inL ? `${qs.length} שְׁאֵלוֹת נֶגֶד ${riv.name}: מָה זָכַרְתָּ מֵהַסִּפּוּר, וּקְצָת חֶשְׁבּוֹן. מִי שֶׁעוֹנֶה נָכוֹן רִאשׁוֹן – מְקַבֵּל נְקֻדָּה. מְנַצֵּחַ – מְקַבֵּל כֹּחַ לַמֵּרוֹץ!` : `${qs.length} שְׁאֵלוֹת. מִי שֶׁעוֹנֶה נָכוֹן רִאשׁוֹן – מְקַבֵּל נְקֻדָּה. הַשְּׁאֵלָה הָאַחֲרוֹנָה שָׁוָה כָּפוּל! מוּכָן?`)}</p>
      <div class="row" style="justify-content:center"><button class="btn gold big" id="duGo">⚡ ${tx('מַתְחִילִים!')}</button></div></div>`;
    if (kids) kNarrate(inL ? `קְרַב בָּזָק נֶגֶד ${riv.name}! מִי שֶׁעוֹנֶה נָכוֹן רִאשׁוֹן – מְקַבֵּל נְקֻדָּה. מִי שֶׁמְּנַצֵּחַ – מְקַבֵּל כֹּחַ לַמֵּרוֹץ! גַּע בַּכַּפְתּוֹר.` : `דּוּ־קְרָב נֶגֶד ${riv.name}! מִי שֶׁעוֹנֶה נָכוֹן רִאשׁוֹן – מְקַבֵּל נְקֻדָּה!`);
    if (inL) setActions('');
    sound('magic'); $('#duGo').onclick = () => { sound('tap'); draw(); };
  }

  /* --- ⏱️ ספרינט כפל (בתוך פרק): 40 שניות – מי פותר יותר תרגילים? הקצב של היריב נקבע מראש לפי הרמה והממוצע שלך --- */
  function playSprint(onEnd) {
    const myL = L, myStep = L.step, alive = () => !destroyed && screen === 'level' && L === myL && L.step === myStep;
    const kids = KIDS(), kind = kids ? 'ksprint' : 'sprint';   // בגן: "מִי עוֹנֶה עַל יוֹתֵר?" – ספירה, מספרים ואותיות, הכול בקול
    const c = compState(S, kind), SEC = kids ? 45 : 40, ref = c.ref || (kids ? 6 : 10), target = Math.max(3, Math.round(ref * compFactor(c.lv) * (.94 + Math.random() * .12)));
    const riv = pickDuelRival(RIVALS, kids ? Math.round(c.lv) : rivalTier(c.lv), S.name), T = timesState(S);
    let bank = [];
    const nextQ = () => { if (!kids) return timesQ(T, c.lv); if (!bank.length) bank = kidsDuelQuestions(S.kd); return bank.shift(); };
    const av = (eq, look) => `<span class="du-av">${keeperSVG(eq, { head: true, look })}</span>`;
    // מתי היריב פותר כל תרגיל – קבוע מראש (קצב כמעט אחיד, עם רעש קטן)
    const at = Array.from({ length: target }, (_, k) => (k + .6 + (Math.random() - .5) * .5) / target * (SEC - 1.5) * 1000).sort((a, b) => a - b);
    let me = 0, rv = 0, t0 = 0, tick = null, ended = false, q = null, tries = 0, lock = false, meAt = 0;
    const scale = () => Math.max(target + 3, me + 2, rv + 2);
    const bars = () => { const s = scale(); const m = $('#spMe'), r = $('#spRv'); if (!m || !r) return;
      m.style.width = (me / s * 100) + '%'; r.style.width = (rv / s * 100) + '%'; $('#spMeN').textContent = me; $('#spRvN').textContent = rv; };
    const ask = () => {
      if (ended || !alive()) return; q = nextQ(); curDuelQ = q; tries = 0; lock = false;
      $('#spQ').innerHTML = `${kids ? `<button class="btn ghost du-say" id="spSay">🔊</button>` : ''}${q.eq ? `<div class="eq" dir="ltr">${q.noEq ? q.eq : q.eq + ' = ?'}</div>` : ''}${q.show ? `<div class="du-show" dir="ltr">${q.show}</div>` : ''}
        <div class="du-opts ${kids ? 'big' : ''}">${q.options.map((o, k) => `<button class="du-o" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
      if (kids) { kNarrate(q.say || ''); $('#spSay').onclick = () => kNarrate(q.say || ''); }
      app.querySelectorAll('#spQ .du-o').forEach(b => b.onclick = () => {
        if (ended || lock || b.disabled) return; const k = +b.dataset.k;
        if (k === q.answer) { me++; meAt = Date.now() - t0; S.tasks++; b.classList.add('right'); sound('ok'); bars(); lock = true; setTimeout(ask, 260); return; }
        tries++; b.classList.add('wrong'); b.disabled = true; sound('bad'); shake(b); loseCoin(b); lock = true;
        if (tries >= 2) { app.querySelector(`#spQ .du-o[data-k="${q.answer}"]`)?.classList.add('right'); setTimeout(ask, 900); }
        else setTimeout(() => { lock = false; }, 1200);   // רגע לחשוב – לא לוחצים על הכול ברצף
      });
    };
    const end = () => {
      if (ended) return; ended = true; clearInterval(tick); if (!alive()) return;
      // שוויון? מי שהגיע ראשון למספר הזה – מנצח (כמו במרוץ אמיתי)
      const first = me === rv && me > 0 && meAt < at[rv - 1], win = me > rv || first, tie = me === rv && !first && me === 0;
      c.ref = Math.round(((c.ref || me) * .7 + me * .3) * 10) / 10; noteComp(S, kind, win, tie, kids ? 5 : 9); save();
      store.log('mini', { kind: 'sprint', kids, win, tie, me, rv, lv: c.lv });
      onEnd({ win, tie, me, rv, riv, lv: c.lv, note: me === rv && me > 0 ? (first ? 'שִׁוְיוֹן – אֲבָל אַתָּה הִגַּעְתָּ רִאשׁוֹן!' : `שִׁוְיוֹן – אֲבָל ${riv.name} ${riv.look && riv.look.body === 'girl' ? 'הִגִּיעָה רִאשׁוֹנָה' : 'הִגִּיעַ רִאשׁוֹן'}...`) : '' });
    };
    const go = () => {
      app.innerHTML = `<div class="panel duel sprint"><div class="sp-clock"><span id="spClock">${SEC}</span>${tx('שְׁנִיּוֹת')}</div>
        <div class="sp-race"><div class="sp-row me">${av(S.equipped, S.look)}<div class="sp-track"><i id="spMe"></i></div><b id="spMeN">0</b></div>
          <div class="sp-row riv">${av(riv.eq || {}, riv.look)}<div class="sp-track"><i id="spRv"></i></div><b id="spRvN">0</b></div></div>
        <div id="spQ"></div></div>`;
      t0 = Date.now(); ask(); bars();
      tick = setInterval(() => {
        if (!alive()) { clearInterval(tick); return; }
        const el = Date.now() - t0; while (rv < at.length && at[rv] <= el) { rv++; bars(); }
        const left = Math.max(0, Math.ceil(SEC - el / 1000)), ck = $('#spClock'); if (ck && ck.textContent !== String(left)) { ck.textContent = left; if (left <= 5 && left > 0) sound('tick'); }
        if (el >= SEC * 1000) end();
      }, 100);
      timers.push(tick);
    };
    setActions(''); hideSheet();
    app.innerHTML = `<div class="panel duel du-intro"><div class="du-top"><div class="du-p me">${av(S.equipped, S.look)}<b>${esc(S.name || '')}</b></div><span class="du-vs big">⏱️</span>
      <div class="du-p riv">${av(riv.eq || {}, riv.look)}<b>${tx(riv.name)}</b>${BOT_TAG()}</div></div>
      <h2 class="display">${tx(kids ? 'מִי עוֹנֶה עַל יוֹתֵר?' : 'סְפְּרִינְט כֶּפֶל!')}</h2>${kids ? '' : `<div class="du-lv">${'⚡'.repeat(rivalTier(c.lv))}<span>${tx('דַּרְגַּת יָרִיב')} ${Math.floor(c.lv)}</span></div>`}
      <p class="story" style="text-align:center">${tx(kids ? `⏱️ ${riv.name} 🆚 ${S.name || ''}` : `${SEC} שְׁנִיּוֹת. מִי פּוֹתֵר יוֹתֵר תַּרְגִּילִים – אַתָּה אוֹ ${riv.name}? טָעִיתָ – רֶגַע לַחְשֹׁב, וְעוֹד נִסָּיוֹן אֶחָד. מְנַצֵּחַ – מְקַבֵּל כֹּחַ לַמֵּרוֹץ!`)}</p>
      <div class="row" style="justify-content:center"><button class="btn gold big" id="spGo">⏱️ ${tx('מַתְחִילִים!')}</button></div></div>`;
    if (kids) kNarrate(`מֵרוֹץ שְׁאֵלוֹת נֶגֶד ${riv.name}! מִי שֶׁעוֹנֶה נָכוֹן עַל יוֹתֵר שְׁאֵלוֹת – מְנַצֵּחַ. הַפַּס הַיָּרֹק שֶׁלְּךָ, וְהַוָּרֹד – שֶׁל ${riv.name}. מְנַצֵּחַ – מְקַבֵּל כֹּחַ לַמֵּרוֹץ! גַּע בַּכַּפְתּוֹר.`);
    sound('magic'); $('#spGo').onclick = () => { sound('tap'); go(); };
  }

  /** ⚡ מיני־תחרות בתוך פרק: קרב בזק (זיכרון מהסיפור + חשבון) או ספרינט כפל. ניצחון = כוח למרוץ בסוף הפרק */
  function renderMini(s) {
    setActions(''); hideSheet(); setProg(L.step / L.lvl.steps.length * 100); drawJourney();
    const myL = L, myStep = L.step, alive = () => !destroyed && screen === 'level' && L === myL && L.step === myStep;
    const end = r => {
      if (!alive()) return;
      let boost = null, n;
      if (r.win) { const ks = Object.keys(BOOST).filter(k => !(L.boosts || []).includes(k)); boost = ks.length ? pick(ks) : null; if (boost) { L.boosts = [...(L.boosts || []), boost]; drawPow(); } n = earn(20); }
      else n = earn(r.tie ? 10 : 5);
      const head = r.win ? `🏆 ${tx('נִצַּחְתָּ!')}` : r.tie ? `🤝 ${tx('תֵּיקוּ!')}` : `💪 ${tx(r.riv.name)} ${tx(r.riv.look && r.riv.look.body === 'girl' ? 'נִצְּחָה הַפַּעַם' : 'נִצַּח הַפַּעַם')}`;
      const av = (eq, look) => `<span class="du-av">${keeperSVG(eq, { head: true, look })}</span>`;
      if (r.win) { sound('win'); confetti(60); } else sound(r.tie ? 'ok' : 'tap');
      frame(`<div class="panel pr-result duel-res mini-res"><div class="du-top"><div class="du-p me ${r.win ? 'won' : ''}">${av(S.equipped, S.look)}<b>${esc(S.name || '')}</b><span class="du-sc">${r.me}</span></div><span class="du-vs">${s.kind === 'sprint' ? '⏱️' : '⚡'}</span>
          <div class="du-p riv ${!r.win && !r.tie ? 'won' : ''}">${av(r.riv.eq || {}, r.riv.look)}<b>${tx(r.riv.name)}</b><span class="du-sc">${r.rv}</span></div></div>
        <h2 class="display">${head}</h2>${r.note ? `<div class="small">${tx(r.note)}</div>` : ''}
        <div class="lvup" style="background:none;color:inherit">${icon('coin')} ${plus(n)}${boost ? ` · ${BOOST[boost][0]} ${tx('כֹּחַ לַמֵּרוֹץ:')} ${tx(BOOST[boost][1])}!` : ''}</div>
        ${!r.win ? `<div class="small">${tx(r.tie ? 'כִּמְעַט! בַּפַּעַם הַבָּאָה – נִצָּחוֹן.' : 'לֹא נוֹרָא! הַיְּרִיבִים מִשְׁתַּנִּים לְפִי הָרָמָה שֶׁלְּךָ – בַּפַּעַם הַבָּאָה תְּנַצֵּחַ.')}</div>` : ''}</div>`, null, go('nx', tx('מַמְשִׁיכִים בַּסִּפּוּר')));
      addCoins(n, app.querySelector('.du-p.me') || $('#coinsPill'));
      if (KIDS()) kNarrate(r.win ? `נִצַּחְתָּ! ${r.me} נְקֻדּוֹת! ${boost ? 'וְקִבַּלְתָּ כֹּחַ לַמֵּרוֹץ: ' + BOOST[boost][1] + '!' : ''} גַּע בַּכַּפְתּוֹר הַיָּרֹק.` : r.tie ? 'תֵּיקוּ! כִּמְעַט! גַּע בַּכַּפְתּוֹר הַיָּרֹק.' : `${r.riv.name} נִצַּח הַפַּעַם. לֹא נוֹרָא – בַּפַּעַם הַבָּאָה! גַּע בַּכַּפְתּוֹר הַיָּרֹק.`);
      $('#nx').onclick = () => { sound('page'); next(); };
    };
    if (s.kind === 'sprint') return playSprint(end);
    if (KIDS()) return playDuel(null, { inLevel: true, qs: kidsDuelQuestions(S.kd).slice(0, 4), onEnd: end });
    // קרב בזק: 2 מילים חסרות מהדפים שכבר קרא בפרק הזה + 2 תרגילים
    const lv = compState(S, 'blitz').lv, no = 3;
    const reads = L.lvl.steps.slice(0, L.step).filter(x => x.t === 'read');
    const story = [...reads].sort(() => Math.random() - .5).map(x => clozeQuestion(x.lines)).filter(Boolean).slice(0, 2).map(cq => storyQ(cq, no));
    const qs = [...story, timesQ(timesState(S), lv), timesQ(timesState(S), lv)];
    while (qs.length < 4) qs.push(timesQ(timesState(S), lv));
    playDuel(null, { inLevel: true, qs: qs.sort(() => Math.random() - .5), onEnd: end });
  }

  /* --- סדנת הכתיבה: נושא יומי, המכתב נשלח לאבא --- */
  function playWrite() {
    const P = pr(), pm = dayPrompt(), minW = minWordsPractice(P);
    screen = 'practice-write'; setFocus(showPractice); setProg(30);
    app.innerHTML = `<div class="panel">
      <div class="pr-title">${icon('pencil')} ${tx('סַדְנַת הַכְּתִיבָה')}</div>${tipHTML('pwrite')}
      <div class="question">${tx(pm.q)}</div>
      <div class="chips" style="min-height:0;margin-bottom:12px">${pm.starters.map(w => `<button class="chip" data-w="${esc(tx(w))}">${tx(w)}</button>`).join('')}</div>
      <textarea id="ta" placeholder="${tx('כְּתֹב כָּאן...')}"></textarea>
      <div class="meter"><i id="mt"></i></div><div class="meter-label" id="ml"></div>
      <div class="feedback" id="fb"></div></div>`;
    setActions(`<div class="grow"></div><button class="btn gold main" id="ok" disabled>${icon('letter')} ${tx('שְׁלַח לְ')}${helper()} <small class="cost" id="okLeft"></small></button>`);
    const ta = $('#ta'), cnt = () => ta.value.trim().split(/\s+/).filter(Boolean).length;
    const upd = () => {
      const n = cnt(); $('#mt').style.width = Math.min(100, n / minW * 100) + '%'; setProg(30 + Math.min(70, n / minW * 70));
      $('#okLeft').textContent = n < minW ? `(${tx('עוֹד')} ${minW - n} ${tx('מִלִּים')})` : '';   // רואים כמה חסר גם כשהמקלדת פתוחה
      $('#ml').textContent = n >= minW ? tx('✔ מְצֻיָּן! אֶפְשָׁר לִשְׁלֹחַ (וְגַם לְהוֹסִיף עוֹד)') : tx(minW - n === 1 ? 'עוֹד מִלָּה אַחַת' : `עוֹד ${minW - n} מִלִּים`);
      $('#ok').disabled = n < minW;
    };
    app.querySelectorAll('.chip').forEach(c => c.onclick = () => { ta.value = (ta.value.trim() + ' ' + c.dataset.w + ' ').trimStart(); ta.focus(); upd(); });
    ta.oninput = upd; upd();
    $('#ok').onclick = async () => {
      const n = cnt(); $('#ok').disabled = true;
      P.writes++; P.day.write = true; S.tasks++; S.firstTry++; S.letters = (S.letters || 0) + 1; feedOwl(n); adapted(noteWrite(S.skill, n, minWordsPractice(P))); save(); checkBadges();
      store.sendLetter('practice', ta.value).catch(() => {});
      store.notify('letter', { text: ta.value.slice(0, 140), level: 'סדנת הכתיבה' });
      store.log('practice_write', { words: n });
      sound('win'); confetti(25); addCoins(C(20 + Math.min(15, n - minW)), $('#ok'));
      await popup(`${icon('letter', 'bigico')}<h2 class="display" style="font-size:32px">${tx('הַמִּכְתָּב נִשְׁלַח!')}</h2>
        <p class="story" style="font-size:24px">${n} ${tx('מִלִּים – כָּל הַכָּבוֹד!')}<br>${helper()} ${hv('יִקְרָא וְיַעֲנֶה', 'תִּקְרָא וְתַעֲנֶה')} ${tx('לְךָ.')}</p>`, tx('יֵשׁ!'));
      if (!(await checkPracticeBonus())) showPractice(); else showPractice();
    };
  }

  /* --- מערת החידות: קודם החידה של אבא, אחר כך מהמאגר. עד 3 ביום --- */
  function playPracticeRiddle() {
    if (T.riddle && !dadLater) { showRiddle(true); return; }   // החידה של אבא קודם – אלא אם ביקש חידה אחרת
    const P = pr();
    if (P.day.seen >= 3) { popup(`${icon('moon', 'bigico')}<p class="story" style="font-size:26px">${tx('3 חִידוֹת בְּיוֹם אֶחָד – מוֹחַ שֶׁל בַּלָּשׁ!')}<br>${tx('מָחָר יְחַכּוּ לְךָ חִידוֹת חֲדָשׁוֹת.')}</p>`, tx('בְּסֵדֶר')); return; }
    let r = RIDDLES.find(x => !P.solved.includes(x.id) && !P.skipped.includes(x.id));
    if (!r) { P.skipped = []; r = RIDDLES.find(x => !P.solved.includes(x.id)); }
    if (!r) { popup(`${icon('trophy', 'bigico')}<p class="story" style="font-size:26px">${tx('פָּתַרְתָּ אֶת כָּל הַחִידוֹת בַּמְּעָרָה!')}<br>${tx('בַּקֵּשׁ מֵ')}${helper()} ${tx('חִידָה חֲדָשָׁה.')}</p>`, tx('יֵשׁ!')); return; }
    screen = 'practice-riddle'; setFocus(showPractice); setProg(P.day.seen / 3 * 100 + 8);
    let tries = 0, hinted = false;
    const num = P.solved.length + 1;
    app.innerHTML = `<div class="panel riddle-cave">
      <div class="cave-top"><span class="cave-art">${icon('puzzle')}</span><div><div class="pr-title">${tx('מְעָרַת הַחִידוֹת')}</div><small>${tx('חִידָה מִסְפָּר')} ${num}</small></div></div>
      <div class="story riddle-q">${tx(r.q)}</div>
      <input type="text" id="rIn" autocomplete="off" placeholder="${tx('הַתְּשׁוּבָה שֶׁלִּי...')}">
      <div class="feedback" id="fb"></div></div>`;
    setActions(`<button class="btn ghost" id="rHint">${icon('bulb')} ${tx('רֶמֶז')}</button><button class="btn ghost hidden" id="rGive">🏳️ ${tx('גַּלֵּה לִי')}</button>
      <div class="grow"></div><button class="btn go" id="rOk">${tx('בְּדִיקָה')}</button>`);
    const fb = $('#fb');
    $('#rIn').focus();
    $('#rIn').onkeydown = e => { if (e.key === 'Enter') $('#rOk').click(); };
    $('#rHint').onclick = () => { hinted = true; $('#rHint').disabled = true; fb.insertAdjacentHTML('afterend', `<div class="hint">${icon('bulb')}<span>${tx(r.hint)}</span></div>`); };
    const after = (solved) => {
      P.day.seen++; save();
      const more = P.day.seen < 3 && RIDDLES.some(x => !P.solved.includes(x.id));
      setProg(P.day.seen / 3 * 100);
      setActions(`${more ? `<button class="btn gold" id="rNext">${icon('puzzle')} ${tx('עוֹד חִידָה')}</button>` : ''}<div class="grow"></div><button class="btn go" id="rDone">${tx('לַחֲדַר הָאִימּוּנִים')} ${icon('next')}</button>`);
      if (more) $('#rNext').onclick = playPracticeRiddle;
      $('#rDone').onclick = showPractice;
      $('#rIn').disabled = true;
      if (solved) checkPracticeBonus();
    };
    $('#rOk').onclick = () => {
      const v = norm($('#rIn').value); if (!v) return;
      const ok = r.a.some(a => { const n = norm(a); return n && (v === n || (n.length >= 3 && v.includes(n))); });
      if (!ok) {
        tries++; sound('bad'); shake($('#rIn')); loseCoin($('#rIn'));
        if (tries >= 2) { $('#rGive').click(); return; }   // טעות שנייה → מגלים את התשובה
        if (!hinted && r.hint) $('#rHint').click();        // טעות ראשונה → רמז אוטומטי ועוד ניסיון אחד
        showSheet('bad', tx(pick(RETRY)), `${tx('הִנֵּה רֶמֶז')} 💡 ${tx('וְעוֹד נִסָּיוֹן אֶחָד')}`, 1800); $('#rIn').value = ''; $('#rIn').focus();
        return;
      }
      sound('win'); confetti(30);
      P.solved.push(r.id); P.skipped = P.skipped.filter(x => x !== r.id); P.day.riddle++;
      addCoins(C(tries === 0 && !hinted ? 15 : 8), $('#rOk'));
      store.log('practice_riddle', { id: r.id, tries, hinted });
      fb.style.color = 'var(--ok)'; fb.innerHTML = `${tx('נָכוֹן!')} ${tx('הַתְּשׁוּבָה:')} <b>${tx(r.show)}</b>`;
      showSheet('good', tx(pick(PRAISE)), gain(C(tries === 0 && !hinted ? 15 : 8)), 1400);
      after(true);
    };
    $('#rGive').onclick = () => {
      P.skipped.push(r.id); store.log('practice_riddle_reveal', { id: r.id });
      fb.style.color = 'var(--ink)'; fb.innerHTML = `${tx('הַתְּשׁוּבָה הָיְתָה:')} <b>${tx(r.show)}</b>. ${tx('נִשְׁמֹר אוֹתָהּ לְפַעַם אַחֶרֶת!')}`;
      after(false);
    };
  }

  /* ---------------- שלב ---------------- */
  let playTok = 0;
  function playLevel(world, idx) {
    const base = LEVELS[world][idx]; if (!base || base.locked) return Promise.resolve();   // "עונה 2" נעולה – אין מה לשחק
    if (!base.steps) {   // העונה עוד לא נטענה – טוענים ואז ממשיכים
      const tok = ++playTok; screen = 'loading'; closeOverlay();
      app.innerHTML = `<div class="loading-page">${icon('book')}<b>${tx('פּוֹתְחִים אֶת הַסֵּפֶר...')}</b><span class="dots big"><i></i><i></i><i></i></span></div>`;
      return loadSeason(base.season).then(() => { if (!destroyed && tok === playTok && screen === 'loading') playLevel(world, idx); })
        .catch(() => { if (tok !== playTok) return; app.innerHTML = `<div class="panel loading-page">${icon('book')}<b>${tx('הַסֵּפֶר לֹא נִפְתַּח – אוּלַי אֵין אִינְטֶרְנֶט?')}</b>
          <button class="btn go" id="retryLoad">${tx('לְנַסּוֹת שׁוּב')}</button></div>`; $('#retryLoad').onclick = () => playLevel(world, idx); });
    }
    // 🎧 דרמה קולית: פרק "חדש" = פרק שעוד לא שמע כדרמה (גם אם קרא אותו פעם בגרסה הישנה – הפרסים נשמרים והוא מקבל אותם שוב כפרק חדש)
    const D = !!base.drama, fresh = D ? !dramaHeard(base.id) : !S.done.includes(base.id);
    if (D && fresh && !dramaOpen()) { dramaTomorrow(base); return Promise.resolve(); }
    if (!base.free && fresh) { const ch = chapterOfLevel(world, base.id); if (ch) { S.curSeason = { ...(S.curSeason || {}), [world]: ch.id }; mapSel = ch.id; } }
    if (!base.bonus && LEVELS[world]) S.lastWorld = world;
    const steps = [...base.steps];
    // כל דף נגמר בזירת טריוויה (במקום שאלת האלוף הבודדת)
    const quiz = base.free || !has('arena') ? [] : buildQuiz(base, ALUF[base.id]);   // הזירה נפתחת אחרי כמה פרקים
    // ⚡ אתגר חשבון בכל פרק – ברמה של הילד (עולה ויורדת לפי ההצלחה)
    const mlv = base.free ? null : mathChallenge(S.skill, pr().level);
    if (mlv && !D && (KIDS() || (+(child && child.grade) || 3) < 2)) { const pb = makeProblem(mlv, true); if (pb.text) steps.splice(Math.max(1, steps.length - 1), 0, { t: 'number', q: pb.text, answer: pb.answer, challenge: true, hint: 'קְרָא שׁוּב לְאַט, וְחַשֵּׁב שָׁלָב אַחֲרֵי שָׁלָב.' }); }
    // ✖️➗ חשבון מהיר בלי מילים: תרגיל כפל או חילוק אחד בכל פרק (לפי לוח הכפל שהוא לומד)
    if (!D && !base.free && !base.bonus && !KIDS() && (+(child && child.grade) || 3) >= 2) {
      const qf = quickFact(timesState(S), (base.idx || 0) % 2 === 1, S.qfRecent || []);
      S.qfRecent = [...(S.qfRecent || []), qf.key].slice(-6);   // לא אותו תרגיל בפרקים הקרובים
      let reads = 0; const at = steps.findIndex(st => st.t === 'read' && ++reads === 3);
      steps.splice(at > 0 ? at + 1 : Math.max(1, steps.length - 1), 0, { t: 'number', drill: true, eq: qf.eq, q: 'כַּמָּה זֶה?', answer: qf.answer, times: qf.div ? null : { a: qf.a, b: qf.b },
        hint: qf.div ? `חֲשֹׁב: ${qf.a} כָּפוּל כַּמָּה שָׁוֶה ${qf.a * qf.b}?` : `${qf.a} פְּעָמִים ${qf.b}: ${[...Array(Math.min(qf.a, qf.b))].map(() => Math.max(qf.a, qf.b)).join(' + ')}` });
      // ➗ סדר פעולות (מה שלמדו בכיתה): בכל פרק שני – תרגיל אחד, קרוב לסוף
      // 📚 בכל פרק שני – תרגיל אחד מהנושא של הכיתה שעליו עובדים עכשיו (תוכנית הלימודים), קרוב לסוף
      if ((base.idx || 0) % 2 === 0) { let op; for (let k = 0; k < 12; k++) { op = episodeProblem(currState(S), mathGrade(), SET.mathNow); if (!op.opts && !op.dec) break; op = null; }
        if (!op) { op = orderProblem(Math.max(3, Math.min(4, pr().level))); op.topic = ''; }
        steps.splice(Math.max(1, steps.length - 1), 0, { t: 'number', drill: true, ord: !!op.ord, topic: op.topic || undefined, eq: op.eq ? op.eq.replace('□', '?') : undefined, q: op.text || 'כַּמָּה זֶה?', answer: op.answer, hint: op.hint }); }
    }
    // 🇬🇧 אנגלית בכל פרק (גור): 3 שאלות שמיעה – אות, מילה, שאלה. אחרי הדף הרביעי (או לפני הסוף)
    if (!D && !base.free && !base.bonus && !KIDS() && SET.english !== false) {
      let reads = 0; const at = steps.findIndex(st => st.t === 'read' && ++reads === 4);
      steps.splice(at > 0 ? at + 1 : Math.max(1, steps.length - 1), 0, { t: 'en' });
    }
    { const asked = new Set(steps.filter(x => x.q).map(x => plain(x.q))), fq = quiz.filter(q => !asked.has(plain(q.q)));   // בלי שאלה שכבר הייתה בפרק
      if (fq.length >= 3) quiz.splice(0, quiz.length, ...fq); }
    if (quiz.length >= 3) steps.push({ t: 'arena', quiz });
    // ⚡ מיני־תחרות באמצע כל פרק (גור): לסירוגין – קרב בזק (מה זכרת מהדפים + חשבון) וספרינט כפל. ניצחון = כוח למרוץ
    if (!D && !base.free && !base.bonus && !KIDS() && (+(child && child.grade) || 3) >= 2) {
      let reads = 0; const r5 = steps.findIndex(st => st.t === 'read' && ++reads === 5), ai = steps.findIndex(st => st.t === 'arena');
      const at = r5 > 0 ? r5 + 1 : ai > 0 ? ai : steps.length;
      if (steps.slice(0, at).some(st => st.t === 'read')) steps.splice(at, 0, { t: 'mini', kind: epsDone() % 2 ? 'sprint' : 'blitz' });   // כל פרק חדש – הסוג השני
    }
    // 🎬 סרטון בכל פרק: הסרטון שמתאים לפרק הזה (ep), ואם אין – סרטון אחר של הגיבור שעוד לא ראה. רק סרטונים שההורה אישר
    if (!D && !base.free && !base.bonus && base.season) {
      const topic = topicOfSeason(base.season), ch = chapterOfLevel(world, base.id), ei = ch ? playableOf(ch).findIndex(x => x.id === base.id) : -1;
      const unseen = v => !(S.videosSeen || []).includes(videoKey(v));
      const forEp = list => [...list.filter(v => v.ep === ei + 1), ...list.filter(v => v.ep !== ei + 1)].filter(unseen);
      const own = topic ? forEp(videosFor(topic, SET)) : [];
      // ילד בגן: בפרק 2 שיר אותיות ובפרק 5 שיר מספרים (בעברית); בשאר הפרקים – הסרטון של הגיבור
      const vids = KIDS() && (ei === 1 || ei === 4) ? [...videosFor(ei === 1 ? 'letters' : 'numbers', SET).filter(unseen), ...own] : own;
      if (vids.length && ei >= 0) {
        let reads = 0, at = steps.findIndex(st => st.t === 'read' && ++reads === 2);
        steps.splice(at > 0 ? at + 1 : 1, 0, { t: 'video', v: vids[0], topic: vids[0].topic });
      }
    }
    // 📻 כמו בפודקאסט: "בַּפֶּרֶק הַקּוֹדֵם..." – מזכירים איפה עצרנו (או טריילר בפרק הראשון של גיבור)
    if (!base.free && !base.bonus && base.season) {
      const chR = chapterOfLevel(world, base.id), pl = chR ? playableOf(chR) : [], ei = pl.findIndex(x => x.id === base.id), prev = ei > 0 ? pl[ei - 1] : null;
      const prevFull = prev && (LEVELS[world] || []).find(l => l.id === prev.id);   // רשימת הפרקים במפה היא העתק – הטקסט המלא נמצא ב־LEVELS
      const txt = prevFull && prevFull.end ? prevFull.end : ei === 0 && base.trailer ? base.trailer : '';
      if (txt && skipRecap !== base.id) steps.unshift({ t: 'recap', text: txt, first: ei === 0 });
      skipRecap = null;
    }
    if (KIDS() && !D) kinderSteps(base, steps);
    if (KIDS() && D) { const ai = steps.findIndex(x => x.t === 'arena'); if (ai >= 0) steps[ai] = { t: 'kgrun', l: (S.kd && S.kd.letters && S.kd.letters.slice(-1)[0]) || 'א' }; }   // 🐣 בגן: המרוץ של הקטנים
    // 🎁 תיבת אוצר באמצע פרק חדש – אחרי משימה, לפני הדף הבא
    if (!base.free && fresh) {
      let at = -1; for (let i = Math.floor(steps.length / 2); i < steps.length - 2; i++) if (isPage(steps[i]) && steps[i - 1] && !isPage(steps[i - 1])) { at = i; break; }
      if (at > 0) steps.splice(at, 0, { t: 'chest' });
    }
    const lvl = { ...base, steps };
    // ✨ דף זהב: פרק חדש נדיר שבו כל מטבע כפול. נקבע פעם אחת לכל פרק (יציאה וכניסה לא מגרילות מחדש)
    let golden = false;
    if (has('golden') && !base.free && fresh) {
      S.golden = S.golden || {};
      if (S.golden[base.id] === undefined) { S.golden[base.id] = !!S.goldenNext || Math.random() < GOLDEN_CHANCE; S.goldenNext = false; save(); }
      golden = !!S.golden[base.id];
    }
    L = { world, idx, lvl, step:0, mistakes:0, lastRead:null, replay: !fresh, start: Date.now(), golden, words: 0, drama: D };
    // 🐾 חיה מתחבאת באחד הציורים של הפרק (לא בדף הראשון) – מי שמסתכל טוב מוצא ומוסיף לאלבום
    { const rs = steps.map((st, i) => st.t === 'read' && i > 0 ? i : -1).filter(i => i >= 0);
      L.hide = !D && !base.free && !base.bonus && rs.length ? { at: pick(rs), a: nextAnimal(S), got: false, seen: false } : null; }
    screen = 'level'; closeOverlay(); setFocus(askLeave); kgEl.classList.toggle('golden', golden); kgEl.classList.toggle('dramamode', D);
    if (D) { audio.music(null); store.log('drama_start', { level: base.id, fresh }); }
    // יצא באמצע (או שהדף נסגר/רוענן)? ממשיכים מהעמוד האחרון שקרא – לא מההתחלה
    const R = S.resume, steps2 = lvl.steps;
    if (R && R.id === lvl.id && R.reads > 0 && Date.now() - (R.at || 0) < 4 * 864e5) {
      let k = 0, at = -1; for (let j = 0; j < steps2.length; j++) if (isPage(steps2[j]) && ++k === R.reads) { at = j; break; }
      if (at > 0 && at < steps2.length - 1) {
        L.step = at; L.maxStep = at; L.doneSet = new Set(); L.readSet = new Set(); L.resumed = true;
        for (let j = 0; j < at; j++) { L.doneSet.add(j); if (isPage(steps2[j])) L.readSet.add(j); }
        setTimeout(() => { if (screen === 'level' && L && L.resumed) toast({ e: '🔖', name: tx('מַמְשִׁיכִים מֵאֵיפֹה שֶׁעָצַרְתָּ') }, ''); }, 500);
      }
    }
    renderStep();
    if (golden) {
      sound('magic'); confetti(40);
      const first = !S.goldenCount;
      overlay(`<div class="reveal golden-pop"><div class="rv-new gold">${tx('נָדִיר!')}</div><div class="rv-art">${bigE('✨')}</div>
        <h2 class="display">${tx('דַּף זָהָב!')}</h2>
        <p class="story">${tx(first ? 'מָצָאתָ דַּף זָהָב – דַּף נָדִיר בִּמְיֻחָד! בַּדַּף הַזֶּה כָּל מַטְבֵּעַ שָׁוֶה כָּפוּל, וּבַסּוֹף מְחַכֶּה בּוֹנוּס.' : 'כָּל מַטְבֵּעַ כָּפוּל, וּבַסּוֹף – בּוֹנוּס!')}</p>
        <div class="row" style="justify-content:center"><button class="btn gold" id="gpOk">${tx('בּוֹא נַתְחִיל!')} ${icon('next')}</button></div></div>`);
      $('#gpOk').onclick = closeOverlay;
    }
    return Promise.resolve();
  }
  const guideHTML = flat => `<div class="guide ${flat ? 'flat' : ''}"><div class="avatar">${guideAvatar()}</div><div class="guide-name">${tx(GUIDE.name)}</div></div>`;
  const setProg = pct => { const b = $('#lvlProg'); if (b) b.style.width = Math.max(4, Math.min(100, pct)) + '%'; };
  /* ---- 🗺️ סרגל המסע: כל דף וכל משימה הם תחנה, הדמות שלך הולכת עליו, 🎁 באמצע ו־🏁 בסוף ---- */
  const BOOST = { shield: ['🛡️', 'מָגֵן'], magnet: ['🧲', 'מַגְנֵט'], double: ['⭐', 'מַטְבְּעוֹת כְּפוּלִים'] };
  function drawJourney() {
    const mk = $('#lvlMarks'), me = $('#lvlMe'); if (!mk || !L) return;
    const st = L.lvl.steps, n = st.length, pos = i => ((i + .5) / n * 100).toFixed(2) + '%';
    mk.innerHTML = st.map((s, i) => {
      const k = isPage(s) ? 'r' : s.t === 'chest' ? 'c' : s.t === 'arena' ? 'f' : 't', done = (L.doneSet && L.doneSet.has(i)) || i < L.step;
      return `<b class="jm ${s.t === 'mini' || s.t === 'exp' ? 'c' : k} ${done ? 'done' : ''} ${L.starSet && L.starSet.has(i) ? 'star' : ''}" style="inset-inline-start:${pos(i)}">${s.t === 'mini' ? '⚡' : s.t === 'exp' ? '🧪' : k === 'c' ? '🎁' : k === 'f' ? '🏁' : ''}</b>`;
    }).join('');
    if (!me.dataset.on) { me.innerHTML = keeperSVG(S.equipped, { head: true, look: S.look }); me.dataset.on = '1'; }
    me.style.insetInlineStart = pos(L.step);
    drawPow();
  }
  function drawPow() {
    const el = $('#lvlPow'); if (!el || !L) return;
    const c = L.combo >= 2 ? `<span class="pw-combo">🔥${L.combo}</span>` : '', b = (L.boosts || []).map(x => `<span class="pw-b">${BOOST[x][0]}</span>`).join('');
    el.innerHTML = c + b; el.classList.toggle('on', !!(c || b));
  }
  /** תשובה נכונה בניסיון ראשון → הרצף עולה (בונוס מטבעות), וכל 3 ברצף = כוח למרוץ שבסוף הפרק */
  function comboHit(ok, el) {
    if (!L) return 0;
    if (!ok) { if (L.combo >= 2) { const c = $('#lvlPow .pw-combo'); if (c) c.classList.add('break'); } L.combo = 0; setTimeout(drawPow, 300); return 0; }
    L.combo = (L.combo || 0) + 1; L.starSet = L.starSet || new Set(); L.starSet.add(L.step);
    const bonus = L.combo >= 2 ? 5 * (Math.min(L.combo, 4) - 1) : 0;
    if (L.combo % 3 === 0 && !L.lvl.bonus && !L.replay) {
      const kinds = Object.keys(BOOST), kind = kinds[(L.boosts || []).length % kinds.length];
      L.boosts = [...(L.boosts || []), kind];
      setTimeout(() => toast({ e: BOOST[kind][0], name: `${tx('כֹּחַ לַמֵּרוֹץ:')} ${tx(BOOST[kind][1])}` }, `${tx('רֶצֶף')} ${L.combo}! 🔥`), 1250);
    }
    drawPow(); const c = $('#lvlPow .pw-combo'); if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    return bonus;
  }
  function askLeave() {
    overlay(`${icon('book', 'bigico')}<h2 class="display" style="font-size:28px">${tx('לָצֵאת מֵהַדַּף?')}</h2>
      <p class="story" style="font-size:22px">${tx('אֵין בְּעָיָה! שָׁמַרְתִּי אֶת הַמָּקוֹם – בַּפַּעַם הַבָּאָה תַּמְשִׁיךְ מֵהָעַמּוּד שֶׁעָצַרְתָּ בּוֹ.')}</p>
      <div class="row" style="justify-content:center"><button class="btn go" id="lvStay">${tx('לְהַמְשִׁיךְ')}</button><button class="btn ghost" id="lvLeave">${tx('לָצֵאת')}</button></div>`);
    $('#lvStay').onclick = closeOverlay;
    $('#lvLeave').onclick = () => { closeOverlay(); dStop(); audio.ambience(null); if (L && L.lvl.bonus) { shopTab = 'bonus'; showShop(); } else if (L && L.drama) showHub(); else showMap(L ? L.world : mapWorld); };
  }
  /* 🐣 בגן לא קוראים – הטיפים מדברים על הקשבה */
  const TIPS_KID = { read: 'תַּקְשִׁיב לַסִּפּוּר, וְאָז גַּע בַּכַּפְתּוֹר הַיָּרֹק לְמַטָּה.', find: '', order: '', number: '', write: '', choice: 'גַּע בַּתְּשׁוּבָה הַנְּכוֹנָה.' };
  function tipHTML(type) {
    if (!TIPS[type] || (S.tips || {})[type]) return '';
    S.tips = { ...(S.tips || {}), [type]: true }; save();
    const t = KIDS() && TIPS_KID[type] !== undefined ? TIPS_KID[type] : TIPS[type]; if (!t) return '';
    return `<div class="tip"><img src="/guide/yuval.jpg" alt=""><span>${tx(t)}</span></div>`;
  }
  /* 💻 דף קריאה במחשב נייד: התמונה משמאל והטקסט מימין, והכול נכנס במסך בלי גלילה (הגופן מוקטן רק כמה שצריך) */
  const wideRead = () => typeof matchMedia === 'function' && matchMedia('(min-width: 900px) and (min-aspect-ratio: 5/4)').matches;
  function readLayout() {
    const pn = app.querySelector(':scope > .panel'); if (!pn || !wideRead() || !pn.querySelector(':scope > .scene')) return;
    const pic = document.createElement('div'), col = document.createElement('div'); pic.className = 'readpic'; col.className = 'readcol';
    [...pn.children].forEach(c => (c.classList.contains('scene') || c.classList.contains('guide') ? pic : col).appendChild(c));
    pn.classList.add('readpg'); pn.append(col, pic);
    fitRead();
  }
  function fitRead() {
    const pn = app.querySelector('.panel.readpg'), st = pn && pn.querySelector('.story'); if (!st) return;
    const bar = $('#actionbar .ab'), limit = () => (bar && bar.offsetHeight ? bar.getBoundingClientRect().top : innerHeight) - 12;
    st.classList.add('measure');   // גם שורות שעוד לא נחשפו (קריאה שורה־שורה) נכנסות לחישוב
    let fs = KIDS() ? 27 : kgEl.classList.contains('bigread') ? 31 : 29; const min = KIDS() ? 20 : 21;
    st.style.fontSize = fs + 'px';
    while (fs > min && pn.getBoundingClientRect().bottom > limit()) { fs--; st.style.fontSize = fs + 'px'; }
    st.classList.remove('measure');
  }
  const frame = (inner, tipType, actions = '') => {
    app.innerHTML = `<div class="panel">${tipType ? tipHTML(tipType) : ''}${inner}</div>`;
    setProg(L.step / L.lvl.steps.length * 100); setActions(backBtn() + actions); bindBack(); drawJourney(); window.scrollTo(0, 0);
  };
  /* ---- ↩️ חזרה לדף הקודם: אפשר לחזור לקרוא (גם מתוך שאלה). קדימה – משימות שכבר נפתרו מדלגים עליהן ---- */
  const isPage = st => !!st && (st.t === 'read' || st.t === 'scene');
  const prevRead = i => { for (let j = i - 1; j >= 0; j--) if (isPage(L.lvl.steps[j])) return j; return -1; };
  const backBtn = () => (L && screen === 'level' && prevRead(L.step) >= 0 ? `<button class="btn ghost back" id="lvBack" title="${tx('חֲזָרָה')}">${icon('next')}<span>${tx('חֲזָרָה')}</span></button>` : '');
  function bindBack() { const b = $('#lvBack'); if (b) b.onclick = () => { const j = prevRead(L.step); if (j < 0) return; stopSpeak(); sound('page'); L.step = j; renderStep(); }; }
  /** "הַבָּא" אחרי השהיה – רק אם הילד עדיין באותו צעד (לא יצא, לא חזר אחורה) */
  const nextLater = ms => { const tok = kgTok; setTimeout(() => { if (!destroyed && tok === kgTok && screen === 'level') next(); }, ms); };
  function next() {
    L.doneSet = L.doneSet || new Set(); L.doneSet.add(L.step); L.step++;
    while (L.step < (L.maxStep || 0) && L.doneSet.has(L.step) && !isPage(L.lvl.steps[L.step])) L.step++;   // אחרי חזרה: לא פותרים שוב מה שכבר נפתר
    if (L.step >= L.lvl.steps.length) finishLevel(); else renderStep();
  }
  const rereadBtn = () => L.lastRead ? `<button class="btn ghost" id="reread">${icon('book')} ${tx('לִקְרֹא שׁוּב')}</button>` : '';
  function bindReread() {
    const b = $('#reread'); if (!b) return;
    b.onclick = () => {
      overlay(`<div class="story" style="text-align:right">${L.lastRead.map(l => `<p>${tx(l)}</p>`).join('')}</div>
        <div class="row" style="justify-content:center"><button class="btn go" id="ovClose">${tx('הֵבַנְתִּי')} ${icon('next')}</button></div>`);
      $('#ovClose').onclick = closeOverlay;
    };
  }

  /* ---- גלגל הצלה: טלפון לאבא. פעם אחת בכל סשן בחינם, אחר כך עולה מטבעות ---- */
  function touchSession() {
    const now = Date.now();
    if (!S.session || now - (S.session.last || 0) > 30 * 60000) S.session = { start: now, last: now, freeUsed: false };
    else S.session.last = now;
  }
  function lifelineCost() { touchSession(); return S.session.freeUsed ? C(SET.lifelineCost || 0) : 0; }
  function lifelineBtn() {
    ensureToday();
    const left = SET.lifelinesPerDay - S.today.lifelines, cost = lifelineCost();
    if (left <= 0) return `<button class="btn ghost phone" id="phone" disabled>${icon('phone')} ${tx('נִגְמְרוּ הַשִּׂיחוֹת לְהַיּוֹם')}</button>`;
    const price = cost ? `<small class="cost">${cost}${icon('coin')}</small>` : `<small class="free">${tx('חִנָּם')}</small>`;
    return `<button class="btn ghost phone" id="phone" ${cost > S.coins ? 'disabled' : ''}>${icon('phone')} ${tx('טֵלֵפוֹן לְ')}${helper()} ${price}</button>`;
  }
  function bindLifeline(s) { const b = $('#phone'); if (b) b.onclick = () => askLifeline(s); }
  function askLifeline(s) {
    const cost = lifelineCost();
    if (!cost) return phoneFriend(s, 0);
    overlay(`${icon('phone', 'bigico')}
      <p class="story" style="font-size:26px">${tx('בַּשִּׂיחָה הַחִנָּמִית כְּבָר הִשְׁתַּמַּשְׁתָּ.')}<br>${tx('שִׂיחָה נוֹסֶפֶת עוֹלָה')} ${cost} ${icon('coin')}</p>
      <div class="row" style="justify-content:center"><button class="btn gold" id="llPay">${tx('לְהִתְקַשֵּׁר')} · ${cost} ${icon('coin')}</button><button class="btn ghost" id="llNo">${tx('אֲנַסֶּה לְבַד')}</button></div>`);
    $('#llNo').onclick = closeOverlay;
    $('#llPay').onclick = () => phoneFriend(s, cost);
  }
  async function phoneFriend(s, cost) {
    ensureToday();
    if (S.today.lifelines >= SET.lifelinesPerDay || cost > S.coins) return;
    const correctText = s.t === 'choice' ? s.options[s.answer] : s.t === 'tf' ? (s.answer ? 'נכון' : 'לא נכון')
      : s.t === 'find' ? s.answer : s.t === 'order' ? s.words.join(' ') : s.t === 'number' ? String(s.answer)
      : s.t === 'timeline' ? s.items.join(' ← ') : s.t === 'balance' ? `במספר ${s.a.w * s.a.d / s.b.w}` : '';
    const payload = {
      level: L.lvl.id, levelTitle: plain(L.lvl.title), type: s.t, question: plain(s.q || ''),
      options: s.t === 'choice' ? s.options.map(plain) : s.t === 'tf' ? ['נכון', 'לא נכון'] : [],
      text: s.text ? plain(s.text) : '', correct: plain(correctText), story: (L.lastRead || []).map(l => plain(tx(l))),
      hint: plain(s.hint || ''),
    };
    const wasFree = !cost;
    const charge = () => { S.today.lifelines++; if (wasFree) S.session.freeUsed = true; else S.coins -= cost; save(); refreshBar(); };
    const refund = () => { S.today.lifelines--; if (wasFree) S.session.freeUsed = false; else S.coins += cost; save(); refreshBar(); };
    charge();
    let id; try { id = await store.createLifeline(payload); } catch (e) { refund(); closeOverlay(); return; }
    store.notify('lifeline', { question: payload.question, lifelineId: id });
    store.log('lifeline', { level: L.lvl.id, step: L.step, cost });
    sound('ring');
    let done = false, unsub = () => {}, to;
    const finish = () => { done = true; unsub(); clearTimeout(to); };
    overlay(`<div class="calling"><div class="phone-anim">${icon('phone')}</div>
      <h2 class="display" style="font-size:30px">${tx('מִתְקַשְּׁרִים לְ')}${helper()}...</h2>
      <p class="story" style="font-size:22px">${hv('שָׁלַחְנוּ לוֹ אֶת הַשְּׁאֵלָה. הוּא יַעֲנֶה עוֹד רֶגַע.', 'שָׁלַחְנוּ לָהּ אֶת הַשְּׁאֵלָה. הִיא תַּעֲנֶה עוֹד רֶגַע.')}</p>
      <div class="dots"><i></i><i></i><i></i></div></div>
      <div class="row" style="justify-content:center"><button class="btn ghost" id="llCancel">${tx('בִּטּוּל')}</button></div>`);
    $('#llCancel').onclick = () => { finish(); store.closeLifeline(id, 'cancelled'); refund(); closeOverlay(); const t = L.tries; renderStep(); L.tries = t; };
    unsub = store.watchLifeline(id, row => {
      if (done || row.status !== 'answered') return;
      finish(); sound('ok');
      const ans = SET.nikud ? (row.answer_nikud || row.answer) : maleHe(row.answer_nikud || row.answer);
      overlay(`<div class="letter"><div class="letter-head">${icon('phone')} ${helper()} ${hv('אוֹמֵר:', 'אוֹמֶרֶת:')}</div>
        <div class="story letter-body">${esc(ans)}</div></div>
        <div class="row" style="justify-content:center"><button class="btn go" id="llOk">${tx('תּוֹדָה!')} ${icon('next')}</button></div>`);
      $('#llOk').onclick = () => { closeOverlay(); const t = L.tries; renderStep(); L.tries = Math.max(1, t); };
    });
    to = setTimeout(() => {
      if (done) return;
      finish(); store.closeLifeline(id, 'expired'); refund();
      overlay(`${icon('phone', 'bigico')}<p class="story" style="font-size:24px">${helper()} ${hv('עָסוּק', 'עֲסוּקָה')} ${tx('כָּרֶגַע, אָז הַשִּׂיחָה לֹא נֶחְשֶׁבֶת.')}<br>${tx('הִנֵּה רֶמֶז מִיּוּבַל:')}</p>
        <div class="hint">${icon('bulb')}<span>${tx(s.hint || 'תִּקְרָא שׁוּב לְאַט, מִלָּה אַחֲרֵי מִלָּה.')}</span></div>
        <div class="row" style="justify-content:center"><button class="btn go" id="llOk">${tx('הֵבַנְתִּי')}</button></div>`);
      $('#llOk').onclick = () => { closeOverlay(); const t = L.tries; renderStep(); L.tries = Math.max(1, t); };
    }, SET.lifelineTimeoutSec * 1000);
    timers.push(to);
  }

  /* 🧠 פרופיל למידה: כל שינוי נרשם להורה, ושינוי לטובה – גם חגיגה קטנה לילד */
  const PRAISE_ADAPT = { 'read-page': ['📖', 'קוֹרֵא מַהֵר! מֵעַכְשָׁו – עַמּוּד שָׁלֵם'], 'math-3': ['🧮', 'אַלּוּף חֶשְׁבּוֹן! הָאֶתְגָּרִים עוֹלִים רָמָה'], 'write-up': ['✍️', 'כּוֹתֵב כְּמוֹ סוֹפֵר!'], 'comp-3': ['🧠', 'מֵבִין כָּל מִלָּה!'], 'run-up': ['⚡', 'עָלִיתָ רָמָה בַּמֵּרוֹץ!'] };
  function adapted(ch) {
    if (!ch) return; save(); store.log('adapt', ch); kgEl.classList.toggle('bigread', bigFont(S.skill));
    const pr2 = PRAISE_ADAPT[ch.what]; if (pr2) setTimeout(() => toast({ e: pr2[0], name: pr2[1] }, 'כָּל הַכָּבוֹד!'), 900);
  }
  function correct(el, base = 10) {
    if (L.okTok === kgTok) return; L.okTok = kgTok;   // לחיצה כפולה על התשובה הנכונה – לא מדלגת על המשימה הבאה
    sound('ok'); S.tasks++; const first = L.tries === 0; if (first) S.firstTry++;
    const cur = L.lvl.steps[L.step]; if (cur && CAT[cur.t]) adapted(noteAnswer(S.skill, CAT[cur.t], first));
    if (cur && cur.times && !L.replay) noteFact(timesState(S), cur.times.a, cur.times.b, first);
    if (cur && cur.topic && !L.replay) noteMath(currState(S), cur.topic, first);
    if (cur) { noteTopic('lingStat', cur.ling, first); noteTopic('dimStat', cur.dim, first); if (cur.ling) store.log('ling', { topic: cur.ling, first, level: L.lvl.id }); }
    const bonus = comboHit(first, el), n = earn((first ? base : Math.ceil(base / 2)) + bonus);
    addCoins(n, el);
    const rl = S.tutorialDone ? roadState().left : 9;
    showSheet('good', L.combo >= 2 ? `🔥 ${tx('רֶצֶף')} ${L.combo}!` : tx(pick(PRAISE)), gain(n) + (rl <= 3 ? ` <span class="road-near">🏁 ${rl ? leftTasks(rl) + ' ' + tx('לַפְּרָס!') : tx('הִגַּעְתָּ לַפְּרָס!')}</span>` : ''), 1150);
    nextLater(1050);
  }
  /** טעות: בפעם הראשונה – רמז ועוד ניסיון אחד בלבד. בפעם השנייה – מראים את התשובה הנכונה וממשיכים (בלי "ללחוץ עד שיוצא נכון").
      reveal() מסמן את התשובה הנכונה ומחזיר את הטקסט שלה. בלי reveal (למשל הקלדת שם) – אפשר לנסות כמה שרוצים */
  function wrong(el, hint, reveal) {
    sound('bad'); L.tries++; L.mistakes++; shake(el); comboHit(false); if (reveal || hint) loseCoin(el);
    try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
    if (reveal && L.tries >= 2) { giveUp(reveal); return true; }
    showSheet('bad', tx(pick(RETRY)), hint ? `${tx('הִנֵּה רֶמֶז קָטָן')} 💡 ${tx('וְעוֹד נִסָּיוֹן אֶחָד')}` : reveal ? tx('יֵשׁ לְךָ עוֹד נִסָּיוֹן אֶחָד') : '', 1800);
    const fb = $('#fb'); $('#hintbox')?.remove();
    if (hint && fb) fb.insertAdjacentHTML('afterend', `<div class="hint" id="hintbox">${icon('bulb')}<span>${tx(hint)}</span></div>`);
    return false;
  }
  function giveUp(reveal) {
    if (L.okTok === kgTok) return; L.okTok = kgTok;
    S.tasks++; const cur = L.lvl.steps[L.step];
    if (cur && CAT[cur.t]) adapted(noteAnswer(S.skill, CAT[cur.t], false));
    if (cur && cur.times && !L.replay) noteFact(timesState(S), cur.times.a, cur.times.b, false);
    if (cur && cur.topic && !L.replay) noteMath(currState(S), cur.topic, false);
    if (cur) { noteTopic('lingStat', cur.ling, false); noteTopic('dimStat', cur.dim, false); if (cur.ling) store.log('ling', { topic: cur.ling, first: false, level: L.lvl.id }); }
    $('#hintbox')?.remove();
    const ans = reveal(); app.querySelectorAll('.opt, .numpad button, .chip, .tl-card, .lv-pos button, .w').forEach(x => { x.disabled = true; x.style.pointerEvents = 'none'; });
    showSheet('bad', tx('לֹא נוֹרָא! זֹאת הַתְּשׁוּבָה הַנְּכוֹנָה:'), `<b>${ans != null ? tx(String(ans)) : ''}</b>`, 2900);
    nextLater(3000);
  }
  /** רמז אוטומטי כשאין רמז כתוב: לשאלה אמריקאית – מורידים עוד תשובה לא נכונה */
  function dropOne(answer) {
    const left = [...app.querySelectorAll('.opt:not([disabled])')].filter(x => +x.dataset.i !== answer);
    if (left.length < 2 || (S.skill.comp && S.skill.comp.lv === 3)) return 'תִּקְרָא שׁוּב אֶת הַשְּׁאֵלָה לְאַט. אֶפְשָׁר גַּם לַחֲזֹר לַדַּף.';
    const b = pick(left); b.disabled = true; b.classList.add('out');
    return 'הוֹרַדְתִּי עוֹד תְּשׁוּבָה אַחַת שֶׁלֹּא נְכוֹנָה. תַּחְשֹׁב שׁוּב!';
  }

  /** 🧩 שאלה חדשה מתוך הסיפור עצמו: משפט מהדף עם מילה חסרה, ו־3 מילים מאותו דף לבחירה */
  const heCore = w => w.replace(/^[^\u05D0-\u05EA\u0591-\u05C7]+|[^\u05D0-\u05EA\u0591-\u05C7]+$/g, '');
  const hePlain = w => w.replace(/[\u0591-\u05C7]/g, '');
  /** 📖 תואר הקורא – עולה עם כל מילה שקורא לבד */
  const READER_TITLES = [[0, 'קוֹרֵא מַתְחִיל'], [500, 'קוֹרֵא אַמִּיץ'], [1500, 'קוֹרֵא נִלְהָב'], [3000, 'תּוֹלַעַת סְפָרִים'], [6000, 'אַלּוּף הַקְּרִיאָה'], [10000, 'אַגָּדַת הַקְּרִיאָה']];
  const readerTitle = () => { const w = S.soloWords || 0; let t = READER_TITLES[0][1]; for (const [m, n] of READER_TITLES) if (w >= m) t = n; return t; };
  /** ⚡ משימה קצרה לפתיחת ההקראה: שאלה על מה שכבר קרא בפרק, או תרגיל חשבון מילולי קצר. הצלחה → onWin() */
  function readTask(onWin) {
    // משימה חדשה בכל פעם: לא שאלה שכבר הייתה בפרק (היא תחזור במרוץ), ולא משימה שכבר קיבל
    const used = L.rtUsed = L.rtUsed || new Set(), fresh = q => q && !used.has(plain(q.q));
    const reads = L.lvl.steps.slice(0, L.step + 1).filter(x => x.t === 'read');
    let task = null;
    if (Math.random() < .75 && reads.length) {   // השלמת מילה ממשפט שקרא (בדרך כלל)
      for (let k = 0; k < 6 && !task; k++) { const c = clozeQuestion(pick(reads).lines); if (fresh(c)) task = { kind: 'q', q: c.q, options: c.options, answer: c.answer }; }
    }
    for (let k = 0; k < 8 && !task; k++) { const pb = makeProblem(Math.max(2, Math.min(4, pr().level - 1)), true), t = pb.text ? { kind: 'n', q: pb.text, answer: pb.answer } : { kind: 'n', q: pb.eq + ' = ?', answer: pb.answer }; if (fresh(t) || k === 7) task = t; }
    used.add(plain(task.q));
    let tries = 0, val = '';
    const body = task.kind === 'q'
      ? `<div class="options">${task.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="ob">${LETTERS[i]}</span><span>${tx(o)}</span></button>`).join('')}</div>`
      : `<div class="numwrap"><div class="numdisplay" id="rtN"></div><div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="del" id="rtDel">${icon('backspace')}</button></div></div>
         <div class="row" style="justify-content:center"><button class="btn go" id="rtOk">${tx('בְּדִיקָה')}</button></div>`;
    overlay(`<div class="rtask"><div class="qlabel challenge">🔊 ${tx('רוֹצֶה הַקְרָאָה? קֹדֶם מְשִׂימָה קְטַנָּה!')}</div>
      <div class="question" style="font-size:22px">${tx(task.q)}</div>${body}<div class="feedback" id="rtFb"></div>
      <div class="row" style="justify-content:center"><button class="btn ghost" id="rtNo">${tx('אֶקְרָא לְבַד')} 💪</button></div></div>`);
    const win = () => { sound('ok'); closeOverlay(); showSheet('good', tx('מְצֻיָּן! הַהַקְרָאָה נִפְתְּחָה'), '🔊', 1300); onWin(); };
    const miss = el => { tries++; sound('bad'); shake(el); loseCoin(el); if (tries >= 2) { $('#rtFb').innerHTML = `<div class="hint">${icon('bulb')}<span>${tx('לֹא נוֹרָא! הַפַּעַם תְּנַסֶּה לִקְרֹא לְבַד – אַתָּה יָכוֹל!')}</span></div>`; setTimeout(closeOverlay, 1800); } };
    $('#rtNo').onclick = () => { sound('tap'); closeOverlay(); };
    if (task.kind === 'q') root.querySelectorAll('.rtask .opt').forEach(b => b.onclick = () => { if (+b.dataset.i === task.answer) { b.classList.add('right'); win(); } else { b.classList.add('wrong'); miss(b); } });
    else {
      const nd = $('#rtN'), upd = () => { nd.textContent = val; };
      root.querySelectorAll('.rtask .numpad button[data-n]').forEach(b => b.onclick = () => { if (val.length < 5) { val += b.dataset.n; upd(); } });
      $('#rtDel').onclick = () => { val = val.slice(0, -1); upd(); };
      $('#rtOk').onclick = () => { if (!val) return; if (+val === task.answer) win(); else { miss(nd); val = ''; upd(); } };
    }
  }
  function clozeQuestion(lines) {
    if (!lines || !lines.length) return null;
    const okWord = w => { const c = heCore(w); return c && !/[^\u05D0-\u05EA\u0591-\u05C7]/.test(c) && hePlain(c).length >= 3 && !w.includes('{'); };
    const all = [...new Set(lines.join(' ').split(/\s+/).filter(okWord).map(heCore))];
    const cands = lines.filter(l => !l.includes('{') && l.split(/\s+/).length >= 5);
    for (let tries = 0; tries < 8 && cands.length; tries++) {
      const line = pick(cands), toks = line.split(/\s+/), idx = toks.map((w, i) => i).filter(i => i > 0 && okWord(toks[i]));
      if (!idx.length) continue;
      const i = pick(idx), ans = heCore(toks[i]);
      const inLine = new Set(toks.map(w => hePlain(heCore(w))));   // מילים מאותו משפט לא יהיו מסיחים (שלא יתבלבל)
      const others = all.filter(w => hePlain(w) !== hePlain(ans) && !inLine.has(hePlain(w))).sort(() => Math.random() - .5).slice(0, 2);
      if (others.length < 2) continue;
      const blank = toks.map((w, k) => (k === i ? w.replace(ans, '____') : w)).join(' ');
      const options = [ans, ...others].sort(() => Math.random() - .5);
      return { t: 'choice', q: `אֵיזוֹ מִלָּה חֲסֵרָה בַּמִּשְׁפָּט מֵהַסִּפּוּר?<span class="cloze">${blank}</span>`, options, answer: options.indexOf(ans), isAlt: true, hint: 'חֲזֹר לַדַּף וְחַפֵּשׂ אֶת הַמִּשְׁפָּט.' };
    }
    return null;
  }
  /** שאלה אחרת על אותו פרק: שאלה שלא תיכנס למרוץ, ואם אין – מילה חסרה מהדף שקראת עכשיו */
  function altQuestion() {
    const race = L.lvl.steps.find(x => x.t === 'arena'), need = arenaQs(S.skill);
    if (race && race.quiz.length > Math.max(3, need)) {
      const k = race.quiz.findIndex(x => !x.tf), q = race.quiz.splice(k >= 0 ? k : race.quiz.length - 1, 1)[0];
      return q.tf ? { t: 'tf', q: q.q, answer: q.answer === 0, isAlt: true } : { t: 'choice', q: q.q, options: q.options, answer: q.answer, isAlt: true };
    }
    return clozeQuestion(L.lastRead);
  }
  const LETTERS = ['א', 'ב', 'ג', 'ד'];
  /* 🔤 ידע לשוני (תוכנית הלימודים של כיתה ג): לומדים את הלשון מתוך הסיפור שקוראים */
  const LING = { verb: 'פֹּעַל', adj: 'שֵׁם תֹּאַר', noun: 'שֵׁם עֶצֶם', time: 'מִלַּת זְמַן', pron: 'כִּנּוּי גּוּף', tense: 'זְמַן הַפֹּעַל', agree: 'הַתְאָמָה', plural: 'יָחִיד וְרַבִּים', root: 'שֹׁרֶשׁ', syn: 'מִלִּים דּוֹמוֹת', opp: 'הֲפָכִים', conn: 'מִלּוֹת קִשּׁוּר', punct: 'סִימָנֵי פִּסּוּק' };
  const lingTag = st => st && st.ling ? `<div class="qlabel ling">✍️ ${tx('יֶדַע לְשׁוֹנִי')} · ${tx(LING[st.ling] || '')}</div>` : '';
  /** סטטיסטיקה להורה: לכל נושא לשוני / ממד הבנה – כמה שאלות וכמה בניסיון ראשון */
  function noteTopic(key, id, first) { if (!id || L.replay) return; const m = (S[key] = S[key] || {}), r = (m[id] = m[id] || { n: 0, ok: 0 }); r.n++; if (first) r.ok++; }
  /** 🔊 כיתה א: מקריאים את השאלה ואת התשובות, ובפינת השאלה כפתור 🔊 לשמוע שוב */
  const EQ_WORDS = { '+': ' וְעוֹד ', '-': ' פָּחוֹת ', '−': ' פָּחוֹת ', '×': ' כָּפוּל ', '*': ' כָּפוּל ', '÷': ' חֶלְקִי ', ':': ' חֶלְקִי ', '=': ' שָׁוֶה ', '?': ' כַּמָּה ', '_': ' כַּמָּה ' };
  function earlyAsk(myStep, first) {
    if (!EARLY() || !L || L.step !== myStep || screen !== 'level' || destroyed) return;
    const q = app.querySelector('.question'), eq = app.querySelector('.eq');
    if (!q && !eq) return;
    if (first && q && !q.querySelector('.q-say')) { q.insertAdjacentHTML('afterbegin', `<button class="q-say" type="button" aria-label="🔊">🔊</button>`);
      q.querySelector('.q-say').onclick = e => { e.stopPropagation(); sound('tap'); earlyAsk(myStep, false); }; }
    const qt = q ? kT(q).replace(/🔊/g, '') : '';
    const et = eq ? eq.textContent.replace(/[+\-−×*÷:=?_]/g, c => EQ_WORDS[c]) : '';
    const opts = [...app.querySelectorAll('.options .opt')].map(b => kT(b.querySelector('span:last-child') || b)).filter(t => /[\u05D0-\u05EA0-9]/.test(t));
    const text = [qt, et].filter(Boolean).join('. ') + (opts.length ? '. ' + opts.join('. ') : '');
    if (/[\u05D0-\u05EA]/.test(text)) kNarrate(text);
  }
  const go = (id, label, cls = 'go', ic = 'next') => `<div class="grow"></div><button class="btn ${cls}" id="${id}">${label}${ic ? ' ' + icon(ic) : ''}</button>`;
  /* ================= 🎧 דרמה קולית: סצנה (שומעים), משימה (עוזרים לדמות), בחירה (מחליטים) ================= */
  const DRAMA_T = ['scene', 'mission', 'pick'];
  const VO_FACE = { n: '🎙️', boy: '👦', girl: '👧', woman: '👩', mom: '👩‍🦳', man: '🧔', old: '👴', villain: '🦹' };
  const dLine = l => (typeof l === 'string' ? { s: l, v: 'n' } : (l || {}));
  const FXU = k => `/api/sfx?k=${encodeURIComponent(k)}`;
  const dramaEps = () => (LEVELS.history || []).filter(l => l && l.drama && !l.locked);
  const dramaHeard = id => !!(S.drama || {})[id];
  const dramaToday = () => Object.values(S.drama || {}).filter(d => d === todayStr()).length;
  const dramaOpen = () => !!SET.noDailyLimit || dramaToday() < Math.max(1, +SET.dramaPerDay || 1);
  const dramaNext = () => dramaEps().find(l => !dramaHeard(l.id)) || null;
  const lvIdx = l => (LEVELS.history || []).indexOf(l);
  function dPre(l) {
    l = dLine(l); if (l.fx) { audio.preloadFx(FXU(l.fx)); return; }
    if (!l.s || !niceVoice || !player) return;
    const t = sayTxt(GIRL() ? femKid(l.s) : l.s); if (t) sayChunks(t).slice(0, 2).forEach(p => preload(ttsUrl(p, l.v)));
  }
  let dTok = 0, dOn = false;
  /** עוצר את הדרמה שמתנגנת עכשיו (רק אם יש) */
  function dStop() {
    dTok++; if (!dOn) return; dOn = false; kTok++;
    if (kAbort) { const f = kAbort; kAbort = null; f(); }
    try { if (player) { player.onended = player.onerror = null; player.pause(); } } catch (e) {}
    try { tts && tts.cancel(); } catch (e) {}
    kPlaying = false; root.querySelectorAll('.d-wave.on').forEach(w => w.classList.remove('on'));
  }
  /** מנגן שורות: קריין, דמויות (כל אחת בקול שלה) ואפקטים. מחזיר true אם הגיע לסוף בלי שהופסק */
  async function dPlay(lines, onLine) {
    dStop(); const tok = ++dTok; dOn = true;
    for (let i = 0; i < lines.length; i++) {
      if (tok !== dTok || destroyed) return false;
      const l = dLine(lines[i]);
      for (let j = i + 1; j < Math.min(lines.length, i + 3); j++) dPre(lines[j]);
      if (onLine) try { onLine(i, l); } catch (e) {}
      if (l.fx) { await audio.fx(FXU(l.fx)); continue; }
      if (!l.s) continue;
      root.querySelectorAll('.d-wave').forEach(w => w.classList.add('on'));
      kLastAt = Date.now();
      const kt = await kSay(l.s, l.v || 'n', true);
      root.querySelectorAll('.d-wave').forEach(w => w.classList.remove('on'));
      if (tok !== dTok || kt !== kTok) return false;
      kLastAt = Date.now();
      await new Promise(r => setTimeout(r, 120));
    }
    if (tok === dTok) dOn = false;
    return tok === dTok;
  }
  const dWave = () => `<span class="d-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>`;
  const dWho = (v, w) => `<div class="d-who"><span class="d-face">${VO_FACE[v] || '🎙️'}</span>${w ? `<b>${tx(w)}</b>` : ''}${dWave()}</div>`;
  const subLine = (l, i) => { l = dLine(l); return l.s ? `<p data-i="${i}" class="${l.v && l.v !== 'n' ? 'who' : ''}">${l.w ? `<b>${VO_FACE[l.v] || ''} ${tx(l.w)}:</b> ` : ''}<span>${tx(l.s)}</span></p>` : ''; };
  function dHL(i, l) {
    app.querySelectorAll('.d-subs p').forEach(p => p.classList.toggle('speaking', +p.dataset.i === i));
    const spk = $('#dSpk'); if (spk && l && l.s) { spk.innerHTML = `<span>${VO_FACE[l.v || 'n'] || '🎙️'}</span>${l.w ? `<b>${tx(l.w)}</b>` : `<b>${tx(GUIDE.name)}</b>`}`; spk.classList.remove('pop'); void spk.offsetWidth; spk.classList.add('pop'); }
  }
  /** כפתור "הַמְשֵׁךְ" אחרי משימה/בחירה */
  function dCont() {
    setActions(backBtn() + go('nx', tx('הַמְשֵׁךְ'))); bindBack();
    const nx = $('#nx'); if (!nx) return; nx.classList.add('pulse');
    nx.onclick = () => { dStop(); sound('page'); next(); };
  }
  function renderScene(s) {
    const lines = (KIDS() && Array.isArray(s.kid) && s.kid.length) ? s.kid : (s.lines || []);
    L.readSet = L.readSet || new Set(); const again = L.readSet.has(L.step);
    L.lastRead = lines.map(l => dLine(l).s).filter(Boolean);
    const subsOn = S.subs !== undefined ? !!S.subs : !KIDS();
    const sc = scene(s.scene || L.lvl.scene, { cabin: L.lvl.cabin, ...s });
    frame(`<div class="scene dscene">${sc}${s.pic ? `<div class="sticker">${s.pic}</div>` : ''}
        <div class="d-onair">${dWave()}<b>🎧 ${tx(L.lvl.title || '')}</b></div><div class="d-speaker" id="dSpk"></div></div>
      <div class="d-subs ${subsOn ? '' : 'off'}" id="dSubs">${lines.map(subLine).join('')}</div>`, null,
      `<button class="btn ghost" id="dRe" aria-label="🔊">🔊 <span class="lbl">${tx('שׁוּב')}</span></button><button class="btn ghost" id="dCC" aria-label="💬" title="${tx('כְּתוּבִיּוֹת')}">💬</button>${go('nx', tx('הַמְשֵׁךְ'))}`);
    if (s.amb) audio.ambience(FXU('amb_' + s.amb));
    const nx = $('#nx'), myStep = L.step;
    const ready = () => { if (!nx.isConnected || L.step !== myStep) return; nx.disabled = false; nx.classList.add('pulse'); };
    nx.disabled = !again;
    const total = lines.reduce((a, l) => { l = dLine(l); return a + (l.fx ? 2600 : l.s ? 1100 + bare(l.s).length * 120 : 0); }, 0);
    const safety = setTimeout(ready, again ? 0 : Math.min(total + 9000, 90000));
    const run = () => dPlay(lines, dHL).then(ok => { if (ok) { clearTimeout(safety); ready(); } });
    run();
    $('#dRe').onclick = () => { sound('tap'); run(); };
    $('#dCC').onclick = () => { const off = $('#dSubs').classList.toggle('off'); S.subs = !off; save(); sound('tap'); };
    nx.onclick = () => { clearTimeout(safety); dStop(); if (!again && !L.replay) addCoins(earn(2), nx); L.readSet.add(L.step); sound('page'); next(); };
  }
  /** משפט פתיחה של "כל הכבוד" לא מתאים אחרי שראינו את התשובה – מורידים אותו */
  const dropPraise = t => { const m = String(t || '').match(/^([^!.]{1,40})!\s*(.+)$/); return m && m[1].trim().split(/\s+/).length <= 3 ? m[2] : t; };
  function renderMission(s) {
    const K = !!(KIDS() && s.kid), m = K ? s.kid : s, myStep = L.step;
    const num = !K && !!s.num, opts = K ? (m.opts || []) : (m.options || []), ans = m.answer;
    const note = !K && s.note ? `<div class="d-note"><small>📜 ${tx('רַק אַתָּה יָכוֹל לִקְרֹא אֶת זֶה:')}</small><div class="d-note-t">${tx(s.note)}</div></div>` : '';
    const body = num ? `<div class="numwrap"><div class="numdisplay" id="nd"></div>
        <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="del" id="del">${icon('backspace')}</button></div></div>`
      : `<div class="options ${K ? 'd-kopts' : ''}">${opts.map((o, i) => K
        ? `<button class="opt kopt" data-i="${i}"><span class="ke">${o.e || ''}</span><span>${tx(o.w || '')}</span></button>`
        : `<button class="opt" data-i="${i}"><span class="ob">${LETTERS[i]}</span><span>${tx(o)}</span></button>`).join('')}</div>`;
    frame(`<div class="d-mission">${dWho(s.v, s.who)}<div class="d-ask">${tx(m.ask || '')}</div>${note}
      <div class="question">${tx(m.q || '')}</div>${body}<div class="feedback" id="fb"></div></div>`, null,
      `<button class="btn ghost" id="dRe" aria-label="🔊">🔊</button>${num ? go('ok', tx('בְּדִיקָה'), 'go', '') : ''}`);
    let done = false;
    const ansText = () => (num ? String(ans) : K ? ((opts[ans] || {}).w || '') : (opts[ans] || ''));
    const lock = () => app.querySelectorAll('.d-mission .opt, .d-mission .numpad button').forEach(b => { b.disabled = true; });
    const intro = [{ s: m.ask, v: s.v || 'n' }, ...(m.q ? [{ s: m.q }] : []), ...(K || EARLY() ? opts.map(o => ({ s: K ? o.w : o })) : [])].filter(x => x.s);
    dPlay(intro);
    $('#dRe').onclick = () => { sound('tap'); dPlay(intro); };
    const finish = (win, el) => {
      if (done) return; done = true; lock();
      S.tasks++; const first = win && L.tries === 0;
      if (win) { sound('ok'); if (first) S.firstTry++; const n = earn((first ? 12 : 6) + comboHit(first, el)); addCoins(n, el); kLastAt = Date.now();
        showSheet('good', L.combo >= 2 ? `🔥 ${tx('רֶצֶף')} ${L.combo}!` : tx(pick(PRAISE)), gain(n), 1500); }
      else { $('#hintbox')?.remove(); kLastAt = Date.now(); showSheet('bad', tx('לֹא נוֹרָא! זֹאת הַתְּשׁוּבָה:'), `<b>${tx(ansText())}</b>`, 2800); }
      if (!L.replay) noteTopic('dramaStat', s.skill || 'story', first);
      store.log('drama_mission', { level: L.lvl.id, skill: s.skill, win, tries: L.tries, kids: K });
      dCont();
      const okT = win ? m.ok : dropPraise(m.ok);
      setTimeout(() => { if (L && L.step === myStep && screen === 'level' && okT) dPlay([{ s: okT }]); }, win ? 700 : 1400);
    };
    const reveal = () => { if (num) { const nd = $('#nd'); if (nd) { nd.textContent = ans; nd.classList.add('good'); } } else app.querySelector(`.d-mission .opt[data-i="${ans}"]`)?.classList.add('right'); };
    const miss = el => {
      sound('bad'); L.tries++; L.mistakes++; shake(el); comboHit(false); loseCoin(el);
      try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
      if (L.tries >= 2) { reveal(); finish(false, el); return; }
      kLastAt = Date.now(); showSheet('bad', tx(pick(RETRY)), tx('יֵשׁ לְךָ עוֹד נִסָּיוֹן אֶחָד'), 1800);
      const hint = K ? m.hint : s.hint; $('#hintbox')?.remove();
      if (hint) $('#fb')?.insertAdjacentHTML('afterend', `<div class="hint" id="hintbox">${icon('bulb')}<span>${tx(hint)}</span></div>`);
      dPlay([{ s: m.bad || 'אוֹי...' }, ...(hint && (K || s.skill !== 'read') ? [{ s: hint }] : [])]);
    };
    if (num) {
      let val = ''; const nd = $('#nd'), upd = () => { nd.textContent = val; };
      app.querySelectorAll('.numpad button[data-n]').forEach(b => b.onclick = () => { if (!done && val.length < 6) { val += b.dataset.n; upd(); sound('tap'); } });
      $('#del').onclick = () => { val = val.slice(0, -1); upd(); };
      $('#ok').onclick = () => { if (done || !val) return; if (+val === +ans) { nd.classList.add('good'); finish(true, nd); } else { val = ''; upd(); miss(nd); } };
      keyHandler = e => { if (screen !== 'level' || L.step !== myStep || overlayOpen() || done) return;
        if (/^\d$/.test(e.key) && val.length < 6) { val += e.key; upd(); } if (e.key === 'Backspace') { val = val.slice(0, -1); upd(); } if (e.key === 'Enter') $('#ok')?.click(); };
    } else app.querySelectorAll('.d-mission .opt').forEach(b => b.onclick = () => {
      if (done) return;
      if (+b.dataset.i === +ans) { b.classList.add('right'); finish(true, b); } else { b.classList.add('wrong'); b.disabled = true; miss(b); }
    });
  }
  function renderPick(s) {
    const K = !!(KIDS() && s.kid), m = K ? { ...s, ...s.kid } : s, myStep = L.step, opts = m.options || [];
    frame(`<div class="d-mission d-pick">${dWho(s.v, s.who)}<div class="d-ask">${tx(m.ask || '')}</div>
      <div class="qlabel">🤔 ${tx('אֵין תְּשׁוּבָה לֹא נְכוֹנָה – מָה אַתָּה הָיִיתָ עוֹשֶׂה?')}</div>
      <div class="options d-popts">${opts.map((o, i) => `<button class="opt popt" data-i="${i}"><span class="ke">${o.e || ''}</span><span>${tx(o.w || '')}</span></button>`).join('')}</div>
      <div class="d-subs" id="dSubs"></div></div>`, null, `<button class="btn ghost" id="dRe" aria-label="🔊">🔊</button>`);
    const intro = [{ s: m.ask, v: s.v || 'n' }, ...(VOICE() ? opts.map(o => ({ s: o.w })) : [])].filter(x => x.s);
    dPlay(intro); $('#dRe').onclick = () => { sound('tap'); dPlay(intro); };
    let done = false;
    app.querySelectorAll('.d-pick .popt').forEach(b => b.onclick = () => {
      if (done) return; done = true; const o = opts[+b.dataset.i] || {}, res = o.res || [];
      app.querySelectorAll('.d-pick .popt').forEach(x => { x.disabled = true; if (x !== b) x.classList.add('out'); }); b.classList.add('right');
      sound('pop'); if (!L.replay) addCoins(earn(4), b);
      S.picks = { ...(S.picks || {}), [L.lvl.id]: +b.dataset.i }; save(); store.log('drama_pick', { level: L.lvl.id, pick: +b.dataset.i });
      const subs = $('#dSubs'); if (subs) subs.innerHTML = res.map(subLine).join('');
      const safety = setTimeout(() => { if (L.step === myStep) dCont(); }, 4000 + res.length * 6000);
      dPlay(res, dHL).then(() => { clearTimeout(safety); if (L && L.step === myStep && screen === 'level') dCont(); });
    });
  }
  /** "פֶּרֶק חָדָשׁ אֶחָד בְּכָל יוֹם" – ובינתיים אפשר לשמוע שוב, או לבנות בעיר */
  function dramaTomorrow(base) {
    const heard = dramaEps().filter(l => dramaHeard(l.id));
    overlay(`<div class="ep-tz"><div class="rc-tag">🌙 ${tx('פֶּרֶק חָדָשׁ אֶחָד בְּכָל יוֹם')}</div>
      <div class="tz-art">${scene(base.scene || 'library', { night: true })}</div>
      <p class="story tz-q">${tx('הַפֶּרֶק')} "${tx(base.title || '')}" ${tx('יִפָּתַח מָחָר. כְּמוֹ בְּפּוֹדְקָאסְט אֲמִתִּי – שָׁווֶה לְחַכּוֹת!')}</p>
      ${heard.length ? `<div class="d-eps">${heard.map(l => `<button class="chip" data-i="${lvIdx(l)}">🎧 ${tx(l.title || '')}</button>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center"><button class="btn go" id="dtHome">🏠 ${tx('הַבַּיְתָה')}</button></div></div>`);
    kSay(`הַפֶּרֶק הַבָּא יִפָּתַח מָחָר. ${heard.length ? 'אֶפְשָׁר לִשְׁמֹעַ שׁוּב פֶּרֶק שֶׁכְּבָר שָׁמַעְתָּ.' : ''}`, 'n', true);
    $('#dtHome').onclick = () => { closeOverlay(); showHub(); };
    root.querySelectorAll('.d-eps .chip').forEach(c => c.onclick = () => { closeOverlay(); sound('page'); playLevel('history', +c.dataset.i); });
  }
  function dramaTeaser() {
    const nx = dramaNext(), end = L.lvl.end, open = dramaOpen();
    if (!end) { showHub(); return; }
    overlay(`<div class="ep-tz"><div class="rc-tag">🎧 ${tx('הֶמְשֵׁךְ יָבוֹא...')}</div>
        <div class="tz-art">${scene((nx && nx.scene) || L.lvl.scene, { night: !open })}</div>
        <p class="story tz-q">${tx(end)}</p>
        ${nx ? `<div class="tz-next"><small>${tx(open ? 'בַּפֶּרֶק הַבָּא' : 'מָחָר, בַּפֶּרֶק הַבָּא')}</small><b>${tx(nx.title || '')}</b></div>` : ''}
        <div class="row" style="justify-content:center;flex-wrap:wrap">${nx && open ? `<button class="btn ghost" id="tzMap">🏠 ${tx('הַבַּיְתָה')}</button><button class="btn go big" id="tzGo">▶ ${tx('לַפֶּרֶק הַבָּא!')}</button>`
          : `<button class="btn go" id="tzMap">🏠 ${tx(nx ? 'מַמְשִׁיכִים מָחָר!' : 'הַבַּיְתָה')} ${nx ? '🌙' : ''}</button>`}</div></div>`);
    sound('magic');
    dPlay([{ s: end }, ...(nx ? [{ s: open ? `בַּפֶּרֶק הַבָּא: ${nx.title}.` : `הַפֶּרֶק הַבָּא, ${nx.title}, יִפָּתַח מָחָר.` }] : [])]);
    if ($('#tzGo')) $('#tzGo').onclick = () => { closeOverlay(); dStop(); sound('page'); skipRecap = nx.id; playLevel('history', lvIdx(nx)); };
    $('#tzMap').onclick = () => { closeOverlay(); dStop(); showHub(); };
  }

  /* ================= 🏠 הבית של הילד: דף הכניסה והיציאה. המספרים שלו, ובוחרים משחק ================= */
  let cityApi = null;
  const unmountCity = () => { if (cityApi) { try { cityApi.unmount(); } catch (e) {} cityApi = null; } };
  const hubSay = () => {
    const nx = dramaNext();
    return `שָׁלוֹם ${S.name || ''}! מָה נְשַׂחֵק הַיּוֹם? ${nx && dramaOpen() ? 'יֵשׁ פֶּרֶק חָדָשׁ בְּשׁוֹמְרֵי הַזְּמַן!' : ''} ${KIDS() ? 'גַּע בְּדֶלֶת כְּדֵי לִשְׁמֹעַ מָה יֵשׁ שָׁם, וְגַע שׁוּב כְּדֵי לְהִכָּנֵס.' : ''}`;
  };
  const CITY_ART = `<svg viewBox="0 0 120 80" class="door-city-svg" aria-hidden="true"><defs><linearGradient id="hcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#dff3ff"/></linearGradient></defs>
    <rect width="120" height="80" fill="url(#hcSky)"/><circle cx="98" cy="16" r="8" fill="#ffd94a"/><path d="M0 62 Q30 50 60 58 T120 54 V80 H0Z" fill="#6fd17a"/>
    <g><rect x="16" y="40" width="22" height="20" fill="#ffcf7a"/><path d="M13 42 L27 28 L41 42Z" fill="#ff6157"/><rect x="24" y="48" width="6" height="12" fill="#8a5a33"/></g>
    <g><rect x="48" y="34" width="26" height="26" fill="#fff3d6"/><path d="M45 36 L61 22 L77 36Z" fill="#4a9bff"/><rect x="52" y="40" width="6" height="6" fill="#8fd3ff"/><rect x="64" y="40" width="6" height="6" fill="#8fd3ff"/><rect x="58" y="50" width="6" height="10" fill="#8a5a33"/><rect x="66" y="22" width="4" height="10" fill="#9b8b7a"/><circle cx="68" cy="17" r="3" fill="#eee" opacity=".8"/></g>
    <g><rect x="84" y="44" width="20" height="16" fill="#e7d4ff"/><path d="M81 46 L94 34 L107 46Z" fill="#a06bff"/></g>
    <circle cx="44" cy="62" r="5" fill="#2fa84f"/><circle cx="80" cy="63" r="4" fill="#2fa84f"/></svg>`;
  /** 🏠 "הביתה" = דף הבית החדש (אחרי שפתח את הספר בפעם הראשונה). ילד חדש לגמרי – עדיין הבית של שומרי הזמן עם הסיור */
  function goHome(quiet) { if (S.done.includes('p1')) showHub(); else showWorlds(quiet); }
  function showHub(quiet) {
    closeOverlay(); dStop(); unmountCity(); screen = 'hub'; setTab(null); kgEl.classList.add('bare', 'onhub'); audio.music('lobby');
    ensureToday();
    const nx = dramaNext(), open = dramaOpen(), cap = +SET.dailyTicketCap || 3;
    const C0 = S.city || {}, cityNew = !C0.started && !C0.level;
    const museumN = (S.museum || []).length;
    const epPos = l => { const H = LEVELS.history || []; let i = H.indexOf(l), n = 1; while (i > 0 && !H[i].chapter) { i--; n++; } return { hero: (H[i] && H[i].chapter) || '', n }; };
    const nxp = nx ? epPos(nx) : null;
    const storySub = nx ? (open ? `${nxp.hero ? tx(nxp.hero) + ' · ' : ''}${tx('פֶּרֶק')} ${nxp.n}: ${tx(nx.title || '')}` : `${tx('פֶּרֶק חָדָשׁ מָחָר')} 🌙`) : tx('כָּל הַגִּבּוֹרִים מְחַכִּים בַּמַּפָּה');
    const showEn = SET.english !== false, epBtn = !!nx && S.done.includes('p1');
    app.innerHTML = `<div class="hub">
      <div class="hub-top">
        <button class="hub-me" id="hubMe" aria-label="${tx('הַשּׁוֹמֵר שֶׁלִּי')}"><span class="pav">${keeperSVG(S.equipped, { head: true, look: S.look })}</span>
          <span class="hub-hi"><small>${tx(greetWord())},</small><b>${esc(S.name || tx('שׁוֹמֵר'))}!</b></span></button>
        <div class="spacer"></div>
        <button class="iconbtn" id="hubHelp" aria-label="${tx('מָה זֶה מָה?')}" title="${tx('מָה זֶה מָה?')}">${icon('help')}</button>
        <button class="iconbtn" id="hubSound" aria-label="🔊"></button>
        <button class="iconbtn" id="hubGear" aria-label="${tx('תַּפְרִיט')}">${icon('gear')}</button>
      </div>
      <div class="hub-stats">
        <div class="hs coin"><span class="hs-i">${icon('coin')}</span><b>${S.coins}</b><small>${tx('מַטְבְּעוֹת')}</small></div>
        <button class="hs tk" id="hubTk"><span class="hs-i">${icon('ticket')}</span><b>${T.balance}</b><small>${tx('כַּרְטִיסִים')}</small></button>
        <button class="hs fire" id="hubStreak"><span class="hs-i">${icon('flame')}</span><b>${S.streak.count}</b><small>${tx('יָמִים בָּרֶצֶף')}</small></button>
        <button class="hs mus" id="hubMus"><span class="hs-i">🏛️</span><b>${museumN}</b><small>${tx('בַּמּוּזֵאוֹן')}</small></button>
      </div>
      <div class="hub-today"><span>${tx('הַיּוֹם:')}</span><span>${icon('ticket')} <b>${Math.min(S.today.tickets || 0, cap)}/${cap}</b></span><span>${icon('coin')} <b><bdi dir="ltr">+${S.today.coins || 0}</bdi></b></span></div>
      <div class="hub-doors">
        <div class="door-wrap">
        <button class="door door-story ${nx && open ? 'hot' : ''}" id="doorStory" data-say="${esc('שׁוֹמְרֵי הַזְּמַן. הַבַּיִת שֶׁל הַגִּבּוֹרִים וְהַסִּפּוּרִים')}">
          <div class="door-art">${scene((nx && nx.scene) || 'library', { night: !!nx && !open })}</div>
          ${nx && open ? `<span class="door-new">🎧 ${tx('חָדָשׁ!')}</span>` : ''}
          <div class="door-txt"><b class="door-name">${tx('שׁוֹמְרֵי הַזְּמַן')}</b><span class="door-sub">${storySub}</span></div>
        </button>
        ${epBtn ? `<button class="door-ep ${open ? 'hot' : ''}" id="doorEp" data-say="${esc(open ? `פֶּרֶק חָדָשׁ: ${nx.title}` : 'פֶּרֶק חָדָשׁ מָחָר')}">${open ? `🎧 ${tx('לַפֶּרֶק הַבָּא')}` : `🌙 ${tx('פֶּרֶק חָדָשׁ מָחָר')}`}</button>` : ''}
        </div>
        <button class="door door-city ${cityNew ? 'hot' : ''}" id="doorCity" data-say="${esc(cityNew ? 'עִיר מִשֶּׁלִּי. בּוֹנִים עִיר חֲדָשָׁה!' : 'עִיר מִשֶּׁלִּי. הַתּוֹשָׁבִים מְחַכִּים לְךָ')}">
          <div class="door-art">${CITY_ART}</div>
          ${cityNew ? `<span class="door-new">🏗️ ${tx('חָדָשׁ!')}</span>` : ''}
          <div class="door-txt"><b class="door-name">${tx('עִיר מִשֶּׁלִּי')}</b><span class="door-sub">${tx(cityNew ? 'בּוֹנִים עִיר מֵאֶפֶס' : 'הַתּוֹשָׁבִים מְחַכִּים לְךָ')}</span></div>
        </button>
      </div>
      <div class="hub-small">
        <button class="sdoor" id="doorPlay" data-say="חֲדַר הַמִּשְׂחָקִים"><span>🎮</span><b>${tx('חֲדַר הַמִּשְׂחָקִים')}</b></button>
        ${showEn ? `<button class="sdoor" id="doorEn" data-say="אַנְגְּלִית עִם דִּיאָנָה"><span>🇬🇧</span><b>${tx('אַנְגְּלִית')}</b></button>` : ''}
        ${SET.chess === false ? '' : `<button class="sdoor ${S.chess ? '' : 'new'}" id="doorChess" data-say="שַׁחְמָט. לוֹמְדִים וּמְשַׂחֲקִים">${S.chess ? '' : `<i class="sdoor-new">${tx('חָדָשׁ!')}</i>`}<span>♟️</span><b>${tx('שַׁחְמָט')}</b></button>`}
        <button class="sdoor" id="doorMap" data-say="כָּל הַגִּבּוֹרִים בַּמַּפָּה"><span>🗺️</span><b>${tx('כָּל הַגִּבּוֹרִים')}</b></button>
        <button class="sdoor" id="doorShop" data-say="הַחֲנוּת"><span>🛍️</span><b>${tx('חֲנוּת')}</b></button>
      </div>
      <button class="btn ghost hub-bye" id="hubBye">👋 ${tx('סִיַּמְתִּי לְהַיּוֹם')}</button>
    </div>`;
    const sIco = () => { const p = audio.prefs; $('#hubSound').innerHTML = icon(p.music ? 'music' : p.sfx ? 'soundOn' : 'mute'); };
    try { sIco(); } catch (e) { $('#hubSound').textContent = '🔊'; }
    $('#hubSound').onclick = () => { audio.cycle(); try { sIco(); } catch (e) {} sound('tap'); };
    $('#hubGear').onclick = askExit;
    $('#hubMe').onclick = () => { sound('tap'); showShop(); };
    $('#hubTk').onclick = () => { sound('tap'); showTickets(); };
    $('#hubStreak').onclick = () => { sound('tap'); showStreak(); };
    $('#hubMus').onclick = () => { sound('tap'); showMuseum(); };
    $('#hubBye').onclick = () => { sound('tap'); showDayEnd(); };
    $('#hubHelp').onclick = () => { sound('tap'); kSay(''); startTour('hub', false); };
    // 🐣 בגן: נגיעה ראשונה אומרת מה יש מאחורי הדלת, נגיעה שנייה נכנסת
    const door = (id, goFn) => { const b = $('#' + id); if (!b) return; b.onclick = () => {
      if (KIDS() && !b.classList.contains('armed')) { root.querySelectorAll('.hub .armed').forEach(x => x.classList.remove('armed')); b.classList.add('armed'); sound('tap'); kNarrate(b.dataset.say || ''); return; }
      sound('page'); goFn(); }; };
    door('doorStory', () => showWorlds());   // 📖 הדלת פותחת תמיד את הבית של שומרי הזמן
    door('doorEp', () => { if (nx && open) playLevel('history', lvIdx(nx)); else if (nx) dramaTomorrow(nx); });   // 🎧 קיצור דרך לפרק הבא
    door('doorCity', () => showCity());
    door('doorPlay', () => (KIDS() ? showKidsPractice() : showPractice()));
    door('doorEn', () => { tutorFrom = 'hub'; playTutor(); });
    door('doorMap', () => showMap(S.lastWorld && openWorlds().includes(S.lastWorld) ? S.lastWorld : mapWorld));   // 🗺️ כל הגיבורים = המפה
    door('doorChess', () => showChess());
    door('doorShop', () => showShop());
    const firstTour = !S.hubTour && !tour && !overlayOpen();
    if (KIDS() && !quiet && !firstTour) kNarrate(hubSay());
    if (!quiet) store.log('hub', { drama: nx ? nx.id : null });
    // 🧭 פעם ראשונה בבית הכללי: סיור "מָה זֶה מָה" (כמו בשומרי הזמן)
    if (firstTour) setTimeout(() => { if (screen === 'hub' && !tour && !overlayOpen() && !S.hubTour) startTour('hub', true); }, 450);
  }
  /** 🏛️ המוזיאון שלי: חפץ אמיתי מכל פרק של הדרמה */
  function showMuseum() {
    const all = dramaEps().filter(l => l.museum), have = new Set(S.museum || []);
    overlay(`<h2 class="display" style="margin:0 0 6px">🏛️ ${tx('הַמּוּזֵאוֹן שֶׁלִּי')}</h2>
      <p class="small" style="margin:0 0 12px">${tx('כָּל פֶּרֶק בַּסִּפּוּר הַקּוֹלִי מַשְׁאִיר לְךָ חֵפֶץ אֲמִתִּי מֵהַהִיסְטוֹרְיָה.')}</p>
      <div class="mus-grid">${all.map(l => have.has(l.id) ? `<button class="mus-it" data-id="${l.id}"><span class="e">${l.museum.e}</span><b>${tx(l.museum.name)}</b></button>`
        : `<div class="mus-it locked"><span class="e">❔</span><b>${tx(l.title || '')}</b></div>`).join('') || `<p>${tx('עוֹד אֵין פְּרִיטִים')}</p>`}</div>
      <div class="mus-fact" id="musFact"></div>
      <div class="row" style="justify-content:center"><button class="btn go" id="musOk">${tx('סְגִירָה')}</button></div>`);
    root.querySelectorAll('.mus-it[data-id]').forEach(b => b.onclick = () => { const l = all.find(x => x.id === b.dataset.id); if (!l) return; sound('tap');
      $('#musFact').innerHTML = `<b>${l.museum.e} ${tx(l.museum.name)}</b><span>${tx(l.museum.fact || '')}</span>`; kSay(`${l.museum.name}. ${l.museum.fact || ''}`, 'n', true); });
    $('#musOk').onclick = () => { dStop(); kSay(''); closeOverlay(); };
    if (KIDS()) kNarrate('הַמּוּזֵאוֹן שֶׁלְּךָ. גַּע בְּחֵפֶץ כְּדֵי לִשְׁמֹעַ עָלָיו.');
  }
  /** 👋 סוף היום: מה הרווחתי היום, ומה מחכה לי מחר */
  function showDayEnd() {
    ensureToday(); const nx = dramaNext(), t = S.today, cap = +SET.dailyTicketCap || 3;
    const tomorrow = [nx ? `🎧 ${tx('פֶּרֶק חָדָשׁ:')} ${tx(nx.title || '')}` : `📖 ${tx('גִּבּוֹר חָדָשׁ בַּמַּפָּה')}`, `🏙️ ${tx('הַתּוֹשָׁבִים בָּעִיר יְחַכּוּ לְךָ')}`, `🔥 ${tx('הָרֶצֶף שֶׁלְּךָ מַמְשִׁיךְ')}`];
    overlay(`<div class="dayend"><div class="rc-tag">🌙 ${tx('סִכּוּם הַיּוֹם')}</div>
      <div class="de-row"><div class="de-n">${icon('coin')}<b><bdi dir="ltr">+${t.coins || 0}</bdi></b><small>${tx('מַטְבְּעוֹת')}</small></div>
        <div class="de-n">${icon('ticket')}<b>${Math.min(t.tickets || 0, cap)}/${cap}</b><small>${tx('כַּרְטִיסִים')}</small></div>
        <div class="de-n">${icon('flame')}<b>${S.streak.count}</b><small>${tx('יָמִים בָּרֶצֶף')}</small></div></div>
      <h3>${tx('מָחָר מְחַכֶּה לְךָ:')}</h3><ul class="de-list">${tomorrow.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn ghost" id="deBack">${tx('עוֹד קְצָת')}</button><button class="btn go big" id="deBye">${tx('לְהִתְרָאוֹת מָחָר!')} 👋</button></div></div>`);
    sound('magic');
    kSay(`כׇּל הַכָּבוֹד! הַיּוֹם הִרְוַחְתָּ ${t.coins || 0} מַטְבְּעוֹת. ${nx ? `מָחָר מְחַכֶּה לְךָ פֶּרֶק חָדָשׁ: ${nx.title}.` : ''} לְהִתְרָאוֹת!`, 'n', true);
    store.log('day_end', { coins: t.coins || 0, tickets: t.tickets || 0, pages: t.pages || 0 });
    $('#deBack').onclick = () => { dStop(); closeOverlay(); };
    $('#deBye').onclick = () => {
      dStop(); closeOverlay(); store.flush?.(); screen = 'bye'; setTab(null); kgEl.classList.remove('onhub'); kgEl.classList.add('bare'); audio.music(null);
      app.innerHTML = `<div class="hub-byescreen"><div class="tz-art">${scene('library', { night: true })}</div><h2 class="display">${tx('לַיְלָה טוֹב,')} ${esc(S.name || '')}!</h2>
        <p class="story">${tx('הַסֵּפֶר שָׁמוּר, וְהָעִיר יְשֵׁנָה. נִפָּגֵשׁ מָחָר!')}</p><button class="btn ghost" id="byeBack">🏠 ${tx('חֲזָרָה')}</button></div>`;
      $('#byeBack').onclick = () => showHub();
    };
  }
  /** 🏙️ עיר משלי: משחק נפרד (lib/game/city.js). משותף רק: מטבעות וכרטיסים */
  async function showCity() {
    closeOverlay(); dStop(); unmountCity(); screen = 'city'; setTab(null); kgEl.classList.add('bare', 'citymode');
    app.innerHTML = `<div class="loading-page">🏗️<b>${tx('פּוֹתְחִים אֶת הָעִיר...')}</b><span class="dots big"><i></i><i></i><i></i></span></div>`;
    let mod;
    try { mod = await import('./city.js'); } catch (e) { console.error(e); app.innerHTML = `<div class="panel loading-page"><b>${tx('הָעִיר לֹא נִפְתְּחָה – אוּלַי אֵין אִינְטֶרְנֶט?')}</b><button class="btn go" id="cyRetry">${tx('לְנַסּוֹת שׁוּב')}</button></div>`; $('#cyRetry').onclick = showCity; return; }
    if (screen !== 'city' || destroyed) return;
    S.city = S.city || {};
    const host = {
      state: () => S.city, save,
      coins: () => S.coins,
      addCoins: n => { n = Math.round(+n || 0); if (n > 0) { addCoins(n); return true; } if (n < 0) { if (S.coins + n < 0) return false; S.coins += n; save(); refreshBar(); } return true; },
      ticket: reason => awardTickets(1, 'עיר: ' + (reason || '')),
      tickets: () => T.balance,
      say: t => kSay(t, 'n', true).then(() => {}),
      sfx: n => sound(n), music: n => audio.music(n),
      kids: KIDS(), grade: KIDS() ? 0 : (+(child && child.grade) || 3), girl: GIRL(), name: S.name || '', tx,
      jobsPerDay: Math.max(4, Math.min(15, +SET.cityJobs || 8)),
      mathLevel: () => KIDS() ? 1 : Math.max(1, Math.min(5, +pr().level || 3)),   // 🔢 הרמה האמיתית של הילד בחדר התרגול (1–5)
      home: () => { unmountCity(); kgEl.classList.remove('citymode'); showHub(); },
      log: (t, d) => store.log('city_' + t, d),
      paused: () => !!tour,   // 🧭 בזמן הסיור: העיר שותקת והיד נחה
      help: () => { if (!tour) startTour('city', false); },
    };
    const cityFirst = !S.cityTour;
    if (cityFirst) tour = { steps: [], i: 0, hold: 1 };   // שומרים מקום – כדי שהעיר לא תדבר לפני הסיור
    try { cityApi = mod.createCity(host); cityApi.mount(app); store.log('city_open', {}); }
    catch (e) { console.error(e); tour = null; app.innerHTML = `<div class="panel loading-page"><b>${tx('אוּפְּס, הָעִיר נִתְקְעָה')}</b><button class="btn go" id="cyHome">🏠</button></div>`; $('#cyHome').onclick = showHub; return; }
    if (cityFirst) setTimeout(() => { if (tour && tour.hold) tour = null; if (screen === 'city' && !destroyed && !S.cityTour && !startTour('city', true) && cityApi && cityApi.resume) cityApi.resume(); }, 500);
  }
  /** ♟️ בית הספר לשחמט – מודול נפרד (נטען רק כשנכנסים), אותו חוזה כמו העיר */
  async function showChess() {
    closeOverlay(); dStop(); unmountCity(); screen = 'chess'; setTab(null); kgEl.classList.add('bare', 'citymode');
    app.innerHTML = `<div class="loading-page">♟️<b>${tx('פּוֹתְחִים אֶת לוּחַ הַשַּׁחְמָט...')}</b><span class="dots big"><i></i><i></i><i></i></span></div>`;
    let mod;
    try { mod = await import('./chess.js'); } catch (e) { console.error(e); app.innerHTML = `<div class="panel loading-page"><b>${tx('הַשַּׁחְמָט לֹא נִפְתַּח – אוּלַי אֵין אִינְטֶרְנֶט?')}</b><button class="btn go" id="chHome">🏠</button></div>`; $('#chHome').onclick = showHub; return; }
    if (screen !== 'chess' || destroyed) return;
    S.chess = S.chess || {};
    const host = {
      state: () => S.chess, save,
      addCoins: n => { n = Math.round(+n || 0); if (n > 0) { addCoins(n); return true; } if (n < 0) { if (S.coins + n < 0) return false; S.coins += n; save(); refreshBar(); } return true; },
      ticket: reason => awardTickets(1, 'שחמט: ' + (reason || '')),
      say: t => kSay(t, 'n', true).then(() => {}),
      sfx: n => sound(n),
      kids: KIDS(), grade: KIDS() ? 0 : (+(child && child.grade) || 3), girl: GIRL(), name: S.name || '', tx,
      home: () => { unmountCity(); kgEl.classList.remove('citymode'); showHub(); },
      log: (t, d) => store.log('chess_' + t, d),
    };
    try { cityApi = mod.createChess(host); cityApi.mount(app); store.log('chess_open', {}); }
    catch (e) { console.error(e); app.innerHTML = `<div class="panel loading-page"><b>${tx('אוּפְּס, הַשַּׁחְמָט נִתְקַע')}</b><button class="btn go" id="chHome">🏠</button></div>`; $('#chHome').onclick = showHub; }
  }
  /* 🧠 מעבדת הטריקים / משחקי חשיבה (lib/game/brain.js) – אותו חוזה כמו השחמט. חוזרים לחדר האימונים */
  async function showBrain(mode, game) {
    const back = KIDS() ? showKidsPractice : showPractice;
    closeOverlay(); dStop(); unmountCity(); screen = 'brain'; setTab(null); kgEl.classList.remove('focus'); kgEl.classList.add('bare', 'citymode');
    app.innerHTML = `<div class="loading-page">🧠<b>${tx('פּוֹתְחִים...')}</b><span class="dots big"><i></i><i></i><i></i></span></div>`;
    let mod;
    try { mod = await import('./brain.js'); } catch (e) { console.error(e); app.innerHTML = `<div class="panel loading-page"><b>${tx('לֹא נִפְתַּח – אוּלַי אֵין אִינְטֶרְנֶט?')}</b><button class="btn go" id="bxHome">🏠</button></div>`; $('#bxHome').onclick = () => { kgEl.classList.remove('bare', 'citymode'); back(); }; return; }
    if (screen !== 'brain' || destroyed) return;
    S.brain = S.brain || {};
    const host = {
      state: () => S.brain, save,
      addCoins: n => { n = Math.round(+n || 0); if (n > 0) { addCoins(n); return true; } return true; },
      ticket: reason => awardTickets(1, reason || 'חשיבה'),
      say: t => kSay(t, 'n', true).then(() => {}),
      sfx: n => sound(n),
      kids: KIDS(), girl: GIRL(), name: S.name || '', tx,
      home: () => { unmountCity(); kgEl.classList.remove('bare', 'onhub', 'citymode'); back(); },
      log: (t, d) => store.log('brain_' + t, d),
    };
    try { cityApi = mod.createBrain(host, { mode, game }); cityApi.mount(app); store.log('brain_open', { mode, game: game || '' }); }
    catch (e) { console.error(e); app.innerHTML = `<div class="panel loading-page"><b>${tx('אוּפְּס, מַשֶּׁהוּ נִתְקַע')}</b><button class="btn go" id="bxHome">🏠</button></div>`; $('#bxHome').onclick = () => { unmountCity(); kgEl.classList.remove('bare', 'citymode'); back(); }; }
  }
  function renderStep() {
    const s = L.lvl.steps[L.step]; L.tries = 0; touchSession(); hideSheet(); keyHandler = null; dStop(); stopSpeak(); kgTok++; kInstrAt = Date.now(); kInstr = '';
    if (EARLY() && s.t !== 'read' && !DRAMA_T.includes(s.t)) { const my = L.step; setTimeout(() => earlyAsk(my, true), 450); }
    if (!L.lvl.bonus) { const reads = L.lvl.steps.slice(0, L.step + 1).filter(isPage).length; if (!S.resume || S.resume.id !== L.lvl.id || S.resume.reads !== reads) { S.resume = { id: L.lvl.id, reads, at: Date.now() }; save(); } }
    L.maxStep = Math.max(L.maxStep || 0, L.step);
    if (s.t === 'read') {
      L.lastRead = s.lines; L.readSet = L.readSet || new Set();
      const again = L.readSet.has(L.step);   // חזר לדף שכבר קרא – בלי מטבעות שוב, ובלי שורה-אחרי-שורה
      const sc = scene(s.scene || L.lvl.scene, { cabin: L.lvl.cabin, ...s });
      // קורא לאט? שורה אחרי שורה – פחות עומס, יותר ריכוז (המשחק עובר לעמוד שלם כשהקריאה משתפרת)
      const lineMode = !VOICE() && readMode(S.skill) === 'lines' && s.lines.length > 1 && !again; let shown = lineMode ? 1 : s.lines.length;
      const t0 = Date.now();
      // 💎 יהלום שמתחבא בציור (בערך בדף אחד מכל שלושה) – מי שמסתכל טוב מוצא
      const gold = Math.random() < GOLD_GEM_CHANCE;   // 🌟 לפעמים זה יהלום זהב נדיר – סבוב בגלגל
      const gem = !again && !L.replay && !L.lvl.free && Math.random() < .35 ? `<button class="gem ${gold ? 'gold' : ''}" id="gem" style="left:${Math.round(8 + Math.random() * 70)}%;top:${Math.round(18 + Math.random() * 55)}%" aria-label="💎">${gold ? '🌟' : '💎'}</button>` : '';
      const hd = L.hide && L.hide.at === L.step && !L.hide.got ? L.hide : null;
      if (hd) hd.seen = true;
      const ani = hd ? `<button class="peek" id="peek" style="left:${Math.round(6 + Math.random() * 80)}%" aria-label="🐾">${ANIMALS[hd.a][0]}</button>` : '';
      frame(`<div class="scene">${sc}${s.pic ? `<div class="sticker">${s.pic}</div>` : ''}${gem}${ani}</div>
        ${guideHTML()}${tipHTML('read')}<div class="story ${lineMode ? 'linemode' : ''}">${s.lines.map((l, i) => `<p class="${lineMode && i > 0 ? 'hide' : ''}" style="animation-delay:${lineMode ? 0 : i * 0.6}s">${tx(l)}</p>`).join('')}</div>`,
        // 🔊 הקראה בחינם – אבל "מרוויחים" אותה במשימה קצרה (תרגיל מילולי או שאלה על הפרק). מופיעה כל כמה דפים
        null, (ttsOn() && !VOICE() && ((L.paidRead || {})[L.step] || !readWait())
          ? `<button class="btn ghost" id="tts" title="${tx('הַקְרָאָה')}">${icon('soundOn')} <span class="lbl">${tx('הַקְרָאָה')}</span> ${(L.paidRead || {})[L.step] ? '' : `<small class="cost">⚡ ${tx('מְשִׂימָה')}</small>`}</button>` : '')
          + (ttsOn() && !VOICE() && !again && s.lines.length >= 2 ? `<button class="btn ghost" id="tog" title="${tx('נִקְרָא בְּיַחַד')}">👥 <span class="lbl">${tx('נִקְרָא בְּיַחַד')}</span></button>` : '') + go('nx', tx(lineMode ? 'הַשּׁוּרָה הַבָּאָה' : 'הַמְשֵׁךְ')));
      readLayout();
      if ($('#gem')) $('#gem').onclick = e => { const g = e.currentTarget; g.disabled = true; g.classList.add('got'); sound('coin'); L.gems = (L.gems || 0) + 1; setTimeout(() => g.remove(), 700);
        if (!g.classList.contains('gold')) { addCoins(earn(3), g); return; }
        const H = hiddenState(S); H.gold++; L.goldGems = (L.goldGems || 0) + 1; sound('magic');
        const spin = grantSpin('gold-gem'); if (!spin) addCoins(earn(10), g); save(); store.log('gold_gem', { spin });
        toast({ e: '🌟', name: spin ? 'סִבּוּב בְּגַלְגַּל הַמַּזָּל!' : `${plus(10)} מַטְבְּעוֹת` }, 'יַהֲלוֹם זָהָב!', true);
        kNarrate(spin ? 'וָואוּ! יַהֲלוֹם זָהָב! קִבַּלְתָּ סִבּוּב בְּגַלְגַּל הַמַּזָּל!' : 'וָואוּ! יַהֲלוֹם זָהָב!'); };
      if ($('#peek')) $('#peek').onclick = e => { const b = e.currentTarget, hd = L.hide; if (!hd || hd.got) return;
        hd.got = true; b.disabled = true; b.classList.add('got'); sound('magic'); confetti(25);
        const H = hiddenState(S), isNew = !H.found.includes(hd.a); if (isNew) H.found.push(hd.a);
        addCoins(earn(ANIMAL_COINS), b); save(); store.log('animal_found', { a: hd.a, n: H.found.length });
        const [ae, an] = ANIMALS[hd.a];
        toast({ e: ae, name: an }, isNew ? `חַיָּה חֲדָשָׁה לָאַלְבּוֹם! (${H.found.length}/${ANIMALS.length})` : 'מָצָאתָ!', true);
        kNarrate(`מָצָאתָ ${an}! ${isNew ? 'הוּא נִכְנָס לָאַלְבּוֹם שֶׁלְּךָ.' : ''}`);
        if (isNew && H.found.length % ANIMAL_SET === 0) setTimeout(() => { const spin = grantSpin('animals'); if (!spin) addCoins(20, $('#coinsPill'));
          toast({ e: '🐾', name: spin ? 'סִבּוּב בְּגַלְגַּל הַמַּזָּל!' : `${plus(20)} מַטְבְּעוֹת` }, `${H.found.length} חַיּוֹת בָּאַלְבּוֹם!`, true); }, 3100);
        setTimeout(() => b.remove(), 900); };
      // 👥 קריאה בתורות: יובל מקריא שורה, ואתה קורא את השורה הבאה בעצמך – וכן הלאה. בחינם (קוראים חצי עמוד)
      if ($('#tog')) $('#tog').onclick = () => {
        stopSpeak(); L.together = { ...(L.together || {}), [L.step]: true };
        app.querySelectorAll('.story p.hide').forEach(p => p.classList.remove('hide')); shown = s.lines.length; nx.innerHTML = `${tx('הַמְשֵׁךְ')} ${icon('next')}`;
        const ps = [...app.querySelectorAll('.story p')], myStep = L.step, tok = ++voiceTok;
        const turn = i => {
          if (tok !== voiceTok || L.step !== myStep || screen !== 'level') return;
          ps.forEach(p => { p.classList.remove('speaking', 'yourturn'); p.querySelector('.ytk')?.remove(); });
          if (i >= ps.length) { audio.duck(false); sound('star', 3); showSheet('good', tx('קְרִיאָה מְשֻׁתֶּפֶת נֶהְדֶּרֶת!'), '👥', 1300); return; }
          if (i % 2 === 0) {   // יובל מקריא
            ps[i].classList.add('speaking'); showAbove(ps[i]); audio.duck(true);
            if (s.lines[i + 2]) preload(`/api/tts?vv=${voiceVer}&t=${encodeURIComponent(s.lines[i + 2])}&n=${encodeURIComponent(S.name || '')}${NM(s.lines[i + 2])}`);   // השורה הבאה של יובל – מוכנה מראש
            getAudio(`/api/tts?vv=${voiceVer}&t=${encodeURIComponent(s.lines[i])}&n=${encodeURIComponent(S.name || '')}${NM(s.lines[i])}`).then(src => {
              if (tok !== voiceTok) return;
              player.onended = () => turn(i + 1); player.onerror = () => turn(i + 1); player.src = src; player.play().catch(() => turn(i + 1));
            }, () => turn(i + 1));
          } else {             // תורך!
            ps[i].classList.add('yourturn');
            ps[i].insertAdjacentHTML('beforeend', `<button class="ytk">🙋 ${tx('קָרָאתִי!')}</button>`); showAbove(ps[i]);
            ps[i].querySelector('.ytk').onclick = e => { e.stopPropagation(); sound('ok'); turn(i + 1); };
          }
        };
        sound('tap'); turn(0);
      };
      if ($('#tts')) $('#tts').onclick = () => {
        L.paidRead = L.paidRead || {};
        if (!L.paidRead[L.step]) {
          const myStep = L.step;
          readTask(() => {   // הצליח במשימה → ההקראה של הדף הזה נפתחת
            if (!L || L.step !== myStep || screen !== 'level') return;
            L.paidRead[myStep] = true; S.ttsWait = readEvery() - 1; save();
            store.log('read_aloud', { level: L.lvl.id, step: myStep, task: true });
            $('#tts')?.querySelector('small')?.remove();
            if (lineMode) { app.querySelectorAll('.story p.hide').forEach(p => p.classList.remove('hide')); shown = s.lines.length; nx.innerHTML = `${tx('הַמְשֵׁךְ')} ${icon('next')}`; }
            speakStory(s.lines);
          });
          return;
        }
        if ($('#tts').classList.contains('on')) { stopSpeak(); return; }
        if (lineMode) { app.querySelectorAll('.story p.hide').forEach(p => p.classList.remove('hide')); shown = s.lines.length; nx.innerHTML = `${tx('הַמְשֵׁךְ')} ${icon('next')}`; }
        speakStory(s.lines);
      };
      const nx = $('#nx'); nx.disabled = true; setTimeout(() => { if (nx) { nx.disabled = false; nx.classList.add('pulse'); } }, again ? 300 : lineMode ? 700 : 600 * s.lines.length + 300);
      if (VOICE()) {   // 🐣 הסיפור מוקרא, שורה אחרי שורה, והשורה מודגשת (גן וכיתה א)
        const myStep = L.step, ps = [...app.querySelectorAll('.story p')];
        const ab = $('#actionbar .ab'); if (ab && !$('#kRe')) { ab.insertAdjacentHTML('afterbegin', `<button class="btn ghost" id="kRe" aria-label="🔊">🔊</button>`); $('#kRe').onclick = () => { sound('tap'); (async () => { for (let i = 0; i < s.lines.length; i++) { if (L.step !== myStep) return; kPrefetch(s.lines[i + 1]); await kNarrate(s.lines[i]); } })(); }; }
        (async () => { for (let i = 0; i < s.lines.length; i++) { if (screen !== 'level' || L.step !== myStep) return; ps.forEach(p => p.classList.remove('speaking')); ps[i]?.classList.add('speaking'); kPrefetch(s.lines[i + 1], s.lines[i + 2]); if (i === s.lines.length - 2) { const nxS = L.lvl.steps[myStep + 1]; if (nxS && nxS.t === 'read' && nxS.lines) kPrefetch(nxS.lines[0]); } await kNarrate(s.lines[i]); } ps.forEach(p => p.classList.remove('speaking')); })();
      }
      nx.onclick = () => {
        if (shown < s.lines.length) {   // מצב שורה-אחרי-שורה: חושפים את השורה הבאה
          const p = app.querySelectorAll('.story p')[shown++]; p.classList.remove('hide'); p.classList.add('reveal-line'); sound('tap');
          requestAnimationFrame(() => showAbove(p));
          if (shown >= s.lines.length) nx.innerHTML = `${tx('הַמְשֵׁךְ')} ${icon('next')}`;
          nx.disabled = true; setTimeout(() => { nx.disabled = false; }, 450); return;
        }
        if (again) { sound('page'); next(); return; }
        if (KIDS()) { try { tts && tts.cancel(); } catch (e) {} kTok++; }
        L.readSet.add(L.step);
        if (!L.replay && !KIDS()) adapted(noteRead(S.skill, countWords(s.lines.join(' ')), (Date.now() - t0) / 1000));   // מודדים מהירות קריאה
        sound('page'); addCoins(L.replay ? 0 : earn(2), nx); feedOwl(countWords(s.lines.join(' ')));
        if (!(L.paidRead || {})[L.step] && S.ttsWait > 0) { S.ttsWait--; save(); }   // דף שנקרא לבד – מקרב את ההקראה הבאה
        if (!L.replay && !KIDS()) {   // 📖 קריאה עצמאית: עמוד שלם לבד = מלא, בתורות = חצי
          const w = countWords(s.lines.join(' ')), solo = !(L.paidRead || {})[L.step], half = (L.together || {})[L.step];
          if (solo) { L.solo = (L.solo || 0) + (half ? 0 : 1); S.soloPages = (S.soloPages || 0) + (half ? 0 : 1); const before = readerTitle(); S.soloWords = (S.soloWords || 0) + Math.round(half ? w / 2 : w); const after = readerTitle();
            if (after !== before) setTimeout(() => toast({ e: '📖', name: after }, 'תֹּאַר קְרִיאָה חָדָשׁ!'), 600); }
        }
        next();
      };
    }
    else if (s.t === 'scene') renderScene(s);
    else if (s.t === 'mission') renderMission(s);
    else if (s.t === 'pick') renderPick(s);
    else if (s.t === 'aluf') renderAluf(s);
    else if (s.t === 'chest') renderChest();
    else if (s.t === 'mini') renderMini(s);
    else if (s.t === 'kg') renderKG(s);
    else if (s.t === 'en') renderEn(s);
    else if (s.t === 'video') renderVideo(s);
    else if (s.t === 'exp') renderExp(s);
    else if (s.t === 'kq') renderKQ(s);
    else if (s.t === 'recap') {
      frame(`<div class="recap"><div class="rc-tag">📻 ${tx(s.first ? 'בָּעוֹנָה הַזֹּאת...' : 'בַּפֶּרֶק הַקּוֹדֵם...')}</div>${guideHTML(true)}<p class="story rc-text">${tx(s.text)}</p>
        <div class="rc-now">${tx('וְעַכְשָׁו – הַמְשֵׁךְ הַסִּפּוּר!')}</div></div>`, null, go('nx', `▶ ${tx('מַמְשִׁיכִים')}`, 'go', ''));
      const rcT = `${s.first ? 'בָּעוֹנָה הַזֹּאת.' : 'בַּפֶּרֶק הַקּוֹדֵם.'} ${s.text} וְעַכְשָׁו – הַמְשֵׁךְ הַסִּפּוּר!`;
      sound('magic'); if (L.drama) dPlay([{ s: rcT }]); else kNarrate(rcT);   // 🎧 בדרמה – כולם שומעים
      $('#nx').onclick = () => { dStop(); sound('page'); next(); };
    }
    else if (s.t === 'kname') {
      const nm = S.name || (child && child.name) || '';
      frame(`${guideHTML(true)}<div class="question" style="text-align:center"><div style="font-size:56px">👋</div><b style="font-size:44px">${nm ? esc(nm) : tx('שׁוֹמֵר זְמַן')}</b></div>`, null, go('nx', tx('זֶה אֲנִי!')));
      kNarrate(`נָעִים מְאוֹד${nm ? ', ' + nm : ''}! עַכְשָׁו אַתָּה שׁוֹמֵר זְמַן. בּוֹא נִבְנֶה אֶת הַדְּמוּת שֶׁלְּךָ!`);
      $('#nx').onclick = () => { sound('page'); next(); };
    }
    else if (s.t === 'kgrun') renderKGRun(s);
    else if (s.t === 'arena') { if (SET.endGame === 'arena') renderArena(s); else renderRun(s); }
    else if (s.t === 'choice' || s.t === 'tf') {
      const isTF = s.t === 'tf';
      const options = isTF ? ['נָכוֹן', 'לֹא נָכוֹן'] : s.options;
      const answer = isTF ? (s.answer ? 0 : 1) : s.answer;
      const order = isTF ? [0, 1] : options.map((_, i) => i).sort(() => Math.random() - .5);
      const preHint = !!s.hint && !KIDS() && S.skill.comp && S.skill.comp.lv === 1;
      const qHTML = (isTF ? `<div class="qlabel">${tx('נָכוֹן אוֹ לֹא נָכוֹן?')}</div><div>${tx(s.q)}</div>` : tx(s.q))
        + (s.mirror ? `<div class="mirror-card"><span class="mirror">${tx(s.mirror)}</span><small>🪞 ${tx(s.mirrorLabel || 'כְּתַב מַרְאָה – קוֹרְאִים מִשְּׂמֹאל לְיָמִין')}</small></div>` : '');
      frame(`${lingTag(s)}<div class="question">${qHTML}</div>
        <div class="options ${isTF ? 'tf' : options.length <= 4 && options.every(o => hePlain(String(o)).length <= 14) ? 'short' : ''}">${order.map((i, k) => `<button class="opt" data-i="${i}"><span class="ob">${isTF ? icon(i === 0 ? 'check' : 'cross') : LETTERS[k]}</span><span>${tx(options[i])}</span></button>`).join('')}</div>
        <div class="feedback" id="fb"></div>`, s.t, `${rereadBtn()}${preHint ? `<button class="btn ghost" id="preHint">${icon('bulb')} ${tx('רֶמֶז')}</button>` : ''}${lifelineBtn()}`);
      bindReread(); bindLifeline(s);
      // 📈 מי שהבנת הנקרא קשה לו כרגע – רמז זמין כבר לפני שעונים (בלי עונש)
      if (preHint) $('#preHint').onclick = () => { sound('tap'); $('#preHint').disabled = true; $('#hintbox')?.remove(); $('#fb').insertAdjacentHTML('afterend', `<div class="hint" id="hintbox">${icon('bulb')}<span>${tx(s.hint)}</span></div>`); };
      app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (+b.dataset.i === answer) { b.classList.add('right'); app.querySelectorAll('.opt').forEach(x => x.disabled = true); correct(b); }
        else {
          b.classList.add('wrong'); b.disabled = true;
          const reveal = () => { app.querySelector(`.opt[data-i="${answer}"]`)?.classList.add('right'); return options[answer]; };
          const left = app.querySelectorAll('.opt:not([disabled])').length;
          // נשארה רק תשובה אחת (נכון/לא נכון) → אין טעם "לנחש" אותה: שאלה אחרת על הסיפור היא הניסיון השני. אם אין – מראים את התשובה
          if (left <= 1 && L.tries === 0) {
            const alt = s.isAlt ? null : altQuestion();
            if (!alt) { L.tries = 1; wrong(b, null, reveal); return; }
            loseCoin(b);
            sound('bad'); L.tries++; L.mistakes++; shake(b); comboHit(false);
            app.querySelectorAll('.opt').forEach(x => x.disabled = true);
            setTimeout(() => { if (screen !== 'level' || L.lvl.steps[L.step] !== s) return;
              showSheet('bad', tx('לֹא נוֹרָא!'), tx('הִנֵּה שְׁאֵלָה אַחֶרֶת – זֶה הַנִּסָּיוֹן הַשֵּׁנִי'), 1500);
              L.lvl.steps[L.step] = alt; renderStep(); L.tries = 1; }, 1350);
            return;
          }
          wrong(b, L.tries === 0 ? (s.hint || dropOne(answer)) : null, reveal);
        }
      });
      keyHandler = e => { const k = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]; const b = k != null && app.querySelectorAll('.opt')[k]; if (b && !b.disabled && !overlayOpen()) b.click(); };
    }
    else if (s.t === 'find') {
      const words = s.text.split(/\s+/);
      frame(`${lingTag(s)}<div class="question">${tx(s.q)}</div>
        <div class="words">${words.map((w, i) => `<span class="w" data-i="${i}">${tx(w)}</span>`).join(' ')}</div>
        <div class="feedback" id="fb"></div>`, 'find', lifelineBtn());
      bindLifeline(s);
      app.querySelectorAll('.w').forEach(el => el.onclick = () => {
        if (norm(words[+el.dataset.i]) === norm(s.answer)) { el.classList.add('right'); correct(el); }
        else { el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 600);
          wrong(el, s.hint || `הַמִּלָּה מַתְחִילָה בָּאוֹת ${hePlain(heCore(s.answer)).charAt(0)}`, () => { app.querySelectorAll('.w').forEach((x, i) => { if (norm(words[i]) === norm(s.answer)) x.classList.add('right'); }); return s.answer; }); }
      });
    }
    else if (s.t === 'order') {
      let pool = s.words.map((w, i) => i).sort(() => Math.random() - .5);
      if (pool.every((v, i) => v === i)) pool.reverse();
      let built = [];
      const draw = () => {
        frame(`<div class="question">${tx(s.q)}</div>
          <div class="slot chips" id="built">${built.map((i, k) => `<button class="chip" data-k="${k}">${tx(s.words[i])}</button>`).join('')}</div>
          <div class="chips" id="pool">${pool.map((i, k) => `<button class="chip" data-k="${k}">${tx(s.words[i])}</button>`).join('')}</div>
          <div class="feedback" id="fb"></div>`, 'order', lifelineBtn());
        bindLifeline(s);
        $('#pool').querySelectorAll('.chip').forEach(c => c.onclick = () => { sound('page'); built.push(pool.splice(+c.dataset.k, 1)[0]); check(); });
        $('#built').querySelectorAll('.chip').forEach(c => c.onclick = () => { pool.push(built.splice(+c.dataset.k, 1)[0]); draw(); });
      };
      const check = () => {
        draw();
        if (pool.length === 0) {
          if (built.every((v, i) => v === i)) correct($('#built'));
          else {
            const out = wrong($('#built'), s.hint || `הַמִּלָּה הָרִאשׁוֹנָה הִיא: ${s.words[0]}`, () => { pool = []; built = s.words.map((_, i) => i); draw(); return s.words.join(' '); });
            if (!out) setTimeout(() => { pool = built.concat(pool); built = []; const h = $('#hintbox')?.outerHTML; draw(); if (h) $('#fb').insertAdjacentHTML('afterend', h); }, 900);
          }
        }
      };
      draw();
    }
    else if (s.t === 'number') {
      let val = '';
      frame(`${s.challenge ? `<div class="qlabel challenge">⚡ ${tx('אֶתְגַּר חֶשְׁבּוֹן')} <small>${tx('בּוֹנוּס!')}</small></div>` : ''}${s.drill ? `<div class="qlabel challenge">${s.topic && MT[s.topic] ? `📚 ${tx(MT[s.topic].name)}` : s.ord ? `➗ ${tx('סֵדֶר פְּעֻלּוֹת')}` : `✖️ ${tx('חֶשְׁבּוֹן מָהִיר')}`}</div>${s.eq ? `<div class="eq" dir="ltr">${s.eq}${s.eq.includes('?') ? '' : ' = ?'}</div>` : `<div class="question">${tx(s.q)}</div>`}` : `<div class="question">${tx(s.q)}</div>`}
        <div class="numwrap"><div class="numdisplay" id="nd"></div>
        <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="del" id="del">${icon('backspace')}</button></div></div>
        <div class="feedback" id="fb"></div>`, s.drill ? null : 'number', `${lifelineBtn()}${go('ok', tx('בְּדִיקָה'), 'go', '')}`);
      bindLifeline(s);
      const nd = $('#nd'), upd = () => nd.textContent = val;
      app.querySelectorAll('.numpad button[data-n]').forEach(b => b.onclick = () => { if (val.length < 7) { val += b.dataset.n; upd(); } });
      $('#del').onclick = () => { val = val.slice(0, -1); upd(); };
      $('#ok').onclick = () => { if (!val) return; if (+val === s.answer) { nd.classList.add('good'); correct(nd, s.challenge ? 15 : 10); } else { const v = +val; val = ''; upd(); wrong(nd, `${v > s.answer ? 'הַתְּשׁוּבָה קְטַנָּה יוֹתֵר' : 'הַתְּשׁוּבָה גְּדוֹלָה יוֹתֵר'} מִ־${v}.${s.hint ? ' ' + s.hint : ''}`, () => { val = String(s.answer); upd(); nd.classList.add('reveal'); return s.answer; }); } };
      keyHandler = e => {
        if (screen !== 'level' || L.lvl.steps[L.step] !== s || overlayOpen()) return;
        if (/^\d$/.test(e.key) && val.length < 7) { val += e.key; upd(); }
        if (e.key === 'Backspace') { val = val.slice(0, -1); upd(); }
        if (e.key === 'Enter') $('#ok')?.click();
      };
    }
    else if (s.t === 'predict') {
      // ניחוש: אין טעות. מנחשים מה יקרה – ואז מגלים
      frame(`<div class="qlabel">${icon('bulb')} ${tx('מָה אַתָּה חוֹשֵׁב?')}</div><div class="question">${tx(s.q)}</div>
        <div class="options">${s.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="ob">${LETTERS[i]}</span><span>${tx(o)}</span></button>`).join('')}</div>
        <div id="pred"></div>`, 'predict');
      app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const hit = +b.dataset.i === s.answer;
        app.querySelectorAll('.opt').forEach(x => x.disabled = true);
        app.querySelector(`.opt[data-i="${s.answer}"]`).classList.add('right'); if (!hit) b.classList.add('picked');
        sound(hit ? 'magic' : 'page'); addCoins(earn(hit ? 10 : 4), b);
        L.lastRead = (L.lastRead || []).concat(s.reveal || []); feedOwl(countWords((s.reveal || []).join(' ')));
        $('#pred').innerHTML = `<div class="reveal-box ${hit ? 'hit' : ''}"><b>${hit ? tx('נִחַשְׁתָּ נָכוֹן! יֵשׁ לְךָ חוּשׁ שֶׁל הִיסְטוֹרְיוֹן.') : tx('מַפְתִּיעַ, נָכוֹן? הִנֵּה מָה שֶׁקָּרָה בֶּאֱמֶת:')}</b>${(s.reveal || []).map((l, i) => `<p style="animation-delay:${.2 + i * .5}s">${tx(l)}</p>`).join('')}</div>`;
        setTimeout(() => $('#pred')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150);
        setActions(go('nx', tx('הַמְשֵׁךְ'))); $('#nx').onclick = () => { sound('page'); next(); };
      });
    }
    else if (s.t === 'myth') {
      // אמת או אגדה – ואחר כך ההסבר
      frame(`<div class="qlabel">${icon('scroll')} ${tx('אֱמֶת אוֹ אַגָּדָה?')}</div><div class="myth-card">${tx(s.q)}</div>
        <div class="options tf">
          <button class="opt" data-i="1"><span class="ob">${icon('check')}</span><span>${tx('אֱמֶת')}</span></button>
          <button class="opt" data-i="0"><span class="ob">${icon('book')}</span><span>${tx('אַגָּדָה')}</span></button></div><div id="pred"></div>`, 'myth');
      app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const ok = (b.dataset.i === '1') === !!s.answer;
        app.querySelectorAll('.opt').forEach(x => x.disabled = true);
        app.querySelector(`.opt[data-i="${s.answer ? 1 : 0}"]`).classList.add('right'); if (!ok) b.classList.add('wrong');
        S.tasks++;
        if (ok) { S.firstTry++; sound('ok'); const c = earn(10 + comboHit(true, b)); addCoins(c, b); showSheet('good', L.combo >= 2 ? `🔥 ${tx('רֶצֶף')} ${L.combo}!` : tx(pick(PRAISE)), gain(c), 1300); }
        else { sound('bad'); comboHit(false); loseCoin(b); showSheet('bad', tx('לֹא בְּדִיּוּק...'), tx('קְרָא אֶת הַהֶסְבֵּר'), 1500); }
        L.lastRead = (L.lastRead || []).concat(s.explain || []); feedOwl(countWords((s.explain || []).join(' ')));
        $('#pred').innerHTML = `<div class="reveal-box ${ok ? 'hit' : ''}"><b>${tx(s.answer ? 'זֶה אֱמֶת!' : 'זֹאת כַּנִּרְאֶה אַגָּדָה!')}</b>${(s.explain || []).map((l, i) => `<p style="animation-delay:${.2 + i * .5}s">${tx(l)}</p>`).join('')}</div>`;
        setTimeout(() => $('#pred')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150);
        setActions(go('nx', tx('הַמְשֵׁךְ'))); $('#nx').onclick = () => { sound('page'); next(); };
      });
    }
    else if (s.t === 'balance') {
      // המנוף של ארכימדס: איפה לשים את המשקולת כדי שהקרש יהיה ישר?
      const A = s.a, B = s.b, U = 27;
      let pos = 0;
      const draw = () => {
        const tq = B.w * pos - A.w * A.d, ang = pos ? Math.max(-13, Math.min(13, tq * 1.3)) : -13, xa = 200 - A.d * U, xb = 200 + pos * U;
        return `<svg class="lever" viewBox="0 0 400 220" aria-hidden="true">
          <path d="M20 206H380" stroke="#c9b07a" stroke-width="4" stroke-linecap="round"/>
          <g class="beam" style="transform:rotate(${ang}deg)">
            <rect x="24" y="132" width="352" height="14" rx="5" fill="#a8743f" stroke="#2b1838" stroke-width="3"/>
            ${[1, 2, 3, 4, 5, 6].map(k => `<path d="M${200 + k * U} 132v14M${200 - k * U} 132v14" stroke="#2b1838" stroke-width="1.5" opacity=".45"/><text x="${200 + k * U}" y="164" text-anchor="middle" font-size="13" font-weight="700" fill="#6b5a7b">${k}</text>`).join('')}
            <g transform="translate(${xa} 132)"><path d="M-26 0Q-30 -34 -6 -44Q22 -50 28 -22Q32 -4 26 0Z" fill="#9a8a7a" stroke="#2b1838" stroke-width="3"/><text x="0" y="-16" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${A.w}</text></g>
            ${pos ? `<g transform="translate(${xb} 132)"><rect x="-17" y="-34" width="34" height="34" rx="6" fill="#ffc928" stroke="#2b1838" stroke-width="3"/><text x="0" y="-10" text-anchor="middle" font-size="19" font-weight="800" fill="#2b1838">${B.w}</text></g>` : ''}
          </g>
          <path d="M200 146L176 206H224Z" fill="#7a5530" stroke="#2b1838" stroke-width="3" stroke-linejoin="round"/>
        </svg>`;
      };
      frame(`<div class="qlabel">${icon('practice')} ${tx('הַמָּנוֹף שֶׁל אַרְכִימֶדֶס')}</div><div class="question">${tx(s.q)}</div>
        <div id="lv">${draw()}</div>
        <div class="lv-label">${tx('בְּאֵיזֶה מִסְפָּר לָשִׂים אֶת הַמִּשְׁקֹלֶת הַצְּהֻבָּה?')}</div>
        <div class="lv-pos">${[1, 2, 3, 4, 5, 6].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>
        <div class="feedback" id="fb"></div>`, 'balance', lifelineBtn());
      bindLifeline(s);
      app.querySelectorAll('.lv-pos button').forEach(b => b.onclick = () => {
        pos = +b.dataset.k; app.querySelectorAll('.lv-pos button').forEach(x => x.classList.toggle('on', x === b));
        $('#lv').innerHTML = draw(); sound('tap');
        const ok = B.w * pos === A.w * A.d;
        setTimeout(() => {
          if (ok) { app.querySelectorAll('.lv-pos button').forEach(x => x.disabled = true); correct($('#lv'), 12); }
          else { const good = A.w * A.d / B.w; wrong($('#lv'), `${pos > good ? 'קָרוֹב יוֹתֵר לָאֶמְצַע' : 'רָחוֹק יוֹתֵר מֵהָאֶמְצַע'}.${s.hint ? ' ' + s.hint : ''}`, () => { pos = good; $('#lv').innerHTML = draw(); app.querySelectorAll('.lv-pos button').forEach(x => x.classList.toggle('on', +x.dataset.k === good)); return good; }); }
        }, 650);
      });
    }
    else if (s.t === 'timeline') {
      // ציר זמן: מסדרים משפטים לפי הסדר
      let pool = s.items.map((_, i) => i).sort(() => Math.random() - .5);
      if (pool.every((v, i) => v === i)) pool.reverse();
      let built = [];
      const draw = () => {
        frame(`<div class="question">${tx(s.q)}</div>
          <div class="tl-built" id="built">${s.items.map((_, k) => built[k] != null
            ? `<button class="tl-card set" data-k="${k}"><span class="tl-n">${k + 1}</span><span>${tx(s.items[built[k]])}</span></button>`
            : `<div class="tl-slot"><span class="tl-n">${k + 1}</span></div>`).join('')}</div>
          <div class="tl-pool" id="pool">${pool.map((i, k) => `<button class="tl-card" data-k="${k}"><span>${tx(s.items[i])}</span></button>`).join('')}</div>
          <div class="feedback" id="fb"></div>`, 'timeline', lifelineBtn());
        bindLifeline(s);
        $('#pool').querySelectorAll('.tl-card').forEach(c => c.onclick = () => { sound('tap'); built.push(pool.splice(+c.dataset.k, 1)[0]); check(); });
        $('#built').querySelectorAll('.tl-card').forEach(c => c.onclick = () => { pool.push(built.splice(+c.dataset.k, 1)[0]); draw(); });
      };
      const check = () => {
        draw();
        if (pool.length) return;
        if (built.every((v, i) => v === i)) correct($('#built'), 12);
        else {
          const out = wrong($('#built'), s.hint || `קֹדֶם כֹּל: ${s.items[0]}`, () => { pool = []; built = s.items.map((_, i) => i); draw(); return null; });
          if (!out) setTimeout(() => { pool = built.concat(pool); built = []; const h = $('#hintbox')?.outerHTML; draw(); if (h) $('#fb').insertAdjacentHTML('afterend', h); }, 1000);
        }
      };
      draw();
    }
    else if (s.t === 'avatar') { showCreator(() => { screen = 'level'; next(); }, askLeave); }
    else if (s.t === 'name') {
      frame(`${guideHTML(true)}<div class="question">${tx(s.q)}</div>
        <input type="text" id="nm" maxlength="20" value="" autocomplete="off" placeholder="${tx('הַשֵּׁם שֶׁלִּי...')}">
        <div class="feedback" id="fb"></div>`, null, go('ok', tx('זֶה אֲנִי!')));
      $('#nm').focus();
      $('#nm').onkeydown = e => { if (e.key === 'Enter') $('#ok').click(); };
      $('#ok').onclick = () => { const v = $('#nm').value.trim(); if (v.length < 2) { wrong($('#nm')); return; } S.name = v; save(); refreshBar(); correct($('#ok'), 10); };
    }
    else if (s.t === 'write') {
      frame(`<div class="question">${tx(s.q)}</div>
        <div class="chips" style="min-height:0;margin-bottom:12px">${s.starters.map(w => `<button class="chip" data-w="${esc(tx(w))}">${tx(w)}</button>`).join('')}</div>
        <textarea id="ta" placeholder="${tx('כְּתֹב כָּאן...')}"></textarea>
        <div class="meter"><i id="mt"></i></div><div class="meter-label" id="ml"></div>
        <div class="feedback" id="fb"></div>`, 'write', `${rereadBtn()}${lifelineBtn()}${go('ok', `${icon('letter')} ${tx('שְׁלַח אֶת הַמִּכְתָּב')}`, 'gold main', '')}`);
      bindReread(); bindLifeline(s);
      const ta = $('#ta'), cnt = () => ta.value.trim().split(/\s+/).filter(Boolean).length, minW = writeMin(S.skill, s.minWords);   // מינימום מילים לפי הפרופיל
      const upd = () => {
        const n = cnt(); $('#mt').style.width = Math.min(100, n / minW * 100) + '%';
        $('#ml').textContent = n >= minW ? tx('✔ מְצֻיָּן! אֶפְשָׁר לִשְׁלֹחַ (וְגַם לְהוֹסִיף עוֹד)') : tx(minW - n === 1 ? 'עוֹד מִלָּה אַחַת' : `עוֹד ${minW - n} מִלִּים`);
        $('#ok').disabled = n < minW;
      };
      app.querySelectorAll('.chip').forEach(c => c.onclick = () => { ta.value = (ta.value.trim() + ' ' + c.dataset.w + ' ').trimStart(); ta.focus(); upd(); });
      ta.oninput = upd; upd();
      $('#ok').onclick = () => {
        const text = plain(ta.value), n = cnt();
        const hits = s.keywords.filter(k => text.includes(k)).length;
        const bonus = earn(15 + Math.min(15, n - minW) + hits * 3);
        S.tasks++; S.firstTry++; S.letters = (S.letters || 0) + 1; feedOwl(n); adapted(noteWrite(S.skill, n, minW)); save();
        store.sendLetter(L.lvl.id, ta.value).catch(() => {});
        store.notify('letter', { text: ta.value.slice(0, 140), level: plain(L.lvl.title) });
        sound('win'); addCoins(bonus, $('#ok'));
        showSheet('good', hits >= 2 ? tx('מִכְתָּב שֶׁל בַּלָּשׁ אֲמִתִּי!') : tx('מִכְתָּב נֶהְדָּר! הוּא נִשְׁלַח.'),
          (hits >= 2 ? tx('הִסְבַּרְתָּ בְּדִיּוּק מָה גִּלִּיתָ.') + ' ' : '') + gain(bonus), 1900);
        $('#ok').disabled = true; nextLater(1800);
      };
    }
  }

  async function finishLevel() {
    if (L.lvl.bonus) return finishBonus();
    const id = L.lvl.id, stars = L.mistakes === 0 ? 3 : L.mistakes <= 2 ? 2 : 1;
    if (S.resume && S.resume.id === id) delete S.resume;
    const firstTime = L.drama ? !dramaHeard(id) : !S.done.includes(id);
    ensureToday(); dStop(); audio.ambience(null);
    S.stars[id] = Math.max(S.stars[id] || 0, stars);
    if (firstTime) { if (!S.done.includes(id)) S.done.push(id); if (!L.lvl.free) S.today.pages++; }
    // 🎧 דרמה: נרשם מתי שמע (פרק חדש אחד ביום), ופריט אמיתי נכנס למוזיאון שלו
    const mus = L.drama && L.lvl.museum, newMuseum = !!mus && !(S.museum || []).includes(id);
    if (L.drama && firstTime) S.drama = { ...(S.drama || {}), [id]: todayStr() };
    if (newMuseum) S.museum = [...(S.museum || []), id];
    if (firstTime && !L.lvl.free) { const Lr = loreState(S); if (Lr.news && FEATHER_WORLDS.includes(L.world) && !Lr.f[L.world]) Lr.pend = L.world; }   // 🪶
    const newCard = L.lvl.card && !S.cards.includes(L.lvl.card);
    if (newCard) S.cards.push(L.lvl.card);
    const golden = !!L.golden && firstTime;
    if (golden) S.goldenCount = (S.goldenCount || 0) + 1;
    S.shieldSaved = 0;
    const streakNow = updateStreak(); save(); refreshBar();
    store.log('level_done', { level: id, stars, mistakes: L.mistakes, seconds: Math.round((Date.now() - L.start) / 1000), replay: L.replay, golden, words: L.words || 0 });
    sound('win'); confetti(golden ? 90 : 60); setProg(100); setActions('');
    const c = CARDS[L.lvl.card] || { e: '🃏', name: L.lvl.title || '', fact: '' };
    overlay(`<div class="v-rays ${golden ? 'gold' : ''}" aria-hidden="true"></div><div class="vbanner ${golden ? 'gold' : ''}">${tx(golden ? 'דַּף הַזָּהָב נִצַּל!' : 'הַדַּף נִצַּל!')}</div>
      <div class="restored">${scene(L.lvl.scene, {})}</div>
      <div class="vstars">${[0, 1, 2].map(i => icon(i < stars ? 'star' : 'starOff')).join('')}</div>
      <div class="rewards" id="tkLines"></div>
      ${L.replay ? `<div class="small">${tx('שָׁלָב חוֹזֵר: פָּחוֹת מַטְבְּעוֹת, אֲבָל אֶפְשָׁר לְשַׁפֵּר כּוֹכָבִים')}</div>` : ''}
      <p class="display v-tap">${tx('גַּע בַּתֵּבָה!')}</p>
      <button class="chest" id="chest">${CHEST_CLOSED}</button>`);
    if (KIDS()) kLastAt = Date.now();   // 🐣 בגן מקריאים את כל הניצחון יחד למטה (אחרי שיודעים מה הרוויח)
    const kv = [];
    root.querySelectorAll('.vstars .ico').forEach((st, i) => { st.style.animationDelay = (.35 + i * .3) + 's'; if (i < stars) setTimeout(() => sound('star', i), 350 + i * 300); });
    // כרטיסים
    const lines = [];
    // 🎟️ כרטיס על הצלחה (כלכלה 2): דף עם ticketMinStars כוכבים ומעלה. בגן – על כל דף.
    // דף שלא הגיע לרף נרשם ב־tkMiss: מי שמשחק אותו שוב ומצליח – מקבל את הכרטיס (בלי לחזור על דפים ישנים בשביל כרטיסים)
    const tkMin = KIDS() ? 0 : +SET.ticketMinStars || 0, miss = S.tkMiss || (S.tkMiss = []);
    if (!firstTime && tkMin && stars >= tkMin && miss.includes(id)) {
      const g = await awardTickets(1, 'דף: ' + plain(L.lvl.title));
      if (g) { miss.splice(miss.indexOf(id), 1); save(); lines.push(`${icon('ticket')} ${plus(1)} ${tx('כַּרְטִיס – הִצְלַחְתָּ בַּדַּף!')}`); }
    }
    if (firstTime) {
      const tkOk = stars >= tkMin, g = tkOk ? await awardTickets(1, 'דף: ' + plain(L.lvl.title)) : 0;
      if (g) { lines.push(`${icon('ticket')} ${plus(1)} ${tx('כַּרְטִיס')}`); kv.push('קִבַּלְתָּ כַּרְטִיס!'); }
      if (!tkOk) { if (!miss.includes(id)) miss.push(id); save(); lines.push(`<span class="muted">⭐ ${tx('עוֹד כּוֹכָב אֶחָד = כַּרְטִיס. אֶפְשָׁר לְשַׂחֵק שׁוּב אֶת הַדַּף וּלְהַצְלִיחַ!')}</span>`); }
      notePlayDay();
      if (+SET.econ >= 2 && !S.starterGiven) {   // 🎁 פרס התחלה: 2 כרטיסים על הדף הראשון – כך הפרס האמיתי הראשון מגיע כבר ביום הראשון
        S.starterGiven = true; save();
        const b = await awardTickets(2, 'פרס התחלה', true);
        if (b) { lines.push(`🎁 ${tx('פְּרַס הַתְחָלָה!')} ${plus(b)}${icon('ticket')} · ${tx('כְּבָר אֶפְשָׁר לִבְחֹר פְּרָס קָטָן')}`); kv.push(`וְגַם פְּרַס הַתְחָלָה: עוֹד ${b === 2 ? 'שְׁנֵי' : b} כַּרְטִיסִים! כְּבָר אֶפְשָׁר לִבְחֹר פְּרָס קָטָן.`); }
      } else if (+SET.econ >= 2 && persistBonusDue()) {   // 🌟 בונוס התמדה מפתיע – לא מובטח מראש (פרס מפתיע לא פוגע במוטיבציה)
        S.persistAt = todayStr(); save();
        const b = await awardTickets(1, 'בונוס התמדה', true);
        if (b) lines.push(`🌟 ${tx('הַפְתָּעָה! בּוֹנוּס הַתְמָדָה עַל שֶׁאַתָּה מַמְשִׁיךְ כָּל הַשָּׁבוּעַ')} ${plus(b)}${icon('ticket')}`);
      }
      if (grantSpin('page')) { lines.push(`🎡 ${plus(1)} ${tx('סִבּוּב בְּגַלְגַּל הַמַּזָּל!')}`); kv.push('וְסִבּוּב בְּגַלְגַּל הַמַּזָּל!'); }
      if (stars === 3 && grantSpin('perfect')) lines.push(`🎡 ${plus(1)} ${tx('דַּף מֻשְׁלָם – עוֹד סִבּוּב!')}`);
      if (!S.today.goalDone && S.today.pages >= goalN()) {
        S.today.goalDone = true; save();
        const b = +SET.econ >= 2 ? 0 : await awardTickets(1, 'משימת היום');   // כלכלה 2: הכרטיסים הם על הדפים עצמם (עד 3 ביום) – משימת היום לא "גונבת" את הכרטיס של הדף השלישי
        lines.push(`${icon('chest')} ${tx('מְשִׂימַת הַיּוֹם הֻשְׁלְמָה!')}${b ? ' ' + plus(1) + icon('ticket') : ''}`); kv.push(b ? 'מְשִׂימַת הַיּוֹם הֻשְׁלְמָה – עוֹד כַּרְטִיס!' : 'מְשִׂימַת הַיּוֹם הֻשְׁלְמָה!');
        if (grantSpin('goal')) lines.push(`🎡 ${plus(1)} ${tx('סִבּוּב בְּגַלְגַּל הַמַּזָּל!')}`);
        store.notify('goal', { pages: S.today.pages });
        store.log('daily_goal', { pages: S.today.pages });
      }
      if (streakNow === 3 || (streakNow && streakNow % 7 === 0)) {
        const k = streakNow === 3 ? 1 : 2, b = await awardTickets(k, `רצף ${streakNow} ימים`);
        if (b) lines.push(`${icon('flame')} ${streakNow} ${tx('יָמִים בָּרֶצֶף!')} ${plus(b)}${icon('ticket')}`);
        if (grantSpin('streak')) lines.push(`🎡 ${plus(1)} ${tx('סִבּוּב עַל הָרֶצֶף!')}`);
      }
      if (S.shieldSaved) lines.push(`🛡️ ${tx('מָגֵן הָרֶצֶף שָׁמַר עַל הָאֵשׁ שֶׁלְּךָ!')}`);
      if (!g && S.today.tickets >= SET.dailyTicketCap) lines.push(`<span class="muted">${tx('הִגַּעְתָּ לַמַּקְסִימוּם שֶׁל הַיּוֹם – מָחָר יֵשׁ עוֹד!')}</span>`);
    }
    if (golden) { lines.push(`✨ ${tx('בּוֹנוּס דַּף זָהָב')} ${plus(GOLDEN_BONUS)}${icon('coin')}`); setTimeout(() => addCoins(GOLDEN_BONUS, $('#tkLines') || $('#coinsPill')), 1400); }
    if (L.gems) lines.push(`💎 ${tx('מָצָאתָ')} ${L.gems} ${tx(L.gems === 1 ? 'יַהֲלוֹם' : 'יַהֲלוֹמִים')}${L.goldGems ? ' 🌟' : ''}`);
    if (L.hide && L.hide.got) lines.push(`${ANIMALS[L.hide.a][0]} ${tx('מָצָאתָ אֶת הַחַיָּה שֶׁהִתְחַבְּאָה!')} (${hiddenState(S).found.length}/${ANIMALS.length})`);
    else if (L.hide && L.hide.seen) lines.push(`<span class="muted">👀 ${tx('מִישֶׁהוּ הִתְחַבֵּא בְּאַחַד הַצִּיּוּרִים... בַּפֶּרֶק הַבָּא – תִּסְתַּכֵּל טוֹב!')}</span>`);
    if (newMuseum) { lines.push(`🏛️ ${tx('פְּרִיט חָדָשׁ לַמּוּזֵאוֹן:')} ${mus.e} ${tx(mus.name)}`); kv.push('וּפְרִיט חָדָשׁ לַמּוּזֵאוֹן שֶׁלְּךָ!'); }
    if (has('owl') && L.words) lines.push(`🦉 ${plus(L.words)} ${tx('מִלִּים לְ')}${owlName()}`);
    if (S.tutorialDone) lines.push('<span data-info></span>' + roadLine());
    { const ch0 = chapterOfLevel(L.world, L.lvl.id), eLeft = ch0 && !L.lvl.free ? playableOf(ch0).filter(l => !S.done.includes(l.id)).length : 0;
      if (eLeft) lines.push(`<span data-info></span>📖 ${eLeft === 1 ? tx('עוֹד פֶּרֶק אֶחָד') : `${tx('עוֹד')} ${eLeft} ${tx('פְּרָקִים')}`} ${tx('וּמַצִּילִים אֶת כָּל הַסִּפּוּר שֶׁל')} ${tx(ch0.name)}!`); }
    if (!KIDS() && !L.replay && L.solo) { const b = earn(2 * L.solo); lines.push(`📖 ${tx('קָרָאתָ לְבַד')} ${L.solo} ${tx(L.solo === 1 ? 'עַמּוּד!' : 'עַמּוּדִים!')} ${plus(b)}${icon('coin')} · ${tx(readerTitle())}`); setTimeout(() => addCoins(b, $('#tkLines') || $('#coinsPill')), 1600); }
    S.shieldSaved = 0; save();
    checkBadges();
    setTimeout(() => { const ch = $('#chest'), ob = $('#overlayBody'); if (ch && ob && ob.contains(ch) && ch.getBoundingClientRect().bottom > innerHeight - 8) ch.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, 1900);   // 📱 מסך נמוך – שהתיבה תיראה
    if (KIDS() && overlayOpen() && $('#chest')) kNarrate([golden ? 'דַּף הַזָּהָב נִצַּל!' : 'הַדַּף נִצַּל!', ...kv, 'גַּע בַּתֵּבָה!'].join(' '));
    const tk = $('#tkLines'); if (tk && lines.length) tk.innerHTML = lines.map((l, i) => `<span class="rchip ${l.includes('class="muted"') ? 'muted' : ''} ${l.includes('data-info') ? 'info' : ''}" style="animation-delay:${1.2 + i * .2}s">${l}</span>`).join('');
    $('#chest').onclick = () => {
      $('#chest').onclick = null;   // התיבה נפתחת פעם אחת בלבד – גם אם משהו ישתבש בהמשך
      const prize = earn(pick([10, 15, 20, 25, 30, 50]));
      addCoins(prize, $('#chest')); sound('chest'); confetti(20);
      // שלב 2: הפרס, הקלף החדש, ומה מחכה בפרק הבא
      $('#overlayBody').innerHTML = `<div class="v2">
        <div class="v2-prize"><span class="v2-chest"><span class="rays" aria-hidden="true"></span>${CHEST_OPEN}<span class="cburst" aria-hidden="true">${'<i></i>'.repeat(10)}</span></span><span class="prize"><bdi dir="ltr" id="przN">+0</bdi> ${icon('coin')}</span></div>
        ${newCard ? `<div class="v2-label">${icon('cards')} ${tx('קְלָף חָדָשׁ לָאֹסֶף!')}</div>
          <div class="ccard wincard flipin"><div class="e">${c.e}</div><div><b>${tx(c.name)}</b><small>${tx(c.fact)}</small></div></div>` : ''}
        ${newMuseum ? `<div class="v2-label">🏛️ ${tx('פְּרִיט חָדָשׁ לַמּוּזֵאוֹן שֶׁלְּךָ!')}</div>
          <button class="ccard wincard flipin museum" id="musCard"><div class="e">${mus.e}</div><div><b>${tx(mus.name)}</b><small>${tx(mus.fact || '')}</small></div></button>` : ''}
        <div class="row" style="justify-content:center"><button class="btn go big" id="cont">${tx('הַמְשֵׁךְ')} ${icon('next')}</button></div></div>`;
      $('#overlayBody').scrollTop = 0;
      countUp($('#przN'), prize);
      if (newCard) setTimeout(() => sound('magic'), 350);
      if (newCard && KIDS() && $('.wincard:not(.museum)')) $('.wincard:not(.museum)').onclick = () => kNarrate(`${c.name}. ${c.fact}`);
      if ($('#musCard')) $('#musCard').onclick = () => { sound('tap'); kSay(`${mus.name}. ${mus.fact || ''}`, 'n', true); };
      { const rl = S.tutorialDone ? roadState().left : 0; kNarrate(`קִבַּלְתָּ ${prize} מַטְבְּעוֹת!${newCard ? ' וְגַם קְלָף חָדָשׁ: ' + c.name + '. ' + c.fact : ''}${rl ? ` ${rl === 1 ? 'עוֹד מְשִׂימָה אַחַת' : `עוֹד ${rl} מְשִׂימוֹת`} – וּמְקַבְּלִים פְּרָס!` : ''} גַּע בַּכַּפְתּוֹר הַיָּרֹק.`); }
      $('#cont').onclick = async () => {
        const ch = chapterOfLevel(L.world, L.lvl.id);
        if (firstTime && ch && !L.lvl.free && chDone(ch)) {
          sound('cheer'); confetti(70);
          await popup(`${icon('crown', 'bigico')}<h2 class="display" style="font-size:30px">${tx('הִצַּלְתָּ אֶת כָּל הַסִּפּוּר שֶׁל')} ${tx(ch.name)}!</h2>
            <p class="story" style="font-size:22px">${tx(L.world === 'history' ? 'כָּל הַפְּרָקִים חָזְרוּ לַסֵּפֶר. עַכְשָׁו – בְּחַר גִּבּוֹר חָדָשׁ בַּמַּפָּה!' : (KIDS() ? 'שָׁמַעְתָּ' : 'קָרָאתָ') + ' אֶת כָּל הַסִּפּוּר! הַסִּפּוּר הַבָּא כְּבָר נִכְתָּב... בֵּינְתַיִם – בְּחַר עוֹלָם אַחֵר בַּמַּפָּה.')}</p>`, tx('לַמַּפָּה'));
        }
        await featherMoment();   // 🪶 נוצה שחורה – בעולם שעוד לא מצאו בו
        // הרגע הכי טוב להפתעה: מיד אחרי ניצחון. פרס במסלול, ינשוף שגדל, ואז הפתעה חדשה אחת (אם הגיע הזמן)
        await roadMoment();
        await owlMoment();
        if (await revealNext()) return;
        showTeaser();
      };
    };
  }

  /** 📻 "בַּפֶּרֶק הַבָּא..." – הסיפור משאיר שאלה פתוחה, ואפשר להמשיך מיד (אם נשארו דפים היום) */
  let skipRecap = null;
  function showTeaser() {
    if (L.drama) return dramaTeaser();
    const ch = chapterOfLevel(L.world, L.lvl.id), nx = ch && !L.lvl.free ? chNext(ch) : null, end = L.lvl.end;
    if (!nx || !end) { afterLevelNav(); return; }
    const canPlay = pagesLeftToday() > 0, mins = (Date.now() - sessionStart) / 60000, tired = mins >= sessionMin(S.skill, SET.sessionMin);
    overlay(`<div class="ep-tz"><div class="rc-tag">📻 ${tx('הֶמְשֵׁךְ יָבוֹא...')}</div>
        <div class="tz-art">${scene(nx.scene || L.lvl.scene, { night: !canPlay })}</div>
        <p class="story tz-q">${tx(end)}</p>
        <div class="tz-next"><small>${tx('בַּפֶּרֶק הַבָּא')}</small><b>${tx(nx.title)}</b></div>
        <div class="row" style="justify-content:center;flex-wrap:wrap">${canPlay && !tired ? `<button class="btn ghost" id="tzMap">${tx('לַמַּפָּה')}</button><button class="btn go big" id="tzGo">▶ ${tx('לַפֶּרֶק הַבָּא!')}</button>`
          : `<button class="btn go" id="tzMap">${tx(canPlay ? 'מַמְשִׁיכִים מָחָר!' : 'הַפֶּרֶק הַבָּא נִפְתָּח מָחָר')} 🌙</button>`}</div></div>`);
    sound('magic'); kNarrate(`${end} בַּפֶּרֶק הַבָּא: ${nx.title}.`);
    if ($('#tzGo')) $('#tzGo').onclick = () => { closeOverlay(); sound('page'); skipRecap = nx.id; playLevel(L.world, nx.idx); };
    $('#tzMap').onclick = () => { closeOverlay(); afterLevelNav(); };
  }
  /** אחרי ניצחון: נגמרו הדפים של היום → מסך הלילה; ישב הרבה זמן → הפסקה; אחרת → המפה */
  function afterLevelNav() {
    if (L.drama) { showHub(); return; }
    if (!L.lvl.free && pagesLeftToday() <= 0) { showSleep(L.world, true); return; }
    const mins = (Date.now() - sessionStart) / 60000;
    if (mins >= sessionMin(S.skill, SET.sessionMin)) showBreak(); else showMap(L.world);
  }
  function showBreak() {
    overlay(`${icon('moon', 'bigico')}<h2 class="display" style="font-size:30px">${tx('שׁוֹמֵר זְמַן טוֹב יוֹדֵעַ גַּם לָנוּחַ!')}</h2>
      <p class="story" style="font-size:24px">${tx('עָבַדְתָּ הַיּוֹם מְצֻיָּן. הַסֵּפֶר מְחַכֶּה לְךָ מָחָר – וְהָרֶצֶף שֶׁלְּךָ מַמְשִׁיךְ! 🔥')}</p>
      <div class="row" style="justify-content:center"><button class="btn go" id="bye">${tx('לְהִתְרָאוֹת!')} 👋</button><button class="btn ghost" id="more">${tx('עוֹד שָׁלָב אֶחָד')}</button></div>`);
    $('#bye').onclick = () => { closeOverlay(); showHub(); };
    $('#more').onclick = () => showMap(L.world);
  }

  /** 🎡 בחדר האימונים בגן: כל 2 משחקונים = סיבוב בגלגל (עד 3 ביום) */
  function kPracSpin() {
    const k = S.kd, d = todayStr(); if (!k.prac || k.prac.d !== d) k.prac = { d, n: 0, sp: 0 };
    k.prac.n++; save();
    if (k.prac.n % 2 || k.prac.sp >= 3) return false;
    if (!grantSpin('kpractice')) return false;
    k.prac.sp++; save(); return true;
  }
  /** 🏋️ חדר המשחקים בגן: 6 משחקים גדולים (משחקים אמיתיים), שורה של עוד משחקים, ו"עוד" מקופל עם המשחקונים הישנים */
  function showKidsPractice() {
    closeOverlay(); screen = 'practice'; setTab('practice');
    const k = S.kd, ls = k.letters.length ? k.letters : ['א', 'ב'], mx = Math.max(3, ...k.nums), ml = Math.floor(k.mlv || 3), last = ls[ls.length - 1], rl = () => ls[Math.floor(Math.random() * ls.length)];
    // 🎪 המשחקים הגדולים: [ציור, צבע, משחק, הגדרות]
    const big = [[['🎣', '🐟', '🪣'], '#7fd0f5', 'fish', { targets: [last, rl()] }], [['👾', '🍪', '🔔'], '#ffe2b8', 'munch', { max: ml >= 5 ? 10 : 6, add: ml >= 3 }],
      [['🐸', '🪷', '🪰'], '#9fe0c9', 'frog', { mode: ml <= 2 ? 'to' : ml >= 5 ? 'mix' : 'add', max: ml <= 2 ? 5 : 10 }], [['🚂', '🚃', '🍌'], '#cdeeff', 'train', { letters: [last, ...(ls.length > 1 ? [ls[ls.length - 2]] : [])], per: 2 }],
      [['🙈', '🌳', '🐰'], '#bde8a8', 'hide', { mode: 'l', targets: [last, rl(), rl()] }], [['🚀', '🔺', '⭐'], '#4b3a8c', 'build', {}]];
    const row = [['🫧', 'pop', { mode: 'l', targets: [last, rl()], n: 5 }], ['🧺', 'catch', { mode: 'n', max: ml >= 4 ? 10 : 6, n: 5 }], ['🎲', 'dice', {}], ['🎈', 'balloons', { mode: 'l', targets: [last, rl()] }],
      ['🔢', 'bguess', {}], ['🗼', 'bhanoi', {}], ['🃏', 'memory', { letters: ls.slice(-3) }], ['✍️', 'trace', { letters: [rl()] }], ['🎨', 'draw', { letter: last }], ['🇬🇧', 'english', { n: 4 }]];
    const old = [['🔤', 'first', { focus: last, n: 3 }], ['🗣️', 'opener', { n: 3 }], ['👂', 'starts', { focus: last, n: 3 }], ['🔚', 'ends', { n: 3 }], ['🎵', 'rhyme', { n: 3 }], ['👏', 'clap', { n: 3 }], ['🤖', 'robot', { n: 3 }],
      ...(ls.length >= 3 ? [['🔡', 'syll', { focus: last, n: 3 }]] : []), ...(KG().readableWords().length ? [['📖', 'word', { n: 2 }]] : []),
      ...(ml >= 4 ? [['➕', 'add', { max: 10, n: 3 }], ['➖', 'sub', { max: ml >= 5 ? 10 : 5, n: 3 }], ['🔟', 'bond', { to: ml >= 5 ? 10 : 5, n: 3 }], ['🔢', 'hop', { max: 10, n: 3 }]]
        : [['🔢', 'count', { focus: mx, n: 3 }], ['🐻', 'feed', { focus: mx, n: 2 }], ['➕', 'add', { max: 6, n: 3 }], ['🔟', 'bond', { to: 5, n: 3 }]]),
      ['🤔', 'riddle', { n: 3 }], ['🔁', 'pattern', { lv: ml >= 5 ? 3 : 2, n: 3 }], ['🧐', 'odd', { n: 3 }], ['🔺', 'shapes', { n: 3 }]];
    const fg = focusGames(pfOf(S)), byFocus = i => (a, b) => (fg.includes(a[i]) ? 0 : 1) - (fg.includes(b[i]) ? 0 : 1);   // 🎨 מה שההורה רוצה לחזק – ראשון (שם המשחק: באריחים בתא 2, בשורות בתא 1)
    if (fg.length) { big.sort(byFocus(2)); row.sort(byFocus(1)); old.sort(byFocus(1)); }
    const games = [...big.map(([, , g, a]) => [g, a]), ...row.map(([, g, a]) => [g, a]), ...old.map(([, g, a]) => [g, a])];
    const seen = (k.played = k.played || {});
    app.innerHTML = `<h1 class="big-title">🎪</h1><div class="kp-room">
      <div class="kp-tools"><button class="kd-pbtn kd-diana" id="kdDiana" aria-label="Diana"><img src="/tutor/diana.webp" alt=""></button><button class="kd-pbtn duel" id="kdDuel">⚡</button><button class="kd-pbtn kd-money" id="kdPig">🐷</button><button class="kd-pbtn kd-money" id="kdShop">🛒</button></div>
      <div class="kp-tiles">${big.map(([art, bg, g], i) => { const [a, b, c] = art; return `<button class="kp-tile ${seen[g] ? '' : 'new'}" data-i="${i}" data-g="${g}" style="--bg:${bg}"><span class="a">${a}</span><span class="b">${b}</span><span class="c">${c}</span></button>`; }).join('')}</div>
      <div class="kp-row">${row.map(([e, g], i) => `<button class="kd-pbtn" data-i="${big.length + i}" data-g="${g}">${e}</button>`).join('')}</div>
      <button class="kp-more" id="kpMore" aria-label="more">➕</button>
      <div class="kd-prac" id="kpOld" hidden>${old.map(([e, g], i) => `<button class="kd-pbtn" data-i="${big.length + row.length + i}" data-g="${g}">${e}</button>`).join('')}</div></div>`;
    $('#kdDuel').onclick = () => { sound('tap'); playDuel(showKidsPractice); };
    $('#kdDiana').onclick = () => { sound('tap'); playTutor(); };
    $('#kdPig').onclick = () => { sound('tap'); playPiggy(); };
    $('#kdShop').onclick = () => { sound('tap'); playGrocery(); };
    $('#kpMore').onclick = () => { sound('pop'); const o = $('#kpOld'); o.hidden = !o.hidden; $('#kpMore').textContent = o.hidden ? '➕' : '➖'; if (!o.hidden) o.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    kScreen('practice', 'בְּמָה נְשַׂחֵק?');
    app.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const [g, a] = games[+b.dataset.i]; sound('tap'); screen = 'practice'; seen[g] = 1; save();
      if (g === 'bguess' || g === 'bhanoi') { showBrain('logic', g.slice(1)); return; }   // 🧠 משחקי חשיבה במסך מלא
      setFocus(showKidsPractice); const tok = kgTok;   // בלי סרגל הטאבים – כל הכפתורים של המשחקון גלויים; ✕ חוזר לחדר
      let miss = 0; (g === 'english' ? EN().kidsEnglish : KP()[g] || KG()[g])({ item: revItem, mark: ok => { if (!ok) miss++; else S.tasks++; }, miss: () => { miss++; loseCoin(); }, done: () => { const n = C(10 - Math.min(6, miss * 2)); addCoins(n, $('#coinsPill')); sound('levelup'); const sp = kPracSpin(); showSheet('good', sp ? '⭐ 🎡' : '⭐', gain(n) + (sp ? ` · 🎡 ${plus(1)}` : ''), sp ? 1900 : 1300); if (sp) kNarrate('וְגַם סִבּוּב בְּגַלְגַּל הַמַּזָּל!'); setTimeout(() => { if (!destroyed && tok === kgTok && screen === 'practice') showKidsPractice(); }, sp ? 2000 : 1400); } }, g === 'english' ? { ...(a || {}), extra: kidReviewItems(revDue(revState(S), dayIdx()).slice(0, 1)) } : a);
    });
  }
  /* 🐣 בגן: אותו מסלול בדיוק כמו אצל גור – אותם דפים, אותו סדר, אותן תחנות (שם, דמות, תיבה, מרוץ).
     רק המשימות מוחלפות, כל אחת במקום שלה, במשימת גן מקבילה: שאלה על הסיפור → משחק אותיות, תרגיל חשבון → ספירה,
     כתיבה → ציור אות, זירה → מרוץ איסוף. כל פרק מלמד אות אחת (מתחילים מהאות הראשונה של השם), והמספרים עולים בהדרגה. */
  function kinderSteps(base, steps) {
    const k = S.kd, fin = { 'ם': 'מ', 'ן': 'נ', 'ץ': 'צ', 'ך': 'כ', 'ף': 'פ' }, f0 = (S.name || '').replace(/[\u0591-\u05C7]/g, '').trim()[0];
    const order = [...(letterOf(fin[f0] || f0) ? [fin[f0] || f0] : []), ...LETTER_ORDER.filter(x => x !== (fin[f0] || f0))];
    // 📈 קצב האותיות לפי ההצלחה: אם 2 אותיות או יותר עדיין מבלבלות (פחות מחצי נכון לאחרונה) – הפרק הזה חוזר על החלשה מהן, במקום אות חדשה
    const rate = x => { const w = ((k.stat || {})[x] || {}).win || []; return w.length >= 4 ? w.reduce((a, b) => a + b, 0) / w.length : 1; };
    const shaky = k.letters.filter(x => rate(x) < .5).sort((a, b) => rate(a) - rate(b));
    if (!k.epL[base.id] && k.letters.length >= 3 && shaky.length >= 2) { k.epL[base.id] = shaky[0]; k.epN[base.id] = Math.min(10, Math.max(1, Math.ceil(k.letters.length / 2))); store.log('adapt', { what: 'letter-review', l: shaky[0], shaky }); }
    if (!k.epL[base.id]) { k.epL[base.id] = order.find(x => !k.letters.includes(x)) || order[Math.floor(Math.random() * order.length)]; k.epN[base.id] = Math.min(10, Math.max(1, Math.ceil((k.letters.length + 1) / 2))); }
    const l = k.epL[base.id], n = k.epN[base.id] || 1;
    if (!k.letters.includes(l)) k.letters.push(l);
    if (!k.nums.includes(n)) k.nums.push(n);
    k.math = n >= 10 ? 6 : n >= 7 ? 5 : n >= 5 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : 1;
    const known = k.letters.filter(x => x !== l), other = () => (known.length ? known[Math.floor(Math.random() * known.length)] : l);
    // 🎪 הפרק הוא משחק: במקום ~25 שאלות "שומעים ובוחרים" – 3 משחקים אמיתיים בין דפי הסיפור (אותיות, חשבון, חשיבה),
    //    כל אחד עם דמות, תנועה, מטרה והפתעה בסוף. ~10–12 פעולות למידה בפרק, כולן בתוך משחק.
    if (!k.mlv) k.mlv = Math.max(3, k.math);   // 🔢 רמת החשבון לומדת מההצלחה (renderKG מעדכן)
    const ml = Math.floor(k.mlv), ei = epsDone() + [...String(base.id)].reduce((a, c) => a + c.charCodeAt(0), 0);   // סבב המשחקים: משתנה מפרק לפרק
    const LGAMES = [['fish', () => ({ targets: [l, other()] })], ['hide', () => ({ mode: 'l', targets: [l, other(), l] })], ['train', () => ({ letters: [l, ...(known.length ? [other()] : [])], per: 2 })],
      ['pop', () => ({ mode: 'l', targets: [l, other()], n: 4 })], ['balloons', () => ({ mode: 'l', targets: [l, other()] })]];
    const MGAMES = ml <= 2 ? [['munch', { max: 5 }], ['frog', { mode: 'to', max: 5, rounds: 3 }], ['dice', {}], ['hide', { mode: 'n', max: 5 }]]
      : ml <= 4 ? [['munch', { max: 6, add: true }], ['frog', { mode: 'add', max: 10, rounds: 3 }], ['dice', {}], ['catch', { mode: 'n', max: 6, n: 4 }], ['hide', { mode: 'n', max: 10 }]]
        : [['frog', { mode: 'mix', max: 10, rounds: 3 }], ['munch', { max: 10, add: 'all' }], ['hide', { mode: 'n', max: 10, sum: true }], ['catch', { mode: 'n', max: 10, n: 4 }]];
    const TGAMES = [['build', () => ({ pic: ['rocket', 'car', 'house'][Math.floor(ei / 2) % 3] })], ...(known.length >= 2 ? [['memory', () => ({ letters: [l, ...known.slice(-2)] })]] : [])];
    const [lg, la] = LGAMES[ei % LGAMES.length], [tg, ta] = TGAMES[ei % TGAMES.length], NEWG = ['fish', 'munch', 'frog', 'train', 'hide', 'build', 'pop', 'catch'];
    // לא פעמיים אותו משחק, לא שני משחקי ארקייד, ותמיד לפחות משחק חדש אחד בפרק
    let mi = (ei + Math.floor(ei / LGAMES.length)) % MGAMES.length;
    for (let t = 0; t < MGAMES.length; t++, mi = (mi + 1) % MGAMES.length) {
      const g = MGAMES[mi][0];
      if (g !== lg && !(g === 'catch' && lg === 'pop') && (NEWG.includes(g) || NEWG.includes(lg) || NEWG.includes(tg))) break;
    }
    const [mg, ma] = MGAMES[mi];
    const games = [{ t: 'kg', g: lg, a: la(), play: true }, { t: 'kg', g: mg, a: { ...ma }, math: true, play: true }, { t: 'kg', g: tg, a: ta(), play: true }];
    // דפי הסיפור והתחנות נשארים במקומם; כל רצף של משימות־שאלה הופך ל"חריץ" – ושלושת המשחקים נכנסים לחריצים בהתחלה, באמצע ובסוף
    const out = [], gaps = [];
    for (const st of steps) {
      let m = null;
      if (st.t === 'read' && st.kid) m = { ...st, lines: st.kid };   // 🧪 עונה עם גרסה לקטנים: אותו רגע בסיפור, במשפטים קצרים
      else if (['read', 'chest', 'avatar', 'video', 'recap', 'exp'].includes(st.t)) m = st;
      else if (st.kq) m = { t: 'kq', ...st.kq };   // שאלת תמונות בקול על מה ששמע (חלק מהסיפור)
      else if (st.t === 'name') m = { t: 'kname' };
      else if (st.t === 'arena') m = { t: 'kgrun', l };
      else if (st.t === 'write') m = { t: 'kg', g: 'trace', a: { letters: [l] } };
      if (m) out.push(m); else if (out[out.length - 1] !== null) { gaps.push(out.length); out.push(null); }
    }
    const at = gaps.length >= 3 ? [gaps[0], gaps[Math.floor(gaps.length / 2)], gaps[gaps.length - 1]] : gaps.slice();
    const seq = [];
    out.forEach((x, i) => { const gi = at.indexOf(i); if (gi >= 0) { seq.push(games[gi]); if (gi === at.length - 1) seq.push(...games.slice(at.length)); } else if (x) seq.push(x); });
    if (!at.length) { const ri = seq.findIndex(x => x.t === 'kgrun'); seq.splice(ri >= 0 ? ri : seq.length, 0, ...games); }
    out.length = 0; out.push(...seq);
    // 👋 הפעם הראשונה בפרק שיש אות: קודם פוגשים את האות (במשחק האותיות או בכתיבה – מה שבא קודם)
    const LET = ['fish', 'hide', 'train', 'pop', 'balloons', 'memory', 'trace'];
    { const fi = out.findIndex(x => x.t === 'kg' && LET.includes(x.g) && !(x.g === 'hide' && x.a.mode === 'n')); if (fi >= 0) out[fi] = { ...out[fi], meet: l }; }
    // 🎨 בכל פרק שני: ציור מודרך (מה לצייר ואיך, עדיף משהו שמתחיל באות של הפרק), לפני המרוץ – נשלח לאבא
    if ((base.idx || 0) % 2 === 0) { const ri = out.findIndex(x => x.t === 'kgrun'); out.splice(ri > 0 ? ri : out.length, 0, { t: 'kg', g: 'draw', a: { letter: l } }); }
    // 🇬🇧 אנגלית בכל פרק: אות באנגלית ומילה ראשונה (אות חדשה נפתחת רק אחרי שהצליח)
    { const ri = out.findIndex(x => x.t === 'kgrun'), mid = out.findIndex((x, i) => i >= out.length / 2 && x.t === 'kg');
      out.splice(mid > 0 ? mid + 1 : ri > 0 ? ri : out.length, 0, { t: 'kg', g: 'english', a: { n: 3, grow: !S.done.includes(base.id) } }); }
    // ⚡ מיני־תחרות בכל פרק (גם בגן): לסירוגין – קרב בזק ו"מי עונה על יותר?". ניצחון = כוח למרוץ האותיות בסוף
    if (!base.free && !base.bonus) { const ri = out.findIndex(x => x.t === 'kgrun'), at = out.findIndex((x, i) => i >= Math.floor(out.length * .55) && x.t === 'read');
      out.splice(at > 0 ? at : ri > 0 ? ri : out.length, 0, { t: 'mini', kind: epsDone() % 2 ? 'sprint' : 'blitz' }); }
    steps.length = 0; steps.push(...out); save();
  }
  /** משחקון גן בתוך פרק: בסוף – מטבעות לפי ההצלחה, והפרק ממשיך */
  function renderKG(s) {
    setActions(''); hideSheet(); setProg(L.step / L.lvl.steps.length * 100); drawJourney();
    const G = KG(), myStep = L.step, myL = L;
    if (s.meet && !(L.met || {})[myStep]) { L.met = { ...(L.met || {}), [myStep]: true }; G.meetLetter(s.meet, () => { if (L === myL && L.step === myStep) renderKG(s); }); return; }
    let miss = 0, first = 0;
    const ctx = { mark: ok => { if (ok) first++; else miss++; if (ok && !L.replay) { S.tasks++; S.firstTry++; } }, miss: () => { miss++; L.mistakes++; loseCoin(); }, done: () => {
      const n = earn(Math.max(4, first * 4 + comboHit(miss === 0)));
      if (s.math && !L.replay) { const r = first / Math.max(1, first + miss); S.kd.mlv = Math.max(1, Math.min(8, (S.kd.mlv || 3) + (r >= 0.8 ? 0.5 : r < 0.5 ? -0.5 : 0))); save(); }
      addCoins(n, $('#coinsPill')); showSheet('good', `${'⭐'.repeat(miss === 0 ? 3 : miss <= 2 ? 2 : 1)}`, gain(n), 1300); sound('levelup');
      setTimeout(() => { if (!destroyed && screen === 'level' && L === myL && L.step === myStep) next(); }, 1400);
    } };
    (s.g === 'english' ? EN().kidsEnglish : KP()[s.g] || G[s.g])(ctx, s.a || {});   // 🎪 משחקי kplay קודמים למשחקוני kgames
  }
  /** 🇬🇧 אנגלית בתוך פרק (גור): 3 שאלות שמיעה. מטבעות על כל תשובה נכונה בניסיון ראשון */
  function renderEn(s) {
    setActions(''); hideSheet(); setProg(L.step / L.lvl.steps.length * 100); drawJourney();
    const myStep = L.step, myL = L;
    if (!s.items) s.items = gurRound(S, 3);
    EN().gurEnglish({
      mark: (ok, el) => { if (ok) { if (!L.replay) { S.tasks++; S.firstTry++; } const n = earn(4); addCoins(n, el); sound('ok'); } },
      miss: () => { L.mistakes++; loseCoin(); },
      done: (score, total) => { showSheet('good', `🇬🇧 ${'⭐'.repeat(score === total ? 3 : score >= total - 1 ? 2 : 1)}`, tx(score === total ? 'מְצֻיָּן! הָאָזְנַיִם שֶׁלְּךָ מְבִינוֹת אַנְגְּלִית!' : 'יָפֶה מְאוֹד!'), 1300); sound('levelup');
        setTimeout(() => { if (!destroyed && screen === 'level' && L === myL && L.step === myStep) next(); }, 1400); },
    }, { items: s.items, tag: tx('אַנְגְּלִית') });
  }
  /** 🏃 מרוץ גן: אוספים את האות של הפרק */
  function renderKGRun(s) {
    setFocus(askLeave, 'arena'); setActions(''); hideSheet(); keyHandler = null;
    const myL = L, myStep = L.step, alive = () => !destroyed && screen === 'level' && L === myL && myL.step === myStep;
    app.innerHTML = `<div class="runwrap" id="runHost"></div>`; window.scrollTo(0, 0);
    const pool = KG().distractors(s.l, 3);
    kNarrate(KST.runL(letterOf(s.l), !matchMedia('(pointer: coarse)').matches));
    runCtl = startRun($('#runHost'), {
      qs: [], collect: { target: s.l, pool, need: 6 }, speed: 4.4, sceneName: L.lvl.scene, look: S.look || DEFAULT_LOOK, eq: S.equipped || {}, sound, TQ: 30, alive,
      boosts: L.boosts || [], coinIcon: `<b class="kd-rt">${s.l}</b>`, labels: { go: '▶', start: '!', finished: '⭐', finish: '🏁' },
      introHTML: `<div class="kd-run-intro">${friendSVG(s.l)}<div class="kd-swipe">👈 👉</div></div>`,
      onTok: (ok, c) => { KG().noteLetter(s.l, ok); if (ok && c % 2 === 0) kSay(KNUM[c]); },
      onProgress: p => setProg(p),
      onDone: r => { runCtl = null; if (!alive()) return; const n = earn(10 + r.coins * 3); addCoins(n, $('#coinsPill')); sound('cheer'); confetti(60); showSheet('good', '🏁 ' + tx(KPRAISE[Math.floor(Math.random() * KPRAISE.length)]), gain(n), 1600); kNarrate(KPRAISE[0]); nextLater(1800); },
    });
  }

  /* ---------------- 🧪 ניסוי בתוך הפרק: גם סרטון של הניסוי, וגם לעשות אותו בבית עם ההורה ---------------- */
  function renderExp(s) {
    const K = KIDS(), vids = expVideos(s.id, SET, K), v = vids[0], hasVid = expHasVideo(s.id), myL = L, myStep = L.step;
    const how = K && s.kid ? s.kid.how : s.how, why = K && s.kid && s.kid.why ? [s.kid.why] : (s.why || []);
    const E = (L.exp = L.exp || {})[myStep] = (L.exp || {})[myStep] || { vid: false, home: false, why: false };
    const inList = () => (S.labs || []).some(t => t.id === s.id && t.status !== 'done');
    const draw = () => {
      const home = E.home || inList(), done = E.vid || home;
      frame(`<div class="exp-step"><div class="qlabel">🧪 ${tx('נִסּוּי!')}</div>
        <div class="exp-head"><span class="exp-e">${s.e}</span><h2 class="display">${tx(s.title)}</h2></div>
        <div class="lab-need"><b>${tx('מָה צָרִיךְ:')}</b> ${(s.need || []).map(n => `<span class="lab-chip">${tx(n)}</span>`).join('')}</div>
        ${K ? '' : `<ol class="lab-how story">${how.map(h => `<li>${tx(h)}</li>`).join('')}</ol>`}
        <div class="exp-opts">
          <button class="exp-opt vid ${E.vid ? 'did' : ''} ${v ? '' : 'wait'}" id="exVid">
            ${v && v.id ? `<span class="exp-thumb"><img src="${ytThumb(v.id)}" alt=""><i>▶</i></span>` : '<span class="exp-ic">🎬</span>'}
            <b>${E.vid ? '✓ ' : ''}${tx(v ? 'לִרְאוֹת אֶת הַנִּסּוּי' : 'הַסִּרְטוֹן מְחַכֶּה לְאִשּׁוּר')}</b>
            <small>${v ? tx(E.vid ? 'אֶפְשָׁר לִרְאוֹת שׁוּב' : 'סִרְטוֹן קָצָר') : (E.asked ? tx('בִּקַּשְׁנוּ מֵ') + helper() + ' ✓' : tx('לְבַקֵּשׁ מֵ') + helper())}</small></button>
          <button class="exp-opt home ${home ? 'did' : ''}" id="exHome"><span class="exp-ic">🤝</span>
            <b>${home ? '✓ ' : ''}${tx('לַעֲשׂוֹת עִם')} ${helper()}</b>
            <small>${tx(home ? 'נִשְׁמַר בַּמְּשִׂימוֹת שֶׁלְּךָ!' : 'נִסּוּי אֲמִתִּי בַּבַּיִת')} ${home ? '' : icon('ticket') + plus(1)}</small></button>
        </div>
        ${E.why && why.length ? `<div class="lab-why"><b>💡 ${tx('מָה קָרָה וְלָמָּה?')}</b>${why.map(l => `<p class="story">${tx(l)}</p>`).join('')}</div>` : ''}
        ${!done ? `<p class="small exp-tip">${tx('אֶפְשָׁר גַּם וְגַם – קֹדֶם לִרְאוֹת, וְאַחַר כָּךְ לְנַסּוֹת בְּעַצְמְךָ!')}</p>` : ''}</div>`, null,
        done ? go('nx', tx('הַמְשֵׁךְ')) : '');
      if ($('#nx')) $('#nx').onclick = () => { sound('page'); next(); };
      $('#exVid').onclick = () => {
        sound('tap');
        if (!v) {
          if (!E.asked && hasVid) { E.asked = true; store.notify('exp_video', { title: plain(s.title) }); store.log('exp', { id: s.id, title: plain(s.title), choice: 'ask' }); }
          showSheet('good', '🎬 ' + tx('בִּקַּשְׁנוּ מֵ') + helper() + ' ' + tx('לְאַשֵּׁר אֶת הַסִּרְטוֹן'), tx('בֵּינְתַיִם – אֶפְשָׁר לַעֲשׂוֹת אֶת הַנִּסּוּי בַּבַּיִת!'), 1900);
          if (K) kNarrate(`בִּקַּשְׁנוּ מֵ${plain(SET.helperName || 'אַבָּא')} לְאַשֵּׁר אֶת הַסִּרְטוֹן. בֵּינְתַיִם, אֶפְשָׁר לַעֲשׂוֹת אֶת הַנִּסּוּי בַּבַּיִת!`);
          draw(); return;
        }
        kSay(''); openVideo(v, watched => {
          if (L !== myL || L.step !== myStep) return;
          const first = !E.vid && watched; E.vid = E.vid || watched; E.why = E.why || watched;
          if (watched && !(S.videosSeen || []).includes(videoKey(v))) { S.videosSeen = [...(S.videosSeen || []), videoKey(v)]; save(); }
          store.log('exp', { id: s.id, title: plain(s.title), choice: 'video', watched });
          draw();
          if (first) { const n = earn(15); addCoins(n, $('#coinsPill')); showSheet('good', '🎬 ' + tx('צָפִיתָ בַּנִּסּוּי!'), gain(n), 1300); }
          if (watched && K) kNarrate(`${why.join(' ')} ${E.home || inList() ? '' : `רוֹצֶה לְנַסּוֹת גַּם בַּבַּיִת עִם ${plain(SET.helperName || 'אַבָּא')}?`}`);
        });
      };
      $('#exHome').onclick = () => {
        sound('tap');
        if (E.home || inList()) { showLab(s.id); return; }
        E.home = true; addLab(s); confetti(25); sound('ok');
        showSheet('good', '🤝 ' + tx('נִשְׁמַר! הַנִּסּוּי מְחַכֶּה לְךָ בַּבַּיִת'), tx('בַּמְּשִׂימוֹת, בְּמָסָךְ הַבַּיִת'), 1800);
        if (K) kNarrate(`יוֹפִי! הַנִּסּוּי מְחַכֶּה לְךָ בַּבַּיִת. תַּעֲשׂוּ אוֹתוֹ יַחַד, אַתָּה וְ${plain(SET.helperName || 'אַבָּא')}!`);
        draw();
      };
    };
    draw();
    if (K) kNarrate(`נִסּוּי! ${s.title}. ${how.join(' ')} רוֹצֶה לִרְאוֹת סִרְטוֹן שֶׁל הַנִּסּוּי, אוֹ לַעֲשׂוֹת אוֹתוֹ בַּבַּיִת? אֶפְשָׁר גַּם וְגַם!`);
  }
  /** 🧪 שאלת תמונות לקטנים (בגן): שאלה בקול, 2–3 תמונות. טעות = רמז ועוד ניסיון אחד */
  function renderKQ(s) {
    setActions(''); hideSheet(); setProg(L.step / L.lvl.steps.length * 100); drawJourney();
    const myL = L, myStep = L.step; let miss = 0;
    frame(`<div class="kq"><div class="qlabel">🔬 ${tx('שְׁאֵלָה שֶׁל מַדְעָן')}</div><button class="kq-say" id="kqSay">🔊</button>
      <p class="story kq-q">${tx(s.q)}</p><div class="kq-opts">${s.opts.map((o, i) => `<button class="kq-opt" data-i="${i}"><span>${o.e}</span><b>${tx(o.w)}</b></button>`).join('')}</div></div>`, null, '');
    const say = () => kNarrate(s.q);
    say(); $('#kqSay').onclick = () => { sound('tap'); say(); };
    root.querySelectorAll('.kq-opt').forEach(b => b.onclick = () => {
      if (L !== myL || L.step !== myStep) return;
      const i = +b.dataset.i;
      if (i === s.answer) {
        b.classList.add('ok'); root.querySelectorAll('.kq-opt').forEach(x => x.disabled = true);
        if (!L.replay && miss === 0) { S.tasks++; S.firstTry++; }
        const n = earn(miss ? 4 : 8); addCoins(n, b); sound('ok'); confetti(20);
        showSheet('good', '⭐'.repeat(miss ? 1 : 3), gain(n), 1300); kNarrate(KPRAISE[Math.floor(Math.random() * KPRAISE.length)]);
        setTimeout(() => { if (!destroyed && screen === 'level' && L === myL && L.step === myStep) next(); }, 1600);
        return;
      }
      miss++; L.mistakes++; shake(b); sound('bad');
      if (miss === 1) { b.disabled = true; kNarrate(s.hint || 'כִּמְעַט! נְנַסֶּה עוֹד פַּעַם.'); return; }
      root.querySelectorAll('.kq-opt').forEach(x => { x.disabled = true; if (+x.dataset.i === s.answer) x.classList.add('ok'); });
      kNarrate(`הַתְּשׁוּבָה הִיא: ${s.opts[s.answer].w}.`);
      setTimeout(() => { if (!destroyed && screen === 'level' && L === myL && L.step === myStep) next(); }, 2200);
    });
  }

  /* ---------------- 🎬 סרטון בתוך הסיפור ---------------- */
  function renderVideo(s) {
    const v = s.v, t = TOPICS[s.topic] || { title: '' }, line = `רֶגַע! מָצָאתִי בִּשְׁבִילְךָ סִרְטוֹן קָצָר עַל ${v.about || t.title}. רוֹצֶה לִרְאוֹת?`;
    frame(`${guideHTML(true)}<div class="vid-intro"><div class="qlabel">🎬 ${tx('סִרְטוֹן')}</div>
      <button class="vid-thumb" id="vidGo">${v.id ? `<img src="${ytThumb(v.id)}" alt="">` : v.poster ? `<img src="${v.poster}" alt="">` : ''}<span class="vid-play">▶</span></button>
      <p class="story">${tx(line)}</p></div>`, null, `<button class="btn ghost" id="vidSkip">${tx('אַחַר כָּךְ')}</button>` + go('vidGo2', `▶ ${tx('לִצְפּוֹת')}`, 'go', ''));
    kNarrate(line);
    const play = () => { sound('tap'); openVideo(v, watched => {
      if (watched && !(S.videosSeen || []).includes(videoKey(v))) { S.videosSeen = [...(S.videosSeen || []), videoKey(v)]; const n = earn(15); addCoins(n, $('#coinsPill')); showSheet('good', '🎬 ' + tx('צָפִיתָ בַּסִּרְטוֹן!'), gain(n), 1300); save(); }
      store.log('video', { level: L.lvl.id, video: videoKey(v), title: v.title, watched });
      setTimeout(() => { if (screen === 'level') next(); }, watched ? 1300 : 200);
    }); };
    $('#vidGo').onclick = play; $('#vidGo2').onclick = play;
    $('#vidSkip').onclick = () => { sound('tap'); store.log('video_skip', { level: L.lvl.id, video: videoKey(v) }); next(); };
  }
  /** נגן נעול בחלון: בלי כפתורי יוטיוב ובלי קישורים החוצה; נסגר כשהסרטון נגמר. done(watched) */
  function openVideo(v, done) {
    const box = document.createElement('div'); box.className = 'vbox';
    box.innerHTML = `<div class="vb-card"><div class="vb-frame"><div id="vbPlayer"></div><div class="vb-shield" id="vbShield"></div>
        <div class="vb-paused" id="vbPaused"><span>▶</span></div><div class="vb-msg" id="vbMsg"></div></div>
      <div class="vb-bar"><button class="vb-btn" id="vbPlay">⏸</button><div class="vb-prog"><i id="vbProg"></i></div><button class="vb-btn" id="vbClose">✕</button></div></div>`;
    root.appendChild(box); audio.duck(true); try { tts && tts.cancel(); } catch (e) {}
    const q = sel => box.querySelector(sel);
    let player = null, playing = false, maxPct = 0, closed = false, tick = null, vReady = false;
    const setPlaying = on => { playing = on; q('#vbPlay').textContent = on ? '⏸' : '▶'; q('#vbPaused').classList.toggle('on', !on); };
    const close = watched => { if (closed) return; closed = true; clearInterval(tick); try { player && player.destroy && player.destroy(); } catch (e) {} box.remove(); audio.duck(false); done(!!watched || maxPct >= .8); };
    const toggle = () => { if (!player) return; try { if (playing) player.pauseVideo ? player.pauseVideo() : player.pause(); else player.playVideo ? player.playVideo() : player.play(); } catch (e) {} };
    q('#vbShield').onclick = toggle; q('#vbPaused').onclick = toggle; q('#vbPlay').onclick = toggle; q('#vbClose').onclick = () => { sound('tap'); close(false); };
    const prog = (cur, dur) => { if (!dur) return; const p = cur / dur; maxPct = Math.max(maxPct, p); q('#vbProg').style.width = (p * 100).toFixed(1) + '%'; };
    if (v.src) {   // סרטון שלנו
      q('#vbPlayer').outerHTML = `<video id="vbPlayer" src="${v.src}" ${v.poster ? `poster="${v.poster}"` : ''} playsinline controlslist="nodownload noplaybackrate" disablepictureinpicture></video>`;
      player = q('#vbPlayer'); player.onplay = () => setPlaying(true); player.onpause = () => setPlaying(false); player.onended = () => close(true);
      player.ontimeupdate = () => prog(player.currentTime, player.duration); player.play().catch(() => setPlaying(false)); return;
    }
    const start = () => {
      if (closed) return;
      player = new window.YT.Player(q('#vbPlayer'), { videoId: v.id, host: 'https://www.youtube-nocookie.com',
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, fs: 0, disablekb: 1, controls: 0, cc_load_policy: 0, origin: location.origin },
        events: { onReady: e => { vReady = true; try { e.target.playVideo(); } catch (x) {} tick = setInterval(() => { try { prog(e.target.getCurrentTime(), e.target.getDuration()); } catch (x) {} }, 500); },
          onStateChange: e => { if (e.data === 0) close(true); else if (e.data === 1) setPlaying(true); else if (e.data === 2) setPlaying(false); },
          onError: () => { q('#vbMsg').textContent = tx('הַסִּרְטוֹן לֹא נִטְעַן. נַמְשִׁיךְ בַּסִּפּוּר!'); q('#vbMsg').classList.add('on'); setTimeout(() => close(false), 2500); } } });
    };
    const failMsg = () => { if (vReady || closed) return; q('#vbMsg').textContent = tx('הַסִּרְטוֹן לֹא נִטְעַן. נַמְשִׁיךְ בַּסִּפּוּר!'); q('#vbMsg').classList.add('on'); setTimeout(() => close(false), 2500); };
    setTimeout(failMsg, 14000);   // הנגן לא התחיל (אין חיבור ליוטיוב) – לא נשארים מול מסך שחור
    if (window.YT && window.YT.Player) start();
    else {
      const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch (e) {} start(); };
      if (!document.getElementById('ytApi')) { const sc = document.createElement('script'); sc.id = 'ytApi'; sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc); }
      setTimeout(() => { if (!player && !closed) { q('#vbMsg').textContent = tx('הַסִּרְטוֹן לֹא נִטְעַן. נַמְשִׁיךְ בַּסִּפּוּר!'); q('#vbMsg').classList.add('on'); setTimeout(() => close(false), 2500); } }, 9000);
    }
    setPlaying(false); q('#vbPaused').classList.remove('on');
  }

  /* ---------------- 🎁 תיבת אוצר: נוגעים 3 פעמים – והיא נפתחת. בפנים: מטבעות או כוח למרוץ ---------------- */
  function renderChest() {
    frame(`<div class="chest-step"><div class="qlabel">🎁 ${tx('תֵּבַת אוֹצָר!')}</div>
      <button class="chest-big" id="chestBtn" aria-label="🎁"><span class="cb-glow"></span>${icon('chest')}<span class="cb-taps" id="cbTaps">3</span></button>
      <p class="story" id="chestTxt">${tx('מָצָאתָ תֵּבָה בְּאֶמְצַע הַדֶּרֶךְ! גַּע בָּהּ 3 פְּעָמִים כְּדֵי לִפְתֹּחַ אוֹתָהּ.')}</p></div>`, null, '');
    let taps = 0; const btn = $('#chestBtn');
    btn.onclick = () => {
      taps++; sound(taps < 3 ? 'tap' : 'chest'); btn.classList.remove('wob'); void btn.offsetWidth; btn.classList.add('wob');
      $('#cbTaps').textContent = Math.max(0, 3 - taps);
      if (taps < 3) return;
      btn.onclick = null; btn.classList.add('open'); confetti(45);
      const boost = !L.replay && Math.random() < .45, kinds = Object.keys(BOOST), kind = kinds[Math.floor(Math.random() * kinds.length)];
      let html;
      if (boost) { L.boosts = [...(L.boosts || []), kind]; drawPow(); html = `<span class="cb-prize">${BOOST[kind][0]}</span><b>${tx('כֹּחַ לַמֵּרוֹץ:')} ${tx(BOOST[kind][1])}!</b><small>${tx(kind === 'shield' ? 'מִכְשׁוֹל אֶחָד לֹא יַעֲצֹר אוֹתְךָ' : kind === 'magnet' ? 'הַמַּטְבְּעוֹת נִמְשָׁכִים אֵלֶיךָ מִכָּל הַמַּסְלוּלִים' : 'כָּל מַטְבֵּעַ בַּמֵּרוֹץ שָׁוֶה כָּפוּל')}</small>`; }
      else { const n = earn(L.replay ? 5 : 15 + Math.floor(Math.random() * 4) * 5); addCoins(n, btn); html = `<span class="cb-prize">🪙</span><b>${plus(n)} ${tx('מַטְבְּעוֹת!')}</b>`; }
      $('#chestTxt').innerHTML = `<span class="cb-out">${html}</span>`;
      setTimeout(() => { setActions(go('nx', tx('הַמְשֵׁךְ'))); $('#nx').onclick = () => { sound('page'); next(); }; }, 700);
    };
  }

  /* ---------------- 🏆 שאלת אלוף ---------------- */
  function renderAluf(s) {
    const order = s.options.map((_, i) => i).sort(() => Math.random() - .5);
    frame(`<div class="aluf-head">${icon('trophy')} ${tx('שְׁאֵלַת אַלּוּף')} <small>${tx('נִסָּיוֹן אֶחָד')} · ${plus(earn(25))} ${icon('coin')}</small></div>
      <div class="question">${tx(s.q)}</div>
      <div class="options">${order.map((i, k) => `<button class="opt" data-i="${i}"><span class="ob">${LETTERS[k]}</span><span>${tx(s.options[i])}</span></button>`).join('')}</div>
      <div class="feedback" id="fb"></div>`, 'aluf');
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      app.querySelectorAll('.opt').forEach(x => x.disabled = true);
      const ok = +b.dataset.i === s.answer;
      const right = app.querySelector(`.opt[data-i="${s.answer}"]`); right.classList.add('right');
      S.tasks++;
      if (ok) {
        S.firstTry++; S.aluf = { ...(S.aluf || {}), [L.lvl.id]: true }; save();
        sound('win'); confetti(30); addCoins(earn(25), b);
      } else { b.classList.add('wrong'); sound('bad'); loseCoin(b); save(); }
      store.log('aluf', { level: L.lvl.id, ok });
      const btn = `<button class="btn ${ok ? 'go' : 'gold'}" id="alNext">${tx('הַמְשֵׁךְ')} ${icon('next')}</button>`;
      if (ok) showSheet('good', tx('אַלּוּף אֲמִתִּי!'), tx('זָכַרְתָּ אֶת כָּל הַדַּף!') + ' ' + gain(earn(25)), 0, btn);
      else showSheet('bad', tx('לֹא נוֹרָא!'), tx('הַתְּשׁוּבָה הַנְּכוֹנָה מְסֻמֶּנֶת בְּיָרֹק. בַּפַּעַם הַבָּאָה!'), 0, btn);
      $('#alNext').onclick = () => { hideSheet(); next(); };
    });
  }

  /* ---------------- 🏆 זירת הטריוויה ---------------- */
  const headOf = p => keeperSVG(p.eq || {}, { head: true, look: p.look || DEFAULT_LOOK });
  function renderArena(s) {
    setFocus(askLeave, 'arena'); setActions('');
    const myL = L, myStep = L.step, alive = () => !destroyed && screen === 'level' && L === myL && myL.step === myStep;
    const later = (fn, ms) => { const t = setTimeout(() => { if (alive()) fn(); }, ms); timers.push(t); return t; };
    checkWeek(); ensureWeek(S);
    const TQ = SET.arenaSec || arenaSec(S.skill), qs = s.quiz.slice(0, arenaQs(S.skill)), luck = Math.random(), played = S.arena.played || 0;   // זמן לשאלה לפי מהירות הקריאה
    const me = { id: 'me', me: true, look: S.look, eq: S.equipped, total: 0, got: 0 };
    const bots = pickRivals(S.name).map(r => ({ ...r, total: 0, got: 0 }));
    const players = [me, ...bots];
    let qi = 0, right = 0;
    const pname = p => p.me ? tx('אַתָּה') : tx(p.name);
    const ranked = () => [...players].sort((a, b) => b.total - a.total || (a.me ? -1 : b.me ? 1 : 0));
    const slot = p => `<span class="ar-av">${headOf(p)}</span><b>${pname(p)}</b>${p.me ? `<small>${esc(S.name || '')}</small>` : BOT_TAG()}`;
    const chip = p => `<div class="ar-chip ${p.me ? 'me' : ''}" data-id="${p.id}"><span class="ar-av">${headOf(p)}</span><b>${pname(p)}</b><span class="ar-pts">${p.total}</span><span class="ar-gain"></span></div>`;

    // 1. מחפשים מתחרים – כ־5 שניות: כל מושב "מגלגל" פרצופים עד שמישהו נכנס
    const heads = RIVALS.map(r => headOf(r)), joinAt = [900, 1750, 2650, 3550, 4450].map(t => t + Math.round(Math.random() * 200));
    app.innerHTML = `<div class="panel arena-lobby">
      <div class="ar-banner">${icon('trophy')}<span>${tx('זִירַת הַטְּרִיוְיָה')}</span></div>
      ${tipHTML('arena')}<p class="ar-sub">${tx('שִׁשָּׁה שׁוֹמְרֵי זְמַן מֵהָאָקָדֶמְיָה שֶׁל יוּבַל.')} ${qs.length} ${tx('שְׁאֵלוֹת עַל הַדַּף. מִי יַעֲנֶה הֲכִי נָכוֹן – וַהֲכִי מַהֵר?')}</p>
      <div class="ar-search"><span class="ar-radar"><i></i></span><div class="ar-meter"><b id="arCount">1/6</b><div class="qbar"><i id="arFill" style="width:16%"></i></div></div></div>
      <div class="ar-slots">${players.map((p, i) => `<div class="ar-slot ${p.me ? 'me in' : 'spin'}" data-i="${i}">${p.me ? slot(p) : `<span class="ar-av ar-roll">${heads[i % heads.length]}</span><b class="ar-looking">${tx('מְחַפֵּשׂ...')}</b>`}</div>`).join('')}</div>
      <div class="ar-feed" id="arFeed"></div>
      <div class="ar-status" id="arStatus"><span class="dots"><i></i><i></i><i></i></span> ${tx('מְחַפְּשִׂים שׁוֹמְרִים פְּנוּיִים...')}</div></div>`;
    let joined = 1;
    bots.forEach((b, k) => {
      const el = app.querySelector(`.ar-slot[data-i="${k + 1}"]`), roll = el && el.querySelector('.ar-roll');
      let n = k * 3;
      const spin = setInterval(() => { if (!alive() || !roll || !roll.isConnected) { clearInterval(spin); return; } roll.innerHTML = heads[(n++) % heads.length]; if (n % 4 === 0) sound('tick'); }, 120);
      timers.push(spin);
      later(() => {
        clearInterval(spin); if (!el) return;
        el.classList.remove('spin'); el.innerHTML = slot(b); el.classList.add('in'); sound('pop');
        joined++; $('#arCount').textContent = `${joined}/6`; $('#arFill').style.width = (joined / 6 * 100) + '%';
        const girl = b.look && b.look.body === 'girl';
        $('#arFeed').insertAdjacentHTML('afterbegin', `<div class="ar-join"><span class="ar-av">${headOf(b)}</span><span><b>${tx(b.name)}</b> ${tx(girl ? 'הִצְטָרְפָה לַזִּירָה!' : 'הִצְטָרֵף לַזִּירָה!')} ${BOT_TAG()}</span></div>`);
        const feed = $('#arFeed'); while (feed.children.length > 2) feed.lastChild.remove();
      }, joinAt[k]);
    });
    later(() => {
      app.querySelector('.ar-search')?.classList.add('full');
      $('#arStatus').innerHTML = `${icon('check')} ${tx('כֻּלָּם כָּאן! מוּכָן?')}`; sound('levelup');
      setActions(`<div class="grow"></div><button class="btn go big" id="arGo">${tx('אֲנִי מוּכָן!')} ${icon('next')}</button>`);
      $('#arGo').onclick = countdown;
    }, joinAt[joinAt.length - 1] + 450);

    // 2. ספירה לאחור
    function countdown() {
      setActions(''); let n = 3;
      const show = () => {
        app.innerHTML = `<div class="ar-count"><span>${n || tx('צֵא!')}</span></div>`;
        sound(n ? 'beep' : 'go');
        if (n === 0) { later(askQ, 650); return; }
        n--; later(show, 800);
      };
      show();
    }

    // 3. שאלה
    function askQ() {
      const q = qs[qi], order = q.tf ? [0, 1] : q.options.map((_, i) => i).sort(() => Math.random() - .5);
      setProg(qi / qs.length * 100); hideSheet();
      app.innerHTML = `<div class="arena"><div class="ar-strip">${ranked().map(chip).join('')}</div>
        <div class="panel ar-q"><div class="ar-meta"><span class="tagp">${tx('שְׁאֵלָה')} ${qi + 1}/${qs.length}</span><div class="ar-timer" id="arTW"><i id="arT"></i></div><span class="ar-secs" id="arS">${TQ}</span></div>
        <div class="question">${tx(q.q)}</div>
        <div class="options ${q.tf ? 'tf' : ''}">${order.map((i, k) => `<button class="opt" data-i="${i}"><span class="ob">${q.tf ? icon(i === 0 ? 'check' : 'cross') : LETTERS[k]}</span><span>${tx(q.options[i])}</span></button>`).join('')}</div></div></div>`;
      const t0 = performance.now(); let done = false, lastSec = TQ;
      const markBot = b => { if (b.answered) return; b.answered = true; app.querySelector(`.ar-chip[data-id="${b.id}"]`)?.classList.add('answered'); };
      bots.forEach(b => { b.answered = false; b.got = 0; b.t = TQ * (.2 + Math.random() * .42) * (1.2 - b.skill * .35); b.to = later(() => markBot(b), b.t * 1000); });
      const tInt = setInterval(() => {
        if (!alive() || done) { clearInterval(tInt); return; }
        const left = Math.max(0, TQ - (performance.now() - t0) / 1000);
        const bar = $('#arT'); if (bar) bar.style.width = (left / TQ * 100) + '%';
        const sec = Math.ceil(left);
        if (sec !== lastSec) { lastSec = sec; const se = $('#arS'); if (se) se.textContent = sec; if (sec <= 5) { $('#arTW')?.classList.add('low'); if (sec > 0) sound('tick'); } }
        if (left <= 0) finishQ(null, TQ);
      }, 100);
      timers.push(tInt);
      function finishQ(choice, el) {
        if (done) return; done = true; clearInterval(tInt);
        app.querySelectorAll('.opt').forEach(x => x.disabled = true);
        const ok = choice === q.answer; if (ok) right++;
        me.got = ok ? 100 + speedPts(el, TQ) : 0;
        if (choice == null) sound('buzz');
        let wait = 900;
        bots.forEach(b => { if (!b.answered) { const d = 250 + Math.random() * 650; wait = Math.max(wait, d + 250); clearTimeout(b.to); later(() => markBot(b), d); } });
        later(() => reveal(choice, ok), wait);
      }
      app.querySelectorAll('.opt').forEach(b => b.onclick = () => { sound('tap'); b.classList.add('picked'); finishQ(+b.dataset.i, (performance.now() - t0) / 1000); });
      keyHandler = e => { const k = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]; const b = k != null && app.querySelectorAll('.opt')[k]; if (b && !b.disabled) b.click(); };
    }

    // 4. חשיפה וניקוד
    function reveal(choice, ok) {
      const q = qs[qi];
      bots.forEach(b => { b.right = Math.random() < b.skill * .95; b.got = b.right ? 100 + speedPts(b.t, TQ) : 0; });
      me.total += me.got;
      settleRound(me, bots, allowedAbove(right, qi + 1, played, luck));
      app.querySelector(`.opt[data-i="${q.answer}"]`)?.classList.add('right');
      if (choice != null && !ok) app.querySelector(`.opt[data-i="${choice}"]`)?.classList.add('wrong');
      if (ok) { sound('ok'); showSheet('good', tx(pick(PRAISE)), gain(me.got), 1900); }
      else { sound('bad'); if (choice != null) loseCoin(app.querySelector(`.opt[data-i="${choice}"]`)); showSheet('bad', choice == null ? tx('נִגְמַר הַזְּמַן!') : tx('לֹא הַפַּעַם...'), tx('הַתְּשׁוּבָה הַנְּכוֹנָה מְסֻמֶּנֶת בְּיָרֹק'), 1900); }
      players.forEach(p => {
        const c = app.querySelector(`.ar-chip[data-id="${p.id}"]`); if (!c) return;
        c.classList.remove('answered'); c.querySelector('.ar-pts').textContent = p.total;
        const g = c.querySelector('.ar-gain'); g.textContent = p.got ? '+' + p.got : '0'; g.className = 'ar-gain show ' + (p.got ? 'up' : 'zero');
      });
      later(() => { const st = app.querySelector('.ar-strip'); if (st) { st.innerHTML = ranked().map(chip).join(''); st.classList.add('reorder'); } }, 1350);
      later(() => { qi++; if (qi < qs.length) askQ(); else results(); }, 2700);
    }

    // 5. פודיום
    function results() {
      setProg(100); setActions(''); hideSheet(); keyHandler = null;
      app.innerHTML = `<div class="ar-drum"><div class="ar-banner">${icon('trophy')}<span>${tx('וְהַמְּנַצֵּחַ הוּא...')}</span></div><span class="dots big"><i></i><i></i><i></i></span></div>`;
      sound('drumroll');
      later(podium, 1550);
    }
    function podium() { arenaPodium(players, right, qs.length); }
  }

  /* ---------------- 🏃 מֵרוֹץ הַסִּפּוּר (במקום הזירה): רצים בעולם של הפרק, ובכל שער עונים על שאלה מהסיפור ---------------- */
  let runCtl = null;
  function renderRun(s) {
    setFocus(askLeave, 'arena'); setActions(''); hideSheet(); keyHandler = null;
    const myL = L, myStep = L.step, alive = () => !destroyed && screen === 'level' && L === myL && myL.step === myStep;
    checkWeek(); ensureWeek(S);
    const TQ = SET.arenaSec || arenaSec(S.skill), N = arenaQs(S.skill);   // בלי שעון: הזמן רק לבונוס מהירות
    // מרוץ ארוך יותר: שאלות המרוץ של הפרק, ואם אין מספיק – מילה חסרה מדפי הפרק ושאלת האלוף
    const extra = [...(ALUF[L.lvl.id] ? [ALUF[L.lvl.id]] : []), ...L.lvl.steps.filter(x => x.t === 'read').sort(() => Math.random() - .5).slice(0, 8).map(x => clozeQuestion(x.lines)).filter(Boolean)]
      .filter((q, i, a) => { const k = plain(q.q); return !L.lvl.steps.some(x => x.t !== 'arena' && x.q && plain(x.q) === k) && !s.quiz.some(x => plain(x.q) === k) && a.findIndex(y => plain(y.q) === k) === i; });
    const pool = [...s.quiz, ...extra], qs = pool.slice(0, N);
    // 🎯 היריבים נקבעים לפני היציאה – לפי רמת המרוץ (70% ניצחונות) והממוצע שלך. כך המקום בטבלה תלוי רק במה שתעשה
    const RC = compState(S, 'race'), ref = RC.ref || 160, field = raceField(pickRivals(S.name), qs.length, ref, RC.lv);
    const placeAt = (gi, sc) => 1 + field.filter(b => (b.cum[gi] || 0) > sc).length;
    const first = !(S.tips || {}).run; S.tips = { ...(S.tips || {}), run: true };
    const lv = runLevel(S.skill), hints = (S.skill.run.n || 0) < 2; save();   // רמה לפי ההצלחה במרוצים הקודמים; בשני המרוצים הראשונים – רמזים
    app.innerHTML = `<div class="runwrap" id="runHost"></div>`;
    window.scrollTo(0, 0);
    const how = (e, t) => `<div class="rn-how"><span>${e}</span><b>${tx(t)}</b></div>`;
    runCtl = startRun($('#runHost'), {
      qs: qs.map(q => ({ ...q, q: tx(q.q), options: q.options.map(x => tx(x)) })),
      sceneName: L.lvl.scene, look: S.look || DEFAULT_LOOK, eq: S.equipped || {}, sound, TQ, alive, coinIcon: icon('coin'),
      level: lv, nOpts: runOptions(S.skill), hints, boosts: L.boosts || [],
      spare: pool.slice(N).map(q => ({ ...q, q: tx(q.q), options: q.options.map(x => tx(x)) })),
      onGate: (gi, sc) => { const p = placeAt(gi, sc); return `${p === 1 ? '🥇' : p === 2 ? '🥈' : p === 3 ? '🥉' : '📍'} ${tx('מָקוֹם')} <b>${p}</b>/${field.length + 1}`; },
      labels: { question: tx('שַׁעַר'), pick: tx('בְּחַר תְּשׁוּבָה – וְתָרוּץ דֶּרֶךְ הַשַּׁעַר שֶׁלָּהּ!'), answer: tx('הַתְּשׁוּבָה הַנְּכוֹנָה:'), finish: tx('סִיּוּם'),
        finished: tx('🏁 הִגַּעְתָּ!'), go: `${tx('יוֹצְאִים לַדֶּרֶךְ!')} ${icon('next')}`, start: tx('רוּץ!'),
        hintJump: `⬆️ ${tx('מִכְשׁוֹל! הַחְלֵק לְמַעְלָה – וְתִקְפֹּץ')}`, hintSide: `👈👉 ${tx('הַחְלֵק הַצִּדָּה – אֶל הַמַּטְבְּעוֹת')}`,
        retry: tx('כִּמְעַט! נַסֵּה שׁוּב – יֵשׁ לְךָ עוֹד נִסָּיוֹן'), other: tx('לֹא נוֹרָא! הִנֵּה שְׁאֵלָה אַחֶרֶת'), shield: tx('הַמָּגֵן שָׁמַר עָלֶיךָ!') },
      introHTML: `<div class="rn-title">🏃 ${tx('מֵרוֹץ הַסִּפּוּר')}</div><div class="rn-lv">${'⚡'.repeat(lv)}<span>${tx('רָמָה')} ${lv}</span></div>
        <div class="rn-rivals">${field.map(b => `<span class="rn-rv" title="${tx(b.name)}">${headOf(b)}</span>`).join('')}<small>${tx('5 יְרִיבִים רָצִים אִתְּךָ')} · ${tx('דַּרְגָּה')} ${Math.floor(RC.lv)}</small></div>
        <p>${tx(first ? 'רָצִים בָּעוֹלָם שֶׁל הַפֶּרֶק! בְּכָל שַׁעַר יֵשׁ שְׁאֵלָה עַל הַסִּפּוּר – בּוֹחֲרִים תְּשׁוּבָה, וְרָצִים דֶּרֶךְ הַשַּׁעַר שֶׁלָּהּ.' : `${qs.length} שְׁעָרִים, ${qs.length} שְׁאֵלוֹת עַל הַסִּפּוּר. מוּכָן?`)}</p>
        ${(L.boosts || []).length ? `<div class="rn-boost-in">${tx('הַכֹּחוֹת שֶׁאָסַפְתָּ בַּפֶּרֶק:')} ${L.boosts.map(b => `<span title="${tx(BOOST[b][1])}">${BOOST[b][0]}</span>`).join('')}</div>` : ''}
        <div class="rn-hows">${how('👈👉', 'מַחְלִיקִים לַצְּדָדִים – עוֹבְרִים מַסְלוּל')}${how('👆', 'מַחְלִיקִים לְמַעְלָה – קוֹפְצִים')}${how('🪙', 'אוֹסְפִים מַטְבְּעוֹת')}${how('🚪', 'בַּשַּׁעַר – בּוֹחֲרִים תְּשׁוּבָה')}</div>`,
      onProgress: p => setProg(p),
      onDone: r => { runCtl = null; if (alive()) runResults(r, qs, TQ, lv, field); },
    });
  }
  /** אחרי המרוץ: אותם מתחרים כמו בזירה (בלי לראות אותם רצים), פודיום וטבלת השבוע */
  function runResults(r, qs, TQ, lv, field) {
    hideSheet(); setProg(100);
    // המשחק לומד: הבנת הנקרא מהשערים, ורמת המרוץ מהמטבעות וההתנגשויות
    r.answers.forEach(a => { adapted(noteAnswer(S.skill, 'comp', a.first)); if (a.dim) noteTopic('dimStat', a.dim, a.first); });
    const ch = noteRun(S.skill, r), nlv = S.skill.run.lv; adapted(ch);
    // התוצאה האמיתית: הנקודות שלך מול הנקודות שנקבעו ליריבים לפני היציאה
    const me = { id: 'me', me: true, look: S.look, eq: S.equipped, total: r.score, got: 0 };
    const bots = field.map(b => ({ ...b, total: b.final }));
    const ok = r.answers.filter(a => a.ok).length, win = bots.every(b => r.score > b.total);
    const RC = compState(S, 'race'), oldLv = RC.lv, n = Math.max(1, qs.length);
    RC.ref = Math.round(((RC.ref || r.score / n) * .7 + (r.score / n) * .3)); noteComp(S, 'race', win); save();
    arenaPodium([me, ...bots], ok, qs.length, { mode: 'run', bonusCoins: r.coins, hits: r.hits, compLv: oldLv,
      chips: `<span class="rchip ${nlv > lv ? 'lvup' : ''}">⚡ ${tx('רָמָה')} ${nlv}${nlv > lv ? ' <bdi dir="ltr" class="up">▲</bdi>' : ''}</span>` });
  }

  /** הפודיום בסוף זירה או מרוץ: מקום, מטבעות, טבלת השבוע. extra – פרסים נוספים (למשל מטבעות שנאספו במרוץ) */
  function arenaPodium(players, right, nq, o = {}) {
      const me = players.find(p => p.me), pname = p => p.me ? tx('אַתָּה') : tx(p.name);
      const ranked = () => [...players].sort((a, b) => b.total - a.total || (a.me ? -1 : b.me ? 1 : 0));
      const R = ranked(), my = R.findIndex(p => p.me) + 1;
      S.arena.played = (S.arena.played || 0) + 1;
      if (my === 1) { S.arena.wins = (S.arena.wins || 0) + 1; S.aluf = { ...(S.aluf || {}), [L.lvl.id]: true }; }
      S.arena.best = S.arena.best ? Math.min(S.arena.best, my) : my;
      const board = updateWeek(S, players), w = S.arena.week, wRank = board.findIndex(r => r.me) + 1, wPrev = w.lastRank || 0; w.lastRank = wRank;
      S.tasks += nq; S.firstTry += right; save(); checkBadges();
      const prize = earn([0, 40, 30, 25, 15, 10, 10][my] + (o.bonusCoins || 0));
      store.log('arena', { level: L.lvl.id, rank: my, right, of: nq, points: me.total, week: wRank, mode: o.mode || 'arena', coins: o.bonusCoins || 0, hits: o.hits || 0 });
      const stand = (p, place) => p ? `<div class="pd pd${place} ${p.me ? 'me' : ''}"><span class="pd-av">${keeperSVG(p.eq || {}, { look: p.look || DEFAULT_LOOK })}</span>
        <b>${pname(p)}</b><small>${p.total}</small><div class="pd-block"><span>${place}</span></div></div>` : '';
      const msg = my === 1 ? (o.mode === 'run' ? 'נִצַּחְתָּ בַּמֵּרוֹץ! אַתָּה הָאַלּוּף שֶׁל הַדַּף!' : 'נִצַּחְתָּ בַּזִּירָה! אַתָּה הָאַלּוּף שֶׁל הַדַּף!') : my <= 3 ? 'עָלִיתָ לַפּוֹדְיוּם! כָּל הַכָּבוֹד!' : (o.mode === 'run' ? 'כִּמְעַט בַּפּוֹדְיוּם! בַּמֵּרוֹץ הַבָּא תַּצְלִיחַ עוֹד יוֹתֵר.' : 'כִּמְעַט בַּפּוֹדְיוּם! בַּזִּירָה הַבָּאָה תַּצְלִיחַ עוֹד יוֹתֵר.');
      app.innerHTML = `<div class="panel ar-results">
        <div class="ar-banner">${icon(my === 1 ? 'crown' : 'trophy')}<span>${tx(msg)}</span></div>
        <div class="podium">${stand(R[1], 2)}${stand(R[0], 1)}${stand(R[2], 3)}</div>
        <div class="ar-rest">${R.slice(3).map((p, k) => `<div class="ar-row ${p.me ? 'me' : ''}"><span class="ar-place">${k + 4}</span><span class="ar-av">${headOf(p)}</span><b>${pname(p)}</b><span class="ar-pts">${p.total}</span></div>`).join('')}</div>
        <div class="rewards">
          <span class="rchip">${icon('check')} ${right}/${nq} ${tx('נְכוֹנוֹת')}</span>
          ${o.chips || ''}<span class="rchip">${icon('coin')} ${plus(prize)}</span>
          <span class="rchip">${icon('crown')} ${tx('מָקוֹם')} ${wRank} ${tx('בַּשָּׁבוּעַ')}${wPrev && wRank < wPrev ? ` <bdi dir="ltr" class="up">▲${wPrev - wRank}</bdi>` : ''}</span>
          ${leagueTag() ? `<span class="rchip">${leagueTag()}</span>` : ''}
        </div></div>`;
      addCoins(prize, app.querySelector('.pd.me') || $('#coinsPill'));
      if (my <= 3) { sound('cheer'); confetti(my === 1 ? 80 : 45); } else sound('ok');
      setActions(`<button class="btn ghost" id="arBoard">${icon('crown')} ${tx('טַבְלַת הַשָּׁבוּעַ')}</button><div class="grow"></div><button class="btn go" id="arDone">${tx('הַמְשֵׁךְ')} ${icon('next')}</button>`);
      $('#arBoard').onclick = showBoard;
      $('#arDone').onclick = () => { setActions(''); next(); };
    }

  /** הטבלה השבועית */
  function showBoard() {
    checkWeek();
    const board = leaderboard(S), w = S.arena.week, byId = Object.fromEntries(RIVALS.map(r => [r.id, r]));
    const lg = has('league') && S.league ? LEAGUES[S.league.tier] : null, nxl = lg && LEAGUES[S.league.tier + 1];
    overlay(`<div class="ar-banner small">${icon('crown')}<span>${tx('טַבְלַת הַשָּׁבוּעַ')}</span></div>
      ${lg ? `<div class="league-line" style="--lc:${lg.c}"><span class="le">${lg.e}</span><b>${tx('לִיגַת')} ${tx(lg.name)}</b><small>${nxl ? `${tx('3 הָרִאשׁוֹנִים בְּסוֹף הַשָּׁבוּעַ עוֹלִים לְלִיגַת')} ${tx(nxl.name)} ${nxl.e}` : tx('הַלִּיגָה הֲכִי גְּבוֹהָה!')}</small></div>` : ''}
      <p class="small" style="margin:0 0 6px">${w.games ? tx(SET.endGame === 'arena' ? 'הַנְּקֻדּוֹת מִכָּל הַזִּירוֹת הַשָּׁבוּעַ. הַטַּבְלָה מִתְאַפֶּסֶת בְּיוֹם רִאשׁוֹן.' : 'הַנְּקֻדּוֹת מִכָּל הַמֵּרוֹצִים הַשָּׁבוּעַ. הַטַּבְלָה מִתְאַפֶּסֶת בְּיוֹם רִאשׁוֹן.') : tx(SET.endGame === 'arena' ? 'עוֹד לֹא הִשְׁתַּתַּפְתָּ הַשָּׁבוּעַ. כָּל דַּף נִגְמָר בְּזִירָה!' : 'עוֹד לֹא הִשְׁתַּתַּפְתָּ הַשָּׁבוּעַ. כָּל דַּף נִגְמָר בְּמֵרוֹץ!')}</p>
      <div class="lb">${board.slice(0, 8).map((r, i) => { const p = r.me ? { me: true, look: S.look, eq: S.equipped } : byId[r.id];
        return `<div class="lb-row ${r.me ? 'me' : ''} ${i < 3 ? 'top' : ''}"><span class="ar-place">${i + 1}</span><span class="ar-av">${headOf(p)}</span>
          <span class="lb-name"><b>${r.me ? esc(S.name || tx('אַתָּה')) : tx(p.name)}</b>${r.me ? `<small>${tx('אַתָּה')}</small>` : BOT_TAG()}</span><span class="ar-pts">${r.pts}</span></div>`; }).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn go" id="lbOk">${tx('סָגוּר')}</button></div>`);
    $('#lbOk').onclick = closeOverlay;
  }

  /* ---------------- אימון שומרי הזמן: הסבר על המשחק לילד ---------------- */
  let tour = null;
  function maybeTutorial() {
    if (overlayOpen() || tour) return;
    // 🆕 לפני הפתיחה: סיור "מָה זֶה מָה" בבית – והוא נגמר בכפתור שפותח את הספר
    if (!S.done.includes('p1')) {
      if (!S.homeTour && screen === 'worlds') setTimeout(() => { if (screen === 'worlds' && !tour && !overlayOpen() && !S.homeTour) startTour('worlds', true); }, 400);
      return;
    }
    if (!S.look) { showCreator(() => goHome()); return; }
    if (S.tutorialDone) return;
    if (screen !== 'worlds') { showWorlds(); return; }
    setTimeout(() => { if (screen === 'worlds' && !tour && !overlayOpen()) startTour('after', true); }, 500);
  }
  /** רק צעדים שהדבר שלהם באמת מוצג עכשיו (למשל בלי "אנגלית" אם ההורה כיבה) */
  const visEl = sel => sel.split(',').map(x => app.parentElement.querySelector(x.trim())).find(e => e && e.getClientRects().length && !e.closest('[hidden]'));
  const vis = steps => steps.filter(st => !st.sel || visEl(st.sel));
  /** סיור "מָה זֶה מָה": כל צעד מצביע על דבר אחד במסך, במשפט אחד קצר (ונקרא בקול למי שצריך) */
  function tourSteps(kind, first) {
    const h = helper(), fresh = !S.done.includes('p1');
    const pp = SET.pagesPerDay === 1 ? 'דַּף אֶחָד חָדָשׁ' : `${['', '', 'שְׁנֵי', 'שְׁלֹשָׁה', 'אַרְבָּעָה', 'חֲמִשָּׁה'][SET.pagesPerDay] || SET.pagesPerDay} דַּפִּים חֲדָשִׁים`;
    const box = (ic, b, t) => `<div class="tg-box"><span class="tg-ic">${ic}</span><b>${tx(b)}</b>${t ? `<span>${tx(t)}</span>` : ''}</div>`;
    if (kind === 'worlds') {
      // 🐣 גן: סיור מלא בבית – כל דבר במסך מוקרא ומודגש. נגמר בבית: הילד בוחר בעצמו לאן להיכנס (לא קופצים לבד לסיפור)
      if (KIDS()) return [
        { sel: null, icon: 'crown', title: 'בָּרוּךְ הַבָּא לְשׁוֹמְרֵי הַזְּמַן!', text: 'כָּאן מַצִּילִים אֶת הַגִּבּוֹרִים מֵהַסִּפּוּרִים. בּוֹא נִרְאֶה מָה יֵשׁ כָּאן!' },
        { sel: '#hubBtn', text: 'הַבַּיִת הַקָּטָן לְמַעְלָה מַחֲזִיר לַבַּיִת הַגָּדוֹל – שָׁם הָעִיר וְהַמִּשְׂחָקִים.' },
        { sel: '#playBtn', text: 'הַכַּפְתּוֹר הַיָּרֹק הַגָּדוֹל – סִפּוּר! אֲנִי מַקְרִיא לְךָ, וּבַדֶּרֶךְ מְשַׂחֲקִים בְּאוֹתִיּוֹת וּבְמִסְפָּרִים.' },
        { sel: '.lobby .quests', text: 'מְשִׂימוֹת הַיּוֹם. גּוֹמְרִים מְשִׂימָה – וּמְקַבְּלִים פְּרָס.' },
        { sel: '.lobby .worlds', text: fresh ? 'הָעוֹלָמוֹת: חָלָל, יָם, קְסָמִים וְעוֹד. הֵם נִפְתָּחִים אַחֲרֵי הַסִּפּוּר הָרִאשׁוֹן.' : 'הָעוֹלָמוֹת: חָלָל, יָם, קְסָמִים וְעוֹד. נוֹגְעִים בְּעוֹלָם – וְנִכְנָסִים.' },
        { sel: '#tab-practice', text: 'חֲדַר הָאִימּוּנִים: מָלֵא מִשְׂחָקִים שֶׁל אוֹתִיּוֹת וּמִסְפָּרִים.' },
        { sel: '#tab-shop', text: 'הַחֲנוּת: קוֹנִים בְּגָדִים וְכוֹבָעִים לַשּׁוֹמֵר שֶׁלְּךָ – בְּמַטְבְּעוֹת.' },
        { sel: '#tab-cards', text: 'הָאֹסֶף: כָּאן שׁוֹמְרִים אֶת הַתָּגִים וְהַקְּלָפִים שֶׁאַתָּה מְקַבֵּל.' },
        { sel: '#ticketsBtn', text: `כַּרְטִיסִים! מְקַבְּלִים עַל כָּל דַּף שֶׁמַּצִּילִים – וּמַחֲלִיפִים אוֹתָם בִּפְרָס ${/^[אהעחר]/.test(bare(h)) ? 'מֵ' : 'מִ'}${h}.` },
        { sel: '#helpBtn', text: 'שָׁכַחְתָּ מָה לַעֲשׂוֹת? גַּע בְּסִימַן הַשְּׁאֵלָה – וַאֲנִי אַסְבִּיר שׁוּב.' },
        { sel: '#playBtn', text: 'עַכְשָׁו אַתָּה בּוֹחֵר! רוֹצֶה סִפּוּר? גַּע בַּכַּפְתּוֹר הַיָּרֹק. רוֹצֶה לְשַׂחֵק? גַּע בַּחֲדַר הָאִימּוּנִים לְמַטָּה.' },
      ];
      return [
        { sel: null, icon: 'crown', title: fresh ? 'בָּרוּךְ הַבָּא לְשׁוֹמְרֵי הַזְּמַן!' : 'מָה זֶה מָה?', text: fresh ? 'כָּאן מַצִּילִים אֶת הַגִּבּוֹרִים מֵהַמּוֹחֵק. סִיּוּר קָצָר: מָה זֶה מָה?' : 'סִיּוּר קָצָר בְּשׁוֹמְרֵי הַזְּמַן: מָה זֶה מָה?' },
        { sel: '#hubBtn', text: '🏠 הַבַּיִת: חוֹזְרִים לַבַּיִת הַגָּדוֹל – שָׁם הָעִיר, הַשַּׁחְמָט וְכָל הַמִּשְׂחָקִים.' },
        { sel: '#coinsPill', text: 'מַטְבְּעוֹת: מַרְוִיחִים אוֹתָם בַּמִּשְׂחָק – וְקוֹנִים בָּהֶם בְּגָדִים לַשּׁוֹמֵר.' },
        { sel: '#ticketsBtn', text: `כַּרְטִיסִים: מְקַבְּלִים עַל כָּל דַּף שֶׁמַּצִּילִים – וּמַחֲלִיפִים בִּפְרָס אֲמִתִּי ${/^[אהעחר]/.test(bare(h)) ? 'מֵ' : 'מִ'}${h}!` },
        { sel: '#streakPill', text: 'הָאֵשׁ: כַּמָּה יָמִים בָּרֶצֶף הִצַּלְתָּ דַּף. מַצִּילִים דַּף כָּל יוֹם – וְהִיא גְּדֵלָה.' },
        { sel: '.lobby .quests', text: 'מְשִׂימוֹת הַיּוֹם: גּוֹמְרִים מְשִׂימָה – וּמְקַבְּלִים פְּרָס קָטָן.' },
        { sel: '.lobby .worlds', text: 'הָעוֹלָמוֹת: גִּבּוֹרִים, חָלָל, אוֹקְיָנוֹס וְעוֹד. מָה שֶׁבָּחַרְתָּ – מוֹפִיעַ רִאשׁוֹן.' },
        { sel: '#tab-practice', text: 'חֲדַר הָאִימּוּנִים: מִשְׂחָקִים קְצָרִים שֶׁל חֶשְׁבּוֹן, כְּתִיבָה וְחִידוֹת.' },
        { sel: '#tabbar', text: 'לְמַטָּה: כָּל הַמְּקוֹמוֹת שֶׁל שׁוֹמְרֵי הַזְּמַן. הַכַּפְתּוֹר "שׁוֹמְרֵי הַזְּמַן" תָּמִיד מַחֲזִיר לְכָאן.' },
        { sel: '#helpBtn', text: 'שָׁכַחְתָּ מָה זֶה מָה? סִימַן הַשְּׁאֵלָה לְמַעְלָה מַסְבִּיר כָּל מָסָךְ.' },
        { sel: '#playBtn', text: fresh ? 'וְזֶה הַכַּפְתּוֹר הֲכִי חָשׁוּב: מִכָּאן מַתְחִילִים אֶת הַסִּפּוּר. עַכְשָׁו – אַתָּה בּוֹחֵר מָה לַעֲשׂוֹת!' : 'הַכַּפְתּוֹר הַגָּדוֹל: מִכָּאן מַמְשִׁיכִים לַסִּפּוּר הַבָּא.' },
      ];
    }
    // 🏠 הבית הכללי: כל דלת – משפט אחד. נגמר בבחירה של הילד
    if (kind === 'hub') {
      const tk = `${/^[אהעחר]/.test(bare(h)) ? 'מֵ' : 'מִ'}${h}`;
      if (KIDS()) return vis([
        { sel: null, icon: 'crown', title: 'בָּרוּךְ הַבָּא הַבַּיְתָה!', text: 'זֶה הַבַּיִת הַגָּדוֹל שֶׁלְּךָ. מִכָּאן הוֹלְכִים לְכָל הַמִּשְׂחָקִים. בּוֹא נִרְאֶה!' },
        { sel: '#doorStory', text: 'שׁוֹמְרֵי הַזְּמַן: סִפּוּרִים עַל גִּבּוֹרִים. אֲנִי מַקְרִיא לְךָ.' },
        { sel: '#doorCity', text: 'הָעִיר שֶׁלְּךָ: בּוֹנִים בָּתִּים, שׁוֹתְלִים וְאוֹפִים לֶחֶם.' },
        { sel: '#doorPlay', text: 'חֲדַר הַמִּשְׂחָקִים: אוֹתִיּוֹת וּמִסְפָּרִים.' },
        { sel: '.hub-stats', text: `כָּאן הַמַּטְבְּעוֹת וְהַכַּרְטִיסִים שֶׁלְּךָ. כַּרְטִיסִים מַחֲלִיפִים בִּפְרָס ${tk}!` },
        { sel: null, icon: 'star', title: 'עַכְשָׁו אַתָּה בּוֹחֵר!', text: 'גַּע בְּדֶלֶת – וַאֲנִי אַגִּיד לְךָ מָה יֵשׁ בָּהּ. גַּע שׁוּב – וְנִכְנָסִים.' },
      ]);
      return vis([
        { sel: null, icon: 'crown', title: 'בָּרוּךְ הַבָּא הַבַּיְתָה!', text: 'זֶה הַבַּיִת הַגָּדוֹל שֶׁל הַמִּשְׂחָק. מִכָּאן נִכְנָסִים לְכָל מָקוֹם, וּלְכָאן חוֹזְרִים. סִיּוּר קָצָר?' },
        { sel: '#hubMe', text: 'זֶה הַשּׁוֹמֵר שֶׁלְּךָ. נוֹגְעִים בּוֹ – וּמַלְבִּישִׁים אוֹתוֹ בַּחֲנוּת.' },
        { sel: '.hub-stats', text: `מַטְבְּעוֹת, כַּרְטִיסִים, יָמִים בָּרֶצֶף וְהַמּוּזֵאוֹן. אֶת הַכַּרְטִיסִים מַחֲלִיפִים בִּפְרָס אֲמִתִּי ${tk}!` },
        { sel: '.hub-today', text: `מָה הִרְוַחְתָּ הַיּוֹם. עַד ${+SET.dailyTicketCap || 3} כַּרְטִיסִים בְּכָל יוֹם.` },
        { sel: '#doorStory', text: 'שׁוֹמְרֵי הַזְּמַן: מַצִּילִים גִּבּוֹרִים מֵהַמּוֹחֵק, פֶּרֶק אַחֲרֵי פֶּרֶק. הַדֶּלֶת פּוֹתַחַת אֶת הַבַּיִת שֶׁל שׁוֹמְרֵי הַזְּמַן.' },
        { sel: '#doorEp', text: 'קִצּוּר דֶּרֶךְ: קוֹפְצִים יָשָׁר לַפֶּרֶק הַבָּא בַּסִּפּוּר הַקּוֹלִי.' },
        { sel: '#doorCity', text: 'עִיר מִשֶּׁלִּי: בּוֹנִים עִיר וּמְמַלְּאִים הַזְמָנוֹת לַתּוֹשָׁבִים – וּבַדֶּרֶךְ קוֹרְאִים וּפוֹתְרִים תַּרְגִּילִים.' },
        { sel: '#doorPlay', text: 'חֲדַר הַמִּשְׂחָקִים: אִימּוּנִים קְצָרִים בְּחֶשְׁבּוֹן, כְּתִיבָה וְחִידוֹת.' },
        { sel: '#doorEn', text: 'אַנְגְּלִית: מְדַבְּרִים עִם דִּיאָנָה, הַמּוֹרָה לְאַנְגְּלִית.' },
        { sel: '#doorChess', text: 'שַׁחְמָט: לוֹמְדִים אֵיךְ כָּל כְּלִי זָז – וּמְשַׂחֲקִים.' },
        { sel: '#doorMap', text: 'כָּל הַגִּבּוֹרִים: הַמַּפָּה. בּוֹחֲרִים גִּבּוֹר – וְקוֹפְצִים לַסִּפּוּר שֶׁלּוֹ.' },
        { sel: '#doorShop', text: 'הַחֲנוּת: קוֹנִים בְּגָדִים וְחַיּוֹת לַשּׁוֹמֵר – בְּמַטְבְּעוֹת.' },
        { sel: '#hubHelp', text: 'שָׁכַחְתָּ מָה זֶה מָה? סִימַן הַשְּׁאֵלָה מַרְאֶה אֶת הַסִּיּוּר שׁוּב.' },
        { sel: '#hubBye', text: 'סִיַּמְתָּ לְהַיּוֹם? נוֹגְעִים כָּאן – וְרוֹאִים מָה הִרְוַחְתָּ וּמָה מְחַכֶּה מָחָר.' },
        { sel: null, icon: 'star', title: 'עַכְשָׁו אַתָּה בּוֹחֵר!', text: 'לְאָן נִכְנָסִים קֹדֶם? וּמִכָּל מָקוֹם – הַ🏠 מַחֲזִיר לְכָאן.' },
      ]);
    }
    // 🏙️ העיר: מה זה מה במסך העיר. בסוף – היד של העיר ממשיכה להראות מה לעשות
    if (kind === 'city') {
      const st = S.city || {}, fresh = !(st.ob >= 99);
      const end = { sel: null, icon: 'star', title: 'בְּהַצְלָחָה, רֹאשׁ הָעִיר!', text: fresh ? 'עַכְשָׁו הַיָּד 👆 תַּרְאֶה לְךָ מָה לַעֲשׂוֹת, צַעַד אַחֲרֵי צַעַד.' : 'הַכַּפְתּוֹר 👉 לְמַטָּה תָּמִיד אוֹמֵר מָה כְּדַאי לַעֲשׂוֹת עַכְשָׁו.' };
      if (KIDS()) return vis([
        { sel: null, icon: 'crown', title: 'הָעִיר שֶׁלְּךָ!', text: 'כָּאן בּוֹנִים בָּתִּים, שׁוֹתְלִים, וְאוֹפִים לֶחֶם לַתּוֹשָׁבִים.' },
        { sel: '.cy-view', text: 'זֹאת הָעִיר. גּוֹרְרִים בָּאֶצְבַּע כְּדֵי לָזוּז, וְנוֹגְעִים בְּבַיִת כְּדֵי לַעֲבֹד בּוֹ.' },
        { sel: '.cy-pills', text: 'לְבֵנִים, מַטְבְּעוֹת וְכַרְטִיסִים. מְקַבְּלִים אוֹתָם כְּשֶׁעוֹזְרִים לַתּוֹשָׁבִים.' },
        { sel: '.cy-home', text: 'הַבַּיִת הַצָּהֹב מַחֲזִיר לַבַּיִת הַגָּדוֹל.' },
        end,
      ]);
      return vis([
        { sel: null, icon: 'crown', title: 'בָּרוּךְ הַבָּא לָעִיר שֶׁלְּךָ!', text: 'כָּאן בּוֹנִים עִיר, מְגַדְּלִים וְאוֹפִים – וּבַדֶּרֶךְ קוֹרְאִים הַזְמָנוֹת וּפוֹתְרִים תַּרְגִּילִים. סִיּוּר קָצָר?' },
        { sel: '.cy-lvl', text: 'הָרָמָה שֶׁל הָעִיר. כָּל עֲבוֹדָה נוֹתֶנֶת כּוֹכָבִים – וּכְשֶׁהַפַּס מִתְמַלֵּא, הָעִיר עוֹלָה רָמָה וְנִפְתָּחִים בִּנְיָנִים חֲדָשִׁים.' },
        { sel: '.cy-pills', text: 'לְבֵנִים לִבְנִיָּה, מַטְבְּעוֹת וְכַרְטִיסִים. מַרְוִיחִים אוֹתָם כְּשֶׁמְּמַלְּאִים הַזְמָנוֹת.' },
        { sel: '.cy-view', text: 'זֹאת הָעִיר. גּוֹרְרִים כְּדֵי לָזוּז, וְנוֹגְעִים בְּבִנְיָן כְּדֵי לַעֲבֹד בּוֹ: לֶאֱפוֹת, לְנַסֵּר, לִשְׁתֹּל.' },
        { sel: '.cy-zoom', text: 'פְּלוּס וּמִינוּס מְקָרְבִים וּמַרְחִיקִים. הַמַּטָּרָה מַחֲזִירָה לְמֶרְכַּז הָעִיר.' },
        { sel: '.cy-goals', text: 'הַמְּשִׂימוֹת שֶׁל הָעִיר: גּוֹמְרִים אוֹתָן – וְעוֹלִים רָמָה מַהֵר יוֹתֵר.' },
        { sel: '.cy-nav', text: 'לְמַטָּה: לִבְנוֹת, הַזְמָנוֹת שֶׁל הַתּוֹשָׁבִים, הַתּוֹשָׁבִים עַצְמָם, וְהַמַּחְסָן.' },
        { sel: '.cy-home', text: '🏠 חוֹזְרִים לַבַּיִת הַגָּדוֹל. הָעִיר נִשְׁמֶרֶת וּמְחַכָּה לְךָ.' },
        { sel: '.cy-help', text: 'שָׁכַחְתָּ מָה זֶה מָה? סִימַן הַשְּׁאֵלָה מַרְאֶה אֶת הַסִּיּוּר שׁוּב.' },
        end,
      ]);
    }
    // אחרי הפתיחה: מה קורה מעכשיו + עזרה + מתנה
    if (kind === 'after') {
      if (KIDS()) return [{ sel: null, icon: 'chest', title: 'מַתָּנָה!', say: K_SCREEN.tour3, text: K_SCREEN.tour3, gift: true }];
      return [
        { sel: null, icon: 'star', title: 'הַדַּף הָרִאשׁוֹן נִצַּל!', html: `<div class="tg-list">
            ${box(icon('map'), 'עַכְשָׁו כָּל הָעוֹלָמוֹת פְּתוּחִים', 'בּוֹחֲרִים גִּבּוֹר – וְקוֹפְצִים לַסִּפּוּר שֶׁלּוֹ.')}
            ${box(icon('book'), 'לְכָל גִּבּוֹר שִׁבְעָה פְּרָקִים', 'כְּמוֹ סִדְרָה: כָּל פֶּרֶק נִגְמָר בְּמֶתַח.')}
            ${SET.noDailyLimit ? '' : box(icon('moon'), `כָּל יוֹם ${SET.pagesPerDay === 1 ? 'נִפְתָּח' : 'נִפְתָּחִים'} ${pp}`, 'בַּלַּיְלָה הַסֵּפֶר נָח – וּמָחָר מַמְשִׁיכִים.')}</div>`,
          say: `עַכְשָׁו כָּל הָעוֹלָמוֹת פְּתוּחִים. לְכָל גִּבּוֹר שִׁבְעָה פְּרָקִים, כְּמוֹ סִדְרָה.${SET.noDailyLimit ? '' : ` וְכָל יוֹם נִפְתָּחִים ${pp}.`}` },
        { sel: null, icon: 'bulb', title: 'נִתְקַעְתָּ?', html: `<div class="coach-help">
            <div>${icon('book')}<b>${tx('לִקְרֹא שׁוּב')}</b><span>${tx('הַתְּשׁוּבָה מְחַכָּה בַּסִּפּוּר.')}</span></div>
            <div>${icon('phone')}<b>${tx('טֵלֵפוֹן לְ')}${h}</b><span>${tx('פַּעַם אַחַת בְּכָל כְּנִיסָה – בְּחִנָּם.')}</span></div>
          </div><p class="coach-text">${tx('וְאִם טוֹעִים? זֶה בְּסֵדֶר גָּמוּר. מְנַסִּים שׁוּב!')}</p>`,
          say: `נִתְקַעְתָּ? קוֹרְאִים שׁוּב אֶת הַסִּפּוּר, אוֹ מִתְקַשְּׁרִים לְ${h}. וְאִם טוֹעִים – זֶה בְּסֵדֶר גָּמוּר.` },
        { sel: null, icon: 'chest', title: 'מַתָּנָה מִמֶּנִּי!', text: 'אַרְבָּעִים מַטְבְּעוֹת לַחֲנוּת. בּוֹא נִקְנֶה לַשּׁוֹמֵר שֶׁלְּךָ בֶּגֶד רִאשׁוֹן!', gift: true },
      ];
    }
    // ❓ בכל מסך: מה זה מה – מצביעים על הדברים שבמסך
    const T = {
      map: [{ sel: '.wtabs', text: 'לְמַעְלָה: הָעוֹלָמוֹת. נוֹגְעִים – וְעוֹבְרִים לְעוֹלָם אַחֵר.' },
        { sel: '.wpin.sel, .wpin', text: 'כָּל עִגּוּל הוּא גִּבּוֹר. נוֹגְעִים בּוֹ – וְרוֹאִים אֶת הַפְּרָקִים שֶׁלּוֹ.' },
        { sel: '#nextCta, .next-cta', text: 'הַכַּפְתּוֹר הַזֶּה קוֹפֵץ לַפֶּרֶק הַבָּא.' }],
      shop: [{ sel: '.stage', text: 'זֶה הַשּׁוֹמֵר שֶׁלְּךָ – וְכַמָּה מַטְבְּעוֹת יֵשׁ לְךָ.' },
        { sel: '.shop-tabs', text: 'בּוֹחֲרִים סוּג: כּוֹבָעִים, בְּגָדִים, חַיּוֹת וְעוֹד.' },
        { sel: '.shop-grid .sitem', text: 'נוֹגְעִים בְּפָרִיט – מְנַסִּים אוֹתוֹ עַל הַשּׁוֹמֵר – וְקוֹנִים בְּמַטְבְּעוֹת.' }],
      cards: [{ sel: '.album', text: 'הָאַלְבּוֹמִים: לְכָל גִּבּוֹר יֵשׁ אַלְבּוֹם.' },
        { sel: '.cards', text: 'כָּל פֶּרֶק שֶׁמַּצִּילִים – קְלָף חָדָשׁ. נוֹגְעִים בִּקְלָף – וְקוֹרְאִים עָלָיו.' }],
      practice: [{ sel: '.pr-goal', text: 'עוֹשִׂים שָׁלֹשׁ תַּחֲנוֹת – וּמְקַבְּלִים עוֹד כַּרְטִיס.' },
        { sel: '.stations', text: 'כָּל תַּחֲנָה הִיא אִימּוּן אַחֵר: חֶשְׁבּוֹן, כְּתִיבָה, חִידוֹת וְעוֹד.' }],
      tickets: [{ sel: '.tk-big', text: 'כָּאן רוֹאִים כַּמָּה כַּרְטִיסִים יֵשׁ לְךָ.' },
        { sel: '.rw-grid', text: `הַפְּרָסִים שֶׁסְּגַרְתֶּם יַחַד. נוֹגְעִים בִּפְרָס – וְ${h} מְקַבֵּל בַּקָּשָׁה.` }],
    };
    return (T[kind] || []).filter(st => !st.sel || st.sel.split(',').some(x => app.parentElement.querySelector(x.trim())));
  }
  const hasTour = kind => !KIDS() && tourSteps(kind, false).length > 0;
  function startTour(kind, first) {
    const steps = tourSteps(kind, first);
    if (!steps.length) return false;
    tour = { steps, i: 0, first, kind };
    $('#coach').classList.remove('hidden');
    drawTour();
    return true;
  }
  // (נשאר בשביל הבדיקות והכפתורים הישנים)
  function startTutorial(first) { return startTour(first && S.done.includes('p1') ? 'after' : 'worlds', first); }
  function endTour(then) {
    $('#coach').classList.add('hidden'); $('#coachHole').style.display = 'none';
    const t = tour; tour = null;
    if (t && t.first && t.kind === 'worlds') { S.homeTour = 1; save(); store.log('home_tour_done', {}); setTimeout(() => { if (screen === 'worlds') bump($('#playBtn')); }, 300); }
    if (t && t.first && t.kind === 'after') { S.tutorialDone = true; save(); store.log('tutorial_done', {}); }
    if (t && t.first && t.kind === 'hub') { S.hubTour = 1; save(); store.log('hub_tour_done', {}); }
    if (t && t.first && t.kind === 'city') { S.cityTour = 1; save(); store.log('city_tour_done', {}); }
    if (t && t.kind === 'city' && cityApi && cityApi.resume) { try { cityApi.resume(); } catch (e) {} }
    if (then) then();
  }
  const sayable = t => String(t || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/([!?.:])\s*\./g, '$1').replace(/\s+/g, ' ').trim();
  async function drawTour() {
    const t = tour; if (!t) return;
    const st = t.steps[t.i], last = t.i === t.steps.length - 1;
    const hole = $('#coachHole'), card = $('#coachCard');
    let el = null;
    if (st.sel) { el = st.sel.split(',').map(x => app.parentElement.querySelector(x.trim())).find(Boolean); }
    const tall = el && el.getBoundingClientRect().height > window.innerHeight * .45;
    if (el && !el.closest('#topbar') && !el.closest('#tabbar')) {
      // רכיב גבוה (משימות, עולמות): הכותרת שלו למעלה והכרטיס למטה. רכיב קטן: באמצע. גלילה מיידית – כדי שהמסגרת תיפול בדיוק עליו
      if (tall) { el.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -(($('#topbar')?.offsetHeight || 60) + 14)); }
      else el.scrollIntoView({ block: 'center', behavior: 'instant' });
      await new Promise(r => setTimeout(r, 160));
    }
    if (tour !== t) return;
    const body = st.html || `<p class="coach-text">${tx(st.text)}</p>`;
    const goBtn = st.go ? `<button class="btn go" id="coachGo">${icon('book')} ${tx('יוֹצְאִים לַדֶּרֶךְ!')}</button>`
      : st.gift ? `<button class="btn gold" id="coachGift">${icon('shop')} ${tx('לַחֲנוּת!')}</button>`
      : `<button class="btn go" id="coachNext">${last ? tx('הֵבַנְתִּי!') : tx('הָלְאָה')} ${icon('next')}</button>`;
    card.innerHTML = `<button class="coach-skip" id="coachSkip" title="סְגִירָה">${icon('close')} ${tx(t.first ? 'דַּלֵּג' : 'סְגִירָה')}</button>${st.icon ? `<div class="coach-icon">${icon(st.icon)}</div>` : ''}${st.title ? `<h3 class="display">${tx(st.title)}</h3>` : ''}
      <div class="coach-who"><img src="/guide/yuval.jpg" alt=""><b>${tx(GUIDE.name)}</b></div><div class="coach-body">${body}</div>
      <div class="coach-foot">${t.i > 0 ? `<button class="btn ghost" id="coachPrev" title="${tx('חֲזָרָה')}">${tx('חֲזָרָה')}</button>` : ''}<div class="coach-dots">${t.steps.map((_, i) => `<i class="${i === t.i ? 'on' : ''}"></i>`).join('')}</div>
      ${goBtn}</div>`;
    card.classList.remove('coach-in'); void card.offsetWidth; card.classList.add('coach-in');
    const line = sayable(st.say || [st.title, st.text || card.querySelector('.coach-body')?.innerText].filter(Boolean).join('. '));
    if (VOICE()) kNarrate(line);
    if ($('#coachPrev')) $('#coachPrev').onclick = () => { if (t.i > 0) { kSay(''); t.i--; drawTour(); } };
    const W = window.innerWidth, Hh = window.innerHeight;
    if (el) {
      const r = el.getBoundingClientRect(), pad = 8;
      Object.assign(hole.style, { display: 'block', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' });
      const cw = Math.min(420, W - 32), ch = card.offsetHeight;
      let top = r.bottom + 18; if (top + ch > Hh - 12) top = r.top - ch - 18;
      if (tall || top < 12) top = Math.max(12, Hh - ch - 12);   // אין מקום מעל/מתחת: הכרטיס בתחתית המסך
      const left = Math.min(Math.max(16, r.left + r.width / 2 - cw / 2), W - cw - 16);
      Object.assign(card.style, { width: cw + 'px', left: left + 'px', top: top + 'px' });
    } else {
      Object.assign(hole.style, { display: 'block', left: W / 2 + 'px', top: Hh / 2 + 'px', width: '0px', height: '0px' });
      const cw = Math.min(460, W - 32);
      Object.assign(card.style, { width: cw + 'px', left: (W - cw) / 2 + 'px', top: Math.max(12, (Hh - card.offsetHeight) / 2) + 'px' });
    }
    sound('page');
    const nb = $('#coachNext');
    if (nb) nb.onclick = () => { kSay(''); if (last) { endTour(); return; } t.i++; drawTour(); };
    if ($('#coachGo')) $('#coachGo').onclick = () => { kSay(''); endTour(() => { sound('magic'); showCover(); }); };
    $('#coachSkip').onclick = () => {
      kSay(''); const gift = t.first && t.kind === 'after'; endTour();
      if (gift) { addCoins(40, $('#coinsPill')); sound('coin'); }   // מתנת הפתיחה גם למי שדילג
    };
    // 👆 נגיעה במה שמודגש (למשל "גַּע בַּכַּפְתּוֹר הַגָּדוֹל") = הכפתור הראשי של השלב
    $('#coach').onclick = e => {
      if (tour !== t || !e.target.isConnected || card.contains(e.target)) return;   // לחיצה על כפתור שכבר הוחלף (הצעד הבא צויר) – לא מדלגים צעד נוסף
      const r = hole.getBoundingClientRect(); if (!r.width || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      if (last && el && !st.go && !st.gift) { kSay(''); endTour(); el.click(); return; }   // הצעד האחרון: נגיעה במה שמודגש = נכנסים אליו (הבחירה של הילד)
      ($('#coachGo') || $('#coachGift') || $('#coachNext'))?.click();
    };
    const gb = $('#coachGift');
    if (gb) gb.onclick = () => { kSay(''); endTour(); addCoins(40, $('#coinsPill')); sound('magic'); showShop(); };
  }

  /* ---------------- כריכה: הפעם הראשונה ---------------- */
  function showCover() {
    screen = 'cover'; setTab(null); kgEl.classList.remove('onhub'); kgEl.classList.add('bare'); audio.music('story');
    // הגיבורים מסתובבים סביב הספר – וכל כמה שניות אחד מהם מהבהב ונמחק לרגע
    // 🌍 מסביב לספר – כל העולמות (חלל, קסם, אוקיינוס, שוקולד, ניסויים, מדינות) בין הגיבורים. מה שהילד בחר – ראשון
    const favW = topicWorlds(pfOf(S));
    const NICK = { stories: 'הַשּׁוֹקוֹלָד', science: 'חָלָל', magic: 'קֶסֶם', nature: 'אוֹקְיָנוֹס', lab: 'נִסּוּיִים', geo: 'מְדִינוֹת' };
    const others = WORLDS.filter(w => w.id !== 'history' && NICK[w.id] && LEVELS[w.id] && chaptersOf(w.id).some(c => playableOf(c).length))
      .sort((a, b) => (favW.includes(b.id) ? 1 : 0) - (favW.includes(a.id) ? 1 : 0))
      .map(w => { const f = playableOf(chaptersOf(w.id).find(c => playableOf(c).length))[0]; return { name: NICK[w.id], art: f.scene || 'library', e: w.e }; });
    const hist = heroesOf('history').slice(0, Math.max(4, 12 - others.length)).map(c => { const f = c.levels.find(l => !l.locked) || c.levels[0], pos = MAPPOS[c.id] || {}; return { name: c.name, art: pos.art || f.scene || 'library', e: pos.e }; });
    const ring = []; for (let k = 0; k < Math.max(others.length, hist.length); k++) { if (others[k]) ring.push(others[k]); if (hist[k]) ring.push(hist[k]); }
    const n = ring.length;
    const meds = ring.map((c, i) => `<span class="cv-md" style="--a:${(360 / n * i).toFixed(1)}deg;--d:${(i * .9).toFixed(1)}s"><span class="cv-mdi"><span class="cv-pic">${scene(c.art, {})}</span>${c.e ? `<span class="cv-emb">${c.e}</span>` : ''}<b>${tx(c.name)}</b></span></span>`).join('');
    const lines = ['יֵשׁ כָּאן סֵפֶר מְיֻחָד מְאוֹד... וְהוּא חִכָּה רַק לְךָ.', 'אַתָּה רוֹאֶה מִסָּבִיב? גִּבּוֹרִים, חָלָל, קֶסֶם, אוֹקְיָנוֹס... הַכֹּל מַתְחִיל לְהֵעָלֵם!',
      'בַּלַּיְלָה שָׁמַעְתִּי רַעַשׁ בַּסִּפְרִיָּה... מִישֶׁהוּ הָיָה כָּאן.', 'לְחַץ עַל הַכַּפְתּוֹר הַצָּהֹב – וְנִכָּנֵס פְּנִימָה יַחַד! 📖'];
    app.innerHTML = `<div class="cover2">
      <div class="cv-bg">${scene('library', { night: true })}</div>${sparkles(22)}
      <button class="cv-eyes" id="cvEyes" aria-label=""><i></i><i></i></button>
      <div class="st-greet cv-greet talk" id="stGreet"><button class="st-host" id="yuvalBtn" title="${tx('יוּבַל')}"><img src="/guide/yuval.jpg" alt=""><span class="st-wave"><i></i><i></i><i></i><i></i></span><span class="st-tag">🎙️ ${tx('יוּבַל')}</span></button>
        <div class="st-bubble"><b>${S.name ? esc(S.name) + '!' : tx('שָׁלוֹם!')} ${tx('סוֹף סוֹף הִגַּעְתָּ.')}</b><span id="yuvalSay">${words(lines[0])}</span></div></div>
      <div class="cv-stage"><div class="cv-rays"></div><div class="cv-orbit">${meds}</div>
        <div class="book3d" id="book">
          <div class="book-pages"></div>
          <div class="book-cover"><div class="bc-frame">${LOGO}<div class="bc-title">${tx('סֵפֶר הַזְּמַן')}</div><div class="bc-sub">${tx('שׁוֹמְרֵי הַזְּמַן')}</div></div></div>
          <div class="book-glow"></div>
        </div></div>
      <button class="btn gold mega" id="openBook">${icon('book')} ${tx('פְּתַח אֶת הַסֵּפֶר')}</button>
      <p class="cv-hint">${tx('בְּתוֹךְ הַסֵּפֶר מְחַכִּים גִּבּוֹרִים, חָלָל, קֶסֶם, אוֹקְיָנוֹס וְעוֹד הַרְבֵּה... וּמִישֶׁהוּ מְנַסֶּה לִמְחֹק הַכֹּל.')}</p>
      <button class="btn ghost cv-home" id="cvHome">${icon('home')} ${tx('חֲזָרָה הַבַּיְתָה')}</button>
    </div>`;
    if (KIDS()) setTimeout(() => { if (screen === 'cover' && !kLocked) kNarrate(K_SCREEN.cover); }, 500);
    let yi = 0;
    const say = t => { $('#yuvalSay').innerHTML = words(t); const g = $('#stGreet'); g.classList.add('talk'); clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove('talk'), 2600); };
    $('#stGreet')._t = setTimeout(() => $('#stGreet')?.classList.remove('talk'), 3000);
    $('#yuvalBtn').onclick = () => { yi = (yi + 1) % lines.length; say(lines[yi]); sound('pop'); bump($('#yuvalBtn')); kNarrate(lines[yi]); };
    $('#cvEyes').onclick = () => { $('#cvEyes').classList.add('gone'); sound('whoosh'); const t = 'רָאִיתָ אֶת זֶה?! מִישֶׁהוּ מִסְתַּתֵּר שָׁם בַּחֹשֶׁךְ...'; say(t); kNarrate(t); };
    $('#cvHome').onclick = () => { sound('page'); kgEl.classList.remove('bare', 'onhub'); goHome(true); };
    $('#openBook').onclick = () => {
      $('#openBook').disabled = true; sound('magic'); $('.cover2').classList.add('opening');
      $('#book').classList.add('open');
      setTimeout(() => { const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 900); }, 900);
      setTimeout(() => playLevel('history', 0), 1250);
    };
  }

  function askExit() {
    // ⚙️ תפריט אחד: מוזיקה, עזרה, החלפת שחקן, אזור ההורים (בלי קוד)
    const parents = () => { store.flush?.(); opts.onExit?.(); };
    const sLbl = () => { const p = audio.prefs; return p.music ? '🎵 ' + tx('מוּזִיקָה: פּוֹעֶלֶת') : p.sfx ? '🔔 ' + tx('רַק צְלִילִים') : '🔇 ' + tx('שֶׁקֶט'); };
    overlay(`<h2 class="display" style="margin:0 0 12px">⚙️ ${tx('תַּפְרִיט')}</h2>
      <div class="v2menu exit-opts"><button class="btn ghost" id="exSound">${sLbl()}</button>
      ${screen === 'level' ? '' : `<button class="btn ghost" id="exHelp">❓ ${tx('אֵיךְ מְשַׂחֲקִים')}</button>`}
      ${opts.onSwitch ? `<button class="btn ghost" id="exSwitch">🔄 ${tx('הַחְלָפַת שַׂחְקָן')}</button>` : ''}
      <button class="btn ghost" id="exParent">👨‍👩‍👧 ${tx('אֵזוֹר הַהוֹרִים')}</button>
      <button class="btn go" id="exStay">${tx('מַמְשִׁיכִים לְשַׂחֵק')}</button></div>`);
    $('#exSound').onclick = () => { audio.cycle(); soundIcon(); $('#exSound').innerHTML = sLbl(); sound('tap'); };
    if ($('#exHelp')) $('#exHelp').onclick = () => { closeOverlay(); setTimeout(() => $('#helpBtn').onclick(), 50); };
    if ($('#exSwitch')) $('#exSwitch').onclick = () => { store.flush?.(); opts.onSwitch(); };
    $('#exParent').onclick = parents;
    $('#exStay').onclick = closeOverlay;
  }

  /* ---------------- חיבורים ---------------- */
  let keyHandler = null;
  const onKey = e => keyHandler && keyHandler(e);
  document.addEventListener('keydown', onKey);
  const TAB_GO = { home: () => showWorlds(), map: () => showMap(S.lastWorld && openWorlds().includes(S.lastWorld) ? S.lastWorld : mapWorld), practice: () => showPractice(), shop: () => showShop(), cards: () => showCards() };
  root.querySelectorAll('.tab').forEach(b => b.onclick = () => { sound('page'); TAB_GO[b.dataset.tab](); });
  // 🛡️ נגיעה בסרגל הלשוניות תמיד הולכת ללשונית – גם אם הדפדפן (בעיקר ספארי באייפד/אייפון) "העביר" אותה לכרטיס שמתחת לסרגל
  root.addEventListener('click', e => {
    if (destroyed || !e.isTrusted || !(e.clientX || e.clientY) || (e.target && e.target.closest && e.target.closest('#tabbar'))) return;
    if (kgEl.classList.contains('focus') || kgEl.classList.contains('bare')) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY), tab = hit && hit.closest && hit.closest('#tabbar .tab');
    if (!tab || !root.contains(tab)) return;
    e.preventDefault(); e.stopImmediatePropagation(); sound('page'); TAB_GO[tab.dataset.tab]();
  }, true);
  /* 🐣 בגן: כל כפתור שהילד נוגע בו – אומר מה הוא (אם המשחק לא דיבר בעצמו בתגובה לנגיעה) */
  root.addEventListener('click', e => {
    if (!KIDS() || destroyed) return;
    const el = e.target.closest('button, .chip, .tab, .opt, .page, .item, .shop-item, [data-k]'); if (!el || !root.contains(el)) return;
    const at = Date.now(), raw0 = (el.classList.contains('tab') && el.querySelector('span') ? el.querySelector('span').textContent : '') || el.getAttribute('aria-label') || el.getAttribute('title') || el.innerText || '';
    setTimeout(() => {
      if (kLastAt >= at - 50 || kOvAt >= at) return;   // המשחק כבר הקריא משהו בעקבות הנגיעה / נפתח חלון שמקריא את עצמו
      const t = plainTxt(raw0).replace(/[+]\s*\d+/g, ' ').replace(/\d+\s*\/\s*\d+/g, ' ').replace(/\s+/g, ' ').trim();
      if (t.replace(/[^\u05D0-\u05EA]/g, '').length >= 2) kNarrate(t.slice(0, 120));
    }, 180);
  }, true);   // בשלב הלכידה – לפני שהכפתור מצייר מחדש את המסך
  $('#lvlClose').onclick = () => { if (focusClose) focusClose(); else goHome(); };
  $('#streakPill').onclick = () => { bump($('#streakPill')); sound('tap'); showStreak(); };
  $('#me').onclick = showShop;
  $('#hubBtn').onclick = () => { sound('page'); showHub(); };
  const soundIcon = () => { const p = audio.prefs; $('#soundBtn').innerHTML = icon(p.music ? 'music' : p.sfx ? 'soundOn' : 'mute'); };
  soundIcon();
  $('#soundBtn').onclick = () => {
    const p = audio.cycle(); soundIcon();
    fly(tx(p.music ? 'מוּזִיקָה וּצְלִילִים' : p.sfx ? 'רַק צְלִילִים' : 'שֶׁקֶט'), $('#soundBtn'));
    sound('tap');
  };
  const unlockAudio = () => { audio.unlock(); if (VOICE() || kBlocked) primeVoice(); };
  root.addEventListener('pointerdown', unlockAudio);
  root.addEventListener('keydown', unlockAudio);
  $('#ticketsBtn').onclick = showTickets;
  $('#exitBtn').onclick = askExit;
  $('#pdoor').onclick = askExit;
  /* ❓ בכל מסך: מה עושים כאן (עם 🔊 הקראה), ואפשר גם סיור מלא. בגן – פשוט מקריאים */
  const HELP8 = { practice: 'זֶה חֲדַר הָאִימּוּנִים. יֵשׁ כָּאן תַּחֲנוֹת שֶׁל חֶשְׁבּוֹן, לוּחַ הַכֶּפֶל, כְּתִיבָה וְחִידוֹת. גַּע בְּתַחֲנָה כְּדֵי לְהִתְאַמֵּן וְלִזְכּוֹת בְּמַטְבְּעוֹת.' };
  $('#helpBtn').onclick = () => {
    if (tour) return;
    if (KIDS() && kgEl.classList.contains('focus')) { sound('tap'); bump($('#helpBtn')); const t = kInstr || kLast, at = kInstrAt; kInstrAt = 0; if (t) kNarrate(t); kInstrAt = at; return; }   // 🐣 בתוך משחק: "תַּגִּיד שׁוּב"
    if (hasTour(screen)) { sound('tap'); closeOverlay(); startTour(screen, false); return; }
    sound('tap'); const line = (!KIDS() && HELP8[screen]) || K_SCREEN[screen];
    if (KIDS() && (line || kMore(screen))) { kNarrate(`${line || ''} ${kMore(screen)}`.trim()); return; }
    overlay(`<div class="help-ov"><h2 class="big-title" style="margin:0 0 8px">❓ ${tx('מָה עוֹשִׂים כָּאן?')}</h2>
      ${line ? `<p class="story" style="text-align:right">${tx(line)}</p>` : ''}
      <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">
        ${line && VOICE() ? `<button class="btn ghost" id="hSay">🔊 ${tx('תַּקְרִיא לִי')}</button>` : ''}
        <button class="btn ghost" id="hTour">🎓 ${tx('סִיּוּר בַּמִּשְׂחָק')}</button>
        <button class="btn go" id="hOk">${tx('הֵבַנְתִּי')}</button></div></div>`);
    if ($('#hSay')) $('#hSay').onclick = () => kSay(line);
    $('#hOk').onclick = () => { kSay(''); closeOverlay(); };
    $('#hTour').onclick = () => { kSay(''); closeOverlay(); if (screen !== 'worlds') showWorlds(true); setTimeout(() => startTour('worlds', false), 300); };
  };
  $('#overlay').onclick = e => { if (e.target.id === 'overlay' && !$('#overlayBody .modal') && !$('#chest') && !$('#cont') && !$('#ppOk') && !$('#llCancel') && !$('#llOk')) closeOverlay(); };
  let rz; const onResize = () => { clearTimeout(rz); rz = setTimeout(() => { if (screen === 'map' && !tour) showMap(mapWorld); if (tour) drawTour();
    if (screen === 'level' && L && L.lvl.steps[L.step] && L.lvl.steps[L.step].t === 'read') { if (!!app.querySelector('.panel.readpg') !== wideRead()) renderStep(); else fitRead(); } }, 250); };
  window.addEventListener('resize', onResize);
  const onHide = () => { energyFlush(); store.flush?.(); };
  window.addEventListener('pagehide', onHide);

  if (typeof window !== 'undefined') window.__guideSVG = guideSVG;
  // גישה לבדיקות אוטומטיות
  if (typeof window !== 'undefined') window.__kg = { showHub: () => showHub(), showCity: () => showCity(), showChess: () => showChess(), showBrain: (m, g) => showBrain(m, g), showMuseum: () => showMuseum(), showDayEnd: () => showDayEnd(), dramaNext: () => dramaNext(), screen: () => screen, next: () => next(), loseCoin: () => loseCoin(), state: () => S, showG3: () => showG3(), playTimes: () => playTimes(), showPractice: () => showPractice(), showPaper: () => showPaper(), showGallery: () => showGallery(), paperCheck: () => paperCheck(), showSleep: (w = 'history') => showSleep(w), level: () => L, duelQ: () => curDuelQ, playDuel: () => playDuel(), playLevel, startTutorial, startTour, tour: () => tour, renderStep: () => renderStep(), showWorlds, showMap, showShop, showTickets, showPractice, playMath: () => playMath(), mathAnswer: () => curQ && curQ.answer, mathQ: () => curQ, curr: () => currState(S), showCreator: () => showCreator(() => showShop()), showCards, finishLevel: () => finishLevel(), ttsOn: () => ttsOn(), preloadAll: () => Promise.all(SEASON_FILES.map(f => loadSeason(f.file))), addCoins: n => addCoins(n), has: id => has(id), stats: () => stats(), revealNext: () => revealNext(), homeMoments: () => homeMoments(), showStreak: () => showStreak(), showOwl: () => showOwl(), openGift: () => openGift(false), checkBadges: () => checkBadges(), checkWeek: () => checkWeek(), showWheel: () => showWheel(), showJoint: () => showJoint(), jointCheck: () => jointCheck(), showLab: id => showLab(id), showProgress: () => showProgress(), showMoney: () => showMoney(), playStand: () => playStand(), showBank: () => showBank(), playPiggy: () => playPiggy(), playGrocery: () => playGrocery(), labCheck: () => labCheck(), nudgeNow: () => nudgeNow(), nudgeMoment: () => nudgeMoment(), nudgePay: () => nudgePay(), showCourse: () => showCourse(), playReview: (e, t) => playReview(e, t, true), showCert: c => showCert(c), loreNews: () => loreNews(), featherMoment: () => featherMoment(), showProfile: () => showProfile(), say: t => kNarrate(t), showPlan: () => showPlan(), planInfo: () => planInfo(), planMoment: () => planMoment(), planRow: () => planRowHTML(), profileInvite: () => profileInvite(), wheelPrizes: () => wheelPrizes(), nudgeCands: () => nudgeCands(), homeWorld: () => homeWorld(), tutorDone: (o = {}) => { screen = 'tutor'; tutorDone({ start: Date.now() - 200000, said: 6, stars: 3, words: [], finished: null, lines: 6, ...o }, 'end'); }, log: (t, d) => store.log(t, d), grantSpin: () => { S.spins = Math.min(SPIN_MAX, (S.spins || 0) + 1); save(); }, set: (k, v) => { SET[k] = v; }, run: () => runCtl, kSaid: () => kLast, energy: () => ({ m: ENM, step: energyStep, flush: energyFlush, screen: () => screen }) };

  /* ---------------- התחלה ---------------- */
  (async () => {
    try {
      const data = await store.init();
      if (destroyed) return;
      child = data.child;
      SET = settingsOf(child.settings);
      S = { ...JSON.parse(JSON.stringify(BASE_STATE)), ...(data.state || {}) };   // בלי structuredClone – אייפדים ישנים לא מכירים אותו
      tutorResetCheck();
      S.skill = syncSkill(S.skill, profileOf());   // פרופיל הלמידה: מהשאלון של ההורה + מה שנמדד עד עכשיו
      S.today = { ...BASE_STATE.today, ...(S.today || {}) }; S.equipped = S.equipped || {}; S.owned = S.owned || [];
      if (!S.name) S.name = child.name || '';
      if (!S.look && SET.gender === 'f') S.look = { ...GIRL_LOOK };   // 👧 הדמות ההתחלתית של בת
      if (S.equipped.cape) { S.equipped.outfit = S.equipped.cape; delete S.equipped.cape; }
      touchSession();
      ensureToday();
      if (EN_HOST) { timers.push(setInterval(energyStep, 5000)); ['pointerdown', 'keydown', 'touchstart'].forEach(e => window.addEventListener(e, enTouch, true)); }
      // ימים ששיחק (המתנה היומית נפתחת ביום השני)
      S.days = S.days || { n: 0, last: null };
      if (S.days.last !== todayStr()) { S.days.n++; S.days.last = todayStr(); }
      // ילד שכבר שיחק לפני שהיה "משחק שגדל": מה שהכיר כבר (אימונים, זירה) נשאר פתוח. החדשים יתגלו אחד אחד
      if (!S.feat) {
        S.feat = {};
        if (S.tutorialDone) ['arena'].forEach(id => { const f = FEATURES.find(q => q.id === id); if (featureReady(f, stats())) S.feat[id] = 'old'; });
      }
      if (S.letters == null) S.letters = (S.practice || {}).writes || 0;
      if (KIDS()) { S.kd = { letters: [], nums: [], stat: {}, epL: {}, epN: {}, ...(S.kd || {}) }; kgEl.classList.add('kids'); kgEl.classList.remove('bigread'); }
      S.bestStreak = Math.max(S.bestStreak || 0, S.streak.count || 0);
      checkWeek(); checkBadges(true); save();
      root.querySelectorAll('.tab span').forEach((sp, i) => sp.textContent = tx(TABS[i][2]));
      { const hl = root.querySelector('#hubBtn .hb-l'); if (hl) hl.textContent = tx('הַבַּיִת'); }
      [T.balance, T.pending, T.riddle] = await Promise.all([store.ticketBalance(), store.pendingRedemption(), store.activeRiddle()]);
      store.log('session_start', {});
      timers.push(setInterval(() => { if (document.visibilityState === 'visible') { S.minutes += 1; save(); } }, 60000));
      // בדיקה תקופתית: חידה חדשה, תשובה למכתב, אישור כרטיסים
      timers.push(setInterval(async () => {
        if (screen !== 'worlds' && screen !== 'map' && screen !== 'sleep' && screen !== 'practice') return;
        const before = JSON.stringify(SET.bonusPages || null);
        await refreshSettings();
        if (!overlayOpen() && !tour && (await jointCheck() || await labCheck() || await paperCheck())) { rerender(); return; }
        const r = await store.activeRiddle(); const changed = (r?.id || null) !== (T.riddle?.id || null) || before !== JSON.stringify(SET.bonusPages || null); T.riddle = r;
        if (changed && !overlayOpen() && screen !== 'sleep') rerender(); else checkInbox();
      }, 30000));
      refreshBar();
      kgEl.classList.toggle('bigread', bigFont(S.skill));
      // 🏠 מתחילים תמיד מהבית: (בפעם הראשונה – קודם בונים יחד את המשחק) → הבית + סיור "מָה זֶה מָה" → הכפתור הגדול פותח את סֵפֶר הַזְּמַן
      // 🏠 תמיד מתחילים בבית הכללי (גם ילד חדש – אחרי "בונים יחד"), עם סיור "מָה זֶה מָה" בפעם הראשונה. הדלת של שומרי הזמן פותחת את הבית של שומרי הזמן
      if (!S.done.includes('p1') && !pfOf(S) && !S.done.length && SET.profileOnStart !== false) showProfile(() => showHub()); else showHub();
      if (VOICE()) kUnlock(() => { const pend = kPend; kPend = '';
        if (EARLY()) { if (pend) kNarrate(pend); return; }
        if ((overlayOpen() || tour) && pend) kNarrate(pend);   // חלון שנפתח מאחורי ה־▶ – מקריאים אותו עכשיו
        else if (screen === 'hub') kNarrate(hubSay());
        else if (screen === 'profile') kNarrate(pfKid('intro')); else if (screen === 'cover') kNarrate(K_SCREEN.cover);
        else if (screen === 'worlds') { const seen = (S.kd.seen = S.kd.seen || {}), more = kMore('worlds'), full = S.kd.homeDay !== todayStr(); if (full) { S.kd.homeDay = todayStr(); save(); }
          if (!seen.worlds) { seen.worlds = 1; save(); kNarrate(`${K_SCREEN.worlds} ${more}`); } else kNarrate(`${$('#yuvalSay') ? $('#yuvalSay').innerText : ''}${full ? ' ' + more : ''}`); }
        else if (pend) kNarrate(pend); });
    } catch (e) {
      console.error(e);
      app.innerHTML = `<div class="panel" style="text-align:center"><h2>אופס, משהו השתבש</h2><p>${esc(e.message || e)}</p></div>`;
    }
  })();

  return {
    destroy() {
      energyFlush();
      if (EN_HOST) ['pointerdown', 'keydown', 'touchstart'].forEach(e => window.removeEventListener(e, enTouch, true));
      destroyed = true;
      timers.forEach(t => { clearTimeout(t); clearInterval(t); });
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pagehide', onHide);
      root.removeEventListener('pointerdown', unlockAudio); root.removeEventListener('keydown', unlockAudio);
      stopTutor();
      try { if (tts) { tts.cancel(); tts.onvoiceschanged = null; } } catch (e) {}
      try { if (player) { player.pause(); player.src = ''; } } catch (e) {}
      audio.stop();
      store.flush?.();
    },
  };
}
