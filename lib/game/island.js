/* 🏝️ הָאִי שֶׁלִּי – הממשק: האי, בנייה ושדרוג, ייצור יומי, בקשות של תושבים, ביצים ויצורים, קרבות נגד כתמים, ומזח המשחקים.
   הלמידה היא הדרך לשחק: כל התקפה בקרב, כל בועה במשחק, כל חימום של ביצה וכל בקשה של תושב – הם שאלה מהתחום של היצור.
   החוקים עצמם – islandcore.js. השאלות – qbank.js. הציורים – islandart.js, critters.js. משחקי הפעולה – arcade.js. */
import * as IC from './islandcore.js';
import { makeAsker, noteQ } from './qbank.js';
import { SPECIES, ELEMENTS, speciesOf, stageOf, critterSVG, eggSVG, smudgeSVG } from './critters.js';
import { islandSVG, buildingSVG, PLOTS } from './islandart.js';
import { DECOR, decoIcon } from './decor.js';
import { startArcade, ARCADE_GAMES } from './arcade.js';
import { compState, noteComp } from './compete.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const EL_ORDER = ['read', 'num', 'en', 'know'];

/** משפטים שהמשחק אומר (בגן – בקול) */
export const ISL = {
  intro1: 'הַמּוֹחֵק מָחַק אִי שָׁלֵם! נִשְׁאַר רַק הַבַּיִת שֶׁלְּךָ.',
  intro2: 'כָּל דָּבָר שֶׁאַתָּה לוֹמֵד – סִפּוּר, תַּרְגִּיל, מִשְׂחָק – נוֹתֵן לְךָ חֳמָרִים. בְּעֶזְרָתָם בּוֹנִים אֶת הָאִי מֵחָדָשׁ.',
  intro3: 'קַבֵּל מַתָּנָה לַהַתְחָלָה – וּבְנֵה אֶת הַבִּנְיָן הָרִאשׁוֹן!',
  islandK: 'זֶה הָאִי שֶׁלְּךָ. גַּע בְּבִנְיָן כְּדֵי לִבְנוֹת אוֹתוֹ אוֹ לְהִכָּנֵס אֵלָיו.',
  inbox: 'הַסִּירָה הֵבִיאָה חֳמָרִים – מִכָּל מָה שֶׁלָּמַדְתָּ!',
  built: 'בָּנִיתָ! הָאִי חוֹזֵר לִחְיוֹת.',
  needMore: 'עוֹד קְצָת חֳמָרִים. אֶפְשָׁר לְהַרְוִיחַ בַּמִּשְׂחָקִים, בַּסִּפּוּרִים וּבָאִמּוּנִים.',
  eggPick: 'בְּחַר בֵּיצָה רִאשׁוֹנָה. מָה יִבְקַע מִמֶּנָּה?',
  warm: 'כָּל תְּשׁוּבָה נְכוֹנָה מְחַמֶּמֶת אֶת הַבֵּיצָה.',
  hatch: 'הַבֵּיצָה בּוֹקַעַת!',
  battleK: 'כֶּתֶם שֶׁל הַמּוֹחֵק! בְּחַר יְצוּר – וַעֲנֵה נָכוֹן כְּדֵי לִתְקֹף.',
  pickCr: 'בְּחַר מִי יִתְקֹף.',
  win: 'נִצַּחְתָּ! הַכֶּתֶם נִמְחַק – וְהַצְּבָעִים חוֹזְרִים.',
  lose: 'הַכֶּתֶם בָּרַח הַפַּעַם. הַיְּצוּרִים נָחִים – וּנְנַסֶּה שׁוּב!',
  invade: 'אוֹי! כֶּתֶם שֶׁל הַמּוֹחֵק הִתְיַשֵּׁב עַל בִּנְיָן. רַק קְרָב יְגָרֵשׁ אוֹתוֹ!',
  arcadeK: 'בְּחַר מִשְׂחָק.',
  subjK: 'עַל מָה מְשַׂחֲקִים?',
  noCr: 'עוֹד אֵין לְךָ יְצוּרִים. קֹדֶם בְּנֵה אֶת קֵן הַבֵּיצִים וְתַבְקִיעַ בֵּיצָה.',
  team: 'הַיְּצוּרִים שֶׁלִּי',
  again: 'נַסֵּה שׁוּב!',
  nameQ: 'אֵיךְ נִקְרָא לוֹ?',
  gold: 'כֶּתֶם זָהָב נָחַת עַל הָאִי! מִי שֶׁמְּנַצֵּחַ אוֹתוֹ מְקַבֵּל בֵּיצָה נְדִירָה.',
  goldWin: 'נִצַּחְתָּ אֶת כֶּתֶם הַזָּהָב! הִנֵּה בֵּיצָה נְדִירָה.',
};
/** תגובות מצחיקות כשנוגעים ביצור */
export const FUNNY = ['הִי הִי! זֶה מְדַגְדֵּג!', 'בּוּם! רָאִיתָ אֵיךְ קָפַצְתִּי?', 'אֲנִי רָעֵב... לִשְׁאֵלוֹת!', 'שֶׁקֶט! שֶׁהַמּוֹחֵק לֹא יִשְׁמַע אוֹתָנוּ.', 'עוֹד פַּעַם! עוֹד פַּעַם!',
  'אוּפְּס... כִּמְעַט נָפַלְתִּי.', 'אַתָּה הֶחָבֵר הֲכִי טוֹב שֶׁלִּי!', 'אַל תִּלְחַץ לִי עַל הָאַף!', 'אֲנִי מִסְתּוֹבֵב!', 'רָצִיתִי לִישֹׁן, אֲבָל בְּסֵדֶר.', 'עָשִׂיתִי לְךָ פַּרְצוּף מַצְחִיק!'];
export const FUN_NAMES = ['פִּיצִי', 'בּוּבּוּ', 'שׁוֹקִי', 'זִיגִי', 'טוּטִי', 'קוֹקוֹ', 'פְּלוּפִּי', 'גּוּגִי', 'בָּמְבָּה', 'מַסְטִיק', 'פּוּפִּיק', 'לוּלוּ', 'דּוּבִּי', 'נוּנוּ', 'צִפְצִיף', 'בָּלוֹן'];
const seasonDeco = (idx, i) => { const L = DECOR.filter(d => d.season); return L.length ? L[(i + idx) % L.length] : null; };
const decoOf = id => DECOR.find(d => d.id === id);
const heroFile = id => (id && id.startsWith('h_') ? id.slice(2) : null);
/** אפשר להניח קישוט רק על היבשה, ולא על בניין */
export function onLand(x, y) {
  if (((x - 500) / 405) ** 2 + ((y - 384) / 176) ** 2 > 1) return false;
  return !Object.values(PLOTS).some(p => Math.hypot(x - p.x, (y - (p.y - 22)) * 1.3) < 52);
}
const NOW = () => (typeof window !== 'undefined' && window.__islNow) ? new Date(window.__islNow) : new Date();
export const islandLines = () => [...Object.values(ISL), ...FUNNY, ...Object.values(IC.BLD).flatMap(b => [b.name, b.does, b.who ? b.who.ask : '']).filter(Boolean)];

/** h = { app, root, S(), save(), sound(t), tx(s), kids(), say(t) (בגן – קול), sayAny(t) (קול גם לגור), enSay(t), setTab(id), setFocus(onClose, theme), setScreen(s),
         overlay(html), closeOverlay(), confetti(n), addCoins(n, el) (n לפני המרה), icon(id), esc(s), fly(html, el), shake(el), later(fn, ms), storyPool() → Promise, grade(), now(), log(t, d), refreshBar(), back() } */
export function createIsland(h) {
  const { app, root, tx, icon, esc, sound } = h;
  const $ = s => root.querySelector(s);
  let gen = 0;   // מתחלף בכל מעבר לשונית – פעולה של האי שחיכתה (קריינות/טעינה) לא "מושכת" את הילד חזרה לאי
  const I = () => IC.islState(h.S());
  const K = () => h.kids();
  const top = () => { try { window.scrollTo(0, 0); } catch (e) {} };
  const say = t => (K() ? h.say(t) : Promise.resolve());
  let asker = null, poolAt = 0;
  async function ask() {
    if (!asker || Date.now() - poolAt > 10 * 60e3) { const pool = await h.storyPool().catch(() => []); asker = makeAsker({ S: h.S(), kids: K(), grade: h.grade(), now: h.now(), storyPool: pool }); poolAt = Date.now(); }
    return asker;
  }
  const matPills = (m, cls = '') => Object.entries(IC.MATS).map(([k, x]) => `<span class="isl-mat ${cls}" data-m="${k}">${x.e}<b>${m[k] || 0}</b></span>`).join('');
  const costHTML = c => Object.entries(c || {}).map(([k, v]) => { const have = I().mat[k] || 0; return `<span class="isl-cost ${have >= v ? 'ok' : ''}">${IC.MATS[k].e} <b dir="ltr">${Math.min(have, v)}/${v}</b></span>`; }).join('');
  const gotHTML = g => Object.entries(g || {}).filter(([, v]) => v).map(([k, v]) => `<span class="isl-got">${k === 'coin' ? icon('coin') : IC.MATS[k].e}<b dir="ltr">+${v}</b></span>`).join('');
  function giveCoins(g, el) { if (g && g.coin) h.addCoins(g.coin, el); }
  const crName = c => (c.nick ? esc(c.nick) : tx(speciesOf(c.sp).name)) + (c.shiny ? ' ✨' : '');
  const crSay = c => c.nick || speciesOf(c.sp).name;

  /* ---- 🐾 נגיעה ביצור: קפיצה/סיבוב + משפט מצחיק, ולפעמים מתנה קטנה ---- */
  let lastFun = -1;
  function pokeCr(c, el, artEl) {
    if (!el || el.classList.contains('cr-poked')) return;
    const mv = pick(['cr-jump', 'cr-spin', 'cr-squish', 'cr-wiggle']);
    let i; do { i = Math.floor(Math.random() * FUNNY.length); } while (i === lastFun); lastFun = i;
    el.classList.add('cr-poked', mv); sound(pick(['pop', 'whoosh', 'magic', 'ring']));
    if (artEl) artEl.innerHTML = crArt(c, { mood: 'happy', anim: true });
    h.fly(`<b class="isl-bubble">${tx(FUNNY[i])}</b>`, el);
    if (K()) h.say(FUNNY[i]);
    const g = IC.poke(I()); if (g) { h.save(); setTimeout(() => { sound('coin'); h.fly(`${tx('מָצָאתִי לְךָ מַתָּנָה!')} ${gotHTML(g)}`, el); refreshMats(); }, 900); }
    setTimeout(() => { el.classList.remove('cr-poked', mv); if (artEl && artEl.isConnected) artEl.innerHTML = crArt(c, { mood: 'idle', anim: true }); }, 1300);
  }
  function refreshMats() { const m = $('.isl-top .isl-mats'); if (m) m.innerHTML = matPills(I().mat); }

  /* ---- ✏️ לתת שם ליצור (גור – הקלדה או הצעה; ינאי – בוחר הצעה שמוקראת בקול) ---- */
  function nameFlow(c) {
    return new Promise(res => {
      const sp = speciesOf(c.sp), kids = K(), sug = shuffle(FUN_NAMES).slice(0, kids ? 3 : 4);
      let cur = c.nick || '';
      h.overlay(`<div class="modal isl-name"><div class="isl-pop-art">${crArt(c, { mood: 'happy', anim: true })}</div><h2 class="display">${tx(ISL.nameQ)}</h2>
        ${kids ? '' : `<input id="nmIn" class="isl-name-in" maxlength="14" placeholder="${tx('שֵׁם')}" value="${esc(cur)}" autocomplete="off">`}
        <div class="isl-name-sug">${sug.map(n => `<button class="chip" data-n="${n}">${n}</button>`).join('')}<button class="chip ghost" data-n="">${tx(sp.name)}</button></div>
        <div class="row" style="justify-content:center"><button class="btn go big" id="nmOk">✔️ ${tx('זֶה הַשֵּׁם!')}</button></div></div>`);
      say(ISL.nameQ);
      const inp = $('#nmIn');
      root.querySelectorAll('.isl-name-sug .chip').forEach(b => b.onclick = () => {
        sound('tap'); root.querySelectorAll('.isl-name-sug .chip').forEach(x => x.classList.toggle('on', x === b));
        cur = b.dataset.n ? tx(b.dataset.n) : ''; if (inp) inp.value = cur;
        if (kids) h.say(b.dataset.n || sp.name);
      });
      $('#nmOk').onclick = () => {
        const v = (inp ? inp.value : cur).replace(/[<>"'&]/g, '').trim().slice(0, 14);
        c.nick = v || undefined; h.save(); sound('win'); h.closeOverlay();
        if (v) { h.log('island', { act: 'name' }); if (K()) h.say(`${v}! ${pick(FUNNY)}`); }
        res(v);
      };
    });
  }
  const crArt = (c, o = {}) => critterSVG(c.sp, stageOf(c.lv), c.shiny ? { ...o, cls: 'cr-shiny' } : o);
  const eggArt = (e, w, o = {}) => eggSVG(e.el, w, e.shiny ? { ...o, cls: 'cr-shiny' } : e.rare ? { ...o, cls: 'cr-rare' } : o);

  /* ---- ⭐ כוכבי עונה: כל פעולה באי מקדמת במסלול העונה ---- */
  function star(key, el) {
    const r = IC.seasonXP(I(), key, NOW()); if (!r) return null; h.save();
    if (el !== false) setTimeout(() => h.fly(`<b class="isl-star">+${r.add}⭐</b>`, el || $('.isl-season') || $('#tab-island')), 500);
    if (r.up) setTimeout(() => { sound('levelup'); h.fly(`<b class="isl-bubble">🏆 ${tx('עָלִיתָ שָׁלָב בַּמַּסְלוּל!')}</b>`, el || $('#tab-island')); if (K()) h.say('עָלִיתָ שָׁלָב בַּמַּסְלוּל! יֵשׁ פְּרָס שֶׁמְּחַכֶּה לְךָ.'); }, 1300);
    return r;
  }

  /* ================= 🏝️ המסך הראשי ================= */
  async function show(o = {}) {
    h.setScreen('island'); top(); h.closeOverlay(); h.setTab('island');
    const g0 = gen;
    const S = h.S(), M = I();
    if (!M.intro) return intro();
    if (heroSyncNow(M).length) h.save();
    const inv = IC.maybeInvade(M);
    const D = IC.today(M), now = Date.now(), nx = IC.nextPlot(M);
    const st = { built: Object.fromEntries(Object.entries(M.b).map(([k, v]) => [k, v.lv])), smudge: M.smudge ? M.smudge.on : null, ready: {}, req: {}, next: nx && IC.canPay(M, IC.costOf(nx, 1)) ? nx : null, night: new Date().getHours() >= 19 || new Date().getHours() < 6,
      critters: (IC.built(M, 'garden') ? M.cr : M.cr.slice(0, 3)).slice(0, 6).map(c => crArt(c, { mood: 'idle', anim: true })), deco: M.deco || [] };
    Object.keys(M.b).forEach(id => { const r = IC.ready(M, id, now); if (r) st.ready[id] = r.k === 'coin' ? '🪙' : IC.MATS[r.k].e; if (IC.reqOpen(M, id)) st.req[id] = true; });
    const goal = nx ? `<div class="isl-goal uicard"><div class="isl-goal-art">${buildingSVG(nx, 1)}</div>
        <div class="grow"><small>👉 ${tx('הַצַּעַד הַבָּא: לִבְנוֹת')}</small><b>${tx(IC.BLD[nx].name)}</b><span class="isl-does">${tx(IC.BLD[nx].does)}</span><div class="isl-costs">${costHTML(IC.costOf(nx, 1))}</div></div>
        <button class="btn ${IC.canPay(M, IC.costOf(nx, 1)) ? 'go pulse' : 'ghost'}" data-act="build" data-b="${nx}">${icon('plus')} ${tx('לִבְנוֹת')}</button></div>`
      : `<div class="isl-goal uicard done"><b>🎉 ${tx('בָּנִיתָ אֶת כָּל הָאִי!')}</b><span class="isl-does">${tx('עַכְשָׁו אֶפְשָׁר לְשַׁדְרֵג כָּל בִּנְיָן עַד רָמָה 3.')}</span></div>`;
    const ev = IC.weekend(M, NOW()), SN = IC.season(M, NOW());
    const snCard = `<button class="isl-season" data-act="season" style="--sc:${SN.theme.c}"><span class="isl-season-e">${SN.theme.e}</span>
        <span class="grow"><b>${tx(SN.theme.name)}</b><span class="isl-bar season"><i style="width:${SN.inTier / IC.TIER_XP * 100}%"></i></span><small>${tx('שָׁלָב')} ${SN.tier}/${IC.TIERS} · ⭐ ${SN.inTier}/${IC.TIER_XP} · ${tx('עוֹד')} ${SN.daysLeft} ${tx('יָמִים')}</small></span>
        <span class="isl-season-prize">${critterSVG(SN.theme.sp, 2, { mood: 'happy', cls: 'cr-shiny' })}</span>${SN.claim.length ? `<i>${SN.claim.length}</i>` : ''}</button>`;
    const evCard = ev ? `<div class="isl-ev uicard ${ev.won ? 'done' : ''}"><span class="isl-ev-art">${smudgeSVG(Math.max(2, Math.round(compState(S, 'isl').lv) + 1), { mood: ev.won ? 'defeated' : 'idle' })}</span>
        <div class="grow"><small>🌟 ${tx('אֵרוּעַ סוֹף שָׁבוּעַ')}</small><b>${tx('כֶּתֶם הַזָּהָב')}</b><span class="isl-does">${tx(ev.won ? 'נִצַּחְתָּ אוֹתוֹ! הוּא יַחְזֹר בְּסוֹף הַשָּׁבוּעַ הַבָּא. עַד מוֹצָאֵי שַׁבָּת – פְּרָסִים כְּפוּלִים בַּמִּשְׂחָקִים.' : ev.ready ? 'מִי שֶׁמְּנַצֵּחַ אוֹתוֹ מְקַבֵּל בֵּיצָה נְדִירָה. וְגַם: פְּרָסִים כְּפוּלִים בַּמִּשְׂחָקִים!' : 'כְּדֵי לְהִלָּחֵם בּוֹ צָרִיךְ מִגְדַּל שְׁמִירָה וִיצוּר. בֵּינְתַיִם – פְּרָסִים כְּפוּלִים בַּמִּשְׂחָקִים!')}</span></div>
        ${!ev.won && ev.ready ? `<button class="btn gold pulse" data-act="gold">⚔️ ${tx('לַקְּרָב')}</button>` : ''}</div>` : '';
    const acts = [
      IC.built(M, 'arcade') && `<button class="isl-act" data-act="arcade"><span>🎪</span><b>${tx('מִשְׂחָקִים')}</b>${D.games < 4 ? `<i>${4 - D.games}</i>` : ''}</button>`,
      IC.built(M, 'tower') && `<button class="isl-act ${M.smudge ? 'hot' : ''}" data-act="fight"><span>⚔️</span><b>${tx(M.smudge ? 'לְגָרֵשׁ אֶת הַכֶּתֶם' : 'קְרָב')}</b>${M.smudge ? '<i>!</i>' : D.fights < 3 ? `<i>${3 - D.fights}</i>` : ''}</button>`,
      IC.built(M, 'hatchery') && `<button class="isl-act" data-act="eggs"><span>🥚</span><b>${tx('בֵּיצִים')}</b>${M.eggs.some(e => e.warm >= e.need) ? '<i>!</i>' : M.eggs.length ? `<i>${M.eggs.length}</i>` : ''}</button>`,
      `<button class="isl-act" data-act="deco"><span>🎨</span><b>${tx('לְקַשֵּׁט')}</b>${Object.keys(M.decoInv || {}).length ? `<i>${Object.values(M.decoInv).reduce((a, b) => a + b, 0)}</i>` : ''}</button>`,
      M.cr.length && `<button class="isl-act" data-act="team"><span>🐾</span><b>${tx(ISL.team)}</b><i>${M.cr.length}</i></button>`,
    ].filter(Boolean).join('');
    app.innerHTML = `<div class="isl">
      <div class="isl-top"><h2 class="display">🏝️ ${tx('הָאִי שֶׁלִּי')}</h2><div class="isl-mats">${matPills(M.mat)}</div></div>
      <div class="isl-main">
      ${snCard}
      ${evCard}
      ${acts ? `<div class="isl-acts">${acts}</div>` : ''}
      <div class="isl-stage">${islandSVG(st)}</div>
      ${goal}
      <p class="isl-hint">${tx('חָסֵר חֳמָרִים? מַרְוִיחִים אוֹתָם בַּמִּשְׂחָק: 🧱 בַּסִּפּוּרִים, 🪵 בָּאִמּוּנִים, 💎 בַּקְּרָבוֹת.')} ${tx('גַּע בְּבִנְיָן כְּדֵי לְהִכָּנֵס אֵלָיו.')}</p></div></div>`;
    const shown = (IC.built(M, 'garden') ? M.cr : M.cr.slice(0, 3)).slice(0, 6);
    root.querySelectorAll('.isl-critter').forEach((g, i) => { g.style.cursor = 'pointer'; g.onclick = e => { e.stopPropagation(); if (shown[i]) pokeCr(shown[i], g); }; });
    root.querySelectorAll('.isl-b').forEach(g => { g.onclick = () => { sound('tap'); bldSheet(g.dataset.b); }; g.onkeydown = e => { if (e.key === 'Enter') g.onclick(); }; });
    root.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { sound('tap'); act(b.dataset.act, b.dataset.b, b); });
    // מה שמחכה: סירה עם חומרים, פלישה של כתם
    root.querySelectorAll('.isl-deco').forEach(g => { const dd = (M.deco || [])[+g.dataset.d], f = dd && heroFile(dd.id), d = f && decoOf(dd.id); if (!d) return;
      g.style.cursor = 'pointer'; g.onclick = e => { e.stopPropagation(); sound('pop'); h.fly(`<b class="isl-bubble">${tx(d.say || d.name)}</b>`, g); h.say(d.say || d.name); }; });
    if (!o.quiet) {
      const hf = IC.heroTake(M);
      if (hf) { h.save(); const go = await heroPopup(hf); if (!go) return show({ quiet: true }); return; }
      const got = IC.takeInbox(M);
      if (got) { h.save(); await boatPopup(got); return show({ quiet: true }); }
      if (inv) { h.save(); sound('bad'); await say(ISL.invade); if (gen !== g0) return; await popupP(`<div class="isl-pop"><div class="isl-pop-art">${smudgeSVG(Math.round(compState(S, 'isl').lv), { mood: 'idle' })}</div><h2 class="display">${tx('כֶּתֶם עַל')} ${tx(IC.BLD[inv.on].name)}!</h2><p class="story">${tx(ISL.invade)}</p></div>`, tx('יוֹצְאִים לִקְרָב!'), tx('אַחַר כָּךְ'), () => battle({ invasion: true }));
        return; }
    }
    h.save();
    if (K()) say(ev && !ev.won && ev.ready && !o.quiet ? ISL.gold : ISL.islandK);
  }
  function act(a, b, el) {
    if (a === 'build') return buildFlow(b, el);
    if (a === 'arcade') return arcadeMenu();
    if (a === 'fight') return battle({ invasion: !!I().smudge });
    if (a === 'gold') return battle({ gold: true });
    if (a === 'season') return seasonRoad();
    if (a === 'deco') return decorate();
    if (a === 'eggs') return eggs();
    if (a === 'team') return team();
  }
  /* ---------- 🦸 גיבורים שחוזרים לאי ---------- */
  const heroInfo = () => { try { return (h.heroes && h.heroes()) || []; } catch (e) { return []; } };
  const heroOn = () => DECOR.some(d => d.hero);   // נדלק רק כשציורי הגיבורים קיימים
  const heroSyncNow = M => (heroOn() ? IC.heroSync(M, heroInfo().filter(x => x.done && decoOf(IC.heroDecoId(x.file))).map(x => x.file)) : []);
  const heroName = f => (heroInfo().find(x => x.file === f) || {}).name || '';
  async function heroPopup(f) {
    const id = IC.heroDecoId(f), d = decoOf(id); if (!d) return false;
    sound('levelup'); h.confetti && h.confetti();
    const nm = heroName(f), txt = `${nm ? 'סִיַּמְתָּ אֶת ' + nm + '. ' : ''}עַכְשָׁו הַמּוֹחֵק כְּבָר לֹא יָכוֹל לִמְחֹק אֶת הַסִּפּוּר הַזֶּה – וְהוּא חוֹזֵר לָאִי.`;
    say(`גִּבּוֹר חָזַר לָאִי! ${txt} ${d.say || ''}`);
    star('hero', false);
    return popupP(`<div class="isl-pop hero-pop"><div class="isl-pop-art hero-ic">${decoIcon(id)}</div>
      <small>🦸 ${tx('גִּבּוֹר חָזַר לָאִי!')}</small><h2 class="display">${tx(d.name)}</h2>
      <p class="story">${tx(txt)}</p>${d.say ? `<p class="hero-say">״${tx(d.say)}״</p>` : ''}</div>`,
      tx('לְהַצִּיב עַל הָאִי'), tx('אַחַר כָּךְ'), () => decorate({ sel: id, tab: 'heroes' }));
  }
  function popupP(html, okT, laterT, onOk) {
    return new Promise(res => {
      h.overlay(`<div class="modal">${html}<div class="row" style="justify-content:center;gap:8px">${laterT ? `<button class="btn ghost" id="ipLater">${laterT}</button>` : ''}<button class="btn go" id="ipOk">${okT}</button></div></div>`);
      $('#ipOk').onclick = () => { h.closeOverlay(); res(true); onOk && onOk(); };
      if (laterT) $('#ipLater').onclick = () => { h.closeOverlay(); res(false); };
    });
  }
  async function boatPopup(got) {
    sound('coin');
    await popupP(`<div class="isl-pop"><div class="isl-boat">⛵</div><h2 class="display">${tx('הַסִּירָה הִגִּיעָה!')}</h2><p class="story">${tx(ISL.inbox)}</p><div class="isl-gots">${gotHTML(got)}</div></div>`, tx('לִפְרֹק!'));
  }

  /* ---- פתיחה: הסיפור + מתנה ---- */
  async function intro() {
    // מסך אחד, בלי "מצב מיקוד": סרגל הלשוניות נשאר למטה – תמיד אפשר לצאת לבית/למפה
    const M = I();
    app.innerHTML = `<div class="isl isl-intro"><div class="isl-stage">${islandSVG({ built: { home: 1 }, night: false, critters: [] })}</div>
      <div class="uicard isl-intro-card"><h2 class="display">🏝️ ${tx('הָאִי שֶׁלִּי')}</h2><p class="story">${tx(ISL.intro1)}</p>
      <div class="isl-how"><span><b>📖</b>${tx('לוֹמְדִים בַּמִּשְׂחָק')}</span><i>←</i><span><b>🧱</b>${tx('מְקַבְּלִים חֳמָרִים')}</span><i>←</i><span><b>🏠</b>${tx('בּוֹנִים אֶת הָאִי')}</span></div>
      <div class="row" style="justify-content:center"><button class="btn go big pulse" id="iiGo">🎁 ${tx('לְקַבֵּל מַתָּנָה וּלְהַתְחִיל')}</button></div></div></div>`;
    $('#iiGo').onclick = () => {
      if (M.intro) return;
      sound('coin'); IC.addMats(M, IC.START_GIFT); M.intro = 1; h.save(); h.log('island', { act: 'start' });
      h.confetti(30); show({ quiet: true });
    };
    sound('magic'); say(`הָאִי שֶׁלִּי. ${ISL.intro1} ${ISL.intro2} לוֹמְדִים בַּמִּשְׂחָק, מְקַבְּלִים חֳמָרִים, וּבוֹנִים אֶת הָאִי. גַּע בַּכַּפְתּוֹר הַיָּרֹק – וְתְקַבֵּל מַתָּנָה!`);
  }

  /* ---- בנייה ושדרוג ---- */
  async function buildFlow(id, el) {
    const M = I(), to = IC.upgradeTo(M, id), c = to && IC.costOf(id, to);
    if (!to) return;
    if (!IC.canPay(M, c)) { sound('bad'); h.shake(el); const miss = IC.missing(M, c); h.fly(gotHTML(Object.fromEntries(Object.entries(miss).map(([k, v]) => [k, -v]))).replace(/\+-/g, '−'), el); say(ISL.needMore); return; }
    IC.build(M, id); h.save(); h.log('island', { act: 'build', b: id, lv: to }); star('build', false);
    sound('win'); h.confetti(50);
    const unlock = { arcade: 'נִפְתַּח: מִשְׂחֲקֵי פְּעֻלָּה! כָּל מִשְׂחָק נוֹתֵן קוֹרוֹת וּלְבֵנִים.', hatchery: 'נִפְתַּח: קֵן הַבֵּיצִים! בּוֹא נִבְחַר בֵּיצָה רִאשׁוֹנָה.', tower: 'נִפְתַּח: קְרָבוֹת נֶגֶד הַכְּתָמִים שֶׁל הַמּוֹחֵק!',
      bakery: 'פְּנִינָה הָאוֹפָה הִגִּיעָה – וְיֵשׁ לָהּ בַּקָּשָׁה בִּשְׁבִילְךָ.', library: 'גִּדְעוֹן הַסַּפְרָן הִגִּיעַ – וְיֵשׁ לוֹ בַּקָּשָׁה.', harbor: 'רַב הַחוֹבֵל טוֹם הִגִּיעַ בִּסְפִינָה!', observatory: 'נֹגַהּ הַמַּדְּעָנִית הִגִּיעָה לַמִּצְפֶּה!', garden: 'הָאִי שָׁלֵם! הַיְּצוּרִים שֶׁלְּךָ יָצְאוּ לְטַיֵּל בַּגַּן.' }[id];
    const txt = to === 1 ? (unlock || ISL.built) : `${tx('שִׁדְרַגְתָּ לְרָמָה')} ${to}!` + (id === 'hatchery' ? ' ' + tx('עַכְשָׁו יֵשׁ מָקוֹם לְעוֹד בֵּיצָה.') : id === 'tower' ? ' ' + tx('עוֹד יְצוּר יָכוֹל לְהִצְטָרֵף לַקְּרָב.') : IC.BLD[id].prod ? ' ' + tx('הוּא מְיַצֵּר יוֹתֵר כָּל יוֹם.') : '');
    say(to === 1 ? (unlock || ISL.built) : txt);
    await popupP(`<div class="isl-pop"><div class="isl-pop-art pop-in">${buildingSVG(id, to)}</div><h2 class="display">${tx(IC.BLD[id].name)}${to > 1 ? ` · ${tx('רָמָה')} ${to}` : ''}</h2><p class="story">${tx(txt)}</p></div>`, tx('יֵשׁ!'));
    if (to === 1 && id === 'hatchery') return eggPick();
    show({ quiet: true });
  }

  /* ---- כרטיס בניין ---- */
  function bldSheet(id) {
    const M = I(), B = IC.BLD[id], lv = IC.lvOf(M, id);
    if (!lv) { if (IC.nextPlot(M) === id) return buildFlow(id, $(`.isl-b[data-b="${id}"]`)); sound('bad'); const nx = IC.nextPlot(M); h.fly(`🔒 ${tx('קֹדֶם:')} ${tx(IC.BLD[nx].name)}`, $(`.isl-b[data-b="${id}"]`)); return; }
    const r = IC.ready(M, id), to = IC.upgradeTo(M, id), c = to && IC.costOf(id, to), sm = M.smudge && M.smudge.on === id, rq = IC.reqOpen(M, id);
    const prod = IC.prodRate(M, id);
    h.overlay(`<div class="modal isl-sheet"><div class="isl-sheet-art">${buildingSVG(id, lv)}</div>
      <h2 class="display">${tx(B.name)} <small>${tx('רָמָה')} ${lv}</small></h2><p class="story">${tx(B.does)}</p>
      ${prod ? `<p class="isl-prod">${tx('מְיַצֵּר כָּל יוֹם:')} ${prod.k === 'coin' ? icon('coin') : IC.MATS[prod.k].e} <b dir="ltr">${prod.k === 'coin' ? prod.v : prod.v}</b></p>` : ''}
      <div class="isl-sheet-acts">
        ${sm ? `<button class="btn red big" id="bsFight">⚔️ ${tx('לְגָרֵשׁ אֶת הַכֶּתֶם')}</button>` : ''}
        ${r ? `<button class="btn gold big" id="bsCollect">${r.k === 'coin' ? icon('coin') : IC.MATS[r.k].e} ${tx('לֶאֱסֹף')} <b dir="ltr">+${r.n}</b></button>` : ''}
        ${rq ? `<button class="btn go big" id="bsReq">${B.who.e} ${tx(B.who.n)} ${tx('צָרִיךְ עֶזְרָה')}</button>` : B.who && IC.today(M).req[id] != null ? `<p class="isl-done">✔️ ${tx('עָזַרְתָּ הַיּוֹם. מָחָר תִּהְיֶה בַּקָּשָׁה חֲדָשָׁה.')}</p>` : ''}
        ${id === 'arcade' ? `<button class="btn go big" id="bsArc">🎪 ${tx('לְשַׂחֵק')}</button>` : ''}
        ${id === 'hatchery' ? `<button class="btn go big" id="bsEggs">🥚 ${tx('לַבֵּיצִים')}</button>` : ''}
        ${id === 'tower' && !sm ? `<button class="btn go big" id="bsFight">⚔️ ${tx('לִקְרָב')}</button>` : ''}
        ${id === 'garden' || id === 'home' ? (M.cr.length ? `<button class="btn ghost" id="bsTeam">🐾 ${tx(ISL.team)}</button>` : '') : ''}
      </div>
      ${to ? `<div class="isl-up"><b>${tx('שִׁדְרוּג לְרָמָה')} ${to}</b><div class="isl-costs">${costHTML(c)}</div><button class="btn ${IC.canPay(M, c) ? 'go' : 'ghost'}" id="bsUp">⬆️ ${tx('לְשַׁדְרֵג')}</button></div>`
        : lv < 3 ? `<p class="isl-done">${tx('שִׁדְרוּג לְרָמָה 3 – אַחֲרֵי שֶׁבֵּית הַשּׁוֹמֵר בְּרָמָה 2.')}</p>` : `<p class="isl-done">⭐ ${tx('רָמָה מַקְסִימָלִית!')}</p>`}
      <div class="row" style="justify-content:center"><button class="btn ghost" id="bsClose">${tx('סְגִירָה')}</button></div></div>`);
    const on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
    on('#bsClose', () => { sound('tap'); h.closeOverlay(); });
    on('#bsCollect', e => { const g = IC.collect(M, id); h.save(); sound('coin'); if (g.k === 'coin') h.addCoins(g.n, e.currentTarget); else h.fly(gotHTML({ [g.k]: g.n }), e.currentTarget); h.log('island', { act: 'collect', b: id, k: g.k, n: g.n }); h.closeOverlay(); show({ quiet: true }); });
    on('#bsReq', () => { h.closeOverlay(); request(id); });
    on('#bsArc', () => { h.closeOverlay(); arcadeMenu(); });
    on('#bsEggs', () => { h.closeOverlay(); eggs(); });
    on('#bsTeam', () => { h.closeOverlay(); team(); });
    on('#bsFight', () => { h.closeOverlay(); battle({ invasion: !!sm }); });
    on('#bsUp', e => { h.closeOverlay(); buildFlow(id, e.currentTarget); });
  }

  /* ================= ❓ שאלה אחת (משותף לבקשות, לחימום ביצים ולקרב) =================
     טעות ראשונה → "נַסֵּה שׁוּב" ועוד ניסיון אחד. טעות שנייה → מראים את התשובה הנכונה. מחזיר 2 (נכון מיד), 1 (בניסיון השני), 0 */
  function qHTML(q) {
    const ltr = q.ltr || q.promptLtr;
    return `<div class="iq ${q.big ? 'big' : ''}" data-el="${q.el}">
      ${q.show ? `<div class="iq-show">${esc(q.show)}</div>` : ''}
      ${q.prompt ? `<div class="iq-prompt" ${ltr ? 'dir="ltr"' : ''}>${esc(tx(q.prompt))}</div>` : ''}
      ${(K() && (q.say || q.sayEn)) || q.sayEn ? `<button class="iq-say" id="iqSay" title="${tx('לִשְׁמֹעַ שׁוּב')}">🔊</button>` : ''}
      <div class="iq-opts n${q.options.length}">${q.options.map((o, i) => `<button class="iq-opt" data-i="${i}" ${q.latin || /^[\d\s.,/×÷+−=-]+$/.test(o) ? 'dir="ltr"' : ''}>${esc(tx(o))}</button>`).join('')}</div></div>`;
  }
  function speakQ(q) { if (q.sayEn) { if (K() && q.say) return h.say(q.say).then(() => h.enSay(q.sayEn)); return h.enSay(q.sayEn); } return K() ? h.say(q.say || q.prompt || '') : Promise.resolve(); }
  function answer(host, q) {
    return new Promise(res => {
      let tries = 0; const t0 = Date.now();
      if (typeof window !== 'undefined') window.__islQ = q;   // לבדיקות אוטומטיות
      host.innerHTML = qHTML(q); speakQ(q);
      const sb = host.querySelector('#iqSay'); if (sb) sb.onclick = () => { sound('tap'); speakQ(q); };
      host.querySelectorAll('.iq-opt').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (i === q.answer) {
          b.classList.add('right'); sound('ok'); host.querySelectorAll('.iq-opt').forEach(x => x.disabled = true);
          const r = tries ? 1 : 2; noteQ(h.S(), q, r === 2); setTimeout(() => res({ r, ms: Date.now() - t0 }), 450); return;
        }
        tries++; b.classList.add('wrong'); b.disabled = true; sound('bad'); h.shake(b); h.loseCoin && h.loseCoin(b);
        if (tries === 1) { const n = host.querySelector('.iq-note') || host.firstElementChild.appendChild(Object.assign(document.createElement('div'), { className: 'iq-note' })); n.textContent = tx(ISL.again); if (K()) h.say(ISL.again); return; }
        host.querySelectorAll('.iq-opt').forEach(x => { x.disabled = true; if (+x.dataset.i === q.answer) x.classList.add('reveal'); });
        noteQ(h.S(), q, false); setTimeout(() => res({ r: 0, ms: Date.now() - t0 }), 1500);
      });
    });
  }
  /** סדרת שאלות קצרה (בקשה של תושב / חימום ביצה) */
  async function quizRun({ el, n, head, title, onEach }) {
    const g0 = gen, A = await ask(); if (gen !== g0) return null; h.setFocus(() => show({ quiet: true }), 'lobby'); top();
    app.innerHTML = `<div class="isl-quiz"><div class="isl-quiz-head">${head}<div><b>${title}</b><div class="isl-dots">${'<i></i>'.repeat(n)}</div></div></div><div id="iqHost"></div></div>`;
    let score = 0;
    for (let k = 0; k < n; k++) {
      if (!$('#iqHost')) return null;
      const r = await answer($('#iqHost'), A(el)); if (r.r) score++;
      const dot = root.querySelectorAll('.isl-dots i')[k]; if (dot) dot.className = r.r === 2 ? 'ok' : r.r ? 'half' : 'no';
      if (onEach) await onEach(r);
    }
    return score;
  }

  /* ---- 🙋 בקשה יומית של תושב ---- */
  async function request(id) {
    const M = I(), W = IC.BLD[id].who;
    const g0 = gen; await say(W.ask); if (gen !== g0) return;
    const score = await quizRun({ el: W.el, n: 4, head: `<span class="isl-who">${W.e}</span>`, title: `${tx(W.n)}: ${tx(W.ask)}` });
    if (score == null) return;
    const g = IC.reqReward(M, id, score); IC.addMats(M, g); const egg = IC.egPts(M, 1, SPECIES); h.save(); h.log('island', { act: 'request', b: id, score }); star('request', false);
    sound('win'); if (score >= 3) h.confetti(30);
    const thanks = score >= 3 ? 'תּוֹדָה רַבָּה! עָזַרְתָּ לִי מְאוֹד.' : 'תּוֹדָה! מָחָר נִתְאַמֵּן עוֹד.';
    say(thanks);
    await popupP(`<div class="isl-pop"><div class="isl-who big">${W.e}</div><h2 class="display">${tx(thanks)}</h2><p class="story">${score}/4 ${tx('נָכוֹן')}</p><div class="isl-gots">${gotHTML(g)}</div></div>`, tx('יֵשׁ!'));
    giveCoins(g); if (egg) await newEggPopup(egg);
    show({ quiet: true });
  }

  /* ================= 🥚 ביצים ================= */
  async function eggPick() {
    const M = I(); h.setFocus(() => show({ quiet: true }), 'lobby');
    app.innerHTML = `<div class="isl-eggpick"><h2 class="display">${tx(ISL.eggPick)}</h2><div class="isl-eggs4">${EL_ORDER.map(el => `<button class="isl-egg4" data-el="${el}"><span>${eggSVG(el, 0)}</span><b>${tx(ELEMENTS[el].name)}</b></button>`).join('')}</div></div>`;
    say(ISL.eggPick);
    root.querySelectorAll('.isl-egg4').forEach(b => b.onclick = async () => {
      sound('magic'); const e = IC.addEgg(M, SPECIES, b.dataset.el); h.save(); h.log('island', { act: 'egg', el: b.dataset.el });
      const g0 = gen; if (K()) await h.say(`${ELEMENTS[b.dataset.el].name}! ${ISL.warm}`);
      if (gen === g0) eggs();
    });
  }
  async function newEggPopup(e) { sound('magic'); const g0 = gen; await say('מָצָאתָ בֵּיצָה חֲדָשָׁה!'); if (gen !== g0) return; await popupP(`<div class="isl-pop"><div class="isl-pop-art">${eggArt(e, 0)}</div><h2 class="display">${tx('בֵּיצָה חֲדָשָׁה!')}</h2><p class="story">${tx('הִיא מְחַכָּה לְךָ בַּקֵּן.')} ${tx(ELEMENTS[e.el].name)}</p></div>`, tx('יֵשׁ!')); }
  function eggs() {
    const M = I(); h.setFocus(() => show({ quiet: true }), 'lobby'); h.setScreen('island-eggs'); top();
    if (!M.eggs.length && !M.cr.length) return eggPick();
    const slots = IC.EGG_SLOTS(M);
    app.innerHTML = `<div class="isl-nest"><h2 class="display">🥚 ${tx('קֵן הַבֵּיצִים')}</h2><p class="story">${tx(ISL.warm)}</p>
      <div class="isl-eggrow">${M.eggs.map(e => `<div class="isl-eggc ${e.warm >= e.need ? 'ready' : ''}"><div class="isl-eggart">${eggArt(e, e.warm / e.need)}</div>
        <b>${tx(ELEMENTS[e.el].name)}</b><div class="isl-bar"><i style="width:${Math.round(e.warm / e.need * 100)}%"></i></div><small dir="ltr">${e.warm}/${e.need}</small>
        <button class="btn ${e.warm >= e.need ? 'gold pulse' : 'go'}" data-egg="${e.id}">${e.warm >= e.need ? '✨ ' + tx('לְהַבְקִיעַ!') : '🔥 ' + tx('לְחַמֵּם')}</button></div>`).join('')}
        ${Array.from({ length: Math.max(0, slots - M.eggs.length) }, () => `<div class="isl-eggc empty"><div class="isl-eggart">🪺</div><small>${tx('מָקוֹם פָּנוּי. בֵּיצָה חֲדָשָׁה מַגִּיעָה אַחֲרֵי נִצָּחוֹן בִּקְרָב, בַּקָּשָׁה שֶׁל תּוֹשָׁב אוֹ פֶּרֶק.')}</small><div class="isl-bar"><i style="width:${M.eggPts / IC.EGG_EVERY * 100}%"></i></div></div>`).join('')}</div></div>`;
    say(M.eggs.some(e => e.warm >= e.need) ? ISL.hatch : ISL.warm);
    root.querySelectorAll('[data-egg]').forEach(b => b.onclick = () => { sound('tap'); const e = M.eggs.find(x => x.id === b.dataset.egg); if (e.warm >= e.need) hatchFlow(e); else warmFlow(e); });
  }
  async function warmFlow(e) {
    const M = I(), n = Math.min(5, e.need - e.warm + 1);
    const score = await quizRun({ el: e.el, n, head: `<span class="isl-qegg">${eggArt(e, e.warm / e.need)}</span>`, title: `${tx('מְחַמְּמִים בֵּיצַת')} ${tx(ELEMENTS[e.el].name)}`,
      onEach: async r => { if (r.r === 2) { e.warm = Math.min(e.need, e.warm + 1); const art = $('.isl-qegg'); if (art) art.innerHTML = eggArt(e, e.warm / e.need); h.save(); } } });
    if (score == null) return;
    h.log('island', { act: 'warm', el: e.el, score }); h.save();
    if (e.warm >= e.need) return hatchFlow(e);
    eggs();
  }
  async function hatchFlow(e) {
    const M = I(), c = IC.hatch(M, e.id); if (!c) return eggs();
    h.save(); h.log('island', { act: 'hatch', sp: c.sp }); star('hatch', false); h.setFocus(() => show({ quiet: true }), 'lobby');
    const sp = speciesOf(c.sp);
    app.innerHTML = `<div class="isl-hatch"><div class="isl-hatch-art" id="hArt">${eggArt(e, 1, { cracking: true })}</div><h2 class="display" id="hT">${tx(ISL.hatch)}</h2><p class="story" id="hD"></p><div class="row" id="hRow" style="justify-content:center"></div></div>`;
    sound('magic'); say(ISL.hatch); await wait(1600);
    if (!$('#hArt')) return;
    $('#hArt').innerHTML = critterSVG(c.sp, 1, { mood: 'happy', anim: true }); $('#hArt').classList.add('pop-in'); sound('win'); h.confetti(60);
    $('#hT').textContent = tx(sp.name); $('#hD').innerHTML = `${tx(sp.desc)}<br><span class="isl-elchip" style="--c:${ELEMENTS[sp.el].color}">${tx(ELEMENTS[sp.el].name)}</span> ${'⭐'.repeat(sp.rarity)}`;
    $('#hRow').innerHTML = `<button class="btn go big" id="hGo">${tx(IC.built(M, 'tower') ? 'לַקְּבוּצָה שֶׁלִּי' : 'יֵשׁ!')} ${icon('next')}</button>`;
    if (K()) await h.say(`${sp.name}! ${sp.desc}`);
    if (!$('#hGo')) return;
    $('#hGo').onclick = async () => { sound('tap'); await nameFlow(c); IC.built(M, 'tower') ? team() : show({ quiet: true }); };
  }

  /* ================= 🎨 לקשט את האי – בחירה מהמגש, נגיעה באי כדי להניח, נגיעה בקישוט כדי להרים ================= */
  function decorate(o = {}) {
    const M = IC.decoState(I()); h.setFocus(() => show({ quiet: true }), 'lobby'); h.setScreen('island-deco'); if (!o.quiet) top();
    let sel = o.sel && M.decoInv[o.sel] ? o.sel : null, tab = o.tab || (Object.keys(M.decoInv).length ? 'mine' : 'shop');
    const stOf = () => ({ built: Object.fromEntries(Object.entries(M.b).map(([k, v]) => [k, v.lv])), night: false, deco: M.deco,
      critters: (IC.built(M, 'garden') ? M.cr : M.cr.slice(0, 3)).slice(0, 6).map(c => crArt(c, { mood: 'happy' })) });
    const heroTray = () => {
      const all = heroInfo(); if (!all.length) return `<p class="dk-empty">${tx('כְּשֶׁתְּסַיֵּם גִּבּוֹר בַּמַּפָּה – הוּא יַחְזֹר לָאִי עִם מַתָּנָה.')}</p>`;
      return all.map(x => { const id = IC.heroDecoId(x.file), d = decoOf(id); if (!d) return '';
        const n = M.decoInv[id] || 0, placed = M.deco.some(z => z.id === id);
        if (!x.done) return `<button class="dk-it lock" data-lock="${x.file}"><span class="dk-ic">${decoIcon(id)}</span><b>${tx(d.name)}</b><small>🔒 ${tx('סַיֵּם אֶת')} ${tx(x.name)}</small></button>`;
        return `<button class="dk-it hero ${sel === id ? 'on' : ''}" ${n ? `data-sel="${id}"` : 'data-placed="1"'}><span class="dk-ic">${decoIcon(id)}</span><b>${tx(d.name)}</b>${n ? `<i>${n}</i>` : placed ? `<small>✔️ ${tx('עַל הָאִי')}</small>` : ''}</button>`; }).join('');
    };
    const heroGot = () => heroInfo().filter(x => x.done).length, heroAll = () => heroInfo().length;
    const tray = () => tab === 'heroes' ? heroTray() : tab === 'mine'
      ? (Object.keys(M.decoInv).length ? Object.entries(M.decoInv).map(([id, n]) => { const d = decoOf(id); return d ? `<button class="dk-it ${sel === id ? 'on' : ''} ${d.hero ? 'hero' : d.season ? 'season' : ''}" data-sel="${id}"><span class="dk-ic">${decoIcon(id)}</span><b>${tx(d.name)}</b><i>${n}</i></button>` : ''; }).join('')
        : `<p class="dk-empty">${tx('עוֹד אֵין לְךָ קִשּׁוּטִים. קְנֵה בַּחֲנוּת אוֹ זְכֵה בְּמַסְלוּל הָעוֹנָה!')}</p>`)
      : DECOR.filter(d => !d.season && d.cost).map(d => `<button class="dk-it shop ${IC.canPay(M, d.cost) ? '' : 'no'}" data-buy="${d.id}"><span class="dk-ic">${decoIcon(d.id)}</span><b>${tx(d.name)}</b><span class="dk-cost">${costHTML(d.cost)}</span></button>`).join('');
    app.innerHTML = `<div class="isl dk">
      <div class="isl-top"><h2 class="display">🎨 ${tx('מְקַשְּׁטִים אֶת הָאִי')}</h2><div class="isl-mats">${matPills(M.mat)}</div></div>
      <p class="dk-hint" id="dcHint">${tx(sel ? 'גַּע בָּאִי – אֵיפֹה לָשִׂים?' : 'בְּחַר קִשּׁוּט – וְגַע בָּאִי כְּדֵי לָשִׂים אוֹתוֹ. נְגִיעָה בְּקִשּׁוּט עַל הָאִי מְרִימָה אוֹתוֹ.')}</p>
      <div class="dk-main"><div class="isl-stage dk-stage ${sel ? 'placing' : ''}" id="dcStage">${islandSVG(stOf())}</div>
      <div class="dk-side"><div class="dk-tabs"><button class="chip ${tab === 'mine' ? 'on' : ''}" data-tab="mine">🎒 ${tx('שֶׁלִּי')}</button><button class="chip ${tab === 'shop' ? 'on' : ''}" data-tab="shop">🛒 ${tx('חֲנוּת')}</button>${heroOn() ? '' : '<!--'}<button class="chip ${tab === 'heroes' ? 'on' : ''}" data-tab="heroes">🦸 ${tx('גִּבּוֹרִים')} <small dir="ltr">${heroGot()}/${heroAll()}</small></button>${heroOn() ? '' : '-->'}<span class="dk-count">${M.deco.length}/${IC.DECO_MAX}</span><button class="btn go" id="dcDone">✔️ ${tx('סִיַּמְתִּי')}</button></div>
      <div class="dk-tray">${tray()}</div></div></div></div>`;
    if (!o.quiet) say(sel ? 'גַּע בָּאִי – אֵיפֹה לָשִׂים?' : 'בְּחַר קִשּׁוּט, וְגַע בָּאִי כְּדֵי לָשִׂים אוֹתוֹ.');
    $('#dcDone').onclick = () => { sound('tap'); show({ quiet: true }); };
    app.querySelectorAll('.dk-tabs [data-tab]').forEach(b => b.onclick = () => { sound('tap'); decorate({ sel, tab: b.dataset.tab, quiet: true }); });
    root.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { sound('tap'); const id = b.dataset.sel; if (K()) h.say(decoOf(id).name); decorate({ sel: sel === id ? null : id, tab, quiet: true }); if (sel !== id) say('גַּע בָּאִי – אֵיפֹה לָשִׂים?'); });
    root.querySelectorAll('[data-lock]').forEach(b => b.onclick = () => { sound('tap'); h.shake(b); const nm = heroName(b.dataset.lock); const t = `כְּדֵי לְקַבֵּל אוֹתוֹ – סַיֵּם אֶת ${nm} בַּמַּפָּה.`; h.fly(`<b class="isl-bubble">${tx(t)}</b>`, b); if (K()) h.say(t); });
    root.querySelectorAll('[data-placed]').forEach(b => b.onclick = () => { sound('tap'); const t = 'הוּא כְּבָר עַל הָאִי. גַּע בּוֹ בָּאִי כְּדֵי לְהָזִיז.'; h.fly(`<b class="isl-bubble">${tx(t)}</b>`, b); if (K()) h.say(t); });
    root.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const d = decoOf(b.dataset.buy);
      if (!IC.decoBuy(M, d.id, d.cost)) { sound('bad'); h.shake(b); say(ISL.needMore); return; }
      h.save(); h.log('island', { act: 'decobuy', d: d.id }); sound('coin'); if (K()) h.say(d.name);
      decorate({ sel: d.id, tab: 'mine', quiet: true }); say('גַּע בָּאִי – אֵיפֹה לָשִׂים?');
    });
    const svg = $('#dcStage svg');
    // בעריכה – מתקרבים ליבשה (בטלפון האי קטן, וקשה לכוון)
    if (svg) svg.setAttribute('viewBox', root.clientWidth < 700 ? '70 165 860 430' : '40 140 920 470');
    svg.querySelectorAll('.isl-b').forEach(g => { g.style.pointerEvents = 'none'; });
    svg.onclick = e => {
      const pk = e.target.closest && e.target.closest('.isl-deco');
      if (pk) { const id = IC.decoPick(M, +pk.dataset.d); h.save(); sound('whoosh'); return decorate({ sel: id, tab: 'mine', quiet: true }); }
      if (!sel) { sound('tap'); const hint = $('#dcHint'); if (hint) h.shake(hint); return; }
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); if (!m) return;
      const p = pt.matrixTransform(m.inverse());
      if (!onLand(p.x, p.y)) { sound('bad'); h.fly(tx('רַק עַל הָאִי – לֹא בַּמַּיִם וְלֹא עַל בִּנְיָן'), $('#dcHint')); if (K()) h.say('רַק עַל הָאִי.'); return; }
      if (!IC.decoPlace(M, sel, p.x, p.y)) { sound('bad'); return; }
      h.save(); h.log('island', { act: 'deco', d: sel }); sound('pop');
      if ((M.st.deco = (M.st.deco || 0) + 1) === 1) star(3, $('#dcStage'));
      decorate({ sel: M.decoInv[sel] ? sel : null, tab, quiet: true });
    };
  }

  /* ================= 🏆 מסלול העונה ================= */
  const MAT_E = k => k === 'coin' ? icon('coin') : IC.MATS[k].e;
  function tierIcon(t, SN) {
    const r = IC.TIER_REWARD[t];
    if (r.egg === 'shiny') return eggSVG(speciesOf(SN.theme.sp).el, .6, { cls: 'cr-shiny' });
    if (r.egg) return eggSVG(pick(EL_ORDER), .2, r.egg === 'rare' ? { cls: 'cr-rare' } : {});
    if (r.sdeco != null) { const d = seasonDeco(SN.idx, r.sdeco); return d ? decoIcon(d.id) : '🎁'; }
    return Object.entries(r).map(([k, v]) => `<span class="sr-mat">${MAT_E(k)}<b dir="ltr">${v}</b></span>`).join('');
  }
  function tierName(t, SN) {
    const r = IC.TIER_REWARD[t];
    if (r.egg === 'shiny') return `${tx('בֵּיצָה נוֹצֶצֶת')} ✨`;
    if (r.egg) return tx(r.egg === 'rare' ? 'בֵּיצָה נְדִירָה' : 'בֵּיצָה');
    if (r.sdeco != null) { const d = seasonDeco(SN.idx, r.sdeco); return d ? tx(d.name) : ''; }
    return '';
  }
  function seasonRoad() {
    const M = I(), SN = IC.season(M, NOW()); h.setFocus(() => show({ quiet: true }), 'lobby'); h.setScreen('island-season'); top();
    const sp = speciesOf(SN.theme.sp), cur = Math.min(IC.TIERS, SN.tier + 1);
    app.innerHTML = `<div class="sr" style="--sc:${SN.theme.c}">
      <div class="sr-head uicard"><div class="sr-prize">${critterSVG(sp.id, 2, { mood: 'happy', anim: true, cls: 'cr-shiny' })}</div>
        <div class="grow"><small>${SN.theme.e} ${tx(SN.theme.name)} · ${tx('עוֹד')} ${SN.daysLeft} ${tx('יָמִים')}</small><h2 class="display">${tx('הַפְּרָס הַגָּדוֹל:')} ${tx(sp.name)} ${tx('נוֹצֵץ')} ✨</h2>
        <p>${tx('יֵשׁ אוֹתוֹ רַק בָּעוֹנָה הַזֹּאת! כָּל לְמִידָה נוֹתֶנֶת ⭐ – פֶּרֶק, אִמּוּן, קְרָב, מִשְׂחָק. כָּל 20 ⭐ – שָׁלָב וּפְרָס.')}</p>
        <span class="isl-bar season"><i style="width:${SN.xp / (IC.TIERS * IC.TIER_XP) * 100}%"></i></span><small>⭐ ${SN.xp}/${IC.TIERS * IC.TIER_XP} · ${tx('שָׁלָב')} ${SN.tier}/${IC.TIERS}</small></div></div>
      <div class="sr-road">${Array.from({ length: IC.TIERS }, (_, i) => i + 1).map(t => { const got = M.season.got.includes(t), can = t <= SN.tier && !got, big = t === IC.TIERS;
        return `<button class="sr-t ${got ? 'got' : can ? 'can' : t === cur ? 'cur' : 'lock'} ${big ? 'big' : ''}" data-t="${t}">
          <span class="sr-n">${t}</span><span class="sr-ic">${tierIcon(t, SN)}</span><small>${tierName(t, SN)}</small>
          ${got ? '<span class="sr-ok">✔</span>' : can ? `<span class="sr-take">${tx('קַח!')}</span>` : t === cur ? `<span class="isl-bar"><i style="width:${SN.inTier / IC.TIER_XP * 100}%"></i></span>` : '<span class="sr-lock">🔒</span>'}</button>`; }).join('')}</div>
      <p class="isl-hint">${tx('בְּכָל יוֹם אֶפְשָׁר לְהַרְוִיחַ עַד')} ${IC.SEASON_DAY_CAP} ⭐. ${tx('בְּסוֹף הָעוֹנָה מַתְחִילָה עוֹנָה חֲדָשָׁה – עִם יְצוּר נוֹצֵץ אַחֵר!')}</p></div>`;
    say(SN.claim.length ? 'יֵשׁ פְּרָס שֶׁמְּחַכֶּה לְךָ! גַּע בּוֹ כְּדֵי לָקַחַת.' : `זֶה מַסְלוּל הָעוֹנָה. בַּסּוֹף מְחַכֶּה ${sp.name} נוֹצֵץ! כָּל לְמִידָה מְקַדֶּמֶת אוֹתְךָ.`);
    const can = root.querySelector('.sr-t.can') || root.querySelector('.sr-t.cur'); if (can) setTimeout(() => can.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
    root.querySelectorAll('.sr-t').forEach(b => b.onclick = async () => {
      const t = +b.dataset.t;
      if (!b.classList.contains('can')) { sound('tap'); if (b.classList.contains('lock') || b.classList.contains('cur')) h.fly(`⭐ ${tx('עוֹד')} ${t * IC.TIER_XP - IC.season(I(), NOW()).xp} ⭐`, b); return; }
      const r = IC.seasonClaim(M, t, SPECIES, NOW()); if (!r) return;
      let decoName = ''; const gc = gen;
      if (r.deco != null) { const d = seasonDeco(SN.idx, r.deco); if (d) { IC.decoGive(M, d.id); decoName = d.name; } }
      h.save(); h.log('island', { act: 'season', t }); sound('chest'); h.confetti(t === IC.TIERS ? 140 : 50);
      if (r.got.coin) h.addCoins(r.got.coin, b);
      if (Object.keys(r.got).some(k => k !== 'coin')) h.fly(gotHTML(Object.fromEntries(Object.entries(r.got).filter(([k]) => k !== 'coin'))), b);
      if (decoName) { await say('קִבַּלְתָּ קִשּׁוּט מְיֻחָד לָאִי!'); if (gen !== gc) return; await popupP(`<div class="isl-pop"><div class="isl-pop-art">${decoIcon(seasonDeco(SN.idx, r.deco).id)}</div><h2 class="display">${tx(decoName)}</h2><p class="story">${tx('קִשּׁוּט מְיֻחָד שֶׁל הָעוֹנָה! אֶפְשָׁר לָשִׂים אוֹתוֹ עַל הָאִי בְּ"לְקַשֵּׁט".')}</p></div>`, tx('יֵשׁ!')); }
      if (r.egg && r.egg.shiny) { await say(`וָואוּ! בֵּיצָה נוֹצֶצֶת! מִמֶּנָּה יִבְקַע ${sp.name} נוֹצֵץ.`); if (gen !== gc) return; await popupP(`<div class="isl-pop"><div class="isl-pop-art">${eggArt(r.egg, .6)}</div><h2 class="display">✨ ${tx('בֵּיצָה נוֹצֶצֶת!')}</h2><p class="story">${tx('הַפְּרָס הַגָּדוֹל שֶׁל הָעוֹנָה. חַמֵּם אוֹתָהּ בַּקֵּן – וְתִרְאֶה מָה יִבְקַע!')}</p></div>`, tx('לַקֵּן!')); return eggs(); }
      else if (r.egg) await newEggPopup(r.egg);
      if (gen === gc) seasonRoad();
    });
  }

  /* ================= 🐾 היצורים שלי ================= */
  function team() {
    const M = I(); h.setFocus(() => show({ quiet: true }), 'lobby'); h.setScreen('island-team'); top();
    const size = IC.teamSize(M), inTeam = id => M.team.includes(id);
    app.innerHTML = `<div class="isl-team"><h2 class="display">🐾 ${tx(ISL.team)}</h2>
      <p class="story">${IC.built(M, 'tower') ? `${tx('בַּקְּרָב מִשְׁתַּתְּפִים')} ${size} ${tx('יְצוּרִים. גַּע בִּיצוּר כְּדֵי לְהַכְנִיס אוֹ לְהוֹצִיא.')}` : tx('כְּשֶׁתִּבְנֶה אֶת מִגְדַּל הַשְּׁמִירָה – הֵם יוּכְלוּ לְהִלָּחֵם בַּכְּתָמִים.')}</p>
      <div class="isl-crs">${M.cr.map(c => { const sp = speciesOf(c.sp); return `<div class="isl-cr ${inTeam(c.id) ? 'on' : ''}" data-c="${c.id}" style="--c:${ELEMENTS[sp.el].color}">
        <button class="isl-cr-art" data-poke="${c.id}" aria-label="${tx(sp.name)}">${crArt(c, { mood: 'idle', anim: true })}</button><b>${crName(c)} <button class="isl-cr-nm" data-nm="${c.id}" aria-label="${tx('שֵׁם')}">✏️</button></b>${c.nick ? `<small class="isl-cr-sp">${tx(sp.name)}</small>` : ''}<small>${tx(ELEMENTS[sp.el].name)} · ${tx('רָמָה')} ${c.lv}</small>
        <span class="isl-bar xp"><i style="width:${c.lv >= IC.MAX_LV ? 100 : Math.round(c.xp / IC.xpNeed(c) * 100)}%"></i></span>
        ${IC.built(M, 'tower') ? `<button class="isl-cr-tog ${inTeam(c.id) ? 'on' : ''}" data-tog="${c.id}">${inTeam(c.id) ? '⚔️ ' + tx('בַּקְּבוּצָה') : '＋ ' + tx('לַקְּבוּצָה')}</button>` : ''}</div>`; }).join('')}</div>
      <p class="isl-hint">${tx('גַּע בַּיְּצוּר – וְתִרְאֶה מָה הוּא עוֹשֶׂה!')} ${tx('יְצוּרִים גְּדֵלִים מִכָּל תְּשׁוּבָה נְכוֹנָה בַּקְּרָב. בְּרָמָה 4 וּבְרָמָה 8 – הֵם מִשְׁתַּנִּים!')}</p></div>`;
    if (K()) say('גַּע בַּיְּצוּר – וְתִרְאֶה מָה הוּא עוֹשֶׂה!');
    root.querySelectorAll('[data-poke]').forEach(b => b.onclick = () => { const c = M.cr.find(x => x.id === b.dataset.poke); pokeCr(c, b, b); });
    root.querySelectorAll('[data-nm]').forEach(b => b.onclick = async () => { sound('tap'); await nameFlow(M.cr.find(x => x.id === b.dataset.nm)); team(); });
    root.querySelectorAll('[data-tog]').forEach(b => b.onclick = () => {
      const id = b.dataset.tog; sound('tap');
      if (!IC.built(M, 'tower')) return;
      if (inTeam(id)) { if (M.team.length > 1) M.team = M.team.filter(x => x !== id); }
      else { M.team = [...M.team.filter(x => M.cr.some(c2 => c2.id === x)), id]; if (M.team.length > size) M.team.shift(); }
      h.save(); team();
    });
  }

  /* ================= ⚔️ קרב נגד כתם ================= */
  async function battle(o = {}) {
    const S = h.S(), M = I();
    if (!M.cr.length) { sound('bad'); await popupP(`<div class="isl-pop"><h2 class="display">🥚</h2><p class="story">${tx(ISL.noCr)}</p></div>`, tx('הֵבַנְתִּי')); return show({ quiet: true }); }
    const CB = compState(S, 'isl'), kids = K(), squad = IC.teamOf(M).map(c => ({ c, hp: IC.crHP(c), max: IC.crHP(c) }));
    const foe = IC.smudgeFor(squad.map(x => x.c), CB.lv + (o.invasion ? .5 : o.gold ? 1 : 0), kids); foe.max = foe.hp; foe.turn = 0;
    if (o.gold) { const ev = IC.weekend(M, NOW()); if (!ev || ev.won) return show({ quiet: true }); M.ev.tries++; }
    const g0 = gen, A = await ask(); if (gen !== g0) return; h.setFocus(() => show({ quiet: true }), 'arena'); h.setScreen('island-battle'); top();
    let active = squad[0], done = false, combo = 0;
    const crBtn = (x, i) => { const sp = speciesOf(x.c.sp); return `<button class="bt-cr ${x.hp <= 0 ? 'out' : ''} ${x === active ? 'on' : ''}" data-i="${i}" style="--c:${ELEMENTS[sp.el].color}" ${x.hp <= 0 ? 'disabled' : ''}>
      <span class="bt-cr-art">${crArt(x.c, { mood: x.hp <= 0 ? 'sleep' : 'idle', anim: x === active })}</span><b>${crName(x.c)}</b><span class="bt-el">${ELEMENTS[sp.el].glyph} ${tx(ELEMENTS[sp.el].name)}</span>
      <span class="isl-bar hp"><i style="width:${Math.max(0, x.hp / x.max * 100)}%"></i></span></button>`; };
    const render = () => {
      app.innerHTML = `<div class="bt"><div class="bt-foe ${o.gold ? 'gold' : ''}"><div class="bt-foe-art" id="btFoe">${smudgeSVG(foe.lv, { mood: 'idle' })}</div>
        <div class="bt-foe-info"><b>${tx(o.gold ? '🌟 כֶּתֶם הַזָּהָב' : o.invasion ? 'הַכֶּתֶם הַפּוֹלֵשׁ' : 'כֶּתֶם שֶׁל הַמּוֹחֵק')} · ${tx('רָמָה')} ${foe.lv}</b><span class="isl-bar hp foe"><i id="btFoeHp" style="width:${foe.hp / foe.max * 100}%"></i></span>
        <span class="bt-charge" id="btCharge">${'⚡'.repeat(foe.every - (foe.turn % foe.every))}</span></div></div>
        <div class="bt-mid" id="btMid"></div><div class="bt-team" id="btTeam">${squad.map(crBtn).join('')}</div></div>`;
      root.querySelectorAll('.bt-cr').forEach(b => b.onclick = () => { if (busy) return; const x = squad[+b.dataset.i]; if (x.hp <= 0) return; sound('tap'); active = x; turn(); });
    };
    const fx = (el, cls, ms = 600) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el && el.classList.remove(cls), ms); };
    const dmgPop = (el, txt, cls = '') => { if (!el) return; const r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'bt-dmg ' + cls; d.textContent = txt; d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height * .3) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1100); };
    let busy = false;
    async function turn() {
      if (done) return; busy = true; render();
      const q = A(speciesOf(active.c.sp).el), mid = $('#btMid'); if (!mid) return;
      const r = await answer(mid, q); if (!$('#btMid')) return;
      const meEl = root.querySelector(`.bt-cr[data-i="${squad.indexOf(active)}"]`), foeEl = $('#btFoe');
      const fastMs = 3500 + String(q.prompt || q.say || '').replace(/[֑-ׇ]/g, '').length * 70;
      if (r.r) {
        const crit = r.r === 2 && r.ms < fastMs && !kids, d = Math.round(IC.crPower(active.c) * (r.r === 2 ? 1 : .5) * (crit ? 1.5 : 1) * (1 + Math.min(combo, 4) * .08));
        combo = r.r === 2 ? combo + 1 : 0;
        fx(meEl && meEl.querySelector('svg'), 'cr-attack', 500); sound('pop'); await wait(260);
        foe.hp = Math.max(0, foe.hp - d); fx(foeEl, 'bt-hit', 500); dmgPop(foeEl, (crit ? '💥 ' : '') + d, crit ? 'crit' : '');
        if (foeEl) foeEl.innerHTML = smudgeSVG(foe.lv, { mood: foe.hp ? 'hurt' : 'defeated' }); const hb = $('#btFoeHp'); if (hb) hb.style.width = (foe.hp / foe.max * 100) + '%';
        IC.giveXP(active.c, r.r === 2 ? 10 : 5); if (r.r === 2) IC.warm(M, speciesOf(active.c.sp).el, 1);
        if (crit && !kids) h.fly(`<b class="bt-crit">${tx('מָהִיר! פְּגִיעָה כְּפוּלָה')}</b>`, foeEl);
      } else {
        combo = 0; await wait(250); fx(foeEl, 'bt-lunge', 500); active.hp = Math.max(0, active.hp - foe.dmg); fx(meEl, 'bt-hurt', 500); dmgPop(meEl, '−' + foe.dmg, 'bad'); sound('bad');
      }
      h.save(); await wait(650);
      if (foe.hp <= 0) return end(true);
      foe.turn++;
      if (foe.turn % foe.every === 0) {   // הכתם מסתער
        const alive = squad.filter(x => x.hp > 0), tgt = pick(alive), d2 = Math.round(foe.dmg * .6); render();
        const tEl = root.querySelector(`.bt-cr[data-i="${squad.indexOf(tgt)}"]`); fx($('#btFoe'), 'bt-lunge', 500); await wait(250);
        tgt.hp = Math.max(0, tgt.hp - d2); fx(tEl, 'bt-hurt', 500); dmgPop(tEl, '−' + d2, 'bad'); sound('bad'); await wait(700);
      }
      if (squad.every(x => x.hp <= 0)) return end(false);
      if (active.hp <= 0) active = squad.find(x => x.hp > 0);
      busy = false; render();
      const mid2 = $('#btMid'); if (mid2) mid2.innerHTML = `<div class="bt-pick"><b>${tx(squad.filter(x => x.hp > 0).length > 1 ? ISL.pickCr : 'מוּכָן?')}</b><button class="btn go big" id="btGo">⚔️ ${tx('לִתְקֹף עִם')} ${crName(active.c)}</button></div>`;
      if ($('#btGo')) $('#btGo').onclick = () => { sound('tap'); turn(); };
      if (kids) h.say(ISL.pickCr);
    }
    async function end(win) {
      done = true; noteComp(S, 'isl', win); M.st.battles++; if (win) M.st.wins++;
      const gw = o.gold && win ? IC.goldWin(M, SPECIES) : null;
      const g = gw ? gw.got : IC.battleReward(M, win, !!o.invasion && win, foe.lv); IC.addMats(M, g);
      let cleared = null; if (win && o.invasion) cleared = IC.clearSmudge(M);
      if (!win && o.invasion) { /* הכתם נשאר – אפשר לנסות שוב */ }
      const egg = gw ? gw.egg : win ? IC.egPts(M, 1, SPECIES) : null;
      squad.forEach(x => { if (win) IC.giveXP(x.c, 6); });
      h.save(); h.log('island', { act: 'battle', win, lv: foe.lv, invasion: !!o.invasion, gold: o.gold ? 1 : undefined }); star(gw ? 'gold' : win ? 'battle_win' : 'battle_lose', false);
      if (win) { sound(gw ? 'levelup' : 'win'); h.confetti(gw ? 120 : 60); } else sound('bad');
      { const g1 = gen; await say(gw ? ISL.goldWin : win ? ISL.win : ISL.lose); if (gen !== g1) return; }
      await popupP(`<div class="isl-pop"><div class="isl-pop-art">${win ? smudgeSVG(foe.lv, { mood: 'defeated' }) : crArt(squad[0].c, { mood: 'sleep' })}</div>
        <h2 class="display">${tx(gw ? '🌟 נִצָּחוֹן זָהָב!' : win ? 'נִצָּחוֹן!' : 'כִּמְעַט!')}</h2><p class="story">${tx(gw ? ISL.goldWin : win ? ISL.win : o.gold ? 'כֶּתֶם הַזָּהָב חָזָק! אֶפְשָׁר לְנַסּוֹת שׁוּב עַד מוֹצָאֵי שַׁבָּת.' : ISL.lose)}${cleared ? ' ' + tx(IC.BLD[cleared].name) + ' ' + tx('חוֹזֵר לַעֲבֹד!') : ''}</p>
        <div class="isl-gots">${gotHTML(g) || (win ? `<span class="isl-got">${tx('הַיְּצוּרִים קִבְּלוּ נִסָּיוֹן')} ✨</span>` : '')}</div>
        <div class="isl-crs mini">${squad.map(x => `<span class="isl-cr mini"><span class="isl-cr-art">${crArt(x.c, { mood: win ? 'happy' : 'idle', anim: win })}</span><small>${tx('רָמָה')} ${x.c.lv}</small></span>`).join('')}</div></div>`, tx(win ? 'יֵשׁ!' : 'בְּסֵדֶר'));
      giveCoins(g); if (egg) await newEggPopup(egg);
      show({ quiet: true });
    }
    render(); sound('magic');
    $('#btMid').innerHTML = `<div class="bt-pick"><b>${tx(ISL.battleK)}</b><button class="btn go big" id="btGo">⚔️ ${tx('לִתְקֹף עִם')} ${crName(active.c)}</button></div>`;
    $('#btGo').onclick = () => { sound('tap'); turn(); };
    say(ISL.battleK);
  }

  /* ================= 🎪 מזח המשחקים ================= */
  const SUBJ = kids => kids ? [['num', '🔢', 'מִסְפָּרִים'], ['read', 'אב', 'אוֹתִיּוֹת'], ['en', 'ABC', 'אַנְגְּלִית']] : [['num', '✖️', 'חֶשְׁבּוֹן'], ['read', 'אב', 'מִלִּים'], ['en', 'ABC', 'אַנְגְּלִית']];
  function arcadeMenu() {
    const M = I(), D = IC.today(M); h.setFocus(() => show({ quiet: true }), 'lobby'); h.setScreen('island-arcade'); top();
    M.arcSubj = M.arcSubj || 'num';
    app.innerHTML = `<div class="isl-arc"><h2 class="display">🎪 ${tx('מֵזַח הַמִּשְׂחָקִים')}</h2>
      <p class="story">${D.games < 4 ? `${tx('הַיּוֹם נִשְׁאֲרוּ')} ${4 - D.games} ${tx('מִשְׂחָקִים עִם פְּרָס מָלֵא.')}` : tx('הַיּוֹם כְּבָר קִבַּלְתָּ אֶת כָּל הַפְּרָסִים – אֲבָל אֶפְשָׁר לְהַמְשִׁיךְ לְשַׂחֵק!')}${IC.weekend(I(), NOW()) ? ` <b class="isl-x2">🌟 ${tx('סוֹף שָׁבוּעַ: פְּרָסִים כְּפוּלִים!')}</b>` : ''}</p>
      <div class="isl-subj"><b>${tx(ISL.subjK)}</b>${SUBJ(K()).map(([k, e, n]) => `<button class="chip ${M.arcSubj === k ? 'on' : ''}" data-s="${k}"><span>${e}</span> ${tx(n)}</button>`).join('')}</div>
      <div class="isl-games">${ARCADE_GAMES.map(g => `<button class="isl-game" data-g="${g.id}"><span class="isl-game-e">${g.emoji}</span><b>${tx(g.name)}</b><small>${tx(g.desc)}</small></button>`).join('')}</div></div>`;
    say(ISL.arcadeK);
    root.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sound('tap'); M.arcSubj = b.dataset.s; h.save(); root.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', x === b)); });
    root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sound('tap'); playArcade(b.dataset.g, M.arcSubj); });
  }
  /** שאלה קצרה שמתאימה למשחק פעולה (בלי בעיות מילוליות ארוכות) */
  function shortQ(A, el) {
    for (let k = 0; k < 14; k++) {
      const q = A(el), p = String(q.prompt || '').replace(/[֑-ׇ]/g, '');
      if (q.frac) continue;
      if (p.length <= (el === 'read' ? 34 : 16) && q.options.every(o => String(o).replace(/[֑-ׇ]/g, '').length <= 10)) return q;
    }
    return A(el);
  }
  let arc = null;
  async function playArcade(game, el) {
    const g0 = gen, M = I(), A = await ask(), heroC = IC.teamOf(M)[0]; if (gen !== g0) return;
    h.setFocus(() => { if (arc) { arc.stop(); arc = null; } arcadeMenu(); }, 'arena'); h.setScreen('island-play'); top();
    app.innerHTML = `<div class="isl-play" id="arcHost"></div>`;
    let correct = 0;
    const toQ = q => ({ ...q, prompt: q.prompt ? tx(q.prompt).replace(/^🔊\s*/, '') : '', say: q.sayEn ? 'EN:' + q.sayEn : q.say || '', options: q.options.map(o => tx(String(o))) });
    arc = startArcade($('#arcHost'), {
      game, kids: K(), test: typeof window !== 'undefined' && !!window.__islTest, level: Math.min(3, IC.lvOf(M, 'arcade')), duration: K() ? 90 : 75,
      hero: heroC ? critterSVG(heroC.sp, stageOf(heroC.lv), { mood: 'happy' }) : null,
      next: () => { const q = shortQ(A, el); arcQ = q; return toQ(q); },
      onAnswer: (q, ok) => { if (ok) correct++; try { if (arcQ) noteQ(h.S(), arcQ, ok); } catch (e) {} },
      say: t => (String(t).startsWith('EN:') ? h.enSay(String(t).slice(3)) : K() ? h.say(t) : Promise.resolve()),
      sound,
      onEnd: async res => {
        arc = null; const g = IC.arcadeReward(M, res.correct ?? correct); if (IC.weekend(M, NOW())) for (const k of ['wood', 'brick']) if (g[k]) g[k] *= 2; IC.addMats(M, g); h.save(); h.log('island', { act: 'arcade', game, el, score: res.score, correct: res.correct }); if (res.correct) star('arcade', false);
        sound('win'); if ((res.correct || 0) >= 6) h.confetti(40);
        const best = (M.best = M.best || {}), key = game + ':' + el, rec = res.score > (best[key] || 0); if (rec) best[key] = res.score; h.save();
        say(rec ? 'שִׂיא חָדָשׁ!' : 'כָּל הַכָּבוֹד!');
        h.overlay(`<div class="modal isl-pop"><h2 class="display">${tx(rec ? '🏆 שִׂיא חָדָשׁ!' : 'כָּל הַכָּבוֹד!')}</h2><p class="story">${tx('נְקֻדּוֹת:')} <b dir="ltr">${res.score}</b> · ${tx('תְּשׁוּבוֹת נְכוֹנוֹת:')} <b dir="ltr">${res.correct}</b></p>
          <div class="isl-gots">${gotHTML(g) || `<span class="isl-got">${tx('הַיּוֹם כְּבָר קִבַּלְתָּ אֶת כָּל הַפְּרָסִים')}</span>`}</div>
          <div class="row" style="justify-content:center;gap:8px"><button class="btn ghost" id="acBack">${tx('לָאִי')}</button><button class="btn go" id="acAgain">🔁 ${tx('עוֹד פַּעַם')}</button></div></div>`);
        giveCoins(g, $('#acAgain'));
        $('#acBack').onclick = () => { sound('tap'); show({ quiet: true }); };
        $('#acAgain').onclick = () => { sound('tap'); h.closeOverlay(); playArcade(game, el); };
      },
    });
  }
  let arcQ = null;

  /* ================= לבית ולטאבים ================= */
  /** כרטיס האי בבית: מה מחכה עכשיו */
  function homeCard() {
    const M = I();
    if (!M.intro) return `<button class="isl-home uicard new" id="islHome"><span class="isl-home-art">${buildingSVG('home', 1)}</span><span class="grow"><b>🏝️ ${tx('חָדָשׁ: הָאִי שֶׁלִּי!')}</b><small>${tx('בְּנֵה אִי, גַּדֵּל יְצוּרִים וְהִלָּחֵם בַּכְּתָמִים שֶׁל הַמּוֹחֵק.')}</small></span><span class="btn go">${tx('לָאִי')} ${icon('next')}</span></button>`;
    const td = IC.islandTodo(M), lines = [];
    if (td.includes('hero')) lines.push('🦸 ' + tx('גִּבּוֹר חָזַר לָאִי!'));
    if (td.includes('inbox')) lines.push('⛵ ' + tx('הַסִּירָה הֵבִיאָה חֳמָרִים'));
    if (td.includes('smudge')) lines.push('⚔️ ' + tx('כֶּתֶם עַל הָאִי!'));
    if (td.includes('hatch')) lines.push('🥚 ' + tx('בֵּיצָה מוּכָנָה לִבְקֹעַ'));
    if (td.includes('season')) lines.push('🏆 ' + tx('פְּרָס מְחַכֶּה בְּמַסְלוּל הָעוֹנָה'));
    if (td.includes('build')) lines.push('🔨 ' + tx('אֶפְשָׁר לִבְנוֹת') + ' ' + tx(IC.BLD[IC.nextPlot(M)].name));
    const rq = td.filter(x => x.startsWith('req:')).length; if (rq) lines.push('🙋 ' + rq + ' ' + tx(rq === 1 ? 'תּוֹשָׁב צָרִיךְ עֶזְרָה' : 'תּוֹשָׁבִים צְרִיכִים עֶזְרָה'));
    const rd = td.filter(x => x.startsWith('ready:')).length; if (rd) lines.push('🎁 ' + tx('יֵשׁ מָה לֶאֱסֹף'));
    const nx = IC.nextPlot(M);
    return `<button class="isl-home uicard ${lines.length ? 'hot' : ''}" id="islHome"><span class="isl-home-art">${buildingSVG(nx || 'garden', nx ? 1 : 3)}</span>
      <span class="grow"><b>🏝️ ${tx('הָאִי שֶׁלִּי')}</b><small>${lines.length ? lines.slice(0, 2).join(' · ') : tx('הַכֹּל רָגוּעַ בָּאִי. אֶפְשָׁר לְשַׂחֵק בַּמֵּזַח!')}</small><span class="isl-mats sm">${matPills(M.mat, 'sm')}</span></span>
      <span class="btn go">${tx('לָאִי')} ${icon('next')}</span></button>`;
  }
  const todoN = () => { const M = I(); if (!M.intro) return '!'; const t = IC.islandTodo(M); return t.length ? Math.min(9, t.length) : 0; };
  /** חומרים מהלמידה מחוץ לאי → לסירה */
  function earn(t, d) {
    const M = I(); const hero = t === 'level_done' && M.intro ? heroSyncNow(M) : [];
    const e = IC.earnFrom(M, t, d);
    const sx = IC.SXP[t] ? IC.seasonXP(M, t === 'level_done' && d && d.replay ? 1 : t, NOW()) : null;
    if (e) { const egg = t === 'level_done' && !(d && d.replay) && M.eggPts >= IC.EGG_EVERY ? IC.egPts(M, 0, SPECIES) : null; return { e, egg, s: sx, hero }; }
    return sx || hero.length ? { e: {}, s: sx, hero } : null;
  }
  return { seasonRoad, decorate: (...a) => decorate(...a), show, homeCard, todoN, earn, stop: () => { gen++; if (arc) { arc.stop(); arc = null; } }, battle, eggs, team, arcadeMenu, request, state: () => I() };
}
