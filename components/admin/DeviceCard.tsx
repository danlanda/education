'use client';
import { gAdult, genderOf } from '@/lib/gender.js';
import { useEffect, useState } from 'react';
import { pushStatus, enablePush, enableKidPush, pushOwner, testPush, testKidPush, type PushStatus } from '@/lib/push-client';
import { isStandalone, platform, canPrompt, promptInstall, deviceRole, setDeviceRole } from '@/lib/install';
import type { Row } from '@/lib/admin';

/* 📱 "המכשיר הזה": של מי הטלפון, קיצור דרך במסך הבית, והתראות.
   בטלפון של ההורה – הודעות על הילדים. בטלפון של הילד – תזכורת יומית והודעה כשההורה עונה. */
export function DeviceCard({ kids }: { kids: Row[] }) {
  const [who, setWho] = useState<string>('');            // 'admin' או id של ילד
  const [installed, setInstalled] = useState(false);
  const [bip, setBip] = useState(false);
  const [st, setSt] = useState<PushStatus | null>(null);
  const [owner, setOwner] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(false);
  const os = typeof window === 'undefined' ? 'other' : platform();

  useEffect(() => {
    const r = deviceRole();
    setWho(r.role === 'kid' && kids.some(k => k.id === r.kid) ? r.kid : 'admin');
    setInstalled(isStandalone());
    setBip(canPrompt());
    setOwner(pushOwner());
    pushStatus().then(setSt).catch(() => setSt('unsupported'));
    const on = () => setBip(true), done = () => { setInstalled(true); setBip(false); };
    window.addEventListener('bip-ready', on); window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('bip-ready', on); window.removeEventListener('appinstalled', done); };
  }, [kids]);

  if (!who) return null;
  const kid = kids.find(k => k.id === who);
  const name = kid ? kid.name : '';
  // ההתראות במכשיר נרשמו למישהו אחר (למשל קודם להורה, ועכשיו זה המכשיר של הילד)
  const pushOn = st === 'on' && (owner ? owner === (kid ? 'kid:' + kid.id : 'parent') : !kid);
  const allDone = installed && pushOn;

  const choose = (v: string) => {
    setWho(v); setErr(''); setSent(false);
    if (v === 'admin') setDeviceRole('admin'); else setDeviceRole('kid', v);
  };
  const turnOn = async () => {
    setBusy(true); setErr('');
    try {
      const r = kid ? await enableKidPush(kid.id) : await enablePush();
      setSt(r); setOwner(kid ? 'kid:' + kid.id : 'parent');
      if (r === 'denied') setErr('ההתראות נחסמו. צריך לאפשר אותן בהגדרות הטלפון ← הגדרות האתר/האפליקציה ← התראות.');
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  const test = async () => { setSent(true); if (kid) await testKidPush(kid.id); else await testPush(); };

  if (allDone && !open) return (
    <div className="a-card a-good"><div className="a-row">
      <span className="a-grow">📱 {kid ? `הטלפון של ${name}` : 'הטלפון שלכם'}: קיצור דרך והתראות פעילים ✔</span>
      <button className="a-btn light" onClick={() => setOpen(true)}>לשנות</button>
    </div></div>
  );

  const pushBlock = () => {
    if (st === null) return null;
    if (pushOn) return <div className="a-row"><span className="a-grow">✔ ההתראות פעילות</span>
      <button className="a-btn light" disabled={sent} onClick={test}>{sent ? 'נשלחה ✔' : 'לשלוח התראת בדיקה'}</button></div>;
    if (st === 'not-configured') return <div className="a-help">ההתראות עוד לא מחוברות בשרת.</div>;
    if (st === 'ios-needs-install' || (os === 'ios' && !installed)) return <div className="a-help">באייפון ההתראות עובדות רק מהאייקון במסך הבית. קודם שלב 1, ואז פתחו מהאייקון וחזרו לכאן.</div>;
    if (st === 'unsupported') return <div className="a-help">הדפדפן הזה לא תומך בהתראות. באנדרואיד פתחו בכרום, באייפון – מהאייקון במסך הבית.</div>;
    if (st === 'denied') return <div className="a-help">ההתראות חסומות במכשיר הזה. צריך לאפשר אותן בהגדרות הטלפון (הגדרות ← התראות ← שומרי הזמן / הדפדפן), ואז לרענן.</div>;
    return <button className="a-btn gold" disabled={busy} onClick={turnOn}>{busy ? 'רגע…' : '🔔 להפעיל התראות במכשיר הזה'}</button>;
  };

  return (
    <div className="a-card">
      <h2>📱 המכשיר הזה</h2>
      <label className="a-label">של מי המכשיר?</label>
      <div className="a-chips">
        <button className={'a-chip' + (who === 'admin' ? ' on' : '')} onClick={() => choose('admin')}>שלי (הורה)</button>
        {kids.map(k => <button key={k.id} className={'a-chip' + (who === k.id ? ' on' : '')} onClick={() => choose(k.id)}>של {k.name}</button>)}
      </div>
      <div className="a-help" style={{ marginBottom: 12 }}>
        {kid ? gAdult(genderOf(kid), name)`האייקון ייפתח ישר למשחק של ${name}. ${name} יקבל תזכורת יומית אחר הצהריים (אם עוד לא שיחק), והודעה כשאתם עונים לו, שולחים חידה או נותנים כרטיסים.`
          : 'האייקון ייפתח לאזור ההורים. תקבלו הודעה כשהילדים מבקשים עזרה, קונים פרס, כותבים מכתב ועוד.'}
      </div>

      <div className="a-label">1. קיצור דרך במסך הבית</div>
      {installed ? <div className="a-help" style={{ marginBottom: 12 }}>✔ נפתח מהאייקון</div>
        : bip ? <button className="a-btn gold" style={{ marginBottom: 12 }} onClick={async () => { if (await promptInstall()) setInstalled(true); else setBip(canPrompt()); }}>📲 להוסיף למסך הבית</button>
        : os === 'ios' ? <ol className="a-help" style={{ margin: '0 0 12px', paddingInlineStart: 20, lineHeight: 1.8 }}>
            <li>בספארי, לחצו על כפתור השיתוף <b>⬆️</b> (בתחתית המסך, או ב־<b>•••</b>)</li>
            <li>גללו ובחרו <b>&quot;הוספה למסך הבית&quot;</b> ← <b>הוסף</b></li>
            <li>פתחו את המשחק מהאייקון החדש{kid ? '' : ' וחזרו לכאן'} (בפעם הראשונה אולי תתבקשו להתחבר שוב)</li>
          </ol>
        : os === 'android' ? <ol className="a-help" style={{ margin: '0 0 12px', paddingInlineStart: 20, lineHeight: 1.8 }}>
            <li>בכרום, לחצו על <b>⋮</b> למעלה</li>
            <li>בחרו <b>&quot;הוספה למסך הבית&quot;</b> או <b>&quot;התקנת אפליקציה&quot;</b></li>
          </ol>
        : <div className="a-help" style={{ marginBottom: 12 }}>פתחו את האתר הזה בטלפון (כרום באנדרואיד, ספארי באייפון) – שם יופיע כפתור או הוראות.</div>}

      <div className="a-label">2. התראות</div>
      {pushBlock()}
      {err && <div className="a-msg a-err">{err}</div>}
      {kid && <div className="a-help" style={{ marginTop: 10 }}>💡 אחרי ההגדרה חזרו למשחק של {name} – הכפתור ⚙️ במשחק מוביל לכאן.</div>}
      {open && <button className="a-btn light" style={{ marginTop: 10 }} onClick={() => setOpen(false)}>לסגור</button>}
    </div>
  );
}
