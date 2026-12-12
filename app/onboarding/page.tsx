'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Wizard from '@/components/Wizard';
import { DEMO, sb } from '@/lib/supabase/client';

/* הורה מחובר שמוסיף ילד (או שעוד לא מילא שאלון).
   ?child=<id> – חזרה מאישור המייל: הילד כבר נוצר, ממשיכים לשלב "התמונה של הילד" */
export default function Onboarding() {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [resume, setResume] = useState('');
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('child') || '';
    setResume(/^[\w-]{1,64}$/.test(c) ? c : '');
    if (DEMO) { setOk(true); return; }
    sb().auth.getUser().then(({ data }) => { if (!data.user) router.replace('/start'); else setOk(true); });
  }, [router]);
  return ok ? <Wizard key={resume} withAccount={false} resume={resume || undefined} /> : null;
}
