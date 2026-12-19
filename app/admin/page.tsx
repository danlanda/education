'use client';
import { useCallback, useEffect, useState } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { LifelineCard, RedemptionCard } from '@/components/admin/Cards';
import { DeviceCard } from '@/components/admin/DeviceCard';
import { KeeperHead } from '@/components/Art';
import PicturePrompt from '@/components/admin/PicturePrompt';
import ParentPhone, { familyPhones } from '@/components/ParentPhone';
import { deviceRole } from '@/lib/install';
import { isGirl, genderOf, gw, femKid } from '@/lib/gender.js';
import { api, vowelize, saveSettingsFrom, type Row } from '@/lib/admin';
import { settingsOf } from '@/lib/game/content.js';
import { isOwed } from '@/lib/game/rewards.js';
import { todoItems, ago } from '@/lib/parentTodo.js';
import { EnergyCard } from '@/components/admin/Energy';

export default function AdminHome() {
  return <AdminShell title="אזור הורים">{kids => <Dashboard kids={kids} />}</AdminShell>;
}

function Dashboard({ kids }: { kids: Row[] }) {
  const ids = kids.map(k => k.id);
  const [lifelines, setLifelines] = useState<Row[]>([]);
  const [reds, setReds] = useState<Row[]>([]);
  const [info, setInfo] = useState<Record<string, { state: Row; balance: number; owed: Row[]; ledger: Row[]; letters: Row[] }>>({});
  const nameOf = (id: string) => kids.find(k => k.id === id)?.name;

  const load = useCallback(async () => {
    const a = api();
    const [ll, rr] = await Promise.all([a.lifelines(ids, true), a.redemptions(ids, true)]);
    setLifelines(ll); setReds(rr);
    const entries = await Promise.all(kids.map(async k => {
      const [state, ledger, letters] = await Promise.all([a.state(k.id), a.ledger(k.id), a.letters(k.id).catch(() => [])]);
      return [k.id, { state, ledger, letters, balance: ledger.reduce((s: number, r: Row) => s + r.delta, 0), owed: ledger.filter((r: Row) => isOwed(r.reason)) }] as const;
    }));
    setInfo(Object.fromEntries(entries));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  useEffect(() => { load(); return api().live(load); }, [load]);

  const today = new Date().toDateString();
  return (
    <>
      {lifelines.length > 0 && (
        <div className="a-card a-urgent"><h2>📞 בקשת עזרה – עכשיו!</h2>
          <div className="a-list">{lifelines.map(r => <LifelineCard key={r.id} row={r} childName={nameOf(r.child_id)} girl={isGirl(kids.find(k => k.id === r.child_id))} onDone={load} />)}</div></div>
      )}
      {reds.length > 0 && (
        <div className="a-card a-urgent"><h2>🎟️ בקשות לממש פרס</h2>
          <div className="a-list">{reds.map(r => <RedemptionCard key={r.id} row={r} childName={nameOf(r.child_id)} onDone={load} />)}</div></div>
      )}
      <TodayCard kids={kids} info={info} reload={load} />
      <PhoneAsk />
      <PicturePrompt kids={kids} />
      {kids.map(k => {
        const s = info[k.id]?.state || {}, set = settingsOf(k.settings);
        const t = s.today?.date === today ? s.today : { pages: 0, tickets: 0 };
        const acc = s.tasks ? Math.round((s.firstTry / s.tasks) * 100) : 0;
        const W = (m: string, f: string) => gw(genderOf(k), m, f);
        return (
          <a key={k.id} href={`/admin/${k.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="a-card">
              <div className="a-child-card" style={{ marginBottom: 12 }}>
                <KeeperHead equipped={s.equipped} look={s.look} />
                <div className="a-grow"><b style={{ fontSize: 20 }}>{k.name}</b><div className="a-help">{s._updated ? W('שיחק', 'שיחקה') + ' לאחרונה ' + new Date(s._updated).toLocaleDateString('he-IL') : W('עוד לא שיחק', 'עוד לא שיחקה')}</div></div>
                <span style={{ fontSize: 22 }}>←</span>
              </div>
              <div className="a-stats three">
                <div className="a-stat"><b>{Math.min(t.pages, set.dailyGoal)}/{set.dailyGoal}</b><span>משימת היום</span></div>
                <div className="a-stat"><b>🔥 {s.streak?.count || 0}</b><span>ימים ברצף</span></div>
                <div className="a-stat"><b>{s.tasks ? acc + '%' : '–'}</b><span>{W('הצליח', 'הצליחה')} בניסיון ראשון</span></div>
              </div>
            </div>
          </a>
        );
      })}
      <EnergyCard kids={kids} />
      <details className="a-more"><summary>📱 המכשיר הזה והוספת ילד</summary>
        <DeviceCard kids={kids} />
        <div style={{ textAlign: 'center' }}><a className="a-btn light" style={{ textDecoration: 'none', display: 'inline-block' }} href="/onboarding">➕ להוסיף ילד</a></div>
      </details>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 16, margin: '18px 0 6px', fontSize: 13.5 }}>
        <a href="/privacy" style={{ color: '#888' }}>מדיניות פרטיות</a><a href="/terms" style={{ color: '#888' }}>תנאי שימוש</a>
      </div>
    </>
  );
}

/** 📱 אין עדיין טלפון של הורה שמקבל התראות → מבקשים לחבר (אפשר לדחות לשבוע). ?setup=phone – הגיעו מסריקת הקוד */
function PhoneAsk() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const setup = new URLSearchParams(location.search).has('setup');
    let later = '';
    try { later = localStorage.getItem('phoneLater') || ''; } catch {}
    const daysAgo = later ? (Date.parse(new Date().toDateString()) - Date.parse(later)) / 864e5 : 99;
    if (!setup && (deviceRole().role === 'kid' || daysAgo < 7)) return;   // "אחר כך" – חוזר רק אחרי שבוע
    familyPhones().then(n => setShow(setup || n === 0));
  }, []);
  if (!show) return null;
  return <ParentPhone banner onLater={() => { try { localStorage.setItem('phoneLater', new Date().toDateString()); } catch {} setShow(false); }} />;
}

/** 📋 היום: כל מה שהילדים מחכים בו להורה – ולכל דבר כפתור אחד שסוגר אותו כאן, בלי לחפש בעמודים.
 *  (בקשות עזרה ומימוש – בכרטיסים הדחופים למעלה; השאלון – בכרטיס משלו.) אותה רשימה מזינה את התזכורת היומית (lib/parentTodo.js). */
const LETTER_QUICK = ['❤️ איזה מכתב יפה! אני גאה בך', 'וואו, כתבת ממש יפה!', '😊 נדבר על זה בערב'];
function TodayCard({ kids, info, reload }: { kids: Row[]; info: Record<string, Row>; reload: () => void }) {
  const [sets, setSets] = useState<Record<string, Row>>({});   // ההגדרות האחרונות ששמרנו (כמה אישורים ברצף לאותו ילד)
  const [done, setDone] = useState<Record<string, string>>({}), [busy, setBusy] = useState('');
  const now = Date.now();
  const kidOf = (id: string) => { const k = kids.find(x => x.id === id)!; return { ...k, settings: sets[id] || k.settings || {} }; };
  const items = kids.flatMap(k => info[k.id] ? todoItems({ child: kidOf(k.id), state: info[k.id].state, ledger: (info[k.id].ledger || []).map((r: Row) => ({ ...r, child_id: k.id })), letters: (info[k.id].letters || []).map((r: Row) => ({ ...r, child_id: k.id })) }, now) : [])
    .filter((x: Row) => !/^(ll|red|pic)/.test(x.key) || done[x.key])
    .sort((a: Row, b: Row) => (a.kind === 'setup' ? 1 : 0) - (b.kind === 'setup' ? 1 : 0) || (a.optional ? 1 : 0) - (b.optional ? 1 : 0));
  const shown = [...items, ...Object.keys(done).filter(k => !items.some((x: Row) => x.key === k)).map(k => ({ key: k, gone: true }))];
  if (!shown.length) return null;
  const run = async (x: Row, f: () => Promise<unknown>, msg: string) => { setBusy(x.key); try { await f(); setDone(d => ({ ...d, [x.key]: msg })); } catch { alert('לא הצלחתי לשמור – נסו שוב'); } setBusy(''); };
  /* שומרים רק את השינוי, על גבי ההגדרות העדכניות במסד – כדי לא למחוק דברים שהמשחק כתב בינתיים */
  const saveSet = async (id: string, patch: (s: Row) => Row) => { const cur = kidOf(id).settings, next = patch(cur); const out = await saveSettingsFrom(id, cur, next); setSets(m => ({ ...m, [id]: out })); };
  const gOf = (id: string) => genderOf(kids.find(k => k.id === id));
  const waits = (id: string) => gw(gOf(id), 'אושר – הפרס מחכה לו במשחק', 'אושר – הפרס מחכה לה במשחק');
  const at = () => new Date().toISOString();
  const day = () => new Date().toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });
  const actions = (x: Row) => {
    const a = x.act || {};
    if (a.lab) return <button className="a-btn gold" disabled={busy === x.key} onClick={() => run(x, () => saveSet(x.childId, s => ({ ...s, labOk: { ...(s.labOk || {}), [a.lab]: { at: at() } } })), waits(x.childId))}>✔ עשינו – לאשר</button>;
    if (a.joint) return <button className="a-btn gold" disabled={busy === x.key} onClick={() => run(x, () => saveSet(x.childId, s => ({ ...s, jointOk: { id: a.joint, at: at() } })), waits(x.childId))}>✔ עשינו – לאשר</button>;
    if (a.paper) return <><button className="a-btn gold" disabled={busy === x.key} onClick={() => run(x, () => saveSet(x.childId, s => ({ ...s, paperOk: { id: a.paper, at: at(), fix: [], nophoto: true } })), waits(x.childId))}>✔ ראינו – לאשר</button>
      <a className="a-btn light" href={x.href} style={{ textDecoration: 'none' }}>📸 לצלם</a></>;
    if (x.row) return <button className="a-btn green" disabled={busy === x.key} onClick={() => run(x, async () => { await api().markLedger(x.row.id, `${x.row.reason} · ✅ ניתן ${day()}`); reload(); }, 'סומן ✓')}>✅ נתנו</button>;
    if (x.letter) return <span className="a-chips">{LETTER_QUICK.map(q => <button key={q} className="a-chip" disabled={busy === x.key} onClick={() => run(x, async () => { const n0 = await vowelize(q).catch(() => ''), n = n0 && gOf(x.childId) === 'f' ? femKid(n0) : n0; await api().reply(x.letter.id, q, n || q); }, 'נשלחה תשובה ✉️')}>{q}</button>)}</span>;
    return <a className="a-btn light" href={x.href} style={{ textDecoration: 'none' }}>לפתוח ←</a>;
  };
  const open = items.filter((x: Row) => !done[x.key] && x.kind !== 'setup' && !x.optional).length;
  return (
    <div className={'a-card wait-card' + (open ? ' a-urgent' : '')}>
      <h2>{open ? `☀️ היום (${open})` : '☀️ היום – אין משהו דחוף 🙂'}</h2>
      {open > 0 && <p className="a-help" style={{ marginTop: -4 }}>כל דבר – קליק אחד. אין צורך לחפש בעמודים.</p>}
      <div className="wait-list">{shown.map((x: Row) => x.gone || done[x.key] ? (
        <div key={x.key} className="wait-row soft"><span className="wait-ic">✅</span><span className="wait-txt"><b>{done[x.key]}</b></span></div>
      ) : (
        <div key={x.key} className={'wait-row today-row' + (x.kind === 'setup' || x.optional ? ' soft' : '')}>
          <span className="wait-ic">{x.icon}</span>
          <span className="wait-txt"><b>{kids.length > 1 && !x.title.includes(x.name) ? x.name + ': ' : ''}{x.title}</b>
            <small>{x.why}{x.time && !x.optional ? ` · ⏱️ ${x.time}` : ''}{x.kind !== 'setup' && x.exact && x.at ? ` · ${ago(x.at, now)}` : ''}</small>
            <span className="today-act">{actions(x)}</span></span>
        </div>))}</div>
    </div>
  );
}
