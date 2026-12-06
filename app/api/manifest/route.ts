import { NextResponse } from 'next/server';

/* קובץ "האפליקציה" לפי המכשיר: בטלפון של הילד האייקון נפתח ישר למשחק שלו,
   בטלפון של ההורה – לאזור ההורים. כך אפשר גם להתקין את שניהם באותו מכשיר. */
export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const c = q.get('c') || '';
  const kid = q.get('to') === 'kid' && /^[\w-]{2,40}$/.test(c);
  const admin = q.get('to') === 'admin';
  const m = {
    name: admin ? 'שומרי הזמן – אזור הורים' : 'שומרי הזמן',
    short_name: admin ? 'הורים' : 'שומרי הזמן',
    description: 'משחק קריאה, כתיבה וחשבון בתוך סיפור',
    id: kid ? `/?app=kid-${c}` : admin ? '/?app=admin' : '/',
    start_url: kid ? `/play/${c}?app=1` : admin ? '/admin?app=1' : '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    dir: 'rtl',
    lang: 'he',
    background_color: '#140f33',
    theme_color: '#140f33',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new NextResponse(JSON.stringify(m), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=300' } });
}
