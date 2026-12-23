'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEMO, sb } from '@/lib/supabase/client';
import { api, type Row } from '@/lib/admin';
import WhoPlays from '@/components/WhoPlays';
import { Logo } from '@/components/Art';
import { PENDING_KEY, createFamilyFromIntake, clearWizardDraft } from '@/components/Wizard';
import { flushPendingPicture } from '@/lib/admin';
import { keeperSVG } from '@/lib/game/avatar.js';
import { PACKS, PLAN, FREE_BASE, RATES, BONUS, DIANA, DIANA_PACKS, toMin } from '@/lib/energy.js';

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
          clearWizardDraft();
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

  return <Landing keeper={keeper} />;
}

/* ===== דף הנחיתה להורים =====
   מבנה של דפי בית מובילים: כותרת קצרה + כפתור אחד, צילומי מסך אמיתיים, 3 יתרונות, איך מתחילים, שאלות, קריאה לפעולה בסוף.
   כל טקסט – משפט אחד. הצילומים ב־public/landing (צולמו ממצב ההדגמה). */
const CTA = '/start';

function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <div className={'lx-phone ' + className}><img src={src} alt={alt} loading="lazy" decoding="async" /></div>;
}

const FAQ: [string, React.ReactNode][] = [
  ['לאיזה גיל זה מתאים?', 'מגן חובה ועד כיתה ו׳. התוכן והרמה נקבעים לפי הכיתה.'],
  ['כמה זה עולה?', <>מתחילים בחינם: {toMin(FREE_BASE)} דקות למידה בכל שבוע, בלי כרטיס אשראי. רוצים יותר? <a href="#price">כל המחירים</a>.</>],
  ['הילד/ה שלי לא אוהב/ת לקרוא. זה יתאים?', 'בדיוק בשביל זה. טקסטים קצרים וניקוד בכל מסך. כשקשה – ההקראה נפתחת אחרי משימה קטנה, או שקוראים בתורות עם הקריין: שורה הקריין, שורה הילד/ה. בגן חובה ובכיתה א׳ – הכול מוקרא בקול.'],
  ['כמה זמן מסך זה?', 'אתם קובעים. דף לוקח בערך 10 דקות, ובברירת המחדל נפתחים 3 דפים חדשים ביום. אחרי זה אפשר להמשיך לתרגל.'],
  ['על איזה מכשיר משחקים?', 'מחשב, טאבלט או טלפון – ישר מהדפדפן, בלי להוריד אפליקציה.'],
  ['מה עם הפרטיות של הילדים?', <>בלי פרסומות, ולא מוכרים מידע. הפרטים ב<a href="/privacy">מדיניות הפרטיות</a>.</>],
];

function Landing({ keeper }: { keeper: string }) {
  return (
    <div className="lx">
      {/* ניגודיות (WCAG AA): תגיות הכותרת על רקע בהיר – זהב כהה יותר */}
      <style>{'.lx-light .lx-eyebrow{color:#7a5410;background:rgba(240,195,90,.18);border-color:rgba(200,154,46,.45)}'}</style>
      <header className="lx-nav">
        <div className="lx-in">
          <a href="/" className="lx-logo" aria-label="שומרי הזמן – דף הבית"><img src="/brand/logo-horizontal-ondark.svg" alt="שומרי הזמן" /></a>
          <nav className="lx-links" aria-label="ניווט">
            <a href="#why">מה שונה כאן</a><a href="#game">איך זה עובד</a><a href="#price">מחירים</a><a href="#faq">שאלות</a>
          </nav>
          <div className="lx-navend"><a href="/login" className="lx-login">כניסה</a><a href={CTA} className="lx-btn sm">להתחיל בחינם</a></div>
        </div>
      </header>

      <section className="lx-hero">
        <div className="lx-in lx-hero-grid">
          <div className="lx-hero-copy">
            <span className="lx-eyebrow">מגן חובה עד כיתה ו׳</span>
            <h1>הם לומדים כדי לנצח.<br /><em>אתם קובעים את הפרס.</em></h1>
            <p className="lx-sub">משחק הרפתקאות בעברית: לומדים קריאה, חשבון ואנגלית, ועל כל דף שמצליחים בו מרוויחים כרטיס – ומחליפים את הכרטיסים בפרס אמיתי שקבעתם יחד.</p>
            <div className="lx-ctas">
              <a href={CTA} className="lx-btn">להתחיל בחינם</a>
              <a href="#why" className="lx-ghost">מה שונה כאן?</a>
            </div>
            <p className="lx-micro">50 דקות בשבוע בחינם · בלי כרטיס אשראי</p>
          </div>
          <div className="lx-hero-art" aria-hidden="true">
            <div className="lx-glow" />
            <Phone src="/landing/win.webp" alt="" className="back" />
            <Phone src="/landing/story.webp" alt="" className="front" />
            {keeper && <div className="lx-keeper" dangerouslySetInnerHTML={{ __html: keeper }} />}
            <span className="lx-chip c1">⭐⭐⭐</span>
            <span className="lx-chip c2">+18 🪙</span>
          </div>
        </div>
        <ul className="lx-trust lx-in" aria-label="למה להורים נוח">
          <li>לפי תוכנית משרד החינוך</li><li>ניקוד בכל מסך, והקראה אחרי משימה</li><li>בלי פרסומות</li><li>אתם מאשרים כל פרס</li>
        </ul>
      </section>





      <section className="lx-sec lx-light" id="why">
        <div className="lx-in">
          <div className="lx-head"><span className="lx-eyebrow">מה שונה כאן</span><h2>לא עוד אפליקציית תרגול.</h2>
            <p className="lx-lead">יש הרבה משחקי לימוד. ההבדל הוא במנגנון – מה גורם לילדים לרצות לחזור, ולחשוב לפני שלוחצים.</p></div>
          <div className="lx-vs" role="table" aria-label="השוואה">
            <div className="lx-vs-row head" role="row"><span role="columnheader">ברוב האפליקציות</span><span role="columnheader">בשומרי הזמן</span></div>
            {[['פרס = מדבקה על המסך', 'פרס אמיתי שאתם קובעים: סרט, ארוחה אהובה, זמן מסך'],
              ['לוחצים עד שזה יוצא נכון', 'טעות עולה מטבע – חושבים לפני שלוחצים'],
              ['משחקים קודם, לומדים אולי', 'קודם משימה, ורק אז פרס'],
              ['ההורה מקבל דוח', 'ההורה בתוך המשחק: מאשר פרסים, ועונה כשהילד/ה "מתקשר/ת"'],
              ['מבחן שמלחיץ', 'תחרויות שמתחילות לאט, ומאיצות רק כשמצליחים'],
              ['תרגיל אחרי תרגיל', 'סיפור בהמשכים – רוצים לדעת מה קורה בדף הבא'],
              ['מנוי חודשי חובה', 'משלמים לפי שימוש – בלי התחייבות. 50 דקות בשבוע בחינם']].map(([a, b]) => (
              <div className="lx-vs-row" role="row" key={a}><span role="cell">{a}</span><span role="cell">{b}</span></div>))}
          </div>
        </div>
      </section>
      <section className="lx-sec lx-dark" id="game">
        <div className="lx-in">
          <div className="lx-head"><span className="lx-eyebrow">איך המשחק עובד</span><h2>לומדים, מרוויחים, בוחרים פרס.</h2></div>
          <ol className="lx-loop">
            <li><span>📖</span><b>פותרים משימה</b><small>בתוך הסיפור</small></li>
            <li><span>🪙</span><b>מרוויחים מטבעות</b><small>על כל תשובה נכונה</small></li>
            <li><span>🎟️</span><b>אוספים כרטיסים</b><small>על כל דף שהצליחו בו</small></li>
            <li><span>🎁</span><b>בוחרים פרס אמיתי</b><small>ואתם מאשרים</small></li>
          </ol>
          <div className="lx-mech">
            {[['/landing/prizes.webp', 'פרסים אמיתיים', 'ארוחה אהובה, סרט, זמן מסך. אתם קובעים מה יש ובכמה כרטיסים.'],
              ['/landing/duel.webp', 'תחרויות', 'קרב בזק, ספרינט כפל ומרוץ – בתוך הדפים. המהירות עולה רק כשמצליחים.'],
              ['/landing/cards.webp', 'קלפים ואוסף', 'חיות נסתרות וקלפי גיבורים מחכים בדפים.'],
              ['/landing/shop.webp', 'חנות', 'בגדים, כובעים וחיות מחמד לדמות – קונים במטבעות.']].map(([src, t, d]) => (
              <figure key={t}><Phone src={src} alt={t} /><figcaption><b>{t}</b><span>{d}</span></figcaption></figure>
            ))}
          </div>
          <ul className="lx-extras">
            <li>🧰 תיבת אוצר בסוף כל דף</li><li>🎡 גלגל מזל</li><li>🔥 רצף ימים</li><li>📞 טלפון להורה כשנתקעים</li><li>🪙 טעות עולה מטבע – חושבים לפני שלוחצים</li>
          </ul>
        </div>
      </section>
      <section className="lx-sec lx-light alt" id="how">
        <div className="lx-in">
          <div className="lx-head"><span className="lx-eyebrow">ככה זה נראה</span><h2>כל דף: סיפור, משימה, ניצחון.</h2></div>
          <div className="lx-show">
            {[['/landing/story.webp', '1', 'סיפור קצר', 'גיבור מההיסטוריה צריך עזרה. קוראים קטע קצר.'],
              ['/landing/task.webp', '2', 'משימה', 'שאלה בקריאה, בחשבון או באנגלית. טעות? רמז ועוד ניסיון.'],
              ['/landing/win.webp', '3', 'ניצחון', 'הדף ניצל! כוכבים, מטבעות ותיבת אוצר.']].map(([src, n, t, d]) => (
              <figure key={n}><Phone src={src} alt={t} /><figcaption><i>{n}</i><b>{t}</b><span>{d}</span></figcaption></figure>
            ))}
          </div>
        </div>
      </section>
      <section className="lx-sec lx-light">
        <div className="lx-in lx-split">
          <div className="lx-split-copy">
            <span className="lx-eyebrow">לגן חובה</span>
            <h2>לא יודעים לקרוא? לא צריך.</h2>
            <p>הכול מוקרא בקול: אותיות, צלילים, ספירה ומספרים. הילדים משחקים לבד.</p>
          </div>
          <Phone src="/landing/gan.webp" alt="משחק אותיות לגן חובה" />
        </div>
      </section>

      <section className="lx-sec lx-light alt" id="parents">
        <div className="lx-in lx-split rev">
          <div className="lx-split-copy">
            <span className="lx-eyebrow">להורים</span>
            <h2>רואים בדיוק איפה הילד/ה עומד/ת.</h2>
            <ul className="lx-checks">
              <li>התקדמות מול תוכנית הלימודים של הכיתה</li>
              <li>אתם קובעים זמני משחק ופרסים אמיתיים</li>
              <li>התראה לטלפון כשצריך אתכם – לא יותר</li>
            </ul>
          </div>
          <Phone src="/landing/parent.webp" alt="אזור ההורים" />
        </div>
      </section>

      <section className="lx-sec lx-light">
        <div className="lx-in">
          <div className="lx-head"><span className="lx-eyebrow">9 עולמות</span><h2>הרבה יותר מתרגילים.</h2></div>
          <div className="lx-worlds">
            {[['🏛️', 'גיבורים מההיסטוריה'], ['🔭', 'חלל'], ['🐙', 'טבע וים'], ['🧪', 'מעבדת ניסויים'], ['✨', 'קסם המילים'], ['📜', 'סיפורי המצאות'], ['🔤', 'אנגלית'], ['✖️', 'לוח הכפל'], ['🪙', 'כסף וחשבון']].map(([e, t]) => <span key={t}><i>{e}</i>{t}</span>)}
          </div>
        </div>
      </section>


      <section className="lx-sec lx-light alt" id="price">
        <div className="lx-in">
          <div className="lx-head"><span className="lx-eyebrow">מחירים</span><h2>משלמים רק על זמן משחק.</h2>
            <p className="lx-lead">לכל משפחה יש סוללת אנרגיה ⚡. דקת למידה = {RATES.learn.rate}⚡, והסוללה מתמלאת בחינם כל שבוע.</p></div>
          <p className="lx-launch">🎉 בתקופת ההשקה האנרגיה לא נגמרת – הכול בחינם.</p>
          <div className="lx-prices">
            <div className="lx-price">
              <b>חינם</b><div className="amt">0 ₪</div><span className="per">{toMin(FREE_BASE)} דקות למידה בשבוע</span>
              <ul><li>מתמלא כל יום ראשון</li><li>בלי כרטיס אשראי</li><li>מה שלא נוצל – לא עובר לשבוע הבא</li></ul>
            </div>
            <div className="lx-price hot">
              <span className="tag">רוצים עוד?</span>
              <b>טעינה חד־פעמית</b>
              <div className="rows">{PACKS.map(k => <div key={k.id} className={k.best ? 'best' : ''}><span>{toMin(k.energy)} דקות{k.best ? <em>הכי משתלם</em> : null}</span><strong>{k.price} ₪</strong></div>)}</div>
              <ul><li>תקף עד סוף החודש</li><li>מנצלים קודם את החינם</li></ul>
            </div>
            <div className="lx-price">
              <b>מנוי חודשי</b><div className="amt">{PLAN.price} ₪<small>/ חודש</small></div><span className="per">{toMin(PLAN.energy).toLocaleString('he-IL')} דקות בחודש</span>
              <ul><li>בנוסף ל־{toMin(FREE_BASE)} הדקות החינמיות</li><li>לכמה ילדים במשפחה</li><li>מתחדש כל חודש</li></ul>
            </div>
          </div>
          <div className="lx-rules">
            <div><span>⏱️</span><p>סופרים רק זמן פעיל. תפריטים והגדרות – בחינם.</p></div>
            <div><span>✅</span><p>לא נגמר באמצע משימה – תמיד מסיימים את מה שהתחילו.</p></div>
            <div><span>🎯</span><p>עמדתם ביעד השבועי? {toMin(BONUS.weekGoal)} דקות מתנה.</p></div>
            <div><span>🔔</span><p>תזכורת לטלפון לפני שהסוללה נגמרת.</p></div>
            <div><span>🛍️</span><p>משחק חופשי (חנות, אוסף) – {RATES.play.rate}⚡ לדקה.</p></div>
            <div><span>{DIANA.icon}</span><p>דיאנה, מורה לאנגלית (בינה מלאכותית) שמדברת עם הילד/ה: {DIANA.trialLessons} שיעורים במתנה, ואז {DIANA_PACKS[0].lessons} שיעורים ב־{DIANA_PACKS[0].price} ₪.</p></div>
          </div>
        </div>
      </section>

      <section className="lx-sec lx-light">
        <div className="lx-in">
          <div className="lx-head"><span className="lx-eyebrow">איך מתחילים</span><h2>4 צעדים, כרבע שעה.</h2></div>
          <ol className="lx-steps">
            <li><i>1</i><b>מספרים על הילד/ה</b><span>שם וכיתה, ושאלון קצר להורים (5–10 דקות).</span></li>
            <li><i>2</i><b>פותחים חשבון הורה</b><span>עם מייל או Google.</span></li>
            <li><i>3</i><b>מחברים את הטלפון</b><span>כדי לקבל התראות כשצריך אתכם – ולא יותר.</span></li>
            <li><i>4</i><b>בונים יחד עם הילד/ה</b><span>בוחרים עולמות מעניינים, וסוגרים יחד על פרסים וזמני משחק.</span></li>
          </ol>
          <div className="lx-center"><a href={CTA} className="lx-btn">להתחיל בחינם</a></div>
        </div>
      </section>

      <section className="lx-sec lx-light alt" id="faq">
        <div className="lx-in lx-narrow">
          <div className="lx-head"><span className="lx-eyebrow">שאלות</span><h2>שאלות נפוצות</h2></div>
          <div className="lx-faq">
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      <section className="lx-final">
        <div className="lx-in">
          <h2>מוכנים להציל את הדף הראשון?</h2>
          <p>ההרשמה לוקחת כמה דקות. 50 דקות בשבוע בחינם.</p>
          <a href={CTA} className="lx-btn">להתחיל בחינם</a>
        </div>
      </section>

      <footer className="lx-foot">
        <div className="lx-in">
          <img src="/brand/logo-horizontal-ondark.svg" alt="שומרי הזמן" />
          <nav><a href="/privacy">מדיניות פרטיות</a><a href="/terms">תנאי שימוש</a><a href="/login">כניסת הורים</a></nav>
          <small>© {new Date().getFullYear()} שומרי הזמן</small>
        </div>
      </footer>
    </div>
  );
}
