import { NextResponse } from 'next/server';
import { sbServer, serverConfigured } from '@/lib/supabase/server';

/* 🔑 חוזרים מ־Google (או מכל קישור התחברות עם ?code=): ממירים את הקוד להתחברות, וממשיכים.
   משפחה חדשה: דף הבית רואה שאין ילדים ויוצר אותם מהפרטים שמולאו לפני Google (נשמרו בדפדפן). */
export async function GET(req: Request) {
  const url = new URL(req.url), code = url.searchParams.get('code');
  const nx = url.searchParams.get('next') || '/';
  const next = /^\/(play|admin|onboarding)?(\/[\w-]*)?(\?[\w=&%-]*)?$/.test(nx) ? nx : '/';
  if (!serverConfigured || !code) return NextResponse.redirect(new URL('/login?err=google', url.origin));
  const db = await sbServer();
  const { error } = await db.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL('/login?err=google', url.origin));
  return NextResponse.redirect(new URL(next, url.origin));
}
