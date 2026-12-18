import type { SupabaseClient } from '@supabase/supabase-js';
import { sendAll, type Sub } from '@/lib/push-server';
import { todoItems, pickReminder, goodTime } from '@/lib/parentTodo.js';
import { ENFORCE, loadWallet } from '@/lib/energyServer';
import { balance, daysLeft, freeWeekly, toMin as eMin, LOW_DAYS, LOW_MIN } from '@/lib/energy.js';
import { weekState, timeOf, toMin } from '@/lib/game/plan.js';
import { CHALLENGE_REASON } from '@/lib/game/times.js';
import { genderOf } from '@/lib/gender.js';

/* 📋 תזכורות להורה על מה שהילד מחכה לו (lib/parentTodo.js מחליט מה ומתי).
   נקרא מ־/api/cron/slots כל 10 דקות. היומן נשמר בשורה אחת לכל ילד ב־events (type='parent_todo'):
   data.log = { key: { first, n, last } } – מתי ראינו לראשונה, כמה תזכורות יצאו ומתי האחרונה; data.day – היום שבו יצאה תזכורת "רגילה".
   ההורה יכול לכבות לכל ילד בהגדרות (settings.parentRemind === false). */
type Row = Record<string, any>;
type NP = { iso: string; dow: number; min: number };

export async function remindParents(admin: SupabaseClient, np: NP, now = Date.now()) {
  const { data: subsAll } = await admin.from('push_subscriptions').select('id,family_id,endpoint,p256dh,auth');
  const famIds = [...new Set((subsAll || []).map(s => s.family_id as string))];
  if (!famIds.length) return {};
  const { data: kidsAll } = await admin.from('children').select('id,name,family_id,grade,settings,created_at').in('family_id', famIds);
  const kids = (kidsAll || []).filter(k => k.settings?.parentRemind !== false);
  if (!kids.length) return {};
  const ids = kids.map(k => k.id as string), week = new Date(now - 7 * 864e5).toISOString();
  const [{ data: states }, { data: ll }, { data: reds }, { data: letters }, { data: ledger }, { data: logs }] = await Promise.all([
    admin.from('game_states').select('child_id,state').in('child_id', ids),
    admin.from('lifelines').select('id,child_id,status,created_at').in('child_id', ids).eq('status', 'open').gte('created_at', new Date(now - 864e5).toISOString()),
    admin.from('redemptions').select('id,child_id,status,tickets,created_at').in('child_id', ids).eq('status', 'pending').gte('created_at', week),
    admin.from('letters').select('id,child_id,reply,created_at').in('child_id', ids).is('reply', null).gte('created_at', week),
    Promise.all(['🎁%', '⚽%', CHALLENGE_REASON + '%'].map(pre => admin.from('ticket_ledger').select('id,child_id,reason,created_at').in('child_id', ids).like('reason', pre).limit(500)))
      .then(rs => ({ data: rs.flatMap(r => r.data || []) })),
    admin.from('events').select('id,child_id,data').eq('type', 'parent_todo').in('child_id', ids),
  ]);
  const out: Record<string, unknown> = {};
  for (const fam of famIds) {
    const fk = kids.filter(k => k.family_id === fam); if (!fk.length) continue;
    const items: Row[] = [], slots: Row[] = [], log: Row = {}, owner: Record<string, string> = {};
    let sentToday = false;
    for (const k of fk) {
      const st = (states || []).find(s => s.child_id === k.id)?.state || {};
      const mine = todoItems({ child: k, state: st, reds: reds || [], ledger: (ledger || []).filter(r => r.child_id === k.id), letters: letters || [], lifelines: ll || [] }, now);
      mine.forEach((x: Row) => { items.push(x); owner[x.key] = k.id; });
      const L = (logs || []).find(r => r.child_id === k.id)?.data || {};
      Object.assign(log, L.log || {}); if (L.day === np.iso) sentToday = true;
      // הזמן שהילד קבע לשחק היום (אם עוד לא שיחק) – "לפני שגור משחק ב־17:00"
      const P = st.plan, W = P && !P.off && !(P.busy || []).includes(np.dow) ? weekState(st, np) : null;
      if (W && !W.played) { const t = timeOf(P, P.at, k.settings?.planTimes); slots.push({ name: k.name, g: genderOf(k), time: t, min: toMin(t) }); }
    }
    // מה שכבר לא מחכה – יוצא מהיומן; מה שחדש – נרשם "ראינו לראשונה עכשיו"
    const next: Row = {};
    for (const x of items) next[x.key] = log[x.key] || { first: now, n: 0, last: 0 };
    const pick = pickReminder(items, next, { now, np, slots, sentToday });
    let sent = 0;
    if (pick) {
      const parent = (subsAll || []).filter(s => s.family_id === fam) as (Sub & { id: number })[];
      const r = await sendAll(parent, { ...pick.msg, tag: 'todo' });
      const dead = parent.filter(s => r.dead.includes(s.endpoint)).map(s => s.id);
      if (dead.length) await admin.from('push_subscriptions').delete().in('id', dead);
      sent = r.sent;
      if (sent) for (const k of pick.keys) next[k] = { ...next[k], n: (next[k].n || 0) + 1, last: now };
      out[fam] = { sent, title: pick.msg.title, keys: pick.keys };
    }
    // ⚡ האנרגיה עומדת להיגמר / נגמרה – פעם אחת לכל מצב בכל חודש, בשעה טובה (רק כשכבר גובים)
    if (ENFORCE() && !pick && goodTime(np, slots).ok) {
      try {
        const w = await loadWallet(admin, fam);
        const empty = !!w && balance(w) <= 0, low = !!w && !empty && (eMin(balance(w)) <= LOW_MIN || daysLeft(w) <= LOW_DAYS);
        if (w && (empty || low)) {
          const ref = `remind:${empty ? 'empty' : 'low'}:${empty ? w.week || w.period : w.period}`;   // נגמר – פעם בשבוע; עומד להיגמר – פעם בחודש
          const { error } = await admin.from('energy_ledger').insert({ family_id: fam, delta: 0, kind: 'remind', ref, note: empty ? 'תזכורת: האנרגיה נגמרה' : 'תזכורת: האנרגיה עומדת להיגמר' });
          if (!error) {
            const parent = (subsAll || []).filter(s => s.family_id === fam) as Sub[];
            const r = await sendAll(parent, empty
              ? { title: '🔋 האנרגיה של המשחק נגמרה', body: `בסוף הפעילות הנוכחית יופיע במשחק "הסוללה ריקה". טעינה לוקחת חצי דקה, או מחכים ליום ראשון (${eMin(freeWeekly(w.kids))} דקות חינם חדשות).`, url: '/admin/energy', tag: 'energy' }
              : { title: '⚡ האנרגיה עומדת להיגמר', body: `נשארו בערך ${Math.max(1, eMin(balance(w)))} דקות למידה. כדאי להטעין עכשיו, שלא ייתקעו באמצע השבוע.`, url: '/admin/energy', tag: 'energy' });
            out[fam] = { ...(out[fam] as Row || {}), energy: ref, energySent: r.sent };
          }
        }
      } catch { /* לא עוצרים את שאר התזכורות */ }
    }
    // שומרים יומן לכל ילד (רק אם השתנה)
    for (const k of fk) {
      const row = (logs || []).find(r => r.child_id === k.id);
      const mineLog = Object.fromEntries(Object.entries(next).filter(([key]) => owner[key] === k.id));
      const day = pick && sent && !pick.msg.urgent ? np.iso : row?.data?.day || '';
      const data = { log: mineLog, day };
      if (JSON.stringify(row?.data || { log: {}, day: '' }) === JSON.stringify(data)) continue;
      if (row) await admin.from('events').update({ data }).eq('id', row.id);
      else if (Object.keys(mineLog).length || day) await admin.from('events').insert({ child_id: k.id, type: 'parent_todo', data });
    }
  }
  return out;
}
