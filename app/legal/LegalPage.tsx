/* 📜 עמוד משפטי (פרטיות / תנאי שימוש) – עמוד קריאה פשוט, פתוח לכולם, בלי התחברות */
import '../legal.css';

export const LEGAL_UPDATED = '18.12.2026';
/** כתובת לפניות – מגיעה מהגדרות האתר (NEXT_PUBLIC_CONTACT_EMAIL). כל עוד לא הוגדרה – מפנים לאזור ההורים */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || '';

export function Contact() {
  return CONTACT_EMAIL
    ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    : <span>כתובת המייל לפניות תתפרסם כאן בקרוב</span>;
}

export default function LegalPage({ title, children, other }: { title: string; children: React.ReactNode; other: { href: string; label: string } }) {
  return (
    <div className="lg">
      <div className="lg-wrap">
        <div className="lg-top"><a href="/" aria-label="שומרי הזמן – לדף הבית"><img src="/brand/logo-horizontal-light.svg" alt="שומרי הזמן" style={{ height: 40, width: 'auto', display: 'block' }} /></a><a href={other.href}>{other.label}</a></div>
        <article className="lg-doc">
          <h1>{title}</h1>
          <p className="lg-date">עודכן לאחרונה: {LEGAL_UPDATED}</p>
          {children}
          <p className="lg-contact">יש שאלה? פנו אלינו: <Contact /></p>
        </article>
      </div>
    </div>
  );
}
