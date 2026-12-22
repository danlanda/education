import { NextResponse } from 'next/server';

/* 🔊 צלילי הדרמה הקולית: רעשי רקע (רוח, נהר, מדורה...) ואפקטים (סוסים, חצים, תופים...).
   GET /api/sfx?k=<מפתח>  →  mp3. רק מפתחות מהרשימה (אף אחד לא יכול לבקש צלילים אחרים במפתח שלנו).
   כל צליל נוצר פעם אחת ב־ElevenLabs (Sound Effects) ונשמר ב־CDN של Vercel לתמיד.
   בלי ELEVENLABS_API_KEY (או ב־TTS_MOCK=1) – מחזיר שקט קצר, והמשחק פשוט ממשיך בלי צליל. */

export const runtime = 'nodejs';

type Fx = { p: string; d: number; loop?: boolean };
const FX: Record<string, Fx> = {
  // אפקטים קצרים
  horses: { p: 'a few horses snorting and stamping hooves on grass, close by', d: 3 },
  gallop: { p: 'a group of horses galloping fast across open grassland, passing by', d: 4 },
  neigh: { p: 'a single horse neighing loudly', d: 2 },
  splash: { p: 'someone jumping into a cold river, big splash', d: 2 },
  river: { p: 'short burst of a flowing river with splashes', d: 3 },
  fire: { p: 'a wood fire crackling and flaring up', d: 3 },
  crowd: { p: 'a crowd of people murmuring and shouting in an ancient camp', d: 3 },
  cheer: { p: 'a crowd cheering and celebrating, warm and joyful', d: 3 },
  dogs: { p: 'several dogs barking in the distance at night', d: 3 },
  wolf: { p: 'a lone wolf howling at night far away', d: 4 },
  drums: { p: 'deep war drums beating a steady rhythm', d: 4 },
  arrows: { p: 'a volley of arrows whooshing through the air and thudding into wood', d: 3 },
  swords: { p: 'two swords clashing, short metallic clangs, kid friendly', d: 2 },
  footsteps: { p: 'careful footsteps on dry grass and gravel, coming closer', d: 3 },
  door: { p: 'a heavy wooden door creaking open slowly', d: 2 },
  thunder: { p: 'a deep thunder rumble rolling across the sky', d: 4 },
  eagle: { p: 'an eagle screeching high in the sky', d: 2 },
  sheep: { p: 'a small flock of sheep bleating', d: 3 },
  cart: { p: 'an old wooden cart with creaking wheels rolling on a dirt road', d: 3 },
  horn: { p: 'an ancient horn blown loudly, a call to gather', d: 3 },
  magic: { p: 'a magical shimmering sparkle sound, like a spell, bright and gentle', d: 2 },
  page: { p: 'old book pages turning quickly', d: 2 },
  heartbeat: { p: 'a tense heartbeat, slow and loud', d: 3 },
  eraser: { p: 'an eerie whispering wind with a scratching sound, spooky but not scary for children', d: 3 },
  whoosh: { p: 'a fast whoosh, like something flying past', d: 1 },
  bell: { p: 'a small bell ringing clearly', d: 2 },
  gong: { p: 'a large gong struck once, long resonance', d: 4 },
  owl: { p: 'an owl hooting at night', d: 2 },
  wind: { p: 'a strong gust of cold wind', d: 3 },
  // רעשי רקע (לולאה)
  amb_wind: { p: 'steady wind blowing over endless open grassland, calm ambience', d: 10, loop: true },
  amb_river: { p: 'calm river flowing, gentle water ambience', d: 10, loop: true },
  amb_campfire: { p: 'campfire crackling quietly at night with soft crickets', d: 10, loop: true },
  amb_night: { p: 'quiet night ambience with crickets and a soft breeze', d: 10, loop: true },
  amb_camp: { p: 'a peaceful nomad camp in the day: distant horses, sheep, people talking softly', d: 10, loop: true },
  amb_storm: { p: 'rain and wind storm ambience with distant thunder', d: 10, loop: true },
  amb_battle: { p: 'distant battle ambience: drums, horses and far away shouts, not violent', d: 10, loop: true },
  amb_library: { p: 'a quiet old magical library: soft clock ticking, faint magical hum', d: 10, loop: true },
  amb_market: { p: 'a busy ancient market: voices, footsteps, animals, coins', d: 10, loop: true },
};

const silence = () => { const n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128); return b; };

async function make(fx: Fx): Promise<ArrayBuffer> {
  const body = (loop: boolean) => JSON.stringify({ text: fx.p, duration_seconds: fx.d, prompt_influence: 0.5, ...(loop ? { loop: true } : {}) });
  const go = (loop: boolean) => fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_64', {
    method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY as string, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: body(loop), signal: AbortSignal.timeout(45000),
  });
  let r = await go(!!fx.loop);
  if (!r.ok && fx.loop) r = await go(false);   // מודל שלא תומך בלולאה – בלי
  if (!r.ok) throw new Error('sfx ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.arrayBuffer();
}

export async function GET(req: Request) {
  const k = new URL(req.url).searchParams.get('k') || '';
  const fx = FX[k];
  if (!fx) return NextResponse.json({ error: 'unknown sound' }, { status: 404 });
  const mock = process.env.TTS_MOCK === '1' || !process.env.ELEVENLABS_API_KEY;
  try {
    const audio = mock ? silence() : await make(fx);
    return new NextResponse(audio, { headers: { 'Content-Type': mock ? 'audio/wav' : 'audio/mpeg',
      'Cache-Control': mock ? 'no-store' : 'public, max-age=31536000, s-maxage=31536000, immutable' } });
  } catch (e) {
    console.error('sfx', k, e);
    return NextResponse.json({ error: 'sound service failed' }, { status: 502 });
  }
}
