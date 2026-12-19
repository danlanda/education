import type { Metadata } from 'next';

/* 404 – דף שלא קיים: באותו סגנון של דף הנחיתה (רקע לילה, לוגו, כפתור זהב), עם דרך חזרה לדף הבית */
export const metadata: Metadata = { title: 'הדף לא נמצא – שומרי הזמן', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="lx" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="lx-nav">
        <div className="lx-in">
          <a href="/" className="lx-logo" aria-label="שומרי הזמן – דף הבית"><img src="/brand/logo-horizontal-ondark.svg" alt="שומרי הזמן" /></a>
        </div>
      </header>
      <main className="lx-final" style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        <div className="lx-in">
          <div style={{ fontSize: 64, lineHeight: 1, marginBottom: 16 }} aria-hidden="true">🧭</div>
          <h1 style={{ fontSize: 'clamp(28px, 6vw, 44px)', color: '#fff' }}>הדף הזה הלך לאיבוד בזמן</h1>
          <p>אולי הקישור ישן, או שהייתה טעות קטנה בכתובת.</p>
          <a href="/" className="lx-btn">לדף הבית ←</a>
          <div style={{ marginTop: 22 }}><a href="/login" className="lx-ghost">כניסת הורים</a></div>
        </div>
      </main>
    </div>
  );
}
