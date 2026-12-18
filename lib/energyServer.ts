import type { SupabaseClient } from '@supabase/supabase-js';
import { newWallet, refresh, charge, chargeAI, balance, costOf, buildSummary, AI_MIN_PER_DAY, DIANA } from '@/lib/energy.js';

/* ⚡ הארנק בשרת (מפתח השירות). כל שינוי ביתרה עובר כאן – הדפדפן לא יכול לשנות אותה.
   אם טבלאות האנרגיה עוד לא נוצרו (0003_energy.sql) – הכול מחזיר null והמשחק ממשיך כרגיל. */
type Row = Record<string, any>;
export type Wallet = { free: number; paid: number; ai_secs: number; ai_trial?: number; period: string; anchor: number; week?: string | null; kids: number; plan: string | null; version?: number };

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
    if (!e2) await admin.from('energy_ledger').insert([
      { family_id: familyId, delta: w.free, kind: 'grant', ref: 'grant:' + w.period + '|' + w.week, note: 'אנרגיה חינם לשבוע' },
      { family_id: familyId, delta: 0, secs: w.ai_secs, kind: 'grant_ai', ref: 'trial_ai', note: `${DIANA.trialLessons} שיעורים עם דיאנה במתנה` },
    ]);
    return e2 ? loadWallet(admin, familyId, today) : { ...w, version: 0 };
  }
  const w: Wallet = { free: data.free, paid: data.paid, ai_secs: data.ai_secs || 0, ai_trial: data.ai_trial || 0, period: data.period, anchor: data.anchor, week: data.week, kids: data.kids, plan: data.plan, version: data.version };
  const r = refresh(w, today, kids);
  if (r.key || r.trial || r.w.kids !== w.kids) {
    const ok = await save(admin, familyId, w, r.w);
    if (!ok) return loadWallet(admin, familyId, today);
    if (r.trial) await admin.from('energy_ledger').insert({ family_id: familyId, delta: 0, secs: r.trial, kind: 'grant_ai', ref: 'trial_ai', note: `${DIANA.trialLessons} שיעורים עם דיאנה במתנה` });
    if (r.key && (r.reset || r.grant)) await admin.from('energy_ledger').insert([
      ...(r.reset ? [{ family_id: familyId, delta: -r.reset, kind: 'expire', ref: 'expire:' + r.key, note: 'מה שלא נוצל' }] : []),
      ...(r.grant ? [{ family_id: familyId, delta: r.grant, kind: 'grant', ref: 'grant:' + r.key, note: r.w.plan ? 'אנרגיה חינם לשבוע + מנוי' : 'אנרגיה חינם לשבוע' }] : []),
    ]);
    return { ...r.w, version: (w.version || 0) + 1 };
  }
  return w;
}

/** שמירה בטוחה: רק אם אף מכשיר אחר לא שינה בינתיים (version) */
async function save(admin: SupabaseClient, familyId: string, old: Wallet, next: Wallet) {
  const { data } = await admin.from('family_wallets')
    .update({ free: next.free, paid: next.paid, ai_secs: next.ai_secs || 0, ai_trial: next.ai_trial || 0, period: next.period, anchor: next.anchor, week: next.week, kids: next.kids, plan: next.plan, version: (old.version || 0) + 1, updated_at: new Date().toISOString() })
    .eq('family_id', familyId).eq('version', old.version || 0).select('family_id');
  return !!(data && data.length);
}

export type SpendResult = { ok: boolean; reason?: 'empty' | 'cap' | 'off'; already?: boolean; empty?: boolean; balance?: number; enforced?: boolean };
export type Tier = 'learn' | 'play' | 'ai';

/** דקות שימוש: tier – learn/play/ai, secs – כמה שניות פעילות (עד 3 דקות בבת אחת). חד־פעמי לפי ref.
 *  נגמר? רושמים את הדקות (delta 0) ומחזירים empty – המשחק מחליט מתי לעצור (בסוף מה שהתחילו). */
export async function meter(admin: SupabaseClient, familyId: string, childId: string, tier: Tier, secs: number, ref: string, today = todayIL()): Promise<SpendResult> {
  const sec = Math.max(0, Math.min(180, Math.round(secs || 0)));
  const kind = 'use_' + tier, cost = costOf(tier, sec);
  for (let i = 0; i < 4; i++) {
    const w = await loadWallet(admin, familyId, today);
    if (!w) return { ok: true, reason: 'off' };
    const { data: seen } = await admin.from('energy_ledger').select('id').eq('family_id', familyId).eq('ref', ref).limit(1);
    if (seen && seen.length) return { ok: true, already: true, balance: balance(w), empty: balance(w) <= 0, enforced: ENFORCE() };
    if (tier === 'ai') {   // 🎙️ דיאנה – מיתרת דיאנה בלבד (בשניות). אין יתרה (תקופת הרצה) – רק רושמים
      const a = chargeAI(w, sec);
      if (a.ok && !(await save(admin, familyId, w, a.w))) continue;
      await admin.from('energy_ledger').insert({ family_id: familyId, child_id: childId, delta: a.ok ? -sec : 0, kind, secs: sec, ref });
      return { ok: true, balance: balance(w), empty: balance(w) <= 0, enforced: ENFORCE() };
    }
    const c = charge(w, cost);
    if (!c.ok || !cost) {
      await admin.from('energy_ledger').insert({ family_id: familyId, child_id: childId, delta: 0, kind, secs: sec, ref });
      return { ok: true, balance: balance(w), empty: balance(w) <= 0, enforced: ENFORCE() };
    }
    if (!(await save(admin, familyId, w, c.w))) continue;   // מכשיר אחר עדכן באותו רגע – מנסים שוב
    const { error } = await admin.from('energy_ledger').insert({ family_id: familyId, child_id: childId, delta: -cost, kind, secs: sec, ref });
    if (error && error.code === '23505') { await refund(admin, familyId, cost); return { ok: true, already: true, enforced: ENFORCE() }; }
    return { ok: true, balance: balance(c.w), empty: balance(c.w) <= 0, enforced: ENFORCE() };
  }
  return { ok: true, reason: 'off' };   // לא הצלחנו לעדכן – לא עוצרים ילד בגלל זה
}

/** אפשר להתחיל שיעור חי? תקרה יומית לילד, ויתרת דיאנה לדקה אחת לפחות (דיאנה תמיד בתשלום – גם בתקופת ההרצה) */
export async function canStartAI(admin: SupabaseClient, familyId: string, childId: string, today = todayIL()): Promise<SpendResult> {
  const w = await loadWallet(admin, familyId, today);
  if (!w) return { ok: true, reason: 'off' };
  const { data } = await admin.from('energy_ledger').select('secs').eq('family_id', familyId).eq('child_id', childId).eq('kind', 'use_ai').gte('created_at', today + 'T00:00:00+02:00');
  const secs = (data || []).reduce((s, r) => s + (r.secs || 0), 0);
  if (secs >= AI_MIN_PER_DAY * 60) return { ok: false, reason: 'cap', balance: balance(w), enforced: ENFORCE() };
  if ((w.ai_secs || 0) < 60) return { ok: false, reason: 'empty', balance: balance(w), enforced: true };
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

/** קניית דקות דיאנה (אחרי תשלום). secs – שניות. חד־פעמי לפי ref. */
export async function grantAI(admin: SupabaseClient, familyId: string, secs: number, ref: string, note: string) {
  const { error } = await admin.from('energy_ledger').insert({ family_id: familyId, delta: 0, secs, kind: 'buy_ai', ref, note });
  if (error) return error.code === '23505' ? 'already' : missing(error) ? 'off' : 'error';
  for (let i = 0; i < 4; i++) {
    const w = await loadWallet(admin, familyId); if (!w) return 'off';
    if (await save(admin, familyId, w, { ...w, ai_secs: (w.ai_secs || 0) + secs })) return 'ok';
  }
  return 'error';
}

/** 🧪 "מי רוצה לקנות": כל לחיצה על קנייה נרשמת (purchase_intents). לא נוגעים ביתרה. */
export async function logIntent(admin: SupabaseClient, familyId: string, user: { id: string; email?: string | null }, offer: { id: string; kind: string; title: string; price: number }) {
  const { error } = await admin.from('purchase_intents').insert({ family_id: familyId, user_id: user.id, email: user.email || null, offer: offer.id, kind: offer.kind, title: offer.title, price_ils: offer.price });
  return error ? (missing(error) ? 'off' : 'error') : 'ok';
}

/** כל מה שההורה צריך לראות */
export async function summary(admin: SupabaseClient, familyId: string) {
  const today = todayIL();
  const w = await loadWallet(admin, familyId, today);
  if (!w) return null;
  const since = new Date(Math.min(Date.now() - 14 * 864e5, Date.parse(w.period + 'T00:00:00+02:00'))).toISOString();
  const [{ data: rows }, { data: kids }] = await Promise.all([
    admin.from('energy_ledger').select('delta,kind,child_id,secs,note,created_at').eq('family_id', familyId).gte('created_at', since).order('created_at', { ascending: false }).limit(5000),
    admin.from('children').select('id,name').eq('family_id', familyId).order('created_at'),
  ]);
  return buildSummary(w, rows || [], kids || [], today, ENFORCE());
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
