'use client';
/* נתונים לאזור ההורים – גרסת ענן (Supabase) וגרסת הדגמה (דפדפן) */
import { DEMO, sb } from '@/lib/supabase/client';
import { demoData, saveDemoData } from '@/lib/game/store.js';
import { settingsToSave, settingsOf } from '@/lib/game/content.js';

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
  /** מחליף את כל ההגדרות (רק כשיש בידינו את ההגדרות הטריות – למשל מיד אחרי child()) */
  saveSettings(childId: string, settings: Row): Promise<void>;
  /** 🩹 משנה רק את המפתחות שההורה שינה: קורא את ההגדרות העדכניות של הילד ממש לפני הכתיבה,
   *  כך שמה שהילד שמר בינתיים מהמשחק (פרסים מ"העסקה שלנו", שעת "הזמן שלנו"...) לא נמחק. מחזיר את ההגדרות המאוחדות */
  patchSettings(childId: string, set: Row, del: string[]): Promise<Row>;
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
    async patchSettings(childId, set, del) {
      const r = await must(db.from('children').select('settings').eq('id', childId).single());
      const n: Row = { ...(r?.settings || {}), ...set }; for (const k of del) delete n[k];
      const out = settingsToSave(n);
      await must(db.from('children').update({ settings: out }).eq('id', childId));
      return out;
    },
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
  /* הדגמה: הילד הרגיל ב-'keepers-demo', וילד הגן (אם שיחקו בהדגמת הגן) ב-'keepers-gan' – לכל אחד הנתונים שלו */
  const GAN = 'keepers-gan', NIK = /[\u0591-\u05C7]/g;
  const ganRaw = (): Row | null => { try { const g = JSON.parse(localStorage.getItem(GAN) || 'null'); return g && g.child ? g : null; } catch { return null; } };
  const isGan = (id?: string) => id === 'gan' && !!ganRaw();
  const read = (id?: string): Row => {
    if (!isGan(id)) return demoData();
    const g = ganRaw() as Row;
    return { ...g, state: g.state || {}, ledger: g.ledger || [], redemptions: g.redemptions || [], letters: g.letters || [], lifelines: g.lifelines || [], events: g.events || [], riddles: g.riddles || [] };
  };
  const upd = (id: string | undefined, fn: (x: Row) => void) => {
    if (isGan(id)) { const g = read(id); fn(g); localStorage.setItem(GAN, JSON.stringify(g)); return; }
    const x = demoData(); fn(x); saveDemoData(x);
  };
  const ids = () => [demoData().child.id || 'demo', ...(ganRaw() ? ['gan'] : [])];
  const idOf = (id: string) => (id === 'gan' && ganRaw() ? 'gan' : demoData().child.id || 'demo');
  /** כל השורות של אוסף מסוים, מכל הילדים המבוקשים (עם child_id – כמו בענן) */
  const rowsOf = (coll: string, want: string[]) => [...new Set(want.map(idOf))].flatMap(id => [...(read(id)[coll] || [])].reverse().map((r: Row) => ({ ...r, child_id: id })));
  /** מוצא שורה לפי id אצל אחד הילדים ומעדכן אותה */
  const updRow = (coll: string, rowId: unknown, fn: (r: Row, x: Row) => void) => {
    if (rowId == null) return;
    for (const id of ids()) { if (!(read(id)[coll] || []).some((y: Row) => y.id === rowId)) continue; upd(id, x => { const r = (x[coll] || []).find((y: Row) => y.id === rowId); if (r) fn(r, x); }); return; }
  };
  const nm = (c: Row) => ({ ...c, name: String(c.name || '').replace(NIK, '') });
  const lastAt = (evs: Row[]) => (evs.length ? evs[evs.length - 1].created_at : undefined);
  const now = () => new Date().toISOString();
  const rid = () => Math.random().toString(36).slice(2);
  return {
    demo: true,
    async me() { return { email: 'הדגמה' }; },
    async children() { const g = ganRaw(), d = demoData(); return [nm({ ...d.child, grade: d.child.grade || 3, intake: {} }), ...(g ? [nm({ ...g.child, id: 'gan', grade: 0, intake: { stage: 'gan' } })] : [])]; },
    async child(id) { const g = ganRaw(), d = demoData(); return id === 'gan' && g ? nm({ ...g.child, id: 'gan', grade: 0 }) : nm({ ...d.child, grade: d.child.grade || 3, intake: {} }); },
    async state(id) { const x = read(idOf(id)); return { ...(x.state || {}), _updated: lastAt(x.events || []) }; },
    async events(id) { return [...(read(idOf(id)).events || [])].reverse().slice(0, isGan(id) ? 60 : 40); },
    async drawings(id) { return [...(read(idOf(id)).events || [])].filter((e: Row) => e.type === 'drawing').reverse().slice(0, 12); },
    async papers(id) { return [...(read(idOf(id)).events || [])].filter((e: Row) => e.type === 'paper').reverse().slice(0, 12); },
    async addPaper(c, data) { upd(idOf(c), x => { x.events = [...(x.events || []), { id: rid(), type: 'paper', data, created_at: now() }].slice(-200); }); },
    async ledger(id) { return [...(read(idOf(id)).ledger || [])].reverse(); },
    async redemptions(want, pendingOnly) { const r = rowsOf('redemptions', want); return pendingOnly ? r.filter((x: Row) => x.status === 'pending') : r; },
    async decide(id, approve) { updRow('redemptions', id, (r, x) => { if (r.status !== 'pending') return; r.status = approve ? 'approved' : 'declined'; r.decided_at = now(); if (approve) x.ledger.push({ id: rid(), delta: -r.tickets, reason: 'מימוש', created_at: now() }); }); },
    async grant(c, n, reason) { upd(idOf(c), x => x.ledger.push({ id: rid(), delta: n, reason, created_at: now() })); },
    async markLedger(rowId, reason) { updRow('ledger', rowId, r => { r.reason = reason; }); },
    async letters(id) { return [...(read(idOf(id)).letters || [])].reverse(); },
    async reply(id, text, nikud) { updRow('letters', id, l => { l.reply = text; l.reply_nikud = nikud; l.replied_at = now(); l.reply_seen = false; }); },
    async lifelines(want, openOnly) { const r = rowsOf('lifelines', want); return openOnly ? r.filter((x: Row) => x.status === 'open') : r; },
    async answerLifeline(id, text, nikud) { updRow('lifelines', id, l => { l.answer = text; l.answer_nikud = nikud; l.status = 'answered'; l.answered_at = now(); }); },
    async riddles(id) { return [...(read(idOf(id)).riddles || [])].reverse(); },
    async addRiddle(c, r) { upd(idOf(c), x => { x.riddles = [...(x.riddles || []), { id: rid(), status: 'active', created_at: now(), ...r }]; }); },
    async archiveRiddle(id) { updRow('riddles', id, r => { r.status = 'archived'; }); },
    // הדגמה: השאלונים נשמרים בדפדפן, בנפרד מהמשחק
    async assessments(c) { try { return JSON.parse(localStorage.getItem('keepers-assess-' + c) || '[]'); } catch { return []; } },
    async saveAssessment(c, a) {
      let list: Row[] = []; try { list = JSON.parse(localStorage.getItem('keepers-assess-' + c) || '[]'); } catch {}
      const row = { ...a, child_id: c, id: a.id || rid(), created_at: a.created_at || now(), updated_at: now(), ...(a.status === 'done' ? { completed_at: now() } : {}) };
      list = [row, ...list.filter(x => x.id !== row.id)].sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
      localStorage.setItem('keepers-assess-' + c, JSON.stringify(list)); return row;
    },
    async deleteAssessments(c) { localStorage.removeItem('keepers-assess-' + c); },
    async setGrade(c, grade) { if (c !== 'gan') upd(c, x => { x.child.grade = grade; }); },
    async saveSettings(c, settings) { settings = settingsToSave(settings); upd(idOf(c), x => { x.child.settings = settings; }); },
    async patchSettings(c, set, del) {
      let out: Row = {};
      upd(idOf(c), x => { const n: Row = { ...(x.child.settings || {}), ...set }; for (const k of del) delete n[k]; out = settingsToSave(n); x.child.settings = out; });
      return out;
    },
    live(onChange) { const t = setInterval(onChange, 3000); return () => clearInterval(t); },
    async signOut() {},
  };
}

export const api = (): AdminApi => (DEMO ? demoApi() : cloudApi());

/** מה ההורה שינה: מפתחות שערכם השתנה (set), ומפתחות שנמחקו (del) */
export function settingsDiff(base: Row, next: Row): { set: Row; del: string[] } {
  const set: Row = {}, del: string[] = [];
  for (const k of Object.keys(next)) if (next[k] !== undefined && JSON.stringify(next[k]) !== JSON.stringify(base[k])) set[k] = next[k];
  for (const k of Object.keys(base)) if (base[k] !== undefined && (!(k in next) || next[k] === undefined)) del.push(k);
  return { set, del };
}
let lastSaveAt = 0;
/** נשמר משהו בשניות האחרונות? (כדי שהרענון החי לא ידרוס את מה שרק עכשיו נשמר) */
export const savedRecently = (ms = 4000) => Date.now() - lastSaveAt < ms;
/** 💾 שמירת הגדרות מאזור ההורים: base – ההגדרות שמהן ההורה התחיל, next – אחרי השינוי.
 *  נכתב רק מה ששונה, על גבי ההגדרות העדכניות של הילד (שקוראים מחדש ממש לפני הכתיבה). מחזיר את ההגדרות המלאות אחרי השמירה */
export async function saveSettingsFrom(childId: string, base: Row, next: Row, a: Pick<AdminApi, 'patchSettings'> = api()): Promise<Row> {
  lastSaveAt = Date.now();
  const { set, del } = settingsDiff(base || {}, next || {});
  const out = await a.patchSettings(childId, set, del);
  lastSaveAt = Date.now();
  return settingsOf(out);
}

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
    await a.patchSettings(childId, { ...set, profile: { ...(c.intake || {}), ...(c.settings?.profile || {}), ...(set.profile || {}) } }, []);   // רק השינוי – בלי לדרוס מה שהמשחק כתב
  }
  try { localStorage.removeItem(PEND_ROWS); localStorage.removeItem(PEND_SET); } catch {}
  return rows.some(r => r.status === 'done');
}
