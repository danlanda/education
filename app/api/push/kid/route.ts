import { NextResponse } from 'next/server';
import { sbServer, sbAdmin, serverConfigured } from '@/lib/supabase/server';

/* רושם את המכשיר של הילד לתזכורות (POST) או מבטל (DELETE).
   מכשיר שנרשם כמכשיר של ילד מוסר מרשימת ההתראות של ההורים – כדי שהילד לא יקבל הודעות של ההורה. */
async function guard(req: Request) {
  if (!serverConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY) return { err: NextResponse.json({ error: 'not configured' }, { status: 503 }) };
  const db = await sbServer();
  const { data } = await db.auth.getUser();
  if (!data.user) return { err: NextResponse.json({ error: 'not signed in' }, { status: 401 }) };
  const body = await req.json().catch(() => ({}));
  // ההרשאות של ההורה: רואה את הילד רק אם הוא במשפחה שלו
  const { data: child } = await db.from('children').select('id').eq('id', body.childId || '').maybeSingle();
  if (!child) return { err: NextResponse.json({ error: 'not allowed' }, { status: 403 }) };
  return { body, childId: child.id as string };
}

export async function POST(req: Request) {
  const g = await guard(req);
  if (g.err) return g.err;
  const sub = g.body.sub;
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return NextResponse.json({ error: 'bad subscription' }, { status: 400 });
  const admin = sbAdmin();
  await admin.from('events').delete().eq('type', 'push_sub').eq('data->>endpoint', sub.endpoint);
  await admin.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
  const { error } = await admin.from('events').insert({ child_id: g.childId, type: 'push_sub', data: { endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth } });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const g = await guard(req);
  if (g.err) return g.err;
  if (g.body.endpoint) await sbAdmin().from('events').delete().eq('type', 'push_sub').eq('child_id', g.childId).eq('data->>endpoint', g.body.endpoint);
  return NextResponse.json({ ok: true });
}
