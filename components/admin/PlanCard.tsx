'use client';
import { useState } from 'react';
import { api, type Row } from '@/lib/admin';
import { anchorOf, timeOf, shiftTime, weekState, nowParts, DAYS_P, DAYS_SHORT } from '@/lib/game/plan.js';

/* 📅 "הזמן שלנו" באזור ההורים: מה קבעתם יחד, איך השבוע הולך, ושינוי השעה מרחוק (נשמר בהגדרות – המשחק והתזכורות מתעדכנים) */
export default function PlanCard({ s, child, settings, setSettings }: { s: Row; child: Row; settings: Row; setSettings: (s: Row) => void }) {
  const P = s.plan as Row | undefined;
  const [msg, setMsg] = useState('');
  if (!P) return (
    <div className="a-card">
      <h2>📅 הזמן שלנו</h2>
      <div className="a-help">עוד לא קבעתם יחד מתי {child.name} משחק. בפעם הבאה שהוא נכנס למשחק יופיע לו &quot;מתי משחקים?&quot; – שבו יחד 2 דקות: בוחרים רגע קבוע ביום (למשל אחרי המקלחת), ימים עמוסים, וכמה ימים בשבוע. אתה תקבל תזכורת לטלפון בזמן הזה – רק אם עוד לא שיחק.</div>
    </div>
  );
  const a = anchorOf(P.at), time = timeOf(P, P.at, settings.planTimes), np = nowParts();
  const w = weekState(s, np) as Row;
  const sun = new Date(w.key + 'T12:00:00Z');
  const set = async (patch: Row) => {
    const next = { ...settings, ...patch };
    await api().saveSettings(child.id, next); setSettings(next); setMsg('נשמר ✔'); setTimeout(() => setMsg(''), 2000);
  };
  const move = (d: number) => set({ planTimes: { ...(settings.planTimes || {}), [P.at]: shiftTime(time, d) } });
  return (
    <div className="a-card">
      <h2>📅 הזמן שלנו</h2>
      <div className="a-row" style={{ flexWrap: 'wrap', gap: 8 }}>
        <span className="a-grow"><b>{a.e} {a.p}</b> · {P.goal} ימים בשבוע · {P.mins} דקות{(P.busy || []).length ? ` · עמוס: ${(P.busy as number[]).map(k => DAYS_P[k]).join(', ')}` : ''}</span>
        <span className="a-row" style={{ gap: 6 }}>
          <button className="a-btn light" onClick={() => move(-15)} aria-label="מוקדם יותר">−15</button>
          <b dir="ltr" style={{ fontSize: 20 }}>{time}</b>
          <button className="a-btn light" onClick={() => move(15)} aria-label="מאוחר יותר">+15</button>
        </span>
      </div>
      <div className="pl-adm-wk">{DAYS_SHORT.map((d: string, k: number) => {
        const x = new Date(sun); x.setUTCDate(x.getUTCDate() + k); const iso = x.toISOString().slice(0, 10);
        const st = (w.days as string[]).includes(iso) ? 'ok' : (P.busy || []).includes(k) ? 'busy' : k < np.dow ? 'miss' : '';
        return <span key={k} className={st + (k === np.dow ? ' today' : '')}><b>{d}</b><i>{st === 'ok' ? '✓' : st === 'busy' ? '🏃' : st === 'miss' ? '·' : ''}</i></span>;
      })}</div>
      <div className="a-help">השבוע: <b>{w.done}/{w.goal}</b>{w.reached ? ' – עמד ביעד 🏆' : w.risk ? ` – ⚠️ נשארו ${w.left} ימים פנויים ועוד ${w.need} ליעד` : ''}. תזכורת לטלפון שלך בשעה הזו (ובטלפון שלו, אם הפעלת) – רק ביום פנוי ורק אם עוד לא שיחק. בשבת בערב – סיכום שבועי.</div>
      <label className="a-row" style={{ marginTop: 8, gap: 8 }}><input type="checkbox" checked={settings.planRemind !== false} onChange={e => set({ planRemind: e.target.checked })} /> לשלוח תזכורות בזמן שקבענו</label>
      {msg && <div className="a-msg">{msg}</div>}
      <div className="a-help" style={{ marginTop: 6 }}>רוצים לשנות את הרגע, הימים או היעד? עושים את זה יחד איתו במשחק: בבית ← &quot;הזמן שלנו&quot; ← &quot;לשנות יחד&quot;.</div>
    </div>
  );
}
