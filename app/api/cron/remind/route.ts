import { NextResponse } from 'next/server';
import { sbAdmin } from '@/lib/supabase/server';
import { kidSubs, sendAll, pushConfigured, type Msg } from '@/lib/push-server';

/* תזכורת יומית (פעם ביום אחה"צ, מ־Vercel Cron): ילד שעוד לא שיחק היום ונרשם לתזכורות
   מקבל הודעה קצרה מיובל. ההורה יכול לכבות לכל ילד באזור ההורים (settings.remind === false). */
const ilDate = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });

function reminder(state: Record<string, any>, kinder: boolean, url: string): Msg {
  const streak = state?.streak?.count || 0, today = ilDate(new Date());
  const yesterday = ilDate(new Date(Date.now() - 864e5));
  // במשחק התאריך נשמר כמו "Sun Dec 06 2026"
  const last = state?.streak?.last ? new Date(state.streak.last) : null;
  const alive = streak > 1 && !!last && !isNaN(+last) && [today, yesterday].includes(ilDate(new Date(+last + 12 * 36e5)));
  const pool: Msg[] = kinder ? [
    { title: '🎡 גַּלְגַּל הַמַּזָּל מְחַכֶּה לְךָ!', body: 'יֵשׁ לְךָ סִבּוּב חִינָם הַיּוֹם', url },
    { title: '📖 יוּבַל מְחַכֶּה לְךָ!', body: 'בּוֹא נִשְׁמַע אֶת הַהֶמְשֵׁךְ שֶׁל הַסִּפּוּר', url },
    { title: '⭐ מָה יֵשׁ הַיּוֹם בַּמִּשְׂחָק?', body: 'אוֹתִיּוֹת, מִסְפָּרִים וְהַפְתָּעָה', url },
  ] : [
    { title: '🎡 סִבּוּב חִינָם בְּגַלְגַּל הַמַּזָּל!', body: 'הוּא מְחַכֶּה לְךָ בַּמִּשְׂחָק הַיּוֹם', url },
    { title: '📖 הַפֶּרֶק הַבָּא מוּכָן', body: 'יוּבַל לֹא יָכוֹל לְהַמְשִׁיךְ בְּלִי הַשּׁוֹמֵר שֶׁלּוֹ', url },
    { title: '⚡ מִישֶׁהוּ מְחַכֶּה לְדוּ־קְרָב!', body: 'מִי יַעֲנֶה מַהֵר יוֹתֵר – אַתָּה אוֹ הַיָּרִיב?', url },
    { title: '✖️ 5 דַּקּוֹת שֶׁל לוּחַ הַכֶּפֶל', body: 'וּמְקַבְּלִים כַּרְטִיס 🎟️', url },
  ];
  if (alive) return { title: `🔥 ${streak} יָמִים בָּרֶצֶף!`, body: 'אַל תִּתֵּן לָאֵשׁ לִכְבּוֹת – מַסְפִּיק פֶּרֶק אֶחָד הַיּוֹם', url, tag: 'remind' };
  return { ...pool[new Date().getDate() % pool.length], tag: 'remind' };
}

export async function GET(req: Request) {
  // אם הוגדר CRON_SECRET ב־Vercel – רק Vercel Cron יכול להפעיל. בכל מקרה כל ילד מקבל לכל היותר תזכורת אחת ביום
  const secret = process.env.CRON_SECRET;
  if (secret ? req.headers.get('authorization') !== `Bearer ${secret}` : !/vercel-cron/i.test(req.headers.get('user-agent') || ''))
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!pushConfigured()) return NextResponse.json({ ok: false, reason: 'push not configured' });
  const admin = sbAdmin();
  const { data: rows } = await admin.from('events').select('child_id').eq('type', 'push_sub');
  const ids = [...new Set((rows || []).map(r => r.child_id as string))];
  if (!ids.length) return NextResponse.json({ ok: true, kids: 0 });
  const today = ilDate(new Date());
  const [{ data: kids }, { data: states }, subs, { data: sentRows }] = await Promise.all([
    admin.from('children').select('id,grade,settings').in('id', ids),
    admin.from('game_states').select('child_id,state,updated_at').in('child_id', ids),
    kidSubs(admin, ids),
    admin.from('events').select('child_id').eq('type', 'push_remind').in('child_id', ids).gte('created_at', new Date(Date.now() - 20 * 36e5).toISOString()),
  ]);
  const already = new Set((sentRows || []).map(r => r.child_id));
  const out: Record<string, number | string> = {};
  for (const k of kids || []) {
    if (k.settings?.remind === false) { out[k.id] = 'off'; continue; }
    const gs = (states || []).find(s => s.child_id === k.id);
    if (gs?.state?.plan) { out[k.id] = 'plan'; continue; }   // יש "זמן שלנו" – התזכורת יוצאת בזמן שקבעו (/api/cron/slots)
    if (gs?.updated_at && ilDate(new Date(gs.updated_at)) === today) { out[k.id] = 'played'; continue; }
    if (already.has(k.id)) { out[k.id] = 'already'; continue; }
    const kinder = +k.grade === 0 || k.settings?.mode === 'kinder';
    const mine = subs.filter(s => s.child_id === k.id);
    const r = await sendAll(mine, reminder(gs?.state || {}, kinder, `/play/${k.id}`));
    const dead = mine.filter(s => r.dead.includes(s.endpoint)).map(s => s.id);
    if (dead.length) await admin.from('events').delete().in('id', dead);
    if (r.sent) await admin.from('events').insert({ child_id: k.id, type: 'push_remind', data: { sent: r.sent } });
    out[k.id] = r.sent;
  }
  return NextResponse.json({ ok: true, out });
}
