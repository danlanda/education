'use client';
import type { Row } from '@/lib/admin';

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
      {weak.length > 0 && <div className="a-msg" style={{ background: '#fff3c4' }}>💡 כדאי לחזק: {weak.join(', ')}</div>}
      <h3 style={{ fontSize: 15, margin: '12px 0 4px' }}>ידע לשוני</h3>
      {TOPICS.filter(([k], i) => i < 4 || ling[k]).map(([k, t]) => <Bar key={k} label={t} r={ling[k]} />)}
      <h3 style={{ fontSize: 15, margin: '14px 0 4px' }}>הבנת הנקרא – ממדי ההבנה</h3>
      {DIMS.map(([k, t, sub]) => <Bar key={k} label={t} sub={sub} r={dim[k]} />)}
    </div>
  );
}
