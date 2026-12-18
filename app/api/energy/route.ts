import { NextResponse } from 'next/server';
import { sbServer, sbAdmin, serverConfigured } from '@/lib/supabase/server';
import { sendAll, type Sub } from '@/lib/push-server';
import { meter, summary, familyFor, ENFORCE, loadWallet, canStartAI, logIntent, grantAI, type Tier } from '@/lib/energyServer';
import { balance, offerOf, TIERS, DIANA } from '@/lib/energy.js';
import { gAdult, genderOf } from '@/lib/gender.js';

/* ⚡ אנרגיה
   GET  (הורה)                 → הסיכום המלא
   GET  ?child=<id>            → המכשיר של הילד: רק "אפשר לשחק?"
   GET  ?child=<id>&kind=ai    → אפשר להתחיל שיעור חי עם דיאנה?
   POST {action:'use', child, tier, secs, ref} → דקות שימוש (learn / play / ai)
   POST {action:'ask', child, what?:'ai'} → הילד מבקש מההורה להטעין / עוד שיעורים עם דיאנה (התראה להורה, פעם בשעה לכל היותר)
   POST {action:'buy', pack}   → קנייה: חבילת אנרגיה / מנוי ('plus') / חבילת דיאנה ('d5'...).
                                 עד שמחברים סליקה: רושמים מי לחץ (purchase_intents) ועונים "כרגע הכול בחינם" */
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
    if (child && new URL(req.url).searchParams.get('kind') === 'ai') return NextResponse.json(await canStartAI(admin, fam.familyId, child));
    if (child) {   // המכשיר של הילד: רק "אפשר לשחק?"
      const w = await loadWallet(admin, fam.familyId);
      if (!w) return off();
      return NextResponse.json({ ok: true, canPlay: balance(w) > 0 || !ENFORCE(), empty: balance(w) <= 0, enforced: ENFORCE() });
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
    if (action === 'use' && child) {
      const tier = String(body.tier) as Tier, ref = String(body.ref || '').slice(0, 100);
      if (!TIERS.includes(tier) || !ref.startsWith('u:' + child + ':')) return NextResponse.json({ error: 'bad request' }, { status: 400 });
      return NextResponse.json(await meter(admin, fam.familyId, child, tier, Number(body.secs) || 0, ref));
    }
    if (action === 'ask' && child) {
      const hour = new Date().toISOString().slice(0, 13), ai = body.what === 'ai';
      const { error } = await admin.from('energy_ledger').insert({ family_id: fam.familyId, child_id: child, delta: 0, kind: 'ask', ref: `ask${ai ? '-ai' : ''}:${child}:${hour}`, note: ai ? 'ביקש עוד שיעורים עם דיאנה' : 'ביקש להטעין' });
      if (error) return NextResponse.json({ ok: true, already: true });
      const name = fam.child?.name || 'הילד', G = gAdult(genderOf(fam.child), name);
      const { data: subs } = await admin.from('push_subscriptions').select('id,endpoint,p256dh,auth').eq('family_id', fam.familyId);
      const r = await sendAll((subs || []) as Sub[], ai
        ? { title: G`🎙️ ${name} רוצה עוד שיעורים עם דיאנה`, body: 'אפשר להוסיף שיעורים בעמוד האנרגיה.', url: '/admin/energy#diana', urgent: true, tag: 'energy-ask' }
        : { title: G`⚡ ${name} רוצה לשחק – האנרגיה נגמרה`, body: 'טעינה לוקחת חצי דקה, והמשחק נפתח מיד.', url: '/admin/energy', urgent: true, tag: 'energy-ask' });
      return NextResponse.json({ ok: true, sent: r.sent });
    }
    if (action === 'buy') {
      const offer = offerOf(String(body.pack || ''));
      if (!offer) return NextResponse.json({ error: 'unknown pack' }, { status: 400 });
      // 🧪 בודקים ביקוש: רושמים מי לחץ ועל מה (רואים ב־Supabase ← Table Editor ← purchase_intents)
      const logged = await logIntent(admin, fam.familyId, { id: u.user.id, email: u.user.email }, offer);
      // 💳 כשמחברים ספק סליקה (PAY_PROVIDER): כאן יוצרים דף תשלום ומחזירים { url }. עד אז – הכול בחינם.
      // דיאנה נחסמת גם עכשיו → נותנים את החבילה במתנה (רק כשכמעט נגמר – שלא יצברו בלחיצות)
      if (offer.kind === 'diana' && offer.secs && !ENFORCE()) {
        const w = await loadWallet(admin, fam.familyId);
        if (w && (w.ai_secs || 0) < DIANA.lessonMin * 60) {
          const g = await grantAI(admin, fam.familyId, offer.secs, `gift-ai:${Date.now()}`, `${offer.title} – במתנה (תקופת הרצה)`);
          if (g === 'ok') return NextResponse.json({ ok: false, reason: 'free-now', granted: true, logged });
        } else if (w) return NextResponse.json({ ok: false, reason: 'free-now', still: true, logged });
      }
      return NextResponse.json({ ok: false, reason: 'free-now', logged });
    }
    return NextResponse.json({ error: 'unknown action' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ ok: true, off: true, error: String((e as Error).message || e) });
  }
}
