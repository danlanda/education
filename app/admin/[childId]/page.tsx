'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { LifelineCard, RedemptionCard, ReplyBox } from '@/components/admin/Cards';
import { KeeperHead } from '@/components/Art';
import { KinderLearn } from '@/components/admin/KinderView';
import LingCard, { TimesCard } from '@/components/admin/LingCard';
import Grade3Card, { GanReadyCard } from '@/components/admin/Grade3Card';
import VideosCard from '@/components/admin/VideosCard';
import PictureCard from '@/components/admin/PictureCard';
import PaperCard from '@/components/admin/PaperCard';
import CurriculumCard from '@/components/admin/CurriculumCard';
import { MT_PARENT } from '@/lib/game/mathcurr.js';
import PlanCard from '@/components/admin/PlanCard';
import { gAdult, genderOf, setPageG, gw, femKid } from '@/lib/gender.js';
import { plainHe } from '@/lib/parentTodo.js';
// 👧 בן/בת: כל הטקסטים על הילד בעמוד הזה עוברים דרך G (נקבע לפי הילד שבעמוד, ב-ChildView).
// מילים שלא מדברות על הילד (הגיבור בסיפור, היעד, הנגן) – נשארות מחוץ ל-G. פעלים ש-G לא תופס – W(זכר, נקבה)
let G = gAdult('m'), GND: 'm' | 'f' = 'm';
const W = (m: string, f: string) => gw(GND, m, f);
const GRADE_L = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳'];
const gradeName = (g: unknown) => (g === 0 || g === '0' ? 'גן חובה' : GRADE_L[+(g as number)] ? 'כיתה ' + GRADE_L[+(g as number)] : 'כיתה לא צוינה');
/** "טעות אחת" / "3 טעויות" */
const cnt = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`);
const isKinder = (child: Row, settings?: Row) => child.grade === 0 || child.grade === '0' || (settings?.mode || child.settings?.mode) === 'kinder';
import { api, vowelize, fmtTime, saveSettingsFrom, savedRecently, type Row } from '@/lib/admin';
import { LEVELS, settingsOf, upgradeEcon, rampStep, RAMP_DAYS, DEFAULT_SETTINGS } from '@/lib/game/content.js';
import { ITEMS as SHOP } from '@/lib/game/avatar.js';
import { JOINT, JOINT_CATS, JOINT_REWARD } from '@/lib/game/joint.js';
import { READ_LEVELS, LEARN_CHALLENGES } from '@/lib/game/learner.js';
import { VIDEOS, videoStatus } from '@/lib/game/videos.js';
import { rewardsOf, isOwed, prizeTitle, itemTitle, rewardsToSave, minutesPerTicket, REWARD_ICONS, guessIcon } from '@/lib/game/rewards.js';
import { challengeProgress, CHALLENGE_REWARD, CHALLENGE_REASON, CHALLENGE_TABLES } from '@/lib/game/times.js';
const NUDGE_NAME: Record<string, string> = { 'w:history': 'עולם הגיבורים', 'w:stories': 'עולם הסיפורים', 'w:science': 'עולם המדע', 'w:magic': 'עולם הקסם', 'w:nature': 'עולם הטבע', 'w:geo': 'עולם הגאוגרפיה', 'w:lab': 'מעבדת המדע',
  's:math': 'זירת החשבון', 's:times': 'לוח הכפל', 's:en': 'אנגלית באוזן', 's:tutor': 'שיעור עם דיאנה', 's:duel': 'הדו-קרב', 's:write': 'סדנת הכתיבה', 's:riddle': 'מערת החידות', 's:money': 'הדוכן בחוף' };
const BIZ_EV: Record<string, string> = { hanukkah: 'חנוכה', purim: 'פורים', pesach: 'פסח', atzmaut: 'יום העצמאות', lagbaomer: 'ל"ג בעומר', shavuot: 'שבועות', roshhashana: 'ראש השנה', kippur: 'יום כיפור', sukkot: 'סוכות',
  vac_summer: 'החופש הגדול', vac_pesach: 'חופשת פסח', vac_sukkot: 'חופשת סוכות', pollution: 'זיהום בים', rival: 'מתחרה', rivalgone: 'המתחרה נסגר', costup: 'הספק העלה מחיר', sale: 'מבצע אצל הספק', tourists: 'תיירים', dayoff: 'יום חופש בבתי הספר', lifeguards: 'שביתת מצילים' };

const NIKUD = /[֑-ׇ]/g;
const plain = (s: string) => String(s || '').replace(NIKUD, '');
/** טקסט של המשחק → להורה: בלי ניקוד ובכתיב מלא (גיבור, צייר, סיפור...) */
const ph = (s: string, g: 'm' | 'f' = 'm') => plainHe(s, g);
const ALL_LEVELS: Row[] = Object.values(LEVELS as Record<string, Row[]>).flat();
// עונות: כל גיבור הוא עונה של כמה פרקים
const SEASONS: { name: string; levels: Row[] }[] = [];
ALL_LEVELS.filter(l => !l.locked).forEach(l => { if (l.chapter || !SEASONS.length) SEASONS.push({ name: ph(l.chapter || l.title), levels: [] }); SEASONS[SEASONS.length - 1].levels.push(l); });
const levelTitle = (id: string) => id === 'practice' ? 'סדנת הכתיבה' : ph(ALL_LEVELS.find(l => l.id === id)?.title || id || '');
/** 4 לשוניות בלבד. השאלון, תוכנית הלימודים והחידות – נפתחים מתוך "הגדרות"; מכתבים וגלגל הצלה – בתוך "פרסים ומכתבים" */
const TABS = [
  { id: 'overview', t: '📊 סקירה' }, { id: 'together', t: '🤝 עושים יחד' }, { id: 'rewards', t: '🎁 פרסים ומכתבים' }, { id: 'settings', t: '⚙️ הגדרות' },
];
const TAB_OF: Record<string, string> = { picture: 'settings', curr: 'settings', riddles: 'settings', letters: 'rewards', lifeline: 'rewards' };

export default function ChildAdmin() {
  const { childId } = useParams<{ childId: string }>();
  return (
    <AdminShell title="אזור הורים" back="/admin">
      {kids => { const k = kids.find(x => x.id === childId); return k ? <ChildView child={k} /> : (
        <div className="a-card"><h2>🤔 לא מצאנו את הילד הזה</h2>
          <p className="a-help">אולי הקישור ישן, או שהילד כבר לא ברשימה של החשבון הזה.</p>
          <a className="a-btn" href="/admin" style={{ textDecoration: 'none', display: 'inline-block' }}>→ חזרה לאזור ההורים</a></div>); }}
    </AdminShell>
  );
}

function ChildView({ child }: { child: Row }) {
  const [tab, setTab] = useState('overview');
  const [d, setD] = useState<Row | null>(null);
  const [settings, setSettings] = useState<Row>(settingsOf(child.settings));
  const gnd: 'm' | 'f' = settings.gender ? (settings.gender === 'f' ? 'f' : 'm') : genderOf(child);   // אחרי שמירה בהגדרות – מיד
  G = gAdult(gnd, child.name); GND = gnd; setPageG(gnd, child.name);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab'); if (!t) return;
    if (t === 'letters' || t === 'lifeline') { setTab('rewards'); setTimeout(() => document.getElementById('sec-' + t)?.scrollIntoView({ behavior: 'smooth' }), 600); } else setTab(t);
  }, []);
  const load = useCallback(async () => {
    const a = api(), id = child.id;
    const [state, events, ledger, reds, letters, lifelines, riddles, drawings, papers] = await Promise.all([
      a.state(id), a.events(id, 40), a.ledger(id), a.redemptions([id]), a.letters(id), a.lifelines([id]), a.riddles(id), a.drawings(id).catch(() => []), a.papers(id).catch(() => []),
    ]);
    // 🔄 ההגדרות העדכניות של הילד (למשל פרסים או שעה שנקבעו יחד במשחק) – אבל לא מיד אחרי שמירה כאן
    if (!savedRecently()) { const c = await a.child(id).catch(() => null); if (c && !savedRecently()) { const fresh = settingsOf(c.settings); setSettings(cur => (JSON.stringify(cur) === JSON.stringify(fresh) ? cur : fresh)); } }
    setD({ state, events: events.filter((e: Row) => e.type !== 'drawing' && e.type !== 'paper' && e.type !== 'push_sub' && e.type !== 'push_remind' && e.type !== 'push_slot' && e.type !== 'push_week' && e.type !== 'parent_todo' && e.type !== 'plan_invite'), drawings, papers, ledger, reds, letters, lifelines, riddles, balance: ledger.reduce((s: number, r: Row) => s + r.delta, 0) });
  }, [child.id]);
  useEffect(() => { load(); return api().live(load); }, [load]);

  if (!d) return <div className="a-card">טוען…</div>;
  const s = d.state || {};
  const badge: Record<string, number> = {
    rewards: d.reds.filter((r: Row) => r.status === 'pending').length + d.ledger.filter((r: Row) => isOwed(r.reason)).length
      + d.letters.filter((l: Row) => !l.reply).length + d.lifelines.filter((l: Row) => l.status === 'open').length,
  };
  const on = TAB_OF[tab] || tab, go = (id: string) => { setTab(id); history.replaceState(null, '', '?tab=' + id); window.scrollTo({ top: 0 }); };
  return (
    <>
      <div className="a-card"><div className="a-child-card"><KeeperHead equipped={s.equipped} look={s.look} /><div className="a-grow"><b style={{ fontSize: 22 }}>{child.name}</b>
        <div className="a-help">🪙 {s.coins || 0} מטבעות · 🎟️ {d.balance} כרטיסים</div></div></div></div>
      <div className="a-tabs">{TABS.map(t => (
        <button key={t.id} className={'a-tab' + (on === t.id ? ' on' : '')} onClick={() => go(t.id)}>
          {t.t}{badge[t.id] ? <span className="a-badge">{badge[t.id]}</span> : null}
        </button>))}</div>
      {TAB_OF[tab] === 'settings' && <button className="a-back" onClick={() => go('settings')}>→ חזרה להגדרות</button>}
      {tab === 'overview' && <Overview d={d} child={child} settings={settings} setSettings={setSettings} reload={load} />}
      {tab === 'together' && <Together d={d} child={child} settings={settings} setSettings={setSettings} reload={load} />}
      {tab === 'picture' && <PictureCard child={child} settings={settings} setSettings={setSettings}
        io={{ ...api(), saveSettings: async (cid: string, next: Row) => { setSettings(await saveSettingsFrom(cid, settings, next)); } }} />}
      {tab === 'curr' && <CurriculumCard child={child} s={s} settings={settings} setSettings={setSettings} onGrade={() => location.reload()} />}
      {tab === 'rewards' && <>
        <Rewards d={d} child={child} settings={settings} setSettings={setSettings} reload={load} />
        <h2 className="a-sec" id="sec-letters">✉️ מכתבים</h2><Letters d={d} girl={gnd === 'f'} reload={load} />
        <h2 className="a-sec" id="sec-lifeline">📞 גלגל הצלה</h2><Lifelines d={d} girl={gnd === 'f'} reload={load} />
      </>}
      {tab === 'riddles' && <Riddles d={d} child={child} reload={load} />}
      {tab === 'settings' && <>
        <div className="a-card a-links">
          <button className="a-linkrow" onClick={() => go('picture')}><span>🧩</span><b>השאלון על {child.name}<small>איפה לשים דגש – המשחק מתאים את עצמו</small></b><em>←</em></button>
          {!isKinder(child, settings) && <button className="a-linkrow" onClick={() => go('curr')}><span>📚</span><b>כיתה ותוכנית הלימודים<small>{G`מה לומדים השנה, ואיפה ${child.name} עומד`}</small></b><em>←</em></button>}
          <button className="a-linkrow" onClick={() => go('riddles')}><span>📜</span><b>חידות שאתם כותבים<small>חידה אישית מכם – מופיעה במשחק</small></b><em>←</em></button>
        </div>
        <Settings child={child} settings={settings} setSettings={setSettings} />
      </>}
    </>
  );
}

/* 🧠 פרופיל הלמידה: מה המשחק מדד, ומה הוא שינה בעקבות זה */
const ADAPT_TEXT: Record<string, string> = {
  'read-page': 'הקריאה השתפרה – עבר מ"שורה אחרי שורה" לעמוד שלם', 'read-lines': 'הקריאה האטה – חזר ל"שורה אחרי שורה"', 'font-normal': 'קורא מהר – האותיות חזרו לגודל רגיל',
  'comp-1': 'הבנת הנקרא קשה לו כרגע – כפתור רמז זמין מראש, ובמרוץ 2 תשובות במקום 3', 'comp-2': 'הבנת הנקרא: רמה רגילה', 'comp-3': 'הבנת הנקרא מצוינת – פחות עזרה ברמזים', 'letter-review': 'כמה אותיות עדיין מבלבלות – הפרק הבא חוזר על אות במקום ללמד אות חדשה',
  'math-1': 'חשבון: רמזים מוקדמים, בלי אתגר נוסף', 'math-2': 'חשבון: אתגר בכל פרק ברמה שלו', 'math-3': 'חשבון מצוין – האתגר עלה רמה',
  'write-up': 'כותב הרבה – מינימום המילים עלה', 'write-down': 'הכתיבה קשה לו – מינימום המילים ירד', profile: 'עדכנתם את פרופיל הלמידה בהגדרות',
  'run-up': 'מרוץ הסיפור הלך לו טוב – הרמה עלתה (מהיר יותר, יותר מכשולים)', 'run-down': 'מרוץ הסיפור היה קשה לו – הרמה ירדה (לאט יותר, פחות מכשולים)',
};
function LearnCard({ s, settings, child }: { s: Row; settings: Row; child: Row }) {
  const k = s.skill; if (!k) return null;
  const pf = { ...(child.intake || {}), ...(settings.profile || {}) };
  const pct = (w: number[]) => (w && w.length >= 3 ? Math.round(w.reduce((a, b) => a + b, 0) / w.length * 100) + '%' : '–');
  const wpm = k.read?.wpm ? Math.round(k.read.wpm) : null, first = k.read?.first ? Math.round(k.read.first) : null;
  const arena = k.read?.wpm ? Math.max(22, Math.min(50, Math.round(14 + 1800 / Math.max(k.read.wpm, 25)))) : [50, 45, 30, 25][k.read?.lv ?? 2];
  return (
    <div className="a-card"><h2>🧠 פרופיל הלמידה</h2>
      <p className="a-help">מתחיל ממה שסיפרתם ({pf.reading || 'רמת קריאה לא צוינה'}{pf.challenges?.length ? G(' · קשה לו: ') + pf.challenges.join(', ') : ''}) – ומתעדכן לבד לפי מה שהמשחק רואה. אפשר לשנות בהגדרות.</p>
      <div className="a-stats">
        <div className="a-stat"><b>📖 {wpm ? wpm + ' מ׳/ד׳' : '–'}</b><span>מהירות קריאה (מילים לדקה){first && wpm ? <><br />{wpm > first ? '▲' : wpm < first ? '▼' : '='} {W('התחיל', 'התחילה')} ב־{first}</> : <><br />נמדד בכל דף ({k.read?.n || 0} עד עכשיו)</>}</span></div>
        <div className="a-stat"><b>{k.read?.mode === 'lines' ? '☝️ שורה-שורה' : '📄 עמוד שלם'}</b><span>{G("איך הוא רואה את הסיפור")}{k.read?.big ? <><br />אותיות גדולות</> : null}</span></div>
        <div className="a-stat"><b>🧠 {pct(k.comp?.win)}</b><span>הבנת הנקרא – נכון בניסיון ראשון<br />רמז אחרי {k.comp?.lv === 1 ? 'טעות אחת' : 'שתי טעויות'}</span></div>
        <div className="a-stat"><b>🧮 {pct(k.math?.win)}</b><span>חשבון בסיפורים – נכון בניסיון ראשון<br />{k.math?.lv >= 2 ? `אתגר חשבון בכל פרק (רמה ${Math.min(5, (s.practice?.level || 3) + (k.math.lv === 3 ? 1 : 0))})` : 'רמזים מוקדמים'}</span></div>
        <div className="a-stat"><b>✍️ ×{k.write?.f ?? 1}</b><span>מינימום מילים במשימות כתיבה<br />ממוצע: {k.write?.avg || 0} מילים</span></div>
        <div className="a-stat"><b>⏱️ {arena} שנ׳</b><span>זמן לשאלה בזירה{k.focus ? <><br />זירה קצרה (3 שאלות)</> : null}</span></div>
        <div className="a-stat"><b>🏃 רמה {k.run?.lv ?? (k.focus || k.readHard ? 1 : 2)}/6</b><span>מרוץ הסיפור – עולה ויורד לפי ההצלחה<br />{k.run?.n ? cnt(k.run.n, 'מרוץ אחד', 'מרוצים') : W('עוד לא רץ', 'עוד לא רצה')}{k.comp?.lv === 1 ? ' · 2 תשובות בכל שער' : ''}</span></div>
      </div>
      {k.log?.length ? <><h3>מה המשחק שינה לאחרונה</h3><div className="a-ledger">{[...k.log].reverse().slice(0, 6).map((l: Row, i: number) => <div key={i}><span>{ADAPT_TEXT[l.what] ? G(ADAPT_TEXT[l.what]) : ''}</span><span className="a-help">{new Date(l.at).toLocaleDateString('he-IL')}</span></div>)}</div></> : null}
    </div>
  );
}

/* 🤝 משימה משותפת: מה הוא קיבל, האם סיים, ואישור עם פתק אישי */
/* 🏆 אתגר לוח הכפל: מה המשחק יודע, שאלות למבדק בעל פה, וכפתור "עבר" שנותן 40 כרטיסים */
function ChallengeCard({ s, child, ledger, reload }: { s: Row; child: Row; ledger: Row[]; reload: () => void }) {
  const p: Row = challengeProgress(s.times || {}), C: Row = s.timesChallenge || {};
  const passed = ledger.some((r: Row) => String(r.reason || '').startsWith(CHALLENGE_REASON));
  const [quiz, setQuiz] = useState<Row[] | null>(null), [show, setShow] = useState(false), [busy, setBusy] = useState(false), [open, setOpen] = useState(false);
  const make = () => {
    const all: Row[] = []; for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) all.push({ a, b });
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const seen = new Set<string>(), out: Row[] = [];
    for (const q of all) { const k = q.a <= q.b ? `${q.a}x${q.b}` : `${q.b}x${q.a}`; if (seen.has(k)) continue; seen.add(k); out.push({ ...q, div: out.length % 4 === 3 }); if (out.length >= 20) break; }
    setQuiz(out); setShow(false);
  };
  const pass = async () => {
    if (!confirm(G`${child.name} עבר את המבדק? הוא יקבל ${CHALLENGE_REWARD} כרטיסים.`)) return;
    setBusy(true); await api().grant(child.id, CHALLENGE_REWARD, G`${CHALLENGE_REASON} – עבר את המבדק!`); setBusy(false); reload();
  };
  if (passed) return <div className="a-card a-good"><div className="a-row"><span className="a-grow">🏆 <b>אתגר לוח הכפל – {child.name} {W('עבר', 'עברה')}!</b> {W('קיבל', 'קיבלה')} {CHALLENGE_REWARD} כרטיסים.</span></div></div>;
  const ready = p.ready || !!C.asked;
  if (!ready && !open) return (
    <div className="a-card"><div className="a-row"><span className="a-grow">🏆 <b>אתגר לוח הכפל</b> ({CHALLENGE_REWARD} כרטיסים): {G`המשחק מעריך שהוא יודע ${p.known} מתוך 45 התרגילים (2–10). כשיידע את כולם, תקבלו הודעה שהוא מוכן למבדק.`}</span>
      <button className="a-btn light" onClick={() => setOpen(true)}>למבדק עכשיו</button></div></div>
  );
  return (
    <div className={'a-card' + (ready ? ' a-urgent' : '')}><h2>🏆 אתגר לוח הכפל – {CHALLENGE_REWARD} כרטיסים</h2>
      <p className="a-help">{C.asked ? G`${child.name} ביקש מבדק (${C.asked === new Date().toDateString() ? 'היום' : new Date(C.asked).toLocaleDateString('he-IL')}). ` : ''}{G`לפי המשחק הוא יודע ${p.known} מתוך 45 התרגילים (2–10).`}
        {' '}{G('לוחות שהוא שולט בהם:')} {CHALLENGE_TABLES.filter((t: number) => p.tables[t] >= 9).join(', ') || 'עוד אין'}.</p>
      <p className="a-help"><b>איך בודקים:</b> {G('שואלים אותו בעל פה 20 תרגילים (כפל וגם חילוק), בלי דף ובלי אצבעות. עבר = כמעט הכול נכון ובלי להסס הרבה. אם עבר – לוחצים על הכפתור הירוק והכרטיסים נכנסים לו מיד.')}</p>
      {!quiz ? <button className="a-btn gold" onClick={make}>📝 20 שאלות למבדק</button> : <>
        <div dir="ltr" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: 6, margin: '10px 0' }}>
          {quiz.map((q: Row, i: number) => <span key={i} dir="ltr" style={{ background: '#f4f1ff', borderRadius: 10, padding: '8px 10px', fontWeight: 700, fontSize: 18, textAlign: 'center' }}>
            {q.div ? `${q.a * q.b} ÷ ${q.a}` : `${q.a} × ${q.b}`}{show && <span style={{ color: '#11663a' }}> = {q.div ? q.b : q.a * q.b}</span>}</span>)}
        </div>
        <div className="a-row"><button className="a-btn light" onClick={() => setShow(!show)}>{show ? 'הסתר תשובות' : 'הצג תשובות'}</button><button className="a-btn light" onClick={make}>שאלות אחרות</button></div>
      </>}
      <div className="a-row" style={{ marginTop: 12 }}>
        <button className="a-btn green" disabled={busy} onClick={pass}>{G("✔ עבר! לתת לו")} {CHALLENGE_REWARD} 🎟️</button>
        {!p.ready && !C.asked && <button className="a-btn light" onClick={() => setOpen(false)}>סגור</button>}
      </div>
      <div className="a-help" style={{ marginTop: 6 }}>{G("לא עבר? לא לוחצים כלום. הוא ממשיך להתאמן בחדר האימונים ויכול לבקש מבדק שוב.")}</div>
    </div>
  );
}

function DianaCard({ s, child, settings, setSettings }: { s: Row; child: Row; settings: Row; setSettings: (s: Row) => void }) {
  const [msg, setMsg] = useState('');
  const pendingReset = settings.tutorReset && s.tutorResetAt !== settings.tutorReset;
  const T: Row = pendingReset ? {} : s.tutor || {}, words = (T.words || []) as Row[];
  const reset = async () => {
    if (!confirm(`לאפס את שיעורי דיאנה? ${W('הוא יתחיל', 'היא תתחיל')} שוב משיעור 1 (המטבעות ש${W('כבר קיבל', 'כבר קיבלה')} נשארים).`)) return;
    setSettings(await saveSettingsFrom(child.id, settings, { ...settings, tutorReset: Date.now() }));
    setMsg('השיעורים אופסו ✔ (נכנס לתוקף במשחק תוך חצי דקה, או ברענון הדף)'); setTimeout(() => setMsg(''), 4000);
  };
  return (
    <div className="a-card">
      <h3>🎙️ שיעורי אנגלית עם דיאנה</h3>
      <div className="a-help">{T.n ? `${cnt(T.n, 'שיעור אחד', 'שיעורים')} · ⭐ ${cnt(T.stars || 0, 'כוכב אחד', 'כוכבים')} · ${cnt(words.length, 'מילה אחת', 'מילים')}` : 'עוד לא היו שיעורים'}{T.last?.went_well ? ` · מה הלך טוב בפעם האחרונה: ${T.last.went_well}` : ''}</div>
      {words.length > 0 && <div className="a-help" dir="ltr" style={{ textAlign: 'left' }}>{words.slice(-12).map(w => w.en).join(', ')}</div>}
      <div className="a-row" style={{ marginTop: 8 }}><button className="a-btn light" onClick={reset}>↺ לאפס את השיעורים (להתחיל משיעור 1)</button>{msg && <span className="a-help">{msg}</span>}</div>
    </div>
  );
}

/* 🧪 ניסויים מהמעבדה שהילד בחר לעשות עם ההורה בבית. הוא קורא את ההוראות, עושים יחד, הוא כותב מה קרה – וההורה מאשר */
function LabCard({ s, child, settings, setSettings }: { s: Row; child: Row; settings: Row; setSettings: (s: Row) => void }) {
  const [note, setNote] = useState<Record<string, string>>({}), [busy, setBusy] = useState('');
  const ok: Row = settings.labOk || {};
  const open = ((s.labs || []) as Row[]).filter(t => t.status !== 'done');
  const doneN = ((s.labs || []) as Row[]).filter(t => t.status === 'done').length;
  if (!open.length && !doneN) return null;
  const approve = async (t: Row) => {
    setBusy(t.id);
    const n = (note[t.id] || '').trim(), nikud = n ? await vowelize(n).catch(() => '') : '';
    const next = { ...settings, labOk: { ...ok, [t.id]: { at: new Date().toISOString(), note: n || null, note_nikud: (GND === 'f' && nikud ? femKid(nikud) : nikud) || null } } };
    setSettings(await saveSettingsFrom(child.id, settings, next)); setBusy('');
  };
  return (
    <div className="a-card"><h2>🧪 ניסויים לעשות יחד</h2>
      <p className="a-help">{G("במעבדת המדע הוא בחר לעשות את הניסויים האלה איתכם בבית. הוא קורא לכם את ההוראות בקול, עושים יחד, ובסוף הוא כותב מה קרה. כשסיימתם – אשרו, והוא יקבל 🎟️ 1 + מטבעות.")}</p>
      {open.map(t => { const approved = !!ok[t.id]; return (
        <div key={t.id} style={{ marginTop: 12, padding: 10, borderRadius: 12, background: t.status === 'asked' ? '#fff3c4' : '#f7f7fb' }}>
          <div className="a-row" style={{ alignItems: 'flex-start', gap: 12 }}>
            <span style={{ fontSize: 36, lineHeight: 1 }}>{t.e}</span>
            <div className="a-grow"><b>{ph(t.title)}</b>
              <div className="a-help">צריך: {(t.need || []).map((x: string) => ph(x)).join(' · ')}</div>
              <ol style={{ margin: '4px 0', paddingInlineStart: 20 }}>{(t.how || []).map((h: string, i: number) => <li key={i}>{ph(h)}</li>)}</ol>
              {t.safe && <div className="a-help">⚠️ {ph(t.safe)}</div>}
              {t.parent && <div className="a-help">💡 {t.parent}</div>}
              {t.report && <div style={{ marginTop: 6 }}>✍️ <b>{G("מה הוא כתב:")}</b> {t.report}</div>}
              <div style={{ marginTop: 6 }}>{approved ? <span className="a-help">{G("✔ אישרתם – הוא יקבל את הפרס בכניסה הבאה למשחק.")}</span>
                : t.status === 'asked' ? <b style={{ color: '#b25d00' }}>{G("⏳ הוא סימן שעשיתם את הניסוי – מחכה לאישור שלכם")}</b>
                : <span className="a-help">{W('בחר', 'בחרה')} את הניסוי {t.at ? 'ב-' + new Date(t.at).toLocaleDateString('he-IL') : ''} · עוד לא עשיתם</span>}</div>
            </div></div>
          {!approved && <>
            <input className="a-input" style={{ marginTop: 8 }} value={note[t.id] || ''} onChange={e => setNote({ ...note, [t.id]: e.target.value })} placeholder={G("פתק אישי שיופיע לו עם הפרס (לא חובה)")} />
            <div className="a-row" style={{ marginTop: 8 }}><button className="a-btn gold" disabled={busy === t.id} onClick={() => approve(t)}>✔ עשינו את הניסוי – לאשר ולתת פרס</button></div></>}
        </div>); })}
      {doneN > 0 && <p className="a-help" style={{ marginTop: 10 }}>עד עכשיו עשיתם יחד {cnt(doneN, 'ניסוי אחד', 'ניסויים')} 🔬</p>}
    </div>
  );
}

function JointCard({ s, child, settings, setSettings }: { s: Row; child: Row; settings: Row; setSettings: (s: Row) => void }) {
  const [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  const today = new Date().toDateString(), j = s.joint, task: Row | undefined = j && (JOINT as Row[]).find(x => x.id === j.id);
  const helperPlain = plain(settings.helperName || 'אבא');
  const text = (t: string) => ph(t, GND).replace(/\{helper\}/g, helperPlain);
  if (settings.jointTasks === false) return null;
  const approve = async () => {
    setBusy(true);
    const nikud = note.trim() ? await vowelize(note.trim()).catch(() => '') : '';
    const next = { ...settings, jointOk: { id: j.id, at: new Date().toISOString(), note: note.trim() || null, note_nikud: (GND === 'f' && nikud ? femKid(nikud) : nikud) || null } };
    setSettings(await saveSettingsFrom(child.id, settings, next)); setNote(''); setBusy(false);
  };
  const giveNow = async () => { setSettings(await saveSettingsFrom(child.id, settings, { ...settings, jointNow: today })); };
  // ✍️ דוגמה לפתק – לפי סוג המשימה
  const NOTE_EX: Record<string, string> = { read: 'היה ממש כיף לקרוא איתך!', write: 'אהבתי לכתוב איתך!', draw: 'איזה ציור יפה עשינו יחד!', build: 'היה ממש כיף לבנות איתך!', science: 'איזה ניסוי מגניב עשינו!', fun: 'היה ממש כיף איתך!' };
  const approved = j && settings.jointOk?.id === j.id;
  const doneN = (s.jointDone || []).length;
  return (
    <div className="a-card"><h2>🤝 משימה משותפת (בלי מסך)</h2>
      {!s.feat?.joint && settings.gradual !== false ? <p className="a-help">{G("ייפתח במשחק ביום השלישי שהוא משחק. מדי כמה ימים הוא יקבל משימה לעשות איתכם: לקרוא, לכתוב, לצייר או לבנות משהו יחד.")}</p>
      : task && j.status !== 'done' && !approved ? <>
        <div className="a-row" style={{ alignItems: 'flex-start', gap: 12 }}>
          <span style={{ fontSize: 40, lineHeight: 1 }}>{task.e}</span>
          <div className="a-grow"><b>{ph(task.title)}</b> <span className="a-help">· {ph((JOINT_CATS as Row)[task.cat]?.name || '')}</span>
            <div>{text(task.text)}</div>
            {task.parent && <div className="a-help" style={{ marginTop: 4 }}>💡 {task.parent}</div>}
            <div style={{ marginTop: 6 }}>{j.status === 'asked' ? <b style={{ color: '#b25d00' }}>{G("⏳ הוא סימן שסיימתם – מחכה לאישור שלכם")}</b> : <span className="a-help">{W('קיבל', 'קיבלה')} את המשימה {j.at === today ? 'היום' : 'ב-' + new Date(j.at).toLocaleDateString('he-IL')} · {W('עוד לא סימן', 'עוד לא סימנה')} שסיימתם</span>}</div>
          </div></div>
        <label className="a-label" style={{ marginTop: 10 }}>{G("פתק אישי שיופיע לו עם הפרס (לא חובה)")}</label>
        <input className="a-input" value={note} onChange={e => setNote(e.target.value)} placeholder={'למשל: ' + (NOTE_EX[task.cat] || NOTE_EX.fun)} />
        <div className="a-row" style={{ marginTop: 10 }}><button className="a-btn gold" disabled={busy} onClick={approve}>{G(`✔ עשינו את זה – לאשר ולתת לו פרס (🎟️ ${JOINT_REWARD.tickets} + ${JOINT_REWARD.coins} מטבעות)`)}</button></div>
      </> : <div className="a-row"><span className="a-grow a-help">{approved && j?.status !== 'done' ? G('✔ אישרתם – הוא יקבל את הפרס בכניסה הבאה למשחק.') : 'אין משימה פתוחה כרגע. המשימה הבאה תגיע לבד בעוד כמה ימים.'} {doneN ? `עד עכשיו עשיתם יחד ${cnt(doneN, 'משימה אחת', 'משימות')} 💛` : ''}</span>
        {settings.jointNow !== today && <button className="a-btn" onClick={giveNow}>{G("🎁 לתת לו משימה עכשיו")}</button>}</div>}
    </div>
  );
}

function Overview({ d, child, settings, setSettings, reload }: { d: Row; child: Row; settings: Row; setSettings: (s: Row) => void; reload: () => void }) {
  const s = d.state || {}, today = new Date().toDateString();
  const bonus = settings.bonusPages?.date === today ? settings.bonusPages.n || 0 : 0;
  const [busy, setBusy] = useState(false);
  const openPage = async () => {
    setBusy(true);
    setSettings(await saveSettingsFrom(child.id, settings, { ...settings, bonusPages: { date: today, n: bonus + 1 } })); setBusy(false);
  };
  const kinder = isKinder(child, settings);
  const t = s.today?.date === today ? s.today : { pages: 0, tickets: 0, lifelines: 0 };
  const acc = s.tasks ? Math.round((s.firstTry / s.tasks) * 100) + '%' : '–';
  const mist = (n: number) => (n ? cnt(n, 'טעות אחת', 'טעויות') : 'בלי טעויות');
  const wrongTries = (n: number) => cnt(n, 'ניסיון שגוי אחד', 'ניסיונות שגויים');
  const p = s.practice || {}, pd = p.day?.date === today ? p.day : {};
  const ev = (e: Row) => {
    const x = e.data || {};
    switch (e.type) {
      case 'level_done': return `📖 ${x.replay ? W('שיחק שוב', 'שיחקה שוב') : W('הציל את', 'הצילה את')} "${levelTitle(x.level)}" ${'⭐'.repeat(x.stars || 0)} · ${Math.max(1, Math.round((x.seconds || 0) / 60))} דק׳ · ${mist(x.mistakes || 0)}`;
      case 'daily_goal': return G('🎯 השלים את משימת היום');
      case 'lifeline': return G`📞 ביקש עזרה ב"${levelTitle(x.level)}"`;
      case 'riddle_solved': return `🧩 ${W('פתר', 'פתרה')} חידה (${x.tries ? wrongTries(x.tries) : 'בניסיון ראשון'})`;
      case 'practice_math': return x.grade ? `🧮 סבב חשבון של כיתה ${GRADE_L[x.grade] || x.grade}: ${x.score}/5 בניסיון ראשון${(x.topics || []).length ? ' · ' + (x.topics as string[]).map(t => (MT_PARENT as Record<string, string>)[t] || t).join(', ') : ''}` : G`🧮 סבב חשבון ברמה ${x.level}: ${x.score}/5 בניסיון ראשון${x.newLevel > x.level ? G(' · עלה לרמה ') + x.newLevel : x.newLevel < x.level ? G(' · ירד לרמה ') + x.newLevel : ''}`;
      case 'math_topic': return `🏅 נושא חדש בשליטה (תוכנית הלימודים): ${(MT_PARENT as Record<string, string>)[x.topic] || x.topic}`;
      case 'island': {
        const B: Record<string, string> = { home: 'בית השומר', arcade: 'מזח המשחקים', hatchery: 'קן הביצים', tower: 'מגדל השמירה', bakery: 'המאפייה', library: 'הספרייה', harbor: 'הנמל', observatory: 'מצפה הכוכבים', garden: 'הגן' };
        const E: Record<string, string> = { read: 'קריאה ולשון', num: 'חשבון', en: 'אנגלית', know: 'ידע' };
        const W: Record<string, string> = { bakery: 'חשבון', library: 'לשון', harbor: 'אנגלית', observatory: 'ידע כללי' };
        switch (x.act) {
          case 'start': return `🏝️ ${gw(GND, 'פתח', 'פתחה')} את "האי שלי"`;
          case 'build': return `🏝️ ${x.lv > 1 ? gw(GND, 'שדרג', 'שדרגה') : gw(GND, 'בנה', 'בנתה')} את ${B[x.b] || x.b}${x.lv > 1 ? ` לרמה ${x.lv}` : ''}`;
          case 'battle': return G`⚔️ קרב באי (רמה ${x.lv}): ${x.win ? G('ניצח') : G('הפסיד')}${x.invasion ? G(' · גירש כתם מבניין') : ''}`;
          case 'arcade': return `🎪 משחק פעולה באי (${E[x.el] || x.el}): ${x.correct} תשובות נכונות`;
          case 'request': return `🙋 ${gw(GND, 'עזר', 'עזרה')} לתושב באי (${W[x.b] || x.b}): ${x.score}/4`;
          case 'warm': return `🥚 ${gw(GND, 'חימם', 'חיממה')} ביצה בשאלות ${E[x.el] || x.el}: ${x.score} נכונות`;
          case 'hatch': return '🐣 ביצה בקעה – יצור חדש באי';
          case 'egg': return G`🥚 בחר ביצה ראשונה (${E[x.el] || x.el})`;
          case 'season': return G`🏆 אסף פרס במסלול העונה (שלב ${x.t})`;
          default: return '';
        }
      }
      case 'practice_write': return G`✍️ כתב מכתב בסדנת הכתיבה (${x.words} מילים)`;
      case 'practice_riddle': return `🧩 ${W('פתר', 'פתרה')} חידה ממערת החידות${x.tries ? ` (${wrongTries(x.tries)})` : ''}`;
      case 'practice_riddle_reveal': return G('🏳️ ביקש לגלות תשובה לחידה');
      case 'practice_daily': return G('🏅 השלים את האימון היומי (+1 🎟️)');
      case 'avatar': return G('🧑‍🎨 עיצב את הדמות שלו');
      case 'tutorial_done': return G('🎓 סיים את ההדרכה');
      case 'bonus_buy': return G`⭐ קנה סיפור בונוס (${x.price} מטבעות)`;
      case 'bonus_read': return G`📚 קרא סיפור בונוס עד הסוף`;
      case 'facts_pack': return `🃏 ${W('פתח', 'פתחה')} חבילת עובדות מדהימות`;
      case 'read_aloud': return `🔊 ${W('פתח', 'פתחה')} הקראה ב"${levelTitle(x.level)}" ${x.shared ? 'בקריאה משותפת' : 'אחרי משימה קטנה'}`;
      case 'arena': return x.mode === 'run' ? `🏃 מרוץ הסיפור ב"${levelTitle(x.level)}": מקום ${x.rank} מתוך 6 (${x.right}/${x.of} שערים נכונים, ${x.coins || 0} מטבעות בדרך)` : `🏆 זירת טריוויה ב"${levelTitle(x.level)}": מקום ${x.rank} מתוך 6 (${x.right}/${x.of} נכונות)`;
      case 'feature_unlock': return `🎁 נפתחה הפתעה חדשה במשחק: ${({ owl: 'ינשוף הזמן', practice: 'חדר האימונים', gift: 'מתנה יומית', arena: 'זירת החידון', badges: 'תגים', wheel: 'גלגל המזל', joint: 'משימות משותפות', shield: 'מגן רצף', golden: 'דפי זהב', league: 'ליגות', bonus: 'בונוסים בחנות' } as Row)[x.feature] || x.feature}`;
      case 'owl_hatch': return `🦉 הינשוף בקע${x.name ? ` – בשם "${x.name}"` : ''}`;
      case 'mini': return G`${x.kind === 'sprint' ? '⏱️ ספרינט כפל' : '⚡ קרב בזק'} בתוך פרק: ${x.win ? G('ניצח') : x.tie ? 'תיקו' : G('הפסיד')} ${x.me}–${x.rv} (דרגת יריב ${Math.floor(x.lv)})`;
      case 'road': return G`🏁 הגיע לתחנה ${x.stop} במסלול הפרסים: ${({ spins: 'סיבובים בגלגל', item: 'פריט מהחנות', chest: 'תיבת אוצר', ticket: 'כרטיס בונוס' } as Row)[x.kind] || x.kind}`;
      case 'owl_stage': return `🦉 הינשוף גדל לשלב ${x.stage + 1} (${x.words} מילים)`;
      case 'badge': return G`🏅 קיבל תג חדש`;
      case 'adapt': return `🧠 ${G(ADAPT_TEXT[x.what] || 'המשחק הותאם לילד')}`;
      case 'paper_new': return `📄 ${W('קיבל', 'קיבלה')} משימת דף: "${ph(x.title || '')}"`;
      case 'paper_ask': return `📸 ${W('סיים', 'סיימה')} משימת דף ("${ph(x.title || '')}") – מחכה שתסתכלו ותאשרו`;
      case 'g3_run': return G`🏃 ריצת קריאה: ${x.wcpm} מילים בדקה (${x.w} מילים, ${x.err || 0} טעויות, ${x.sec} שנ׳)${x.best ? ' · 🏆 שיא חדש' : ''}${x.adult ? '' : G(' · קרא לבד')}`;
      case 'g3_test45': return `⏱️ מבחן 45 שניות: ${x.n} מילים נכונות`;
      case 'g3_spell': return `🕵️ בלש האותיות: ${x.score}/${x.of} בניסיון ראשון`;
      case 'g3_time': return `📏 קו הזמן: ${x.score}/${x.of} בניסיון ראשון`;
      case 'g3_mix': return `🎯 אתגרי כיתה ג: ${x.score}/${x.of} בניסיון ראשון`;
      case 'g3_card': return `🃏 ${W('כתב', 'כתבה')} כרטיס גיבור: "${x.title || ''}" – ${x.body || ''}`;
      case 'paper_done': return `🖼️ הדף "${ph(x.title || '')}" נתלה בתערוכה${x.fixed ? ` – ו${W('תיקן', 'תיקנה')} ${cnt(x.fixed, 'מילה אחת', 'מילים')}` : ''}`;
      case 'joint_new': return `🤝 ${W('קיבל', 'קיבלה')} משימה משותפת: "${ph((JOINT as Row[]).find(j => j.id === x.id)?.title || '')}"`;
      case 'joint_ask': return G`🙌 סימן שסיימתם את המשימה המשותפת – מחכה לאישור`;
      case 'joint_done': return G`🤝 קיבל פרס על משימה משותפת`;
      case 'exp': return `🧪 ניסוי "${ph(x.title || '')}": ${x.choice === 'video' ? (x.watched ? W('צפה בסרטון של הניסוי', 'צפתה בסרטון של הניסוי') : 'הסרטון נפתח ולא נצפה עד הסוף') : x.choice === 'home' ? W('בחר', 'בחרה') + ' לעשות אותו איתכם בבית' : W('ביקש', 'ביקשה') + ' לראות סרטון שמחכה לאישור שלכם'}`;
      case 'lab_ask': return `🧪 ${W('סימן', 'סימנה')} שעשיתם יחד את הניסוי "${ph(x.title || '')}"${x.report ? ` ו${W('כתב', 'כתבה')}: "${x.report}"` : ''} – מחכה לאישור`;
      case 'nudge': { const k = String(x.key || ''), nm = NUDGE_NAME[k] || k.replace(/^w:/, 'עולם ').replace(/^s:/, 'תחנה ');
        return x.act === 'offer' ? `🧭 יובל הציע לחזור ל${nm} (${W('לא היה', 'לא הייתה')} שם ${x.idle} ימים)` : x.act === 'go' ? `🧭 ${W('קיבל את ההצעה והלך', 'קיבלה את ההצעה והלכה')} ל${nm}` : x.act === 'done' ? `🧭 ${W('השלים', 'השלימה')} את ההצעה: ${nm}` : x.act === 'paid' ? `🎁 ${W('פתח', 'פתחה')} תיבת הפתעה (${x.coins} מטבעות + סיבוב)` : ''; }
      case 'biz_open': return `🍦 ${W('פתח', 'פתחה')} דוכן ארטיקים בחוף (${W('השקיע', 'השקיעה')} ${x.cost} מטבעות)`;
      case 'biz_day': if (!x.stock) return G`🍦 החליט לא לפתוח את הדוכן היום${(x.ev || []).length ? ` (${(x.ev as string[]).map(e => BIZ_EV[e] || e).join(', ')})` : ''} – בלי רווח ובלי הפסד`;
        return G`🍦 יום בדוכן${(x.ev || []).length ? ` (${(x.ev as string[]).map(e => BIZ_EV[e] || e).join(', ')}${x.rival ? ` – המתחרה מכר ב־${x.rival}` : ''})` : ''}: קנה ${x.stock} ארטיקים, מכר ${x.sold} ב־${x.price} מטבעות${x.sign ? ' (עם שלט)' : ''} → ${x.profit >= 0 ? `רווח ${x.profit}` : `הפסד ${-x.profit}`}${x.left ? ` · ${x.left} נמסו` : ''} · חישב נכון ${x.math || 0}/2`;
      case 'biz_up': return G`🧊 שדרג את הדוכן: מקרר חדש (${x.cost} מטבעות)`;
      case 'bank': return x.act === 'in' ? G`🏦 הפקיד ${x.n} מטבעות בבנק (יש שם ${x.bal})` : x.act === 'out' ? G`🏦 משך ${x.n} מטבעות מהבנק (נשארו ${x.bal})` : G`🏦 קיבל ${x.n} מטבעות ריבית (יש בבנק ${x.bal})`;
      case 'piggy': return x.act === 'in' ? G`🐷 הכניס ${x.n} מטבעות לחזיר החיסכון` : x.act === 'double' ? G`🐷 חיכה עד למחרת – ${x.n} מטבעות הוכפלו` : G`🐷 הוציא ${x.n} מטבעות מהחזיר`;
      case 'grocery': return G`🛒 שיחק במכולת (שילם במטבעות)${x.miss ? ` · ${x.miss} טעויות` : ' · בלי טעויות'}`;
      case 'lab_done': return `🔬 ${W('קיבל', 'קיבלה')} פרס על ניסוי שעשיתם יחד: "${ph(x.title || '')}"`;
      case 'wheel_earn': return G`🎡 הרוויח סיבוב בגלגל המזל`;
      case 'times_ready': return G`🏆 ביקש מבדק בלוח הכפל (יודע ${x.known}/45)`;
      case 'times_passed': return G`🏆 עבר את אתגר לוח הכפל!`;
      case 'wheel_spin': return G`🎡 סובב את גלגל המזל וזכה ב${({ c20: '־20 מטבעות', c50: '־50 מטבעות', c100: '־100 מטבעות', page: 'דף נוסף להיום', item: 'בגד לדמות', golden: 'דף זהב', fact: 'עובדה מדהימה', shield: 'מגן רצף', ticket: 'כרטיס (בתוך המכסה היומית)' } as Row)[x.prize] || x.prize}`;
      case 'daily_gift': return `🎁 ${W('פתח', 'פתחה')} מתנה יומית (יום ${x.day})`;
      case 'shield_buy': return G`🛡️ קנה מגן רצף`;
      case 'shield_used': return `🛡️ מגן רצף שמר על הרצף`;
      case 'league_up': return G`🥉 עלה ליגה בזירה`;
      case 'shop_buy': return `🛍️ ${W('קנה', 'קנתה')} ${ph(SHOP.find((i: Row) => i.id === x.item)?.name || '')}`;
      case 'session_start': return G('🎮 נכנס למשחק');
      case 'en_review': return `🔁 משחק חזרה על מילים מהשיעורים עם דיאנה: ${x.score}/${x.n} בניסיון ראשון (${x.words})`;
      case 'plan_set': return `📅 ${x.edit ? 'שיניתם יחד' : 'קבעתם יחד'} זמן משחק: ${x.at} (${x.time}) · ${x.goal} ימים בשבוע, ${x.mins} דקות${x.busy ? ` · ימים עמוסים: ${x.busy}` : ''}`;
      case 'plan_goal': return `🏆 עמד ביעד השבועי שקבעתם: ${x.done}/${x.goal} ימים`;
      case 'profile_set': { const j = (v: unknown) => (Array.isArray(v) ? v.join(', ') : ''); return G`🎨 ${x.edit ? 'עדכנתם יחד' : 'בניתם יחד'} את המשחק שלו: אוהב ${j(x.topics)} · אוהב ${j(x.styles)} · רוצה לזכות ב${j(x.prizes)}${j(x.focus) ? ' · לחזק: ' + j(x.focus) : ''}`; }
      case 'profile_invite': return `🎨 ${W('הוזמן', 'הוזמנה')} לבנות יחד איתכם את המשחק`;
      case 'lore_news': return G('🖋️ שמע מיובל: המוחק מוחק את כל הידע (סיפור המסגרת)');
      case 'feather': return `🪶 ${W('מצא', 'מצאה')} נוצה של המוחק בעולם ${(NUDGE_NAME['w:' + x.world] || String(x.world)).replace(/^עולם ה?/, '')} (${x.n}/7)${x.all ? ' – כל הנוצות!' : ''}`;
      case 'lore_station': return G('🖋️ יובל הסביר לו בתחנה מה המוחק מחק שם');
      case 'en_cert': return G`🎓 קיבל תעודה באנגלית: שלב ${x.level} (${x.name})${(x.round as number) > 1 ? ' – סבב ' + x.round : ''} אחרי ${x.lessons} שיעורים`;
      case 'course_view': return G('🗺️ הסתכל במסלול השיעורים שלו עם דיאנה');
      // 🎮 עוד דברים שקורים במשחק
      case 'duel': return `⚔️ דו־קרב: ${x.win ? W('ניצח', 'ניצחה') : x.tie ? 'תיקו' : W('הפסיד', 'הפסידה')} ${x.me}–${x.rv}`;
      case 'video': return x.watched ? `🎬 ${W('צפה', 'צפתה')} בסרטון${x.title ? ` "${x.title}"` : ''}` : '';
      case 'practice_times': return `✖️ אימון בלוח ה־${x.table}: ${x.score}/${x.of} נכונות${x.opened ? ` · נפתח לוח ה־${x.opened}` : ''}`;
      case 'practice_english': return `🇬🇧 אימון באנגלית: ${x.score}/${x.total} נכונות${x.newLevel > x.level ? ` · ${W('עלה', 'עלתה')} לשלב ${x.newLevel}` : ''}`;
      case 'english_lesson': return `🎙️ שיעור עם דיאנה${x.topic ? ` (${x.topic})` : ''}: ${Math.max(1, Math.round((x.secs || 0) / 60))} דק׳${x.stars ? ' · ' + '⭐'.repeat(Math.min(3, x.stars)) : ''}${x.words ? ` · מילים חדשות: ${String(x.words).split(', ').map(w => w.split('=')[0]).join(', ')}` : ''}`;
      case 'worlds_new': return '🌍 נפתחו עולמות חדשים במשחק';
      case 'aluf': return `🏆 שאלת האלוף ב"${levelTitle(x.level)}": ${x.ok ? W('ענה נכון', 'ענתה נכון') : 'עוד לא הפעם'}`;
      case 'animal_found': return `🐾 ${W('מצא', 'מצאה')} חיה שהסתתרה בסיפור (${x.n} באוסף)`;
      // פנימיים / חוזרים הרבה – לא מציגים להורה
      case 'ling': case 'video_skip': case 'rewards_set': case 'home_tour_done': case 'tmr_open': case 'tmr_lost': case 'progress_view':
      case 'gold_gem': case 'map_treasure': case 'session_start': case 'kd_act': return '';
      default: return '';
    }
  };
  const shownEv = d.events.filter((e: Row) => !!ev(e)).slice(0, 10);
  const ppd = +settings.pagesPerDay + bonus;
  return (
    <>
      {(() => { const pend = (VIDEOS as Row[]).filter(v => !v.own && videoStatus(v, settings) === 'wait').length;
        return pend && settings.videos !== false ? <a className="a-card" href="?tab=settings" style={{ display: 'block', textDecoration: 'none', color: 'inherit', background: '#fff8e1' }}>🎬 <b>{pend} סרטונים מחכים לאישור שלכם</b><div className="a-help">{G("הילד רואה סרטון רק אחרי שאישרתם. לחצו כדי לראות ולאשר (בהגדרות).")}</div></a> : null; })()}
      <div className="a-card"><h2>☀️ היום</h2><div className="a-stats three">
        <div className="a-stat"><b>{t.pages}/{settings.dailyGoal}</b><span>משימת היום</span></div>
        <div className="a-stat"><b>🔥 {s.streak?.count || 0}</b><span>ימים ברצף</span></div>
        <div className="a-stat"><b>📖 {settings.noDailyLimit ? t.pages : `${t.pages}/${ppd}`}</b><span>{settings.noDailyLimit ? 'דפים היום (ללא הגבלה)' : 'דפים חדשים היום'}</span></div>
      </div>
      {!settings.noDailyLimit && <div className="a-row" style={{ marginTop: 12 }}>
        <span className="a-grow a-help">{+settings.pagesPerDay === 1 ? 'כל יום נפתח דף חדש אחד' : `כל יום נפתחים ${settings.pagesPerDay} דפים חדשים`}{G(', ואז הוא מקבל "נגמרו הדפים של היום – מחר נפתח דף חדש". רוצים לפנק?')}</span>
        <button className="a-btn gold" disabled={busy} onClick={openPage}>{G("📖 לפתוח לו עוד דף היום")}</button>
      </div>}</div>
      <div className="a-card"><h2>🕒 מה {G('עשה')} לאחרונה</h2>
        <div className="a-ledger">{shownEv.map((e: Row, i: number) => <div key={i}><span>{ev(e)}</span><span className="a-help">{fmtTime(e.created_at)}</span></div>)}
          {!shownEv.length && <div className="a-help">עוד אין פעילות</div>}</div></div>
      <details className="a-more"><summary>{G`📈 איפה ${child.name} עומד, ועוד נתונים`}</summary>
      {kinder ? <GanReadyCard s={s} /> : <Grade3Card s={s} settings={settings} />}
      {(d.drawings || []).length > 0 && <div className="a-card"><h2>🎨 הציורים של {child.name}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 10 }}>{(d.drawings as Row[]).map((e, i) => <figure key={i} style={{ margin: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={e.data?.img} alt="" style={{ width: '100%', borderRadius: 12, border: '2px solid #eee', background: '#fff' }} />
          <figcaption className="a-help">{fmtTime(e.created_at)}</figcaption></figure>)}</div></div>}
      {kinder ? <KinderLearn s={s} girl={GND === 'f'} /> : <><LearnCard s={s} settings={settings} child={child} /><LingCard s={s} /><TimesCard s={s} /></>}
      <div className="a-card"><h2>בסך הכול</h2><div className="a-stats">
        <div className="a-stat"><b>{(s.done || []).length}</b><span>{G("דפים שהציל")}</span></div>
        <div className="a-stat"><b>{acc}</b><span>הצלחה בניסיון ראשון<br />(יעד 70%–85%)</span></div>
        <div className="a-stat"><b>{s.minutes || 0}</b><span>דקות משחק</span></div>
        <div className="a-stat"><b>{(s.cards || []).length}</b><span>קלפים באוסף</span></div>
      </div>
      {!kinder && <><h3>חדר האימונים</h3>
      <div className="a-stats">
        <div className="a-stat"><b>🧮 {p.level || '–'}/5</b><span>רמת חשבון<br />(עולה ויורדת לבד)</span></div>
        <div className="a-stat"><b>{p.rounds || 0}</b><span>סבבי חשבון</span></div>
        <div className="a-stat"><b>✍️ {p.writes || 0}</b><span>מכתבים בסדנה</span></div>
        <div className="a-stat"><b>🧩 {(p.solved || []).length}</b><span>{G("חידות שפתר")}</span></div>
        <div className="a-stat"><b>{pd.math ? '✔' : '○'}{pd.write ? '✔' : '○'}{pd.riddle ? '✔' : '○'}</b><span>אימון יומי היום</span></div>
      </div>
      <h3>העונות</h3>
      <div className="a-levels">{SEASONS.map(se => {
        const n = se.levels.filter(l => (s.done || []).includes(l.id)).length, wins = se.levels.filter(l => s.aluf?.[l.id]).length;
        return <div key={se.name} className={'a-level' + (n === se.levels.length ? ' done' : '')} title={se.levels.map(l => ph(l.title)).join(' · ')}>
          {n === se.levels.length ? '✅' : n ? '📖' : '⬜'} {se.name} · {n}/{se.levels.length}{wins ? ` · 🏆${wins}` : ''}</div>;
      })}</div></>}
      <h3>{G("מה שגדל איתו")}</h3>
      <div className="a-stats">
        <div className="a-stat"><b>🦉 {(s.owl?.words || 0).toLocaleString()}</b><span>{G("מילים שקרא וכתב")}<br />{s.owl?.name ? `(הינשוף "${s.owl.name}")` : ''}</span></div>
        <div className="a-stat"><b>🏅 {Object.keys(s.badges || {}).length}</b><span>תגים</span></div>
        <div className="a-stat"><b>✨ {s.goldenCount || 0}</b><span>דפי זהב</span></div>
        <div className="a-stat"><b>🛡️ {s.shields || 0}</b><span>מגיני רצף</span></div>
        <div className="a-stat"><b>🎁 {Object.keys(s.feat || {}).length}/11</b><span>הפתעות שנפתחו</span></div>
      </div>
      {s.arena?.played ? <p className="a-help" style={{ marginTop: 10 }}>🏆 זירות טריוויה: {s.arena.played} · ניצחונות: {s.arena.wins || 0} · מקום בטבלה השבועית: {s.arena.week?.lastRank || '–'}</p> : null}</div>
      </details>
    </>
  );
}

/* 🤝 עושים יחד: כל מה שההורה והילד עושים ביחד – זמני משחק, משימות דף, משימות בלי מסך, ניסויים, דיאנה, אתגר הכפל */
function Together({ d, child, settings, setSettings, reload }: { d: Row; child: Row; settings: Row; setSettings: (s: Row) => void; reload: () => void }) {
  const s = d.state || {};
  return <>
    {!isKinder(child, settings) && <ChallengeCard s={s} child={child} ledger={d.ledger} reload={reload} />}
    <PlanCard s={s} child={child} settings={settings} setSettings={setSettings} />
    <PaperCard s={s} child={child} settings={settings} setSettings={setSettings} papers={d.papers || []} reload={reload} />
    <JointCard s={s} child={child} settings={settings} setSettings={setSettings} />
    <LabCard s={s} child={child} settings={settings} setSettings={setSettings} />
    <DianaCard s={s} child={child} settings={settings} setSettings={setSettings} />
  </>;
}

/* 🧾 פרסים שמחכים לילד: כל פרס שהילד קנה (🎁 / ⚽) עד שמסמנים "נתנו" */
function OwedCard({ d, child, reload }: { d: Row; child: Row; reload: () => void }) {
  const owed = d.ledger.filter((r: Row) => isOwed(r.reason));
  const [busy, setBusy] = useState('');
  const day = () => new Date().toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });
  const given = async (r: Row) => { setBusy(String(r.id)); await api().markLedger(r.id, `${r.reason} · ✅ ניתן ${day()}`); setBusy(''); reload(); };
  const refund = async (r: Row) => {
    if (!confirm(`לבטל את "${prizeTitle(r.reason)}" ולהחזיר ל${child.name} ${-r.delta} כרטיסים?`)) return;
    setBusy(String(r.id)); await api().markLedger(r.id, `${r.reason} · ↩️ בוטל`); await api().grant(child.id, -r.delta, `↩️ החזר: ${prizeTitle(r.reason)}`); setBusy(''); reload();
  };
  return (
    <div className={'a-card' + (owed.length ? ' a-urgent' : '')}><h2>🧾 פרסים שמחכים ל{child.name}</h2>
      {owed.length ? <div className="a-list">{owed.map((r: Row) => (
        <div key={r.id} className="a-row" style={{ alignItems: 'center', borderBottom: '1px solid #eee', padding: '8px 0' }}>
          <span className="a-grow"><b>{prizeTitle(r.reason)}</b><br /><span className="a-help">{cnt(-r.delta, 'כרטיס אחד', 'כרטיסים')} · {fmtTime(r.created_at)}</span></span>
          <button className="a-btn green" disabled={busy === String(r.id)} onClick={() => given(r)}>✅ נתנו</button>
          <button className="a-btn" disabled={busy === String(r.id)} onClick={() => refund(r)}>↩️ ביטול</button>
        </div>))}</div>
        : <div className="a-help">{G('אין פרסים שמחכים 🙂 כשהוא קונה פרס – הפרס יופיע כאן עד שתסמנו "נתנו".')}</div>}
    </div>
  );
}

/* 🎁 חנות הפרסים: ההורה מוסיף, מוחק וקובע מחיר בכרטיסים */
function PrizeShopEditor({ child, settings, setSettings }: { child: Row; settings: Row; setSettings: (s: Row) => void }) {
  const [list, setList0] = useState<Row[]>(() => rewardsOf(child, settings).map((r: Row) => ({ ...r })));
  const [dirty, setDirty] = useState(false);
  const setList: typeof setList0 = v => { setDirty(true); setList0(v); };
  // 🔄 הילד שינה את הפרסים במשחק ("העסקה שלנו") והרשימה כאן עוד לא נערכה – מציגים את החדשה
  const fresh = JSON.stringify(rewardsOf(child, settings));
  useEffect(() => { if (!dirty) setList0(JSON.parse(fresh)); }, [fresh]); // eslint-disable-line react-hooks/exhaustive-deps
  const [msg, setMsg] = useState('');
  const [pick, setPick] = useState(-1);   // 🖼️ לאיזה פרס פתוחה רשימת האייקונים
  const upd = (i: number, k: string, v: string | number) => setList(l => l.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  // שם חדש לפרס → מנחשים אייקון (אם ההורה עוד לא בחר בעצמו)
  const updTitle = (i: number, v: string) => setList(l => l.map((r, j) => (j === i ? { ...r, title: v, ...(r.iconPicked ? {} : { e: guessIcon(v) || '🎁' }) } : r)));
  const save = async () => {
    setMsg('שומר…');
    const clean = await Promise.all(list.filter(r => r.kind || String(r.title || '').trim()).map(async (r, i) => {
      if (!(+r.price > 0)) r = { ...r, price: 1 };   // מחיר ריק – לא מוחקים את הפרס, שמים 1
      if (r.kind) return r;   // 📺⚽ מסך / קלפים – השם נגזר מהכמות
      const t = String(r.title).trim(), plainT = t.replace(/[\u0591-\u05C7]/g, '');
      // ניקוד אוטומטי לשם (הילד קורא עם ניקוד) – רק אם ההורה כתב בלי ניקוד
      const title = t === plainT ? await vowelize(t) : t;
      return { id: r.id || 'r' + Date.now().toString(36) + i, e: r.e || '🎁', title, price: Math.max(1, Math.min(500, Math.round(+r.price))) };
    }));
    clean.sort((a, b) => +a.price - +b.price);   // 🪜 סולם פרסים: מהזול ליקר
    const saved = rewardsToSave(clean), m = minutesPerTicket(child, { rewards: saved, rewardsV: 2 });
    const n = { ...settings, rewards: saved, rewardsV: 2, ...(m ? { ticketMinutes: m } : {}) };
    const out = await saveSettingsFrom(child.id, settings, n); setSettings(out);
    setList0(rewardsOf(child, out).map((r: Row) => ({ ...r }))); setDirty(false); setMsg(G('נשמר ✔ (מופיע לו במשחק תוך חצי דקה)')); setTimeout(() => setMsg(''), 3000);
  };
  return (
    <div className="a-card"><h2>🎁 חנות הפרסים של {child.name}</h2>
      <p className="a-help">{G`על מה ${child.name} מוציא את הכרטיסים`} – זמן מסך, ארוחה אהובה, סרט וכל מה שתוסיפו. לכל פרס יש ציור, כדי שגם מי שעוד לא קורא יזהה. כרטיסים ביום: עד {settings.dailyTicketCap}. מחיר גבוה = יעד לחסוך אליו.</p>
      <p className="a-help">🤝 את הפרסים קובעים יחד עם {child.name}: במשחק, בכפתור ״🎨 המשחק שלי״ ← ״העסקה שלנו״. כאן אפשר לתקן אחר כך.</p>
      {list.map((r, i) => (
        <div key={i} className="a-row" style={{ gap: 6, marginTop: 8, alignItems: 'center', flexWrap: 'wrap', borderBottom: '1px solid #eee', paddingBottom: 8 }}>
          <button style={{ width: 56, height: 48, flex: '0 0 56px', fontSize: 28, lineHeight: 1, padding: 0, borderRadius: 14, background: '#fff', border: r.kind ? '1px solid #e6e0ee' : '2px dashed #b9a3dc', cursor: r.kind ? 'default' : 'pointer' }} disabled={!!r.kind}
            onClick={() => setPick(p => (p === i ? -1 : i))} aria-label="בחירת אייקון" title="בחירת אייקון">{r.e || '🎁'}</button>
          {r.kind ? <span style={{ flex: '1 1 160px', minWidth: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input className="a-input" type="number" min={1} max={r.kind === 'screen' ? 120 : 50} style={{ width: 70 }} value={r.kind === 'screen' ? r.minutes : r.cards}
                onChange={e => setList(l => l.map((x, j) => (j === i ? { ...x, [x.kind === 'screen' ? 'minutes' : 'cards']: Math.max(1, +e.target.value || 1), title: itemTitle({ ...x, [x.kind === 'screen' ? 'minutes' : 'cards']: Math.max(1, +e.target.value || 1) }) } : x)))} aria-label="כמה" />
              <span>{r.kind === 'screen' ? 'דקות מסך' : 'קלפי כדורגל'}</span></span>
            : <input className="a-input" style={{ flex: '1 1 160px', minWidth: 0 }} value={r.title || ''} onChange={e => updTitle(i, e.target.value)} placeholder="שם הפרס (למשל: פיצה ביום שישי)" />}
          <input className="a-input" type="number" min={1} max={500} style={{ width: 76 }} value={r.price ?? ''} onChange={e => upd(i, 'price', e.target.value === '' ? '' : Math.max(0, Math.min(500, Math.round(+e.target.value) || 0)))}
            onBlur={() => { if (!(+r.price > 0)) upd(i, 'price', 1); }} aria-label="מחיר" />
          <span className="a-help">🎟️</span>
          <button className="a-btn" onClick={() => { setList(l => l.filter((_, j) => j !== i)); setPick(-1); }} aria-label="מחיקה">🗑️</button>
          {pick === i && !r.kind && <div style={{ flex: '1 1 100%', background: '#faf7ff', border: '1px solid #e6dcf4', borderRadius: 14, padding: 8 }}>
            <div className="a-help" style={{ marginBottom: 6 }}>בחרו ציור לפרס – כך גם מי שעוד לא קורא יזהה אותו</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(42px,1fr))', gap: 4 }}>
              {REWARD_ICONS.map((e: string) => <button key={e} style={{ fontSize: 24, height: 42, lineHeight: 1, padding: 0, borderRadius: 12, cursor: 'pointer', background: e === r.e ? '#efe7ff' : '#fff', border: e === r.e ? '2px solid #7c4dff' : '1px solid #ece6f4' }}
                onClick={() => { setList(l => l.map((x, j) => (j === i ? { ...x, e, iconPicked: true } : x))); setPick(-1); }} aria-label={e}>{e}</button>)}
            </div></div>}
        </div>))}
      <div className="a-row" style={{ marginTop: 10 }}>
        <button className="a-btn" onClick={() => { setList(l => [...l, { e: '🎁', title: '', price: 10 }]); setPick(list.length); }}>➕ פרס חדש</button>
        <button className="a-btn green" onClick={save}>💾 שמירה</button><span className="a-help">{msg}</span>
      </div>
    </div>
  );
}

function Rewards({ d, child, settings, setSettings, reload }: { d: Row; child: Row; settings: Row; setSettings: (s: Row) => void; reload: () => void }) {
  const pending = d.reds.filter((r: Row) => r.status === 'pending');
  const [reason, setReason] = useState('בונוס מ' + plain(settings.helperName || 'אבא'));
  const grant = async (n: number) => { await api().grant(child.id, n, reason || 'בונוס'); reload(); };
  return (
    <>
      <div className="a-card" style={{ textAlign: 'center' }}><div style={{ fontSize: 44, fontWeight: 800 }}>🎟️ {d.balance}</div>
        <div className="a-help">{G("כרטיסים שנשארו לו. על מה מוציאים אותם (מסך, קלפים ופרסים) – ב״🎁 חנות הפרסים״ למטה.")}</div></div>
      <OwedCard d={d} child={child} reload={reload} />
      {pending.length > 0 && <div className="a-card a-urgent"><h2>מחכה לאישור שלכם</h2><div className="a-list">{pending.map((r: Row) => <RedemptionCard key={r.id} row={r} onDone={reload} />)}</div></div>}
      <div className="a-card"><h2>לתת כרטיס בונוס</h2>
        <input className="a-input" value={reason} onChange={e => setReason(e.target.value)} placeholder="על מה?" />
        <div className="a-row" style={{ marginTop: 8 }}><button className="a-btn green" onClick={() => grant(1)}>+1 🎟️</button><button className="a-btn green" onClick={() => grant(2)}>+2 🎟️</button></div></div>
      <PrizeShopEditor child={child} settings={settings} setSettings={setSettings} />
      <div className="a-card"><h2>היסטוריה</h2><div className="a-ledger">
        {d.ledger.map((r: Row, i: number) => <div key={i}><span>{r.reason}</span><span><span className={r.delta > 0 ? 'a-plus' : 'a-minus'}>{r.delta > 0 ? '+' : ''}{r.delta}</span> <span className="a-help">{fmtTime(r.created_at)}</span></span></div>)}
        {!d.ledger.length && <div className="a-help">עוד אין כרטיסים</div>}</div></div>
    </>
  );
}

/** ניקוד לטקסט שנשלח לילדה: אַתָּה→אַתְּ, כָּתַבְתָּ→כָּתַבְתְּ (הניקוד האוטומטי יוצא בלשון זכר) */
const kidNikud = (n: string, girl?: boolean) => (girl && n ? femKid(n) : n);
function Letters({ d, girl, reload }: { d: Row; girl?: boolean; reload: () => void }) {
  if (!d.letters.length) return <div className="a-card"><div className="a-help">{G("עוד לא כתב מכתבים. בכל פרק יש משימת כתיבה, והמכתבים יופיעו כאן.")}</div></div>;
  return (
    <div className="a-list">{d.letters.map((l: Row) => (
      <div key={l.id} className={'a-card' + (!l.reply ? ' a-urgent' : '')} style={{ marginBottom: 0 }}>
        <div className="a-meta">✉️ {levelTitle(l.level_id)} · {fmtTime(l.created_at)}</div>
        <div className="a-kid">{l.text}</div>
        {l.reply ? <><div className="a-help">התשובה שלכם {l.reply_seen ? G('· ✔ הוא קרא') : G('· עוד לא קרא')}</div><div className="a-nikud">{l.reply_nikud || l.reply}</div></>
          : <ReplyBox button="לשלוח תשובה ✉️" quick={['איזה מכתב מעולה! אני גאה בך', 'וואו, הסברת את זה ממש טוב!']} onSend={async (t, n) => { await api().reply(l.id, t, kidNikud(n, girl)); reload(); }} />}
      </div>))}</div>
  );
}

function Lifelines({ d, girl, reload }: { d: Row; girl?: boolean; reload: () => void }) {
  const open = d.lifelines.filter((l: Row) => l.status === 'open'), past = d.lifelines.filter((l: Row) => l.status !== 'open');
  const st: Record<string, string> = { answered: '✔ עניתם', cancelled: G('ביטל'), expired: '⏰ לא נענה בזמן' };
  return (
    <>
      <div className="a-card"><h2>📞 טלפון לחבר</h2><div className="a-help">{G('כשהוא נתקע בשאלה הוא יכול "להתקשר" אליכם. תקבלו התראה, ומה שתכתבו יופיע לו במשחק (מנוקד). אם לא תענו תוך כמה דקות, יובל ייתן לו רמז, והגלגל לא יורד לו.')}</div></div>
      {open.length > 0 && <div className="a-card a-urgent"><h2>מחכה לכם עכשיו</h2><div className="a-list">{open.map((r: Row) => <LifelineCard key={r.id} row={r} girl={girl} onDone={reload} />)}</div></div>}
      <div className="a-card"><h2>היסטוריה</h2><div className="a-list">{past.map((r: Row) => (
        <div key={r.id} className="a-item"><div className="a-meta">{r.payload?.levelTitle} · {fmtTime(r.created_at)} · {st[r.status]}</div>
          <div className="a-q">❓ {r.payload?.question}</div>{r.answer && <div className="a-nikud">{r.answer_nikud || r.answer}</div>}</div>))}
        {!past.length && <div className="a-help">{G("עוד לא ביקש עזרה")}</div>}</div></div>
    </>
  );
}

const SAMPLE_RIDDLES = [
  { q: 'מה עולה ולא יורד אף פעם?', a: 'גיל' },
  { q: 'יש לו שיניים, אבל הוא לא נושך. מה זה?', a: 'מסרק' },
  { q: 'מה נהיה רטוב יותר ככל שהוא מייבש?', a: 'מגבת' },
  { q: 'יש לי ידיים, אבל אני לא יכול למחוא כפיים. מי אני?', a: 'שעון' },
  { q: 'מה שייך לך, אבל אחרים משתמשים בו יותר ממך?', a: 'שם, השם שלי' },
];
function Riddles({ d, child, reload }: { d: Row; child: Row; reload: () => void }) {
  const [q, setQ] = useState(''), [a, setA] = useState(''), [h, setH] = useState(''), [tk, setTk] = useState(1);
  const [busy, setBusy] = useState(false), [prev, setPrev] = useState('');
  const save = async () => {
    setBusy(true);
    const [qn, hn] = await Promise.all([vowelize(q), h ? vowelize(h) : Promise.resolve('')]);
    await api().addRiddle(child.id, { question: q, question_nikud: qn, answers: a.split(/[,،\/]/).map(x => x.trim()).filter(Boolean), hint: h || null, hint_nikud: hn || null, reward_tickets: tk, reward_coins: 20 });
    setQ(''); setA(''); setH(''); setPrev(''); setBusy(false); reload();
  };
  const st: Record<string, string> = { active: G('🟡 מחכה לו'), solved: G('✔ פתר'), archived: 'בארכיון' };
  return (
    <>
      <div className="a-card"><h2>📜 חידה חדשה</h2>
        <div className="a-help">{G("החידה תופיע לו במסך הראשי של המשחק כמגילה זוהרת. כתבו בלי ניקוד – נוסיף אוטומטית.")}</div>
        <div className="a-chips" style={{ marginTop: 8 }}>{SAMPLE_RIDDLES.map(r => <button key={r.q} className="a-chip" onClick={() => { setQ(r.q); setA(r.a); }}>💡 {r.q.slice(0, 22)}…</button>)}</div>
        <label className="a-label">החידה</label><textarea className="a-textarea" value={q} onChange={e => { setQ(e.target.value); setPrev(''); }} />
        {prev && <div className="a-nikud">{prev}</div>}
        <label className="a-label">תשובות נכונות (אפשר כמה, מופרדות בפסיק)</label><input className="a-input" value={a} onChange={e => setA(e.target.value)} placeholder="למשל: שעון, השעון" />
        <label className="a-label">רמז (לא חובה)</label><input className="a-input" value={h} onChange={e => setH(e.target.value)} />
        <label className="a-label">פרס</label>
        <div className="a-chips">{[0, 1, 2].map(n => <button key={n} className={'a-chip' + (tk === n ? ' on' : '')} onClick={() => setTk(n)}>{n ? `${n} 🎟️ + 20 🪙` : 'רק 20 🪙'}</button>)}</div>
        <div className="a-row" style={{ marginTop: 10 }}><button className="a-btn gold" disabled={busy || !q.trim() || !a.trim()} onClick={save}>{busy ? '...' : G('לשלוח לו את החידה')}</button>
          <button className="a-btn light" disabled={!q.trim()} onClick={async () => setPrev(await vowelize(q))}>{G("👁️ איך זה ייראה לו")}</button></div></div>
      <div className="a-card"><h2>החידות שלכם</h2><div className="a-list">{d.riddles.map((r: Row) => (
        <div key={r.id} className="a-item"><div className="a-meta">{st[r.status]} · {fmtTime(r.solved_at || r.created_at)}</div>
          <div className="a-q">{r.question_nikud || r.question}</div><div className="a-help">תשובה: {(r.answers || []).join(' / ')}</div>
          {r.status === 'active' && <button className="a-chip" style={{ marginTop: 6 }} onClick={async () => { await api().archiveRiddle(r.id); reload(); }}>הסר</button>}</div>))}
        {!d.riddles.length && <div className="a-help">עוד אין חידות</div>}</div></div>
    </>
  );
}

const HELPERS: Record<string, string> = { 'אבא': 'אַבָּא', 'אמא': 'אִמָּא', 'סבא': 'סַבָּא', 'סבתא': 'סַבְתָּא' };
/** שדות מספר בהגדרות: [מינימום, מקסימום] */
const NUM: Record<string, [number, number]> = { dailyGoal: [1, 10], dailyTicketCap: [1, 30], pagesPerDay: [1, 10], sessionMin: [3, 60], lifelinesPerDay: [0, 10], lifelineCost: [0, 200], readAloudEvery: [1, 10] };
function Settings({ child, settings, setSettings }: { child: Row; settings: Row; setSettings: (s: Row) => void }) {
  const [s, setS] = useState<Row>(settings);
  const [base, setBase] = useState<Row>(settings);   // ההגדרות שמהן התחלנו לערוך – נשמר רק מה ששונה מהן
  const [voice, setVoice] = useState<boolean | null>(null);
  useEffect(() => { fetch('/api/tts?probe=1').then(r => r.json()).then(j => setVoice(!!j.ok)).catch(() => setVoice(false)); }, []);
  const [msg, setMsg] = useState('');
  const kinder = isKinder(child, s);
  /** מספר תקין: ריק / לא מספר → הערך הקודם; ואז בין המינימום למקסימום */
  const fixNum = (x: Row, k: string): number => {
    const [mn, mx] = NUM[k];
    let v = x[k];
    if (v === '' || v == null || isNaN(+v)) v = base[k] ?? (DEFAULT_SETTINGS as Row)[k] ?? mn;
    return Math.round(Math.min(mx, Math.max(mn, +v)));
  };
  const clean = (x: Row): Row => {
    const n: Row = { ...x };
    for (const k of Object.keys(NUM)) if (k in n || k in base) n[k] = fixNum(n, k);
    const tl = +n.lifelineTimeoutSec; n.lifelineTimeoutSec = isNaN(tl) || n.lifelineTimeoutSec === '' ? base.lifelineTimeoutSec ?? 150 : Math.min(900, Math.max(60, tl));
    if (!n.noDailyLimit && +n.dailyGoal > +n.pagesPerDay) n.dailyGoal = +n.pagesPerDay;   // המשימה סופרת רק דפים חדשים – אחרת אי אפשר להשלים אותה
    return n;
  };
  const num = (k: string, label: string, help?: string) => (
    <div><label className="a-label">{label}</label><input className="a-input" type="number" inputMode="numeric" min={NUM[k][0]} max={NUM[k][1]} value={s[k] ?? ''}
      onChange={e => setS({ ...s, [k]: e.target.value === '' ? '' : +e.target.value })} onBlur={() => setS(x => ({ ...x, [k]: fixNum(x, k) }))} />{help && <div className="a-help">{help}</div>}</div>
  );
  const commit = async (n: Row, okMsg: string, ms: number) => {
    try {
      const out = await saveSettingsFrom(child.id, base, n);
      setBase(out); setS(out); setSettings(out); setMsg(okMsg);
    } catch { setMsg('לא הצלחנו לשמור – נסו שוב'); }
    setTimeout(() => setMsg(''), ms);
  };
  const save = () => commit(clean(s), 'נשמר ✔ (נכנס לתוקף במשחק תוך חצי דקה)', 3000);
  const intake = child.intake || {};
  const ramp = rampStep(s);
  const saveNow = async (n: Row) => { setS(n); await commit(clean(n), 'נשמר ✔', 2000); };
  const goalTooBig = !s.noDailyLimit && s.dailyGoal !== '' && s.pagesPerDay !== '' && +s.dailyGoal > +s.pagesPerDay;
  const narrateOn = kinder || !!(s.narrate ?? (+child.grade === 1));
  return (
    <>
      <VideosCard settings={s} save={saveNow} />
      <div className="a-card"><h2>👦👧 {child.name}</h2>
        <label className="a-label">ילד או ילדה? (כל הטקסטים במשחק ובאזור ההורים יתאימו)</label>
        <div className="a-chips">{([['m', '👦 ילד'], ['f', '👧 ילדה']] as const).map(([g, l]) => <button key={g} data-raw className={'a-chip' + ((s.gender === 'f' ? 'f' : 'm') === g ? ' on' : '')} onClick={() => setS({ ...s, gender: g })}>{l}</button>)}</div>
      </div>
      <div className="a-card"><h2>🎯 משימת היום</h2>
        {num('dailyGoal', 'משימת היום: כמה דפים', +s.econ >= 2 ? 'השלמת המשימה = סיבוב בגלגל המזל' : 'השלמת המשימה = כרטיס בונוס')}
        {goalTooBig && <div className="a-msg" style={{ background: '#fff3c4' }}>⚠️ משימת היום סופרת רק דפים חדשים, וכל יום נפתחים {+s.pagesPerDay === 1 ? 'רק דף חדש אחד' : `רק ${s.pagesPerDay} דפים חדשים`}. בשמירה משימת היום תהיה {s.pagesPerDay}.</div>}
        {!ramp && num('dailyTicketCap', 'מקסימום כרטיסים ביום', G('כמה כרטיסים הוא יכול להרוויח ביום.') + ' יעד שבועי שעמדתם בו נותן עוד 2, מחוץ למכסה.')}
        {!ramp && !kinder && <><label className="a-label">כרטיס על דף – מכמה כוכבים?</label>
        <div className="a-chips">{([[0, 'על כל דף'], [2, '⭐⭐ ומעלה (מומלץ)'], [3, '⭐⭐⭐ בלבד']] as const).map(([v, l]) => <button key={v} className={'a-chip' + ((+s.ticketMinStars || 0) === v ? ' on' : '')} onClick={() => setS({ ...s, ticketMinStars: v })}>{l}</button>)}</div>
        <div className="a-help">פרס על הצלחה ולא רק על סיום. דף שלא הגיע לרף – אפשר לשחק שוב ולקבל את הכרטיס.</div></>}
        {kinder && <div className="a-help">בגן – כרטיס על כל דף.</div>}
        {ramp && <div className="a-help">כרטיסים ביום, דפים ביום וכוכבים לכרטיס – נקבעים עכשיו לפי המעבר ההדרגתי (למטה).</div>}
      </div>
      {+s.econ < 2 && <div className="a-card"><h2>🪜 כלכלת הפרסים החדשה</h2>
        <div className="a-help">מה משתנה: עד 3 כרטיסים ביום (+2 על יעד שבועי), כרטיס על דף עם 2 כוכבים ומעלה, 3 דפים חדשים ביום ואחריהם תרגול, פרס התחלה של 2 כרטיסים ובונוס התמדה מפתיע מדי פעם. אם כבר שמרתם רשימת פרסים – היא נשארת כמו שהיא.</div>
        <div className="a-help"><b>בהדרגה (מומלץ):</b> שבועיים. שבוע 1 – עד 5 כרטיסים ו־6 דפים ביום, והבונוסים החדשים כבר פועלים. שבוע 2 – עד 4 כרטיסים ו־4 דפים, וכרטיס על דף עם 2 כוכבים. מיום 14 – הכול.</div>
        <div className="a-row" style={{ marginTop: 8, flexWrap: 'wrap', gap: 8 }}><button className="a-btn" onClick={() => saveNow(settingsOf(upgradeEcon(s, true)))}>להחיל בהדרגה על {child.name}</button><button className="a-btn light" onClick={() => saveNow(settingsOf(upgradeEcon(s)))}>להחיל הכול עכשיו</button></div>
      </div>}
      {ramp && <div className="a-card"><h2>🪜 מעבר הדרגתי לכלכלה החדשה</h2>
        <div className="a-help">יום {ramp.days + 1} מתוך {RAMP_DAYS} · שבוע {ramp.week}: עד {ramp.v.dailyTicketCap} כרטיסים ביום, {ramp.v.pagesPerDay} דפים חדשים ביום, {ramp.v.ticketMinStars ? `כרטיס על דף עם ${ramp.v.ticketMinStars} כוכבים ומעלה` : 'כרטיס על כל דף'}.</div>
        <div className="a-help">{ramp.week === 1 ? 'בעוד שבוע: עד 4 כרטיסים ו־4 דפים, וכרטיס על דף עם 2 כוכבים.' : `ב־${new Date(+s.econRamp + RAMP_DAYS * 86400000).toLocaleDateString('he-IL')}: עד 3 כרטיסים ו־3 דפים ביום – הכלכלה המלאה.`}</div>
        <div className="a-row" style={{ marginTop: 8 }}><button className="a-btn light" onClick={() => saveNow(settingsOf(upgradeEcon(s)))}>לסיים את המעבר עכשיו</button></div>
      </div>}
      <div className="a-card"><h2>🎮 זמן ותזכורות</h2>
        <label className="a-label">מגבלת דפים יומית</label>
        <div className="a-chips">
          <button className={'a-chip' + (!s.noDailyLimit ? ' on' : '')} onClick={() => setS({ ...s, noDailyLimit: false })}>עם מגבלה</button>
          <button className={'a-chip' + (s.noDailyLimit ? ' on' : '')} onClick={() => setS({ ...s, noDailyLimit: true })}>ללא הגבלה</button>
        </div>
        {!s.noDailyLimit && !ramp && num('pagesPerDay', 'כמה דפים חדשים נפתחים כל יום', G('כשהם נגמרים – "מחר נפתח דף חדש". כך נשאר לו טעם של עוד'))}
        {num('sessionMin', 'אחרי כמה דקות להציע הפסקה')}
        <label className="a-label">{G("🔔 תזכורת יומית לטלפון שלו (בערך ב־16:30, רק אם עוד לא שיחק)")}</label>
        <div className="a-chips">
          <button className={'a-chip' + (s.remind !== false ? ' on' : '')} onClick={() => setS({ ...s, remind: true })}>פועלת</button>
          <button className={'a-chip' + (s.remind === false ? ' on' : '')} onClick={() => setS({ ...s, remind: false })}>כבויה</button>
        </div>
        <p className="a-help">{G`כדי ש${child.name} יקבל תזכורות:`} פתחו את אזור ההורים מהמכשיר של {child.name}, ובכרטיס &quot;📱 המכשיר הזה&quot; בחרו &quot;של {child.name}&quot; והפעילו התראות.</p>
        <label className="a-label">⏳ תזכורות אליכם כש{child.name} מחכה לכם</label>
        <div className="a-chips">
          <button className={'a-chip' + (s.parentRemind !== false ? ' on' : '')} onClick={() => setS({ ...s, parentRemind: true })}>פועלות</button>
          <button className={'a-chip' + (s.parentRemind === false ? ' on' : '')} onClick={() => setS({ ...s, parentRemind: false })}>כבויות</button>
        </div>
        <p className="a-help">{G("כשמשהו מחכה לכם (אישור ניסוי, דף לראות, תשובה למכתב, פרס שקנה) – תזכורת עדינה לטלפון שלכם: בערב, או קצת לפני הזמן שקבעתם שהוא משחק. לכל היותר אחת ביום, ועד 3 פעמים על כל דבר. בקשת עזרה – תזכורת אחרי 20 דקות.")}</p>
        <label className="a-label"><input type="checkbox" checked={!!s.nikud} onChange={e => setS({ ...s, nikud: e.target.checked, nikudBy: 'parent' })} /> ניקוד בכל המשחק</label>
        <div className="a-help" style={{ marginTop: -4 }}>{s.nikudBy === 'parent' ? 'בחרתם בעצמכם – השאלון לא ישנה את זה.' : 'נקבע לפי הכיתה ורמת הקריאה (עד כיתה ב׳ – עם ניקוד). אפשר לשנות כאן.'}</div>
        <label className="a-label">🔒 קוד הורים (לכניסה לאזור ההורים מתוך המשחק)</label><input className="a-input" value={s.pin ?? '1234'} onChange={e => setS({ ...s, pin: e.target.value.replace(/\D/g, '').slice(0, 8) })} inputMode="numeric" dir="ltr" style={{ maxWidth: 160 }} />
        <div className="a-help">ברירת המחדל: 1234.</div>
      </div>
      <details className="a-more"><summary>🛠️ הגדרות מתקדמות</summary>
      <div className="a-card"><h2>📞 גלגל הצלה</h2>
        <label className="a-label">מי עונה?</label>
        <div className="a-chips">{Object.entries(HELPERS).map(([k, v]) => <button key={k} className={'a-chip' + (plain(s.helperName) === k ? ' on' : '')} onClick={() => setS({ ...s, helperName: v })}>{k}</button>)}</div>
        {num('lifelinesPerDay', 'כמה פעמים ביום (מקסימום)')}
        {num('lifelineCost', 'מחיר שיחה נוספת (במטבעות)', G('השיחה הראשונה בכל פעם שהוא נכנס למשחק – בחינם'))}
        <div><label className="a-label">כמה זמן לחכות לתשובה שלכם (דקות)</label><input className="a-input" type="number" inputMode="decimal" min={1} max={15} step={0.5}
          value={s.lifelineTimeoutSec === '' ? '' : Math.round(s.lifelineTimeoutSec / 60 * 10) / 10}
          onChange={e => setS({ ...s, lifelineTimeoutSec: e.target.value === '' ? '' : Math.round(+e.target.value * 60) })}
          onBlur={() => setS(x => ({ ...x, lifelineTimeoutSec: x.lifelineTimeoutSec === '' || isNaN(+x.lifelineTimeoutSec) ? base.lifelineTimeoutSec ?? 150 : Math.min(900, Math.max(60, +x.lifelineTimeoutSec)) }))} /></div>
      </div>
      <div className="a-card"><h2>🎮 עוד הגדרות משחק</h2>
        {!kinder && <><label className="a-label">סדר הגיבורים במפה</label>
        <div className="a-chips">
          <button className={'a-chip' + (s.heroOrder !== 'ordered' ? ' on' : '')} onClick={() => setS({ ...s, heroOrder: 'free' })}>בחירה חופשית</button>
          <button className={'a-chip' + (s.heroOrder === 'ordered' ? ' on' : '')} onClick={() => setS({ ...s, heroOrder: 'ordered' })}>לפי הסדר</button>
        </div>
        <p className="a-help">{G('בחירה חופשית: הוא בוחר עם איזה גיבור להתחיל')} (הגיבור האחרון, שבו מתגלה מי המוחק, נפתח רק בסוף). לפי הסדר: גיבור אחד פתוח בכל פעם. בתוך כל גיבור הפרקים תמיד לפי הסדר, ואפשר לחזור לפרק ש{W('כבר עשה', 'כבר עשתה')}.</p>
        <label className="a-label">פרופיל למידה – רמת קריאה</label>
        <div className="a-row" style={{ flexWrap: 'wrap', gap: 6 }}>{READ_LEVELS.map((r: string) => { const cur = (s.profile?.reading ?? child.intake?.reading) === r;
          return <button key={r} className={'a-chip' + (cur ? ' on' : '')} onClick={() => setS({ ...s, profile: { ...(child.intake || {}), ...(s.profile || {}), reading: r } })}>{r}</button>; })}</div>
        <label className="a-label">{G("במה קשה לו? (אפשר כמה)")}</label>
        <div className="a-row" style={{ flexWrap: 'wrap', gap: 6 }}>{[...LEARN_CHALLENGES, ...(s.profile?.challenges ?? child.intake?.challenges ?? []).filter((c: string) => !LEARN_CHALLENGES.includes(c))].map((c: string) => { const list: string[] = s.profile?.challenges ?? child.intake?.challenges ?? []; const on = list.includes(c);
          return <button key={c} className={'a-chip' + (on ? ' on' : '')} onClick={() => setS({ ...s, profile: { ...(child.intake || {}), ...(s.profile || {}), challenges: on ? list.filter(x => x !== c) : [...list, c] } })}>{c}</button>; })}</div>
        <div className="a-help" style={{ marginTop: 4 }}>המשחק מתחיל מכאן: {W('קורא', 'קוראת')} לאט → שורה אחרי שורה, אותיות גדולות ויותר זמן לשאלות. קשה בכתיבה → פחות מילים. {W('טוב', 'טובה')} בחשבון → אתגר בכל פרק. ואחר כך המשחק ממשיך להתאים את עצמו לבד.</div></>}
        <label className="a-label"><input type="checkbox" checked={s.gradual !== false} onChange={e => setS({ ...s, gradual: e.target.checked })} /> משחק שגדל: חלקי המשחק נפתחים בהדרגה, הפתעה אחת בכל פעם (מומלץ)</label>
        <div className="a-help" style={{ marginTop: -4 }}>{G("ביום הראשון הוא רואה רק סיפור, מפה, כרטיסים וחנות. אחר כך, כל יום-יומיים, נפתח משהו חדש: ינשוף שגדל מקריאה, חדר אימונים, מתנה יומית, מרוץ הסיפור, תגים, גלגל מזל, מגן רצף, דפי זהב, ליגות ובונוסים. בלי סימון – הכול פתוח מההתחלה.")}</div>
        {!kinder && <><label className="a-label">סוף כל פרק – משחק השאלות על הסיפור</label>
        <div className="a-row" style={{ flexWrap: 'wrap', gap: 6 }}>{[['run', '🏃 מרוץ הסיפור'], ['arena', '🏆 זירת טריוויה']].map(([v, l]) => {
          const on = (s.endGame || 'run') === v;
          return <button key={v} className={'a-chip' + (on ? ' on' : '')} onClick={() => setS({ ...s, endGame: v })}>{l}</button>; })}</div>
        <div className="a-help" style={{ marginTop: 4 }}>{G("מרוץ: הדמות שלו רצה בעולם של הפרק, אוספת מטבעות וקופצת מעל מכשולים, ובכל שער עונים על שאלה מהסיפור. המרוץ נעצר בזמן השאלה, כך שאין לחץ זמן. זירה: 5 שאלות עם שעון מול שחקנים אחרים.")}</div></>}
        <label className="a-label"><input type="checkbox" checked={s.jointTasks !== false} onChange={e => setS({ ...s, jointTasks: e.target.checked })} /> משימות משותפות איתכם (בלי מסך) מדי כמה ימים – אתם מאשרים כשסיימתם</label>
        <label className="a-label"><input type="checkbox" checked={s.paperTasks !== false} onChange={e => setS({ ...s, paperTasks: e.target.checked })} /> {kinder ? G("משימת דף מדי כמה ימים – מצייר על דף אמיתי, ואתם מסתכלים ומאשרים") : G("משימת דף מדי כמה ימים – מצייר/כותב על דף אמיתי, ואתם מסתכלים ומאשרים (אפשר גם לצלם ולבדוק את הכתיבה)")}</label>
        {kinder ? <><label className="a-label"><input type="checkbox" checked disabled /> 🔊 הקראה מלאה</label>
          <div className="a-help" style={{ marginTop: -4 }}>בגן הכול מוקרא בקול, תמיד – הסיפור, השאלות והתשובות. אין צורך לשנות כאן.</div></>
        : <>
        <label className="a-label"><input type="checkbox" checked={narrateOn} onChange={e => setS({ ...s, narrate: e.target.checked })} /> 🔊 הקראה מלאה: הסיפור, השאלות והתשובות מוקראים בקול (מומלץ לכיתה א׳ ולמי שעוד מתקשה בקריאה)</label>
        {!narrateOn && <label className="a-label"><input type="checkbox" checked={s.readAloud !== false} onChange={e => setS({ ...s, readAloud: e.target.checked })} /> כפתור הקראה בדפי הסיפור {G('(בחינם – נפתח אחרי משימה קטנה, או בקריאה בתורות: שורה הקריין, שורה הילד)')}</label>}
        {!narrateOn && s.readAloud !== false && voice !== null && <div className="a-help" style={{ marginTop: -4, color: voice ? '#19a85a' : '#b25d00' }}>{voice ? '✔ קול מספר הסיפורים פעיל' : '⚠ עוד לא חובר שירות קול טבעי, ולכן כפתור ההקראה מוסתר במשחק'}</div>}
        {!narrateOn && s.readAloud !== false && num('readAloudEvery', 'הקראה פעם אחת בכל כמה דפים', G('למשל 3: אחרי דף מוקרא, הוא קורא לבד עוד 2 דפים לפני שההקראה חוזרת'))}
        </>}
      </div>
      <div className="a-card"><h2>📝 מה כתבתם בהרשמה</h2>
        <div className="a-help">{kinder ? 'גן חובה' : gradeName(child.grade)}{intake.reading && !kinder ? ' · ' + intake.reading : ''}</div>
        {intake.interests && <div className="a-help">תחומי עניין: {intake.interests.join(', ')}</div>}
        {intake.challenges && <div className="a-help">קשיים: {intake.challenges.join(', ')}</div>}
        {intake.notes && <div className="a-kid">{intake.notes}</div>}
      </div>
      </details>
      <div className="a-savebar"><button className="a-btn block green" onClick={save}>שמירה</button>{msg && <div className="a-msg">{msg}</div>}</div>
    </>
  );
}
