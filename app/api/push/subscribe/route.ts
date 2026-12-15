import { NextResponse } from 'next/server';
import { sbServer, sbAdmin, serverConfigured } from '@/lib/supabase/server';

/* שומר את הטלפון של ההורה כדי לשלוח אליו התראות */
export async function POST(req: Request) {
  if (!serverConfigured) return NextResponse.json({ error: 'not configured' }, { status: 503 });
  const db = await sbServer();
  const { data } = await db.auth.getUser();
  if (!data.user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  const sub = await req.json();
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return NextResponse.json({ error: 'bad subscription' }, { status: 400 });
  const { data: m } = await db.from('family_members').select('family_id').eq('user_id', data.user.id).limit(1);
  if (!m?.length) return NextResponse.json({ error: 'no family' }, { status: 400 });
  const { error } = await db.from('push_subscriptions').upsert(
    { user_id: data.user.id, family_id: m[0].family_id, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth },
    { onConflict: 'endpoint' },
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // אם המכשיר היה רשום קודם כמכשיר של ילד – עכשיו הוא של ההורה
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) await sbAdmin().from('events').delete().eq('type', 'push_sub').eq('data->>endpoint', sub.endpoint);
  return NextResponse.json({ ok: true });
}

/** כמה טלפונים של הורים במשפחה רשומים להתראות (כדי לבקש מההורה לחבר טלפון – ולדעת מתי זה הצליח) */
export async function GET() {
  if (!serverConfigured) return NextResponse.json({ count: -1 });
  const db = await sbServer();
  const { data } = await db.auth.getUser();
  if (!data.user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  const { data: m } = await db.from('family_members').select('family_id').eq('user_id', data.user.id).limit(1);
  if (!m?.length) return NextResponse.json({ count: 0 });
  const q = process.env.SUPABASE_SERVICE_ROLE_KEY ? sbAdmin() : db;
  const { count } = await q.from('push_subscriptions').select('id', { count: 'exact', head: true }).eq('family_id', m[0].family_id);
  return NextResponse.json({ count: count || 0 }, { headers: { 'cache-control': 'no-store' } });
}
