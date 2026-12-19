'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, type Row, type PictureIO } from '@/lib/admin';
import { gAdult, genderOf } from '@/lib/gender.js';
import { nikudDefault, bandOf, BAND_NAME, domainsFor, openDeep, buildPicture, BACKGROUND, SCALES, LEVEL_UI, DISCLAIMER, DIAG_V, cleanAnswers, resultOf, gameView } from '@/lib/game/diagnose.js';

/* 🧩 חלק 1 של האונבורדינג – להורה: שאלון קשיי למידה לפי הגיל, שבונה "תמונה" של הילד.
   שמירה: טבלה נפרדת child_assessments (רק להורים, כל שאלון שהושלם נשמר להיסטוריה, טיוטה אחת לכל ילד).
   למשחק (children.settings) עובר רק מה שנגזר: רמת קריאה + תחומים לחיזוק (profile), אורך הפסקה (sessionMin),
   ומה לסמן באונבורדינג המשותף (diagFocus). התשובות עצמן לא מגיעות למכשיר של הילד. */

type A = Record<string, number | string[]>;
const optsOf = (it: Row) => (it.opts || (SCALES as Row)[it.sc]) as Row[];
const noTable = (e: unknown) => /PGRST205|42P01|schema cache|does not exist/i.test(String((e as Row)?.message || (e as Row)?.code || e));

/** embed = חלק מההרשמה (Wizard): יש "אמשיך אחר כך", ואחרי התמונה – "המשך" לשלב הבא */
export type PictureEmbed = { onLater: () => void; onNext: () => void; kicker?: string };

/** io = איפה שומרים (ברירת מחדל: המסד). בהרשמה, לפני שיש חשבון – בדפדפן (pendingPictureIO), ועובר למסד כשהילד נוצר */
export default function PictureCard({ child, settings, setSettings, embed, io }: { child: Row; settings: Row; setSettings: (s: Row) => void; embed?: PictureEmbed; io?: PictureIO }) {
  const db = () => io || api();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');
  const [mode, setMode] = useState<'view' | 'intro' | 'ask'>('intro');
  const [ans, setAns] = useState<A>({});
  const [draftId, setDraftId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [building, setBuilding] = useState(false);   // ⏳ 10 שניות "בונים את התוכנית" – שהמעבר מהתשובות לתוכנית ירגיש אמיתי
  const name = child.name || 'הילד', band = bandOf(child.grade ?? 3);
  const G = gAdult(genderOf({ ...child, settings: { ...(child.settings || {}), ...(settings || {}) } }), child.name);   // 👧 בת – הכול בלשון נקבה
  const doms = useMemo(() => domainsFor(band) as Row[], [band]);
  const pages = [...doms.map(d => d.id), 'bg'];
  const done: Row | null = rows ? rows.find(r => r.status === 'done') || null : null;
  const pic = useMemo(() => (done ? buildPicture(cleanAnswers(done.answers || {}), done.grade ?? child.grade, name) as Row : null), [done, child.grade, name]);

  const load = useCallback(async () => {
    try {
      let list: Row[] = await db().assessments(child.id);
      // מעבר חד־פעמי: גרסה קודמת שמרה את התשובות בהגדרות של הילד – מעבירים לטבלה ומוחקים משם
      if (settings.diag) {
        const old = settings.diag, answers = cleanAnswers(old.answers || {});
        if (Object.keys(answers).length && !list.length) {
          const p: Row = buildPicture(answers, old.grade ?? child.grade, name);
          await db().saveAssessment(child.id, { version: DIAG_V, grade: old.grade ?? child.grade, status: old.at ? 'done' : 'draft', answers, result: old.at ? resultOf(p) : {} });
          list = await db().assessments(child.id);
        }
        const next: Row = { ...settings, ...(old.at && list.length ? { diagFocus: gameView(buildPicture(answers, old.grade ?? child.grade, name)) } : {}) }; delete next.diag;
        await db().saveSettings(child.id, next); setSettings(next);
      }
      setRows(list);
      const dr = list.find(r => r.status === 'draft'), dn = list.find(r => r.status === 'done');
      setDraftId(dr ? dr.id : null);
      setAns(cleanAnswers((dr || dn || {}).answers || {}));
      setMode(dn ? 'view' : 'intro');
    } catch (e) { setErr(noTable(e) ? 'table' : String((e as Row)?.message || e)); setRows([]); }
  }, [child.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  const set = (k: string, v: number | string[]) => setAns(a => ({ ...a, [k]: v }));
  const saveDraft = async (a: A) => {
    try { const r = await db().saveAssessment(child.id, { id: draftId, version: DIAG_V, grade: child.grade, status: 'draft', answers: a }); setDraftId(r.id); }
    catch (e) { setErr(noTable(e) ? 'table' : 'לא הצלחנו לשמור – בדקו את החיבור לאינטרנט.'); }
  };
  const finish = async () => {
    setBusy(true); setBuilding(true); window.scrollTo(0, 0);
    const minWait = new Promise(r => setTimeout(r, 10000));
    try {
      const a = cleanAnswers(ans), p: Row = buildPicture(a, child.grade, name);
      await db().saveAssessment(child.id, { id: draftId, version: DIAG_V, grade: child.grade, status: 'done', answers: a, result: resultOf(p) });
      const profile = { ...(child.intake || {}), ...(settings.profile || {}), challenges: p.challenges, ...(p.reading ? { reading: p.reading } : {}) };
      const next: Row = { ...settings, profile, diagFocus: gameView(p), ...(p.sessionMin ? { sessionMin: p.sessionMin } : {}),
        ...(settings.nikudBy === 'parent' ? {} : { nikud: nikudDefault(child.grade, p.reading) }) }; delete next.diag;
      await db().saveSettings(child.id, next); setSettings(next);
      setDraftId(null); await minWait; await load(); window.scrollTo(0, 0);
    } catch (e) { setErr(noTable(e) ? 'table' : 'לא הצלחנו לשמור – נסו שוב.'); }
    setBuilding(false); setBusy(false);
  };
  const remove = async () => {
    if (!confirm(`למחוק את כל התשובות של ${name}? (המשחק ימשיך לעבוד כרגיל)`)) return;
    setBusy(true);
    try {
      await db().deleteAssessments(child.id);
      const next: Row = { ...settings }; delete next.diagFocus; delete next.diag;
      await db().saveSettings(child.id, next); setSettings(next); setAns({}); setDraftId(null); setRows([]); setMode('intro');
    } catch (e) { setErr(String((e as Row)?.message || e)); }
    setBusy(false);
  };
  const go = async (n: number) => { await saveDraft(ans); setPage(n); window.scrollTo(0, 0); };

  if (err === 'table' && embed) return (
    <div className="a-card dg-intro">
      <div className="dg-big">🧩</div>
      <h2>השאלון יגיע בקרוב</h2>
      <p>עוד רגע הוא יהיה זמין באזור ההורים (בלשונית ״🧩 התמונה״). בינתיים – אפשר להמשיך, הכול כבר מוכן.</p>
      <button className="a-btn gold" onClick={embed.onLater}>המשך ←</button>
    </div>);
  if (err === 'table') return (
    <div className="a-card a-urgent"><h2>🧩 צריך להפעיל את השאלון במסד הנתונים</h2>
      <p>השאלון נשמר בטבלה מוגנת חדשה, שעוד לא נוצרה. צריך להריץ פעם אחת את הקובץ <code>supabase/migrations/0002_child_assessments.sql</code> ב־Supabase (SQL Editor). אחרי זה – לרענן את הדף.</p></div>);
  if (building) return <BuildingPlan name={name} />;
  if (!rows) return <div className="a-card">טוען…</div>;

  if (mode === 'intro') return (
    <div className="a-card dg-intro">
      {err && <div className="a-msg a-err">{err}</div>}
      <div className="dg-big">🧩</div>
      {embed && <div className="dg-kicker">{embed.kicker || 'שלב אחרון בהרשמה · מומלץ'}</div>}
      <h2>התמונה של {name}</h2>
      <p>כמה שאלות קצרות, כדי לדעת איפה לשים דגש. ⏱️ 5–10 דקות, ואפשר לעצור באמצע.</p>
      <div className="dg-steps">{doms.map(d => <span key={d.id}>{d.e} {d.name}</span>)}</div>
      <div className="a-row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="a-btn gold" onClick={() => { setMode('ask'); setPage(0); }}>{draftId ? 'להמשיך מאיפה שעצרנו' : 'מתחילים'} ←</button>
        {done && <button className="a-btn light" onClick={() => setMode('view')}>חזרה לתמונה</button>}
        {embed && !done && <button className="a-btn light dg-later" onClick={embed.onLater}>אמשיך אחר כך</button>}
      </div>
    </div>
  );

  if (mode === 'ask') {
    const pid = pages[page], d = doms.find(x => x.id === pid);
    const Opts = ({ k, opts, cols }: { k: string; opts: (Row | string)[]; cols?: boolean }) => (
      <div className={'dg-opts' + (cols ? ' cols' : '')}>{opts.map((o, i) => { const t = G(typeof o === 'string' ? o : o.t);
        return <button key={i} type="button" className={'dg-opt' + (ans[k] === i ? ' on' : '')} onClick={() => set(k, i)}>{t}</button>; })}</div>);
    const Multi = ({ k, opts }: { k: string; opts: string[] }) => { const cur = (Array.isArray(ans[k]) ? ans[k] : []) as string[];
      return <div className="dg-opts">{opts.map(o => <button key={o} type="button" className={'dg-opt' + (cur.includes(o) ? ' on' : '')} onClick={() => set(k, cur.includes(o) ? cur.filter(x => x !== o) : [...cur, o])}>{G(o)}</button>)}</div>; };
    const deepOn = d && openDeep(d, ans);
    const ready = pid === 'bg' || ans[pid] != null;
    return (
      <div className="a-card dg-ask">
        {err && <div className="a-msg a-err">{err}</div>}
        <div className="dg-prog">{pages.map((p, i) => <i key={p} className={i < page ? 'ok' : i === page ? 'on' : ''} />)}</div>
        {d ? <>
          <h2>{d.e} {d.name}</h2>
          {d.level && <div className="dg-q"><b>{G(d.level.q)}</b><Opts k={d.level.id} opts={d.level.opts} cols /></div>}
          <div className="dg-q"><b>{G(d.screen.q)}</b><Opts k={d.id} opts={d.screen.opts} cols /></div>
          {deepOn && <div className="dg-deep">
            <div className="dg-deep-h">🔎 עוד כמה פרטים:</div>
            {d.deep.map((it: Row) => <div key={it.id} className={'dg-q' + (ans[it.id] != null ? ' done' : '')}><b>{G(it.q)}</b><Opts k={it.id} opts={optsOf(it)} /></div>)}
          </div>}
        </> : <>
          <h2>🗂️ הרגלי למידה</h2>
          <p className="a-help">אפשר לדלג.</p>
          {BACKGROUND.map((b: Row) => <div key={b.id} className="dg-q"><b>{G(b.q)}</b>{b.multi ? <Multi k={b.id} opts={b.multi} /> : <Opts k={b.id} opts={b.opts} />}</div>)}
        </>}
        <div className="a-row dg-nav">
          <button className="a-btn light" onClick={() => (page ? go(page - 1) : setMode(done ? 'view' : 'intro'))}>→ חזרה</button>
          {page < pages.length - 1
            ? <button className="a-btn" disabled={!ready} onClick={() => go(page + 1)}>הלאה ←</button>
            : <button className="a-btn gold" disabled={busy} onClick={finish}>{busy ? '...' : 'לבנות את התמונה ✨'}</button>}
        </div>
        {embed && <div className="dg-later-row"><button type="button" className="a-link" onClick={async () => { await saveDraft(ans); embed.onLater(); }}>💾 לשמור ולהמשיך אחר כך</button></div>}
      </div>
    );
  }

  // 🖼️ התמונה
  if (!pic || !done) return null;
  const byLevel = (l: string) => pic.domains.filter((x: Row) => x.level === l);
  const history = rows.filter(r => r.status === 'done');
  const extraStr = (pic.strengths as string[]).filter(x => !pic.domains.some((d: Row) => d.name === x));   // החוזקות לפי תחום כבר מופיעות בתגיות למעלה
  return (
    <>
      {err && <div className="a-card a-msg a-err">{err}</div>}
      {embed && <div className="a-card dg-embed-top"><b>✨ מוכן! המשחק כבר מותאם ל{name}.</b>
        <button className="a-btn gold" onClick={embed.onNext}>המשך ←</button></div>}
      <div className="a-card dg-head">
        <div className="a-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div><h2>🧩 התמונה של {name}</h2><div className="a-help">{BAND_NAME[pic.band as keyof typeof BAND_NAME]} · עודכן {new Date(done.completed_at || done.updated_at || done.created_at).toLocaleDateString('he-IL')}</div></div>
          <button className="a-btn light" onClick={() => { setAns(cleanAnswers(done.answers || {})); setMode('ask'); setPage(0); }}>✏️ עדכון התשובות</button>
        </div>
        <p className="dg-sum">{G(pic.summary)}</p>
        <div className="dg-map">{pic.domains.map((x: Row) => { const u = LEVEL_UI[x.level as keyof typeof LEVEL_UI];
          return <span key={x.id} className={'dg-pill ' + x.level} style={{ borderColor: u.c }}>{x.e} {x.name} <b style={{ color: u.c }}>{u.e} {u.t}</b></span>; })}</div>
      </div>
      {extraStr.length > 0 && <div className="a-card a-good"><h2>💪 עוד חוזקות</h2><ul className="dg-list">{extraStr.map((s: string) => <li key={s}>{G(s)}</li>)}</ul></div>}
      {[...byLevel('hard'), ...byLevel('watch')].map((x: Row) => { const u = LEVEL_UI[x.level as keyof typeof LEVEL_UI];
        return <div key={x.id} className="a-card dg-dom" style={{ borderInlineStart: `5px solid ${u.c}` }}>
          <h2>{x.e} {x.name} <span className="dg-tag" style={{ background: u.c }}>{u.e} {u.t}</span></h2>
          {x.signs.length > 0 && <><h3>מה עלה מהתשובות</h3><ul className="dg-list">{x.signs.map((s: string) => <li key={s}>{G(s)}</li>)}</ul></>}
          {x.game && <div className="dg-game">🎮 <b>מה המשחק עושה:</b> {G(x.game)}</div>}
          {x.consult && <div className="dg-consult">🩺 <b>כדאי לבדוק:</b> {x.consultText}</div>}
          {x.tip && <div className="dg-game">💡 <b>מה עושים:</b> {x.tip}</div>}
        </div>; })}
      {pic.helps.length > 0 && <div className="a-card"><h2>🗝️ {G('מה עוזר לו ללמוד')}</h2><div className="a-help">{pic.helps.map((h: string) => G(h)).join(' · ')}</div></div>}
      {pic.recs.length > 0 && <div className="a-card dg-recs"><h2>🩺 מה כדאי לבדוק עם איש מקצוע</h2><ul className="dg-list">{pic.recs.map((r: string) => <li key={r}>{r}</li>)}</ul></div>}
      {!embed && <div className="a-card dg-next"><h2>🎨 השלב הבא: לבנות את המשחק יחד עם {name}</h2>
        <p>{G('שבו יחד ולחצו על')} <b>״🎨 המשחק שלי״</b> בתחתית מסך הבית.</p>
        {pic.sessionMin && <div className="a-help">⏱️ לפי מה שסיפרתם, המשחק יציע הפסקה אחרי {pic.sessionMin} דקות.</div>}
      </div>}
      <p className="dg-disc">🔒 {DISCLAIMER}{history.length > 1 ? ` מילאתם ${history.length} פעמים – כל פעם נשמרת.` : ''}
        {!embed && <> <button className="a-link" disabled={busy} onClick={remove}>🗑️ מחיקת התשובות</button></>}</p>
      {embed && <button className="a-btn block gold" onClick={embed.onNext}>המשך ←</button>}
    </>
  );
}

/** ⏳ בין השאלון לתוכנית: שעון חול מתהפך, פס התקדמות של 10 שניות ושורות שמספרות מה קורה עכשיו */
function BuildingPlan({ name }: { name: string }) {
  const lines = ['קוראים את התשובות…', 'מתאימים את רמת הקריאה והחשבון…', 'מתאימים את הדפים הראשונים…', 'מכוונים את הקצב וההפסקות…', `מכינים את התמונה של ${name || 'הילד'}…`];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI(x => Math.min(x + 1, lines.length - 1)), 2000); return () => clearInterval(t); }, [lines.length]);
  return (
    <div className="a-card dg-build" role="status" aria-live="polite">
      <div className="dg-hg" aria-hidden="true">⏳</div>
      <h2>בונים את התמונה של {name || 'הילד'}</h2>
      <p key={i} className="dg-build-line">{lines[i]}</p>
      <div className="dg-build-bar"><i /></div>
    </div>);
}
