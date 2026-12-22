'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { api, type Row } from '@/lib/admin';

/* מסגרת אזור ההורים: בדיקת התחברות, נעילה בקוד הורים (ברירת מחדל 1234) במכשיר של הילד וכשנכנסים מתוך המשחק, וכותרת */
export default function AdminShell({ title, back, children }: { title: string; back?: string; children: (kids: Row[]) => React.ReactNode }) {
  const router = useRouter();
  const [kids, setKids] = useState<Row[] | null>(null);
  const [locked, setLocked] = useState(false);
  const [pin, setPin] = useState('');
  const [bad, setBad] = useState(false);
  const [forgot, setForgot] = useState(false), [pw, setPw] = useState(''), [busy, setBusy] = useState(false), [shown, setShown] = useState('');
  const [viaGoogle, setViaGoogle] = useState(false);   // נרשם עם Google – אין סיסמה, מאמתים שוב עם Google

  useEffect(() => {
    (async () => {
      let fresh = false;
      if (!DEMO) {
        const { data } = await sb().auth.getUser();
        if (!data.user) { router.replace('/login'); return; }
        const provs: string[] = data.user.app_metadata?.providers || [data.user.app_metadata?.provider || ''];
        setViaGoogle(provs.includes('google') && !provs.includes('email'));
        // חזרו עכשיו מאימות Google ("שכחתי את הקוד") – מראים את הקוד
        fresh = new URLSearchParams(window.location.search).get('pin') === 'show' && Date.now() - +new Date(data.user.last_sign_in_at || 0) < 3 * 6e4;
      }
      const k = await api().children();
      if (!k.length && !DEMO) { router.replace('/onboarding'); return; }
      if (fresh) setShown([...new Set(k.map(x => String(x.settings?.pin || '1234')))].join(' / '));
      // 🔒 נועלים במכשיר של הילד, וגם כשנכנסים מתוך המשחק (כדי שהילד לא ייכנס לבד)
      let isKidDevice = false, fromGame = false, unlocked = false;
      try { isKidDevice = localStorage.getItem('deviceRole') === 'kid'; fromGame = sessionStorage.getItem('adminFromGame') === '1'; unlocked = sessionStorage.getItem('adminUnlocked') === '1'; } catch {}
      setLocked((isKidDevice || fromGame) && !unlocked);
      setKids(k);
    })();
  }, [router]);

  if (locked && kids) {
    const tryPin = () => {
      const ok = kids.some(k => String(k.settings?.pin || '1234') === pin);
      if (ok) { try { sessionStorage.setItem('adminUnlocked', '1'); } catch {} setLocked(false); } else setBad(true);
    };
    const codes = [...new Set(kids.map(k => String(k.settings?.pin || '1234')))].join(' / ');
    // שכחתי את הקוד: מאמתים עם הסיסמה של חשבון ההורה, ומראים את הקוד
    const tryPassword = async () => {
      setBusy(true); setBad(false);
      try {
        if (DEMO) { setShown(codes); return; }
        const { data } = await sb().auth.getUser(), email = data.user?.email;
        const { error } = email ? await sb().auth.signInWithPassword({ email, password: pw }) : { error: new Error('no user') };
        if (error) setBad(true); else setShown(codes);
      } finally { setBusy(false); }
    };
    if (shown) return (
      <div className="a-auth"><div className="a-auth-card">
        <h1>🔓 הקוד שלך</h1><div className="a-sub">קוד ההורים הוא:</div>
        <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: 6, textAlign: 'center', margin: '10px 0' }} dir="ltr">{shown}</div>
        <div className="a-help" style={{ textAlign: 'center' }}>אפשר לשנות אותו באזור ההורים ← הגדרות ← &quot;קוד הורים&quot;.</div>
        <div style={{ height: 12 }} />
        <button className="a-btn block" onClick={() => { try { sessionStorage.setItem('adminUnlocked', '1'); } catch {} setLocked(false); }}>לאזור ההורים</button>
      </div></div>
    );
    if (forgot) return (
      <div className="a-auth"><div className="a-auth-card">
        <h1>🔑 שכחתי את הקוד</h1><div className="a-sub">{DEMO ? 'במצב הדגמה הקוד מוצג מיד.' : viaGoogle ? 'נרשמת עם Google – אמת את עצמך שוב עם Google, ונציג לך את הקוד.' : 'הכנס את הסיסמה של חשבון ההורה (זו שאיתה נרשמת), ונציג לך את הקוד.'}</div>
        {!DEMO && viaGoogle && <button className="a-btn block" disabled={busy} onClick={async () => { setBusy(true); await sb().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(window.location.pathname + '?pin=show')}`, queryParams: { prompt: 'select_account' } } }); }}>אימות עם Google</button>}
        {!DEMO && !viaGoogle && <input className="a-input" type="password" autoComplete="current-password" value={pw} onChange={e => { setPw(e.target.value); setBad(false); }} onKeyDown={e => e.key === 'Enter' && tryPassword()} placeholder="סיסמת החשבון" />}
        {bad && <div className="a-msg a-err">הסיסמה לא נכונה</div>}
        <div style={{ height: 12 }} />
        {!viaGoogle && <button className="a-btn block" disabled={busy} onClick={tryPassword}>{busy ? '...' : 'הצג את הקוד'}</button>}
        <div style={{ height: 8 }} />
        <button className="a-btn light block" onClick={() => { setForgot(false); setBad(false); }}>חזרה</button>
        {!DEMO && !viaGoogle && <div className="a-help" style={{ textAlign: 'center', marginTop: 10 }}>שכחת גם את הסיסמה? במסך הכניסה יש &quot;שכחתי סיסמה&quot; – נשלח לך מייל.</div>}
      </div></div>
    );
    return (
      <div className="a-auth"><div className="a-auth-card">
        <h1>🔒 אזור הורים</h1><div className="a-sub">הכנס את קוד ההורים</div>
        <input className="a-input" type="password" inputMode="numeric" value={pin} onChange={e => { setPin(e.target.value); setBad(false); }} onKeyDown={e => e.key === 'Enter' && tryPin()} />
        {bad && <div className="a-msg a-err">קוד לא נכון</div>}
        <div style={{ height: 12 }} />
        <button className="a-btn block" onClick={tryPin}>כניסה</button>
        <button className="a-link" style={{ display: 'block', margin: '10px auto 0', background: 'none', border: 0, color: '#6a4bd8', fontSize: 16, textDecoration: 'underline', cursor: 'pointer' }} onClick={() => { setForgot(true); setBad(false); }}>שכחתי את הקוד</button>
        <div style={{ height: 8 }} />
        <a className="a-btn light block" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }} href="/play">חזרה למשחק</a>
      </div></div>
    );
  }
  return (
    <div className="a-page">
      <div className="a-head">
        {back && <a href={back} aria-label="חזרה">→</a>}
        <h1>{title}</h1>
        <a href="/" className="a-play" onClick={() => { try { sessionStorage.removeItem('adminUnlocked'); sessionStorage.removeItem('adminFromGame'); } catch {} }}>🎮 למשחק</a>
        {!DEMO && <button onClick={async () => { await api().signOut(); try { localStorage.removeItem('deviceRole'); } catch {} router.replace('/login'); }}>התנתקות</button>}
      </div>
      <div className="a-wrap">
        {!kids ? <div className="a-card">טוען…</div> : <>
          {DEMO && <div className="a-msg">מצב הדגמה – הנתונים נשמרים רק בדפדפן הזה.</div>}
          {children(kids)}
        </>}
      </div>
    </div>
  );
}
