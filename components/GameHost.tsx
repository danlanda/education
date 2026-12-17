'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import '@/app/game.css';
import '@/app/kinder.css';
import '@/app/island.css';
import '@/app/decor.css';
import '@/app/critters.css';
import '@/app/arcade.css';
import '@/app/islandui.css';
import { createGame } from '@/lib/game/engine.js';
import { supabaseStore, demoStore, setDemoKey } from '@/lib/game/store.js';
import { DEMO, sb } from '@/lib/supabase/client';
import { playingNow, PLAYING_KEY } from '@/lib/install';

export default function GameHost({ childId }: { childId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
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
      onExit: () => { try { sessionStorage.setItem('adminUnlocked', '1'); } catch {} router.push('/admin'); },   // אחרי קוד נכון
      onSwitch: () => { try { sessionStorage.removeItem(PLAYING_KEY); } catch {} router.push('/'); },   // 🔄 החלפת שחקן → "מי משחק עכשיו?"
      onLocked: () => { try { sessionStorage.removeItem('adminUnlocked'); } catch {} router.push('/admin'); },   // לאזור ההורים דרך מסך הקוד (וגם "שכחתי את הקוד")
    };
    // ילד בגן חובה (grade 0) – אותו משחק במצב גן: הסיפור מוקרא, והמשימות הן אותיות וחשבון ראשון
    let dead = false;
    (async () => {
      // באייפון, אפליקציה במסך הבית לא תמיד מכירה את ההתחברות מספארי → מתחברים פעם אחת וחוזרים לכאן
      if (cloud) {
        const { data } = await sb().auth.getSession();
        if (!data.session) { router.replace('/login?next=' + encodeURIComponent('/play/' + childId)); return; }
      }
      if (!dead) game = createGame(el, store, opts);
    })();
    return () => { dead = true; if (game) game.destroy(); };
  }, [childId, router]);
  return <div ref={ref} />;
}
