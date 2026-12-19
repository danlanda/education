/* שכבת השמירה של המשחק.
   supabaseStore – הנתונים נשמרים בענן ואבא רואה הכול באזור ההורים.
   demoStore     – בלי שרת: הכול נשמר בדפדפן, ו"אבא" עונה אוטומטית (לבדיקות). */

export function supabaseStore(db, childId) {
  let timer = null, pending = null;
  const flush = async () => {
    clearTimeout(timer); timer = null;
    if (!pending) return;
    const state = pending; pending = null;
    await db.from('game_states').upsert({ child_id: childId, state, updated_at: new Date().toISOString() });
  };
  const one = async q => { const { data, error } = await q; if (error) throw error; return data; };
  return {
    async init() {
      const child = await one(db.from('children').select('id,name,grade,intake,settings,family_id').eq('id', childId).single());
      const gs = await one(db.from('game_states').select('state').eq('child_id', childId).maybeSingle());
      return { child, state: gs?.state || {} };
    },
    saveState(state) { pending = state; clearTimeout(timer); timer = setTimeout(flush, 1200); },
    async childSettings() { const r = await one(db.from('children').select('settings').eq('id', childId).single()); return r?.settings || {}; },
    /** 🤝 "העסקה שלנו" – ההורה והילד קבעו יחד את הפרסים: מעדכנים רק את השדות האלה בהגדרות הילד */
    async saveChildSettings(patch) {
      const cur = await this.childSettings();
      await one(db.from('children').update({ settings: { ...cur, ...patch } }).eq('id', childId).select('id'));
    },
    flush,
    log(type, data = {}) { db.from('events').insert({ child_id: childId, type, data }).then(() => {}); },
    /* 📄 דפים מצולמים (משימות דף): התמונה המלאה + קטנה לגלריה, באירוע מסוג paper */
    async savePaper(data) { await one(db.from('events').insert({ child_id: childId, type: 'paper', data }).select('id')); },
    async papers(limit = 30) { return (await one(db.from('events').select('id,created_at,title:data->>title,thumb:data->>thumb').eq('child_id', childId).eq('type', 'paper').order('created_at', { ascending: false }).limit(limit))) || []; },
    async paperImg(id) { const r = await one(db.from('events').select('img:data->>img').eq('id', id).maybeSingle()); return r?.img || null; },
    async ticketBalance() {
      const rows = await one(db.from('ticket_ledger').select('delta').eq('child_id', childId));
      return (rows || []).reduce((a, r) => a + r.delta, 0);
    },
    async addTickets(delta, reason) {
      await one(db.from('ticket_ledger').insert({ child_id: childId, delta, reason }));
      return this.ticketBalance();
    },
    /** האם יש שורת כרטיסים שהסיבה שלה מתחילה ב־prefix (למשל: ההורה נתן את פרס אתגר לוח הכפל) */
    async hasLedgerReason(prefix) { const r = await one(db.from('ticket_ledger').select('id').eq('child_id', childId).like('reason', prefix + '%').limit(1)); return !!(r && r.length); },
    async pendingRedemption() {
      const rows = await one(db.from('redemptions').select('*').eq('child_id', childId).eq('status', 'pending').order('created_at', { ascending: false }).limit(1));
      return rows?.[0] || null;
    },
    async requestRedemption(tickets, minutes) { await one(db.from('redemptions').insert({ child_id: childId, tickets, minutes })); },
    async cancelRedemption(id) { await db.from('redemptions').delete().eq('id', id).eq('status', 'pending'); },
    /** הילד משתמש בכרטיסים עכשיו: נרשם, מאושר אוטומטית והכרטיסים יורדים מיד (ההורה מקבל הודעה) */
    async useTickets(tickets, minutes, kind = 'screen', cards = 0, title = '') {
      const row = await one(db.from('redemptions').insert({ child_id: childId, tickets, minutes, kid_seen: true }).select('id').single());
      await one(db.rpc('decide_redemption', { p_id: row.id, p_approve: true }));
      await db.from('redemptions').update({ kid_seen: true }).eq('id', row.id);
      // בהיסטוריה של ההורה: על מה השתמש (מסך / כדורגל)
      const last = await one(db.from('ticket_ledger').select('id').eq('child_id', childId).lt('delta', 0).order('created_at', { ascending: false }).limit(1));
      if (last?.[0]) await db.from('ticket_ledger').update({ reason: kind === 'reward' ? `🎁 פרס: ${title}` : kind === 'football' ? `⚽ קלפי כדורגל: ${cards}` : `📺 מסך: ${minutes} דקות` }).eq('id', last[0].id);
      return this.ticketBalance();
    },
    /** הפרסים שקנה (🎁 / ⚽) – כדי להראות לו מה מחכה מאבא ומה כבר קיבל */
    async myPrizes() {
      const rows = (await one(db.from('ticket_ledger').select('id,reason,delta,created_at').eq('child_id', childId).lt('delta', 0).order('created_at', { ascending: false }).limit(80))) || [];
      return rows.filter(r => /^(🎁|⚽)/.test(r.reason || '')).slice(0, 20);
    },
    async unseenDecisions() {
      return (await one(db.from('redemptions').select('*').eq('child_id', childId).neq('status', 'pending').eq('kid_seen', false).order('decided_at'))) || [];
    },
    async markDecisionSeen(id) { await db.from('redemptions').update({ kid_seen: true }).eq('id', id); },
    async sendLetter(levelId, text) { await one(db.from('letters').insert({ child_id: childId, level_id: levelId, text })); },
    async unreadReplies() {
      return (await one(db.from('letters').select('*').eq('child_id', childId).not('reply', 'is', null).eq('reply_seen', false).order('replied_at'))) || [];
    },
    async markReplySeen(id) { await db.from('letters').update({ reply_seen: true }).eq('id', id); },
    async createLifeline(payload) {
      const row = await one(db.from('lifelines').insert({ child_id: childId, level_id: payload.level, payload }).select('id').single());
      return row.id;
    },
    watchLifeline(id, cb) {
      const ch = db.channel('lifeline-' + id)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'lifelines', filter: `id=eq.${id}` }, p => cb(p.new))
        .subscribe();
      // גיבוי למקרה שהחיבור בזמן אמת נופל
      const poll = setInterval(async () => {
        const { data } = await db.from('lifelines').select('*').eq('id', id).single();
        if (data && data.status !== 'open') cb(data);
      }, 4000);
      return () => { clearInterval(poll); db.removeChannel(ch); };
    },
    async closeLifeline(id, status) { await db.from('lifelines').update({ status }).eq('id', id).eq('status', 'open'); },
    async activeRiddle() {
      const rows = await one(db.from('riddles').select('*').eq('child_id', childId).eq('status', 'active').order('created_at').limit(1));
      return rows?.[0] || null;
    },
    async solveRiddle(id) { await db.from('riddles').update({ status: 'solved', solved_at: new Date().toISOString() }).eq('id', id); },
    notify(kind, data = {}) {
      fetch('/api/notify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ childId, kind, data }) }).catch(() => {});
    },
  };
}

/* ---------------- מצב הדגמה ---------------- */
let K = 'keepers-demo';
/** הדגמה נפרדת (למשל גן חובה: 'keepers-gan') */
export function setDemoKey(k) { K = k || 'keepers-demo'; }
function readDemo() {
  try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; }
}
function writeDemo(d) { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
export function demoData() {
  const d = readDemo();
  d.child ||= K === 'keepers-gan' ? { id: 'gan', name: '', grade: 0, settings: { mode: 'kinder', econ: 2 } } : { id: 'demo', name: 'הַשּׁוֹמֵר', settings: { econ: 2 } };
  d.state ||= {}; d.ledger ||= []; d.redemptions ||= []; d.letters ||= []; d.lifelines ||= []; d.events ||= [];
  d.riddles ||= [{ id: 'r1', question: 'מה יש לו ראש ורגל, אבל אין לו גוף?', question_nikud: 'מָה יֵשׁ לוֹ רֹאשׁ וְרֶגֶל, אֲבָל אֵין לוֹ גּוּף?',
    answers: ['מסמר'], hint: 'דופקים עליו עם פטיש', hint_nikud: 'דּוֹפְקִים עָלָיו עִם פַּטִּישׁ', reward_tickets: 1, reward_coins: 20, status: 'active', created_at: new Date().toISOString() }];
  return d;
}
export function saveDemoData(d) { writeDemo(d); }

export function demoStore() {
  const uid = () => Math.random().toString(36).slice(2);
  const upd = fn => { const d = demoData(); fn(d); writeDemo(d); return d; };
  const later = (ms, fn) => setTimeout(fn, ms);
  return {
    demo: true,
    async init() { const d = demoData(); writeDemo(d); return { child: d.child, state: d.state }; },
    saveState(state) { upd(d => { d.state = state; }); },
    async childSettings() { return demoData().child.settings || {}; },
    async saveChildSettings(patch) { upd(d => { d.child.settings = { ...(d.child.settings || {}), ...patch }; }); },
    flush() {},
    log(type, data) { upd(d => { d.events.push({ type, data, created_at: new Date().toISOString() }); d.events = d.events.slice(-200); }); },
    // הדגמה: הדפדפן מוגבל בנפח – שומרים תמונה מלאה רק ל-3 הדפים האחרונים (לשאר – הקטנה)
    async savePaper(data) { upd(d => { d.events.push({ id: uid(), type: 'paper', data, created_at: new Date().toISOString() }); let n = 0; for (let i = d.events.length - 1; i >= 0; i--) { const e = d.events[i]; if (e.type === 'paper' && ++n > 3 && e.data && e.data.img !== e.data.thumb) e.data = { ...e.data, img: e.data.thumb }; } }); },
    async papers(limit = 30) { return demoData().events.filter(e => e.type === 'paper').reverse().slice(0, limit).map(e => ({ id: e.id || e.created_at, created_at: e.created_at, title: e.data && e.data.title, thumb: e.data && e.data.thumb })); },
    async paperImg(id) { const e = demoData().events.find(x => x.type === 'paper' && (x.id || x.created_at) === id); return (e && e.data && e.data.img) || null; },
    async ticketBalance() { return demoData().ledger.reduce((a, r) => a + r.delta, 0); },
    async addTickets(delta, reason) { upd(d => d.ledger.push({ delta, reason, created_at: new Date().toISOString() })); return this.ticketBalance(); },
    async hasLedgerReason(prefix) { return demoData().ledger.some(r => String(r.reason || '').startsWith(prefix)); },
    async pendingRedemption() { return demoData().redemptions.find(r => r.status === 'pending') || null; },
    async requestRedemption(tickets, minutes) {
      const id = uid();
      upd(d => d.redemptions.push({ id, tickets, minutes, status: 'pending', kid_seen: false, created_at: new Date().toISOString() }));
      later(5000, () => upd(d => { const r = d.redemptions.find(x => x.id === id); if (r && r.status === 'pending') { r.status = 'approved'; r.decided_at = new Date().toISOString(); d.ledger.push({ delta: -r.tickets, reason: 'מימוש' }); } }));
    },
    async unseenDecisions() { return demoData().redemptions.filter(r => r.status !== 'pending' && !r.kid_seen); },
    async cancelRedemption(id) { upd(d => { d.redemptions = d.redemptions.filter(r => !(r.id === id && r.status === 'pending')); }); },
    async useTickets(tickets, minutes, kind = 'screen', cards = 0, title = '') {
      upd(d => { d.redemptions.push({ id: uid(), tickets, minutes, status: 'approved', kid_seen: true, created_at: new Date().toISOString(), decided_at: new Date().toISOString() }); d.ledger.push({ id: uid(), delta: -tickets, created_at: new Date().toISOString(), reason: kind === 'reward' ? '🎁 פרס: ' + title : kind === 'football' ? '⚽ קלפי כדורגל: ' + cards : '📺 מסך: ' + minutes + ' דקות' }); });
      return this.ticketBalance();
    },
    async myPrizes() { return demoData().ledger.filter(r => r.delta < 0 && /^(🎁|⚽)/.test(r.reason || '')).reverse().slice(0, 20);
    },
    async markDecisionSeen(id) { upd(d => { const r = d.redemptions.find(x => x.id === id); if (r) r.kid_seen = true; }); },
    async sendLetter(levelId, text) {
      const id = uid();
      upd(d => d.letters.push({ id, level_id: levelId, text, reply: null, reply_seen: false, created_at: new Date().toISOString() }));
      later(6000, () => upd(d => { const l = d.letters.find(x => x.id === id); if (l && !l.reply) { l.reply = 'איזה מכתב מעולה! אני גאה בך'; l.reply_nikud = 'אֵיזֶה מִכְתָּב מְעֻלֶּה! אֲנִי גֵּאֶה בְּךָ ❤️'; l.replied_at = new Date().toISOString(); } }));
    },
    async unreadReplies() { return demoData().letters.filter(l => l.reply && !l.reply_seen); },
    async markReplySeen(id) { upd(d => { const l = d.letters.find(x => x.id === id); if (l) l.reply_seen = true; }); },
    async createLifeline(payload) { const id = uid(); upd(d => d.lifelines.push({ id, payload, status: 'open', created_at: new Date().toISOString() })); return id; },
    watchLifeline(id, cb) {
      const t = later(3500, () => {
        const d = upd(d => { const l = d.lifelines.find(x => x.id === id); if (l && l.status === 'open') { l.status = 'answered'; l.answer = 'תקרא שוב את השורה האחרונה בסיפור'; l.answer_nikud = 'תִּקְרָא שׁוּב אֶת הַשּׁוּרָה הָאַחֲרוֹנָה בַּסִּפּוּר 😉'; } });
        const l = d.lifelines.find(x => x.id === id); if (l) cb(l);
      });
      return () => clearTimeout(t);
    },
    async closeLifeline(id, status) { upd(d => { const l = d.lifelines.find(x => x.id === id); if (l && l.status === 'open') l.status = status; }); },
    async activeRiddle() { return demoData().riddles.find(r => r.status === 'active') || null; },
    async solveRiddle(id) { upd(d => { const r = d.riddles.find(x => x.id === id); if (r) { r.status = 'solved'; r.solved_at = new Date().toISOString(); } }); },
    notify() {},
  };
}
