'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { api, type Row } from '@/lib/admin';

/* מסגרת אזור ההורים: בדיקת התחברות וכותרת. בלי קוד – נכנסים ישר (גם מתוך המשחק). */
export default function AdminShell({ title, back, children }: { title: string; back?: string; children: (kids: Row[]) => React.ReactNode }) {
  const router = useRouter();
  const [kids, setKids] = useState<Row[] | null>(null);

  useEffect(() => {
    (async () => {
      if (!DEMO) {
        const { data } = await sb().auth.getUser();
        if (!data.user) { router.replace('/login'); return; }
      }
      const k = await api().children();
      if (!k.length && !DEMO) { router.replace('/onboarding'); return; }
      setKids(k);
    })();
  }, [router]);

  return (
    <div className="a-page">
      <div className="a-head">
        {back && <a href={back} aria-label="חזרה">→</a>}
        <h1>{title}</h1>
        <a href="/" className="a-play">🎮 למשחק</a>
        {!DEMO && <button onClick={async () => { await api().signOut(); try { localStorage.removeItem('deviceRole'); } catch {} router.replace('/login'); }}>התנתקות</button>}
      </div>
      <div className="a-wrap">
        {!kids ? <div className="a-card">טוען…</div> : <>
          {DEMO && <div className="a-msg">מצב הדגמה – הנתונים נשמרים רק בדפדפן הזה.</div>}
          {children(kids)}
        </>}
      </div>
    </div>
  );
}
