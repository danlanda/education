'use client';
import { useEffect, useState } from 'react';
import { api, type Row } from '@/lib/admin';

/* 🧩 תזכורת לשאלון "התמונה של הילד" – לכל ילד שעוד לא מילאו לו (גם למשפחות שנרשמו לפני שהשאלון היה בהרשמה) */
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
  return (
    <div className={'pp-box' + (compact ? ' compact' : '')}>
      <div className="pp-head"><span className="pp-new">חדש</span> 🧩 התמונה של הילד</div>
      <div className="pp-sub">שאלון קצר להורים (5–10 דקות) – כדי שהמשחק יתאים את עצמו בדיוק לילד.</div>
      <div className="pp-list">{todo.map(({ k, draft }) => (
        <a key={k.id} className="pp-go" href={`/admin/${k.id}?tab=picture`}>
          {draft ? `להמשיך את השאלון של ${k.name}` : `למלא את השאלון של ${k.name}`} ←</a>))}
      </div>
    </div>
  );
}
