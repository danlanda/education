import { NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { sbServer, sbAdmin, serverConfigured } from '@/lib/supabase/server';
import { sendToKid } from '@/lib/push-server';
import { grant, todayIL } from '@/lib/energyServer';
import { BONUS } from '@/lib/energy.js';
import { gAdult, femKid, genderOf } from '@/lib/gender.js';

/* שולח התראה לטלפונים של ההורים במשפחה */
const INSTANT = new Set(['lifeline', 'test']);
type Msg = { title: string; body: string; url: string; urgent?: boolean };

function message(kind: string, name: string, childId: string, d: Record<string, unknown>, g: 'm' | 'f' = 'm'): Msg | null {
  const base = `/admin/${childId}`;
  const G = gAdult(g, name);   // 👧 בת – בלשון נקבה (רק הטקסט הקבוע; מה שהילד כתב לא משתנה)
  switch (kind) {
    case 'lifeline': return { title: G`📞 ${name} מבקש עזרה!`, body: String(d.question || 'לחץ כדי לענות'), url: `${base}?tab=lifeline`, urgent: true };
    case 'drawing': return { title: G`🎨 ${name} צייר לך ציור!`, body: 'אפשר לראות אותו באזור ההורים', url: base };
    case 'used': return d.kind === 'reward'
      ? { title: G`🎁 ${name} קנה פרס: ${d.title || ''}`, body: G`ב־${d.tickets} כרטיסים. זה מחכה ברשימת "מה אני חייב".`, url: `${base}?tab=rewards`, urgent: true }
      : { title: G`🎟️ ${name} השתמש ב־${d.tickets} כרטיסים`, body: G`${d.kind === 'football' ? `⚽ ${d.cards} קלפי כדורגל` : `📺 ${d.minutes} דקות מסך`}. הכרטיסים כבר ירדו.`, url: `${base}?tab=rewards`, urgent: true };
    case 'redeem': return { title: G`🎟️ ${name} רוצה לממש ${d.tickets} כרטיסים`, body: G`${d.minutes} דקות מסך – לאשר?`, url: `${base}?tab=rewards`, urgent: true };
    case 'goal': return { title: G`🎯 ${name} השלים את משימת היום!`, body: G('כל הכבוד לו 👏'), url: base };
    case 'letter': return { title: G`✉️ ${name} כתב מכתב`, body: String(d.text || ''), url: `${base}?tab=letters` };
    case 'lab_new': return { title: G`🧪 ${name} רוצה לעשות איתך ניסוי!`, body: G`"${d.title || ''}" – צריך: ${String(d.need || '').slice(0, 120)}`, url: base };
    case 'lab': return { title: G`🔬 ${name} סיים איתך ניסוי!`, body: G`"${d.title || ''}"${d.report ? G` – הוא כתב: ${String(d.report).slice(0, 140)}` : ''} – לאשר ולתת לו פרס?`, url: base };
    case 'exp_video': return { title: G`🎬 ${name} רוצה לראות סרטון של ניסוי`, body: G`"${d.title || ''}" – הסרטון מחכה לאישור שלך באזור ההורים`, url: base };
    case 'paper': return { title: G`📄 ${name} סיים משימת דף!`, body: G`"${d.title || ''}" – צלמו את הדף והעלו אותו${d.writes ? ' (ובדקו את הכתיבה)' : ''} כדי שיקבל פרס`, url: base };
    case 'paper_up': return { title: G`🖼️ ${name} העלה דף חדש לתערוכה`, body: G`"${d.title || ''}"${d.fix ? ` – מילים לתיקון: ${String(d.fix).slice(0, 120)}` : ''}`, url: base };
    case 'joint': return { title: G`🤝 ${name} סיים איתך משימה משותפת!`, body: G`"${d.title || ''}" – לאשר ולתת לו פרס?`, url: base };
    case 'times-ready': return { title: G`🏆 ${name} מוכן למבדק לוח הכפל!`, body: G`לפי המשחק הוא יודע את כל הלוח (${d.known || 45}/45). בדוק אותו בעל פה – עבר? תן לו 40 כרטיסים באזור ההורים.`, url: base, urgent: true };
    case 'english': return { title: G`🎙️ ${name} סיים שיעור אנגלית עם המורה`, body: [d.words ? `מילים חדשות: ${String(d.words).slice(0, 120)}` : '', d.good ? `הלך טוב: ${String(d.good).slice(0, 120)}` : ''].filter(Boolean).join(' · ') || G('כל הכבוד לו 👏'), url: base };
    case 'plan_set': return { title: G`📅 ${name} קבע איתך זמן משחק`, body: G`${d.e || ''} ${d.at || ''} (${d.time || ''}) · ${d.goal || ''} ימים בשבוע, ${d.mins || ''} דקות.${d.busy ? ` ימים עמוסים: ${d.busy}.` : ''} נזכיר לך בזמן הזה – רק אם עוד לא שיחק.`, url: base };
    case 'plan_goal': return { title: G`🏆 ${name} עמד ביעד השבועי!`, body: G`${d.done || ''} ימים מתוך ${d.goal || ''} – בדיוק כמו שקבעתם יחד. הוא קיבל בונוס כרטיסים 🎟️`, url: base };
    case 'riddle': return { title: G`🧩 ${name} פתר את החידה!`, body: G`התשובה שלו: ${d.answer || ''}`, url: `${base}?tab=riddles` };
    default: return null;
  }
}

/* הודעות לטלפון של הילד – כשההורה עונה, שולח חידה או מאשר */
function kidMessage(kind: string, helper: string, d: Record<string, unknown>): Msg | null {
  const url = '/play/' + String(d.childId || '');
  const f = /אִמָּא|סַבְתָּא|אמא|סבתא/.test(helper);   // אמא/סבתא – בלשון נקבה
  const ana = f ? 'עָנְתָה' : 'עָנָה', shalach = f ? 'שָׁלְחָה' : 'שָׁלַח';
  switch (kind) {
    case 'kid-lifeline': return { title: `📞 ${helper} ${ana} לְךָ!`, body: 'הַתְּשׁוּבָה מְחַכָּה בַּמִּשְׂחָק', url, urgent: true };
    case 'kid-letter': return { title: `✉️ ${helper} ${ana} לַמִּכְתָּב שֶׁלְּךָ`, body: 'הִכָּנֵס לִקְרֹא אוֹתוֹ', url };
    case 'kid-riddle': return { title: `🧩 חִידָה חֲדָשָׁה מִ${helper}!`, body: 'מִי שֶׁפּוֹתֵר מְקַבֵּל פְּרָס 🎟️', url };
    case 'kid-tickets': return { title: `🎁 ${helper} ${shalach} לְךָ ${d.n || ''} כַּרְטִיסִים!`, body: String(d.reason || 'כׇּל הַכָּבוֹד!'), url };
    case 'kid-test': return { title: '🔔 הַהַתְרָאוֹת עוֹבְדוֹת!', body: 'מֵעַכְשָׁו יוּבַל יְסַפֵּר לְךָ כְּשֶׁיֵּשׁ מַשֶּׁהוּ חָדָשׁ', url };
    default: return null;
  }
}

export async function POST(req: Request) {
  if (!serverConfigured || !process.env.VAPID_PRIVATE_KEY || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ ok: false, reason: 'push not configured' });
  }
  const db = await sbServer();
  const { data: u } = await db.auth.getUser();
  if (!u.user) return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  const { childId, kind, data = {} } = await req.json().catch(() => ({}));

  if (String(kind).startsWith('kid-')) {
    const { data: child } = await db.from('children').select('id,settings').eq('id', childId || '').maybeSingle();
    if (!child) return NextResponse.json({ error: 'not allowed' }, { status: 403 });
    const helper = String(child.settings?.helperName || 'אַבָּא');
    const m0 = kidMessage(String(kind), helper, { ...data, childId: child.id });
    const m = m0 && genderOf(child) === 'f' ? { ...m0, title: femKid(m0.title), body: femKid(m0.body) } : m0;   // 👧 לבת
    if (!m) return NextResponse.json({ error: 'unknown kind' }, { status: 400 });
    const sent = await sendToKid(sbAdmin(), child.id, { ...m, tag: String(kind) });
    return NextResponse.json({ ok: true, sent });
  }

  let familyId: string, msg: Msg | null;
  if (kind === 'test') {
    const { data: m } = await db.from('family_members').select('family_id').eq('user_id', u.user.id).limit(1);
    if (!m?.length) return NextResponse.json({ error: 'no family' }, { status: 400 });
    familyId = m[0].family_id;
    msg = { title: '🔔 ההתראות עובדות!', body: 'מעכשיו תקבל כאן הודעות מהמשחק', url: '/admin' };
  } else {
    // בודקים שהילד שייך למשפחה של המשתמש (ההרשאות של ההורה)
    const { data: child } = await db.from('children').select('name,family_id,settings').eq('id', childId).maybeSingle();
    if (!child) return NextResponse.json({ error: 'not allowed' }, { status: 403 });
    familyId = child.family_id;
    msg = message(String(kind), child.name, childId, data, genderOf(child) as 'm' | 'f');
    // ⚡ עמדו ביעד השבועי → אנרגיה במתנה (פעם אחת בשבוע לילד)
    if (kind === 'plan_goal' && process.env.SUPABASE_SERVICE_ROLE_KEY && BONUS.weekGoal > 0) {
      const t = new Date(todayIL() + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - t.getUTCDay());
      await grant(sbAdmin(), child.family_id, BONUS.weekGoal, 'bonus', `wk:${childId}:${t.toISOString().slice(0, 10)}`, `בונוס: ${child.name} עמד ביעד השבועי`, childId).catch(() => null);
    }
  }
  if (!msg) return NextResponse.json({ error: 'unknown kind' }, { status: 400 });
  /* 🤫 פחות רעש להורים: התראה מיידית רק כשהילד תקוע עכשיו ("טלפון לאבא") או בבדיקה.
     כל השאר (אישורים, מכתבים, פרסים, "לידיעה") מחכה בכרטיס "היום" באזור ההורים,
     ותזכורת אחת לכל היותר ביום יוצאת בערב (lib/parentTodo.js · /api/cron/slots) */
  if (!INSTANT.has(String(kind))) return NextResponse.json({ ok: true, sent: 0, quiet: true });

  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'https://shomrei-hazman.vercel.app', process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const admin = sbAdmin();
  const { data: subs } = await admin.from('push_subscriptions').select('id,endpoint,p256dh,auth').eq('family_id', familyId);
  const payload = JSON.stringify({ ...msg, tag: kind + '-' + Date.now() });
  let sent = 0;
  await Promise.all((subs || []).map(async s => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 600, urgency: msg!.urgent ? 'high' : 'normal' });
      sent++;
    } catch (e: unknown) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from('push_subscriptions').delete().eq('id', s.id); // טלפון שכבר לא רשום
    }
  }));
  return NextResponse.json({ ok: true, sent });
}
