import type { SupabaseClient } from '@supabase/supabase-js';
import { newWallet, refresh, charge, balance, daysLeft, daysToRefill, periodEnd, COSTS, ENGLISH_PER_DAY, PACKS, PLAN, LOW_DAYS } from '@/lib/energy.js';

/* ⚡ הארנק בשרת (מפתח השירות). כל שינוי ביתרה עובר כאן – הדפדפן לא יכול לשנות אותה.
   אם טבלאות האנרגיה עוד לא נוצרו (0003_energy.sql) – הכול מחזיר null והמשחק ממשיך כרגיל. */
type Row = Record<string, any>;
export type Wallet = { free: number; paid: number; period: string; anchor: number; kids: number; plan: string | null; version?: number };

/** חוסמים רק אחרי שחיברו חברת סליקה (PAY_PROVIDER). עד אז – סופרים ומציגים, לא עוצרים. */
export const ENFORCE = () => !!process.env.PAY_PROVIDER;

const TZ = 'Asia/Jerusalem';
export const todayIL = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: TZ });
const missing = (e: Row | null) => !!e && (e.code === '42P01' || e.code === 'PGRST205' || /does not exist|schema cache/i.test(e.message || ''));

/** הארנק של המשפחה – נוצר בפעם הראשונה, ומתחדש בתחילת כל תקופה חודשית */
export async function loadWallet(admin: SupabaseClient, familyId: string, today = todayIL()): Promise<Wallet | null> {
  const { data, error } = await admin.from('family_wallets').select('*').eq('family_id', familyId).maybeSingle();
  if (missing(error)) return null;
  if (error) throw error;
  const { count } = await admin.from('children').select('id', { count: 'exact', head: true }).eq('family_id', familyId);
  const kids = Math.max(1, count || 1);
  if (!data) {
    const w = newWallet(today, kids);
    const { error: e2 } = await admin.from('family_wallets').insert({ family_id: familyId, ...w });
    if (e2 && e2.code !== '23505') throw e2;   // נוצר במקביל במכשיר אחר – בסדר
    if (!e2) await admin.from('energy_ledger').insert({ family_id: familyId, delta: w.free, kind: 'grant', ref: 'grant:' + w.period, note: 'אנרגיה חינם לחודש' });
    return e2 ? loadWallet(admin, familyId, today) : { ...w, version: 0 };
  }
  const w: Wallet = { free: data.free, paid: data.paid, period: data.period, anchor: data.anchor, kids: data.kids, plan: data.plan, version: data.version };
  const r = refresh(w, today, kids);
  if (r.grant || r.w.kids !== w.kids) {
    const ok = await save(admin, familyId, w, r.w);
    if (!ok) return loadWallet(admin, familyId, today);
    if (r.grant) await admin.from('energy_ledger').insert([
      ...(r.reset ? [{ family_id: familyId, delta: -r.reset, kind: 'expire', ref: 'expire:' + w.period, note: 'החינם של החודש הקודם' }] : []),
      { family_id: familyId, delta: r.grant, kind: 'grant', ref: 'grant:' + r.w.period, note: r.w.plan ? 'אנרגיה מהמנוי' : 'אנרגיה חינם לחודש' },
    ]);
    return { ...r.w, version: (w.version || 0) + 1 };
  }
  return w;
}

/** שמירה בטוחה: רק אם אף מכשיר אחר לא שינה בינתיים (version) */
async function save(admin: SupabaseClient, familyId: string, old: Wallet, next: Wallet) {
  const { data } = await admin.from('family_wallets')
    .update({ free: next.free, paid: next.paid, period: next.period, anchor: next.anchor, kids: next.kids, plan: next.plan, version: (old.version || 0) + 1, updated_at: new Date().toISOString() })
    .eq('family_id', familyId).eq('version', old.version || 0).select('family_id');
  return !!(data && data.length);
}

export type SpendResult = { ok: boolean; reason?: 'empty' | 'cap' | 'off'; already?: boolean; balance?: number; enforced?: boolean };

/** גבייה חד־פעמית (ref). day – יום משחק; english – שיעור. */
export async function spend(admin: SupabaseClient, familyId: string, childId: string, kind: keyof typeof COSTS, ref: string, today = todayIL()): Promise<SpendResult> {
  const cost = COSTS[kind].cost;
  for (let i = 0; i < 4; i++) {
    const w = await loadWallet(admin, familyId, today);
    if (!w) return { ok: true, reason: 'off' };
    const { data: seen } = await admin.from('energy_ledger').select('id').eq('family_id', familyId).eq('ref', ref).limit(1);
    if (seen && seen.length) return { ok: true, already: true, balance: balance(w), enforced: ENFORCE() };
    const c = charge(w, cost);
    if (!c.ok) {
      if (ENFORCE()) return { ok: false, reason: 'empty', balance: balance(w), enforced: true };
      // עוד אין סליקה – לא עוצרים, רק רושמים שהשתמשו
      await admin.from('energy_ledger').insert({ family_id: familyId, child_id: childId, delta: 0, kind: kind === 'english' ? 'free_use_english' : 'free_use', ref, note: COSTS[kind].label + ' (האנרגיה נגמרה – עוד לא נגבה)' });
      return { ok: true, balance: balance(w), enforced: false };
    }
    if (!(await save(admin, familyId, w, c.w))) continue;   // מכשיר אחר עדכן באותו רגע – מנסים שוב
    const { error } = await admin.from('energy_ledger').insert({ family_id: familyId, child_id: childId, delta: -cost, kind, ref, note: COSTS[kind].label });
    if (error && error.code === '23505') {   // נגבה במקביל – מחזירים
      await refund(admin, familyId, cost);
      return { ok: true, already: true, balance: balance(w), enforced: ENFORCE() };
    }
    return { ok: true, balance: balance(c.w), enforced: ENFORCE() };
  }
  return { ok: true, reason: 'off' };   // לא הצלחנו לעדכן – לא עוצרים ילד בגלל זה
}

/** אפשר להתחיל? (לפני שיעור עם המורה) – תקרה יומית לילד, ויתרה אם כבר גובים */
export async function canStart(admin: SupabaseClient, familyId: string, childId: string, kind: keyof typeof COSTS, today = todayIL()): Promise<SpendResult> {
  const w = await loadWallet(admin, familyId, today);
  if (!w) return { ok: true, reason: 'off' };
  if (kind === 'english') {
    const { count } = await admin.from('energy_ledger').select('id', { count: 'exact', head: true }).eq('family_id', familyId).eq('child_id', childId).in('kind', ['english', 'free_use_english']).gte('created_at', today + 'T00:00:00+02:00');
    if ((count || 0) >= ENGLISH_PER_DAY) return { ok: false, reason: 'cap', balance: balance(w), enforced: ENFORCE() };
  }
  if (ENFORCE() && balance(w) <= 0) return { ok: false, reason: 'empty', balance: balance(w), enforced: true };
  return { ok: true, balance: balance(w), enforced: ENFORCE() };
}

async function refund(admin: SupabaseClient, familyId: string, n: number) {
  for (let i = 0; i < 4; i++) {
    const w = await loadWallet(admin, familyId); if (!w) return;
    if (await save(admin, familyId, w, { ...w, paid: w.paid + n })) return;
  }
}

/** הוספת אנרגיה (קנייה / בונוס). חד־פעמי לפי ref. */
export async function grant(admin: SupabaseClient, familyId: string, n: number, kind: 'buy' | 'bonus' | 'refund', ref: string, note: string, childId?: string) {
  const { error } = await admin.from('energy_ledger').insert({ family_id: familyId, child_id: childId || null, delta: n, kind, ref, note });
  if (error) return error.code === '23505' ? 'already' : missing(error) ? 'off' : 'error';
  for (let i = 0; i < 4; i++) {
    const w = await loadWallet(admin, familyId); if (!w) return 'off';
    if (await save(admin, familyId, w, { ...w, paid: w.paid + n })) return 'ok';
  }
  return 'error';
}

/** כל מה שההורה צריך לראות */
export async function summary(admin: SupabaseClient, familyId: string) {
  const today = todayIL();
  const w = await loadWallet(admin, familyId, today);
  if (!w) return null;
  const since14 = new Date(Date.now() - 14 * 864e5).toISOString();
  const [{ data: recent }, { data: period }, { data: kids }] = await Promise.all([
    admin.from('energy_ledger').select('delta,kind,created_at').eq('family_id', familyId).gte('created_at', since14).lt('delta', 0).in('kind', ['day', 'english']),
    admin.from('energy_ledger').select('delta,kind,child_id,note,created_at').eq('family_id', familyId).gte('created_at', w.period + 'T00:00:00+02:00').order('created_at', { ascending: false }).limit(200),
    admin.from('children').select('id,name').eq('family_id', familyId),
  ]);
  const spent14 = -(recent || []).reduce((s, r) => s + r.delta, 0);
  const firstUse = (recent || []).reduce((m, r) => Math.min(m, Date.parse(r.created_at)), Date.now());
  const days = Math.max(1, Math.min(14, Math.ceil((Date.now() - firstUse) / 864e5)));
  const usage: Record<string, { day: number; english: number }> = {};
  for (const r of period || []) if (r.child_id && ['day', 'english', 'free_use', 'free_use_english'].includes(r.kind)) {
    const u = (usage[r.child_id] ||= { day: 0, english: 0 });
    if (r.kind === 'day' || r.kind === 'free_use') u.day++; else u.english++;
  }
  const left = daysLeft(w, spent14 ? (spent14 / days) * 14 : null);
  return {
    free: w.free, paid: w.paid, balance: balance(w), period: w.period, periodEnd: periodEnd(w.period), refillIn: daysToRefill(w, today),
    daysLeft: left, low: left <= LOW_DAYS, empty: balance(w) <= 0, enforced: ENFORCE(), plan: w.plan, kids: w.kids,
    usage: (kids || []).map(k => ({ id: k.id, name: k.name, ...(usage[k.id] || { day: 0, english: 0 }) })),
    history: (period || []).slice(0, 30), packs: PACKS, planOffer: PLAN, costs: COSTS,
  };
}

/** המשפחה של ההורה המחובר (ואם ביקשו ילד – לוודא שהוא במשפחה) */
export async function familyFor(userDb: SupabaseClient, childId?: string | null): Promise<{ familyId: string; child?: Row } | null> {
  if (childId) {
    const { data } = await userDb.from('children').select('id,name,family_id,settings').eq('id', childId).maybeSingle();
    return data ? { familyId: data.family_id, child: data } : null;
  }
  const { data: u } = await userDb.auth.getUser();
  if (!u.user) return null;
  const { data } = await userDb.from('family_members').select('family_id').eq('user_id', u.user.id).limit(1);
  return data && data.length ? { familyId: data[0].family_id } : null;
}
