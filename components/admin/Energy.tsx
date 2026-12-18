'use client';
/* ⚡ אנרגיה באזור ההורים: כרטיס בלוח הבקרה + העמוד המלא (/admin/energy) */
import { useEffect, useState } from 'react';
import { api, type Row } from '@/lib/admin';
import { energySummary, buyPack, type EnergySummary } from '@/lib/energyClient';
import { toMin, FREE_BASE, FREE_PER_EXTRA_KID, BONUS, AI_MIN_PER_DAY, GRACE_MIN, BASE_RATE } from '@/lib/energy.js';

const fmt = (n: number) => Math.round(n).toLocaleString('he-IL');
const dateHe = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });

export function useEnergy(kids: Row[]) {
  const [s, setS] = useState<EnergySummary | null | undefined>(undefined);
  const reload = () => energySummary(!api().demo, kids).then(setS);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, [kids.map(k => k.id).join(',')]);
  return [s, reload] as const;
}

export function Battery({ s, big }: { s: EnergySummary; big?: boolean }) {
  const cap = Math.max(s.weekly, s.balance, 1);
  const pct = Math.max(0, Math.min(1, s.balance / cap));
  const tone = s.empty ? 'empty' : s.low ? 'low' : 'ok';
  return <div className={`en-bat ${tone} ${big ? 'big' : ''}`} role="img" aria-label={`${fmt(s.minutes)} דקות`}>
    <div className="en-bat-body"><i style={{ width: `${Math.max(pct * 100, s.empty ? 0 : 4)}%` }} /><b>{fmt(s.minutes)} דקות <small>· ⚡{fmt(Math.max(0, s.balance))}</small></b></div><span className="en-bat-tip" />
  </div>;
}

function statusLine(s: EnergySummary) {
  if (s.empty) return s.enforced ? 'הדקות נגמרו – אחרי הפעילות הנוכחית המשחק ייעצר עד שתטעינו' : 'הדקות של החודש נגמרו (בינתיים לא חוסמים)';
  const pace = s.daysLeft >= 60 ? '' : ` · בקצב שלכם – לעוד כ־${fmt(s.daysLeft)} ימים`;
  return `נשארו ${fmt(s.minutes)} דקות למידה${pace}`;
}

/** הכרטיס בלוח הבקרה */
export function EnergyCard({ kids }: { kids: Row[] }) {
  const [s] = useEnergy(kids);
  if (!s) return null;   // עוד לא הופעל (או נטען) – לא מציגים כלום
  return <a href="/admin/energy" className={`a-card en-card ${s.empty ? 'a-urgent' : ''}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
    <div className="en-head"><h2>⚡ דקות משחק</h2><span className="en-more">{s.empty || s.low ? 'להטעין ←' : 'פרטים ←'}</span></div>
    <Battery s={s} />
    <div className="en-line"><b>{statusLine(s)}</b></div>
    <div className="a-help">בעוד {fmt(s.refillIn)} ימים (ביום ראשון) – עוד {fmt(toMin(s.weekly))} דקות חינם{s.paid > 0 ? ` · מתוכן ${fmt(toMin(s.paid))} דקות שטענתם` : ''}</div>
  </a>;
}

const KIND_ICON: Record<string, string> = { grant: '🎁', expire: '⌛', use_learn: '📚', use_play: '🏝️', use_ai: '🎙️', buy: '⚡', bonus: '🏆', refund: '↩️', ask: '🙋' };

/** העמוד המלא */
export function EnergyPage({ kids }: { kids: Row[] }) {
  const [s, reload] = useEnergy(kids);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');
  if (s === undefined) return <div className="a-card">טוען…</div>;
  if (s === null) return <div className="a-card"><h2>⚡ אנרגיה</h2><p>מערכת האנרגיה עוד לא הופעלה בחשבון הזה. בינתיים הכול פתוח וחינם.</p></div>;
  const nameOf = (id?: string | null) => kids.find(k => k.id === id)?.name;
  const buy = async (id: string) => {
    setBusy(id); setMsg('');
    const r = await buyPack(id, !s.demo);
    setBusy('');
    if (r.url) { window.location.href = r.url; return; }
    if (r.ok) { setMsg('✅ נטען! (בהדגמה זה מיידי ובלי תשלום)'); reload(); return; }
    setMsg(r.reason === 'payments-not-connected' ? '💳 התשלום עוד לא מחובר. בינתיים אין צורך לטעון – שום דבר לא נחסם.' : 'משהו השתבש. נסו שוב עוד רגע.');
  };
  const R = s.rates;
  return <>
    <div className={`a-card ${s.empty ? 'a-urgent' : ''}`}>
      <h2>⚡ הדקות של המשפחה</h2>
      <Battery s={s} big />
      <div className="en-line big"><b>{statusLine(s)}</b></div>
      <div className="en-split">
        <div><b>{fmt(toMin(Math.max(0, s.free)))} דק׳</b><span>חינם השבוע</span></div>
        <div><b>{fmt(toMin(s.paid))} דק׳</b><span>שטענתם / בונוסים</span></div>
      </div>
      <p className="a-help">🔄 כל יום ראשון מתחדשות {fmt(toMin(s.weekly))} דקות חינם (מה שלא נוצל – לא עובר). מה שטענתם תקף עד {dateHe(s.periodEnd)}.</p>
      {!s.enforced && <p className="en-note">🧪 תקופת הרצה: סופרים ומראים, אבל גם אם נגמר – הילדים ממשיכים לשחק. החסימה תופעל רק אחרי חיבור תשלום.</p>}
    </div>

    <div className="a-card">
      <h2>💸 כמה עולה דקה</h2>
      <div className="en-rates">{(Object.keys(R) as (keyof typeof R)[]).map(k => <div key={k} className={`en-rate ${k}`}>
        <span className="en-rate-ic">{R[k].icon}</span>
        <div><b>{R[k].label}</b><small>{R[k].per}</small></div>
        <em>{R[k].rate}⚡<small>לדקה{R[k].rate !== BASE_RATE ? ` · פי ${R[k].rate / BASE_RATE}` : ''}</small></em>
      </div>)}</div>
      <p className="a-help" style={{ marginTop: 10 }}>&quot;דקה&quot; בכל המסכים = דקת למידה ({BASE_RATE}⚡). תפריטים, הגדרות ומסך שעומד בלי מגע – לא נספרים.</p>
    </div>

    <div className="a-card">
      <h2>🔋 להטעין</h2>
      <div className="en-packs">
        {s.packs.map(p => <button key={p.id} className={`en-pack ${p.best ? 'best' : ''}`} disabled={!!busy} onClick={() => buy(p.id)}>
          {p.best && <em>הכי משתלם</em>}
          <b>{fmt(toMin(p.energy))} דקות</b><span>{p.title}</span><small>⚡{fmt(p.energy)} · ₪{(p.price / toMin(p.energy) * 60).toFixed(1)} לשעה</small><strong>₪{p.price}</strong>
        </button>)}
      </div>
      <p className="a-help" style={{ marginTop: 8 }}>⏳ טעינה תקפה עד {dateHe(s.periodEnd)}.</p>
      <div className="en-plan"><b>⭐ {s.planOffer.title} – ₪{s.planOffer.price} לחודש</b><span>{s.planOffer.note}. אפשר לבטל מתי שרוצים.</span><small>(יופעל יחד עם התשלום)</small></div>
      {msg && <p className="en-msg">{msg}</p>}
    </div>

    <div className="a-card">
      <h2>👀 מי השתמש החודש</h2>
      <div className="a-list">{s.usage.map(u => <div key={u.id} className="en-use"><b>{u.name}</b>
        <span>📚 {u.learn} דק׳ · 🏝️ {u.play} דק׳{u.ai ? ` · 🎙️ ${u.ai} דק׳` : ''}</span><em>{fmt(toMin(u.energy))} דק׳ ⚡</em></div>)}</div>
    </div>

    <div className="a-card">
      <h2>💡 איך זה עובד</h2>
      <ul className="en-how">
        <li><b>כל שבוע {fmt(toMin(FREE_BASE))} דקות חינם</b>{FREE_PER_EXTRA_KID ? `, ועוד ${fmt(toMin(FREE_PER_EXTRA_KID))} לכל ילד נוסף` : ' למשפחה'}.</li>
        <li><b>שום דבר לא נצבר:</b> החינם מתחדש כל יום ראשון, ומה שלא נוצל לא עובר. מה שטענתם ובונוסים – תקפים עד סוף החודש שלכם.</li>
        <li><b>משלמים רק על זמן פעיל:</b> כשהמסך פתוח והילד משחק, מקשיב או מדבר. מסך שעומד בצד – לא נספר.</li>
        <li><b>יש דברים יקרים יותר ופחות:</b> למידה – הכי משתלם. משחק חופשי באי – פי {R.play.rate / BASE_RATE}. שיעור חי עם דיאנה (מורה AI) – פי {R.ai.rate / BASE_RATE}, ועד {AI_MIN_PER_DAY} דקות ביום לילד.</li>
        <li><b>לא חותכים באמצע:</b> נגמר באמצע? מסיימים את מה שהתחילו (עד {GRACE_MIN} דקות), ורק אז מופיע לילד &quot;הסוללה ריקה&quot; – עם כפתור שמבקש מכם להטעין.</li>
        <li><b>מתנה על התמדה:</b> עמדו ביעד השבועי שקבעתם יחד? +{fmt(toMin(BONUS.weekGoal))} דקות.</li>
        <li><b>תדעו מראש:</b> כשנשארות כ־20 דקות – תקבלו תזכורת לטלפון.</li>
        <li>מה שטוענים מנוצל רק אחרי החינמי.</li>
      </ul>
    </div>

    {s.history.length > 0 && <div className="a-card">
      <h2>🧾 מה קרה החודש</h2>
      <div className="en-hist">{s.history.map((h, i) => <div key={i}>
        <span>{KIND_ICON[h.kind] || '•'}</span>
        <b>{h.note}{h.child_id && nameOf(h.child_id) && !h.note.includes(nameOf(h.child_id)!) ? ` · ${nameOf(h.child_id)}` : ''}</b>
        <em className={h.delta > 0 ? 'plus' : h.delta < 0 ? 'minus' : ''}>{h.delta > 0 ? '+' : ''}{h.delta ? fmt(h.delta) + '⚡' : ''}</em>
        <small>{new Date(h.created_at).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })}</small>
      </div>)}</div>
    </div>}
  </>;
}
