import { NextResponse } from 'next/server';
import { sbServer, sbAdmin, serverConfigured } from '@/lib/supabase/server';
import { canStart, familyFor } from '@/lib/energyServer';

/* 🎙️ מורה לאנגלית (ElevenLabs Agents)
   הדפדפן מבקש כאן "כתובת חתומה" חד־פעמית לשיחה עם המורה.
   המפתח של ElevenLabs נשאר רק בשרת – הילד מקבל רק כתובת שתקפה לזמן קצר.
   אין הגבלת שיעורים למשפחה (משתמש מחובר). רק אורח לא מחובר מוגבל – כדי שזרים לא ינצלו את הקרדיטים. */

// שתי מורות (אותה דיאנה): לגור – רמה בינונית ומתקדמת; לינאי (גן) – מתחילים, קצר ושובב
const AGENT = (kids: boolean) => kids
  ? process.env.ELEVENLABS_TUTOR_AGENT_GAN || 'agent_5401m9d598zdfy0vqfrbee2ptvms'
  : process.env.ELEVENLABS_TUTOR_AGENT_ID || 'agent_1501m9d2eevpfbgt34p57dazbdp3';
const PER_DAY_ANON = 4;     // בלי התחברות (מצב הדגמה / זרים)

const used = new Map<string, { d: string; n: number }>();
const today = () => new Date().toISOString().slice(0, 10);
function allow(key: string, max: number) {
  const d = today(), u = used.get(key);
  const n = u && u.d === d ? u.n : 0;
  if (n >= max) return false;
  used.set(key, { d, n: n + 1 });
  if (used.size > 5000) used.clear();
  return true;
}

export async function GET(req: Request) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return NextResponse.json({ error: 'not configured' }, { status: 503 });

  let who = '';
  if (serverConfigured) {
    try {
      const db = await sbServer(); const { data } = await db.auth.getUser(); if (data.user) who = 'u:' + data.user.id;
      // ⚡ אנרגיה: תקרה יומית לילד, ויתרה (רק אחרי חיבור סליקה). תקלה כאן לא עוצרת שיעור.
      const c = new URL(req.url).searchParams.get('c');
      if (who && c && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const fam = await familyFor(db, c);
        if (fam) {
          const g = await canStart(sbAdmin(), fam.familyId, c, 'english').catch(() => ({ ok: true, reason: undefined }));
          if (!g.ok) return NextResponse.json({ error: g.reason }, { status: g.reason === 'cap' ? 429 : 402 });
        }
      }
    } catch { /* לא מחובר */ }
  }
  const ip = (req.headers.get('x-forwarded-for') || 'x').split(',')[0].trim();
  if (!who && !allow('ip:' + ip, PER_DAY_ANON)) return NextResponse.json({ error: 'daily limit' }, { status: 429 });

  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(AGENT(new URL(req.url).searchParams.get('k') === 'gan'))}`, {
      headers: { 'xi-api-key': key }, signal: AbortSignal.timeout(10000), cache: 'no-store',
    });
    if (!r.ok) {
      const detail = (await r.text().catch(() => '')).slice(0, 300);
      // 401/403 = למפתח אין הרשאה ל"סוכנים" (Agents) ב־ElevenLabs – זו בעיית הגדרה, לא תקלת רשת
      return NextResponse.json({ error: 'agent ' + r.status, detail }, { status: r.status === 401 || r.status === 403 ? 503 : 502 });
    }
    const j = await r.json();
    if (!j.signed_url) return NextResponse.json({ error: 'no url' }, { status: 502 });
    return NextResponse.json({ signedUrl: j.signed_url }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 502 });
  }
}
