'use client';
import { useMemo, useState } from 'react';
import { api, type Row } from '@/lib/admin';
import { bandOf, BAND_NAME, domainsFor, openDeep, buildPicture, BACKGROUND, SCALES, LEVEL_UI, DISCLAIMER, DIAG_V } from '@/lib/game/diagnose.js';

/* 🧩 חלק 1 של האונבורדינג – להורה: שאלון היכרות מעמיק לפי הגיל, שבונה "תמונה" של הילד.
   התוצאה נשמרת בהגדרות הילד (settings.diag), ומעדכנת את פרופיל הלמידה של המשחק (רמת קריאה + קשיים) ואת אורך הסשן.
   חלק 2 (משותף לילד ולהורה – תחומי עניין ופרסים) נמצא בתוך המשחק: "🎨 המשחק שלי". */

type A = Record<string, number | string[]>;
const optsOf = (it: Row) => (it.opts || (SCALES as Row)[it.sc]) as Row[];

export default function PictureCard({ child, settings, setSettings }: { child: Row; settings: Row; setSettings: (s: Row) => void }) {
  const saved: Row | null = settings.diag && settings.diag.at ? settings.diag : null;
  const [mode, setMode] = useState<'view' | 'intro' | 'ask'>(saved ? 'view' : 'intro');
  const [ans, setAns] = useState<A>(() => ({ ...((settings.diag && settings.diag.answers) || {}) }));
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const name = child.name || 'הילד', band = bandOf(child.grade ?? 3);
  const doms = useMemo(() => domainsFor(band) as Row[], [band]);
  const pages = [...doms.map(d => d.id), 'bg'];
  const pic = useMemo(() => (saved ? buildPicture(saved.answers || {}, saved.grade ?? child.grade, name) as Row : null), [saved, child.grade, name]);

  const set = (k: string, v: number | string[]) => setAns(a => ({ ...a, [k]: v }));
  const saveDraft = async (a: A) => { const next = { ...settings, diag: { ...(settings.diag || {}), answers: a, v: DIAG_V } }; setSettings(next); await api().saveSettings(child.id, next).catch(() => {}); };
  const finish = async () => {
    setBusy(true);
    const p: Row = buildPicture(ans, child.grade, name);
    const profile = { ...(child.intake || {}), ...(settings.profile || {}), challenges: p.challenges, ...(p.reading ? { reading: p.reading } : {}) };
    const next = { ...settings, diag: { v: DIAG_V, answers: ans, at: new Date().toISOString(), grade: child.grade }, profile, ...(p.sessionMin ? { sessionMin: p.sessionMin } : {}) };
    await api().saveSettings(child.id, next); setSettings(next); setBusy(false); setMode('view'); window.scrollTo(0, 0);
  };
  const go = async (n: number) => { await saveDraft(ans); setPage(n); window.scrollTo(0, 0); };

  if (mode === 'intro') return (
    <div className="a-card dg-intro">
      <div className="dg-big">🧩</div>
      <h2>התמונה של {name}</h2>
      <p>כמה שאלות על {name} – כדי להבין איפה הוא חזק, איפה קשה לו ולמה. השאלות מותאמות לגיל ({BAND_NAME[band as keyof typeof BAND_NAME]}).
        בכל תחום יש שאלה אחת קצרה, ואם מסמנים שיש קושי – נפתחות עוד כמה שאלות שיורדות לפרטים.</p>
      <div className="dg-steps">{doms.map(d => <span key={d.id}>{d.e} {d.name}</span>)}<span>🗂️ רקע</span></div>
      <p className="a-help">⏱️ בערך 5–12 דקות. אפשר לעצור באמצע – התשובות נשמרות.</p>
      <p className="dg-disc">ℹ️ {DISCLAIMER}</p>
      <div className="a-row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="a-btn gold" onClick={() => { setMode('ask'); setPage(0); }}>{Object.keys(ans).length ? 'להמשיך מאיפה שעצרנו' : 'מתחילים'} ←</button>
        {saved && <button className="a-btn light" onClick={() => setMode('view')}>חזרה לתמונה</button>}
      </div>
    </div>
  );

  if (mode === 'ask') {
    const pid = pages[page], d = doms.find(x => x.id === pid);
    const Opts = ({ k, opts, cols }: { k: string; opts: (Row | string)[]; cols?: boolean }) => (
      <div className={'dg-opts' + (cols ? ' cols' : '')}>{opts.map((o, i) => { const t = typeof o === 'string' ? o : o.t;
        return <button key={i} type="button" className={'dg-opt' + (ans[k] === i ? ' on' : '')} onClick={() => set(k, i)}>{t}</button>; })}</div>);
    const Multi = ({ k, opts }: { k: string; opts: string[] }) => { const cur = (Array.isArray(ans[k]) ? ans[k] : []) as string[];
      return <div className="dg-opts">{opts.map(o => <button key={o} type="button" className={'dg-opt' + (cur.includes(o) ? ' on' : '')} onClick={() => set(k, cur.includes(o) ? cur.filter(x => x !== o) : [...cur, o])}>{o}</button>)}</div>; };
    const deepOn = d && openDeep(d, ans);
    const ready = pid === 'bg' || ans[pid] != null;
    return (
      <div className="a-card dg-ask">
        <div className="dg-prog">{pages.map((p, i) => <i key={p} className={i < page ? 'ok' : i === page ? 'on' : ''} />)}</div>
        {d ? <>
          <h2>{d.e} {d.name}</h2>
          {d.level && <div className="dg-q"><b>{d.level.q}</b><Opts k={d.level.id} opts={d.level.opts} cols /></div>}
          <div className="dg-q"><b>{d.screen.q}</b><Opts k={d.id} opts={d.screen.opts} cols /></div>
          {deepOn && <div className="dg-deep">
            <div className="dg-deep-h">🔎 {d.always ? 'כמה שאלות ממוקדות (שואלים את כולם):' : 'בואו נבין יותר לעומק:'}</div>
            {d.deep.map((it: Row) => <div key={it.id} className={'dg-q' + (ans[it.id] != null ? ' done' : '')}><b>{it.q}</b><Opts k={it.id} opts={optsOf(it)} /></div>)}
          </div>}
        </> : <>
          <h2>🗂️ רקע</h2>
          <p className="a-help">אפשר לדלג על כל שאלה. זה עוזר להבין את התמונה המלאה.</p>
          {BACKGROUND.map((b: Row) => <div key={b.id} className="dg-q"><b>{b.q}</b>{b.multi ? <Multi k={b.id} opts={b.multi} /> : <Opts k={b.id} opts={b.opts} />}</div>)}
        </>}
        <div className="a-row dg-nav">
          <button className="a-btn light" onClick={() => (page ? go(page - 1) : setMode(saved ? 'view' : 'intro'))}>→ חזרה</button>
          {page < pages.length - 1
            ? <button className="a-btn" disabled={!ready} onClick={() => go(page + 1)}>הלאה ←</button>
            : <button className="a-btn gold" disabled={busy} onClick={finish}>{busy ? '...' : 'לבנות את התמונה ✨'}</button>}
        </div>
      </div>
    );
  }

  // 🖼️ התמונה
  if (!pic) return null;
  const byLevel = (l: string) => pic.domains.filter((x: Row) => x.level === l);
  return (
    <>
      <div className="a-card dg-head">
        <div className="a-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div><h2>🧩 התמונה של {name}</h2><div className="a-help">{BAND_NAME[pic.band as keyof typeof BAND_NAME]} · עודכן {new Date(saved!.at).toLocaleDateString('he-IL')}</div></div>
          <button className="a-btn light" onClick={() => { setMode('ask'); setPage(0); }}>✏️ עדכון התשובות</button>
        </div>
        <p className="dg-sum">{pic.summary}</p>
        <div className="dg-map">{pic.domains.map((x: Row) => { const u = LEVEL_UI[x.level as keyof typeof LEVEL_UI];
          return <span key={x.id} className={'dg-pill ' + x.level} style={{ borderColor: u.c }}>{x.e} {x.name} <b style={{ color: u.c }}>{u.e} {u.t}</b></span>; })}</div>
      </div>
      {pic.strengths.length > 0 && <div className="a-card a-good"><h2>💪 החוזקות של {name}</h2><ul className="dg-list">{pic.strengths.map((s: string) => <li key={s}>{s}</li>)}</ul>
        <div className="a-help">על החוזקות האלה בונים: המשחק נותן לו להצליח בהן, ומשתמש בהן כדי להכניס את מה שקשה.</div></div>}
      {[...byLevel('hard'), ...byLevel('watch')].map((x: Row) => { const u = LEVEL_UI[x.level as keyof typeof LEVEL_UI];
        return <div key={x.id} className="a-card dg-dom" style={{ borderInlineStart: `5px solid ${u.c}` }}>
          <h2>{x.e} {x.name} <span className="dg-tag" style={{ background: u.c }}>{u.e} {u.t}</span></h2>
          {x.signs.length > 0 && <><h3>מה עלה מהתשובות</h3><ul className="dg-list">{x.signs.map((s: string) => <li key={s}>{s}</li>)}</ul></>}
          {x.game && <div className="dg-game">🎮 <b>מה המשחק עושה:</b> {x.game}</div>}
          {x.consult && <div className="dg-consult">🩺 <b>כדאי לבדוק:</b> {x.consultText}</div>}
        </div>; })}
      {byLevel('ok').length > 0 && <div className="a-card"><h2>✅ מתאים לגיל</h2><div className="a-help">{byLevel('ok').map((x: Row) => `${x.e} ${x.name}`).join(' · ')}</div></div>}
      {(pic.dx.length || pic.check.length || pic.sup.length) ? <div className="a-card"><h2>🗂️ רקע</h2>
        {pic.dx.length > 0 && <div className="a-help">אבחנות: {pic.dx.join(', ')}</div>}
        {pic.check.length > 0 && <div className="a-help">בבירור: {pic.check.join(', ')}</div>}
        {pic.sup.length > 0 && <div className="a-help">עזרה היום: {pic.sup.join(', ')}</div>}
      </div> : null}
      {pic.recs.length > 0 && <div className="a-card dg-recs"><h2>🩺 מה כדאי לבדוק עם איש מקצוע</h2><ul className="dg-list">{pic.recs.map((r: string) => <li key={r}>{r}</li>)}</ul>
        <div className="a-help">אלה המלצות להתייעצות, לא אבחנה. הכי טוב להתחיל בשיחה עם המורה / הגננת – לשמוע אם גם הם רואים את זה.</div></div>}
      <div className="a-card dg-next"><h2>🎨 השלב הבא: לבנות את המשחק יחד עם {name}</h2>
        <p>עכשיו החלק המשותף: שבו יחד מול המשחק ולחצו על <b>״🎨 המשחק שלי״</b> בתחתית מסך הבית. {name} יבחר מה מעניין אותו ועל מה הוא רוצה לזכות,
          ואתם תראו שם את מה שכדאי לחזק{pic.focus.length || pic.focusKid.length ? ' – כבר מסומן לפי התמונה' : ''}.</p>
        {pic.sessionMin && <div className="a-help">⏱️ לפי מה שסיפרתם, המשחק יציע הפסקה אחרי {pic.sessionMin} דקות.</div>}
      </div>
      <p className="dg-disc">ℹ️ {DISCLAIMER}</p>
    </>
  );
}
