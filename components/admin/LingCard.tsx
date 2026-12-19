'use client';
import { pageG as G } from '@/lib/gender.js';
import type { Row } from '@/lib/admin';
import { challengeProgress } from '@/lib/game/times.js';

/* 🔤 ידע לשוני והבנת הנקרא – לפי תוכנית הלימודים של משרד החינוך לכיתה ג.
   בכל פרק יש 2 שאלות "ידע לשוני" מתוך הטקסט שקרא, והשאלות על הסיפור מתויגות לפי ממדי ההבנה. */
const TOPICS: [string, string][] = [['verb', 'פעלים'], ['adj', 'שמות תואר'], ['time', 'מילות זמן'], ['pron', 'כינויי גוף'], ['tense', 'זמני הפועל'],
  ['agree', 'התאמה במין ובמספר'], ['plural', 'יחיד ורבים'], ['root', 'שורש ומשפחת מילים'], ['syn', 'מילים נרדפות'], ['opp', 'הפכים'],
  ['conn', 'מילות קישור'], ['punct', 'סימני פיסוק'], ['noun', 'שמות עצם']];
const DIMS: [string, string, string][] = [['explicit', 'מידע גלוי', 'למצוא בטקסט מה כתוב בו'], ['implicit', 'מידע משתמע', 'להסיק מה לא כתוב במפורש'],
  ['interpret', 'פרשנות', 'רגשות, מניעים ומסר'], ['evaluate', 'הערכה', 'מטרת הכותב והמבנה']];

const Bar = ({ label, sub, r }: { label: string; sub?: string; r?: { n: number; ok: number } }) => {
  const pct = r && r.n ? Math.round((r.ok / r.n) * 100) : null;
  const c = pct === null ? '#ccc' : pct >= 75 ? '#2fcf6f' : pct >= 50 ? '#ffc928' : '#ff6b6b';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(110px,1fr) 2fr auto', gap: 8, alignItems: 'center', margin: '6px 0' }}>
      <span><b style={{ fontSize: 14 }}>{label}</b>{sub && <div className="a-help" style={{ fontSize: 12 }}>{sub}</div>}</span>
      <span style={{ height: 10, borderRadius: 6, background: '#eee', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', width: `${pct ?? 0}%`, background: c }} /></span>
      <span className="a-help" style={{ minWidth: 70, textAlign: 'left' }}>{r && r.n ? `${pct}% · ${r.n} שאלות` : 'עוד לא'}</span>
    </div>
  );
};

export default function LingCard({ s }: { s: Row }) {
  const ling: Row = s.lingStat || {}, dim: Row = s.dimStat || {};
  const weak = TOPICS.filter(([k]) => ling[k] && ling[k].n >= 3 && ling[k].ok / ling[k].n < 0.6).map(([, t]) => t);
  return (
    <div className="a-card"><h2>🔤 ידע לשוני והבנת הנקרא (כיתה ג)</h2>
      <p className="a-help">לפי תוכנית הלימודים של משרד החינוך: הלשון נלמדת מתוך הטקסט שקוראים. בכל פרק יש 2 שאלות של ידע לשוני על משפטים מהסיפור – פעלים, שמות תואר, מילות זמן, כינויי גוף ועוד. האחוז = תשובה נכונה בניסיון הראשון.</p>
      {(s.soloWords || 0) > 0 && <div className="a-msg" style={{ background: '#eef7ff' }}>{G("📖 קרא לבד")} {s.soloPages || 0} עמודים · {(s.soloWords || 0).toLocaleString()} מילים (בלי הקראה; קריאה בתורות נספרת כחצי)</div>}
      {weak.length > 0 && <div className="a-msg" style={{ background: '#fff3c4' }}>💡 כדאי לחזק: {weak.join(', ')}</div>}
      <h3 style={{ fontSize: 15, margin: '12px 0 4px' }}>ידע לשוני</h3>
      {TOPICS.filter(([k], i) => i < 4 || ling[k]).map(([k, t]) => <Bar key={k} label={t} r={ling[k]} />)}
      <h3 style={{ fontSize: 15, margin: '14px 0 4px' }}>הבנת הנקרא – ממדי ההבנה</h3>
      {DIMS.map(([k, t, sub]) => <Bar key={k} label={t} sub={sub} r={dim[k]} />)}
    </div>
  );
}

/* ✖️ לוח הכפל: טבלה 10×10 – ירוק = יודע (2 פעמים ברצף נכון בניסיון ראשון), צהוב = מתאמן */
const ORDER = [1, 10, 2, 5, 3, 4, 9, 6, 7, 8];
const fk = (a: number, b: number) => (a <= b ? `${a}x${b}` : `${b}x${a}`);
export function TimesCard({ s }: { s: Row }) {
  const T: Row = s.times; if (!T) return null;
  const facts: Row = T.facts || {}, cur = ORDER[Math.min(T.at || 0, ORDER.length - 1)];
  const known = challengeProgress(T).known;   // כמו באתגר ובסקירה: 45 התרגילים השונים של 2–10 (3×4 ו־4×3 = תרגיל אחד)
  return (
    <div className="a-card"><h2>✖️ לוח הכפל</h2>
      <p className="a-help">{G("מתאמן עכשיו על לוח ה־")}{cur}. {G('יודע')} {known} מתוך 45 התרגילים של לוח הכפל (2–10; 3×4 ו־4×3 נחשבים תרגיל אחד). לוח חדש נפתח כש־8 מתוך 10 התרגילים של הלוח יושבים (סדר: 1, 10, 2, 5, 3, 4, 9, 6, 7, 8). {T.rounds || 0} סבבים עד עכשיו.</p>
      <div dir="ltr" style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 3, maxWidth: 360 }}>
        {[...Array(100)].map((_, i) => { const a = Math.floor(i / 10) + 1, b = (i % 10) + 1, f = facts[fk(a, b)], k = (f?.streak || 0) >= 2;
          const fast = k && f?.ms && f.ms <= 4000;
          return <span key={i} title={f ? `${a}×${b}: ${f.ok}/${f.n} נכון${f.ms ? ` · ${(f.ms / 1000).toFixed(1)} שנ׳` : ''}` : `${a}×${b}`} style={{ fontSize: 11, fontWeight: 700, textAlign: 'center', padding: '5px 0', borderRadius: 6,
            background: fast ? '#5fd38d' : k ? '#bff0cf' : f?.n ? '#fff1c2' : '#f2f0f7', color: fast ? '#06381c' : k ? '#11663a' : f?.n ? '#7a5a00' : '#bbb', outline: a === cur || b === cur ? '2px solid #7a4cff' : 'none', outlineOffset: -2 }}>{a * b}</span>; })}
      </div>
      <div className="a-help" style={{ marginTop: 6 }}>{G("🟢 יודע ומהר (עד 4 שניות) · 🟩 יודע · 🟨 מתאמן · ⬜ עוד לא")}</div>
    </div>
  );
}
