'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Art';
import { playingNow } from '@/lib/install';

/* /play: אם כבר נבחר מי משחק בכניסה הזו – חוזרים אליו; אחרת – למסך "מי משחק עכשיו?" */
export default function PlayPick() {
  const router = useRouter();
  useEffect(() => { const id = playingNow(); router.replace(id ? '/play/' + id : '/'); }, [router]);
  return <div className="a-auth"><Logo /></div>;
}
