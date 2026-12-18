'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { authErrorHe } from '@/lib/authErrors';
import GoogleButton from '@/components/GoogleButton';

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<'in' | 'up' | 'forgot' | 'reset'>('in');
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
        setMsg({ t: 'שלחנו לך מייל עם קישור לבחירת סיסמה חדשה. פתח אותו מהמכשיר הזה.' });
      } else if (mode === 'reset') {
        const { error } = await sb().auth.updateUser({ password });
        if (error) throw error;
        setMsg({ t: 'הסיסמה עודכנה ✔' }); setTimeout(() => router.replace('/'), 900);
      } else if (mode === 'in') {
        const { error } = await sb().auth.signInWithPassword({ email, password });
        if (error) throw error;
        const next = new URLSearchParams(window.location.search).get('next') || '';
        router.replace(/^\/(play|admin)(\/[\w-]*)?$/.test(next) ? next : '/');
      } else {
        const { data, error } = await sb().auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        if (data.session) router.replace('/onboarding');
        else setMsg({ t: 'נשלח אליך מייל לאישור. אחרי שתאשר – חזור לכאן והתחבר.' });
      }
    } catch (err: unknown) {
      setMsg({ err: true, t: authErrorHe(err) });
    }
    setBusy(false);
  }

  return (
    <div className="a-auth">
      <form className="a-auth-card" onSubmit={submit}>
        <img src="/brand/logo-stacked-light.svg" alt="" style={{ display: 'block', height: 110, width: 'auto', margin: '0 auto 6px' }} />
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>שומרי הזמן</h1>
        <div className="a-sub">{mode === 'in' ? 'כניסת הורים' : mode === 'up' ? 'הרשמה – הורה חדש' : mode === 'forgot' ? 'שכחתי סיסמה – נשלח לך קישור למייל' : 'בחר סיסמה חדשה'}</div>
        {(mode === 'in' || mode === 'up') && <GoogleButton next={(() => { if (typeof window === 'undefined') return '/'; const n = new URLSearchParams(window.location.search).get('next') || ''; return /^\/(play|admin)(\/[\w-]*)?$/.test(n) ? n : '/'; })()} label={mode === 'up' ? 'הרשמה עם Google' : 'כניסה עם Google'} onError={t => setMsg({ err: true, t })} />}
        {mode !== 'reset' && <><label className="a-label">אימייל</label>
        <input className="a-input" type="email" dir="ltr" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="name@example.com" /></>}
        {mode !== 'forgot' && <><label className="a-label">{mode === 'reset' ? 'סיסמה חדשה' : 'סיסמה'}</label>
        <input className="a-input" type="password" dir="ltr" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} placeholder={mode === 'in' ? 'הסיסמה שלך' : 'לפחות 6 תווים'} /></>}
        {msg && <div className={'a-msg' + (msg.err ? ' a-err' : '')}>{msg.t}</div>}
        <div style={{ height: 14 }} />
        <button className="a-btn block" disabled={busy}>{busy ? '...' : mode === 'in' ? 'כניסה' : mode === 'up' ? 'הרשמה' : mode === 'forgot' ? 'שלחו לי קישור' : 'שמירת הסיסמה'}</button>
        {mode === 'in' && <button type="button" style={{ display: 'block', margin: '12px auto 0', background: 'none', border: 0, color: '#6a4bd8', fontSize: 15, textDecoration: 'underline', cursor: 'pointer' }} onClick={() => { setMode('forgot'); setMsg(null); }}>שכחתי סיסמה</button>}
        {mode === 'forgot' && <button type="button" style={{ display: 'block', margin: '12px auto 0', background: 'none', border: 0, color: '#6a4bd8', fontSize: 15, textDecoration: 'underline', cursor: 'pointer' }} onClick={() => { setMode('in'); setMsg(null); }}>חזרה לכניסה</button>}
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          {mode === 'in'
            ? <a className="a-btn light" style={{ textDecoration: 'none', display: 'inline-block' }} href="/start">חדש כאן? בואו נתחיל ✨</a>
            : <button type="button" className="a-btn light" onClick={() => { setMode('in'); setMsg(null); }}>כבר רשום? כניסה</button>}
        </div>
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13.5, color: '#777', lineHeight: 1.6 }}>
          {mode === 'up' && <>בהרשמה אתם מסכימים ל</>}<a href="/terms" style={{ color: '#6a4bd8' }}>{mode === 'up' ? 'תנאי השימוש' : 'תנאי שימוש'}</a>{mode === 'up' ? ' ול' : ' · '}<a href="/privacy" style={{ color: '#6a4bd8' }}>{mode === 'up' ? 'מדיניות הפרטיות' : 'מדיניות פרטיות'}</a>
        </div>
      </form>
    </div>
  );
}
