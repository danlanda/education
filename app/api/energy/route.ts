import { NextResponse } from 'next/server';
import { sbServer, sbAdmin, serverConfigured } from '@/lib/supabase/server';
import { sendAll, type Sub } from '@/lib/push-server';
import { spend, summary, familyFor, todayIL, ENFORCE, loadWallet, canStart } from '@/lib/energyServer';
import { dayRef, balance, PACKS } from '@/lib/energy.js';
import { gAdult, genderOf } from '@/lib/gender.js';

/* ⚡ אנרגיה
   GET  ?child=<id>            → מצב הארנק (להורה: הכול; לילד: רק האם אפשר לשחק היום)
   POST {action:'day', child}  → יום משחק (נגבה פעם אחת ביום לילד, במשימה הראשונה)
   POST {action:'ask', child}  → הילד מבקש מההורה להטעין (התראה להורה, פעם בשעה לכל היותר)
   POST {action:'buy', pack}   → קנייה (ייפתח אחרי חיבור חברת סליקה) */
const off = () => NextResponse.json({ ok: true, off: true });

export async function GET(req: Request) {
  if (!serverConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY) return off();
  const db = await sbServer();
  const { data: u } = await db.auth.getUser();
  if (!u.user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  const child = new URL(req.url).searchParams.get('child');
  const fam = await familyFor(db, child);
  if (!fam) return NextResponse.json({ error: 'not allowed' }, { status: 403 });
  const admin = sbAdmin();
  try {
    if (child && new URL(req.url).searchParams.get('kind') === 'english') return NextResponse.json(await canStart(admin, fam.familyId, child, 'english'));
    if (child) {   // המכשיר של הילד: רק "אפשר לשחק?"
      const w = await loadWallet(admin, fam.familyId);
      if (!w) return off();
      const { data: paid } = await admin.from('energy_ledger').select('id').eq('family_id', fam.familyId).eq('ref', dayRef(child, todayIL())).limit(1);
      const today = !!(paid && paid.length);
      return NextResponse.json({ ok: true, canPlay: today || balance(w) > 0 || !ENFORCE(), paidToday: today, empty: balance(w) <= 0, enforced: ENFORCE() });
    }
    const s = await summary(admin, fam.familyId);
    return s ? NextResponse.json({ ok: true, ...s }) : off();
  } catch (e) {
    return NextResponse.json({ ok: true, off: true, error: String((e as Error).message || e) });   // לא עוצרים משחק בגלל תקלה
  }
}

export async function POST(req: Request) {
  if (!serverConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY) return off();
  const db = await sbServer();
  const { data: u } = await db.auth.getUser();
  if (!u.user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || ''), child = body.child ? String(body.child) : null;
  const fam = await familyFor(db, child);
  if (!fam) return NextResponse.json({ error: 'not allowed' }, { status: 403 });
  const admin = sbAdmin();
  try {
    if (action === 'day' && child) {
      const r = await spend(admin, fam.familyId, child, 'day', dayRef(child, todayIL()));
      return NextResponse.json(r);
    }
    if (action === 'english' && child) {   // שיעור אמיתי הסתיים
      const ref = String(body.ref || '').slice(0, 80);
      if (!ref.startsWith('en:' + child + ':')) return NextResponse.json({ error: 'bad ref' }, { status: 400 });
      return NextResponse.json(await spend(admin, fam.familyId, child, 'english', ref));
    }
    if (action === 'ask' && child) {
      const hour = new Date().toISOString().slice(0, 13);
      const { error } = await admin.from('energy_ledger').insert({ family_id: fam.familyId, child_id: child, delta: 0, kind: 'ask', ref: `ask:${child}:${hour}`, note: 'ביקש להטעין' });
      if (error) return NextResponse.json({ ok: true, already: true });
      const name = fam.child?.name || 'הילד', G = gAdult(genderOf(fam.child), name);
      const { data: subs } = await admin.from('push_subscriptions').select('id,endpoint,p256dh,auth').eq('family_id', fam.familyId);
      const r = await sendAll((subs || []) as Sub[], { title: G`⚡ ${name} רוצה לשחק – האנרגיה נגמרה`, body: 'טעינה לוקחת חצי דקה, והמשחק נפתח מיד.', url: '/admin/energy', urgent: true, tag: 'energy-ask' });
      return NextResponse.json({ ok: true, sent: r.sent });
    }
    if (action === 'buy') {
      const pack = PACKS.find(p => p.id === body.pack);
      if (!pack) return NextResponse.json({ error: 'unknown pack' }, { status: 400 });
      // 💳 כאן מתחבר ספק הסליקה (יוצרים דף תשלום ומחזירים את הכתובת). עד אז – לא זמין.
      return NextResponse.json({ ok: false, reason: 'payments-not-connected' }, { status: 501 });
    }
    return NextResponse.json({ error: 'unknown action' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ ok: true, off: true, error: String((e as Error).message || e) });
  }
}
