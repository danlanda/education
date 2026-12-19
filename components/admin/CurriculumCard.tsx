'use client';
import { pageG as G } from '@/lib/gender.js';
import { useState } from 'react';
import { api, saveSettingsFrom, type Row } from '@/lib/admin';
import { GRADES, SUBJ, KNOW, goalsOf, goalStatus, gradeSummary, yearPos, yearLabel } from '@/lib/game/curriculum.js';
import { SEASON_META } from '@/lib/game/seasons/manifest.js';

/* 📚 תוכנית הלימודים לפי משרד החינוך: מה הילד צריך לדעת בסוף הכיתה, איפה מתרגלים את זה במשחק, ומה המצב שלו בכל יעד */
/* נבנה בכל ציור (ולא פעם אחת בטעינה) – כדי שילדה תקבל "שולטת / מתאמנת" */
const stOf = (): Record<string, [string, string, string]> => ({
  good: [G('✔ שולט'), '#d7ffe2', '#11663a'], practice: [G('מתאמן'), '#fff3c4', '#7a5a00'], new: ['עוד לא', '#f2f0f7', '#777'], out: ['מחוץ למשחק', '#e7f1ff', '#2456a6'], later: ['בהמשך השנה', '#f6f4fb', '#9a93b3'],
});
const Pill = ({ st }: { st: string }) => { const ST = stOf(); const [t, bg, c] = ST[st] || ST.new; return <span className="cu-pill" style={{ background: bg, color: c }}>{t}</span>; };
/** יעדים שהטקסט שלהם מדבר על הילד עצמו (שאר הטקסטים – "אותו מכנה", "קנה מידה" – לא משנים לפי מין) */
const ABOUT_KID = new Set(['k_listen', 'k_name', 'h3_flu', 'h6_gram', 'e3_words', 'e5_talk']);
const gt = (goal: Row, s?: string) => (s && ABOUT_KID.has(goal.id) ? G(s) : s);

export default function CurriculumCard({ child, s, settings, setSettings, onGrade }: { child: Row; s: Row; settings: Row; setSettings: (x: Row) => void; onGrade?: (g: number) => void }) {
  const kinder = child.grade === 0 || settings.mode === 'kinder';
  const own = kinder ? 0 : Math.max(1, Math.min(6, +child.grade || 3));
  const [g, setG] = useState(own);
  const [busy, setBusy] = useState('');
  const pos = g === own ? yearPos() : g < own ? 1 : 0;
  const goals = goalsOf(g) as Row, sum = gradeSummary(s, g, pos);
  const setNow = async (topic: string) => {
    setBusy(topic); const next: Row = { ...settings, mathNow: settings.mathNow === topic ? undefined : topic };
    if (!next.mathNow) delete next.mathNow;
    try { setSettings(await saveSettingsFrom(child.id, settings, next)); } finally { setBusy(''); }
  };
  const setGrade = async () => { setBusy('grade'); await api().setGrade(child.id, g); setBusy(''); onGrade?.(g); };
  const done: string[] = s.done || [];
  const epsOf = (w: string) => (SEASON_META as Row[]).filter(m => m.world === w).flatMap(m => m.episodes.map((e: Row) => e.id));
  return (
    <>
      <div className="a-card cu-head"><h2>📚 תוכנית הלימודים – {GRADES[g].n}</h2>
        <p className="a-help">הבסיס של המשחק הוא מה שמשרד החינוך מצפה שילד ידע בסוף כל כיתה – בקריאה ולשון, כתיבה, חשבון ואנגלית. מעל הבסיס הזה באים העולמות של המשחק, שמוסיפים ידע כללי. כאן רואים כל יעד, איפה מתרגלים אותו במשחק, {G`ואיפה ${child.name || 'הילד'} עומד.`}</p>
        <div className="cu-grades">{GRADES.filter(x => (kinder ? x.g === 0 : x.g > 0)).map(x => (
          <button key={x.g} type="button" className={'w-grade' + (g === x.g ? ' on' : '')} onClick={() => setG(x.g)}>{x.n.replace('כיתה ', '')}{x.g === own ? ' ★' : ''}</button>))}</div>
        {g !== own && <div className="a-msg" style={{ background: '#eef7ff' }}>מציג את {GRADES[g].n} ({G('★ = הכיתה שלו במשחק')}).{' '}
          <button className="a-btn light" disabled={busy === 'grade'} onClick={setGrade}>לעבור ל{GRADES[g].n}</button> – למשל בתחילת שנה, או אם רוצים לחזור/להתקדם.</div>}
        {g === own && !kinder && <div className="a-msg" style={{ background: '#f4fff6' }}>🗓️ עכשיו בערך <b>{yearLabel(pos)} {GRADES[g].n}</b>. המשחק מתרגל את מה שכבר נלמד בכיתה עד עכשיו (ובתחילת השנה – חזרה על סוף השנה הקודמת). כל נושא מתחיל ברמה קלה, כדי שתהיה הצלחה, ועולה לאט רק אחרי כמה הצלחות ברצף. סבב קשה? הבא יתחיל שוב בקל.</div>}
        <div className="cu-sum"><b>{sum.good}</b> מתוך {sum.all} יעדים {g === own ? 'שכבר נלמדו השנה ' : ''}בשליטה · <b>{sum.practice}</b> בתרגול
          <div className="tch-bar cu-bar"><i style={{ width: `${Math.round(sum.good / Math.max(1, sum.all) * 100)}%` }} /><i className="cu-mid" style={{ width: `${Math.round(sum.practice / Math.max(1, sum.all) * 100)}%` }} /></div></div>
      </div>
      {SUBJ.filter(x => x.id !== 'know').map(sj => (goals[sj.id] || []).length > 0 && (
        <div className="a-card" key={sj.id}><h2>{sj.e} {sj.n}</h2>
          {sj.id === 'math' && g === own && !kinder && <p className="a-help">🏫 יודעים מה לומדים עכשיו בכיתה? לחצו "לומדים עכשיו" – והמשחק יתרגל קודם את הנושא הזה.</p>}
          <div className="cu-list">{(goals[sj.id] as Row[]).map(goal => { const r = goalStatus(goal, s, g, pos); return (
            <div className="cu-goal" key={goal.id}>
              <div className="cu-top"><b>{gt(goal, goal.t)}</b><Pill st={r.st} /></div>
              <div className="cu-meta">{goal.how ? <span>🎮 {gt(goal, goal.how)}</span> : null}{r.info ? <span>📈 {r.info}</span> : null}
                {goal.m && g === own && <button type="button" className={'cu-now' + (settings.mathNow === goal.m ? ' on' : '')} disabled={busy === goal.m} onClick={() => setNow(goal.m)}>{settings.mathNow === goal.m ? '🏫 לומדים עכשיו ✓' : '🏫 לומדים עכשיו'}</button>}</div>
              {goal.out && <div className="cu-tip">💡 {gt(goal, goal.out)}</div>}
            </div>); })}</div>
        </div>))}
      <div className="a-card"><h2>🌍 ידע כללי – מעבר לליבה</h2>
        <p className="a-help">העולמות של המשחק הם תוספת מעל תוכנית הלימודים: סיפורי אמת שמביאים ידע מהיסטוריה, מדע, טבע וגאוגרפיה – וגם מתרגלים קריאה והבנה.</p>
        <div className="cu-list">{KNOW.map((k: Row) => { const ids = epsOf(k.world), n = ids.filter(id => done.includes(id)).length; return (
          <div className="cu-goal" key={k.world}><div className="cu-top"><b>{k.t}</b><span className="cu-pill" style={{ background: n ? '#d7ffe2' : '#f2f0f7', color: n ? '#11663a' : '#777' }}>{n}/{ids.length || '–'} פרקים</span></div>
            <div className="cu-meta"><span>🏫 קשור ל: {k.subj}</span></div></div>); })}</div>
      </div>
      <div className="a-help" style={{ margin: '4px 6px 18px' }}>📎 מבוסס על תוכניות הלימודים של משרד החינוך (חינוך לשוני – עברית, מתמטיקה, אנגלית, ותוכנית הליבה לגן). תוכנית המתמטיקה מתחלפת בהדרגה בשנים האלה, ולכן הסדר בבית הספר יכול להיות קצת שונה – בשביל זה יש כפתור "לומדים עכשיו". ההערכה במשחק היא תרגול, לא מבחן.</div>
    </>
  );
}
