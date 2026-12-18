# הפעלת "שומרי הזמן" באוויר

**האתר באוויר:** https://shomreizman.com (הכתובת הישנה https://education-eight-topaz.vercel.app עדיין עובדת)

- Supabase: הפרויקט `education game` (נוצר דרך Vercel). הטבלאות וההרשאות כבר נוצרו
- Vercel: הפרויקט `education`. כל המשתנים מוגדרים, כולל מפתחות ההתראות

רוב העבודה אוטומטית. מה שצריך ממך: לפתוח שני חשבונות חינמיים וליצור שני "מפתחות גישה". את המפתחות מזינים בטופס מאובטח, לא בצ'אט.

## מה אתה עושה (כ־15 דקות)

### 1. להפוך את המאגר ב-GitHub לפרטי (מומלץ)
github.com/danlanda/education ← **Settings** ← למטה ב-**Danger Zone** ← **Change visibility** ← **Private**.
Vercel עובד גם עם מאגר פרטי, בחינם.

### 2. Supabase (מסד הנתונים)
1. נכנסים ל-supabase.com ← **Start your project** ← נרשמים עם GitHub.
2. **New project**:
   - Name: `shomrei-hazman`
   - Database Password: לוחצים **Generate**, ושומרים במקום בטוח
   - Region: **Central EU (Frankfurt)**, הכי קרוב לישראל
3. יוצרים מפתח גישה: לוחצים על התמונה שלך למעלה ← **Account preferences** ← **Access Tokens** ← **Generate new token** ← שם: `claude`.
   מעתיקים את המפתח. כשאבקש, תדביק אותו בטופס המאובטח שיופיע.

### 3. Vercel (האתר)
1. נכנסים ל-vercel.com ← **Sign Up** ← **Continue with GitHub**.
2. כשהוא שואל, מאשרים ל-Vercel גישה למאגר `education`.
3. יוצרים מפתח גישה: **Settings** ← **Tokens** ← **Create**. שם: `claude`, Scope: החשבון שלך, Expiration: 90 days.
   מעתיקים. גם אותו תדביק בטופס המאובטח.

## מה אני עושה אחרי זה (אוטומטית)
1. יוצר את כל הטבלאות וההרשאות ב-Supabase (`supabase/migrations/0001_init.sql`)
   - עדכונים מאוחרים יותר מגיעים כקבצים נוספים באותה תיקייה (למשל `0002_child_assessments.sql` – השאלון "התמונה של הילד"). כל קובץ מריצים פעם אחת, לפי הסדר: Supabase ← SQL Editor ← מדביקים ← Run.
2. מחבר את Vercel למאגר ומגדיר את המשתנים: מפתחות Supabase ומפתחות התראות (נוצרים אצלי ונשמרים רק ב-Vercel)
3. מעלה את האתר ובודק שהכול עובד: הרשמה, משחק, אזור הורים, התראות

## אחרי שהאתר באוויר
1. **בטלפון שלך:** נכנסים לכתובת ← נרשמים ← ממלאים את השאלון ← בוחרים "המכשיר של ההורה".
   - **אייפון:** כפתור השיתוף ⬆️ ← **הוסף למסך הבית** ← פותחים מהאייקון ← **הפעל התראות**
   - **אנדרואיד:** **הפעל התראות** ישר מהדפדפן
   - לוחצים "שלח התראת בדיקה" ובודקים שהגיעה
2. **בטאבלט של הילד:** נכנסים עם אותו משתמש ← בוחרים "המכשיר של הילד". מעכשיו הוא נפתח ישר למשחק. היציאה לאזור ההורים דורשת קוד (ברירת מחדל 1234, כדאי לשנות בהגדרות)
3. מוסיפים את האתר למסך הבית גם בטאבלט, כדי שייראה כמו אפליקציה

## 📧 מיילים בעברית + בלי "יותר מדי מיילים" (חובה לפני שמזמינים הורים)
ברירת המחדל של Supabase שולחת מייל אישור באנגלית, ומרשה רק **2–4 מיילים בשעה לכל האתר**. מעבר לזה הורה חדש מקבל שגיאה (באתר היא מופיעה עכשיו בעברית: "נשלחו יותר מדי מיילים..."), אבל הוא לא יכול להירשם. הפתרון: שירות שליחת מיילים משלנו (חינם בהיקף שלנו).

**1. פותחים חשבון ב-Resend** (resend.com, חינם עד 3,000 מיילים בחודש) – או Postmark אם מעדיפים.
   - Domains ← Add Domain ← מוסיפים את הדומיין של האתר ומעתיקים את רשומות ה-DNS שהם נותנים אצל רשם הדומיין. בלי דומיין משלכם אפשר לבדוק עם הכתובת של Resend, אבל לשליחה להורים אחרים צריך דומיין.
   - API Keys ← Create API Key (הרשאת Sending) ← מעתיקים את המפתח (מדביקים אותו רק ב-Supabase, לא בצ'אט ולא בקוד).

**2. ב-Supabase:** Authentication ← Emails ← **SMTP Settings** ← Enable custom SMTP:
   - Sender email: `noreply@הדומיין-שלכם` · Sender name: `שומרי הזמן`
   - Host: `smtp.resend.com` · Port: `465` · Username: `resend` · Password: המפתח מ-Resend
   - שומרים. אחר כך: Authentication ← **Rate Limits** ← "Rate limit for sending emails" – מעלים ל-30 בשעה (או יותר).

**3. המייל בעברית:** Authentication ← Emails ← **Templates** ← **Confirm signup**:
   - Subject: `✨ עוד צעד אחד – מאשרים את המייל ומתחילים לשחק`
   - ב-Body (לשונית Source) מדביקים את כל התוכן של הקובץ `docs/email-confirm-he.html`. הוא כבר מעוצב, מימין לשמאל, עם כפתור גדול.
   - אפשר לעשות אותו דבר ל-**Reset password** (להחליף את הכותרת והטקסט ל"בחירת סיסמה חדשה").

**4. כתובת החזרה:** Authentication ← URL Configuration ← Site URL = כתובת האתר, ובתוך Redirect URLs להוסיף `https://הכתובת-שלכם/**`. כך הקישור מהמייל מחזיר לשלב הבא בהרשמה – גם אם פותחים אותו בטלפון ונרשמו במחשב (במחשב לוחצים "אישרתי את המייל – ממשיכים").

## 🔑 התחברות עם Google (כ־10 דקות, פעם אחת)
הכפתור "כניסה עם Google" כבר באתר – הוא מופיע לבד ברגע שמפעילים את זה ב־Supabase. עד אז הוא מוסתר.

1. **Google Cloud Console** (console.cloud.google.com) → יוצרים פרויקט (למשל "שומרי הזמן").
2. **APIs & Services → OAuth consent screen**: סוג External, שם האפליקציה "שומרי הזמן", המייל שלך, ושומרים. בסוף לוחצים **Publish app** (אחרת רק משתמשי בדיקה יוכלו להיכנס).
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins: `https://shomreizman.com` (וגם `https://education-eight-topaz.vercel.app`)
   - Authorized redirect URIs: `https://hixlqqcykgazzdygqaxj.supabase.co/auth/v1/callback`
   - לוחצים Create ומעתיקים את **Client ID** ואת **Client Secret**.
4. **Supabase → Authentication → Sign In / Providers → Google** → Enable, מדביקים את שני הערכים → Save.
5. **Supabase → Authentication → URL Configuration → Redirect URLs** → מוסיפים: `https://shomreizman.com/**` (וגם `https://education-eight-topaz.vercel.app/**`). ב-Site URL שמים `https://shomreizman.com`

זהו. הורה שנכנס עם Google לא צריך סיסמה; אם שכח את קוד ההורים – מאמת שוב עם Google והקוד מופיע.

## ⚡ אנרגיה (מודל התשלום)
1. **Supabase → SQL Editor** → מדביקים את כל התוכן של `supabase/migrations/0003_energy.sql` → Run. מהרגע הזה סופרים דקות ומציגים להורים (כרטיס ⚡ בלוח הבקרה ועמוד `/admin/energy`).
2. **עד שמחברים חברת סליקה – שום דבר לא נחסם.** הילדים ממשיכים לשחק גם אם נגמר, וההורה רואה "תקופת הרצה".
3. כשמחליטים על חברת סליקה – מחברים אותה ב־`app/api/energy/route.ts` (הפעולה buy) ומוסיפים ב־Vercel משתנה `PAY_PROVIDER`. רק אז מתחילה החסימה ("הסוללה ריקה") ותזכורת "האנרגיה עומדת להיגמר".
4. משלמים לפי דקות שימוש פעיל: למידה 10⚡ לדקה, משחק חופשי 15⚡. החינם: 500⚡ בשבוע (≈50 דקות למידה), מתחדש כל יום ראשון ולא נצבר. מה שנקנה תקף עד סוף החודש.
5. 🎙️ **דיאנה – תמיד בתשלום נפרד:** יתרה משלה (דקות דיאנה), לא יורדת מהחינם או מהאנרגיה. המחיר = העלות שלנו לדקה (ElevenLabs $0.08 + מודל השפה) × שער הדולר × 1.35. שיעור = 8 דקות ≈ ₪3.25. חבילות: 5 / 10 / 20 שיעורים.
6. 🧪 **בדיקת ביקוש:** עד שיש תשלום, כל לחיצה על "לקנות" (חבילה, מנוי או דיאנה) נרשמת, וההורה מקבל "כרגע הכול בחינם". לראות מי לחץ: **Supabase → Table Editor → purchase_intents** (מייל, מה ובאיזה מחיר, מתי).
7. מחירים, תעריפים והחינם – הכול במקום אחד: `lib/energy.js`.

## משתנים (לידיעה בלבד)
ראו `.env.example`. המפתח הסודי של Supabase ומפתח ההתראות הפרטי נשמרים רק ב-Vercel, אף פעם לא בקוד.

## הרצה מקומית (למפתחים)
```bash
npm install
npm run dev
```
בלי קובץ `.env.local` האפליקציה רצה ב**מצב הדגמה**: הכול נשמר בדפדפן, ו"אבא" עונה אוטומטית.
