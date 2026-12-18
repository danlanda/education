'use client';
/* ⚡ אנרגיה – צד הדפדפן. בענן: דרך /api/energy (השרת הוא היחיד שמשנה יתרה).
   בהדגמה: ארנק בדפדפן (keepers-energy), אותם כללים בדיוק – כדי שאפשר יהיה לראות ולבדוק הכול.
   בהדגמה לא חוסמים, אלא אם הדליקו energyEnforce=1 (לבדיקות). */
import { newWallet, refresh, charge, balance, costOf, buildSummary, PACKS, PLAN, RATES, AI_MIN_PER_DAY } from '@/lib/energy.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;
export type Tier = keyof typeof RATES;
export type EnergySummary = {
  free: number; paid: number; balance: number; minutes: number; weekly: number; period: string; periodEnd: string; weekEnd: string; refillIn: number; daysLeft: number;
  low: boolean; empty: boolean; enforced: boolean; plan: string | null; kids: number;
  usage: { id: string; name: string; learn: number; play: number; ai: number; energy: number }[];
  history: { delta: number; kind: string; child_id?: string | null; note: string; created_at: string; secs?: number }[];
  packs: typeof PACKS; planOffer: typeof PLAN; rates: typeof RATES; demo?: boolean;
};
export type Check = { ok: boolean; reason?: string; canPlay?: boolean; enforced?: boolean; empty?: boolean };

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
    d = { w, ledger: [{ delta: w.free, kind: 'grant', ref: 'grant:' + w.period + '|' + w.week, note: 'אנרגיה חינם לשבוע', created_at: new Date().toISOString() }] };
  } else {
    const r = refresh(d.w, today, kids);
    if (r.key) {
      if (r.reset) d.ledger.push({ delta: -r.reset, kind: 'expire', ref: 'expire:' + r.key, note: 'מה שלא נוצל', created_at: new Date().toISOString() });
      if (r.grant) d.ledger.push({ delta: r.grant, kind: 'grant', ref: 'grant:' + r.key, note: 'אנרגיה חינם לשבוע', created_at: new Date().toISOString() });
    }
    d.w = r.w;
  }
  demoSave(d);
  return d;
}
function demoSave(d: Demo) { try { d.ledger = d.ledger.slice(-300); localStorage.setItem(KEY, JSON.stringify(d)); } catch {} }
function demoMeter(childId: string, tier: Tier, secs: number, ref: string): Check {
  const d = demoLoad(), sec = Math.max(0, Math.min(180, Math.round(secs)));
  if (d.ledger.some(r => r.ref === ref)) return { ok: true, empty: balance(d.w) <= 0, enforced: demoEnforced() };
  const cost = costOf(tier, sec), c = charge(d.w, cost), at = new Date().toISOString();
  if (c.ok && cost) d.w = c.w;
  d.ledger.push({ delta: c.ok ? -cost : 0, kind: 'use_' + tier, child_id: childId, secs: sec, ref, created_at: at });
  demoSave(d);
  return { ok: true, empty: balance(d.w) <= 0, enforced: demoEnforced() };
}

const post = (body: Row) => fetch('/api/energy', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json().catch(() => ({})));
const getJ = (q: string) => fetch('/api/energy' + q, { cache: 'no-store', signal: AbortSignal.timeout(5000) }).then(r => r.json().catch(() => ({})));

/** המכשיר של הילד: אפשר להתחיל לשחק? (שגיאה/איטיות → כן. לעולם לא נועלים בגלל תקלה) */
export async function canPlayToday(childId: string, cloud: boolean): Promise<Check> {
  if (!cloud) { const d = demoLoad(); return { ok: true, canPlay: balance(d.w) > 0 || !demoEnforced(), enforced: demoEnforced() }; }
  try { const j = await getJ('?child=' + encodeURIComponent(childId)); return { ok: true, canPlay: j.canPlay !== false, enforced: !!j.enforced }; }
  catch { return { ok: true, canPlay: true }; }
}

export type EnergyHost = ReturnType<typeof energyHost>;
/** מה שהמשחק מקבל (opts.energy): מדווח דקות שימוש, בודק לפני שיעור חי, מבקש מההורה להטעין */
export function energyHost(childId: string, cloud: boolean) {
  const sid = Math.random().toString(36).slice(2, 9);
  let n = 0;
  return {
    childId: cloud ? childId : '',
    /** נקרא כשנגמר והגיע הזמן לעצור (המשחק כבר סיים את מה שהתחיל) */
    onEmpty: () => {},
    async use(tier: Tier, secs: number): Promise<Check> {
      const ref = `u:${childId}:${sid}:${n++}`;
      if (!cloud) return demoMeter(childId, tier, secs, ref);
      try { const j = await post({ action: 'use', child: childId, tier, secs, ref }); return { ok: true, empty: !!j.empty, enforced: !!j.enforced }; }
      catch { return { ok: true }; }
    },
    async checkAI(): Promise<Check> {
      if (!cloud) {
        const d = demoLoad(), today = new Date().toDateString();
        const secs = d.ledger.filter(r => r.child_id === childId && r.kind === 'use_ai' && new Date(r.created_at).toDateString() === today).reduce((s, r) => s + (r.secs || 0), 0);
        if (secs >= AI_MIN_PER_DAY * 60) return { ok: false, reason: 'cap' };
        if (demoEnforced() && balance(d.w) < RATES.ai.rate) return { ok: false, reason: 'empty' };
        return { ok: true };
      }
      try { const j = await getJ('?child=' + encodeURIComponent(childId) + '&kind=ai'); return { ok: j.ok !== false, reason: j.reason }; }
      catch { return { ok: true }; }
    },
    async ask() { if (cloud) await post({ action: 'ask', child: childId }); else { const d = demoLoad(); d.ledger.push({ delta: 0, kind: 'ask', child_id: childId, ref: 'ask:' + Date.now(), note: 'ביקש להטעין', created_at: new Date().toISOString() }); demoSave(d); } },
  };
}

/** להורה: כל הנתונים. null = האנרגיה עוד לא מופעלת (לא הריצו את 0003_energy.sql) */
export async function energySummary(cloud: boolean, kids: Row[] = []): Promise<EnergySummary | null> {
  if (cloud) {
    try { const j = await getJ(''); return j && !j.off && typeof j.balance === 'number' ? j as EnergySummary : null; } catch { return null; }
  }
  const d = demoLoad();
  return { ...buildSummary(d.w, d.ledger, kids.map(k => ({ id: k.id, name: k.name })), todayIL(), demoEnforced()), demo: true } as EnergySummary;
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
