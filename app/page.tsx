'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { api, type Row } from '@/lib/admin';
import WhoPlays from '@/components/WhoPlays';
import { Logo } from '@/components/Art';
import { PENDING_KEY, createFamilyFromIntake } from '@/components/Wizard';
import { flushPendingPicture } from '@/lib/admin';
import { scene } from '@/lib/game/art.js';
import { keeperSVG } from '@/lib/game/avatar.js';

/* מסך הבית:
   לא מחובר → דף נחיתה להורים
   מחובר → בכל כניסה חדשה: מסך ההורים "מי משחק עכשיו?" (גם במכשיר של הילד – המשחק לא נפתח לבד) */
export default function Home() {
  const router = useRouter();
  const [view, setView] = useState<'loading' | 'landing' | 'choose'>('loading');
  const [kids, setKids] = useState<Row[]>([]);
  const [keeper, setKeeper] = useState('');
  useEffect(() => { setKeeper(keeperSVG({}, { look: { body: 'boy' } })); }, []);   // הדמות נבנית רק בדפדפן (מזהים ייחודיים ב־SVG)

  useEffect(() => {
    (async () => {
      let role: string | null = null, pending: string | null = null, demoUsed = false;
      try { role = localStorage.getItem('deviceRole'); pending = localStorage.getItem(PENDING_KEY); demoUsed = !!localStorage.getItem('keepers-demo'); } catch {}
      if (DEMO) {
        if (role || demoUsed) { setKids(await api().children()); setView('choose'); return; }
        setView('landing'); return;
      }
      // קישור "שכחתי סיסמה" מהמייל שהגיע לדף הבית → לבחירת סיסמה חדשה
      if (window.location.hash.includes('type=recovery')) { router.replace('/login?reset=1' + window.location.hash); return; }
      const rec = sb().auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') router.replace('/login?reset=1'); });
      setTimeout(() => rec.data.subscription.unsubscribe(), 5000);
      const { data } = await sb().auth.getUser();
      if (!data.user) { setView('landing'); return; }
      let kids = await api().children();
      // הפרטים והשאלון מולאו לפני אישור המייל – יוצרים את הילד עכשיו, וממשיכים לשלב האחרון ("בונים יחד").
      // קודם מהדפדפן הזה, ואם אישרו את המייל ממכשיר אחר – מהחשבון עצמו
      const intake = pending ? (() => { try { return JSON.parse(pending); } catch { return null; } })() : data.user.user_metadata?.intake;
      if (!kids.length && intake && intake.name) {
        try {
          const id = await createFamilyFromIntake(intake);
          try { localStorage.removeItem(PENDING_KEY); } catch {}
          await flushPendingPicture(id).catch(() => false);   // השאלון שמולא לפני ההרשמה (שלב 1) עובר לילד
          router.replace('/onboarding?child=' + encodeURIComponent(id)); return;
        } catch {}
      }
      if (!kids.length) { router.replace('/onboarding'); return; }
      setKids(kids);
      setView('choose');
    })();
  }, [router]);

  if (view === 'loading') return <div className="a-auth"><Logo /></div>;

  if (view === 'choose') return <WhoPlays kids={kids} />;

  return (
    <div className="lp">
      <div className="lp-wrap">
        <div className="lp-top"><img src="/brand/logo-horizontal-ondark.svg" alt="שומרי הזמן" style={{ height: 52, width: 'auto' }} /><a href="/login">כניסת הורים</a></div>
        <div className="lp-hero">
          <div>
            <h1>משחק הרפתקאות שלומד להכיר את הילד שלך.</h1>
            <p className="lp-lead">קריאה, חשבון, אנגלית ומדע – בקצב שלו, סביב מה שהוא אוהב.</p>
            <p>המוחק מוחק את כל הידע של העולם, והילד שלכם מציל אותו – פרק אחרי פרק. המשחק מתאים את עצמו לגיל, לחוזקות ולקשיים של כל ילד, לפי תוכנית הלימודים. משימות קצרות, הצלחה בכל צעד, ואתם בתוך המשחק.</p>
            <a className="lp-cta" href="/start">בואו נתחיל ✨</a>
            <span className="lp-small">מגן חובה עד כיתה ו׳ · מחשב, טאבלט וטלפון</span>
          </div>
          <div className="lp-art">
            <div dangerouslySetInnerHTML={{ __html: scene('library', { eraser: true }) }} style={{ height: '100%' }} />
            {keeper && <div className="lp-keeper" aria-hidden="true" dangerouslySetInnerHTML={{ __html: keeper }} />}
            <span className="lp-float f1" aria-hidden="true">⭐⭐⭐</span>
            <span className="lp-float f2" aria-hidden="true">+18 🪙</span>
            <span className="lp-float f3" aria-hidden="true">הַדַּף נִצַּל!</span>
            <div className="lp-bubble"><img src="/guide/yuval.jpg" alt="יובל" /><span>&quot;מִישֶׁהוּ מוֹחֵק דַּפִּים מִסֵּפֶר הַזְּמַן... אֲנִי צָרִיךְ אֶת הָעֶזְרָה שֶׁלְּךָ!&quot;</span></div>
          </div>
        </div>
        <div className="lp-worlds" aria-label="העולמות במשחק">
          {[['🏛️', 'גיבורים מההיסטוריה'], ['🔭', 'חלל'], ['🐙', 'טבע וים'], ['🧪', 'מעבדת ניסויים'], ['✨', 'קסם המילים'], ['📜', 'סיפורי המצאות'], ['🔤', 'אנגלית עם דיאנה'], ['✖️', 'לוח הכפל'], ['🪙', 'כסף וחשבון']].map(([e, t]) => <span key={t}><i>{e}</i>{t}</span>)}
        </div>
        <div className="lp-trust"><span>✓ בלי פרסומות</span><span>✓ לפי תוכנית הלימודים של משרד החינוך</span><span>✓ ההורים מאשרים כל פרס</span></div>
        <div className="lp-feats">
          <div className="lp-feat"><div className="e">🧩</div><b>מותאם בדיוק לילד</b><span>שאלון היכרות קצר, ומדידה תוך כדי משחק: המשחק יודע איפה הוא חזק ואיפה צריך חיזוק – ומשנה את הרמה בהתאם.</span></div>
          <div className="lp-feat"><div className="e">📚</div><b>כל המקצועות, בתוך סיפור</b><span>קריאה והבנה, חשבון ולוח הכפל, אנגלית, מדע וכסף – עם גיבורים מההיסטוריה, חלל, ים ומעבדה. ובגן חובה: אותיות וחשבון ראשון, הכול בקול.</span></div>
          <div className="lp-feat"><div className="e">🎯</div><b>מצליח כל הזמן</b><span>משימות של 4 דקות, רמזים במקום כישלון, ופרסים קטנים בעולם האמיתי שאתם מאשרים.</span></div>
          <div className="lp-feat"><div className="e">📞</div><b>אתם בתוך המשחק</b><span>הוא &quot;מתקשר&quot; אליכם כשהוא נתקע, אתם שולחים חידות ועונים למכתבים שלו, ומקבלים התראה לטלפון.</span></div>
        </div>
        <div className="lp-how">
          <h2>איך מתחילים? ארבעה צעדים, בערך רבע שעה</h2>
          <div className="lp-steps">
            <div><i>1</i><b>על הילד – ההורה לבד</b><span>שם, כיתה, מה הוא אוהב, ושאלון היכרות לפי הגיל: איפה הוא חזק, איפה קשה לו ולמה. המשחק מתאים את עצמו לתשובות.</span></div>
            <div><i>2</i><b>חשבון הורה</b><span>מייל וסיסמה – כדי לשמור את ההתקדמות. דקה.</span></div>
            <div><i>3</i><b>הטלפון שלך</b><span>מוסיפים את המשחק למסך הבית ומאשרים התראות – כדי לדעת מתי הוא שיחק, נתקע או צריך אישור.</span></div>
            <div><i>4</i><b>בונים יחד – ההורה והילד</b><span>בפעם הראשונה יושבים יחד: הילד בוחר נושאים, אתם בוחרים מה לחזק, קובעים זמני משחק וסוגרים את הפרסים.</span></div>
          </div>
          <a className="lp-cta" href="/start">בואו נתחיל ✨</a>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 34, fontSize: 14, opacity: .75 }}>
          <a href="/privacy" style={{ color: 'inherit' }}>מדיניות פרטיות</a><a href="/terms" style={{ color: 'inherit' }}>תנאי שימוש</a>
        </div>
      </div>
    </div>
  );
}
