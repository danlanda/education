'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { api, type Row, pendingPictureIO, flushPendingPicture } from '@/lib/admin';
import PictureCard from '@/components/admin/PictureCard';
import { startPlaying } from '@/lib/install';

/* הרשמה בשלושה שלבים:
   1. על הילד – ההורה לבד: פרטים בסיסיים + "התמונה של הילד" (שאלון לפי הגיל, אפשר "אמשיך אחר כך").
      עד שיש חשבון השאלון נשמר בדפדפן בלבד, ועובר למסד ברגע שהילד נוצר.
   2. חשבון הורה (מייל וסיסמה).
   3. בונים יחד את המשחק – ההורה והילד, בכניסה הראשונה למשחק.
   withAccount=false כשההורה כבר מחובר (למשל מוסיף ילד נוסף) – בלי שלב 2.
   resume=<childId> – חוזרים מאישור המייל: הילד כבר נוצר, ממשיכים לשלב 3. */

const INTERESTS = [
  { k: 'היסטוריה', e: '🏛️' }, { k: 'הרפתקאות', e: '🗺️' }, { k: 'גיבורי על', e: '🦸' }, { k: 'חלל', e: '🚀' },
  { k: 'חיות', e: '🦁' }, { k: 'ספורט', e: '⚽' }, { k: 'מדע והמצאות', e: '🔬' }, { k: 'אגדות וקסמים', e: '🧙' },
];
const READING = [
  { k: 'עוד לומד את האותיות', e: '🔤', d: 'מזהה חלק מהאותיות' },
  { k: 'קורא עם ניקוד, לאט', e: '🐢', d: 'מפענח מילה אחרי מילה' },
  { k: 'קורא עם ניקוד, בשטף', e: '🐇', d: 'קורא משפטים בקלות' },
  { k: 'קורא בלי ניקוד', e: '🚀', d: 'קורא ספרים לבד' },
];
const CHALLENGES = ['קריאה', 'הבנת הנקרא', 'כתיבה', 'חשבון'];   // רק קשיי למידה
const HELPERS: Record<string, string> = { 'אבא': 'אַבָּא', 'אמא': 'אִמָּא', 'סבא': 'סַבָּא', 'סבתא': 'סַבְתָּא' };
const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
export const PENDING_KEY = 'pendingIntake';

type Data = { name: string; grade: number; interests: string[]; reading: string; challenges: string[]; ticketMinutes: number; helper: string; notes: string; kinderMinutes?: number };

export async function createFamilyFromIntake(d: Data): Promise<string> {
  const { data, error } = await sb().rpc('create_family_with_child', {
    p_family_name: '', p_child_name: d.name.trim(), p_grade: d.grade,
    p_intake: d.grade === 0 ? { stage: 'gan', reading: 'עוד לומד את האותיות', interests: d.interests, notes: d.notes, filled_at: new Date().toISOString() }
      : { reading: d.reading, interests: d.interests, challenges: d.challenges, notes: d.notes, filled_at: new Date().toISOString() },
    p_settings: d.grade === 0 ? { mode: 'kinder', helperName: HELPERS[d.helper] || d.helper, ticketMinutes: d.ticketMinutes }
      : { helperName: HELPERS[d.helper] || d.helper, ticketMinutes: d.ticketMinutes },
  });
  if (error) throw error;
  return String(data);
}

const unNikud = (s: string) => String(s || '').replace(/[\u0591-\u05C7]/g, '');

export default function Wizard({ withAccount, resume }: { withAccount: boolean; resume?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Data>({ name: '', grade: 3, interests: [], reading: READING[1].k, challenges: [], ticketMinutes: 5, helper: 'אבא', notes: '' });
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [waitEmail, setWaitEmail] = useState(false);
  const [childId, setChildId] = useState('');
  const [kid, setKid] = useState<Row | null>(null), [kidSet, setKidSet] = useState<Row>({});
  const [pic, setPic] = useState<'' | 'done' | 'later'>('');
  const set = (p: Partial<Data>) => setD({ ...d, ...p });
  const toggle = (k: 'interests' | 'challenges', v: string) => set({ [k]: d[k].includes(v) ? d[k].filter(x => x !== v) : [...d[k], v] } as Partial<Data>);
  const he = d.name.trim() || 'הוא';

  const gan = d.grade === 0;   // גן חובה: משחק אחר לגמרי (אותיות וחשבון בקול), בלי שאלון קריאה ופרסים
  const stepsFor = (g: number) => [...(g === 0 ? ['child', 'interests', 'gan', 'helper'] : ['child', 'interests', 'reading', 'helper']), 'picture', ...(withAccount && !DEMO ? ['account'] : []), 'done'];
  const steps = stepsFor(d.grade);
  const cur = steps[step];
  const PHASES = steps.includes('account') ? ['על הילד', 'חשבון הורה', 'בונים יחד'] : ['על הילד', 'בונים יחד'];
  const phase = cur === 'done' ? PHASES.length - 1 : cur === 'account' ? 1 : 0;
  const next = () => { setErr(''); setStep(s => s + 1); window.scrollTo(0, 0); };
  const back = () => { setErr(''); setStep(s => Math.max(0, s - 1)); };

  // הרשמה חדשה: מתחילים שאלון נקי (לא נשארות תשובות מניסיון קודם בדפדפן הזה)
  useEffect(() => { if (!resume) pendingPictureIO.deleteAssessments('').catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // חוזרים מאישור המייל: הילד כבר נוצר (והשאלון כבר הועבר אליו) – ממשיכים לשלב 3
  useEffect(() => {
    if (!resume) return;
    api().assessments(resume).then(r => setPic(r.some((x: Row) => x.status === 'done') ? 'done' : 'later')).catch(() => setPic('later'));
    api().child(resume).then(c => {
      const g = Number(c.grade ?? 3), it = c.intake || {}, st = c.settings || {};
      setD(x => ({ ...x, name: c.name || '', grade: g, interests: it.interests || [], reading: it.reading || x.reading, challenges: it.challenges || [],
        ticketMinutes: st.ticketMinutes || x.ticketMinutes, helper: unNikud(st.helperName) || x.helper, notes: it.notes || '' }));
      setChildId(resume); setStep(stepsFor(g).indexOf('done'));
    }).catch(() => router.replace('/'));
  }, [resume]); // eslint-disable-line react-hooks/exhaustive-deps

  // שלב השאלון: טוענים את הילד שנוצר (שם וכיתה – ממה שההורה מילא עכשיו)
  useEffect(() => {
    if (cur !== 'picture' || !childId) return;
    let off = false;
    api().child(childId).catch(() => ({} as Row)).then(c => {
      if (off) return;
      setKid({ ...c, id: childId, name: d.name.trim() || c.name, grade: d.grade, intake: c.intake || {} }); setKidSet(c.settings || {});
    });
    return () => { off = true; };
  }, [cur, childId]); // eslint-disable-line react-hooks/exhaustive-deps

  // הילד נוצר במסד → השאלון עובר אליו מהדפדפן
  async function created(id: string) {
    setChildId(id);
    try { if (await flushPendingPicture(id)) setPic('done'); } catch {}
  }
  async function finishWithoutAccount() {
    setBusy(true); setErr('');
    try {
      await created(DEMO ? (d.grade === 0 ? 'gan' : 'demo') : await createFamilyFromIntake(d));
      setStep(steps.indexOf('done')); window.scrollTo(0, 0);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  // אחרי השאלון (או "אמשיך אחר כך"): לחשבון, או – אם כבר מחוברים – יוצרים את הילד וממשיכים לשלב המשותף
  function afterPicture(kind: 'done' | 'later') {
    setPic(kind); setErr('');
    if (childId) { setStep(steps.indexOf('done')); window.scrollTo(0, 0); return; }
    if (steps.includes('account')) next(); else finishWithoutAccount();
  }
  async function signUp(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      // השאלון נשמר גם בחשבון עצמו – כדי שאפשר יהיה לאשר את המייל גם ממכשיר אחר
      const { data, error } = await sb().auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + '/', data: { intake: d } } });
      if (error) throw error;
      if (!data.session) {
        // צריך לאשר מייל – שומרים את השאלון ונשלים אותו אחרי ההתחברות
        localStorage.setItem(PENDING_KEY, JSON.stringify(d)); setWaitEmail(true); setBusy(false); return;
      }
      await created(await createFamilyFromIntake(d));
      next();
    } catch (e2) {
      const m = (e2 as Error).message || '';
      setErr(m.includes('already registered') ? 'האימייל הזה כבר רשום. אפשר להתחבר במקום זה.' : m.includes('least 6') ? 'הסיסמה צריכה להיות לפחות 6 תווים' : m);
    }
    setBusy(false);
  }
  const goPlay = () => { startPlaying(childId); router.push('/play/' + childId); };
  const goAdmin = () => { try { localStorage.setItem('deviceRole', 'admin'); } catch {} router.push('/admin'); };

  return (
    <div className="a-auth">
      <div className={'a-auth-card w-card' + (cur === 'picture' ? ' w-wide' : '')}>
        <div className="w-phases">{PHASES.map((p, i) => <span key={p} className={i < phase ? 'ok' : i === phase ? 'on' : ''}><i>{i < phase ? '✓' : i + 1}</i>{p}</span>)}</div>
        {phase === 0 && <div className="w-dots">{steps.slice(0, steps.indexOf('picture') + 1).map((s, i) => <i key={s} className={i <= step ? 'on' : ''} />)}</div>}

        {cur === 'child' && <>
          <div className="w-emoji">👋</div>
          <h1>מי הגיבור שלנו?</h1>
          <div className="a-sub">נבנה לו הרפתקה משלו. זה ייקח שתי דקות.</div>
          <label className="a-label">השם שלו</label>
          <input className="a-input w-big" autoFocus value={d.name} onChange={e => set({ name: e.target.value })} placeholder="למשל: איתי" />
          <label className="a-label">באיזו כיתה?</label>
          <div className="w-grades"><button type="button" className={'w-grade wide' + (d.grade === 0 ? ' on' : '')} onClick={() => set({ grade: 0 })}>גן חובה</button>
            {GRADES.map((g, i) => <button key={g} type="button" className={'w-grade' + (d.grade === i + 1 ? ' on' : '')} onClick={() => set({ grade: i + 1 })}>{g}׳</button>)}</div>
          {d.grade === 0 && <div className="a-help" style={{ textAlign: 'center' }}>🐣 לגן חובה יש משחק מיוחד: אותיות וחשבון ראשון, הכול בקול ובתמונות – בלי צורך לקרוא.</div>}
          <button className="a-btn block gold w-next" disabled={!d.name.trim()} onClick={next}>המשך ←</button>
        </>}

        {cur === 'interests' && <>
          <div className="w-emoji">✨</div>
          <h1>מה {he} הכי אוהב?</h1>
          <div className="a-sub">אפשר לבחור כמה. נבנה את הסיפורים סביב זה.</div>
          <div className="w-tiles">{INTERESTS.map(x => (
            <button key={x.k} type="button" className={'w-tile' + (d.interests.includes(x.k) ? ' on' : '')} onClick={() => toggle('interests', x.k)}><span>{x.e}</span>{x.k}</button>))}</div>
          <div className="w-nav"><button className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" disabled={!d.interests.length} onClick={next}>המשך ←</button></div>
        </>}

        {cur === 'gan' && <>
          <div className="w-emoji">🦉</div>
          <h1>המשחק של {he} – במצב גן</h1>
          <div className="a-sub">אותו משחק, אותם גיבורים, אותה מפה, חנות ומרוץ – רק שהסיפור מוקרא לו בקול, וכל המשימות הן אותיות וחשבון ראשון. כל פרק מלמד אות חדשה. הוא משחק לבד, בלי לקרוא.</div>
          <div className="a-help" style={{ textAlign: 'center' }}>🔊 חשוב: הקול. בטלפון או בטאבלט – להגביר את הווליום (ובאייפון לבדוק שהמתג בצד לא על שקט).</div>
          <div className="w-nav"><button className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" onClick={next}>המשך ←</button></div>
        </>}

        {cur === 'reading' && <>
          <div className="w-emoji">📖</div>
          <h1>איך {he} קורא היום?</h1>
          <div className="a-sub">אין תשובה לא נכונה. המשחק יתאים את עצמו.</div>
          <div className="w-list">{READING.map(x => (
            <button key={x.k} type="button" className={'w-row' + (d.reading === x.k ? ' on' : '')} onClick={() => set({ reading: x.k })}><span className="e">{x.e}</span><span><b>{x.k}</b><small>{x.d}</small></span></button>))}</div>
          <label className="a-label">במה הכי קשה לו? (לא חובה)</label>
          <div className="a-chips">{CHALLENGES.map(c => <button key={c} type="button" className={'a-chip' + (d.challenges.includes(c) ? ' on' : '')} onClick={() => toggle('challenges', c)}>{c}</button>)}</div>
          <div className="w-nav"><button className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" onClick={next}>המשך ←</button></div>
        </>}

        {cur === 'helper' && <>
          <div className="w-emoji">📞</div>
          <h1>כש{he} נתקע, למי הוא מתקשר?</h1>
          <div className="a-sub">במשחק יש &quot;טלפון&quot;: הוא שולח שאלה, ואתם מקבלים התראה ושולחים לו רמז.</div>
          <div className="w-grades">{Object.keys(HELPERS).map(h => <button key={h} type="button" className={'w-grade wide' + (d.helper === h ? ' on' : '')} onClick={() => set({ helper: h })}>{h}</button>)}</div>
          <div className="a-help" style={{ textAlign: 'center' }}>הרמז שתשלחו יופיע לו מנוקד.</div>
          <div className="w-deal">🤝 <span><b>ומה עם הפרסים?</b> את זה לא קובעים לבד. בכניסה הראשונה למשחק תשבו יחד עם {he} ותסגרו את &quot;העסקה שלכם&quot;: על מה הוא מוציא את הכרטיסים – זמן מסך, קלפי כדורגל, ארוחה שאבא מכין, סרט – וכמה כל דבר עולה.</span></div>
          <div className="w-nav"><button className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" onClick={next}>המשך ←</button></div>
        </>}

        {cur === 'account' && (waitEmail ? <>
          <div className="w-emoji">📬</div>
          <h1>כמעט סיימנו!</h1>
          <div className="a-sub">שלחנו לך מייל לאישור ל-<b dir="ltr">{email}</b>.<br />לחץ על הקישור שבמייל <b>במכשיר הזה</b> – ונמשיך משם לשלב האחרון: בונים יחד עם {he} את המשחק.</div>
        </> : <form onSubmit={signUp}>
          <div className="w-emoji">🔐</div>
          <h1>חשבון הורה</h1>
          <div className="a-sub">כדי לשמור את ההתקדמות של {he}{pic === 'done' ? ' ואת התמונה שלו' : ''}, ולשלוח לך התראות.<br /><small>אחרי זה: השלב המשותף – בונים יחד עם {he} את המשחק.</small></div>
          <label className="a-label">אימייל</label>
          <input className="a-input" type="email" dir="ltr" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
          <label className="a-label">סיסמה (לפחות 6 תווים)</label>
          <input className="a-input" type="password" dir="ltr" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" />
          {err && <div className="a-msg a-err">{err}</div>}
          <div className="w-nav"><button type="button" className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" disabled={busy}>{busy ? '...' : 'יצירת חשבון ✨'}</button></div>
          <div className="a-help" style={{ textAlign: 'center', marginTop: 12 }}>כבר רשום? <a href="/login">כניסה</a></div>
        </form>)}

        {cur === 'picture' && (childId ? (kid ? <div className="w-picture">
          <PictureCard key={'db' + childId} child={kid} settings={kidSet} setSettings={setKidSet}
            embed={{ onLater: () => afterPicture('later'), onNext: () => afterPicture('done'), kicker: `התמונה של ${he}` }} />
        </div> : <div className="a-help">טוען…</div>) : <div className="w-picture">
          {err && <div className="a-msg a-err">{err}</div>}
          <PictureCard key="pending" io={pendingPictureIO} child={{ id: 'pending', name: d.name.trim(), grade: d.grade, intake: { reading: d.reading, interests: d.interests, challenges: d.challenges } }}
            settings={kidSet} setSettings={setKidSet}
            embed={{ onLater: () => afterPicture('later'), onNext: () => afterPicture('done'), kicker: 'שלב 1 · ההורה לבד · מומלץ' }} />
          {busy && <div className="a-help" style={{ textAlign: 'center' }}>שומרים…</div>}
        </div>)}

        {cur === 'done' && <>
          <div className="w-emoji">🤝</div>
          <h1>עכשיו – ביחד עם {he}!</h1>
          <div className="a-sub">השלב האחרון: קוראים ל{he}, יושבים יחד מול המסך ובונים את המשחק שלו. בערך 5 דקות.</div>
          <div className="w-together">
            <div><span>🧒</span><b>{he} בוחר</b> מה מעניין אותו ואיך הוא אוהב לשחק</div>
            <div><span>🎯</span><b>אתם בוחרים</b> מה לחזק{pic === 'done' ? ' – כבר מסומן לפי השאלון' : ''}</div>
            <div><span>🎟️</span><b>וביחד סוגרים את העסקה:</b> על מה מוציאים את הכרטיסים – זמן מסך, קלפי כדורגל, סרט – וכמה כל דבר עולה</div>
          </div>
          <button className="a-btn block gold w-next" onClick={goPlay}>🤝 {he === 'הוא' ? 'מתחילים יחד' : `${he} כאן – מתחילים יחד`} ←</button>
          {pic !== 'done' && <div className="w-pic">🧩 <span><b>{pic === 'later' ? 'השאלון מחכה לך' : 'מומלץ'}: התמונה של {he}.</b> 5–12 דק׳, ואפשר לעצור באמצע. גם אחר כך – באזור ההורים.</span>
            <button className="a-btn light" onClick={() => { setPic(''); setStep(steps.indexOf('picture')); window.scrollTo(0, 0); }}>לשאלון ←</button></div>}
          {gan ? <div className="w-tips">
            <div>🔊 <span>הקול הוא העיקר: הגבירו את הווליום (ובאייפון – לבדוק שהמתג בצד לא על שקט).</span></div>
            <div>🌙 <span>כל יום נפתחים דפים חדשים בסיפור. כשהם נגמרים – מחכים למחר.</span></div>
          </div> : <div className="w-tips">
            <div>📖 <span>אחרי הבנייה המשותפת – תנו לו לשחק לבד. אם הוא נתקע, יש רמזים, וגם &quot;טלפון ל{d.helper}&quot;.</span></div>
            <div>🌙 <span>כל יום נפתחים 2 דפים חדשים. כשהם נגמרים, הוא יחכה למחר. זה בכוונה.</span></div>
          </div>}
          <button className="a-btn block light" onClick={goAdmin}>📱 {he} לא לידי עכשיו – לאזור ההורים</button>
          <div className="a-help" style={{ textAlign: 'center', marginTop: 10 }}>הבנייה המשותפת תיפתח בפעם הראשונה ש{he} נכנס למשחק, בכל מכשיר.</div>
        </>}
      </div>
    </div>
  );
}
