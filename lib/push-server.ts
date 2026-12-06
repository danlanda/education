import * as webpush from 'web-push';
import type { SupabaseClient } from '@supabase/supabase-js';

/* שליחת התראות מהשרת. ההרשמות של הילדים נשמרות כשורה ביומן הפעילות (events, type='push_sub'),
   כדי שלא נצטרך טבלה חדשה ושההרשמה לא תידרס כשההורה שומר הגדרות. */
export type Msg = { title: string; body: string; url: string; urgent?: boolean; tag?: string };
export type Sub = { endpoint: string; p256dh: string; auth: string };

export const pushConfigured = () => !!(process.env.VAPID_PRIVATE_KEY && process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);

function vapid() {
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'https://education-eight-topaz.vercel.app', process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
}

/** שולח לכל המכשירים; מחזיר כמה הצליחו ואת אלה שכבר לא רשומים (למחיקה) */
export async function sendAll(subs: Sub[], msg: Msg) {
  vapid();
  const payload = JSON.stringify({ ...msg, tag: msg.tag || 'k-' + Date.now() });
  let sent = 0; const dead: string[] = [];
  await Promise.all(subs.map(async s => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3600, urgency: msg.urgent ? 'high' : 'normal' });
      sent++;
    } catch (e: unknown) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) dead.push(s.endpoint);
    }
  }));
  return { sent, dead };
}

/** המכשירים של ילד אחד (או של כמה ילדים) */
export async function kidSubs(admin: SupabaseClient, childIds: string[]) {
  if (!childIds.length) return [] as (Sub & { child_id: string; id: number })[];
  const { data } = await admin.from('events').select('id,child_id,data').eq('type', 'push_sub').in('child_id', childIds);
  return (data || []).filter(r => r.data?.endpoint).map(r => ({ id: r.id, child_id: r.child_id, endpoint: r.data.endpoint, p256dh: r.data.p256dh, auth: r.data.auth }));
}

export async function sendToKid(admin: SupabaseClient, childId: string, msg: Msg) {
  const subs = await kidSubs(admin, [childId]);
  const r = await sendAll(subs, msg);
  const dead = subs.filter(s => r.dead.includes(s.endpoint)).map(s => s.id);
  if (dead.length) await admin.from('events').delete().in('id', dead);
  return r.sent;
}
