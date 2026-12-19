'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { authErrorHe } from '@/lib/authErrors';
import GoogleButton from '@/components/GoogleButton';

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<'in' | 'forgot' | 'reset'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ t: string; err?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  // חזרה מהקישור במייל "שכחתי סיסמה": Supabase מחבר אותך זמנית, ואז בוחרים סיסמה חדשה
  useEffect(() => {
    if (DEMO) return;
    if (new URLSearchParams(window.location.search).get('err') === 'google') setMsg({ err: true, t: 'ההתחברות עם Google לא הושלמה. נסו שוב, או היכנסו עם מייל וסיסמה.' });
    if (window.location.hash.includes('type=recovery') || new URLSearchParams(window.location.search).get('reset')) setMode('reset');
    const { data } = sb().auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setMode('reset'); });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (DEMO) { router.push('/'); return; }
    setBusy(true); setMsg(null);
    try {
      if (mode === 'forgot') {
        const { error } = await sb().auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/login?reset=1' });
        if (error) throw error;
        setMsg({ t: 'שלחנו לכם מייל עם קישור לבחירת סיסמה חדשה. פתחו אותו מהמכשיר הזה.' });
      } else if (mode === 'reset') {
        const { error } = await sb().auth.updateUser({ password });
        if (error) throw error;
        setMsg({ t: 'הסיסמה עודכנה ✔' }); setTimeout(() => router.replace('/'), 900);
      } else {
        const { error } = await sb().auth.signInWithPassword({ email, password });
        if (error) throw error;
        const next = new URLSearchParams(window.location.search).get('next') || '';
        router.replace(/^\/(play|admin)(\/[\w-]*)?$/.test(next) ? next : '/');
      }
    } catch (err: unknown) {
      setMsg({ err: true, t: authErrorHe(err) });
    }
    setBusy(false);
  }

  return (
    <div className="a-auth">
      <form className="a-auth-card" onSubmit={submit}>
        <a href="/" aria-label="שומרי הזמן – דף הבית" style={{ display: 'block', width: 'fit-content', margin: '0 auto 6px' }}><img src="/brand/logo-stacked-light.svg" alt="" style={{ display: 'block', height: 110, width: 'auto' }} /></a>
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>שומרי הזמן</h1>
        <div className="a-sub">{mode === 'in' ? 'כניסת הורים' : mode === 'forgot' ? 'שכחתי סיסמה – נשלח לכם קישור למייל' : 'בחרו סיסמה חדשה'}</div>
        {mode === 'in' && <GoogleButton next={(() => { if (typeof window === 'undefined') return '/'; const n = new URLSearchParams(window.location.search).get('next') || ''; return /^\/(play|admin)(\/[\w-]*)?$/.test(n) ? n : '/'; })()} label="כניסה עם Google" onError={t => setMsg({ err: true, t })} />}
        {mode !== 'reset' && <><label className="a-label">אימייל</label>
        <input className="a-input" type="email" dir="ltr" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="name@example.com" /></>}
        {mode !== 'forgot' && <><label className="a-label">{mode === 'reset' ? 'סיסמה חדשה' : 'סיסמה'}</label>
        <input className="a-input" type="password" dir="ltr" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} placeholder={mode === 'in' ? 'הסיסמה שלכם' : 'לפחות 6 תווים'} /></>}
        {msg && <div className={'a-msg' + (msg.err ? ' a-err' : '')}>{msg.t}</div>}
        <div style={{ height: 14 }} />
        <button className="a-btn block" disabled={busy}>{busy ? '...' : mode === 'in' ? 'כניסה' : mode === 'forgot' ? 'שלחו לי קישור' : 'שמירת הסיסמה'}</button>
        {mode === 'in' && <button type="button" style={{ display: 'block', margin: '12px auto 0', background: 'none', border: 0, color: '#6a4bd8', fontSize: 15, textDecoration: 'underline', cursor: 'pointer' }} onClick={() => { setMode('forgot'); setMsg(null); }}>שכחתי סיסמה</button>}
        {mode !== 'in' && <button type="button" style={{ display: 'block', margin: '12px auto 0', background: 'none', border: 0, color: '#6a4bd8', fontSize: 15, textDecoration: 'underline', cursor: 'pointer' }} onClick={() => { setMode('in'); setMsg(null); }}>חזרה לכניסה</button>}
        {mode === 'in' && <div style={{ textAlign: 'center', marginTop: 14 }}>
          <a className="a-btn light" style={{ textDecoration: 'none', display: 'inline-block' }} href="/start">חדשים כאן? בואו נתחיל ✨</a>
        </div>}
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13.5, color: '#777', lineHeight: 1.6 }}>
          <a href="/terms" style={{ color: '#6a4bd8' }}>תנאי שימוש</a> · <a href="/privacy" style={{ color: '#6a4bd8' }}>מדיניות פרטיות</a>
        </div>
      </form>
    </div>
  );
}
