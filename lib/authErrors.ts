/* שגיאות של Supabase Auth → הודעה ברורה בעברית (אף פעם לא מציגים להורה את הטקסט הגולמי באנגלית) */
type AuthErr = { message?: string; status?: number; code?: string } | null | undefined;

export function authErrorHe(e: unknown): string {
  const er = (e || {}) as NonNullable<AuthErr>;
  const m = String(er.message || e || '').toLowerCase(), code = String(er.code || ''), st = Number(er.status || 0);
  if (code === 'over_email_send_rate_limit' || m.includes('email rate limit'))
    return 'שלחנו יותר מדי מיילים בזמן קצר, אז השליחה נעצרה לרגע. נסו שוב בעוד כמה דקות (התשובות שמילאתם שמורות).';
  if (m.includes('for security purposes') || m.includes('only request this after'))
    return 'צריך לחכות כחצי דקה לפני ששולחים שוב. נסו שוב עוד רגע.';
  if (st === 429 || code === 'over_request_rate_limit' || m.includes('rate limit') || m.includes('too many'))
    return 'היו יותר מדי ניסיונות בזמן קצר. חכו כמה דקות ונסו שוב.';
  if (code === 'user_already_exists' || code === 'email_exists' || m.includes('already registered') || m.includes('already been registered'))
    return 'האימייל הזה כבר רשום. אפשר להתחבר במקום זה.';
  if (code === 'weak_password' || m.includes('least 6') || m.includes('password should'))
    return 'הסיסמה צריכה להיות לפחות 6 תווים.';
  if (code === 'invalid_credentials' || m.includes('invalid login'))
    return 'האימייל או הסיסמה לא נכונים.';
  if (code === 'email_not_confirmed' || m.includes('email not confirmed'))
    return 'עוד לא אישרתם את המייל. פתחו את המייל ששלחנו ולחצו על הקישור (אפשר לבקש מייל חדש).';
  if (code === 'email_address_invalid' || m.includes('invalid format') || m.includes('invalid email') || m.includes('is invalid'))
    return 'כתובת המייל לא נראית תקינה. בדקו שאין טעות הקלדה.';
  if (code === 'same_password' || m.includes('different from the old'))
    return 'הסיסמה החדשה צריכה להיות שונה מהקודמת.';
  if (m.includes('expired') || m.includes('otp') || code === 'otp_expired')
    return 'הקישור כבר לא בתוקף. בקשו קישור חדש.';
  if (m.includes('failed to fetch') || m.includes('network') || m.includes('load failed'))
    return 'אין חיבור לאינטרנט כרגע. בדקו את החיבור ונסו שוב.';
  if (m.includes('signups not allowed') || m.includes('signup is disabled'))
    return 'ההרשמה סגורה כרגע. נסו שוב מאוחר יותר.';
  return 'משהו השתבש. נסו שוב בעוד רגע.';
}
