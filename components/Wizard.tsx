'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { api, type Row, pendingPictureIO, flushPendingPicture } from '@/lib/admin';
import PictureCard from '@/components/admin/PictureCard';
import { startPlaying } from '@/lib/install';
import ParentPhone from '@/components/ParentPhone';
import { authErrorHe } from '@/lib/authErrors';
import { gAdult } from '@/lib/gender.js';
import GoogleButton from '@/components/GoogleButton';
import { nikudDefault } from '@/lib/game/diagnose.js';
import { ladderFor } from '@/lib/game/rewards.js';
import { maleHe } from '@/lib/male.js';

/* הרשמה בארבעה שלבים (אותם ארבעה בפס ההתקדמות; בדף הנחיתה – שלושה צעדים, חשבון וטלפון בצעד אחד):
   1. על הילד – ההורה לבד: פרטים בסיסיים (שם, בן/בת, כיתה, מי עוזר) + "התמונה של הילד" (שאלון לפי הגיל, אפשר "אמשיך אחר כך").
      עד שיש חשבון השאלון נשמר בדפדפן בלבד, ועובר למסד ברגע שהילד נוצר.
   2. חשבון הורה (מייל וסיסמה).
   3. הטלפון שלכם – התקנה + התראות (אפשר לדלג).
   4. בונים יחד את המשחק – ההורה והילד, בכניסה הראשונה למשחק.
   withAccount=false כשההורה כבר מחובר (למשל מוסיף ילד נוסף) – בלי שלב 2.
   resume=<childId> – חוזרים מאישור המייל: הילד כבר נוצר, ממשיכים לשלב 3.
   הטיוטה (שלב + פרטים) נשמרת ב־sessionStorage – כפתור "אחורה" בדפדפן או רענון לא מוחקים את מה שמילאו. נמחקת בסיום. */

const READING = [
  { k: 'עוד לומד את האותיות', e: '🔤', d: 'מזהה חלק מהאותיות' },
  { k: 'קורא עם ניקוד, לאט', e: '🐢', d: 'מפענח מילה אחרי מילה' },
  { k: 'קורא עם ניקוד, בשטף', e: '🐇', d: 'קורא משפטים בקלות' },
  { k: 'קורא בלי ניקוד', e: '🚀', d: 'קורא ספרים לבד' },
];
// ברירת מחדל לפי הכיתה, עד שההורה ממלא את השאלון (שם יש את השאלה המדויקת) – המשחק ממילא מתאים את עצמו תוך כדי
const readingFor = (g: number) => READING[g <= 2 ? 1 : g <= 4 ? 2 : 3].k;
const HELPERS: Record<string, string> = { 'אבא': 'אַבָּא', 'אמא': 'אִמָּא', 'סבא': 'סַבָּא', 'סבתא': 'סַבְתָּא' };
const GRADES = ['א', 'ב', 'ג', 'ד', 'ה', 'ו'];
export const PENDING_KEY = 'pendingIntake';
const DRAFT_KEY = 'wizardDraft';
const draftKey = (withAccount: boolean) => DRAFT_KEY + (withAccount ? ':start' : ':add');
/** מוחקים את טיוטת ההרשמה (בסיום, או כשהילד נוצר אחרי אישור המייל) */
export function clearWizardDraft() { try { sessionStorage.removeItem(draftKey(true)); sessionStorage.removeItem(draftKey(false)); } catch {} }

type Data = { name: string; gender?: 'm' | 'f'; grade: number; interests: string[]; reading: string; challenges: string[]; ticketMinutes: number; helper: string; notes: string; kinderMinutes?: number };

export async function createFamilyFromIntake(d: Data): Promise<string> {
  const g = d.gender === 'f' ? 'f' : 'm', reading = d.grade === 0 ? 'עוד לומד את האותיות' : d.reading || readingFor(d.grade);
  // בן/בת + ניקוד לפי הגיל והקריאה – בהגדרות הילד (ההורה יכול לשנות באזור ההורים)
  const base = { gender: g, nikud: nikudDefault(d.grade, reading), econ: 2 };
  const { data, error } = await sb().rpc('create_family_with_child', {
    p_family_name: '', p_child_name: d.name.trim(), p_grade: d.grade,
    p_intake: d.grade === 0 ? { stage: 'gan', reading: 'עוד לומד את האותיות', interests: d.interests, notes: d.notes, filled_at: new Date().toISOString() }
      : { reading: d.reading || readingFor(d.grade), interests: d.interests, challenges: d.challenges, notes: d.notes, filled_at: new Date().toISOString() },
    p_settings: d.grade === 0 ? { ...base, mode: 'kinder', helperName: HELPERS[d.helper] || d.helper, ticketMinutes: d.ticketMinutes }
      : { ...base, helperName: HELPERS[d.helper] || d.helper, ticketMinutes: d.ticketMinutes },
  });
  if (error) throw error;
  return String(data);
}

const unNikud = (s: string) => String(s || '').replace(/[\u0591-\u05C7]/g, '');

export default function Wizard({ withAccount, resume }: { withAccount: boolean; resume?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  // grade: -1 = עוד לא בחרו (אין ברירת מחדל – ההורה בוחר בעצמו)
  const [d, setD] = useState<Data>({ name: '', gender: undefined, grade: -1, interests: [], reading: '', challenges: [], ticketMinutes: 5, helper: 'אבא', notes: '' });
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [waitEmail, setWaitEmail] = useState(false);
  const [childId, setChildId] = useState('');
  const [sent, setSent] = useState(''), [resendAt, setResendAt] = useState(0);
  const [kid, setKid] = useState<Row | null>(null), [kidSet, setKidSet] = useState<Row>({});
  const [pic, setPic] = useState<'' | 'done' | 'later'>('');
  const [tried, setTried] = useState(false);          // לחצו "המשך" בלי למלא הכול – מראים מה חסר
  const [restored, setRestored] = useState(false);    // הטיוטה נטענה (רק אחרי זה שומרים)
  const [picIntro, setPicIntro] = useState(true);     // השאלון במסך הפתיחה שלו (שם מוצג "→ חזרה")
  const picRef = useRef<HTMLDivElement>(null);
  const set = (p: Partial<Data>) => setD({ ...d, ...p });
  const girl = d.gender === 'f', G = gAdult(d.gender || 'm', d.name);   // 👧 בת – כל הטקסטים להורה בלשון נקבה
  const he = d.name.trim() || (girl ? 'היא' : 'הוא');

  const gan = d.grade === 0;   // גן חובה: משחק אחר לגמרי (אותיות וחשבון בקול). שאלון ופרסים – כמו בשאר הכיתות
  // בלי כפילויות: רמת הקריאה והקשיים – בשאלון "התמונה של הילד"; מה מעניין אותו – הילד בוחר בעצמו בשלב המשותף
  // חזרה מאישור המייל (resume): אותם ארבעה שלבים – שני הראשונים כבר מסומנים ✓, וממשיכים ל"הטלפון שלכם"
  const signup = (withAccount || !!resume) && !DEMO;
  const stepsFor = (_g: number) => ['child', 'helper', 'prizes', 'picture', ...(signup ? ['account', 'phone'] : []), 'done'];
  const steps = stepsFor(d.grade);
  const cur = steps[step];
  const PHASES = (signup ? ['על הילד', 'חשבון הורה', 'הטלפון שלכם', 'בונים יחד'] : ['על הילד', 'בונים יחד']).map(x => G(x));
  const phase = cur === 'done' ? PHASES.length - 1 : cur === 'phone' ? 2 : cur === 'account' ? 1 : 0;
  const next = () => { setErr(''); setStep(s => s + 1); window.scrollTo(0, 0); };
  const back = () => { setErr(''); setStep(s => Math.max(0, s - 1)); };

  // הרשמה חדשה: ממשיכים מהטיוטה (חזרו עם "אחורה"/"קדימה" או רעננו), ואם אין – מתחילים שאלון נקי
  useEffect(() => {
    if (resume) return;
    let saved: Row | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(draftKey(withAccount)) || 'null'); } catch {}
    if (saved && saved.d && typeof saved.d.name === 'string') {
      setD(x => ({ ...x, ...saved!.d })); setPic(saved.pic || ''); if (saved.childId) setChildId(String(saved.childId));
      setStep(Math.max(0, Math.min(+saved.step || 0, steps.length - 1)));
    } else pendingPictureIO.deleteAssessments('').catch(() => {});
    setRestored(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (resume || !restored) return;
    try { sessionStorage.setItem(draftKey(withAccount), JSON.stringify({ step, d, pic, childId })); } catch {}
  }, [step, d, pic, childId, restored]); // eslint-disable-line react-hooks/exhaustive-deps

  // "→ חזרה" מתחת לשאלון – רק כשהשאלון במסך הפתיחה שלו (לא באמצע השאלות)
  useEffect(() => {
    const el = picRef.current;
    if (cur !== 'picture' || !el) return;
    const check = () => setPicIntro(!!el.querySelector('.dg-intro'));
    check();
    const mo = new MutationObserver(check); mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [cur, childId, kid]);

  // חוזרים מאישור המייל: הילד כבר נוצר (והשאלון כבר הועבר אליו) – ממשיכים לשלב 3
  useEffect(() => {
    if (!resume) return;
    api().assessments(resume).then(r => setPic(r.some((x: Row) => x.status === 'done') ? 'done' : 'later')).catch(() => setPic('later'));
    api().child(resume).then(c => {
      const g = Number(c.grade ?? 3), it = c.intake || {}, st = c.settings || {};
      setD(x => ({ ...x, name: c.name || '', gender: st.gender === 'f' ? 'f' : 'm', grade: g, interests: it.interests || [], reading: it.reading || x.reading, challenges: it.challenges || [],
        ticketMinutes: st.ticketMinutes || x.ticketMinutes, helper: unNikud(st.helperName) || x.helper, notes: it.notes || '' }));
      setChildId(resume); const sf = stepsFor(g); setStep(sf.includes('phone') ? sf.indexOf('phone') : sf.indexOf('done'));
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
      const id = DEMO ? (d.grade === 0 ? 'gan' : 'demo') : await createFamilyFromIntake(d);
      if (DEMO) {   // בהדגמה: בן/בת וניקוד נשמרים בהגדרות של ילד ההדגמה
        const c = await api().child(id).catch(() => null);
        if (c) await api().saveSettings(id, { ...(c.settings || {}), gender: d.gender || 'm', nikud: nikudDefault(d.grade, d.reading) });
      }
      await created(id);
      setStep(steps.indexOf('done')); window.scrollTo(0, 0);
    } catch (e) { setErr(authErrorHe(e)); }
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
        localStorage.setItem(PENDING_KEY, JSON.stringify(d)); setWaitEmail(true); setResendAt(Date.now() + 60000); setBusy(false); return;
      }
      await created(await createFamilyFromIntake(d));
      next();
    } catch (e2) { setErr(authErrorHe(e2)); }
    setBusy(false);
  }
  // 📬 לא הגיע מייל? שולחים שוב (אפשר פעם בדקה)
  async function resend() {
    if (Date.now() < resendAt) { setErr('אפשר לשלוח שוב בעוד רגע – המייל לפעמים מתעכב דקה-שתיים.'); return; }
    setBusy(true); setErr(''); setSent('');
    try {
      const { error } = await sb().auth.resend({ type: 'signup', email, options: { emailRedirectTo: window.location.origin + '/' } });
      if (error) throw error;
      setSent('שלחנו שוב ✔ בדקו גם בתיקיית הספאם / קידומי מכירות.'); setResendAt(Date.now() + 60000);
    } catch (e) { setErr(authErrorHe(e)); }
    setBusy(false);
  }
  // ✅ אישרו את המייל (גם בטלפון) – מתחברים כאן עם אותה סיסמה וממשיכים
  async function confirmedHere() {
    setBusy(true); setErr(''); setSent('');
    try {
      const { error } = await sb().auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.replace('/');
    } catch (e) {
      const m = String((e as Error).message || '').toLowerCase();
      setErr(m.includes('not confirmed') ? 'עוד לא ראינו אישור. לחצו על הקישור שבמייל, ואז שוב על הכפתור הזה.' : authErrorHe(e));
    }
    setBusy(false);
  }
  const goPlay = () => { clearWizardDraft(); startPlaying(childId); router.push('/play/' + childId); };
  const goAdmin = () => { clearWizardDraft(); try { localStorage.setItem('deviceRole', 'admin'); } catch {} router.push('/admin'); };
  // מה חסר בשלב הראשון (במקום כפתור "המשך" נעול בלי הסבר)
  const missing = !d.name.trim() ? 'רק לכתוב את השם' : !d.gender ? 'רק לבחור למעלה: ילד או ילדה' : d.grade < 0 ? 'רק לבחור באיזו כיתה (או גן חובה)' : '';

  return (
    <div className="a-auth">
      <div className={'a-auth-card w-card' + (cur === 'picture' ? ' w-wide' : '')}>
        <div className="w-phases">{PHASES.map((p, i) => <span key={p} className={i < phase ? 'ok' : i === phase ? 'on' : ''}><i style={i > phase ? { background: '#ddd6ee', color: '#3b2a8a' } : undefined}>{i < phase ? '✓' : i + 1}</i>{p}</span>)}</div>
        {phase === 0 && <div className="w-dots">{steps.slice(0, steps.indexOf('picture') + 1).map((s, i) => <i key={s} className={i <= step ? 'on' : ''} />)}</div>}

        {cur === 'child' && <>
          <div className="w-emoji">👋</div>
          <h1>{!d.gender ? 'למי נבנה את ההרפתקה?' : girl ? 'מי הגיבורה שלנו?' : 'מי הגיבור שלנו?'}</h1>
          <div className="a-sub">{d.gender ? G('נבנה לו הרפתקה משלו.') : 'הרפתקה אישית, בהתאמה מלאה.'} זה ייקח שתי דקות.</div>
          <label className="a-label">ילד או ילדה?</label>
          <div className="w-grades w-gender">{([['m', '👦 ילד'], ['f', '👧 ילדה']] as const).map(([k, l]) => <button key={k} type="button" className={'w-grade wide' + (d.gender === k ? ' on' : '')} onClick={() => set({ gender: k })}>{l}</button>)}</div>
          <label className="a-label">{G('השם שלו')}</label>
          <input className="a-input w-big" autoFocus value={d.name} onChange={e => set({ name: e.target.value })} placeholder={girl ? 'למשל: נועה' : 'למשל: איתי'} />
          <label className="a-label">באיזו כיתה?</label>
          <div className="w-grades w-gradegrid"><button type="button" className={'w-grade wide' + (d.grade === 0 ? ' on' : '')} onClick={() => set({ grade: 0 })}>גן חובה</button>
            {GRADES.map((g, i) => <button key={g} type="button" className={'w-grade' + (d.grade === i + 1 ? ' on' : '')} onClick={() => set({ grade: i + 1 })}>{g}׳</button>)}</div>
          {d.grade === 0 && <div className="a-help" style={{ textAlign: 'center' }}>🐣 לגן יש משחק מיוחד – הכול בקול, בלי לקרוא. 🔊 כדאי להגביר את הווליום.</div>}
          {missing && (tried || (d.name.trim() && !d.gender)) && <div className="a-help" role="alert" style={{ textAlign: 'center' }}>👆 {missing}</div>}
          <button className="a-btn block gold w-next" aria-disabled={!!missing} style={missing ? { opacity: 0.6 } : undefined} onClick={() => { if (missing) setTried(true); else { setTried(false); next(); } }}>המשך ←</button>
        </>}

        {cur === 'helper' && <>
          <div className="w-emoji">📞</div>
          <h1>כש{he} {G('נתקע, למי הוא מתקשר?')}</h1>
          <div className="a-sub">במשחק יש &quot;טלפון&quot;: {G('הוא שולח שאלה, ואתם מקבלים התראה ושולחים לו רמז.')}</div>
          <div className="w-grades">{Object.keys(HELPERS).map(h => <button key={h} type="button" className={'w-grade wide' + (d.helper === h ? ' on' : '')} onClick={() => set({ helper: h })}>{h}</button>)}</div>
          <div className="w-nav"><button className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" onClick={next}>המשך ←</button></div>
        </>}

        {cur === 'prizes' && <>
          <div className="w-emoji">🎟️</div>
          <h1>איך {he} {G('מרוויח')} פרסים?</h1>
          <div className="a-sub">{G('הוא לומד במשחק, ומקבל פרסים אמיתיים מכם.')}</div>
          <div className="w-flow">
            <div><span>📖</span><b>{G('מצליח בדף')}</b><small>{d.grade === 0 ? G('משחק ועונה נכון') : G('קורא ועונה נכון')}</small></div>
            <em>←</em>
            <div><span>🎟️</span><b>{G('מקבל כרטיס')}</b><small>עד 3 ביום</small></div>
            <em>←</em>
            <div><span>🎁</span><b>{G('מחליף בפרס')}</b><small>שאתם קבעתם</small></div>
          </div>
          <label className="a-label">לדוגמה – כמה כרטיסים עולה כל פרס:</label>
          <div className="w-ladder">{ladderFor(d.grade).filter(r => ['story', 'board', 'icecream', 'movie', 'pickmovie', 'late', 'friends', 'funday'].includes(r.id)).map(r =>
            <div key={r.id}><span>{r.e}</span><b>{maleHe(r.title)}</b><i>{r.price} 🎟️</i></div>)}</div>
          <div className="w-deal">🤝 <span><b>את הרשימה האמיתית סוגרים ביחד</b> – {he} ואתם, בכניסה הראשונה למשחק. כל פרס עובר דרככם, ואפשר לשנות מתי שרוצים.</span></div>
          <div className="w-nav"><button className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" onClick={next}>הבנתי, לשאלון ←</button></div>
        </>}

        {cur === 'account' && (waitEmail ? <>
          <div className="w-emoji">📬</div>
          <h1>כמעט סיימנו!</h1>
          <div className="a-sub">שלחנו מייל לאישור לכתובת:</div>
          <div className="w-mail" dir="ltr">{email}</div>
          <div className="a-sub">פתחו את המייל ולחצו על הקישור שבו. אפשר גם בטלפון – ואז חזרו לכאן ולחצו על הכפתור למטה. כל מה שמילאתם שמור.</div>
          {err && <div className="a-msg a-err">{err}</div>}
          {sent && <div className="a-msg">{sent}</div>}
          <button className="a-btn block gold" disabled={busy} onClick={confirmedHere}>{busy ? '...' : 'אישרתי את המייל – ממשיכים ←'}</button>
          <div className="w-nav" style={{ marginTop: 10 }}>
            <button className="a-btn light" disabled={busy} onClick={resend}>📨 לא הגיע? שלחו שוב</button>
            <button className="a-btn light" disabled={busy} onClick={() => { setWaitEmail(false); setErr(''); setSent(''); }}>✏️ טעות בכתובת</button>
          </div>
          <div className="a-help" style={{ textAlign: 'center', marginTop: 10 }}>המייל מגיע בדרך כלל תוך דקה. כדאי לבדוק גם בספאם.</div>
        </> : <form onSubmit={signUp}>
          <div className="w-emoji">🔐</div>
          <h1>חשבון הורה</h1>
          <div className="a-sub">כדי לשמור את ההתקדמות של {he}{pic === 'done' ? G(' ואת התמונה שלו') : ''}, ולשלוח לכם התראות.</div>
          <GoogleButton next="/" label="יצירת חשבון עם Google" before={() => { try { localStorage.setItem(PENDING_KEY, JSON.stringify(d)); } catch {} }} onError={setErr} />
          <label className="a-label">אימייל</label>
          <input className="a-input" type="email" dir="ltr" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="name@example.com" />
          <label className="a-label">סיסמה (לפחות 6 תווים)</label>
          <input className="a-input" type="password" dir="ltr" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" placeholder="לפחות 6 תווים" />
          {err && <div className="a-msg a-err">{err}</div>}
          <div className="w-nav"><button type="button" className="a-btn light" onClick={back}>→ חזרה</button><button className="a-btn gold" disabled={busy}>{busy ? '...' : 'יצירת חשבון ✨'}</button></div>
          <div className="a-help" style={{ textAlign: 'center', marginTop: 12 }}>בהרשמה אתם מסכימים ל<a href="/terms" target="_blank" rel="noopener noreferrer">תנאי השימוש</a> ול<a href="/privacy" target="_blank" rel="noopener noreferrer">מדיניות הפרטיות</a>.</div>
          <div className="a-help" style={{ textAlign: 'center', marginTop: 8 }}>כבר רשומים? <a href="/login">כניסה</a></div>
        </form>)}

        {cur === 'picture' && (childId ? (kid ? <div className="w-picture" ref={picRef}>
          <PictureCard key={'db' + childId} child={kid} settings={kidSet} setSettings={setKidSet}
            embed={{ onLater: () => afterPicture('later'), onNext: () => afterPicture('done'), kicker: 'שאלון להורים · ההורה לבד' }} />
        </div> : <div className="a-help">טוען…</div>) : <div className="w-picture" ref={picRef}>
          {err && <div className="a-msg a-err">{err}</div>}
          <PictureCard key="pending" io={pendingPictureIO} child={{ id: 'pending', name: d.name.trim(), gender: d.gender, grade: d.grade, intake: { reading: d.reading || readingFor(d.grade), interests: d.interests, challenges: d.challenges } }}
            settings={kidSet} setSettings={setKidSet}
            embed={{ onLater: () => afterPicture('later'), onNext: () => afterPicture('done'), kicker: 'שלב 1 · ההורה לבד · מומלץ' }} />
          {busy && <div className="a-help" style={{ textAlign: 'center' }}>שומרים…</div>}
        </div>)}
        {/* "→ חזרה" לשלב הפרסים (ומשם לפרטים) – לפני שהילד נוצר. אחרי שנוצר, "אמשיך אחר כך" כבר מחזיר לשלב האחרון */}
        {cur === 'picture' && picIntro && !childId && <div className="w-nav" style={{ marginTop: 12 }}><button className="a-btn light" onClick={back}>→ חזרה</button></div>}

        {cur === 'phone' && <ParentPhone name={d.name.trim()} girl={girl} onDone={next} onLater={next} />}

        {cur === 'done' && <>
          <div className="w-emoji">🤝</div>
          <h1>עכשיו – ביחד עם {he}!</h1>
          <div className="a-sub">קוראים ל{he} ובונים יחד את המשחק. שתי דקות.</div>
          <div className="w-together">
            <div><span>{girl ? '👧' : '🧒'}</span><b>{he} {G('בוחר')}</b> {G('מה מעניין אותו')}</div>
            <div><span>🎟️</span><b>סוגרים יחד</b> על מה מוציאים את הכרטיסים</div>
            <div><span>📅</span><b>קובעים</b> מתי משחקים</div>
          </div>
          <button className="a-btn block gold w-next" onClick={goPlay}>🤝 {!d.name.trim() ? 'מתחילים יחד' : `${he} כאן – מתחילים יחד`} ←</button>
          {pic !== 'done' && <div className="w-pic">🧩 <span><b>{pic === 'later' ? 'השאלון מחכה לכם' : 'מומלץ'}: שאלון קצר על {he}.</b> 5–10 דקות.</span>
            <button className="a-btn light" onClick={() => { setPic(''); setStep(steps.indexOf('picture')); window.scrollTo(0, 0); }}>לשאלון ←</button></div>}
          {gan && <div className="w-tips"><div>🔊 <span>הקול הוא העיקר – הגבירו את הווליום.</span></div></div>}
          <button className="a-btn block light" style={{ marginTop: 12 }} onClick={goAdmin}>📱 {he} לא לידי עכשיו – לאזור ההורים</button>
        </>}
      </div>
    </div>
  );
}
