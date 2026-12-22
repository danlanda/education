/* ♞ בֵּית סֵפֶר לְשַׁחְמָט – עולם קטן ונפרד, כמו העיר.
   מסלול שיעורים מתפתל עם כוכבים, חידות מט, חידה יומית ומשחק נגד רובוט עדין (5 רמות).
   חוזה: createChess(host) → { mount(el), unmount() }. כל המחלקות מתחילות ב־ch- ותחומות תחת .ch
   הלוח תמיד משמאל לימין (a–h), גם כשהדף מימין לשמאל. הכול נאמר בקול – מעט מאוד קריאה. */

/* ======================================================================
   מנוע: לוח, מהלכים חוקיים, שח, מט, פט, הצרחה, אן פסן, הכתרה
   אינדקס 0 = a8, 63 = h1 (כמו בסדר של FEN)
   ====================================================================== */
const FILES = 'abcdefgh';
export const sqName = i => FILES[i & 7] + (8 - (i >> 3));
export const sqIdx = s => (8 - +s[1]) * 8 + FILES.indexOf(s[0]);
const colOf = p => (!p ? '' : p === p.toUpperCase() ? 'w' : 'b');
const opp = c => (c === 'w' ? 'b' : 'w');
const onB = (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8;

const KN = [], KG = [], RR = [], RB = [];
for (let i = 0; i < 64; i++) {
  const r = i >> 3, f = i & 7;
  const jumps = d => d.filter(([a, b]) => onB(r + a, f + b)).map(([a, b]) => (r + a) * 8 + f + b);
  const rays = d => d.map(([a, b]) => { const out = []; let y = r + a, x = f + b; while (onB(y, x)) { out.push(y * 8 + x); y += a; x += b; } return out; });
  KN[i] = jumps([[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]);
  KG[i] = jumps([[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]);
  RR[i] = rays([[-1, 0], [1, 0], [0, -1], [0, 1]]);
  RB[i] = rays([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
}

export function parseFEN(fen) {
  const [bd, t = 'w', c = '-', ep = '-', h = '0', f = '1'] = fen.trim().split(/\s+/);
  const b = [];
  for (const ch of bd) { if (ch === '/') continue; if (/\d/.test(ch)) for (let k = 0; k < +ch; k++) b.push(''); else b.push(ch); }
  let cm = 0;
  if (c.includes('K') && b[60] === 'K' && b[63] === 'R') cm |= 1;
  if (c.includes('Q') && b[60] === 'K' && b[56] === 'R') cm |= 2;
  if (c.includes('k') && b[4] === 'k' && b[7] === 'r') cm |= 4;
  if (c.includes('q') && b[4] === 'k' && b[0] === 'r') cm |= 8;
  return { b, t, c: cm, ep: ep === '-' ? -1 : sqIdx(ep), h: +h || 0, f: +f || 1 };
}
export function toFEN(pos) {
  let s = '';
  for (let r = 0; r < 8; r++) { let e = 0; for (let f = 0; f < 8; f++) { const p = pos.b[r * 8 + f]; if (!p) e++; else { if (e) s += e; e = 0; s += p; } } if (e) s += e; if (r < 7) s += '/'; }
  const c = (pos.c & 1 ? 'K' : '') + (pos.c & 2 ? 'Q' : '') + (pos.c & 4 ? 'k' : '') + (pos.c & 8 ? 'q' : '');
  return `${s} ${pos.t} ${c || '-'} ${pos.ep < 0 ? '-' : sqName(pos.ep)} ${pos.h} ${pos.f}`;
}
const posKey = pos => pos.b.map(p => p || '.').join('') + pos.t + pos.c + pos.ep;

/** האם המשבצת מותקפת ע"י הצבע by */
export function attacked(b, sq, by) {
  const r = sq >> 3, f = sq & 7;
  if (by === 'w') { if (r < 7) { if (f > 0 && b[sq + 7] === 'P') return true; if (f < 7 && b[sq + 9] === 'P') return true; } }
  else if (r > 0) { if (f > 0 && b[sq - 9] === 'p') return true; if (f < 7 && b[sq - 7] === 'p') return true; }
  const W = by === 'w', N = W ? 'N' : 'n', K = W ? 'K' : 'k', R = W ? 'R' : 'r', B = W ? 'B' : 'b', Q = W ? 'Q' : 'q';
  for (const s of KN[sq]) if (b[s] === N) return true;
  for (const s of KG[sq]) if (b[s] === K) return true;
  for (const ray of RR[sq]) for (const s of ray) { const p = b[s]; if (p) { if (p === R || p === Q) return true; break; } }
  for (const ray of RB[sq]) for (const s of ray) { const p = b[s]; if (p) { if (p === B || p === Q) return true; break; } }
  return false;
}
const kingSq = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
export function inCheck(pos, c = pos.t) { const k = kingSq(pos.b, c); return k >= 0 && attacked(pos.b, k, opp(c)); }

/** מהלכים "כמעט חוקיים" (בלי לבדוק שהמלך שלנו נשאר בטוח) */
export function pseudo(pos, only = -1) {
  const { b, t } = pos, W = t === 'w', out = [];
  for (let i = 0; i < 64; i++) {
    if (only >= 0 && i !== only) continue;
    const p = b[i]; if (!p || colOf(p) !== t) continue;
    const u = p.toUpperCase(), r = i >> 3, f = i & 7;
    if (u === 'P') {
      const d = W ? -8 : 8, start = W ? 6 : 1, last = W ? 0 : 7, one = i + d;
      if (one < 0 || one > 63) continue;
      const push = (to, x, k = '') => { if ((to >> 3) === last) for (const pr of 'qrbn') out.push({ f: i, t: to, p, x, k, pr }); else out.push({ f: i, t: to, p, x, k }); };
      if (!b[one]) { push(one, ''); if (r === start && !b[one + d]) out.push({ f: i, t: one + d, p, x: '', k: 'd' }); }
      for (const df of [-1, 1]) {
        if (f + df < 0 || f + df > 7) continue;
        const to = one + df;
        if (b[to] && colOf(b[to]) !== t) push(to, b[to]);
        else if (to === pos.ep && !b[to]) out.push({ f: i, t: to, p, x: W ? 'p' : 'P', k: 'ep' });
      }
    } else if (u === 'N') { for (const s of KN[i]) if (colOf(b[s]) !== t) out.push({ f: i, t: s, p, x: b[s] }); }
    else if (u === 'K') {
      for (const s of KG[i]) if (colOf(b[s]) !== t) out.push({ f: i, t: s, p, x: b[s] });
      const E = W ? 'b' : 'w', home = W ? 60 : 4, R = W ? 'R' : 'r', kb = W ? 1 : 4, qb = W ? 2 : 8;
      if (i === home && (pos.c & (kb | qb)) && !attacked(b, home, E)) {
        if ((pos.c & kb) && b[home + 3] === R && !b[home + 1] && !b[home + 2] && !attacked(b, home + 1, E) && !attacked(b, home + 2, E)) out.push({ f: i, t: home + 2, p, x: '', k: 'K' });
        if ((pos.c & qb) && b[home - 4] === R && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(b, home - 1, E) && !attacked(b, home - 2, E)) out.push({ f: i, t: home - 2, p, x: '', k: 'Q' });
      }
    } else {
      const rays = u === 'R' ? RR[i] : u === 'B' ? RB[i] : RR[i].concat(RB[i]);
      for (const ray of rays) for (const s of ray) { if (!b[s]) out.push({ f: i, t: s, p, x: '' }); else { if (colOf(b[s]) !== t) out.push({ f: i, t: s, p, x: b[s] }); break; } }
    }
  }
  return out;
}
export function make(pos, m) {
  const b = pos.b.slice(), p = b[m.f], W = pos.t === 'w';
  b[m.f] = '';
  if (m.k === 'ep') b[W ? m.t + 8 : m.t - 8] = '';
  b[m.t] = m.pr ? (W ? m.pr.toUpperCase() : m.pr) : p;
  if (m.k === 'K') { b[m.t - 1] = b[m.t + 1]; b[m.t + 1] = ''; }
  if (m.k === 'Q') { b[m.t + 1] = b[m.t - 2]; b[m.t - 2] = ''; }
  let c = pos.c;
  if (p === 'K') c &= ~3; if (p === 'k') c &= ~12;
  for (const s of [m.f, m.t]) { if (s === 63) c &= ~1; if (s === 56) c &= ~2; if (s === 7) c &= ~4; if (s === 0) c &= ~8; }
  const pawn = p === 'P' || p === 'p';
  return { b, t: W ? 'b' : 'w', c, ep: m.k === 'd' ? (m.f + m.t) / 2 : -1, h: pawn || m.x ? 0 : pos.h + 1, f: pos.f + (W ? 0 : 1) };
}
export function legal(pos, only = -1) { return pseudo(pos, only).filter(m => !inCheck(make(pos, m), pos.t)); }
export const uci = m => sqName(m.f) + sqName(m.t) + (m.pr || '');
export const findMove = (pos, u) => legal(pos).find(m => uci(m) === u || (u.length === 4 && m.pr === 'q' && uci(m) === u + 'q'));
export const isMate = pos => inCheck(pos) && legal(pos).length === 0;
export const isStale = pos => !inCheck(pos) && legal(pos).length === 0;
function insufficient(b) {
  const rest = b.filter(p => p && p !== 'K' && p !== 'k');
  return rest.length === 0 || (rest.length === 1 && /[nNbB]/.test(rest[0]));
}
/** 'mate' | 'stale' | 'draw' | '' */
export function status(pos) {
  if (!legal(pos).length) return inCheck(pos) ? 'mate' : 'stale';
  if (insufficient(pos.b) || pos.h >= 100) return 'draw';
  return '';
}
export const mateIn1 = pos => legal(pos).filter(m => isMate(make(pos, m)));
/** מהלכים ראשונים שמכריחים מט בשני מהלכים (בלי מט מיידי) */
export function mate2Firsts(pos) {
  return legal(pos).filter(m => {
    const np = make(pos, m); const rs = legal(np);
    if (!rs.length) return false;
    return rs.every(r => mateIn1(make(np, r)).length > 0);
  });
}

/* ---------- הערכה וחיפוש (הרובוט) ---------- */
export const PV = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
const PST = { p: [], n: [], b: [], r: [], q: [], k: [], ke: [] };
for (let i = 0; i < 64; i++) {
  const r = i >> 3, f = i & 7, rr = 7 - r, cd = Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5)), c = 3.5 - cd;   // c: 0 בקצה, 3 במרכז
  const mid = f === 3 || f === 4;
  PST.p[i] = rr === 0 || rr === 7 ? 0 : rr * 6 + (mid && (rr === 3 || rr === 4) ? 14 : 0) - (mid && rr === 1 ? 10 : 0) + (rr === 6 ? 30 : 0);
  PST.n[i] = Math.round((c - 1.5) * 14);
  PST.b[i] = Math.round((c - 1.5) * 6) - (rr === 0 && (f === 2 || f === 5) ? 8 : 0);
  PST.r[i] = (rr === 6 ? 14 : 0) + (mid ? 4 : 0);
  PST.q[i] = Math.round((c - 1.5) * 3);
  PST.k[i] = rr === 0 ? ([0, 1, 2, 6].includes(f) ? 22 : f === 7 ? 12 : 0) : -12 * Math.min(rr, 3);
  PST.ke[i] = Math.round(c * 8);
}
export function evaluate(pos, pst = true) {
  const b = pos.b; let s = 0, heavy = 0;
  for (let i = 0; i < 64; i++) { const p = b[i]; if (p && /[nbrqNBRQ]/.test(p)) heavy += PV[p.toLowerCase()]; }
  const endg = heavy <= 1400;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const w = p === p.toUpperCase(), t = p.toLowerCase(); let v = PV[t];
    if (pst) v += (t === 'k' && endg ? PST.ke : PST[t])[w ? i : i ^ 56];
    s += w ? v : -v;
  }
  return pos.t === 'w' ? s : -s;
}
const MATE = 100000;
const orderMoves = ms => ms.map(m => [m, (m.x ? 10 * PV[m.x.toLowerCase()] - PV[m.p.toLowerCase()] / 10 : 0) + (m.pr === 'q' ? 800 : 0)]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
function quiesce(pos, alpha, beta, ctx, qd) {
  ctx.n++;
  const stand = evaluate(pos, ctx.pst);
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (qd >= 4) return alpha;
  for (const m of orderMoves(pseudo(pos).filter(m => m.x || m.pr === 'q'))) {
    const np = make(pos, m); if (inCheck(np, pos.t)) continue;
    const sc = -quiesce(np, -beta, -alpha, ctx, qd + 1);
    if (sc >= beta) return sc;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}
function negamax(pos, depth, alpha, beta, ply, ctx) {
  ctx.n++;
  if (depth <= 0) return ctx.q ? quiesce(pos, alpha, beta, ctx, 0) : evaluate(pos, ctx.pst);
  let best = -Infinity, any = false;
  for (const m of orderMoves(pseudo(pos))) {
    const np = make(pos, m); if (inCheck(np, pos.t)) continue;
    any = true;
    const sc = -negamax(np, depth - 1, -beta, -alpha, ply + 1, ctx);
    if (sc > best) best = sc;
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) break;
  }
  if (!any) return inCheck(pos) ? -MATE + ply : 0;
  return best;
}
/* רמות הרובוט: 1 כמעט אקראי (אוהב לאכול) · 2 חמדן בצעד אחד · 3 מינימקס 2 צעדים + טבלאות · 4 שלושה צעדים עם גיזום אלפא־בטא · 5 שלושה צעדים + בדיקת הכאות */
export const BOT = {
  1: { rand: 1 },
  2: { d: 1, pst: false, noise: 18 },
  3: { d: 2, pst: true, noise: 30 },
  4: { d: 3, pst: true, noise: 22 },
  5: { d: 3, pst: true, q: true, noise: 8 },
  hint: { d: 3, pst: true, q: true, noise: 0 },
};
const rnd = a => a[Math.floor(Math.random() * a.length)];
/** בחירת מהלך סינכרונית (לבדיקות ולחיפושים קטנים) */
export function bestMove(pos, cfg) {
  const ms = legal(pos); if (!ms.length) return null;
  if (cfg.rand) { const caps = ms.filter(m => m.x); return rnd(caps.length && Math.random() < 0.7 ? caps : ms); }
  const ctx = { n: 0, pst: cfg.pst, q: cfg.q }; let best = null, bs = -Infinity;
  for (const m of orderMoves(ms)) { const sc = -negamax(make(pos, m), cfg.d - 1, -MATE * 2, MATE * 2, 1, ctx) + (Math.random() * 2 - 1) * (cfg.noise || 0); if (sc > bs) { bs = sc; best = m; } }
  return best;
}
/** חיפוש בחתיכות קטנות עם setTimeout – הממשק לא נתקע. מחזיר פונקציית ביטול */
export function think(pos, cfg, done) {
  let dead = false;
  const ms = orderMoves(legal(pos));
  if (!ms.length) { setTimeout(() => !dead && done(null), 0); return () => { dead = true; }; }
  if (cfg.rand) { setTimeout(() => { if (!dead) { const caps = ms.filter(m => m.x); done(rnd(caps.length && Math.random() < 0.7 ? caps : ms)); } }, 0); return () => { dead = true; }; }
  const ctx = { n: 0, pst: cfg.pst, q: cfg.q }, t0 = Date.now(); let i = 0, best = null, bs = -Infinity;
  const step = () => {
    if (dead) return;
    const ts = Date.now();
    while (i < ms.length && Date.now() - ts < 20) {
      const m = ms[i++];
      const sc = -negamax(make(pos, m), cfg.d - 1, -MATE * 2, MATE * 2, 1, ctx) + (Math.random() * 2 - 1) * (cfg.noise || 0);
      if (sc > bs) { bs = sc; best = m; }
    }
    if (i < ms.length && Date.now() - t0 < 900) setTimeout(step, 0); else done(best);   // תקציב זמן: עד ~1 שנייה
  };
  setTimeout(step, 0);
  return () => { dead = true; };
}

/* ======================================================================
   תוכן: שיעורים וחידות (כולם מקוריים, נבדקים ע"י המנוע)
   ====================================================================== */
export const PIECE_NAME = { K: 'הַמֶּלֶךְ', Q: 'הַמַּלְכָּה', R: 'הַצְּרִיחַ', B: 'הָרָץ', N: 'הַפָּרָשׁ', P: 'הָרַגְלִי' };
const PIECE_BARE = { K: 'מֶלֶךְ', Q: 'מַלְכָּה', R: 'צְרִיחַ', B: 'רָץ', N: 'פָּרָשׁ', P: 'רַגְלִי' };

/* מט במהלך אחד – לבן משחק */
export const MATE1 = [
  { id: 'm01', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' },
  { id: 'm02', fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1' },
  { id: 'm03', fen: 'k7/7R/8/8/8/8/8/6RK w - - 0 1' },
  { id: 'm04', fen: '1k6/ppp5/8/8/8/8/PPP5/1K5R w - - 0 1' },
  { id: 'm05', fen: '6k1/4Rppp/8/8/8/8/5PPP/6K1 w - - 0 1' },
  { id: 'm06', fen: '2r3k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1' },
  { id: 'm07', fen: '8/8/8/8/8/1K6/7R/k7 w - - 0 1' },
  { id: 'm08', fen: '3k4/8/3K4/8/8/8/8/7R w - - 0 1' },
  { id: 'm09', fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1' },
  { id: 'm10', fen: '6k1/R7/8/8/8/8/8/3Q2K1 w - - 0 1' },
  { id: 'm11', fen: '7k/5K2/8/8/8/8/8/1Q6 w - - 0 1' },
  { id: 'm12', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1' },
  { id: 'm13', fen: 'kr6/pp6/8/3N4/8/8/8/6K1 w - - 0 1' },
  { id: 'm14', fen: 'k7/2K5/8/8/8/8/7Q/8 w - - 0 1' },
  { id: 'm15', fen: '4k3/8/4K3/8/8/8/8/Q7 w - - 0 1' },
  { id: 'm16', fen: '7R/8/8/8/8/8/2K5/k7 w - - 0 1' },
  { id: 'm17', fen: '8/8/8/k1K5/8/8/8/7R w - - 0 1' },
  { id: 'm18', fen: '7k/5K1p/6P1/8/8/8/8/8 w - - 0 1' },
  { id: 'm19', fen: '6k1/5p1p/5Pp1/8/8/8/8/3R2K1 w - - 0 1' },
  { id: 'm20', fen: 'r6k/6pp/8/7Q/8/3B4/8/6K1 w - - 0 1' },
  { id: 'm21', fen: '6k1/5p1p/6pQ/8/8/8/1B6/6K1 w - - 0 1' },
  { id: 'm22', fen: 'r1bqkbnr/1ppp1ppp/p1n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4' },
  { id: 'm23', fen: '6rk/6pp/8/8/8/3B4/8/6KR w - - 0 1' },
  { id: 'm24', fen: 'r3k3/8/4K3/8/1Q6/8/8/8 w - - 0 1' },
  { id: 'm25', fen: '6k1/5ppp/8/5N2/6Q1/8/8/6K1 w - - 0 1' },
  { id: 'm26', fen: '5rk1/5p2/6P1/8/8/8/8/6KQ w - - 0 1' },
  { id: 'm27', fen: '5rk1/5pp1/8/6N1/8/3Q4/8/6K1 w - - 0 1' },
  { id: 'm28', fen: '3r2k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1' },
  { id: 'm29', fen: '4r1k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1' },
  { id: 'm30', fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1' },
  { id: 'm31', fen: '6k1/5p1p/5BpQ/8/8/8/8/6K1 w - - 0 1' },
  { id: 'm32', fen: '6k1/5p1p/7B/8/8/8/8/R5K1 w - - 0 1' },
  { id: 'm33', fen: '7k/7p/5N2/8/8/8/8/6RK w - - 0 1' },
  { id: 'm34', fen: '3rkr2/8/8/8/8/1Q6/8/6K1 w - - 0 1' },
  { id: 'm35', fen: 'k7/2P5/1K6/8/8/8/8/8 w - - 0 1' },
  { id: 'm36', fen: '7k/P5pp/8/8/8/8/6PP/6K1 w - - 0 1' },
  /* פט – יש גם מהלך מט וגם מהלך שגורם לפט */
  { id: 's01', fen: '7k/8/5KQ1/8/8/8/8/8 w - - 0 1', stale: 1 },
  { id: 's02', fen: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', stale: 1 },
  { id: 's03', fen: '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', stale: 1 },
];
export const MATE2 = [
  { id: 'n01', fen: '7k/8/8/8/8/8/8/RR4K1 w - - 0 1' },
  { id: 'n02', fen: 'r5k1/5ppp/8/8/8/8/4R3/4R1K1 w - - 0 1' },
  { id: 'n03', fen: '2r3k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1' },
  { id: 'n04', fen: 'k7/8/2K5/8/8/8/8/7Q w - - 0 1' },
  { id: 'n05', fen: '6k1/8/5K2/8/8/8/8/R7 w - - 0 1' },
];
const P1 = Object.fromEntries(MATE1.map(p => [p.id, p])), P2 = Object.fromEntries(MATE2.map(p => [p.id, p]));
const m1 = (id, say) => ({ k: 'mate1', fen: P1[id].fen, pid: id, say });
const m2 = id => ({ k: 'mate2', fen: P2[id].fen, pid: id });

/* סוגי משימות:
   stars – לאסוף כוכבים עם כלי אחד (הכלים השחורים לא זזים) · eat – לאכול את כל השחורים
   pick – מהלך מתוך רשימה · check – לתת שח · escape – לצאת משח · promo – להכתיר
   mate1 / mate2 – מט · tactic – מהלך ראשון ואז לאכול כלי ששווה לפחות win */
export const UNITS = [
  { id: 'u1', n: 'הַכֵּלִים', e: '♟️' },
  { id: 'u2', n: 'לְשַׂחֵק', e: '⚔️' },
  { id: 'u3', n: 'חִידוֹת מַט', e: '🧩' },
  { id: 'u4', n: 'מַהֲלָכִים מְיֻחָדִים', e: '✨' },
  { id: 'u5', n: 'טַקְטִיקָה', e: '🎯' },
];
export const LESSONS = [
  { id: 'rook', u: 'u1', icon: 'R', t: 'הַצְּרִיחַ', say: 'זֶה הַצְּרִיחַ. הוּא זָז בְּקַו יָשָׁר: קָדִימָה, אָחוֹרָה וְלַצְּדָדִים.', tasks: [
    { k: 'stars', fen: '8/8/8/8/8/8/8/R7 w - - 0 1', s: ['a5', 'e5'] },
    { k: 'stars', fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', s: ['d8', 'h8', 'h1'] },
    { k: 'stars', fen: '8/8/8/8/P7/8/8/R7 w - - 0 1', s: ['c6', 'g6', 'g2'], m: 'R' }] },
  { id: 'bishop', u: 'u1', icon: 'B', t: 'הָרָץ', say: 'זֶה הָרָץ. הוּא זָז רַק בַּאֲלַכְסוֹן, וְתָמִיד נִשְׁאָר עַל אוֹתוֹ צֶבַע.', tasks: [
    { k: 'stars', fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', s: ['f4', 'd6'] },
    { k: 'stars', fen: '8/8/8/8/8/8/8/5B2 w - - 0 1', s: ['b5', 'e8', 'h5'] },
    { k: 'stars', fen: '8/8/8/8/2B5/8/8/8 w - - 0 1', s: ['a6', 'f1', 'h3'] }] },
  { id: 'queen', u: 'u1', icon: 'Q', t: 'הַמַּלְכָּה', say: 'זֹאת הַמַּלְכָּה, הַכְּלִי הֲכִי חָזָק. הִיא זָזָה גַּם יָשָׁר וְגַם בַּאֲלַכְסוֹן.', tasks: [
    { k: 'stars', fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', s: ['d7', 'h3'] },
    { k: 'stars', fen: '8/8/8/8/8/8/8/Q7 w - - 0 1', s: ['h8', 'a8', 'h1'] },
    { k: 'stars', fen: '8/8/8/8/4Q3/8/8/8 w - - 0 1', s: ['b7', 'g2', 'h1'] }] },
  { id: 'king', u: 'u1', icon: 'K', t: 'הַמֶּלֶךְ', say: 'זֶה הַמֶּלֶךְ, הַכְּלִי הֲכִי חָשׁוּב. הוּא זָז רַק צַעַד אֶחָד, לְכָל כִּוּוּן.', tasks: [
    { k: 'stars', fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', s: ['d2', 'e3'] },
    { k: 'stars', fen: '8/8/8/8/8/8/8/K7 w - - 0 1', s: ['b2', 'c3', 'b4'] }] },
  { id: 'knight', u: 'u1', icon: 'N', t: 'הַפָּרָשׁ', say: 'זֶה הַפָּרָשׁ. הוּא קוֹפֵץ: 2 מִשְׁבְּצוֹת יָשָׁר, וְאָז אַחַת הַצִּדָּה. הוּא יָכוֹל לִקְפֹּץ מֵעַל כֵּלִים!', tasks: [
    { k: 'stars', fen: '8/8/8/8/8/8/8/1N6 w - - 0 1', s: ['c3', 'd5'] },
    { k: 'stars', fen: '8/8/8/8/8/8/8/6N1 w - - 0 1', s: ['f3', 'e5', 'g6'] },
    { k: 'stars', fen: '8/8/8/8/8/8/PPP5/N7 w - - 0 1', s: ['b3', 'c5', 'e4'], m: 'N' }] },
  { id: 'pawn', u: 'u1', icon: 'P', t: 'הָרַגְלִי', say: 'זֶה הָרַגְלִי. הוּא צוֹעֵד קָדִימָה, וּבַצַּעַד הָרִאשׁוֹן מֻתָּר לוֹ גַּם 2. הוּא אוֹכֵל בַּאֲלַכְסוֹן.', tasks: [
    { k: 'stars', fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', s: ['e4', 'e6'] },
    { k: 'eat', fen: '8/8/8/1p6/2p5/3p4/2P5/8 w - - 0 1', m: 'P' }] },

  { id: 'capture', u: 'u2', icon: '⚔️', t: 'אֲכִילָה', say: 'כְּשֶׁכְּלִי זָז לְמִשְׁבֶּצֶת שֶׁל כְּלִי שָׁחֹר, הוּא אוֹכֵל אוֹתוֹ.', tasks: [
    { k: 'eat', fen: 'r7/8/8/b2n4/8/8/8/3Q4 w - - 0 1', m: 'Q' },
    { k: 'eat', fen: '8/8/5b2/8/4p3/2p5/8/1N6 w - - 0 1', m: 'N' },
    { k: 'eat', fen: '8/8/p4p2/8/8/8/5p2/R7 w - - 0 1', m: 'R' }] },
  { id: 'value', u: 'u2', icon: '⚖️', t: 'כַּמָּה זֶה שָׁוֶה?', say: 'לְכָל כְּלִי יֵשׁ עֵרֶךְ. רַגְלִי שָׁוֶה 1, פָּרָשׁ וְרָץ 3, צְרִיחַ 5, וּמַלְכָּה 9.', tasks: [
    { k: 'pick', fen: '4k3/8/8/1p3r2/3N4/8/8/4K3 w - - 0 1', ok: ['d4f5'], say: ['אֱכֹל אֶת הַכְּלִי שֶׁשָּׁוֶה הֲכִי הַרְבֵּה!', 'אִכְלִי אֶת הַכְּלִי שֶׁשָּׁוֶה הֲכִי הַרְבֵּה!'], no: 'value' },
    { k: 'pick', fen: '4k3/8/q3n3/8/2B5/8/8/4K3 w - - 0 1', ok: ['c4a6'], say: ['שׁוּב: אֱכֹל אֶת הַכְּלִי הֲכִי שָׁוֶה.', 'שׁוּב: אִכְלִי אֶת הַכְּלִי הֲכִי שָׁוֶה.'], no: 'value' },
    { k: 'pick', fen: '6k1/r2n4/8/8/3Q2p1/8/8/4K3 w - - 0 1', ok: ['d4a7'], say: ['הַמַּלְכָּה יְכוֹלָה לֶאֱכֹל 3 כֵּלִים. מָה הֲכִי שָׁוֶה?', 'הַמַּלְכָּה יְכוֹלָה לֶאֱכֹל 3 כֵּלִים. מָה הֲכִי שָׁוֶה?'], no: 'value' }] },
  { id: 'check', u: 'u2', icon: '⚠️', t: 'שַׁח', say: 'שַׁח זֶה כְּשֶׁתּוֹקְפִים אֶת הַמֶּלֶךְ.', tasks: [
    { k: 'check', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1' },
    { k: 'check', fen: '4k3/8/8/8/4N3/8/8/4K3 w - - 0 1' },
    { k: 'check', fen: '4k3/8/8/8/8/8/8/4KB2 w - - 0 1' },
    { k: 'escape', fen: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', say: ['הַמֶּלֶךְ שֶׁלְּךָ בְּשַׁח! בְּרַח עִם הַמֶּלֶךְ לְמָקוֹם בָּטוּחַ.', 'הַמֶּלֶךְ שֶׁלָּךְ בְּשַׁח! בִּרְחִי עִם הַמֶּלֶךְ לְמָקוֹם בָּטוּחַ.'] },
    { k: 'escape', fen: '6k1/8/8/8/8/8/3B2PP/r6K w - - 0 1', say: ['שׁוּב שַׁח, וְלַמֶּלֶךְ אֵין לְאָן לִבְרֹחַ. חֲסֹם אֶת הַצְּרִיחַ עִם הָרָץ!', 'שׁוּב שַׁח, וְלַמֶּלֶךְ אֵין לְאָן לִבְרֹחַ. חִסְמִי אֶת הַצְּרִיחַ עִם הָרָץ!'] },
    { k: 'escape', fen: '6k1/8/8/8/8/3N4/6PP/4r2K w - - 0 1', say: ['עוֹד שַׁח! הַפַּעַם אֱכֹל אֶת הַצְּרִיחַ שֶׁתּוֹקֵף.', 'עוֹד שַׁח! הַפַּעַם אִכְלִי אֶת הַצְּרִיחַ שֶׁתּוֹקֵף.'] }] },
  { id: 'mate', u: 'u2', icon: '👑', t: 'מַט', say: 'מַט זֶה שַׁח שֶׁאִי אֶפְשָׁר לְהִנָּצֵל מִמֶּנּוּ. מִי שֶׁעוֹשֶׂה מַט – מְנַצֵּחַ!', tasks: [m1('m01'), m1('m02'), m1('m03')] },

  { id: 'puz1', u: 'u3', icon: '🧩', t: 'חִידוֹת מַט 1', say: 'חִידוֹת מַט! בְּכָל לוּחַ יֵשׁ מַט בְּמַהֲלָךְ אֶחָד.', tasks: ['m04', 'm05', 'm06', 'm07', 'm08', 'm09', 'm10', 'm11'].map(id => m1(id)) },
  { id: 'puz2', u: 'u3', icon: '🧩', t: 'חִידוֹת מַט 2', say: 'עוֹד חִידוֹת מַט. הַפַּעַם גַּם עִם פָּרָשִׁים וּרְגְלִים.', tasks: ['m12', 'm13', 'm14', 'm15', 'm16', 'm17', 'm18', 'm19'].map(id => m1(id)) },
  { id: 'puz3', u: 'u3', icon: '🧩', t: 'חִידוֹת מַט 3', say: 'חִידוֹת שֶׁל אַלּוּפִים! כְּלִי אֶחָד עוֹזֵר לַשֵּׁנִי.', tasks: ['m20', 'm21', 'm22', 'm23', 'm24', 'm25', 'm26', 'm27'].map(id => m1(id)) },

  { id: 'castle', u: 'u4', icon: '🏰', t: 'הַצְרָחָה', say: 'הַצְרָחָה: הַמֶּלֶךְ זָז 2 מִשְׁבְּצוֹת לְכִוּוּן הַצְּרִיחַ, וְהַצְּרִיחַ קוֹפֵץ לְצִדּוֹ. כָּכָה הַמֶּלֶךְ שָׁמוּר.', tasks: [
    { k: 'pick', fen: '4k3/8/8/8/8/8/PPP2PPP/R3K2R w KQ - 0 1', ok: ['e1g1', 'e1c1'], say: ['גַּע בַּמֶּלֶךְ, וְהָזֵז אוֹתוֹ 2 מִשְׁבְּצוֹת לְכִוּוּן הַצְּרִיחַ. זֹאת הַצְרָחָה!', 'גְּעִי בַּמֶּלֶךְ, וְהָזִיזִי אוֹתוֹ 2 מִשְׁבְּצוֹת לְכִוּוּן הַצְּרִיחַ. זֹאת הַצְרָחָה!'], no: 'castle' },
    { k: 'pick', fen: '4k3/8/8/8/2b5/8/PPP2PPP/R3K2R w KQ - 0 1', ok: ['e1c1'], say: ['הָרָץ הַשָּׁחֹר שׁוֹמֵר עַל מִשְׁבֶּצֶת בַּדֶּרֶךְ, אָז לְשָׁם אָסוּר. עֲשֵׂה הַצְרָחָה לַצַּד הַשֵּׁנִי!', 'הָרָץ הַשָּׁחֹר שׁוֹמֵר עַל מִשְׁבֶּצֶת בַּדֶּרֶךְ, אָז לְשָׁם אָסוּר. עֲשִׂי הַצְרָחָה לַצַּד הַשֵּׁנִי!'], no: 'castle' }] },
  { id: 'promo', u: 'u4', icon: '✨', t: 'הַכְתָּרָה', say: 'רַגְלִי שֶׁמַּגִּיעַ לַשּׁוּרָה הָאַחֲרוֹנָה הוֹפֵךְ לִכְלִי אַחֵר. כִּמְעַט תָּמִיד בּוֹחֲרִים מַלְכָּה!', tasks: [
    { k: 'promo', fen: '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', say: ['הָבֵא אֶת הָרַגְלִי לַשּׁוּרָה הָאַחֲרוֹנָה, וּבְחַר מַלְכָּה!', 'הָבִיאִי אֶת הָרַגְלִי לַשּׁוּרָה הָאַחֲרוֹנָה, וּבַחֲרִי מַלְכָּה!'] },
    m1('m36', ['עַכְשָׁיו הַכְתָּרָה עִם מַט!', 'עַכְשָׁיו הַכְתָּרָה עִם מַט!']),
    m1('m35', ['עוֹד הַכְתָּרָה שֶׁעוֹשָׂה מַט!', 'עוֹד הַכְתָּרָה שֶׁעוֹשָׂה מַט!'])] },
  { id: 'enpassant', u: 'u4', icon: '↗️', t: 'אָן פָּסָן', say: 'אָן פָּסָן: רַגְלִי שָׁחֹר קָפַץ 2 מִשְׁבְּצוֹת קָדִימָה וְנֶעֱצַר לְיַד הָרַגְלִי שֶׁלְּךָ. מֻתָּר לֶאֱכֹל אוֹתוֹ בַּאֲלַכְסוֹן, כְּאִלּוּ זָז רַק אַחַת. רַק מִיָּד!', tasks: [
    { k: 'pick', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2', lm: 'd7d5', ok: ['e5d6'], say: ['אֱכֹל אָן פָּסָן!', 'אִכְלִי אָן פָּסָן!'], no: 'ep' },
    { k: 'pick', fen: '4k3/8/8/5Pp1/8/8/8/4K3 w - g6 0 2', lm: 'g7g5', ok: ['f5g6'], say: ['עוֹד פַּעַם: אֱכֹל אָן פָּסָן!', 'עוֹד פַּעַם: אִכְלִי אָן פָּסָן!'], no: 'ep' }] },
  { id: 'stalemate', u: 'u4', icon: '🤝', t: 'פַּט', say: 'פַּט: לַמֶּלֶךְ הַשָּׁחֹר אֵין לְאָן לָזוּז, אֲבָל הוּא לֹא בְּשַׁח. זֶה תֵּיקוּ! צָרִיךְ מַט, לֹא פַּט.', tasks: [
    m1('s01', ['עֲשֵׂה מַט – וְתִזָּהֵר מִפַּט!', 'עֲשִׂי מַט – וְתִזָּהֲרִי מִפַּט!']), m1('s02'), m1('s03')] },

  { id: 'tactics', u: 'u5', icon: '🍴', t: 'מַזְלֵג וְרִתּוּק', say: 'מַזְלֵג: כְּלִי אֶחָד תּוֹקֵף 2 כֵּלִים בְּבַת אַחַת. רִתּוּק: כְּלִי לֹא יָכוֹל לָזוּז, כִּי מֵאֲחוֹרָיו עוֹמֵד הַמֶּלֶךְ.', tasks: [
    { k: 'tactic', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ok: ['b5c7'], win: 5, say: ['מְצָא מַזְלֵג עִם הַפָּרָשׁ: שַׁח לַמֶּלֶךְ, וְגַם הַתְקָפָה עַל הַצְּרִיחַ!', 'מִצְאִי מַזְלֵג עִם הַפָּרָשׁ: שַׁח לַמֶּלֶךְ, וְגַם הַתְקָפָה עַל הַצְּרִיחַ!'] },
    { k: 'tactic', fen: '4k3/1q6/8/8/4N3/8/8/4K3 w - - 0 1', ok: ['e4d6'], win: 9, say: ['עוֹד מַזְלֵג: תְּקֹף אֶת הַמֶּלֶךְ וְאֶת הַמַּלְכָּה יַחַד!', 'עוֹד מַזְלֵג: תִּקְפִי אֶת הַמֶּלֶךְ וְאֶת הַמַּלְכָּה יַחַד!'] },
    { k: 'tactic', fen: '4k3/8/3p4/4n3/8/8/3P4/4R1K1 w - - 0 1', ok: ['d2d4'], win: 3, say: ['הַפָּרָשׁ הַשָּׁחֹר מְרֻתָּק לַמֶּלֶךְ. תְּקֹף אוֹתוֹ עִם רַגְלִי!', 'הַפָּרָשׁ הַשָּׁחֹר מְרֻתָּק לַמֶּלֶךְ. תִּקְפִי אוֹתוֹ עִם רַגְלִי!'] },
    { k: 'tactic', fen: '4k3/3q4/8/8/P7/8/8/4KB2 w - - 0 1', ok: ['f1b5'], win: 9, say: ['רַתֵּק אֶת הַמַּלְכָּה הַשְּׁחֹרָה לַמֶּלֶךְ שֶׁלָּהּ, עִם הָרָץ!', 'רַתְּקִי אֶת הַמַּלְכָּה הַשְּׁחֹרָה לַמֶּלֶךְ שֶׁלָּהּ, עִם הָרָץ!'] }] },
  { id: 'mate2', u: 'u5', icon: '🎯', t: 'מַט בִּשְׁנֵי מַהֲלָכִים', say: 'מַט בִּשְׁנֵי מַהֲלָכִים: קֹדֶם מַהֲלָךְ חָכָם, הַשָּׁחֹר עוֹנֶה, וְאָז מַט!', tasks: ['n01', 'n02', 'n03', 'n04'].map(m2) },
  { id: 'opening', u: 'u5', icon: '🚀', t: 'פְּתִיחָה', say: 'אֵיךְ מַתְחִילִים מִשְׂחָק? תּוֹפְסִים אֶת הַמֶּרְכָּז, מוֹצִיאִים כֵּלִים, וְשׁוֹמְרִים עַל הַמֶּלֶךְ.', tasks: [
    { k: 'pick', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ok: ['e2e4', 'd2d4'], say: ['כְּלָל רִאשׁוֹן: שִׂים רַגְלִי בְּאֶמְצַע הַלּוּחַ. אֶפְשָׁר לָלֶכֶת 2 מִשְׁבְּצוֹת בְּבַת אַחַת!', 'כְּלָל רִאשׁוֹן: שִׂימִי רַגְלִי בְּאֶמְצַע הַלּוּחַ. אֶפְשָׁר לָלֶכֶת 2 מִשְׁבְּצוֹת בְּבַת אַחַת!'], no: 'center' },
    { k: 'pick', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2', lm: 'e7e5', ok: ['g1f3', 'b1c3'], say: ['כְּלָל שֵׁנִי: הוֹצֵא פָּרָשׁ, לְכִוּוּן הָאֶמְצַע.', 'כְּלָל שֵׁנִי: הוֹצִיאִי פָּרָשׁ, לְכִוּוּן הָאֶמְצַע.'], no: 'develop' },
    { k: 'pick', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', lm: 'f8c5', ok: ['e1g1'], say: ['כְּלָל שְׁלִישִׁי: שְׁמֹר עַל הַמֶּלֶךְ. עֲשֵׂה הַצְרָחָה!', 'כְּלָל שְׁלִישִׁי: שִׁמְרִי עַל הַמֶּלֶךְ. עֲשִׂי הַצְרָחָה!'], no: 'castle' }] },
];
/* חידה יומית: כל החידות שלא שייכות לשיעור הפט (שם יש מלכודת) */
export const DAILY = [...MATE1.filter(p => !p.stale).map(p => ({ k: 'mate1', fen: p.fen, pid: p.id })), ...MATE2.map(p => ({ k: 'mate2', fen: p.fen, pid: p.id }))];

/** מספר המהלכים הקטן ביותר לאסוף הכול (BFS). מחזיר { n, first } או null אם אי אפשר */
export function solveCollect(pos, stars, movers, kind) {
  const isDone = (p, st) => (kind === 'eat' ? !p.b.some(x => x && colOf(x) === 'b') : st.size === 0);
  const key = (p, st) => p.b.join(',') + '#' + [...st].sort((a, b) => a - b).join(',');
  if (isDone(pos, stars)) return { n: 0, first: null };
  let front = [{ p: pos, st: stars, first: null }]; const seen = new Set([key(pos, stars)]);
  for (let d = 1; d <= 14 && front.length; d++) {
    const next = [];
    for (const node of front) {
      for (const m of legal(node.p)) {
        if (!movers.includes(m.p)) continue;
        const np = make(node.p, m); np.t = 'w'; np.ep = -1;
        const st = new Set(node.st); st.delete(m.t);
        const first = node.first || m;
        if (isDone(np, st)) return { n: d, first };
        const k = key(np, st); if (seen.has(k)) continue; seen.add(k);
        next.push({ p: np, st, first });
      }
    }
    front = next;
    if (seen.size > 60000) break;
  }
  return null;
}
export function moversOf(task, pos) { if (task.m) return task.m; const s = new Set(pos.b.filter(p => p && colOf(p) === 'w')); return [...s].join(''); }

/* ======================================================================
   ציורי הכלים (SVG מקורי – עבה וידידותי)
   ====================================================================== */
const SHAPE = {
  P: '<path d="M40 50 C40 62 33 72 30 82 H70 C67 72 60 62 60 50 Z"/><rect x="35" y="43" width="30" height="8" rx="4"/><circle cx="50" cy="29" r="14"/><rect x="21" y="81" width="58" height="12" rx="6"/>',
  R: '<path d="M28 15 H39 V23 H45 V15 H55 V23 H61 V15 H72 V34 L65 41 V69 L71 81 H29 L35 69 V41 L28 34 Z"/><path class="ln" d="M35 41 H65"/><rect x="21" y="81" width="58" height="12" rx="6"/>',
  B: '<path d="M40 70 C40 75 36 79 31 81 H69 C64 79 60 75 60 70 Z"/><rect x="35" y="63" width="30" height="8" rx="4"/><path d="M50 19 C36 29 31 43 35 55 C37 61 43 64 50 64 C57 64 63 61 65 55 C69 43 64 29 50 19 Z"/><path class="ln" d="M56 31 L47 45"/><circle cx="50" cy="13" r="6"/><rect x="21" y="81" width="58" height="12" rx="6"/>',
  Q: '<path d="M36 68 C36 74 33 78 28 81 H72 C67 78 64 74 64 68 Z"/><path d="M32 63 L21 31 L37 45 L36 22 L46 40 L50 17 L54 40 L64 22 L63 45 L79 31 L68 63 Z"/><rect x="30" y="60" width="40" height="9" rx="4.5"/><circle cx="21" cy="29" r="5"/><circle cx="36" cy="20" r="5"/><circle cx="50" cy="14" r="5"/><circle cx="64" cy="20" r="5"/><circle cx="79" cy="29" r="5"/><rect x="21" y="81" width="58" height="12" rx="6"/>',
  K: '<path d="M36 68 C36 74 33 78 28 81 H72 C67 78 64 74 64 68 Z"/><path d="M50 30 C38 30 24 33 24 45 C24 54 30 58 34 63 H66 C70 58 76 54 76 45 C76 33 62 30 50 30 Z"/><rect x="31" y="60" width="38" height="9" rx="4.5"/><path d="M46 5 H54 V12 H61 V20 H54 V30 H46 V20 H39 V12 H46 Z"/><path class="ln" d="M50 36 V54"/><rect x="21" y="81" width="58" height="12" rx="6"/>',
  N: '<path d="M30 81 C31 72 36 66 42 61 C46 57 48 53 47 49 L39 53 C35 56 30 57 26 55 C21 53 20 48 23 44 L36 25 L33 14 L44 20 C55 17 68 22 73 36 C78 50 75 66 73 81 Z"/><circle class="eye" cx="45" cy="32" r="3.6"/><path class="ln" d="M57 25 C64 32 67 44 66 56"/><rect x="21" y="81" width="58" height="12" rx="6"/>',
};
export function pieceSVG(p, cls = '') {
  const w = p === p.toUpperCase(), u = p.toUpperCase();
  return `<svg class="ch-pcs ${w ? 'w' : 'b'} ${cls}" viewBox="12 3 76 92" aria-hidden="true">${SHAPE[u]}</svg>`;
}
const STAR_SVG = '<svg class="ch-star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8 L62 36 L92 38 L69 58 L77 88 L50 72 L23 88 L31 58 L8 38 L38 36 Z"/></svg>';

/* ======================================================================
   משפטים (בקול)
   ====================================================================== */
const PRAISE = [['כָּל הַכָּבוֹד!'], ['יָפֶה מְאוֹד!'], ['מְצֻיָּן!'], ['אַלּוּף!', 'אַלּוּפָה!'], ['בְּדִיּוּק!'], ['נֶהְדָּר!'], ['וָאוּ, אֵיזֶה מַהֲלָךְ!'], ['אַתָּה שַׁחְמְטַאי אֲמִתִּי!', 'אַתְּ שַׁחְמְטָאִית אֲמִתִּית!'], ['יֵשׁ! הִצְלַחְתָּ!', 'יֵשׁ! הִצְלַחְתְּ!']];
const AGAIN = [['כִּמְעַט! נַסֵּה שׁוּב.', 'כִּמְעַט! נַסִּי שׁוּב.'], ['לֹא נוֹרָא, עוֹד פַּעַם!'], ['חֲשֹׁב רֶגַע, וְנַסֵּה שׁוּב.', 'חִשְׁבִי רֶגַע, וְנַסִּי שׁוּב.']];
const MOVE_HINT = {
  R: 'הַצְּרִיחַ זָז רַק בְּקַו יָשָׁר: קָדִימָה, אָחוֹרָה אוֹ לַצְּדָדִים.',
  B: 'הָרָץ זָז רַק בַּאֲלַכְסוֹן.',
  Q: 'הַמַּלְכָּה זָזָה בְּקַו יָשָׁר אוֹ בַּאֲלַכְסוֹן.',
  K: 'הַמֶּלֶךְ זָז רַק צַעַד אֶחָד, לְכָל כִּוּוּן.',
  N: 'הַפָּרָשׁ קוֹפֵץ 2 מִשְׁבְּצוֹת יָשָׁר, וְאָז אַחַת הַצִּדָּה.',
  P: 'הָרַגְלִי הוֹלֵךְ רַק קָדִימָה, וְאוֹכֵל בַּאֲלַכְסוֹן.',
};
const NO = {
  value: ['יֵשׁ כְּלִי שֶׁשָּׁוֶה יוֹתֵר. נַסֵּה שׁוּב!', 'יֵשׁ כְּלִי שֶׁשָּׁוֶה יוֹתֵר. נַסִּי שׁוּב!'],
  castle: ['זֹאת לֹא הַצְרָחָה. גַּע בַּמֶּלֶךְ, וְהָזֵז אוֹתוֹ 2 מִשְׁבְּצוֹת לְכִוּוּן הַצְּרִיחַ.', 'זֹאת לֹא הַצְרָחָה. גְּעִי בַּמֶּלֶךְ, וְהָזִיזִי אוֹתוֹ 2 מִשְׁבְּצוֹת לְכִוּוּן הַצְּרִיחַ.'],
  ep: ['אֱכֹל אֶת הָרַגְלִי הַשָּׁחֹר שֶׁקָּפַץ – בַּאֲלַכְסוֹן, לַמִּשְׁבֶּצֶת שֶׁמֵּאֲחוֹרָיו.', 'אִכְלִי אֶת הָרַגְלִי הַשָּׁחֹר שֶׁקָּפַץ – בַּאֲלַכְסוֹן, לַמִּשְׁבֶּצֶת שֶׁמֵּאֲחוֹרָיו.'],
  center: ['הָאֶמְצַע הוּא 4 הַמִּשְׁבְּצוֹת שֶׁבְּמֶרְכַּז הַלּוּחַ. הָזֵז לְשָׁם רַגְלִי.', 'הָאֶמְצַע הוּא 4 הַמִּשְׁבְּצוֹת שֶׁבְּמֶרְכַּז הַלּוּחַ. הָזִיזִי לְשָׁם רַגְלִי.'],
  develop: ['הוֹצֵא פָּרָשׁ, כָּךְ שֶׁיִּסְתַּכֵּל עַל הָאֶמְצַע.', 'הוֹצִיאִי פָּרָשׁ, כָּךְ שֶׁיִּסְתַּכֵּל עַל הָאֶמְצַע.'],
};
const BOTS = [
  { n: 'בִּיפּ', c: '#7ed6a4', e: '🤖' },
  { n: 'בּוּפּ', c: '#7db8ff', e: '🤖' },
  { n: 'זִיגִי', c: '#ffb347', e: '🤖' },
  { n: 'טוּרְבּוֹ', c: '#c49bff', e: '🤖' },
  { n: 'מֶגָה', c: '#ff7a7a', e: '🤖' },
];
const CAP = 40;   // תקרת מטבעות שחמט ליום
const FREE_HINTS = 3;

/* ---------- כלים ---------- */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNum = (d = new Date()) => Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ======================================================================
   המשחק
   ====================================================================== */
export function createChess(host) {
  const kids = !!host.kids, girl = !!host.girl;
  const T = s => { try { return host.tx ? host.tx(String(s)) : String(s); } catch { return String(s); } };
  const G = (m, f) => (girl && f != null ? f : m);
  const g2 = a => (Array.isArray(a) ? G(a[0], a[1]) : a);
  const sfx = n => { try { host.sfx && host.sfx(n); } catch {} };
  const log = (t, d) => { try { host.log && host.log(t, d); } catch {} };
  const S = () => host.state();
  const save = () => { try { host.save(); } catch {} };
  let speaking = Promise.resolve(), lastSaid = '';
  const say = s => { lastSaid = s; try { speaking = Promise.resolve(host.say(s)).catch(() => {}); } catch { speaking = Promise.resolve(); } return speaking; };
  const spoken = (max = 4000) => Promise.race([speaking, wait(max)]);
  const praise = () => g2(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
  const again = () => g2(AGAIN[Math.floor(Math.random() * AGAIN.length)]);
  const LES = kids ? LESSONS.filter(l => l.u === 'u1') : LESSONS;

  let root = null, alive = false, vt = 0, view = '', stopThink = null;
  const timers = new Set();
  const later = (fn, ms) => { const my = vt; const id = setTimeout(() => { timers.delete(id); if (alive && my === vt) fn(); }, ms); timers.add(id); return id; };
  const $ = s => root && root.querySelector(s);

  /* ---------- מצב (לא מאפסים אף פעם – רק משלימים שדות חסרים) ---------- */
  function init() {
    const s = S();
    const def = { v: 1, les: {}, bot: { lv: 1, max: 1, streak: 0, slv: 1, wins: {}, first: {}, games: 0, lost: 0, draw: 0 }, daily: { date: '', n: 0, streak: 0 }, coin: { day: '', n: 0 }, hint: { day: '', n: 0 }, units: {}, seen: 0 };
    for (const [k, v] of Object.entries(def)) {
      if (s[k] == null || typeof s[k] !== typeof v || (typeof v === 'object' && Array.isArray(s[k]))) s[k] = JSON.parse(JSON.stringify(v));
      else if (typeof v === 'object') for (const [k2, v2] of Object.entries(v)) if (s[k][k2] == null || typeof s[k][k2] !== typeof v2) s[k][k2] = JSON.parse(JSON.stringify(v2));
    }
    s.bot.max = Math.max(1, Math.min(5, Math.round(s.bot.max) || 1));
    s.bot.lv = Math.max(1, Math.min(s.bot.max, Math.round(s.bot.lv) || 1));
    if (!s.v || s.v < 1) s.v = 1;
  }
  const lesRec = id => S().les[id] || {};
  const totalStars = () => Object.values(S().les).reduce((a, r) => a + (+r.stars || 0), 0);
  const unlocked = i => i === 0 || !!lesRec(LES[i - 1].id).done || !!lesRec(LES[i].id).done;
  function giveCoins(n) {
    const s = S(), d = dayKey();
    if (s.coin.day !== d) { s.coin.day = d; s.coin.n = 0; }
    const g = Math.max(0, Math.min(n, CAP - s.coin.n));
    if (!g) return 0;
    let ok = false; try { ok = host.addCoins(g) !== false; } catch {}
    if (!ok) return 0;
    s.coin.n += g; save(); return g;
  }
  async function giveTicket(reason) { try { const r = await host.ticket(reason); return r === false ? 0 : (+r || (r ? 1 : 0)); } catch { return 0; } }

  /* ======================================================================
     לוח
     ====================================================================== */
  let B = null;   // { pos, sel, tg: Map(to→[moves]), last, stars:Set, hintF, hintT, onTap }
  function newBoard(pos, onTap) { return { pos, sel: -1, tg: new Map(), last: null, stars: new Set(), hintF: -1, hintT: -1, onTap }; }
  function drawBoard(anim) {
    const el = $('.ch-board'); if (!el || !B) return;
    const b = B.pos.b, chk = inCheck(B.pos) ? kingSq(b, B.pos.t) : -1;
    let h = '';
    for (let i = 0; i < 64; i++) {
      const r = i >> 3, f = i & 7, cls = ['ch-sq', (r + f) % 2 ? 'd' : 'l'];
      if (B.last && (i === B.last.f || i === B.last.t)) cls.push('last');
      if (i === B.sel) cls.push('sel');
      if (B.tg.has(i)) cls.push(b[i] || B.stars.has(i) ? 'cap' : 'tgt');
      if (i === chk) cls.push('chk');
      if (i === B.hintF) cls.push('hintf');
      if (i === B.hintT) cls.push('hintt');
      let inner = '';
      if (!kids) { if (r === 7) inner += `<i class="ch-cf">${FILES[f]}</i>`; if (f === 0) inner += `<i class="ch-cr">${8 - r}</i>`; }
      if (B.stars.has(i)) inner += STAR_SVG;
      if (b[i]) inner += `<span class="ch-pc">${pieceSVG(b[i])}</span>`;
      h += `<button class="${cls.join(' ')}" data-sq="${i}" aria-label="${sqName(i)}">${inner}</button>`;
    }
    el.innerHTML = h;
    if (anim) for (const [from, to] of anim) {
      const pc = el.querySelector(`[data-sq="${to}"] .ch-pc`); if (!pc) continue;
      const dx = (from & 7) - (to & 7), dy = (from >> 3) - (to >> 3);
      pc.style.transition = 'none'; pc.style.transform = `translate(${dx * 100}%, ${dy * 100}%)`; pc.style.zIndex = 3;
      void pc.offsetWidth;
      pc.style.transition = 'transform .24s cubic-bezier(.3,1.2,.5,1)'; pc.style.transform = '';
    }
  }
  const animOf = m => { const a = [[m.f, m.t]]; if (m.k === 'K') a.push([m.t + 1, m.t - 1]); if (m.k === 'Q') a.push([m.t - 2, m.t + 1]); return a; };
  function selectSq(sq, ms) { B.sel = sq; B.tg = new Map(); for (const m of ms) { if (!B.tg.has(m.t)) B.tg.set(m.t, []); B.tg.get(m.t).push(m); } drawBoard(); }
  function deselect() { B.sel = -1; B.tg = new Map(); }
  function popAt(sq, txt) {
    const el = $(`.ch-board [data-sq="${sq}"]`); if (!el) return;
    const s = document.createElement('span'); s.className = 'ch-pop'; s.textContent = txt; el.appendChild(s); setTimeout(() => s.remove(), 900);
  }
  /** בחירת כלי להכתרה (בגן – מלכה אוטומטית) */
  function choosePromo() {
    if (kids) return Promise.resolve('q');
    return new Promise(res => {
      const lay = document.createElement('div'); lay.className = 'ch-promo';
      lay.innerHTML = `<div class="ch-promo-in"><b>${T('לְמָה הָרַגְלִי יַהֲפֹךְ?')}</b><div class="ch-promo-row" dir="ltr">${'QRBN'.split('').map(p => `<button class="ch-btn" data-pr="${p.toLowerCase()}" aria-label="${T(PIECE_BARE[p])}">${pieceSVG(p)}</button>`).join('')}</div></div>`;
      lay.addEventListener('click', e => { const b = e.target.closest('[data-pr]'); if (!b) return; sfx('magic'); lay.remove(); res(b.dataset.pr); });
      ($('.ch-bwrap') || root).appendChild(lay);
      say('לְמָה הָרַגְלִי יַהֲפֹךְ? הֲכִי חָזָק – מַלְכָּה.');
    });
  }
  /** לחיצה על משבצת – משותף לשיעור, לחידה ולמשחק */
  function tapSq(sq) {
    if (!B || !B.onTap) return;
    const ctx = B.onTap(); if (!ctx || ctx.busy) return;
    const pos = B.pos, p = pos.b[sq];
    if (B.sel >= 0 && B.tg.has(sq)) {
      const ms = B.tg.get(sq);
      if (ms.length > 1) { const my = vt; choosePromo().then(pr => { if (my === vt) ctx.move(ms.find(m => m.pr === pr) || ms[0]); }); }
      else ctx.move(ms[0]);
      return;
    }
    if (sq === B.sel) { deselect(); drawBoard(); return; }
    if (p && colOf(p) === pos.t) {
      const u = p.toUpperCase();
      if (ctx.movers && !ctx.movers.includes(p)) { sfx('bad'); say(`בַּמְּשִׂימָה הַזֹּאת מְשַׂחֲקִים רַק עִם ${PIECE_NAME[ctx.movers[0]]}.`); return; }
      const ms = legal(pos, sq);
      sfx('tap');
      if (!ms.length) {
        deselect(); drawBoard();
        say(inCheck(pos) ? 'הַמֶּלֶךְ בְּשַׁח! הַכְּלִי הַזֶּה לֹא יָכוֹל לְהַצִּיל אוֹתוֹ.' : 'לַכְּלִי הַזֶּה אֵין לְאָן לָזוּז.');
        return;
      }
      selectSq(sq, ms);
      if (kids || ctx.speakPiece) say(PIECE_BARE[u] + '.');
      return;
    }
    if (p && B.sel < 0) { sfx('bad'); say(G('זֶה כְּלִי שָׁחֹר. אַתָּה מְשַׂחֵק עִם הַלְּבָנִים.', 'זֶה כְּלִי שָׁחֹר. אַתְּ מְשַׂחֶקֶת עִם הַלְּבָנִים.')); return; }
    if (B.sel >= 0) {
      const from = B.sel, u = pos.b[from].toUpperCase();
      const pseudoOk = pseudo(pos, from).some(m => m.t === sq);
      sfx('bad');
      if (pseudoOk) say(inCheck(pos) ? 'הַמֶּלֶךְ בְּשַׁח! קֹדֶם צָרִיךְ לְהַצִּיל אוֹתוֹ.' : 'אָסוּר – הַמֶּלֶךְ שֶׁלְּךָ יִהְיֶה בְּסַכָּנָה.');
      else say(`${MOVE_HINT[u]} ${again()}`);
      const el = $(`.ch-board [data-sq="${sq}"]`); if (el) { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 400); }
    }
  }

  /* ======================================================================
     מסכים
     ====================================================================== */
  function topBar({ back, title, right = '' }) {
    return `<header class="ch-top">
      <button class="ch-btn ch-home" data-act="home" aria-label="${T('בַּיִת')}">🏠</button>
      ${back ? `<button class="ch-btn ch-back" data-act="${back}" aria-label="${T('חֲזָרָה')}">↩</button>` : ''}
      <div class="ch-title">${title}</div>
      <div class="ch-topr">${right}</div>
    </header>`;
  }
  const starsChip = () => `<span class="ch-chip">⭐ <b>${totalStars()}</b></span>`;
  function setView(v) { vt++; view = v; if (stopThink) { stopThink(); stopThink = null; } B = null; closeModal(); }
  function playShell({ title, back, side, dots = 0 }) {
    root.innerHTML = topBar({ back, title, right: dots ? `<div class="ch-dots">${Array.from({ length: dots }, (_, k) => `<i data-k="${k}"></i>`).join('')}</div>` : starsChip() }) +
      `<div class="ch-body"><div class="ch-play">
        <div class="ch-bwrap"><div class="ch-board" dir="ltr"></div></div>
        <div class="ch-side">${side}</div>
      </div></div><div class="ch-layer"></div>`;
  }
  function setMsg(txt) { const m = $('.ch-msg'); if (m) m.innerHTML = txt; }
  function setDots(done) { root.querySelectorAll('.ch-dots i').forEach((d, k) => { d.classList.toggle('on', k < done); d.classList.toggle('cur', k === done); }); }

  /* ---------- מפת השיעורים ---------- */
  function showMap() {
    setView('map');
    const s = S(), today = dayKey();
    const cur = LES.findIndex(l => !lesRec(l.id).done);
    let h = topBar({ title: `<span class="ch-logo">${pieceSVG('N')}</span>${T('שַׁחְמָט')}`, right: starsChip() });
    h += '<div class="ch-body"><div class="ch-map">';
    if (!kids) {
      const bl = s.bot.lv, dDone = s.daily.date === today;
      h += `<div class="ch-cards">
        <button class="ch-card ch-cbot" data-act="botpick"><span class="ch-ce">🤖</span><b>${T('נֶגֶד הָרוֹבּוֹט')}</b><small>${T('רָמָה')} ${bl}</small></button>
        <button class="ch-card ch-cday${dDone ? ' done' : ''}" data-act="daily"><span class="ch-ce">${dDone ? '✅' : '📅'}</span><b>${T('חִידַת הַיּוֹם')}</b><small>${dDone ? T('נִפְתְּרָה!') : T('חִידָה חֲדָשָׁה')}</small></button>
      </div>`;
    }
    const ROW = kids ? 132 : 112;
    for (const u of UNITS) {
      const list = LES.map((l, i) => [l, i]).filter(([l]) => l.u === u.id); if (!list.length) continue;
      const allDone = list.every(([l]) => lesRec(l.id).done);
      h += `<div class="ch-unit${allDone ? ' done' : ''}"><span>${u.e}</span> ${T(u.n)}${allDone ? ' ✓' : ''}</div>`;
      const H = list.length * ROW + 10;
      const pts = list.map(([, i], k) => [50 + 26 * Math.sin((i + 0.5) * 1.1), k * ROW + ROW / 2]);
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; d += ` C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`; }
      const ui = UNITS.indexOf(u), deco = ['K', 'Q', 'N', 'R', 'B'][ui % 5];
      h += `<div class="ch-path" style="height:${H}px"><svg class="ch-road" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="ch-road-b" d="${d}"/><path d="${d}"/></svg>
        <span class="ch-deco ${ui % 2 ? 'l' : 'r'}">${pieceSVG(ui % 2 ? deco.toLowerCase() : deco)}</span>`;
      list.forEach(([l, i], k) => {
        const r = lesRec(l.id), lock = !unlocked(i), st = +r.stars || 0;
        const icon = /^[KQRBNP]$/.test(l.icon) ? pieceSVG(l.icon) : `<span class="ch-ne">${l.icon}</span>`;
        h += `<button class="ch-node${r.done ? ' done' : ''}${lock ? ' lock' : ''}${i === cur ? ' cur' : ''}" style="left:${pts[k][0]}%;top:${pts[k][1]}px" data-act="lesson" data-i="${i}" aria-label="${T(l.t)}">
          <span class="ch-nb">${icon}${lock ? '<span class="ch-lk">🔒</span>' : ''}</span>
          <span class="ch-ns">${[1, 2, 3].map(n => `<i class="${n <= st ? 'on' : ''}">★</i>`).join('')}</span>
          ${kids ? '' : `<span class="ch-nl">${T(l.t)}</span>`}
        </button>`;
      });
      h += '</div>';
    }
    h += '</div></div><div class="ch-layer"></div>';
    root.innerHTML = h;
    const c = root.querySelector('.ch-node.cur'); if (c && c.scrollIntoView) setTimeout(() => { try { c.scrollIntoView({ block: 'center' }); } catch {} }, 60);
  }

  /* ---------- שיעור ---------- */
  let L = null;
  function openLesson(i) {
    const les = LES[i]; if (!les) return;
    setView('lesson');
    L = { les, i, ti: 0, pen: 0, busy: false };
    playShell({ title: T(les.t), back: 'map', dots: les.tasks.length, side: sidePanel(true) });
    startTask(true);
  }
  function sidePanel(lesson) {
    return `<div class="ch-bubble"><button class="ch-btn ch-spk" data-act="replay" aria-label="${T('לִשְׁמֹעַ שׁוּב')}">🔊</button><p class="ch-msg"></p></div>
      <div class="ch-meta"></div>
      <div class="ch-tools">${lesson ? `<button class="ch-btn" data-act="lhint" aria-label="${T('רֶמֶז')}">💡 <span>${T('רֶמֶז')}</span></button><button class="ch-btn" data-act="lreset" aria-label="${T('מֵהַהַתְחָלָה')}">🔄 <span>${T('מֵהַהַתְחָלָה')}</span></button>` : ''}</div>`;
  }
  function taskSay(tk, pos) {
    if (tk.say) return g2(tk.say);
    const mv = moversOf(tk, pos), nm = PIECE_NAME[mv[0]] || '';
    switch (tk.k) {
      case 'stars': return G(`אֱסֹף אֶת כָּל הַכּוֹכָבִים עִם ${nm}!`, `אִסְפִי אֶת כָּל הַכּוֹכָבִים עִם ${nm}!`);
      case 'eat': return G(`אֱכֹל אֶת כָּל הַכֵּלִים הַשְּׁחֹרִים עִם ${nm}!`, `אִכְלִי אֶת כָּל הַכֵּלִים הַשְּׁחֹרִים עִם ${nm}!`);
      case 'check': return G('תֵּן שַׁח לַמֶּלֶךְ הַשָּׁחֹר!', 'תְּנִי שַׁח לַמֶּלֶךְ הַשָּׁחֹר!');
      case 'escape': return G('הַמֶּלֶךְ שֶׁלְּךָ בְּשַׁח! הַצֵּל אוֹתוֹ.', 'הַמֶּלֶךְ שֶׁלָּךְ בְּשַׁח! הַצִּילִי אוֹתוֹ.');
      case 'mate1': return G('מְצָא אֶת הַמַּט!', 'מִצְאִי אֶת הַמַּט!');
      case 'mate2': return G('מַט בִּשְׁנֵי מַהֲלָכִים. מָה הַמַּהֲלָךְ הָרִאשׁוֹן?', 'מַט בִּשְׁנֵי מַהֲלָכִים. מָה הַמַּהֲלָךְ הָרִאשׁוֹן?');
      default: return '';
    }
  }
  const TASK_ICON = { stars: '⭐', eat: '🍽️', pick: '👉', check: '⚠️', escape: '🛡️', mate1: '👑', mate2: '👑👑', promo: '✨', tactic: '🍴' };
  function startTask(first) {
    const tk = L.task = L.les.tasks[L.ti];
    const pos = parseFEN(tk.fen);
    L.pos0 = pos; L.moves = 0; L.miss = 0; L.phase = 0; L.busy = false; L.hist = [];
    B = newBoard(pos, () => ({ busy: L.busy, move: lessonMove, movers: (tk.k === 'stars' || tk.k === 'eat') ? moversOf(tk, pos) : null }));
    B.stars = new Set((tk.s || []).map(sqIdx));
    if (tk.lm) B.last = { f: sqIdx(tk.lm.slice(0, 2)), t: sqIdx(tk.lm.slice(2, 4)) };
    L.par = (tk.k === 'stars' || tk.k === 'eat') ? (solveCollect(pos, B.stars, moversOf(tk, pos), tk.k) || { n: 0 }).n : 0;
    drawBoard(); setDots(L.ti); renderMeta();
    const line = taskSay(tk, pos);
    setMsg(`${TASK_ICON[tk.k] || ''} ${T(line)}`);
    let full = (first ? L.les.say + ' ' : '') + line;
    if (first && !kids && tk.k === 'stars') full += G(' נַסֵּה בְּכַמָּה שֶׁפָּחוֹת מַהֲלָכִים.', ' נַסִּי בְּכַמָּה שֶׁפָּחוֹת מַהֲלָכִים.');
    L.line = full;
    say(full);
    log('task', { les: L.les.id, ti: L.ti, k: tk.k });
  }
  function renderMeta() {
    const m = $('.ch-meta'); if (!m || !L) return;
    const tk = L.task;
    if (tk.k === 'stars') m.innerHTML = `<span class="ch-chip" dir="ltr">⭐ <b>${(tk.s || []).length - B.stars.size}/${(tk.s || []).length}</b></span><span class="ch-chip" dir="ltr">👣 <b>${L.moves}</b>${kids ? '' : `<small> / ${L.par}</small>`}</span>`;
    else if (tk.k === 'eat') m.innerHTML = `<span class="ch-chip" dir="ltr">🍽️ <b>${B.pos.b.filter(p => p && colOf(p) === 'b').length}</b></span><span class="ch-chip" dir="ltr">👣 <b>${L.moves}</b>${kids ? '' : `<small> / ${L.par}</small>`}</span>`;
    else m.innerHTML = L.miss ? `<span class="ch-chip soft">💪 ${T('מְנַסִּים שׁוּב')}</span>` : '';
  }
  function solution() {
    const tk = L.task, pos = B.pos;
    if (tk.k === 'stars' || tk.k === 'eat') { const r = solveCollect(pos, B.stars, moversOf(tk, L.pos0), tk.k); return r && r.first; }
    if (tk.k === 'pick' || (tk.k === 'tactic' && L.phase === 0)) return tk.ok.map(u => findMove(pos, u)).find(Boolean);
    if (tk.k === 'check') return legal(pos).find(m => inCheck(make(pos, m)));
    if (tk.k === 'promo') return legal(pos).find(m => m.pr === 'q');
    if (tk.k === 'escape') return legal(pos)[0];
    if (tk.k === 'tactic') return legal(pos).filter(m => m.x || isMate(make(pos, m))).sort((a, b) => (isMate(make(pos, b)) ? 9999 : PV[b.x.toLowerCase()]) - (isMate(make(pos, a)) ? 9999 : PV[a.x.toLowerCase()]))[0];
    if (tk.k === 'mate2' && L.phase === 0) return mate2Firsts(pos)[0] || mateIn1(pos)[0];
    return mateIn1(pos)[0];
  }
  function showHint(level) {
    const m = solution(); if (!m) return;
    B.hintF = m.f; B.hintT = level >= 2 ? m.t : -1; drawBoard();
    const nm = PIECE_NAME[m.p.toUpperCase()];
    say(level >= 2 ? G(`רֶמֶז: הָזֵז אֶת ${nm} לַמִּשְׁבֶּצֶת הַזּוֹהֶרֶת.`, `רֶמֶז: הָזִיזִי אֶת ${nm} לַמִּשְׁבֶּצֶת הַזּוֹהֶרֶת.`) : G(`רֶמֶז: נַסֵּה לְהָזִיז אֶת ${nm}.`, `רֶמֶז: נַסִּי לְהָזִיז אֶת ${nm}.`));
  }
  function lessonMove(m) {
    const tk = L.task, before = B.pos, beforeLast = B.last;
    const np = make(before, m);
    deselect(); B.hintF = B.hintT = -1;
    if (tk.k === 'stars' || tk.k === 'eat') {
      np.t = 'w'; np.ep = -1; L.moves++;
      B.pos = np; B.last = { f: m.f, t: m.t };
      const got = B.stars.delete(m.t);
      drawBoard(animOf(m)); renderMeta();
      if (got) { sfx('star'); popAt(m.t, '⭐'); } else if (m.x) { sfx('pop'); popAt(m.t, '😋'); } else sfx('tap');
      const done = tk.k === 'eat' ? !np.b.some(p => p && colOf(p) === 'b') : B.stars.size === 0;
      if (done) { const extra = Math.max(0, L.moves - L.par); taskWin(extra === 0 && !kids ? G('מֻשְׁלָם! בְּכַמָּה שֶׁפָּחוֹת מַהֲלָכִים!', 'מֻשְׁלֶמֶת! בְּכַמָּה שֶׁפָּחוֹת מַהֲלָכִים!') : praise(), extra); return; }
      if (!solveCollect(np, B.stars, moversOf(tk, L.pos0), tk.k)) {
        L.busy = true; sfx('bad');
        say('אוּפְּס, מִכָּאן כְּבָר אִי אֶפְשָׁר לְסַיֵּם. מַתְחִילִים שׁוּב!');
        later(() => { L.pen += 1; startTask(false); }, 1600);
      }
      return;
    }
    B.pos = np; B.last = { f: m.f, t: m.t }; drawBoard(animOf(m));
    sfx(m.x ? 'pop' : 'tap');
    const u = uci(m);
    if (tk.k === 'pick') return tk.ok.includes(u) ? taskWin(praise()) : wrong(g2(NO[tk.no]) || again(), before, beforeLast);
    if (tk.k === 'check') return inCheck(np) ? taskWin('שַׁח! ' + praise()) : wrong('זֶה לֹא שַׁח. הַכְּלִי צָרִיךְ לִתְקֹף אֶת הַמֶּלֶךְ הַשָּׁחֹר.', before, beforeLast);
    if (tk.k === 'escape') return taskWin('הַמֶּלֶךְ נִצַּל! ' + praise());
    if (tk.k === 'promo') return m.pr ? taskWin((m.pr === 'q' ? 'מַלְכָּה חֲדָשָׁה! ' : '') + praise()) : wrong(G('הָזֵז אֶת הָרַגְלִי עַד הַשּׁוּרָה הָאַחֲרוֹנָה.', 'הָזִיזִי אֶת הָרַגְלִי עַד הַשּׁוּרָה הָאַחֲרוֹנָה.'), before, beforeLast);
    if (tk.k === 'tactic') {
      if (L.phase === 0) {
        if (!tk.ok.includes(u)) return wrong(G('לֹא זֶה. חַפֵּשׂ מַהֲלָךְ שֶׁתּוֹקֵף כַּמָּה דְּבָרִים בְּבַת אַחַת.', 'לֹא זֶה. חַפְּשִׂי מַהֲלָךְ שֶׁתּוֹקֵף כַּמָּה דְּבָרִים בְּבַת אַחַת.'), before, beforeLast);
        L.phase = 1; L.busy = true; sfx('ok'); say(praise() + ' עַכְשָׁיו הַשָּׁחֹר זָז...');
        later(() => blackReply(np, () => { L.busy = false; const line = G('עַכְשָׁיו אֱכֹל!', 'עַכְשָׁיו אִכְלִי!'); setMsg('🍴 ' + T(line)); say(line); }), 1100);
        return;
      }
      const win = isMate(np) || (m.x && PV[m.x.toLowerCase()] >= tk.win * 100 - 20);
      return win ? taskWin(praise()) : wrong(G('חַפֵּשׂ כְּלִי שָׁוֶה שֶׁאֶפְשָׁר לֶאֱכֹל.', 'חַפְּשִׂי כְּלִי שָׁוֶה שֶׁאֶפְשָׁר לֶאֱכֹל.'), before, beforeLast);
    }
    if (tk.k === 'mate2' && L.phase === 0) {
      if (isMate(np)) return taskWin('מַט! ' + praise());
      if (!mate2Firsts(before).some(x => uci(x) === u)) return mateWrong(np, before, beforeLast, true);
      L.phase = 1; L.busy = true; sfx('ok'); say(praise() + ' עַכְשָׁיו הַשָּׁחֹר זָז...');
      later(() => blackReply(np, () => { L.busy = false; const line = G('עַכְשָׁיו – מַט!', 'עַכְשָׁיו – מַט!'); setMsg('👑 ' + T(line)); say(line); }, true), 1100);
      return;
    }
    // mate1 (וגם השלב השני של mate2)
    if (isMate(np)) return taskWin('מַט! ' + praise());
    return mateWrong(np, before, beforeLast, false);
  }
  /** השחור עונה (בחידות): הכי עקשן – מה שמשאיר הכי מעט פתרונות */
  function blackReply(pos, then, forMate) {
    const rs = legal(pos);
    let r;
    if (forMate) r = rs.map(x => [x, mateIn1(make(pos, x)).length]).sort((a, b) => a[1] - b[1])[0][0];
    else r = bestMove(pos, { d: 2, pst: true, noise: 0 });
    if (!r) { then(); return; }
    B.pos = make(pos, r); B.last = { f: r.f, t: r.t }; drawBoard(animOf(r)); sfx(r.x ? 'pop' : 'tap');
    later(then, 450);
  }
  function mateWrong(np, before, beforeLast, two) {
    if (isStale(np)) return wrong('אוֹי, זֶה פַּט! לַמֶּלֶךְ אֵין לְאָן לָזוּז, אֲבָל הוּא לֹא בְּשַׁח. זֶה תֵּיקוּ.', before, beforeLast, 2200);
    if (!inCheck(np)) return wrong(two ? G('זֶה לֹא מוֹבִיל לְמַט. נַסֵּה מַהֲלָךְ אַחֵר.', 'זֶה לֹא מוֹבִיל לְמַט. נַסִּי מַהֲלָךְ אַחֵר.') : G('זֶה לֹא שַׁח. חַפֵּשׂ מַהֲלָךְ שֶׁתּוֹקֵף אֶת הַמֶּלֶךְ.', 'זֶה לֹא שַׁח. חַפְּשִׂי מַהֲלָךְ שֶׁתּוֹקֵף אֶת הַמֶּלֶךְ.'), before, beforeLast);
    // שח שאינו מט – מראים איך השחור ניצל, ואז מחזירים
    const rs = legal(np), ck = B.last.t;
    const r = rs.find(x => x.t === ck) || rs.find(x => x.p.toLowerCase() === 'k') || rs[0];
    const why = r.t === ck ? 'שַׁח – אֲבָל אֶפְשָׁר לֶאֱכֹל אֶת הַכְּלִי שֶׁלְּךָ!' : r.p.toLowerCase() === 'k' ? 'שַׁח – אֲבָל הַמֶּלֶךְ בּוֹרֵחַ!' : 'שַׁח – אֲבָל הַשָּׁחֹר חוֹסֵם!';
    L.busy = true;
    later(() => { B.pos = make(np, r); B.last = { f: r.f, t: r.t }; drawBoard(animOf(r)); sfx('whoosh'); }, 500);
    return wrong(why + ' ' + again(), before, beforeLast, 2000);
  }
  function wrong(msg, before, beforeLast, ms = 1300) {
    L.miss++; L.pen++; L.busy = true; sfx('bad'); say(msg);
    renderMeta();
    later(() => {
      B.pos = before; B.last = beforeLast; deselect(); drawBoard(); L.busy = false;
      if (L.miss >= 2 && !['stars', 'eat'].includes(L.task.k)) later(() => showHint(L.miss >= 3 ? 2 : 1), 900);
    }, ms);
  }
  function taskWin(msg, extra = 0) {
    L.busy = true; L.pen += extra;
    sfx('ok'); say(msg); popAt(B.last ? B.last.t : 0, '✨');
    const b = $('.ch-board'); if (b) { b.classList.remove('ch-win'); void b.offsetWidth; b.classList.add('ch-win'); }
    setDots(L.ti + 1);
    const my = vt;
    Promise.all([spoken(3500), wait(1100)]).then(() => {
      if (!alive || my !== vt) return;
      L.ti++;
      if (L.ti < L.les.tasks.length) startTask(false); else lessonDone();
    });
  }
  async function lessonDone() {
    if (L.daily) return dailyDone();
    const les = L.les, s = S(), rec = s.les[les.id] || {};
    const stars = L.pen === 0 ? 3 : L.pen <= 3 ? 2 : 1;
    const first = !rec.done, better = stars > (+rec.stars || 0);
    rec.done = 1; rec.stars = Math.max(+rec.stars || 0, stars); rec.n = (+rec.n || 0) + 1; s.les[les.id] = rec; save();
    const coins = giveCoins(first ? 2 + stars : better ? 1 : 0);
    let tk = 0; const unit = UNITS.find(u => u.id === les.u);
    if (first && !s.units[les.u] && LES.filter(l => l.u === les.u).every(l => lesRec(l.id).done)) { s.units[les.u] = 1; save(); tk = await giveTicket('שחמט: ' + unit.n.replace(/[\u0591-\u05C7]/g, '')); }
    log('lesson', { id: les.id, stars, first, coins, tk });
    if (!alive || view !== 'lesson') return;
    sfx(tk ? 'levelup' : 'win');
    const line = G('סִיַּמְתָּ אֶת הַשִּׁעוּר!', 'סִיַּמְתְּ אֶת הַשִּׁעוּר!') + (stars === 3 ? ' 3 כּוֹכָבִים!' : '') + (tk ? ' וְקִבַּלְתָּ כַּרְטִיס!' : '');
    say(girl ? line.replace('וְקִבַּלְתָּ', 'וְקִבַּלְתְּ') : line);
    const next = L.i + 1 < LES.length ? L.i + 1 : -1;
    modal(`<div class="ch-burst">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <h2>${T(les.t)}</h2>
      <div class="ch-prize">${coins ? `<span class="ch-chip big" dir="ltr">🪙 +${coins}</span>` : ''}${tk ? `<span class="ch-chip big" dir="ltr">🎟️ +1</span>` : ''}</div>
      <div class="ch-mbtns">${next >= 0 ? `<button class="ch-btn ch-go ch-big" data-act="lesson" data-i="${next}" aria-label="${T('הַשִּׁעוּר הַבָּא')}">▶</button>` : ''}
      <button class="ch-btn ch-big" data-act="again" aria-label="${T('עוֹד פַּעַם')}">🔄</button>
      <button class="ch-btn ch-big" data-act="map" aria-label="${T('מַפָּה')}">🗺️</button></div>`);
  }

  /* ---------- חידה יומית ---------- */
  function openDaily() {
    setView('daily');
    const s = S(), today = dayKey(), solved = s.daily.date === today;
    const idx = (dayNum() * 7 + 3) % DAILY.length, tk = DAILY[idx];
    L = { les: { id: 'daily', t: 'חִידַת הַיּוֹם', say: '', tasks: [tk] }, i: -1, ti: 0, pen: 0, busy: false, daily: 1 };
    playShell({ title: `📅 ${T('חִידַת הַיּוֹם')}`, back: 'map', side: sidePanel(true) });
    startTask(false);
    const line = tk.k === 'mate2' ? G('חִידַת הַיּוֹם: מַט בִּשְׁנֵי מַהֲלָכִים!', 'חִידַת הַיּוֹם: מַט בִּשְׁנֵי מַהֲלָכִים!') : G('חִידַת הַיּוֹם: מְצָא אֶת הַמַּט!', 'חִידַת הַיּוֹם: מִצְאִי אֶת הַמַּט!');
    const pre = solved ? G('כְּבָר פָּתַרְתָּ הַיּוֹם, אֲבָל אֶפְשָׁר שׁוּב. ', 'כְּבָר פָּתַרְתְּ הַיּוֹם, אֲבָל אֶפְשָׁר שׁוּב. ') : '';
    L.line = pre + line; setMsg('📅 ' + T(line)); say(L.line);
  }
  function dailyDone() {
    const s = S(), today = dayKey(), first = s.daily.date !== today;
    let coins = 0;
    if (first) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      s.daily.streak = s.daily.date === dayKey(y) ? (+s.daily.streak || 0) + 1 : 1;
      s.daily.date = today; s.daily.n = (+s.daily.n || 0) + 1; save();
      coins = giveCoins(2);
    }
    log('daily', { first, streak: s.daily.streak });
    sfx('win');
    say(first ? G('פָּתַרְתָּ אֶת חִידַת הַיּוֹם! מָחָר תִּהְיֶה חִידָה חֲדָשָׁה.', 'פָּתַרְתְּ אֶת חִידַת הַיּוֹם! מָחָר תִּהְיֶה חִידָה חֲדָשָׁה.') : praise());
    modal(`<div class="ch-burst">🏆</div><h2>${T('חִידַת הַיּוֹם')}</h2>
      <div class="ch-prize">${coins ? `<span class="ch-chip big" dir="ltr">🪙 +${coins}</span>` : ''}${s.daily.streak > 1 ? `<span class="ch-chip big" dir="ltr">🔥 ${s.daily.streak}</span>` : ''}</div>
      <div class="ch-mbtns"><button class="ch-btn ch-go ch-big" data-act="map" aria-label="${T('מַפָּה')}">🗺️</button></div>`);
  }

  /* ---------- נגד הרובוט ---------- */
  let GM = null;
  function botFace(k, size = 56) {
    const c = BOTS[k - 1].c;
    return `<svg class="ch-bot" viewBox="0 0 80 80" width="${size}" height="${size}" aria-hidden="true"><rect x="38" y="4" width="4" height="12" rx="2" fill="#6b5a7b"/><circle cx="40" cy="6" r="5" fill="${c}"/>
      <rect x="10" y="16" width="60" height="50" rx="16" fill="${c}" stroke="#2b1838" stroke-width="3"/><rect x="18" y="26" width="44" height="24" rx="10" fill="#fff"/>
      <circle cx="31" cy="38" r="${4 + (k > 3 ? 1 : 0)}" fill="#2b1838"/><circle cx="49" cy="38" r="${4 + (k > 3 ? 1 : 0)}" fill="#2b1838"/><path d="M30 57 q10 ${k > 2 ? 4 : 7} 20 0" stroke="#2b1838" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${Array.from({ length: k }, (_, j) => `<circle cx="${40 - (k - 1) * 4 + j * 8}" cy="72" r="3" fill="#ffc928" stroke="#2b1838" stroke-width="1.5"/>`).join('')}</svg>`;
  }
  function showBotPick() {
    setView('botpick');
    const b = S().bot;
    root.innerHTML = topBar({ back: 'map', title: `🤖 ${T('נֶגֶד הָרוֹבּוֹט')}`, right: starsChip() }) +
      `<div class="ch-body"><div class="ch-bots">${BOTS.map((x, k) => { const lv = k + 1, lock = lv > b.max, w = +b.wins[lv] || 0;
        return `<button class="ch-botc${lock ? ' lock' : ''}${lv === b.lv ? ' cur' : ''}" data-act="${lock ? 'botlock' : 'botgo'}" data-lv="${lv}" aria-label="${T('רָמָה')} ${lv}">
          ${botFace(lv)}<b>${T(x.n)}</b><small>${T('רָמָה')} ${lv}</small><span class="ch-bw">${lock ? '🔒' : w ? `🏆 ${w}` : ''}</span></button>`; }).join('')}</div></div><div class="ch-layer"></div>`;
    say(G('בְּחַר רוֹבּוֹט. כָּל רוֹבּוֹט חָזָק קְצָת יוֹתֵר.', 'בַּחֲרִי רוֹבּוֹט. כָּל רוֹבּוֹט חָזָק קְצָת יוֹתֵר.'));
  }
  function startGame(lv) {
    const s = S(); lv = Math.max(1, Math.min(s.bot.max, lv | 0 || 1));
    if (s.bot.slv !== lv) { s.bot.slv = lv; s.bot.streak = 0; }
    s.bot.lv = lv; save();
    setView('game');
    GM = { lv, pos: parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), hist: [], keys: {}, over: '', undos: 3, think: false, plies: 0 };
    const x = BOTS[lv - 1];
    playShell({ title: `${botFace(lv, 34)} ${T(x.n)}`, back: 'botpick', side: `
      <div class="ch-bubble"><button class="ch-btn ch-spk" data-act="replay" aria-label="${T('לִשְׁמֹעַ שׁוּב')}">🔊</button><p class="ch-msg"></p></div>
      <div class="ch-meta ch-caps"></div>
      <div class="ch-tools">
        <button class="ch-btn" data-act="ghint" aria-label="${T('רֶמֶז')}">💡 <span class="ch-hb"></span></button>
        <button class="ch-btn" data-act="undo" aria-label="${T('לְהַחְזִיר מַהֲלָךְ')}">↩️ <span class="ch-ub"></span></button>
        <button class="ch-btn" data-act="resign" aria-label="${T('מִשְׂחָק חָדָשׁ')}">🏳️</button>
      </div>` });
    B = newBoard(GM.pos, () => ({ busy: GM.think || !!GM.over || GM.pos.t !== 'w', move: kidMove }));
    GM.keys[posKey(GM.pos)] = 1;
    drawBoard(); gameMeta();
    const line = G('אַתָּה מְשַׂחֵק בַּלְּבָנִים, וְאַתָּה מַתְחִיל. בְּהַצְלָחָה!', 'אַתְּ מְשַׂחֶקֶת בַּלְּבָנִים, וְאַתְּ מַתְחִילָה. בְּהַצְלָחָה!');
    setMsg('♙ ' + T(line)); L = { line }; say(line);
    log('game_start', { lv });
  }
  function gameMeta() {
    if (!GM) return;
    const s = S(), d = dayKey(), used = s.hint.day === d ? +s.hint.n || 0 : 0, free = Math.max(0, FREE_HINTS - used);
    const hb = $('.ch-hb'); if (hb) hb.textContent = free ? `${free}` : '🪙1';
    const ub = $('.ch-ub'); if (ub) ub.textContent = GM.undos;
    // כלים שנאכלו
    const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, have = { w: {}, b: {} };
    for (const p of GM.pos.b) if (p && p.toLowerCase() !== 'k') { const c = colOf(p); have[c][p.toLowerCase()] = (have[c][p.toLowerCase()] || 0) + 1; }
    const lost = c => Object.entries(start).flatMap(([t, n]) => Array(Math.max(0, n - (have[c][t] || 0))).fill(t));
    const mat = c => Object.entries(have[c]).reduce((a, [t, n]) => a + n * PV[t], 0);
    const diff = Math.round((mat('w') - mat('b')) / 100);
    const m = $('.ch-caps');
    if (m) m.innerHTML = `<div class="ch-capr" dir="ltr">${lost('b').map(t => pieceSVG(t)).join('')}${diff > 0 ? `<b>+${diff}</b>` : ''}</div><div class="ch-capr" dir="ltr">${lost('w').map(t => pieceSVG(t.toUpperCase())).join('')}${diff < 0 ? `<b>+${-diff}</b>` : ''}</div>`;
  }
  function kidMove(m) {
    GM.hist.push({ pos: GM.pos, last: B.last, keys: { ...GM.keys } });
    applyGame(m);
    if (!GM.over) botTurn();
  }
  function applyGame(m) {
    const np = make(GM.pos, m);
    GM.pos = np; GM.plies++; B.pos = np; B.last = { f: m.f, t: m.t }; deselect(); B.hintF = B.hintT = -1;
    const k = posKey(np); GM.keys[k] = (GM.keys[k] || 0) + 1;
    drawBoard(animOf(m)); gameMeta();
    sfx(m.x ? 'pop' : 'tap');
    const st = status(np) || (GM.keys[k] >= 3 ? 'draw' : '');
    if (st) { gameOver(st === 'mate' ? (np.t === 'b' ? 'win' : 'loss') : st); return; }
    if (inCheck(np)) { if (np.t === 'w') { say(G('שַׁח! הַמֶּלֶךְ שֶׁלְּךָ בְּסַכָּנָה. הַצֵּל אוֹתוֹ!', 'שַׁח! הַמֶּלֶךְ שֶׁלָּךְ בְּסַכָּנָה. הַצִּילִי אוֹתוֹ!')); setMsg('⚠️ ' + T('שַׁח!')); } else { say('שַׁח!'); setMsg('⚔️ ' + T('שַׁח!')); } }
    else if (np.t === 'w') setMsg('♙ ' + T(G('תּוֹרְךָ', 'תּוֹרֵךְ')));
  }
  function botTurn() {
    GM.think = true; setMsg(`<span class="ch-thinking">🤖 ${T('חוֹשֵׁב')}<i></i><i></i><i></i></span>`);
    const t0 = Date.now(), my = vt;
    stopThink = think(GM.pos, BOT[GM.lv], mv => {
      stopThink = null;
      const delay = Math.max(0, 450 - (Date.now() - t0));
      later(() => { if (my !== vt || !GM) return; GM.think = false; if (mv) applyGame(mv); }, delay);
    });
  }
  async function gameOver(res) {
    GM.over = res;
    const s = S(), b = s.bot, lv = GM.lv;
    b.games++;
    let coins = 0, tk = 0, offer = false, line;
    if (res === 'win') {
      b.wins[lv] = (+b.wins[lv] || 0) + 1; b.streak++;
      const first = !b.first[lv];
      if (first) { b.first[lv] = 1; save(); coins = giveCoins(3 + Math.ceil(lv / 2)); tk = await giveTicket('שחמט: ניצחון ראשון ברמה ' + lv); }
      else coins = giveCoins(1);
      if (b.streak >= 2 && lv < 5) { if (lv === b.max) b.max = lv + 1; offer = true; }   // 2 ניצחונות ברצף → מציעים רמה הבאה
      sfx('cheer');
      line = G('מַט! נִצַּחְתָּ אֶת הָרוֹבּוֹט!', 'מַט! נִצַּחְתְּ אֶת הָרוֹבּוֹט!');
      if (offer) line += G(' נִצַּחְתָּ פַּעֲמַיִם בְּרֶצֶף. רוֹצֶה לְנַסּוֹת רוֹבּוֹט חָזָק יוֹתֵר?', ' נִצַּחְתְּ פַּעֲמַיִם בְּרֶצֶף. רוֹצָה לְנַסּוֹת רוֹבּוֹט חָזָק יוֹתֵר?');
    } else if (res === 'loss') {
      b.lost++; b.streak = 0; sfx('bad');
      line = G('הָרוֹבּוֹט נִצַּח הַפַּעַם. לֹא נוֹרָא – בּוֹא נְשַׂחֵק שׁוּב!', 'הָרוֹבּוֹט נִצַּח הַפַּעַם. לֹא נוֹרָא – בּוֹאִי נְשַׂחֵק שׁוּב!');
    } else {
      b.draw++; sfx('ok');
      line = res === 'stale' ? 'פַּט! לַמֶּלֶךְ אֵין לְאָן לָזוּז. תֵּיקוּ!' : 'תֵּיקוּ!';
    }
    save();
    log('game_end', { lv, res, plies: GM.plies, coins, tk });
    if (!alive || view !== 'game') return;
    say(line);
    setMsg((res === 'win' ? '🏆 ' : res === 'loss' ? '🤖 ' : '🤝 ') + T(res === 'win' ? G('נִצַּחְתָּ!', 'נִצַּחְתְּ!') : res === 'loss' ? 'הָרוֹבּוֹט נִצַּח' : 'תֵּיקוּ'));
    later(() => modal(`<div class="ch-burst">${res === 'win' ? '🏆' : res === 'loss' ? '🤖' : '🤝'}</div>
      <h2>${T(res === 'win' ? G('נִצַּחְתָּ!', 'נִצַּחְתְּ!') : res === 'loss' ? 'הָרוֹבּוֹט נִצַּח' : 'תֵּיקוּ!')}</h2>
      <div class="ch-prize">${coins ? `<span class="ch-chip big" dir="ltr">🪙 +${coins}</span>` : ''}${tk ? `<span class="ch-chip big" dir="ltr">🎟️ +1</span>` : ''}</div>
      <div class="ch-mbtns">
        ${offer ? `<button class="ch-btn ch-go ch-big" data-act="botgo" data-lv="${Math.min(5, lv + 1)}" aria-label="${T('רָמָה')} ${lv + 1}">⬆️ ${botFace(Math.min(5, lv + 1), 34)}</button>` : ''}
        <button class="ch-btn ${offer ? '' : 'ch-go '}ch-big" data-act="botgo" data-lv="${lv}" aria-label="${T('עוֹד מִשְׂחָק')}">🔄</button>
        ${res === 'loss' && GM.undos > 0 ? `<button class="ch-btn ch-big" data-act="undo" aria-label="${T('לְהַחְזִיר מַהֲלָךְ')}">↩️</button>` : ''}
        <button class="ch-btn ch-big" data-act="map" aria-label="${T('מַפָּה')}">🗺️</button>
      </div>`), 900);
  }
  function gameHint() {
    if (!GM || GM.think || GM.over || GM.pos.t !== 'w' || GM.hinting) return;
    const s = S(), d = dayKey();
    if (s.hint.day !== d) { s.hint.day = d; s.hint.n = 0; }
    if (s.hint.n >= FREE_HINTS) {
      let ok = false; try { ok = host.addCoins(-1) !== false; } catch {}
      if (!ok) { sfx('bad'); say('אֵין מַסְפִּיק מַטְבְּעוֹת לְרֶמֶז. נַסֵּה לַחְשֹׁב לְבַד!'.replace('נַסֵּה', G('נַסֵּה', 'נַסִּי'))); return; }
      sfx('coin');
    }
    s.hint.n++; save(); gameMeta();
    GM.hinting = true; setMsg(`<span class="ch-thinking">💡 ${T('מְחַפְּשִׂים רֶמֶז')}<i></i><i></i><i></i></span>`);
    const my = vt;
    stopThink = think(GM.pos, BOT.hint, mv => {
      stopThink = null; if (my !== vt || !GM) return; GM.hinting = false;
      if (!mv) return;
      B.hintF = mv.f; B.hintT = mv.t; drawBoard();
      const nm = PIECE_NAME[mv.p.toUpperCase()];
      const line = G(`רֶמֶז: נַסֵּה לְהָזִיז אֶת ${nm} לַמִּשְׁבֶּצֶת הַזּוֹהֶרֶת.`, `רֶמֶז: נַסִּי לְהָזִיז אֶת ${nm} לַמִּשְׁבֶּצֶת הַזּוֹהֶרֶת.`);
      setMsg('💡 ' + T(line)); say(line); log('hint', {});
    });
  }
  function undo() {
    if (!GM || GM.think || !GM.hist.length) return;
    if (GM.undos <= 0) { sfx('bad'); say('אֵין יוֹתֵר הֶחְזֵרוֹת בַּמִּשְׂחָק הַזֶּה.'); return; }
    if (stopThink) { stopThink(); stopThink = null; GM.hinting = false; }
    const h = GM.hist.pop();
    if (GM.over === 'loss') { const b = S().bot; b.lost = Math.max(0, b.lost - 1); b.games = Math.max(0, b.games - 1); save(); }
    GM.over = ''; GM.undos--; GM.pos = h.pos; GM.keys = h.keys; B.pos = h.pos; B.last = h.last; deselect(); B.hintF = B.hintT = -1;
    closeModal(); drawBoard(); gameMeta(); sfx('whoosh');
    setMsg('♙ ' + T(G('תּוֹרְךָ', 'תּוֹרֵךְ'))); say('חוֹזְרִים מַהֲלָךְ אָחוֹרָה.');
  }
  function resign() {
    if (!GM) return;
    if (GM.over || GM.plies < 2) { startGame(GM.lv); return; }
    modal(`<div class="ch-burst">🏳️</div><h2>${T('לְהַתְחִיל מִשְׂחָק חָדָשׁ?')}</h2>
      <div class="ch-mbtns"><button class="ch-btn ch-go ch-big" data-act="resign-yes" aria-label="${T('כֵּן')}">✔️</button><button class="ch-btn ch-big" data-act="close" aria-label="${T('לֹא')}">✖️</button></div>`);
    say('לְהַתְחִיל מִשְׂחָק חָדָשׁ?');
  }

  /* ---------- חלון ---------- */
  function modal(html) {
    const lay = $('.ch-layer'); if (!lay) return;
    lay.innerHTML = `<div class="ch-modal"><div class="ch-mcard">${html}</div></div>`;
  }
  function closeModal() { const lay = $('.ch-layer'); if (lay) lay.innerHTML = ''; }

  /* ---------- פעולות ---------- */
  const ACT = {
    home() { sfx('whoosh'); try { host.home(); } catch {} },
    map() { sfx('page'); showMap(); },
    lesson(d) {
      const i = +d.i; if (!LES[i]) return;
      if (!unlocked(i)) { sfx('bad'); say('קֹדֶם מְסַיְּמִים אֶת הַשִּׁעוּר הַקּוֹדֵם.'); const n = root.querySelector(`.ch-node[data-i="${i}"]`); if (n) { n.classList.add('no'); setTimeout(() => n.classList.remove('no'), 400); } return; }
      sfx('page'); openLesson(i);
    },
    again() { if (L && L.i >= 0) openLesson(L.i); },
    replay() { if (L && L.line) say(L.line); else if (lastSaid) say(lastSaid); },
    lhint() { if (!L || L.busy || !B) return; L.pen++; showHint(L.task.k === 'stars' || L.task.k === 'eat' ? 2 : 1 + (L.miss >= 2 ? 1 : 0)); },
    lreset() { if (!L || !L.task) return; L.busy = false; startTask(false); },
    daily() { sfx('page'); openDaily(); },
    botpick() { sfx('page'); showBotPick(); },
    botgo(d) { sfx('page'); startGame(+d.lv); },
    botlock() { sfx('bad'); say(G('קֹדֶם נַצֵּחַ פַּעֲמַיִם בְּרֶצֶף אֶת הָרוֹבּוֹט הַקּוֹדֵם.', 'קֹדֶם נַצְּחִי פַּעֲמַיִם בְּרֶצֶף אֶת הָרוֹבּוֹט הַקּוֹדֵם.')); },
    ghint() { gameHint(); },
    undo() { undo(); },
    resign() { resign(); },
    'resign-yes'() { if (GM && !GM.over && GM.plies >= 2) { const b = S().bot; b.games++; b.lost++; b.streak = 0; save(); log('game_end', { lv: GM.lv, res: 'resign' }); } startGame(GM ? GM.lv : 1); },
    close() { sfx('tap'); closeModal(); },
  };
  function onClick(e) {
    const sqEl = e.target.closest('[data-sq]');
    if (sqEl && root.contains(sqEl) && !e.target.closest('.ch-promo')) { tapSq(+sqEl.dataset.sq); return; }
    const el = e.target.closest('[data-act]'); if (!el || !root.contains(el)) return;
    const f = ACT[el.dataset.act]; if (!f) return;
    if (!['home', 'lesson', 'map', 'botgo', 'botpick', 'daily', 'close', 'botlock', 'ghint'].includes(el.dataset.act)) sfx('tap');
    f(el.dataset, el);
  }

  /* ---------- כניסה ויציאה ---------- */
  function mount(el) {
    init();
    alive = true;
    el.innerHTML = '';
    root = document.createElement('div');
    root.className = 'ch' + (kids ? ' ch-kids' : '');
    root.dir = 'rtl';
    el.appendChild(root);
    root.addEventListener('click', onClick);
    showMap();
    const s = S();
    if (!s.seen) { s.seen = 1; save(); say(G('בָּרוּךְ הַבָּא לְבֵית הַסֵּפֶר לְשַׁחְמָט! בּוֹא נִלְמַד אֵיךְ כָּל כְּלִי זָז. גַּע בַּכְּלִי הָרִאשׁוֹן.', 'בְּרוּכָה הַבָּאָה לְבֵית הַסֵּפֶר לְשַׁחְמָט! בּוֹאִי נִלְמַד אֵיךְ כָּל כְּלִי זָז. גְּעִי בַּכְּלִי הָרִאשׁוֹן.')); }
    else say(G('בּוֹא נְשַׂחֵק שַׁחְמָט!', 'בּוֹאִי נְשַׂחֵק שַׁחְמָט!'));
    log('open', { kids });
    if (typeof window !== 'undefined') {
      window.__chess = {
        state: () => host.state(), view: () => view,
        openLesson: i => openLesson(i), openDaily: () => openDaily(), startGame: lv => startGame(lv), showMap: () => showMap(), showBotPick: () => showBotPick(),
        task: () => (L && L.task ? { k: L.task.k, phase: L.phase, busy: L.busy, ti: L.ti, n: L.les.tasks.length, miss: L.miss } : null),
        solution: () => { const m = L && L.task && B ? solution() : null; return m ? uci(m) : null; },
        fen: () => (B ? toFEN(B.pos) : null),
        legal: () => (B ? legal(B.pos).map(uci) : []),
        game: () => (GM ? { over: GM.over, think: GM.think, turn: GM.pos.t, plies: GM.plies, lv: GM.lv } : null),
        tap: s => tapSq(typeof s === 'number' ? s : sqIdx(s)),
        loadGame: fen => { if (!GM || !B) return false; GM.pos = B.pos = parseFEN(fen); GM.keys = {}; drawBoard(); gameMeta(); return true; },
      };
    }
  }
  function unmount() {
    alive = false; vt++;
    if (stopThink) { stopThink(); stopThink = null; }
    for (const id of timers) clearTimeout(id); timers.clear();
    if (root) { root.removeEventListener('click', onClick); root.remove(); }
    root = null; B = null; GM = null; L = null;
    try { if (typeof window !== 'undefined' && window.__chess) delete window.__chess; } catch {}
  }
  return { mount, unmount };
}
