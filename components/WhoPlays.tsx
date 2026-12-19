'use client';
import { useRouter } from 'next/navigation';
import type { Row } from '@/lib/admin';
import { Logo, KeeperHead } from '@/components/Art';
import { startPlaying } from '@/lib/install';
import PicturePrompt from '@/components/admin/PicturePrompt';
import { lookFor } from '@/lib/game/avatar.js';

/* 🎮 מסך ההורים "מי משחק עכשיו?" – בכל כניסה חדשה לאתר/לאפליקציה, לפני המשחק */
const isGan = (k: Row) => k.grade === 0 || k.settings?.mode === 'kinder';
const gradeName = (k: Row) => (isGan(k) ? 'גן חובה' : k.grade ? `כיתה ${'אבגדהו'[k.grade - 1] || k.grade}׳` : '');

export default function WhoPlays({ kids }: { kids: Row[] }) {
  const router = useRouter();
  let last = '';
  try { last = localStorage.getItem('kidMode') || ''; } catch {}
  const play = (id: string) => { startPlaying(id); router.push('/play/' + id); };
  return (
    <div className="a-auth">
      <div className="a-auth-card wp-card">
        <Logo />
        <div className="wp-tag">👨‍👩‍👧 מסך ההורים</div>
        <h1>מי משחק עכשיו?</h1>
        <div className="a-sub">כל אחד ממשיך בדיוק מאיפה שהפסיק.</div>
        <div className="wp-kids">{kids.map(k => (
          <button key={k.id} type="button" className={'wp-kid' + (k.id === last ? ' last' : '')} onClick={() => play(k.id)}>
            <span className="wp-av">{isGan(k) ? <span className="wp-owl">🦉</span> : <KeeperHead look={lookFor(k.settings?.gender)} />}</span>
            <b>{k.name}</b><small>{gradeName(k)}</small>
            <span className="wp-go" style={{ fontSize: 19, padding: '10px 26px', marginTop: 8, boxShadow: '0 3px 0 #8a5d12' }}>▶ לשחק</span>
          </button>))}
        </div>
        <PicturePrompt kids={kids} compact />
        <div className="wp-links">
          <a href="/admin">🛠️ אזור ההורים</a>
          <a href="/onboarding">➕ הוספת ילד</a>
        </div>
      </div>
    </div>
  );
}
