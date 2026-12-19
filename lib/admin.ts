'use client';
/* נתונים לאזור ההורים – גרסת ענן (Supabase) וגרסת הדגמה (דפדפן) */
import { DEMO, sb } from '@/lib/supabase/client';
import { demoData, saveDemoData } from '@/lib/game/store.js';
import { settingsToSave } from '@/lib/game/content.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Row = Record<string, any>;

export interface AdminApi {
  demo: boolean;
  me(): Promise<{ email: string } | null>;
  children(): Promise<Row[]>;
  child(id: string): Promise<Row>;
  state(id: string): Promise<Row>;
  events(id: string, limit?: number): Promise<Row[]>;
  drawings(id: string): Promise<Row[]>;
  /** 📄 דפים מצולמים (משימות דף) */
  papers(id: string): Promise<Row[]>;
  addPaper(childId: string, data: Row): Promise<void>;
  ledger(id: string): Promise<Row[]>;
  redemptions(childIds: string[], pendingOnly?: boolean): Promise<Row[]>;
  decide(redemptionId: string, approve: boolean): Promise<void>;
  grant(childId: string, n: number, reason: string): Promise<void>;
  markLedger(rowId: string | number, reason: string): Promise<void>;
  letters(id: string): Promise<Row[]>;
  reply(letterId: string, text: string, nikud: string): Promise<void>;
  lifelines(childIds: string[], openOnly?: boolean): Promise<Row[]>;
  answerLifeline(id: string, text: string, nikud: string): Promise<void>;
  riddles(id: string): Promise<Row[]>;
  addRiddle(childId: string, r: Row): Promise<void>;
  archiveRiddle(id: string): Promise<void>;
  saveSettings(childId: string, settings: Row): Promise<void>;
  /** 📚 הכיתה של הילד (א–ו) – קובעת את תוכנית הלימודים במשחק */
  setGrade(childId: string, grade: number): Promise<void>;
  /** 🧩 שאלון "התמונה של הילד": טבלה נפרדת (child_assessments) – לא מגיעה למשחק */
  assessments(childId: string): Promise<Row[]>;
  saveAssessment(childId: string, a: Row): Promise<Row>;
  deleteAssessments(childId: string): Promise<void>;
  live(onChange: () => void): () => void;
  signOut(): Promise<void>;
}

/** התראה לטלפון של הילד (אם הוא נרשם לתזכורות). לא מחכים ולא נכשלים בגללה */
const kidPing = (childId: string | undefined, kind: string, data: Record<string, unknown> = {}) => {
  if (!childId || typeof fetch === 'undefined') return;
  fetch('/api/notify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ childId, kind, data }) }).catch(() => {});
};
const must = async (q: PromiseLike<{ data: any; error: any }>): Promise<any> => { const { data, error } = await q; if (error) throw error; return data; };

function cloudApi(): AdminApi {
  const db = sb();
  return {
    demo: false,
    async me() { const { data } = await db.auth.getUser(); return data.user ? { email: data.user.email || '' } : null; },
    async children() {
      const { data: u } = await db.auth.getUser(); if (!u.user) return [];
      const m = await must(db.from('family_members').select('family_id').eq('user_id', u.user.id));
      if (!m?.length) return [];
      return (await must(db.from('children').select('*').in('family_id', m.map((x: Row) => x.family_id)).order('created_at'))) || [];
    },
    async child(id) { return must(db.from('children').select('*').eq('id', id).single()); },
    async state(id) { const r = await must(db.from('game_states').select('state,updated_at').eq('child_id', id).maybeSingle()); return { ...(r?.state || {}), _updated: r?.updated_at }; },
    async events(id, limit = 30) { return (await must(db.from('events').select('*').eq('child_id', id).neq('type', 'paper').order('created_at', { ascending: false }).limit(limit))) || []; },
    async papers(id) { return (await must(db.from('events').select('*').eq('child_id', id).eq('type', 'paper').order('created_at', { ascending: false }).limit(12))) || []; },
    async addPaper(childId, data) { await must(db.from('events').insert({ child_id: childId, type: 'paper', data })); },
    async drawings(id) { return (await must(db.from('events').select('*').eq('child_id', id).eq('type', 'drawing').order('created_at', { ascending: false }).limit(12))) || []; },
    async ledger(id) { return (await must(db.from('ticket_ledger').select('*').eq('child_id', id).order('created_at', { ascending: false }).limit(200))) || []; },
    async redemptions(ids, pendingOnly = false) {
      if (!ids.length) return [];
      let q = db.from('redemptions').select('*').in('child_id', ids).order('created_at', { ascending: false }).limit(50);
      if (pendingOnly) q = q.eq('status', 'pending');
      return (await must(q)) || [];
    },
    async decide(rid, approve) { await must(db.rpc('decide_redemption', { p_id: rid, p_approve: approve })); },
    async grant(childId, n, reason) { await must(db.from('ticket_ledger').insert({ child_id: childId, delta: n, reason })); if (n > 0 && !/^↩️/.test(reason || '')) kidPing(childId, 'kid-tickets', { n, reason }); },
    async markLedger(rowId, reason) { await must(db.from('ticket_ledger').update({ reason }).eq('id', rowId)); },
    async letters(id) { return (await must(db.from('letters').select('*').eq('child_id', id).order('created_at', { ascending: false }).limit(100))) || []; },
    async reply(letterId, text, nikud) { const r = await must(db.from('letters').update({ reply: text, reply_nikud: nikud, replied_at: new Date().toISOString(), reply_seen: false }).eq('id', letterId).select('child_id')); kidPing(r?.[0]?.child_id, 'kid-letter'); },
    async lifelines(ids, openOnly = false) {
      if (!ids.length) return [];
      let q = db.from('lifelines').select('*').in('child_id', ids).order('created_at', { ascending: false }).limit(50);
      if (openOnly) q = q.eq('status', 'open');
      return (await must(q)) || [];
    },
    async answerLifeline(id, text, nikud) { const r = await must(db.from('lifelines').update({ answer: text, answer_nikud: nikud, status: 'answered', answered_at: new Date().toISOString() }).eq('id', id).select('child_id')); kidPing(r?.[0]?.child_id, 'kid-lifeline'); },
    async riddles(id) { return (await must(db.from('riddles').select('*').eq('child_id', id).order('created_at', { ascending: false }))) || []; },
    async addRiddle(childId, r) { await must(db.from('riddles').insert({ child_id: childId, ...r })); kidPing(childId, 'kid-riddle'); },
    async archiveRiddle(id) { await must(db.from('riddles').update({ status: 'archived' }).eq('id', id)); },
    async saveSettings(childId, settings) { await must(db.from('children').update({ settings: settingsToSave(settings) }).eq('id', childId)); },
    async setGrade(childId, grade) { await must(db.from('children').update({ grade }).eq('id', childId)); },
    async assessments(childId) { return (await must(db.from('child_assessments').select('*').eq('child_id', childId).order('created_at', { ascending: false }).limit(20))) || []; },
    async saveAssessment(childId, a) {
      const row = { child_id: childId, version: a.version, grade: a.grade, status: a.status, answers: a.answers, result: a.result || {}, ...(a.status === 'done' ? { completed_at: new Date().toISOString() } : {}) };
      if (a.id) return must(db.from('child_assessments').update(row).eq('id', a.id).eq('child_id', childId).select().single());
      return must(db.from('child_assessments').insert(row).select().single());
    },
    async deleteAssessments(childId) { await must(db.from('child_assessments').delete().eq('child_id', childId)); },
    live(onChange) {
      const ch = db.channel('admin-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'lifelines' }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'redemptions' }, onChange)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'letters' }, onChange)
        .subscribe();
      return () => { db.removeChannel(ch); };
    },
    async signOut() { await db.auth.signOut(); },
  };
}

function demoApi(): AdminApi {
  const d = () => demoData();
  const gan = (): Row | null => { try { const g = JSON.parse(localStorage.getItem('keepers-gan') || 'null'); return g && g.child ? g : null; } catch { return null; } };
  const upd = (fn: (x: Row) => void) => { const x = demoData(); fn(x); saveDemoData(x); };
  const now = () => new Date().toISOString();
  return {
    demo: true,
    async me() { return { email: 'הדגמה' }; },
    // הדגמה: הילד הרגיל, ואם שיחקו בהדגמת הגן – גם ילד הגן
    async children() { const g = gan(); return [{ ...d().child, grade: d().child.grade || 3, intake: {} }, ...(g ? [{ ...g.child, id: 'gan', grade: 0, intake: { stage: 'gan' } }] : [])]; },
    async child(id) { const g = gan(); return id === 'gan' && g ? { ...g.child, id: 'gan', grade: 0 } : { ...d().child, grade: d().child.grade || 3, intake: {} }; },
    async state(id) { const g = gan(); return id === 'gan' && g ? g.state || {} : d().state; },
    async events(id) { const g = gan(); return id === 'gan' && g ? [...(g.events || [])].reverse().slice(0, 60) : [...d().events].reverse().slice(0, 30); },
    async drawings(id) { const g = gan(); const evs = id === 'gan' && g ? g.events || [] : d().events; return [...evs].filter((e: Row) => e.type === 'drawing').reverse().slice(0, 12); },
    async papers(id) { const g = gan(); const evs = id === 'gan' && g ? g.events || [] : d().events; return [...evs].filter((e: Row) => e.type === 'paper').reverse().slice(0, 12); },
    async addPaper(c, data) {
      const ev = { id: Math.random().toString(36).slice(2), type: 'paper', data, created_at: now() };
      if (c === 'gan') { const g = gan(); if (g) { g.events = [...(g.events || []), ev].slice(-200); localStorage.setItem('keepers-gan', JSON.stringify(g)); } return; }
      upd(x => { x.events.push(ev); x.events = x.events.slice(-200); });
    },
    async ledger() { return [...d().ledger].reverse(); },
    async redemptions(_ids, pendingOnly) { const r = [...d().redemptions].reverse(); return pendingOnly ? r.filter((x: Row) => x.status === 'pending') : r; },
    async decide(id, approve) { upd(x => { const r = x.redemptions.find((y: Row) => y.id === id); if (r && r.status === 'pending') { r.status = approve ? 'approved' : 'declined'; r.decided_at = now(); if (approve) x.ledger.push({ delta: -r.tickets, reason: 'מימוש', created_at: now() }); } }); },
    async grant(_c, n, reason) { upd(x => x.ledger.push({ id: Math.random().toString(36).slice(2), delta: n, reason, created_at: now() })); },
    async markLedger(rowId, reason) { upd(x => { const r = x.ledger.find((y: Row) => y.id === rowId); if (r) r.reason = reason; }); },
    async letters() { return [...d().letters].reverse(); },
    async reply(id, text, nikud) { upd(x => { const l = x.letters.find((y: Row) => y.id === id); if (l) { l.reply = text; l.reply_nikud = nikud; l.replied_at = now(); l.reply_seen = false; } }); },
    async lifelines(_ids, openOnly) { const r = [...d().lifelines].reverse(); return openOnly ? r.filter((x: Row) => x.status === 'open') : r; },
    async answerLifeline(id, text, nikud) { upd(x => { const l = x.lifelines.find((y: Row) => y.id === id); if (l) { l.answer = text; l.answer_nikud = nikud; l.status = 'answered'; l.answered_at = now(); } }); },
    async riddles() { return [...d().riddles].reverse(); },
    async addRiddle(_c, r) { upd(x => x.riddles.push({ id: Math.random().toString(36).slice(2), status: 'active', created_at: now(), ...r })); },
    async archiveRiddle(id) { upd(x => { const r = x.riddles.find((y: Row) => y.id === id); if (r) r.status = 'archived'; }); },
    // הדגמה: השאלונים נשמרים בדפדפן, בנפרד מהמשחק
    async assessments(c) { try { return JSON.parse(localStorage.getItem('keepers-assess-' + c) || '[]'); } catch { return []; } },
    async saveAssessment(c, a) {
      let list: Row[] = []; try { list = JSON.parse(localStorage.getItem('keepers-assess-' + c) || '[]'); } catch {}
      const row = { ...a, child_id: c, id: a.id || Math.random().toString(36).slice(2), created_at: a.created_at || now(), updated_at: now(), ...(a.status === 'done' ? { completed_at: now() } : {}) };
      list = [row, ...list.filter(x => x.id !== row.id)].sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
      localStorage.setItem('keepers-assess-' + c, JSON.stringify(list)); return row;
    },
    async deleteAssessments(c) { localStorage.removeItem('keepers-assess-' + c); },
    async setGrade(c, grade) { if (c !== 'gan') upd(x => { x.child.grade = grade; }); },
    async saveSettings(c, settings) { settings = settingsToSave(settings); if (c === 'gan') { const g = gan(); if (g) { g.child.settings = settings; localStorage.setItem('keepers-gan', JSON.stringify(g)); } return; } upd(x => { x.child.settings = settings; }); },
    live(onChange) { const t = setInterval(onChange, 3000); return () => clearInterval(t); },
    async signOut() {},
  };
}

export const api = (): AdminApi => (DEMO ? demoApi() : cloudApi());

/** ניקוד אוטומטי לטקסט שההורה כותב (דרך השרת) */
export async function vowelize(text: string): Promise<string> {
  try {
    const r = await fetch('/api/nikud', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
    if (!r.ok) return text;
    const j = await r.json();
    return j.nikud || text;
  } catch { return text; }
}

export const fmtTime = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso), diff = (Date.now() - d.getTime()) / 60000;
  if (diff < 1) return 'עכשיו';
  if (diff < 60) return `לפני ${Math.round(diff)} דק׳`;
  if (diff < 60 * 24) return `לפני ${Math.round(diff / 60)} שע׳`;
  return d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }) + ' ' + d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
};

/* 🧩 שאלון שמולא לפני שיש חשבון/ילד במסד (שלב 1 בהרשמה – ההורה לבד).
   נשמר בדפדפן בלבד (לא בחשבון – כדי שהתשובות לא יגיעו למכשיר של הילד), ועובר למסד ברגע שהילד נוצר. */
const PEND_ROWS = 'keepers-assess-pending', PEND_SET = 'keepers-picset-pending';
const readPend = (): Row[] => { try { return JSON.parse(localStorage.getItem(PEND_ROWS) || '[]'); } catch { return []; } };
export type PictureIO = Pick<AdminApi, 'assessments' | 'saveAssessment' | 'deleteAssessments' | 'saveSettings'>;
export const pendingPictureIO: PictureIO = {
  async assessments() { return readPend(); },
  async saveAssessment(_c, a) {
    const now = new Date().toISOString();
    const row: Row = { ...a, id: a.id || 'p' + Math.random().toString(36).slice(2), created_at: a.created_at || now, updated_at: now, ...(a.status === 'done' ? { completed_at: now } : {}) };
    const list = [row, ...readPend().filter(x => x.id !== row.id && !(row.status === 'draft' && x.status === 'draft'))];
    localStorage.setItem(PEND_ROWS, JSON.stringify(list)); return row;
  },
  async deleteAssessments() { localStorage.removeItem(PEND_ROWS); localStorage.removeItem(PEND_SET); },
  // רק מה שנגזר מהשאלון (רמת קריאה, מה לחזק, אורך הפסקה) – יתווסף להגדרות של הילד כשהוא נוצר
  async saveSettings(_c, s) { const keep: Row = {}; for (const k of ['profile', 'diagFocus', 'sessionMin']) if (s[k] != null) keep[k] = s[k]; localStorage.setItem(PEND_SET, JSON.stringify(keep)); },
};
export const hasPendingPicture = () => readPend().length > 0;
/** מעביר את השאלון מהדפדפן לילד שנוצר עכשיו. מחזיר true אם הושלם שאלון. */
export async function flushPendingPicture(childId: string): Promise<boolean> {
  let rows: Row[] = [], set: Row = {};
  try { rows = readPend(); set = JSON.parse(localStorage.getItem(PEND_SET) || '{}'); } catch {}
  if (!rows.length) return false;
  const a = api();
  for (const r of [...rows].reverse()) {
    await a.saveAssessment(childId, { version: r.version, grade: r.grade, status: r.status, answers: r.answers || {}, result: r.result || {} });
  }
  if (Object.keys(set).length) {
    const c = await a.child(childId);
    const st = { ...(c.settings || {}), ...set, profile: { ...(c.intake || {}), ...(c.settings?.profile || {}), ...(set.profile || {}) } };
    await a.saveSettings(childId, st);
  }
  try { localStorage.removeItem(PEND_ROWS); localStorage.removeItem(PEND_SET); } catch {}
  return rows.some(r => r.status === 'done');
}
