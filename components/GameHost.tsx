'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import '@/app/game.css';
import '@/app/kinder.css';
import '@/app/arcade.css';
import '@/app/kplay.css';
import '@/app/theme.css';
import '@/app/city.css';
import '@/app/chess.css';
import '@/app/brain.css';
import { createGame } from '@/lib/game/engine.js';
import { supabaseStore, demoStore, setDemoKey } from '@/lib/game/store.js';
import { DEMO, sb } from '@/lib/supabase/client';
import { playingNow, PLAYING_KEY } from '@/lib/install';
import { canPlayToday, energyHost } from '@/lib/energyClient';

export default function GameHost({ childId }: { childId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [empty, setEmpty] = useState(false);   // 🔋 האנרגיה של המשפחה נגמרה (רק אחרי חיבור סליקה)
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    let game: { destroy: () => void } | null = null;
    // 🎮 כל כניסה חדשה מתחילה במסך ההורים "מי משחק עכשיו?" (גם מהאייקון במסך הבית או מקישור שמור)
    if (playingNow() !== childId) { router.replace('/'); return; }
    try {
      localStorage.setItem('kidMode', childId);
      // נפתח מהאייקון של הילד במסך הבית → המכשיר הזה של הילד
      if (new URLSearchParams(window.location.search).get('app')) localStorage.setItem('deviceRole', 'kid');
    } catch {}
    const ganDemo = childId === 'gan';   // הדגמה של גן חובה
    setDemoKey(ganDemo ? 'keepers-gan' : 'keepers-demo');
    const cloud = !(DEMO || childId === 'demo' || ganDemo);
    const store = cloud ? supabaseStore(sb(), childId) : demoStore();
    const opts = {
      onExit: () => { try { sessionStorage.setItem('adminFromGame', '1'); sessionStorage.removeItem('adminUnlocked'); } catch {} router.push('/admin'); },   // 👨‍👩‍👧 אזור ההורים – דרך מסך קוד ההורים (ברירת מחדל 1234)
      onSwitch: () => { try { sessionStorage.removeItem(PLAYING_KEY); } catch {} router.push('/'); },   // 🔄 החלפת שחקן → "מי משחק עכשיו?"
      energy: energyHost(childId, cloud),   // ⚡ דקות שימוש
    };
    // 🔋 נגמר והילד סיים את מה שהתחיל → עוצרים ומראים "הסוללה ריקה"
    opts.energy.onEmpty = () => { if (game) { game.destroy(); game = null; } el.innerHTML = ''; window.scrollTo(0, 0); setEmpty(true); };
    // ילד בגן חובה (grade 0) – אותו משחק במצב גן: הסיפור מוקרא, והמשימות הן אותיות וחשבון ראשון
    let dead = false;
    (async () => {
      // באייפון, אפליקציה במסך הבית לא תמיד מכירה את ההתחברות מספארי → מתחברים פעם אחת וחוזרים לכאן
      if (cloud) {
        const { data } = await sb().auth.getSession();
        if (!data.session) { router.replace('/login?next=' + encodeURIComponent('/play/' + childId)); return; }
      }
      // 🔋 נכנסים כשהאנרגיה כבר נגמרה → מסך "הסוללה ריקה"
      const e = await canPlayToday(childId, cloud);
      if (dead) return;
      if (e.canPlay === false) { setEmpty(true); return; }
      setEmpty(false);
      game = createGame(el, store, opts);
    })();
    return () => { dead = true; if (game) game.destroy(); };
  }, [childId, router, run]);
  return <>
    {empty && <EmptyBattery childId={childId} onRetry={() => setRun(n => n + 1)} onSwitch={() => { try { sessionStorage.removeItem(PLAYING_KEY); } catch {} router.push('/'); }} />}
    <div ref={ref} />
  </>;
}

function EmptyBattery({ childId, onRetry, onSwitch }: { childId: string; onRetry: () => void; onSwitch: () => void }) {
  const [asked, setAsked] = useState(false);
  const cloud = !(DEMO || childId === 'demo' || childId === 'gan');
  return <div className="bat-wrap" dir="rtl">
    <div className="bat-card">
      <div className="bat-icon" aria-hidden><i /></div>
      <h1>הַסּוֹלְלָה שֶׁל הַמִּשְׂחָק רֵיקָה</h1>
      <p>הַדַּקּוֹת שֶׁל הַמִּשְׂחָק נִגְמְרוּ. מְבַקְּשִׁים מֵהַהוֹרִים לְהַטְעִין – וּמִיָּד מַמְשִׁיכִים מֵאוֹתוֹ מָקוֹם. שׁוּם דָּבָר לֹא הוֹלֵךְ לְאִבּוּד!</p>
      {asked
        ? <p className="bat-sent">✅ שָׁלַחְנוּ לַהוֹרִים הוֹדָעָה</p>
        : <button className="bat-btn go" onClick={() => { setAsked(true); energyHost(childId, cloud).ask().catch(() => {}); }}>⚡ לְבַקֵּשׁ מֵהַהוֹרִים לְהַטְעִין</button>}
      <div className="bat-row">
        <button className="bat-btn ghost" onClick={onRetry}>🔄 הִטְעִינוּ? לִבְדֹּק שׁוּב</button>
        <button className="bat-btn ghost" onClick={onSwitch}>👥 הַחְלָפַת שַׂחְקָן</button>
        <a className="bat-btn ghost" href="/admin" style={{ textDecoration: 'none' }}>👨‍👩‍👧 אֵזוֹר הַהוֹרִים</a>
      </div>
    </div>
  </div>;
}
