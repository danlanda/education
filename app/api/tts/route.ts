import { NextResponse } from 'next/server';
import { speakNumbers } from '@/lib/game/hebnum.js';

/* 🔊 הקראה בקול טבעי של מספר סיפורים (במקום הקול הרובוטי של המכשיר).
   GET /api/tts?t=<שורה מהסיפור>&n=<שם הילד>  →  קובץ שמע (mp3).
   - מקריא רק שורות שבאמת מופיעות בסיפורי המשחק (כדי שאף אחד לא ישתמש במפתח לדברים אחרים).
   - התשובה נשמרת ב־CDN של Vercel: אותה שורה מוקראת רק פעם אחת, וכל השאר מגיעים מהמטמון.
   ספק הקול – לפי משתני הסביבה ב־Vercel (מספיק אחד):
     ELEVENLABS_API_KEY → קריין עברי (ויקטור; אפשר להחליף ב־ELEVENLABS_NARRATOR_ID) (ElevenLabs; המודל ב־ELEVENLABS_MODEL, ברירת מחדל eleven_v4 – החדש והחזק ביותר)
     GOOGLE_TTS_KEY                         → Google Cloud Text-to-Speech, קול עברי (ברירת מחדל he-IL-Wavenet-B; אפשר לשנות ב־TTS_VOICE)
     OPENAI_API_KEY                         → קול מספר סיפורים חם ומלא הבעה (gpt-4o-mini-tts)
     AZURE_SPEECH_KEY + AZURE_SPEECH_REGION → אבי, קול עברי טבעי של מיקרוסופט (he-IL-AvriNeural)
   GET /api/tts?probe=1 → האם יש קול טבעי מוגדר */

export const runtime = 'nodejs';

const STORYTELLER = `Voice: a warm, friendly, lively storyteller reading an adventure history book aloud to an 8-year-old boy.
Language: native Israeli Hebrew. Follow the nikud (vowel marks) exactly for pronunciation.
Pace: unhurried and clear, a little slower than normal conversation, with short natural pauses between sentences.
Tone: excited at surprises, suspenseful at cliffhangers, gentle at sad moments, playful at jokes. Never robotic or flat.`;

const provider = () => process.env.ELEVENLABS_API_KEY ? 'eleven' : process.env.GOOGLE_TTS_KEY ? 'google' : process.env.OPENAI_API_KEY ? 'openai' : process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION ? 'azure'
  : process.env.TTS_MOCK === '1' ? 'mock' : null;   // mock – רק לבדיקות אוטומטיות: חצי שנייה של שקט
const silence = () => { const n = 8000, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o: number, t: string) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 16000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128); return b; };

/* כל השורות שמותר להקריא: סיפורי העונות, הפתיחה וסיפורי הבונוס (נבנה פעם אחת לכל שרת) */
type Step = { t: string; lines?: string[]; reveal?: string[]; explain?: string[]; kid?: string[] | { how?: string[]; why?: string }; kq?: { q: string; hint?: string; opts?: { w: string }[] }; title?: string; how?: string[]; why?: string[] };
type Episode = { steps?: Step[] };
let allowed: Promise<Set<string>> | null = null;
/* 🎧 דרמה קולית: כל השורות שנשמעות בפרק (קריין, דמויות, משימות, בחירות, מוזיאון) */
type DLine = string | { s?: string; fx?: string };
type DStep = { t: string; lines?: DLine[]; kid?: unknown; ask?: string; q?: string; ok?: string; bad?: string; hint?: string; note?: string;
  options?: (string | { w?: string; res?: DLine[] })[]; opts?: { w?: string }[] };
const dl = (set: Set<string>, ls: unknown) => { if (Array.isArray(ls)) for (const l of ls as DLine[]) { if (typeof l === 'string') set.add(l); else if (l && l.s) set.add(l.s); } };
const dramaStep = (set: Set<string>, s: DStep) => {
  if (s.t === 'scene') { dl(set, s.lines); dl(set, s.kid); return; }
  for (const k of ['ask', 'q', 'ok', 'bad', 'hint', 'note'] as const) if (s[k]) set.add(s[k] as string);
  for (const o of s.options || []) { if (typeof o === 'string') set.add(o); else { if (o.w) set.add(o.w); dl(set, o.res); } }
  for (const o of s.opts || []) if (o.w) set.add(o.w);
  if (s.kid && typeof s.kid === 'object' && !Array.isArray(s.kid)) dramaStep(set, { t: s.t, ...(s.kid as object) } as DStep);
};
const collect = (set: Set<string>, steps: Step[] = []) => {
  for (const s of steps) {
    if (s.t === 'scene' || s.t === 'mission' || s.t === 'pick') { dramaStep(set, s as unknown as DStep); continue; }
    for (const l of [...(s.t === 'read' ? s.lines || [] : []), ...(s.reveal || []), ...(s.explain || [])]) set.add(l);
    if (Array.isArray(s.kid)) for (const l of s.kid) set.add(l);   // 🧪 הגרסה לקטנים
    if (s.kq) { set.add(s.kq.q); if (s.kq.hint) set.add(s.kq.hint); }
    if (s.t === 'exp' && s.kid && !Array.isArray(s.kid)) { if (s.kid.why) set.add(s.kid.why); }
  }
};
function allowedLines() {
  if (!allowed) allowed = (async () => {
    const set = new Set<string>();
    const content = (await import('@/lib/game/content.js')) as unknown as { LEVELS: Record<string, Episode[]> };
    const seasons = (await import('@/lib/game/seasons/index.js')) as unknown as { SEASON_FILES: { exp: string; load: () => Promise<Record<string, Episode[]>> }[] };
    const bonus = (await import('@/lib/game/bonus.js')) as unknown as { BONUS_STORIES: Episode[] };
    const kinder = (await import('@/lib/game/kinder-data.js')) as unknown as { kinderLines: () => Set<string> };
    for (const l of kinder.kinderLines()) set.add(l);   // גן חובה: הוראות בקול
    const money = (await import('@/lib/game/money.js')) as unknown as { moneyKidLines: () => Set<string> };
    for (const l of money.moneyKidLines()) set.add(l);   // 🐷🛒 חזיר החיסכון והמכולת
    const rev = (await import('@/lib/game/review.js')) as unknown as { reviewKidLines: () => string[] };
    for (const l of rev.reviewKidLines()) set.add(l);   // 🔁 חזרה על המילים של דיאנה (ינאי)
    const lore = (await import('@/lib/game/lore.js')) as unknown as { loreKidLines: () => string[] };
    for (const l of lore.loreKidLines()) set.add(l);   // 🖋️ סיפור המסגרת (ינאי)
    const prof = (await import('@/lib/game/profile.js')) as unknown as { profileKidLines: () => string[] };
    for (const l of prof.profileKidLines()) set.add(l);   // 🎨 בונים יחד את המשחק (ינאי)
    for (const l of Object.values(content.LEVELS).flat()) collect(set, l.steps);
    for (const f of seasons.SEASON_FILES) for (const ep of (await f.load())[f.exp] || []) {
      collect(set, ep.steps);
      const e = ep as Episode & { drama?: boolean; end?: string; museum?: { name?: string; fact?: string }; title?: string };
      if (e.drama) { if (e.end) set.add(e.end); if (e.title) set.add(e.title); if (e.museum) { if (e.museum.name) set.add(e.museum.name); if (e.museum.fact) set.add(e.museum.fact); } }
    }
    for (const b of bonus.BONUS_STORIES) collect(set, b.steps);
    // 👧 לבנות המשחק אומר את אותן שורות בלשון נקבה – גם הן מותרות
    const gen = (await import('@/lib/gender.js')) as unknown as { femKid: (s: string) => string };
    for (const l of [...set]) set.add(gen.femKid(l));
    return set;
  })();
  return allowed;
}

/* ניקוי לפני ההקראה: בלי אימוג'י, שם הילד במקום {name} */
const clean = (line: string, name: string, nm = false) => (nm ? speakNumbers(line) : line).replace(/\{name\}/g, name).replace(/[\p{Extended_Pictographic}‍️]/gu, '').replace(/\s+/g, ' ').trim();
const esc = (s: string) => s.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c] as string));

/* 🇬🇧 אנגלית: קול אנגלי טבעי, לאט וברור (slow = עוד יותר לאט, לכפתור 🐢). מקריא רק מילים ושאלות מתרגולי האנגלית */
let enAllowed: Promise<Set<string>> | null = null;
const enLines = () => (enAllowed = enAllowed || import('@/lib/game/english.js').then(m => (m as unknown as { enLines: () => Set<string> }).enLines()));
// הקריין בעברית: ויקטור (Viktor M, ספריית ElevenLabs) – נבחר ע"י ההורה. אפשר להחליף ב־ELEVENLABS_NARRATOR_ID
const HE_VOICE = () => process.env.ELEVENLABS_NARRATOR_ID || '8sZ9Z3Jy28CGLLCmKEHn';
/* 🎭 קולות הדמויות בדרמה הקולית (קולות עבריים מספריית ElevenLabs). אם קול לא עובד – הקריין מקריא במקומו */
const CAST: Record<string, string> = {
  boy: 'PBHwEnXdzx0yfhIO2UCH',      // Dorian – צעיר ואקספרסיבי
  girl: '2WzFZnTxgIBsEmadaRfT',     // Maya – קלה וצעירה
  woman: 'Tbj9UQjXon5RB9MPEyc2',    // Zina – צעירה ורגשית
  mom: '96ghu3vHmoT2J9c2zbaw',      // Orly – אישה בוגרת וחמה
  man: 'ZiofZHcEBTn5sRySe5h8',      // Nimrod – גבר חם ובטוח
  old: 'FcArrS8ZZHdIAMTJZWfp',      // David – מספר סיפורים מבוגר
  villain: 'z5wIv4R2Cvw5uEVAmBV1',  // Eitan – קול דרמטי
};
const EN_VOICE = () => process.env.ELEVENLABS_EN_VOICE_ID || 'XrExE9yKIg1WjnnlVkGX';   // Matilda – קול אמריקאי ברור של מורה
async function speakEn(text: string, slow: boolean): Promise<ArrayBuffer> {
  const p = provider();
  if (p === 'mock') return silence();
  if (p === 'eleven') {
    // multilingual_v2 – תומך במהירות (v3/v4 לא). 0.7 = הכי לאט שמותר
    const model = process.env.ELEVENLABS_EN_MODEL || 'eleven_multilingual_v2';
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${EN_VOICE()}?output_format=mp3_44100_64`, {
      method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY as string, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      // 🐢 לאט: הפסקה קטנה בין מילה למילה – שומעים כל מילה לבד
      body: JSON.stringify({ text: slow && /\s/.test(text) ? text.split(/\s+/).join(' <break time="0.35s" /> ') : text, model_id: model, language_code: 'en',
        voice_settings: { stability: 0.8, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 0.7 } }),
      signal: AbortSignal.timeout(30000),
    });
    if (!r.ok) throw new Error('eleven-en ' + r.status + ' ' + (await r.text()).slice(0, 200));
    return r.arrayBuffer();
  }
  if (p === 'google') {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST', headers: { 'x-goog-api-key': process.env.GOOGLE_TTS_KEY as string, 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: { text }, voice: { languageCode: 'en-US', name: process.env.TTS_EN_VOICE || 'en-US-Wavenet-F' }, audioConfig: { audioEncoding: 'MP3', speakingRate: slow ? 0.55 : 0.72 } }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw new Error('google-en ' + r.status);
    const buf = Buffer.from((await r.json()).audioContent, 'base64');
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  }
  if (p === 'openai') {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.TTS_MODEL || 'gpt-4o-mini-tts', voice: 'coral', input: text, response_format: 'mp3', speed: slow ? 0.6 : 0.75,
        instructions: 'A kind English teacher speaking to a young child who is just learning English. American accent. Speak slowly and very clearly, pronouncing every sound.' }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw new Error('openai-en ' + r.status);
    return r.arrayBuffer();
  }
  const region = process.env.AZURE_SPEECH_REGION;
  const ssml = `<speak version="1.0" xml:lang="en-US"><voice name="en-US-AnaNeural"><prosody rate="${slow ? '-40%' : '-28%'}">${esc(text)}</prosody></voice></speak>`;
  const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY as string, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'keepers-game' },
    body: ssml, signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error('azure-en ' + r.status);
  return r.arrayBuffer();
}

async function speak(text: string, voiceOverride = '', cast = ''): Promise<ArrayBuffer> {
  if (provider() === 'mock') return silence();
  if (provider() === 'eleven' && cast && CAST[cast]) {
    try {
      const model = process.env.ELEVENLABS_MODEL || 'eleven_v4';
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${CAST[cast]}?output_format=mp3_44100_64`, {
        method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY as string, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: model, language_code: 'he', voice_settings: { stability: 0.45, similarity_boost: 0.9 } }),
        signal: AbortSignal.timeout(30000),
      });
      if (r.ok) return r.arrayBuffer();
      console.error('tts-cast', cast, r.status, (await r.text()).slice(0, 200));
    } catch (e) { console.error('tts-cast', cast, e); }
  }
  if (provider() === 'eleven') {
    // קול משוכפל. ELEVENLABS_NIKUD=0 → שולחים בלי ניקוד (אם יתברר שזה נשמע טוב יותר)
    const model = process.env.ELEVENLABS_MODEL || 'eleven_v4';
    const input = process.env.ELEVENLABS_NIKUD === '0' ? text.replace(/[\u0591-\u05C7]/g, '') : text;
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${HE_VOICE()}?output_format=mp3_44100_64`, {
      method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY as string, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text: input, model_id: model, language_code: 'he',
        // v3/v4: אין speed ואין speaker_boost (רק במודלים הישנים). similarity גבוה = הכי קרוב לקול המשוכפל
        voice_settings: /eleven_v[34]/.test(model) ? { stability: 0.5, similarity_boost: 0.95 }
          : { stability: 0.5, similarity_boost: 0.95, style: 0.1, use_speaker_boost: true, speed: Number(process.env.TTS_RATE || 0.92) } }),
      signal: AbortSignal.timeout(30000),
    });
    if (!r.ok) throw new Error('eleven ' + r.status + ' ' + (await r.text()).slice(0, 200));
    return r.arrayBuffer();
  }
  if (provider() === 'google') {
    // Google Cloud Text-to-Speech. הטקסט נשלח עם הניקוד (עוזר להגייה). TTS_NIKUD=0 – בלי ניקוד, אם יתברר שזה טוב יותר לקול שנבחר
    const voice = voiceOverride || process.env.TTS_VOICE || 'he-IL-Wavenet-B';
    const input = process.env.TTS_NIKUD === '0' ? text.replace(/[\u0591-\u05C7]/g, '') : text;
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST', headers: { 'x-goog-api-key': process.env.GOOGLE_TTS_KEY as string, 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: { text: input }, voice: { languageCode: 'he-IL', name: voice },
        audioConfig: { audioEncoding: 'MP3', ...(/Chirp/i.test(voice) ? {} : { speakingRate: Number(process.env.TTS_RATE || 0.9), pitch: 0 }) } }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw new Error('google ' + r.status + ' ' + (await r.text()).slice(0, 200));
    const j = await r.json();
    const buf = Buffer.from(j.audioContent, 'base64');
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  }
  if (provider() === 'openai') {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.TTS_MODEL || 'gpt-4o-mini-tts', voice: process.env.TTS_VOICE || 'ash', input: text, instructions: STORYTELLER, response_format: 'mp3' }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw new Error('openai ' + r.status + ' ' + (await r.text()).slice(0, 200));
    return r.arrayBuffer();
  }
  const region = process.env.AZURE_SPEECH_REGION;
  const ssml = `<speak version="1.0" xml:lang="he-IL"><voice name="${process.env.TTS_VOICE || 'he-IL-AvriNeural'}"><prosody rate="-10%">${esc(text)}</prosody></voice></speak>`;
  const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY as string, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'keepers-game' },
    body: ssml, signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error('azure ' + r.status);
  return r.arrayBuffer();
}

/** טקסט של המשחק: עברית (עם או בלי ניקוד), מספרים וסימני פיסוק בלבד, עד 500 תווים */
const gameText = (t: string) => t.length <= 500 && /[\u05D0-\u05EA]/.test(t) && /^[\u0590-\u05FFa-zA-Z0-9\s.,!?:;"'()\-–—…׳״%+=/{}]+$/.test(t);
/** מגבלת קצב פשוטה לכל כתובת: עד 240 משפטים חדשים בעשר דקות (משפטים שכבר הוקראו מגיעים מהמטמון ולא נספרים) */
const hits = new Map<string, number[]>();
function rateOk(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || 'x').split(',')[0].trim(), now = Date.now();
  const a = (hits.get(ip) || []).filter(x => now - x < 600000); a.push(now); hits.set(ip, a);
  if (hits.size > 5000) hits.clear();
  return a.length <= 240;
}

/** מזהה קצר של הקול הנוכחי – נכנס לכתובת של כל משפט, כך שהחלפת קול לא משמיעה הקלטות ישנות מהמטמון */
const enVer = () => { const p = provider(); return p === 'eleven' ? 'e' + EN_VOICE().slice(0, 6) + (process.env.ELEVENLABS_EN_MODEL || 'v2').slice(-2) + 's2' : p === 'google' ? 'g' + (process.env.TTS_EN_VOICE || 'F').slice(-2) : p || ''; };
const voiceVer = () => { const p = provider(); return p === 'eleven' ? 'e' + HE_VOICE().slice(0, 6) + (process.env.ELEVENLABS_MODEL || 'v4').slice(-2) : p === 'google' ? 'g' + (process.env.TTS_VOICE || 'B').slice(-2) : p || ''; };

export async function GET(req: Request) {
  const u = new URL(req.url);
  if (u.searchParams.get('probe')) return NextResponse.json({ ok: !!provider(), ver: voiceVer(), en: enVer() }, { headers: { 'Cache-Control': 'no-store' } });
  if (!provider()) return NextResponse.json({ error: 'no voice configured' }, { status: 404 });
  const line = (u.searchParams.get('t') || '').slice(0, 1200);
  if (u.searchParams.get('l') === 'en') {
    if (!(await enLines()).has(line)) return NextResponse.json({ error: 'not an english game line' }, { status: 403 });
    try {
      const audio = await speakEn(line, u.searchParams.get('s') === '1');
      return new NextResponse(audio, { headers: { 'Content-Type': provider() === 'mock' ? 'audio/wav' : 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' } });
    } catch (e) {
      console.error('tts-en', e);
      return NextResponse.json({ error: 'voice service failed' }, { status: 502 });
    }
  }
  const name = (u.searchParams.get('n') || '').replace(/[^֐-׿a-zA-Z ]/g, '').slice(0, 20).trim() || 'שׁוֹמֵר הַזְּמַן';
  // שורות מהסיפורים – תמיד. טקסט קצר אחר של המשחק (הוראות, כפתורים, חלונות לילד שעוד לא קורא) – רק אם הוא בעברית, ובמגבלת קצב
  const known = (await allowedLines()).has(line);
  if (!line || (!known && !gameText(line))) return NextResponse.json({ error: 'not a game line' }, { status: 403 });
  if (!known && !rateOk(req)) return NextResponse.json({ error: 'slow down' }, { status: 429 });
  try {
    // השוואת קולות: ?v=he-IL-… (רק קולות עבריים של Google)
    const v = (u.searchParams.get('v') || '').match(/^he-IL-[A-Za-z0-9-]{2,40}$/)?.[0] || '';
    const cast = (u.searchParams.get('vo') || '').match(/^[a-z]{2,8}$/)?.[0] || '';
    const audio = await speak(clean(line, name, u.searchParams.get('nm') === '1'), provider() === 'google' ? v : '', cast);
    return new NextResponse(audio, { headers: { 'Content-Type': provider() === 'mock' ? 'audio/wav' : 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' } });
  } catch (e) {
    console.error('tts', e);
    return NextResponse.json({ error: 'voice service failed' }, { status: 502 });
  }
}
