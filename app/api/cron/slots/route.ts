import { NextResponse } from 'next/server';
import { sbAdmin } from '@/lib/supabase/server';
import { kidSubs, sendAll, pushConfigured, type Sub } from '@/lib/push-server';
import { nowParts, slotDue, weekState, parentSlotMsg, kidSlotMsg, weekSummaryMsg } from '@/lib/game/plan.js';
import { remindParents } from '@/lib/parentRemind';

/* 📅 תזכורות "הזמן שלנו": הילד וההורה קבעו יחד מתי משחקים (state.plan).
   נקרא כל 10 דקות (GitHub Actions – ראו .github/workflows/play-reminders.yml; Vercel Hobby מאפשר cron רק פעם ביום).
   בטוח לקרוא לו כמה פעמים שרוצים: כל ילד מקבל לכל היותר תזכורת אחת ביום וכל משפחה סיכום אחד בשבוע (נרשם ב־events).
   - בזמן שנקבע (10 דק' לפני עד 50 דק' אחרי), ביום לא עמוס, רק אם עוד לא שיחקו היום:
     להורה – הודעה אחת לכל המשפחה (עם "היעד בסכנה" / "הרצף נשבר" כשזה נכון), ולמכשיר של הילד – אם רשום.
   - מוצאי שבת 19:30–23:00: סיכום שבועי להורה.
   - 📋 ובכל קריאה: תזכורות להורה על מה שהילד מחכה לו (אישורים, תשובות, פרסים) – lib/parentRemind.ts */
const TZ = 'Asia/Jerusalem';
const ilDate = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ });

function streakAlive(state: Record<string, any>) {
  const streak = state?.streak?.count || 0, last = state?.streak?.last ? new Date(state.streak.last) : null;
  const today = ilDate(new Date()), yesterday = ilDate(new Date(Date.now() - 864e5));
  return streak > 1 && !!last && !isNaN(+last) && [today, yesterday].includes(ilDate(new Date(+last + 12 * 36e5))) ? streak : 0;
}

export async function GET(req: Request) {
  if (!pushConfigured()) return NextResponse.json({ ok: false, reason: 'push not configured' });
  const url = new URL(req.url);
  const np = nowParts(new Date(), TZ);
  const admin = sbAdmin();
  const todo = await remindParents(admin, np).catch((e: unknown) => ({ error: String((e as Error)?.message || e) }));
  const { data: states } = await admin.from('game_states').select('child_id,state').not('state->plan', 'is', null);
  const withPlan = (states || []).filter(s => s.state?.plan);
  if (!withPlan.length) return NextResponse.json({ ok: true, kids: 0, at: np, todo });
  const ids = withPlan.map(s => s.child_id as string);
  const since = new Date(Date.now() - 20 * 36e5).toISOString();
  const [{ data: kids }, { data: sentRows }] = await Promise.all([
    admin.from('children').select('id,name,family_id,settings').in('id', ids),
    admin.from('events').select('child_id,type').in('type', ['push_slot', 'push_week']).in('child_id', ids).gte('created_at', since),
  ]);
  const slotSent = new Set((sentRows || []).filter(r => r.type === 'push_slot').map(r => r.child_id));
  const weekSent = new Set((sentRows || []).filter(r => r.type === 'push_week').map(r => r.child_id));
  const fams = new Map<string, { id: string; name: string; state: any; settings: any }[]>();
  for (const k of kids || []) {
    const gs = withPlan.find(s => s.child_id === k.id);
    if (!gs || k.settings?.planRemind === false) continue;
    const list = fams.get(k.family_id) || []; list.push({ id: k.id, name: k.name, state: gs.state, settings: k.settings || {} }); fams.set(k.family_id, list);
  }
  const out: Record<string, unknown> = {};
  const saturdayNight = np.dow === 6 && np.min >= 19 * 60 + 30 && np.min < 23 * 60;
  for (const [familyId, list] of fams) {
    // ⏰ התזכורת בזמן שנקבע
    const due = list.filter(k => !slotSent.has(k.id)).map(k => ({ k, due: slotDue(k.state, np, k.settings.planTimes) })).filter(x => x.due);
    // 📊 סיכום שבועי – פעם אחת למשפחה (נרשם על הילד הראשון)
    const week = saturdayNight && !list.some(k => weekSent.has(k.id)) ? list.map(k => ({ name: k.name, w: weekState(k.state, np) })).filter(x => x.w) : [];
    if (!due.length && !week.length) continue;
    const { data: subs } = await admin.from('push_subscriptions').select('id,endpoint,p256dh,auth').eq('family_id', familyId);
    const parent = (subs || []) as (Sub & { id: number })[];
    const toParent = async (m: { title: string; body: string }, tag: string, childId?: string) => {
      const r = await sendAll(parent, { ...m, url: childId ? `/admin/${childId}` : '/admin', tag });
      const dead = parent.filter(s => r.dead.includes(s.endpoint)).map(s => s.id);
      if (dead.length) await admin.from('push_subscriptions').delete().in('id', dead);
      return r.sent;
    };
    if (due.length) {
      const items = due.map(x => ({ name: x.k.name, due: x.due, streak: streakAlive(x.k.state), f: x.k.settings?.gender === 'f' }));
      const p = parent.length ? await toParent(parentSlotMsg(items), 'slot', due.length === 1 ? due[0].k.id : undefined) : 0;
      const ks = await kidSubs(admin, due.map(x => x.k.id));
      for (const x of due) {
        const mine = ks.filter(s => s.child_id === x.k.id);
        const r = mine.length ? await sendAll(mine, { ...kidSlotMsg(x.due, x.k.settings?.gender === 'f'), url: `/play/${x.k.id}`, tag: 'slot' }) : { sent: 0, dead: [] as string[] };
        const dead = mine.filter(s => r.dead.includes(s.endpoint)).map(s => s.id);
        if (dead.length) await admin.from('events').delete().in('id', dead);
        // נרשם גם כשאין מכשיר – כדי שלא ננסה שוב כל 10 דקות
        await admin.from('events').insert({ child_id: x.k.id, type: 'push_slot', data: { parent: p, kid: r.sent, at: x.due!.anchor.id, time: x.due!.time, week: `${x.due!.week.done}/${x.due!.week.goal}` } });
        out[x.k.id] = { parent: p, kid: r.sent };
      }
    }
    if (week.length) {
      const p = parent.length ? await toParent(weekSummaryMsg(week), 'week') : 0;
      await admin.from('events').insert({ child_id: list[0].id, type: 'push_week', data: { parent: p, week: week.map(x => `${x.name} ${x.w!.done}/${x.w!.goal}`).join(' · ') } });
      out[familyId] = { week: p };
    }
  }
  if (url.searchParams.has('debug')) out._now = np;
  return NextResponse.json({ ok: true, out, todo });
}
