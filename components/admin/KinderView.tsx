'use client';
import { pageG as G, genderOf, gw } from '@/lib/gender.js';
import { useCallback, useEffect, useState } from 'react';
import { saveSettingsFrom, type Row, api } from '@/lib/admin';
import { KLETTERS, STICKERS } from '@/lib/game/kinder-data.js';

/* 🐣 אזור הורים לילד בגן חובה: אילו אותיות הוא כבר מכיר, מה רמת החשבון, כמה שיחק היום, והגדרות פשוטות */
const MATH_TEXT = (g: string) => { const c = gw(g, 'סופר', 'סופרת'); return ['', `${c} עד 3`, `${c} עד 5`, `${c} עד 7 ומשווה "איפה יותר"`, `${c} עד 10`, 'חיבור עד 5 (עם תמונות)', 'חיבור עד 10 (עם תמונות)']; };
const ACT_TEXT: Record<string, string> = {
  balloons: '🎈 בלוני אותיות', first: '🔤 באיזו אות מתחילה המילה', trace: '✍️ ציור אות', memory: '🃏 זוגות אות-תמונה',
  starts: '👂 מה מתחיל כמו', rhyme: '🎵 חרוזים', clap: '👏 מחיאות כף להברות', robot: '🤖 הרובוט מדבר לאט', syll: '🔡 הברות', word: '📖 מילה ראשונה',
  count: '🔢 ספירה', feed: '🐲 להאכיל את הדרקון', numpop: '🎈 בלוני מספרים', more: '⚖️ איפה יותר', add: '➕ חיבור',
};
/** 📖 מה הוא כבר יודע בקריאה: אילו אותיות מתבלבלות לו, אילו מילים קרא לבד, ואיפה הוא בכתיבה */
function ReadingInfo({ k }: { k: Row }) {
  const conf = Object.entries((k.conf || {}) as Record<string, number>).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const readW: string[] = k.readW || [], tr: Record<string, number> = k.tr || {};
  const alone = Object.entries(tr).filter(([, v]) => v >= 2).map(([l]) => l);
  return (
    <div style={{ marginTop: 10 }}>
      <div className="a-stats">
        <div className="a-stat"><b>📖 {readW.length}</b><span>{G("מילים שקרא לבד")}{readW.length ? <><br /><span dir="rtl">{readW.join(' · ')}</span></> : ''}</span></div>
        <div className="a-stat"><b>✍️ {alone.length}</b><span>{G("אותיות שהוא כבר כותב לבד, לפי סדר הקווים")}{alone.length ? <><br />{alone.join(' ')}</> : ''}</span></div>
      </div>
      <div className="a-help" style={{ marginTop: 8 }}><b>{G("🔀 מה מתבלבל לו:")}</b> {conf.length ? conf.map(([p, n]) => `${p[0]} ↔ ${p[1]} (${n})`).join(' · ') : 'עוד אין בלבולים חוזרים 👍'}</div>
      <div className="a-help">בלבול בין אותיות דומות (ב/כ, ד/ר, ה/ח/ת) הוא רגיל בהתחלה. המשחק מלמד אותן בהפרש, וקודם את הצליל: "מֵם עוֹשָׂה מָה".</div>
    </div>
  );
}

const known = (st?: Row) => !!st && st.ok >= 3 && st.win?.length >= 4 && st.win.slice(-6).reduce((a: number, b: number) => a + b, 0) / Math.min(6, st.win.length) >= .7;

export default function KinderView({ child }: { child: Row }) {
  const [d, setD] = useState<Row | null>(null);
  const [settings, setSettings] = useState<Row>({ kinderMinutes: 20, ...(child.settings || {}) });
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const a = api(); const [state, events] = await Promise.all([a.state(child.id), a.events(child.id, 60)]);
    setD({ state, events });
  }, [child.id]);
  useEffect(() => { load(); return api().live(load); }, [load]);
  if (!d) return <div className="a-card">טוען…</div>;
  const k: Row = d.state?.kd || {}, letters: string[] = k.letters || [], stat: Row = k.stat || {};
  const today = k.day && k.day.d === new Date().toDateString() ? k.day : { secs: 0, acts: 0 };
  const acts = (d.events as Row[]).filter(e => e.type === 'kd_act').slice(0, 10);
  const g = genderOf({ ...child, settings });
  const save = async (s: Row) => { const base = settings; setSettings(s); try { setSettings(await saveSettingsFrom(child.id, base, s)); setMsg('נשמר ✔'); } catch { setMsg('לא הצלחנו לשמור – נסו שוב'); } setTimeout(() => setMsg(''), 2500); };
  const knownN = letters.filter(l => known(stat[l])).length;
  return (
    <>
      <div className="a-card"><div className="a-child-card"><span style={{ fontSize: 46 }}>🦉</span><div className="a-grow"><b style={{ fontSize: 22 }}>{child.name}</b>
        <div className="a-help">גן חובה · משחק עם הוּפִּי הינשוף: אותיות וחשבון ראשון, הכול בקול</div></div></div></div>

      <div className="a-card"><h2>📅 היום</h2>
        <div className="a-stats">
          <div className="a-stat"><b>⏱️ {Math.round((today.secs || 0) / 60)} / {settings.kinderMinutes || 20} דק׳</b><span>זמן משחק היום<br />בסוף הזמן הינשוף הולך לישון</span></div>
          <div className="a-stat"><b>🎮 {today.acts || 0}</b><span>משחקונים היום</span></div>
          <div className="a-stat"><b>📒 {(k.stickers || []).length}/{STICKERS.length}</b><span>מדבקות באלבום</span></div>
        </div>
      </div>

      <div className="a-card"><h2>🔤 אותיות</h2>
        <p className="a-help">{G("הוא לומד אות-אות: מתחילים מהאות הראשונה של השם שלו, ואות חדשה נפתחת רק כשהקודמות כבר יושבות טוב.")} {knownN} אותיות כבר יושבות, {letters.length} נפתחו.</p>
        <div className="a-row" style={{ flexWrap: 'wrap', gap: 6 }}>{(KLETTERS as Row[]).map(L => {
          const open = letters.includes(L.l), ok = known(stat[L.l]), st = stat[L.l];
          return <span key={L.l} title={st ? `${st.ok} נכון · ${st.bad} טעויות` : ''} style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 900,
            background: ok ? '#d7ffe2' : open ? '#fff3c4' : '#f2f0f7', border: `2px solid ${ok ? '#2fcf6f' : open ? '#ffc928' : '#e4e0ef'}`, color: open ? '#2b1d55' : '#bbb' }}>{L.l}</span>;
        })}</div>
        <div className="a-help" style={{ marginTop: 6 }}>{G("🟩 יודע · 🟨 לומד עכשיו · ⬜ עוד לא נפתחה")}</div>
        <ReadingInfo k={k} />
      </div>

      <div className="a-card"><h2>🔢 חשבון</h2>
        <div className="a-stats"><div className="a-stat"><b>רמה {k.math || 1}/6</b><span>{MATH_TEXT(g)[k.math || 1]}<br />עולה אחרי שני משחקונים מוצלחים, יורדת כשקשה</span></div></div>
      </div>

      <div className="a-card"><h2>{G("🕹️ מה הוא שיחק לאחרונה")}</h2>
        {acts.length ? <div className="a-ledger">{acts.map((e, i) => <div key={i}><span>{ACT_TEXT[e.data?.kind] || e.data?.kind} · {e.data?.first}/{e.data?.of} בניסיון ראשון</span>
          <span className="a-help">{new Date(e.created_at).toLocaleString('he-IL', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span></div>)}</div>
          : <p className="a-help">{G("עוד לא שיחק.")}</p>}
      </div>

      <div className="a-card"><h2>⚙️ הגדרות</h2>
        <label className="a-label">כמה זמן ביום?</label>
        <div className="a-row" style={{ flexWrap: 'wrap', gap: 6 }}>{[10, 15, 20, 30, 45].map(m => <button key={m} className={'a-chip' + ((settings.kinderMinutes || 20) === m ? ' on' : '')} onClick={() => save({ ...settings, kinderMinutes: m })}>{m} דק׳</button>)}</div>
        <label className="a-label"><input type="checkbox" checked={settings.kVoice !== false} onChange={e => save({ ...settings, kVoice: e.target.checked })} /> {G("הינשוף מדבר (מומלץ מאוד – הוא עוד לא קורא)")}</label>
        <div className="a-help">הקול: אם חובר קול מספר סיפורים – הוא ישמש גם כאן. אחרת – הקול העברי של המכשיר (בטלפונים ובטאבלטים יש כזה; ודאו שהווליום פתוח).</div>
        {msg && <div className="a-msg">{msg}</div>}
      </div>
    </>
  );
}

/** כרטיס "מה הוא לומד" לילד בגן (בתוך מסך הילד הרגיל): אותיות וחשבון */
export function KinderLearn({ s, girl }: { s: Row; girl?: boolean }) {
  const g = girl ? 'f' : 'm';
  const k: Row = s.kd || {}, letters: string[] = k.letters || [], stat: Row = k.stat || {};
  const knownN = letters.filter(l => known(stat[l])).length;
  return (
    <div className="a-card"><h2>{G("🐣 מה הוא לומד (גן חובה)")}</h2>
      <p className="a-help">{G("הסיפורים מוקראים לו, ובמקום שאלות קריאה הוא משחק באותיות ובחשבון. כל פרק מלמד אות חדשה (מתחילים מהאות הראשונה של השם שלו), קודם הצליל ואחר כך השם, ומשם להברות (מָ, לָ) ולמילים ראשונות. יש גם משחקי הקשבה בלי אותיות: חרוזים, מחיאות כף להברות ו\"רובוט שמדבר לאט\".")} {letters.length} אותיות נפתחו, {knownN} כבר יושבות טוב.</p>
      <div className="a-row" style={{ flexWrap: 'wrap', gap: 6 }}>{(KLETTERS as Row[]).map(L => {
        const open = letters.includes(L.l), ok = known(stat[L.l]), st = stat[L.l];
        return <span key={L.l} title={st ? `${st.ok} נכון · ${st.bad} טעויות` : ''} style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 900,
          background: ok ? '#d7ffe2' : open ? '#fff3c4' : '#f2f0f7', border: `2px solid ${ok ? '#2fcf6f' : open ? '#ffc928' : '#e4e0ef'}`, color: open ? '#2b1d55' : '#bbb' }}>{L.l}</span>;
      })}</div>
      <div className="a-help" style={{ marginTop: 6 }}>{G("🟩 יודע · 🟨 לומד עכשיו · ⬜ עוד לא")}</div>
      <ReadingInfo k={k} />
      <div className="a-stats" style={{ marginTop: 10 }}><div className="a-stat"><b>🔢 רמה {k.math || 1}/6</b><span>{MATH_TEXT(g)[k.math || 1]}<br />עולה אחרי שני משחקונים מוצלחים, יורדת כשקשה</span></div></div>
    </div>
  );
}
