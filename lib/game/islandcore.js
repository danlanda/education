/* 🏝️ הָאִי שֶׁלִּי – החוקים (בלי ממשק, כדי שאפשר לבדוק אותם לבד).
   הלולאה: לומדים (פרקים, אימונים, משחקי פעולה, קרבות, בקשות של תושבים) → מקבלים חומרים → בונים ומשדרגים את האי →
   כל בניין פותח משהו חדש (משחקים, ביצים ויצורים, קרבות, תושבים עם בקשות, ייצור יומי). מעט, כל יום – ויש סיבה לחזור מחר. */

export const MATS = { wood: { e: '🪵', name: 'קוֹרוֹת' }, brick: { e: '🧱', name: 'לְבֵנִים' }, gem: { e: '💎', name: 'גְּבִישִׁים' } };
const H = 3600e3, DAY = 24 * H;

/** הבניינים, בסדר שבו נפתחים. cost[lv] = מחיר לבנות/לשדרג לרמה הזו. role: מה הבניין עושה. prod: מה הוא מייצר ביום (×רמה). who: התושב עם הבקשה היומית */
export const BLD = {
  home: { name: 'בֵּית הַשּׁוֹמֵר', cost: [null, {}, { wood: 10, brick: 8 }, { wood: 18, brick: 14, gem: 4 }], prod: { wood: 2 }, does: 'כָּאן אַתָּה גָּר. כָּל יוֹם מְחַכּוֹת לְךָ כָּאן קוֹרוֹת עֵץ.' },
  arcade: { name: 'מֵזַח הַמִּשְׂחָקִים', cost: [null, { wood: 5, brick: 2 }, { wood: 12, brick: 8 }, { wood: 20, brick: 14, gem: 5 }], does: 'מִשְׂחֲקֵי פְּעֻלָּה קְצָרִים – וּמְקַבְּלִים עֲלֵיהֶם חֳמָרִים.' },
  hatchery: { name: 'קֵן הַבֵּיצִים', cost: [null, { wood: 6, brick: 4 }, { wood: 14, brick: 10 }, { wood: 22, brick: 16, gem: 6 }], does: 'כָּאן בּוֹקְעִים יְצוּרֵי הַדְּיוֹ. כְּדֵי לְחַמֵּם בֵּיצָה – עוֹנִים עַל שְׁאֵלוֹת.' },
  tower: { name: 'מִגְדַּל הַשְּׁמִירָה', cost: [null, { wood: 8, brick: 8 }, { wood: 16, brick: 12, gem: 3 }, { wood: 26, brick: 20, gem: 8 }], does: 'מִכָּאן יוֹצְאִים לִקְרָב נֶגֶד הַכְּתָמִים שֶׁל הַמּוֹחֵק.' },
  bakery: { name: 'הַמַּאֲפִיָּה', cost: [null, { wood: 10, brick: 8 }, { wood: 18, brick: 14, gem: 3 }, { wood: 28, brick: 22, gem: 8 }], prod: { coin: 8 }, who: { n: 'פְּנִינָה הָאוֹפָה', e: '👩‍🍳', el: 'num', ask: 'עָזְרוּ לִי לִסְפֹּר וּלְחַשֵּׁב אֶת הַמַּאֲפִים שֶׁל הַיּוֹם!' }, does: 'אוֹפָה מַטְבְּעוֹת כָּל יוֹם. פְּנִינָה צְרִיכָה עֶזְרָה בְּחֶשְׁבּוֹן.' },
  library: { name: 'הַסִּפְרִיָּה', cost: [null, { wood: 10, brick: 12 }, { wood: 18, brick: 18, gem: 4 }, { wood: 28, brick: 26, gem: 9 }], prod: { brick: 2 }, who: { n: 'גִּדְעוֹן הַסַּפְרָן', e: '🧑‍🏫', el: 'read', ask: 'הַמּוֹחֵק בִּלְבֵּל לִי אֶת הַמִּלִּים בַּסְּפָרִים. תַּעֲזֹר לִי לְסַדֵּר?' }, does: 'מְיַצֶּרֶת לְבֵנִים כָּל יוֹם. גִּדְעוֹן צָרִיךְ עֶזְרָה בַּמִּלִּים.' },
  harbor: { name: 'הַנָּמָל', cost: [null, { wood: 14, brick: 10, gem: 2 }, { wood: 22, brick: 16, gem: 5 }, { wood: 32, brick: 24, gem: 10 }], prod: { wood: 3 }, who: { n: 'רַב הַחוֹבֵל טוֹם', e: '🧑‍✈️', el: 'en', ask: 'Hello! הַסְּפִינָה שֶׁלִּי הֵבִיאָה מִלִּים בְּאַנְגְּלִית. תַּעֲזֹר לִי?' }, does: 'סְפִינוֹת מְבִיאוֹת עֵץ כָּל יוֹם. טוֹם מְדַבֵּר אַנְגְּלִית.' },
  observatory: { name: 'מִצְפֵּה הַכּוֹכָבִים', cost: [null, { wood: 14, brick: 14, gem: 4 }, { wood: 24, brick: 20, gem: 7 }, { wood: 34, brick: 28, gem: 12 }], prod: { gem: 1 }, who: { n: 'נֹגַהּ הַמַּדְּעָנִית', e: '👩‍🔬', el: 'know', ask: 'גִּלִּיתִי דְּבָרִים מַדְהִימִים בַּטֵּלֶסְקוֹפּ. נִבְדֹּק מָה אַתָּה יוֹדֵעַ?' }, does: 'מוֹצֵא גְּבִישִׁים כָּל יוֹם. נֹגַהּ שׁוֹאֶלֶת שְׁאֵלוֹת יֶדַע.' },
  garden: { name: 'הַגַּן וְהַמִּזְרָקָה', cost: [null, { wood: 16, brick: 16, gem: 6 }, { wood: 26, brick: 24, gem: 10 }, { wood: 36, brick: 32, gem: 16 }], does: 'הַיְּצוּרִים שֶׁלְּךָ מְטַיְּלִים כָּאן – וְהָאִי חוֹזֵר לִהְיוֹת צִבְעוֹנִי לְגַמְרֵי.' },
};
export const ORDER = ['arcade', 'hatchery', 'tower', 'bakery', 'library', 'harbor', 'observatory', 'garden'];
export const START_GIFT = { wood: 6, brick: 3 };

export function islState(S) {
  const I = (S.isl = S.isl || {});
  I.mat = { wood: 0, brick: 0, gem: 0, ...(I.mat || {}) };
  I.b = I.b || { home: { lv: 1, at: Date.now() } };
  I.cr = I.cr || []; I.eggs = I.eggs || []; I.team = I.team || [];
  I.inbox = I.inbox || {}; I.st = { battles: 0, wins: 0, built: 0, hatched: 0, games: 0, reqs: 0, ...(I.st || {}) };
  I.day = I.day || {}; I.eggPts = I.eggPts || 0; I.seq = I.seq || 0;
  return I;
}
export const dayStr = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
/** מונים יומיים (משחקים, קרבות, הכנסות מאימונים, בקשות) – מתאפסים כל יום */
export function today(I, now = new Date()) { const k = dayStr(now); if (I.day.k !== k) I.day = { k, games: 0, fights: 0, earn: 0, req: {}, smudged: 0 }; return I.day; }

export const built = (I, id) => !!(I.b[id] && I.b[id].lv);
export const lvOf = (I, id) => (I.b[id] && I.b[id].lv) || 0;
/** הבניין הבא בתור (אחד בכל פעם – תמיד ברור מה המטרה) */
export const nextPlot = I => ORDER.find(id => !built(I, id)) || null;
export const costOf = (id, lv) => (BLD[id].cost[lv] || null);
export const canPay = (I, c) => !!c && Object.entries(c).every(([k, v]) => (I.mat[k] || 0) >= v);
export const missing = (I, c) => Object.fromEntries(Object.entries(c || {}).map(([k, v]) => [k, Math.max(0, v - (I.mat[k] || 0))]).filter(([, v]) => v > 0));
/** אפשר לבנות/לשדרג? מחזיר את הרמה הבאה או 0 */
export function upgradeTo(I, id) {
  const lv = lvOf(I, id); if (lv >= 3) return 0;
  if (!lv && nextPlot(I) !== id) return 0;
  if (lv && id !== 'home' && lv >= lvOf(I, 'home') + 1 && lv >= 2) return 0;   // שדרוג לרמה 3 – אחרי שבית השומר ברמה 2 לפחות
  return lv + 1;
}
export function build(I, id, now = Date.now()) {
  const to = upgradeTo(I, id), c = to && costOf(id, to); if (!to || !canPay(I, c)) return false;
  for (const [k, v] of Object.entries(c)) I.mat[k] -= v;
  I.b[id] = { ...(I.b[id] || {}), lv: to, at: (I.b[id] && I.b[id].at) || now };
  I.st.built++; return to;
}

/* ---------- 🏭 ייצור יומי: מצטבר עד יום אחד, צריך לבוא לאסוף ---------- */
export function prodRate(I, id) { const p = BLD[id].prod; if (!p || !built(I, id)) return null; const [k, v] = Object.entries(p)[0]; return { k, v: v * lvOf(I, id) }; }
export function ready(I, id, now = Date.now()) {
  const r = prodRate(I, id); if (!r || (I.smudge && I.smudge.on === id)) return null;
  const amt = Math.floor(Math.min(1, (now - (I.b[id].at || now)) / DAY) * r.v);
  return amt >= Math.max(1, Math.ceil(r.v / 2)) ? { k: r.k, n: amt } : null;
}
export function collect(I, id, now = Date.now()) { const r = ready(I, id, now); if (!r) return null; I.b[id].at = now; if (r.k !== 'coin') I.mat[r.k] += r.n; return r; }

/* ---------- 📦 חומרים מהלמידה מחוץ לאי (פרקים, אימונים) – מגיעים בסירה בכניסה הבאה לאי ---------- */
export const EARN = {
  level_done: { brick: 4, wood: 2 },
  practice_math: { wood: 2, brick: 1 }, practice_times: { wood: 2, brick: 1 }, practice_write: { brick: 2, wood: 1 }, practice_english: { wood: 2, brick: 1 },
  practice_riddle: { wood: 1, brick: 1 }, mini: { wood: 1, brick: 1 }, piggy: { wood: 1 }, bank: { wood: 1 }, exp: { brick: 2 }, read_aloud: { brick: 1 },
};
export function earnFrom(I, t, d = {}) {
  let e = EARN[t]; if (!e) return null;
  const D = today(I);
  if (t === 'level_done' && d.replay) e = { brick: 1 };
  else if (t !== 'level_done') { if (D.earn >= 10) return null; D.earn++; }
  for (const [k, v] of Object.entries(e)) I.inbox[k] = (I.inbox[k] || 0) + v;
  if (t === 'level_done' && !d.replay) I.eggPts += 2;
  return e;
}
export function takeInbox(I) { const got = { ...I.inbox }; for (const [k, v] of Object.entries(got)) I.mat[k] = (I.mat[k] || 0) + v; I.inbox = {}; return Object.keys(got).length ? got : null; }

/* ---------- 🥚 ביצים ויצורים ---------- */
export const EGG_SLOTS = I => Math.max(1, lvOf(I, 'hatchery'));
export const EGG_EVERY = 5;   // נקודות ביצה: ניצחון בקרב = 1, בקשה של תושב = 1, פרק = 2
/** מוסיף ביצה אם יש מקום. species = רשימת המינים מ-critters (כדי לא לתלות את הקובץ הזה בציורים) */
export function addEgg(I, SPECIES, el = null, o = {}) {
  if (!o.force && I.eggs.length >= EGG_SLOTS(I)) return null;
  const have = new Set(I.cr.map(c => c.sp));
  const els = ['read', 'num', 'en', 'know'], cnt = e => I.cr.filter(c => (SPECIES.find(s => s.id === c.sp) || {}).el === e).length;
  const E = el || [...els].sort((a, b) => cnt(a) - cnt(b) + (Math.random() - .5) * .9)[0];
  let pool = SPECIES.filter(s => s.el === E); if (o.rare) { const rr = SPECIES.filter(s => s.rarity >= 2 && !I.cr.some(c => c.sp === s.id)); pool = rr.length ? rr : SPECIES.filter(s => s.rarity >= 2); }
  const fresh = pool.filter(s => !have.has(s.id));
  const w = s => (s.rarity === 1 ? 6 : s.rarity === 2 ? 3 : 1) * (have.has(s.id) ? .35 : 1);
  const list = fresh.length ? fresh : pool; let r = Math.random() * list.reduce((a, s) => a + w(s), 0), sp = list[0];
  for (const s of list) { r -= w(s); if (r <= 0) { sp = s; break; } }
  const first = !I.cr.length && !I.eggs.length && !I.st.hatched;   // הביצה הראשונה בוקעת מהר – הצלחה ראשונה כבר היום
  const egg = { id: 'e' + (++I.seq), el: o.rare ? sp.el : E, sp: sp.id, rare: o.rare ? 1 : undefined, warm: 0, need: first ? 4 : sp.rarity === 3 ? 10 : sp.rarity === 2 ? 8 : 6 };
  I.eggs.push(egg); return egg;
}
export function egPts(I, n, SPECIES) { I.eggPts += n; if (I.eggPts >= EGG_EVERY && built(I, 'hatchery') && I.eggs.length < EGG_SLOTS(I)) { I.eggPts -= EGG_EVERY; return addEgg(I, SPECIES); } return null; }
/** תשובה נכונה מחממת ביצה מאותו תחום. מחזיר ביצה שמוכנה לבקוע */
export function warm(I, el, n = 1) { const e = I.eggs.find(x => x.el === el && x.warm < x.need) || null; if (e) e.warm = Math.min(e.need, e.warm + n); return e && e.warm >= e.need ? e : null; }
export function hatch(I, eggId) {
  const i = I.eggs.findIndex(e => e.id === eggId); if (i < 0 || I.eggs[i].warm < I.eggs[i].need) return null;
  const e = I.eggs.splice(i, 1)[0], c = { id: 'c' + (++I.seq), sp: e.sp, lv: 1, xp: 0, born: Date.now(), ...(e.shiny ? { shiny: 1 } : {}) };
  I.cr.push(c); I.st.hatched++; if (I.team.length < teamSize(I)) I.team.push(c.id);
  return c;
}
export const teamSize = I => Math.min(3, 1 + Math.max(1, lvOf(I, 'tower')));
export const crPower = c => 8 + c.lv * 3;
export const crHP = c => 20 + c.lv * 6;
export const xpNeed = c => c.lv * 20;
export const MAX_LV = 12;
/** XP לייצור. מחזיר true אם עלה רמה */
export function giveXP(c, n) { if (c.lv >= MAX_LV) return false; c.xp += n; let up = false; while (c.lv < MAX_LV && c.xp >= xpNeed(c)) { c.xp -= xpNeed(c); c.lv++; up = true; } return up; }
export function teamOf(I) { const t = I.team.map(id => I.cr.find(c => c.id === id)).filter(Boolean); return t.length ? t.slice(0, teamSize(I)) : I.cr.slice(0, teamSize(I)); }

/* ---------- ⚔️ קרב נגד כתם: הכתם נקבע מראש לפי רמת הקרבות (מטרה: ניצחון ב-70% מהקרבות) ---------- */
export function smudgeFor(team, lv, kids) {
  const avgP = team.reduce((a, c) => a + crPower(c), 0) / Math.max(1, team.length), avgH = team.reduce((a, c) => a + crHP(c), 0) / Math.max(1, team.length);
  const hits = (kids ? 4 : 4.5) + 0.35 * lv;   // בערך כמה תשובות נכונות צריך
  return { lv: Math.round(lv), hp: Math.round(avgP * hits), dmg: Math.round(avgH * ((kids ? 0.22 : 0.27) + 0.03 * lv)), every: lv >= 6 ? 2 : 3 };
}
/** פרסים לקרב: 3 הקרבות הראשונים ביום – מלאים; אחר כך רק XP ליצורים */
export function battleReward(I, win, invasion, lv) {
  const D = today(I), full = D.fights < 3 || invasion; D.fights++;
  if (!win) return full ? { wood: 1 } : {};
  if (!full) return {};
  return invasion ? { gem: 2 + (lv >= 5 ? 1 : 0), brick: 3, coin: 12 } : { gem: 1 + (lv >= 6 ? 1 : 0), brick: 2, coin: 6 };
}
/** פלישה יומית: פעם ביום (מהיום שאחרי בניית המגדל) כתם מתיישב על אחד הבניינים ועוצר את הייצור שלו עד שמגרשים אותו */
export function maybeInvade(I, now = new Date()) {
  if (!built(I, 'tower') || I.smudge || !I.cr.length) return null;
  const D = today(I, now); if (D.smudged) return null;
  if (I.b.tower.at && now - I.b.tower.at < 6 * H) return null;   // לא באותו רגע שבנו את המגדל
  const cands = Object.keys(I.b).filter(id => (BLD[id].prod || BLD[id].who) && built(I, id));   // רק בניין שמייצר או שיש בו תושב – אז ברור מה הכתם עוצר
  if (!cands.length) return null;
  D.smudged = 1; I.smudge = { on: cands[Math.floor(Math.random() * cands.length)], since: +now };
  return I.smudge;
}
export function clearSmudge(I, now = Date.now()) { const on = I.smudge && I.smudge.on; I.smudge = null; if (on && I.b[on]) I.b[on].at = Math.max(I.b[on].at || 0, now - DAY / 2); return on; }

/* ---------- 🙋 בקשות יומיות של התושבים ---------- */
export const reqOpen = (I, id) => built(I, id) && !!BLD[id].who && !(I.smudge && I.smudge.on === id) && !today(I).req[id];
export function reqReward(I, id, score) {
  const lv = lvOf(I, id), D = today(I); D.req[id] = score; I.st.reqs++;
  const base = { bakery: { wood: 3, brick: 2 }, library: { brick: 4, wood: 1 }, harbor: { wood: 4, gem: 1 }, observatory: { gem: 2, brick: 1 } }[id] || { wood: 2 };
  const k = score >= 3 ? 1 : 0.5;
  return Object.fromEntries(Object.entries({ ...base, coin: 6 + 2 * lv }).map(([m, v]) => [m, Math.max(1, Math.round(v * k))]));
}
export function addMats(I, got) { for (const [k, v] of Object.entries(got || {})) if (k !== 'coin') I.mat[k] = (I.mat[k] || 0) + v; }

/* ---------- 🎪 משחקי פעולה: 4 הראשונים ביום – פרס מלא ---------- */
export function arcadeReward(I, correct) {
  const D = today(I), full = D.games < 4; D.games++; I.st.games++;
  if (!correct) return {};
  if (!full) return { wood: 1 };
  return { wood: Math.min(6, Math.ceil(correct / 2)), ...(correct >= 8 ? { brick: 2 } : correct >= 4 ? { brick: 1 } : {}), coin: Math.min(8, correct) };
}

/** מה מחכה עכשיו באי (לנקודת "!" בלשונית ולכרטיס בבית) */
/* ================= 🦸 גיבורים שחוזרים לאי =================
   כל גיבור (עונה של 7 פרקים) שהילד מסיים בַּמַּפָּה – המוחק כבר לא יכול למחוק את הסיפור שלו,
   והגיבור "חוזר" לאי עם ציון דרך משלו (קישוט מיוחד h_<file>) שאפשר להציב איפה שרוצים. */
export const heroDecoId = file => 'h_' + file;
/** files – קבצי העונות שהילד סיים. מחזיר את מי שחדש (ומכניס את הקישוט שלו לתיק). */
export function heroSync(I, files) {
  I.heroes = I.heroes || {}; I.heroNew = I.heroNew || [];
  const fresh = [];
  for (const f of files || []) {
    if (I.heroes[f]) continue;
    I.heroes[f] = { at: Date.now() }; decoGive(I, heroDecoId(f)); I.heroNew.push(f); fresh.push(f);
  }
  return fresh;
}
/** הגיבור הבא שמחכה להצגה (ומוריד אותו מהתור) */
export const heroTake = I => (I.heroNew && I.heroNew.length ? I.heroNew.shift() : null);

export function islandTodo(I, now = Date.now()) {
  const out = [];
  if (I.heroNew && I.heroNew.length) out.push('hero');
  if (Object.keys(I.inbox).length) out.push('inbox');
  const nx = nextPlot(I); if (nx && canPay(I, costOf(nx, 1))) out.push('build');
  Object.keys(I.b).forEach(id => { if (ready(I, id, now)) out.push('ready:' + id); if (reqOpen(I, id)) out.push('req:' + id); });
  if (I.smudge) out.push('smudge');
  if (I.eggs.some(e => e.warm >= e.need)) out.push('hatch');
  if (I.season && I.season.k === seasonIdx(new Date(now)) && Math.min(TIERS, Math.floor(I.season.xp / TIER_XP)) > I.season.got.length) out.push('season');
  return out;
}

/* ================= 🌟 אירוע סוף שבוע: כתם הזהב =================
   בכל שישי–שבת נוחת על האי כתם זהב. מי שמנצח אותו מקבל ביצה נדירה (פעם אחת בסוף שבוע),
   ובמזח המשחקים יש פרסים כפולים. */
export function weekend(I, now = new Date()) {
  const d = now.getDay(); if (d !== 5 && d !== 6) return null;
  const f = new Date(now); f.setDate(f.getDate() - (d === 6 ? 1 : 0)); const key = dayStr(f);
  if (!I.ev || I.ev.key !== key) I.ev = { key, won: 0, tries: 0 };
  return { key, won: !!I.ev.won, ready: built(I, 'tower') && I.cr.length > 0, last: d === 6 };
}
export function goldWin(I, SPECIES) {
  if (!I.ev || I.ev.won) return null; I.ev.won = 1; I.st.gold = (I.st.gold || 0) + 1;
  const egg = built(I, 'hatchery') ? addEgg(I, SPECIES, null, { rare: true, force: true }) : null;
  return { got: { gem: 3, brick: 4, coin: 25 }, egg };
}
/* 🐾 נגיעה ביצור: תגובה מצחיקה, ולפעמים הוא "מוצא" מתנה קטנה (עד 3 ביום) */
export function poke(I, rnd = Math.random()) {
  const D = today(I); D.pk = (D.pk || 0) + 1;
  if (D.pk >= 3 && (D.gift || 0) < 3 && rnd < .18) { D.gift = (D.gift || 0) + 1; const k = rnd < .06 ? 'gem' : rnd < .12 ? 'brick' : 'wood'; I.mat[k] = (I.mat[k] || 0) + 1; return { [k]: 1 }; }
  return null;
}

/* ================= 🏆 מסלול העונה =================
   כל 28 יום עונה חדשה עם נושא. כל למידה (פרק, אימון, קרב, בקשה, משחק) נותנת ⭐ כוכבי עונה.
   כל 20 כוכבים = שלב, ובכל שלב פרס שרואים מראש. בשלב 20 – ביצה נוצצת של יצור העונה (יש רק בעונה הזו). */
const DAYMS = 864e5;
export const SEASON_DAYS = 28, TIER_XP = 20, TIERS = 20, SEASON_DAY_CAP = 45;
const EPOCH = Date.UTC(2026, 11, 7);   // יום שני, 7.12.2026 – העונה הראשונה
export const SEASONS = [
  { name: 'עוֹנַת הַכּוֹכָבִים', e: '🌟', sp: 'kochavon', c: '#ffcf3f' },
  { name: 'עוֹנַת הַיָּם', e: '🌊', sp: 'bualo', c: '#4a9bff' },
  { name: 'עוֹנַת הַקֶּסֶם', e: '🔮', sp: 'shinila', c: '#a06bff' },
  { name: 'עוֹנַת הַקֻּבִּיּוֹת', e: '🎲', sp: 'kubiyon', c: '#ff8a3d' },
  { name: 'עוֹנַת הַיַּעַר', e: '🌳', sp: 'baluti', c: '#3fcf6a' },
  { name: 'עוֹנַת הֶחָלָל', e: '🪐', sp: 'mazalon', c: '#6f7dff' },
];
/** הפרס בכל שלב. sdeco:i = הקישוט המיוחד ה-i של העונה */
export const TIER_REWARD = [null,
  { wood: 4 }, { coin: 15 }, { brick: 4 }, { sdeco: 0 }, { egg: 1 },
  { wood: 6 }, { gem: 2 }, { sdeco: 1 }, { coin: 25 }, { egg: 1 },
  { brick: 6 }, { sdeco: 2 }, { gem: 3 }, { coin: 30 }, { egg: 'rare' },
  { sdeco: 3 }, { wood: 8, brick: 6 }, { gem: 4 }, { coin: 40 }, { egg: 'shiny' }];
export const SXP = { level_done: 8, practice_math: 4, practice_times: 4, practice_write: 4, practice_english: 4, practice_riddle: 3, mini: 2, piggy: 2, bank: 2, exp: 4, read_aloud: 2,
  battle_win: 4, battle_lose: 1, request: 4, arcade: 3, hatch: 3, build: 3, gold: 10, hero: 15 };
export const seasonIdx = (now = new Date()) => Math.max(0, Math.floor((+now - EPOCH) / (SEASON_DAYS * DAYMS)));
export const seasonTheme = idx => SEASONS[idx % SEASONS.length];
export function season(I, now = new Date()) {
  const idx = seasonIdx(now);
  if (!I.season || I.season.k !== idx) {
    // עונה חדשה: מה שהושג ולא נאסף – החומרים והמטבעות נשלחים בסירה, כדי שאף ילד לא "יפסיד"
    const old = I.season;
    if (old) for (let t = 1; t <= Math.min(TIERS, Math.floor(old.xp / TIER_XP)); t++) if (!old.got.includes(t)) for (const [k, v] of Object.entries(TIER_REWARD[t])) if (['wood', 'brick', 'gem'].includes(k)) I.inbox[k] = (I.inbox[k] || 0) + v;
    I.season = { k: idx, xp: 0, got: [], d: '', dxp: 0 };
  }
  const S = I.season, tier = Math.min(TIERS, Math.floor(S.xp / TIER_XP));
  const end = EPOCH + (idx + 1) * SEASON_DAYS * DAYMS, daysLeft = Math.max(1, Math.ceil((end - +now) / DAYMS));
  const claim = []; for (let t = 1; t <= tier; t++) if (!S.got.includes(t)) claim.push(t);
  return { idx, theme: seasonTheme(idx), xp: S.xp, tier, inTier: tier >= TIERS ? TIER_XP : S.xp % TIER_XP, daysLeft, claim };
}
/** נותן כוכבי עונה (עם תקרה יומית). מחזיר כמה נוספו ואם עלו שלב */
export function seasonXP(I, key, now = new Date()) {
  const n = typeof key === 'number' ? key : SXP[key]; if (!n) return null;
  season(I, now); const S = I.season, d = dayStr(now);
  if (S.d !== d) { S.d = d; S.dxp = 0; }
  const add = Math.max(0, Math.min(n, SEASON_DAY_CAP - S.dxp)); if (!add) return null;
  const before = Math.floor(S.xp / TIER_XP); S.xp = Math.min(TIERS * TIER_XP, S.xp + add); S.dxp += add;
  return { add, up: Math.floor(S.xp / TIER_XP) > before && before < TIERS };
}
/** איסוף הפרס של שלב. מחזיר { got: חומרים/מטבעות, deco: אינדקס קישוט עונה, egg } */
export function seasonClaim(I, t, SPECIES, now = new Date()) {
  const info = season(I, now), S = I.season;
  if (t > info.tier || S.got.includes(t)) return null;
  S.got.push(t);
  const r = TIER_REWARD[t], out = { got: {}, deco: null, egg: null };
  for (const [k, v] of Object.entries(r)) if (['wood', 'brick', 'gem', 'coin'].includes(k)) out.got[k] = v;
  addMats(I, out.got);
  if (r.sdeco != null) out.deco = r.sdeco;
  if (r.egg === 'shiny') {
    const sp = SPECIES.find(x => x.id === info.theme.sp) || SPECIES[0];
    out.egg = { id: 'e' + (++I.seq), el: sp.el, sp: sp.id, warm: 0, need: 6, shiny: 1 }; I.eggs.push(out.egg);
  } else if (r.egg) out.egg = addEgg(I, SPECIES, null, { force: true, rare: r.egg === 'rare' });
  return out;
}

/* ================= 🎨 קישוטים חופשיים על האי ================= */
export const DECO_MAX = 40;
export function decoState(I) { I.deco = I.deco || []; I.decoInv = I.decoInv || {}; return I; }
export function decoGive(I, id, n = 1) { decoState(I); I.decoInv[id] = (I.decoInv[id] || 0) + n; }
export function decoBuy(I, id, cost) { if (!cost || !canPay(I, cost)) return false; for (const [k, v] of Object.entries(cost)) I.mat[k] -= v; decoGive(I, id); I.st.decoBuy = (I.st.decoBuy || 0) + 1; return true; }
export function decoPlace(I, id, x, y) { decoState(I); if (!I.decoInv[id] || I.deco.length >= DECO_MAX) return false; I.decoInv[id]--; if (!I.decoInv[id]) delete I.decoInv[id]; I.deco.push({ id, x: Math.round(x), y: Math.round(y) }); return true; }
export function decoPick(I, i) { decoState(I); const d = I.deco[i]; if (!d) return null; I.deco.splice(i, 1); decoGive(I, d.id); return d.id; }
