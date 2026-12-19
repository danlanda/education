'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { pushStatus, enablePush, pushOwner, testPush, type PushStatus } from '@/lib/push-client';
import { gAdult } from '@/lib/gender.js';
import { isStandalone, platform, canPrompt, promptInstall, setDeviceRole } from '@/lib/install';

/* 📱 הטלפון של ההורה: מתקינים את אזור ההורים במסך הבית ומאשרים התראות.
   למה? הילד משחק לבד, וההורה מעורב מרחוק: בקשות עזרה, פרסים, אישורים – ותזכורת בזמן שקבעו יחד.
   במחשב: קוד QR שפותח את אותו עמוד בטלפון (והמסך כאן מתעדכן לבד כשהטלפון מחובר).
   בטלפון: 1. הוספה למסך הבית  2. הפעלת התראות. (פונים להורה ברבים – "אתם") */
export async function familyPhones(): Promise<number> {
  try { const r = await fetch('/api/push/subscribe', { cache: 'no-store' }); if (!r.ok) return -1; return (await r.json()).count ?? -1; } catch { return -1; }
}

export default function ParentPhone({ name, girl, onDone, onLater, banner }: { name?: string; girl?: boolean; onDone?: () => void; onLater?: () => void; banner?: boolean }) {
  const he = name || 'הילד';
  const G = gAdult(girl ? 'f' : 'm', he);   // 👧 בת – בלשון נקבה
  const [os, setOs] = useState<'ios' | 'android' | 'other'>('other');
  const [installed, setInstalled] = useState(false);
  const [bip, setBip] = useState(false);
  const [st, setSt] = useState<PushStatus | null>(null);
  const [phones, setPhones] = useState(-1);
  const [qr, setQr] = useState('');
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [sent, setSent] = useState(false);

  useEffect(() => {
    const o = platform(); setOs(o); setInstalled(isStandalone()); setBip(canPrompt());
    pushStatus().then(setSt).catch(() => setSt('unsupported'));
    if (o === 'other') QRCode.toDataURL(`${location.origin}/admin?setup=phone`, { margin: 1, width: 440, color: { dark: '#2b1838', light: '#ffffff' } }).then(setQr).catch(() => {});
    else setDeviceRole('admin');   // הטלפון של ההורה: האייקון ייפתח לאזור ההורים
    const on = () => setBip(true), done = () => { setInstalled(true); setBip(false); };
    window.addEventListener('bip-ready', on); window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('bip-ready', on); window.removeEventListener('appinstalled', done); };
  }, []);

  // במחשב: בודקים כל כמה שניות אם הטלפון כבר התחבר
  useEffect(() => {
    let off = false, t: ReturnType<typeof setTimeout>;
    const tick = async () => { const n = await familyPhones(); if (off) return; setPhones(n); if (n <= 0 && os === 'other') t = setTimeout(tick, 4000); };
    tick();
    return () => { off = true; clearTimeout(t); };
  }, [os]);

  const herePush = st === 'on' && (!pushOwner() || pushOwner() === 'parent');
  const connected = phones > 0 || herePush;
  const turnOn = async () => {
    setBusy(true); setErr('');
    try {
      const r = await enablePush(); setSt(r);
      if (r === 'on') setPhones(p => Math.max(1, p + 1));
      if (r === 'denied') setErr('ההתראות נחסמו. צריך לאפשר אותן בהגדרות הטלפון ← התראות ← שומרי הזמן (או הדפדפן), ואז לרענן.');
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  const phoneSteps = (
    <div className="pp-steps">
      <div className={'pp-step' + (installed ? ' ok' : '')}>
        <i>{installed ? '✓' : 1}</i>
        <div><b>הוסיפו למסך הבית</b>
          {installed ? <small>נפתח מהאייקון ✔</small>
            : bip ? <button className="a-btn gold" onClick={async () => { if (await promptInstall()) setInstalled(true); else setBip(canPrompt()); }}>📲 הוסיפו למסך הבית</button>
            : os === 'ios' ? <ol><li>בספארי: כפתור השיתוף <b>⬆️</b> (למטה, או ב־<b>•••</b>)</li><li><b>&quot;הוספה למסך הבית&quot;</b> ← <b>הוסף</b></li><li>פתחו מהאייקון החדש – ושם שלב 2</li></ol>
            : <ol><li>בכרום: <b>⋮</b> למעלה</li><li><b>&quot;הוספה למסך הבית&quot;</b> או <b>&quot;התקנת אפליקציה&quot;</b></li></ol>}
        </div>
      </div>
      <div className={'pp-step' + (herePush ? ' ok' : '')}>
        <i>{herePush ? '✓' : 2}</i>
        <div><b>אשרו התראות</b>
          {herePush ? <><small>ההתראות פעילות ✔</small> <button className="a-btn light" disabled={sent} onClick={async () => { setSent(true); await testPush(); }}>{sent ? 'נשלחה ✔' : 'שלחו בדיקה'}</button></>
            : st === 'not-configured' ? <small>ההתראות עוד לא מחוברות בשרת.</small>
            : (st === 'ios-needs-install' || (os === 'ios' && !installed)) ? <small>באייפון ההתראות עובדות רק מהאייקון במסך הבית – קודם שלב 1.</small>
            : st === 'denied' ? <small>ההתראות חסומות. הגדרות הטלפון ← התראות ← לאפשר, ואז לרענן.</small>
            : st === 'unsupported' ? <small>הדפדפן הזה לא תומך בהתראות. באנדרואיד – כרום, באייפון – מהאייקון.</small>
            : <button className="a-btn gold" disabled={busy || st === null} onClick={turnOn}>{busy ? 'רגע…' : '🔔 הפעילו התראות'}</button>}
        </div>
      </div>
    </div>
  );

  const desktop = (
    <div className="pp-qr">
      {qr ? <img src={qr} alt="קוד QR לפתיחה בטלפון" width={220} height={220} /> : <div className="pp-qr-ph" />}
      <div>
        <b>סרקו עם המצלמה של הטלפון</b>
        <small>ובטלפון: הוספה למסך הבית ואישור התראות. דקה אחת.</small>
        <div className={'pp-wait' + (connected ? ' ok' : '')}>{connected ? '✔ הטלפון מחובר!' : '⏳ מחכים לטלפון…'}</div>
      </div>
    </div>
  );

  if (banner) return (
    <div className="a-card pp-banner">
      <h2>📱 {connected && os === 'other' ? 'הטלפון שלכם מחובר ✔' : 'שומרי הזמן בטלפון שלכם'}</h2>
      {!(connected && os === 'other') && <div className="a-help" style={{ marginBottom: 10 }}>בקשות עזרה, פרסים ותזכורות – בהתראה קצרה.</div>}
      {os === 'other' ? (connected ? null : desktop) : phoneSteps}
      {err && <div className="a-msg a-err">{err}</div>}
      {onLater && !connected && <button className="a-btn light" style={{ marginTop: 10 }} onClick={onLater}>אחר כך</button>}
    </div>
  );

  return (
    <div className="pp">
      {!connected && onLater && <button className="pp-skip" onClick={onLater}>אשלים מאוחר יותר ←</button>}
      <div className="w-emoji">📱</div>
      <h1>{connected ? 'מעולה – הטלפון מחובר!' : 'התראות לטלפון שלכם'}</h1>
      <div className="a-sub">{G(`כש${he} מבקש עזרה או קונה פרס – תקבלו התראה קצרה.`)}</div>
      {os === 'other' ? desktop : phoneSteps}
      {err && <div className="a-msg a-err">{err}</div>}
      <button className={'a-btn block w-next ' + (connected ? 'gold' : 'light')} onClick={connected ? onDone : onLater}>{connected ? 'המשך ←' : 'דילוג – אשלים מאוחר יותר'}</button>
    </div>
  );
}
