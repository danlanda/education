'use client';
import { useEffect, useState } from 'react';
import { api, type Row } from '@/lib/admin';

/* 🧩 תזכורת לשאלון "התמונה של הילד" – לכל ילד שעוד לא מילאו לו (גם למשפחות שנרשמו לפני שהשאלון היה בהרשמה).
   compact = במסך "מי משחק עכשיו?": שורה קטנה ומשנית – הכפתור הראשי שם הוא "▶ לשחק" */
export default function PicturePrompt({ kids, compact }: { kids: Row[]; compact?: boolean }) {
  const [todo, setTodo] = useState<{ k: Row; draft: boolean }[]>([]);
  const ids = kids.map(k => k.id).join(',');
  useEffect(() => {
    let off = false;
    Promise.all(kids.map(async k => {
      try {
        const rows: Row[] = await api().assessments(k.id);
        if (rows.some(r => r.status === 'done')) return null;
        return { k, draft: rows.some(r => r.status === 'draft') };
      } catch { return null; }   // אין טבלה / אין חיבור – לא מציגים כלום
    })).then(list => { if (!off) setTodo(list.filter(Boolean) as { k: Row; draft: boolean }[]); });
    return () => { off = true; };
  }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!todo.length) return null;
  const one = todo.length === 1 ? todo[0].k : null;
  // למי המשחק מתאים את עצמו: לילד / לילדה / בשם, כשיש רק אחד
  const forWhom = one ? `ל${one.name}` : 'לכל ילד וילדה';

  if (compact) return (
    <div style={{ margin: '4px 0 14px', fontSize: 14, color: 'var(--a-muted)', lineHeight: 1.6 }}>
      🧩 שאלון קצר להורים (5–10 דקות), כדי שהמשחק יתאים את עצמו בדיוק {forWhom}:{' '}
      {todo.map(({ k, draft }, i) => <span key={k.id}>{i > 0 && ' · '}
        <a href={`/admin/${k.id}?tab=picture`} style={{ color: '#5b3fb0', fontWeight: 700 }}>{draft ? `להמשיך את השאלון של ${k.name}` : `לשאלון של ${k.name}`} ←</a></span>)}
    </div>
  );

  return (
    <div className="pp-box">
      <div className="pp-head"><span className="pp-new">חדש</span> 🧩 {one ? `התמונה של ${one.name}` : 'התמונה של הילדים'}</div>
      <div className="pp-sub">שאלון קצר להורים (5–10 דקות) – כדי שהמשחק יתאים את עצמו בדיוק {forWhom}.</div>
      <div className="pp-list">{todo.map(({ k, draft }) => (
        <a key={k.id} className="pp-go" href={`/admin/${k.id}?tab=picture`}>
          {draft ? `להמשיך את השאלון של ${k.name}` : `למלא את השאלון של ${k.name}`} ←</a>))}
      </div>
    </div>
  );
}
