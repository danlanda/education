'use client';
/* ⚡ אנרגיה – צד הדפדפן. בענן: דרך /api/energy (השרת הוא היחיד שמשנה יתרה).
   בהדגמה: ארנק בדפדפן (keepers-energy), אותם כללים בדיוק – כדי שאפשר יהיה לראות ולבדוק הכול.
   בהדגמה לא חוסמים, אלא אם הדליקו energyEnforce=1 (לבדיקות). */
import { newWallet, refresh, charge, balance, daysLeft, daysToRefill, periodEnd, COSTS, PACKS, PLAN, LOW_DAYS, ENGLISH_PER_DAY, dayRef } from '@/lib/energy.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;
export type EnergySummary = {
  free: number; paid: number; balance: number; period: string; periodEnd: string; refillIn: number; daysLeft: number;
  low: boolean; empty: boolean; enforced: boolean; plan: string | null; kids: number;
  usage: { id: string; name: string; day: number; english: number }[];
  history: { delta: number; kind: string; child_id?: string | null; note: string; created_at: string }[];
  packs: typeof PACKS; planOffer: typeof PLAN; costs: typeof COSTS; demo?: boolean;
};
export type Check = { ok: boolean; reason?: string; canPlay?: boolean; enforced?: boolean };

const KEY = 'keepers-energy';
const todayIL = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
const demoEnforced = () => { try { return localStorage.getItem('energyEnforce') === '1'; } catch { return false; } };
const demoKids = () => { try { return 1 + (localStorage.getItem('keepers-gan') ? 1 : 0); } catch { return 1; } };

type Demo = { w: Row; ledger: Row[] };
function demoLoad(): Demo {
  const today = todayIL(), kids = demoKids();
  let d: Demo | null = null;
  try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
  if (!d || !d.w) {
    const w = newWallet(today, kids);
    d = { w, ledger: [{ delta: w.free, kind: 'grant', ref: 'grant:' + w.period, note: 'אנרגיה חינם לחודש', created_at: new Date().toISOString() }] };
  } else {
    const r = refresh(d.w, today, kids);
    if (r.grant) {
      if (r.reset) d.ledger.push({ delta: -r.reset, kind: 'expire', ref: 'expire:' + d.w.period, note: 'החינם של החודש הקודם', created_at: new Date().toISOString() });
      d.ledger.push({ delta: r.grant, kind: 'grant', ref: 'grant:' + r.w.period, note: 'אנרגיה חינם לחודש', created_at: new Date().toISOString() });
    }
    d.w = r.w;
  }
  demoSave(d);
  return d;
}
function demoSave(d: Demo) { try { d.ledger = d.ledger.slice(-300); localStorage.setItem(KEY, JSON.stringify(d)); } catch {} }
function demoSpend(childId: string, kind: keyof typeof COSTS, ref: string): Check {
  const d = demoLoad();
  if (d.ledger.some(r => r.ref === ref)) return { ok: true };
  const c = charge(d.w, COSTS[kind].cost);
  const at = new Date().toISOString();
  if (!c.ok) {
    if (demoEnforced()) return { ok: false, reason: 'empty' };
    d.ledger.push({ delta: 0, kind: kind === 'english' ? 'free_use_english' : 'free_use', child_id: childId, ref, note: COSTS[kind].label + ' (האנרגיה נגמרה – עוד לא נגבה)', created_at: at });
  } else {
    d.w = c.w;
    d.ledger.push({ delta: -COSTS[kind].cost, kind, child_id: childId, ref, note: COSTS[kind].label, created_at: at });
  }
  demoSave(d);
  return { ok: true };
}

const post = (body: Row) => fetch('/api/energy', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json().catch(() => ({})));
const getJ = (q: string) => fetch('/api/energy' + q, { cache: 'no-store', signal: AbortSignal.timeout(5000) }).then(r => r.json().catch(() => ({})));

/** המכשיר של הילד: אפשר לפתוח יום משחק חדש? (שגיאה/איטיות → כן. לעולם לא נועלים בגלל תקלה) */
export async function canPlayToday(childId: string, cloud: boolean): Promise<Check> {
  if (!cloud) {
    const d = demoLoad();
    const paid = d.ledger.some(r => r.ref === dayRef(childId, todayIL()));
    return { ok: true, canPlay: paid || balance(d.w) > 0 || !demoEnforced(), enforced: demoEnforced() };
  }
  try { const j = await getJ('?child=' + encodeURIComponent(childId)); return { ok: true, canPlay: j.canPlay !== false, enforced: !!j.enforced }; }
  catch { return { ok: true, canPlay: true }; }
}

/** מה שהמשחק מקבל (opts.energy) */
export function energyHost(childId: string, cloud: boolean) {
  return {
    childId: cloud ? childId : '',
    day() { if (cloud) post({ action: 'day', child: childId }).catch(() => {}); else demoSpend(childId, 'day', dayRef(childId, todayIL())); },
    async check(kind: 'english'): Promise<Check> {
      if (!cloud) {
        const d = demoLoad(), today = todayIL();
        const n = d.ledger.filter(r => r.child_id === childId && /english/.test(r.kind) && r.created_at.slice(0, 10) >= today).length;
        if (n >= ENGLISH_PER_DAY) return { ok: false, reason: 'cap' };
        if (demoEnforced() && balance(d.w) <= 0) return { ok: false, reason: 'empty' };
        return { ok: true };
      }
      try { const j = await getJ('?child=' + encodeURIComponent(childId) + '&kind=' + kind); return { ok: j.ok !== false, reason: j.reason }; }
      catch { return { ok: true }; }
    },
    spend(kind: 'english', ref: string) { if (cloud) post({ action: kind, child: childId, ref }).catch(() => {}); else demoSpend(childId, kind, ref); },
    async ask() { if (cloud) await post({ action: 'ask', child: childId }); else { const d = demoLoad(); d.ledger.push({ delta: 0, kind: 'ask', child_id: childId, ref: 'ask:' + Date.now(), note: 'ביקש להטעין', created_at: new Date().toISOString() }); demoSave(d); } },
  };
}

/** להורה: כל הנתונים. null = האנרגיה עוד לא מופעלת (לא הריצו את 0003_energy.sql) */
export async function energySummary(cloud: boolean, kids: Row[] = []): Promise<EnergySummary | null> {
  if (cloud) {
    try { const j = await getJ(''); return j && !j.off && typeof j.balance === 'number' ? j as EnergySummary : null; } catch { return null; }
  }
  const d = demoLoad(), today = todayIL(), w = d.w;
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const recent = d.ledger.filter(r => r.created_at >= since && r.delta < 0 && (r.kind === 'day' || r.kind === 'english'));
  const spent = -recent.reduce((s, r) => s + r.delta, 0);
  const first = recent.reduce((m, r) => Math.min(m, Date.parse(r.created_at)), Date.now());
  const days = Math.max(1, Math.min(14, Math.ceil((Date.now() - first) / 864e5)));
  const left = daysLeft(w, spent ? (spent / days) * 14 : null);
  const inPeriod = d.ledger.filter(r => r.created_at.slice(0, 10) >= w.period);
  return {
    free: w.free, paid: w.paid, balance: balance(w), period: w.period, periodEnd: periodEnd(w.period), refillIn: daysToRefill(w, today),
    daysLeft: left, low: left <= LOW_DAYS, empty: balance(w) <= 0, enforced: demoEnforced(), plan: w.plan || null, kids: w.kids,
    usage: kids.map(k => ({ id: k.id, name: k.name, day: inPeriod.filter(r => r.child_id === k.id && (r.kind === 'day' || r.kind === 'free_use')).length, english: inPeriod.filter(r => r.child_id === k.id && /english/.test(r.kind)).length })),
    history: [...inPeriod].reverse().slice(0, 30) as EnergySummary['history'], packs: PACKS, planOffer: PLAN, costs: COSTS, demo: true,
  };
}

/** טעינה. בענן – דף התשלום של חברת הסליקה (כשתחובר). בהדגמה – נטען מיד, כדי לראות איך זה מרגיש */
export async function buyPack(packId: string, cloud: boolean): Promise<{ ok: boolean; url?: string; reason?: string }> {
  const pack = PACKS.find(p => p.id === packId);
  if (!pack) return { ok: false, reason: 'unknown' };
  if (cloud) {
    try { const j = await post({ action: 'buy', pack: packId }); return j.url ? { ok: true, url: j.url } : { ok: false, reason: j.reason || 'error' }; }
    catch { return { ok: false, reason: 'net' }; }
  }
  const d = demoLoad();
  d.w = { ...d.w, paid: d.w.paid + pack.energy };
  d.ledger.push({ delta: pack.energy, kind: 'buy', ref: 'demo-buy:' + Date.now(), note: `${pack.title} (הדגמה)`, created_at: new Date().toISOString() });
  demoSave(d);
  return { ok: true };
}
