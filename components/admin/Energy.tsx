'use client';
/* ⚡ אנרגיה באזור ההורים: כרטיס בלוח הבקרה + העמוד המלא (/admin/energy) */
import { useEffect, useState } from 'react';
import { api, type Row } from '@/lib/admin';
import { energySummary, buyPack, type EnergySummary } from '@/lib/energyClient';
import { toMin, FREE_BASE, FREE_PER_EXTRA_KID, BONUS, GRACE_MIN, BASE_RATE } from '@/lib/energy.js';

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
  if (s.empty) return s.enforced ? 'הדקות נגמרו – אחרי הפעילות הנוכחית המשחק ייעצר עד שתטעינו' : 'הדקות של השבוע נגמרו (בינתיים לא חוסמים)';
  // "בקצב שלכם" – רק כשיש שימוש אמיתי למדוד (בלי שימוש זו הערכת ברירת מחדל, לא הקצב שלכם)
  const paced = (s as EnergySummary & { paced?: boolean }).paced;
  const pace = !paced || s.daysLeft >= 60 ? '' : ` · בקצב שלכם – לעוד ${s.daysLeft <= 1 ? 'יום אחד בערך' : `כ־${fmt(s.daysLeft)} ימים`}`;
  return `נשארו ${fmt(s.minutes)} דקות למידה${pace}`;
}

/** "מחר" / "היום" / "בעוד 3 ימים" */
const refillWhen = (n: number) => (n <= 0 ? 'היום' : n === 1 ? 'מחר' : `בעוד ${fmt(n)} ימים`);

/** הכרטיס בלוח הבקרה */
export function EnergyCard({ kids }: { kids: Row[] }) {
  const [s] = useEnergy(kids);
  if (!s) return null;   // עוד לא הופעל (או נטען) – לא מציגים כלום
  return <a href="/admin/energy" className={`a-card en-card ${s.empty ? 'a-urgent' : ''}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
    <div className="en-head"><h2>⚡ דקות משחק</h2><span className="en-more">{s.empty || s.low ? 'להטעין ←' : 'פרטים ←'}</span></div>
    <Battery s={s} />
    <div className="en-line"><b>{statusLine(s)}</b></div>
    <div className="a-help">{refillWhen(s.refillIn)} (ביום ראשון) – עוד {fmt(toMin(s.weekly))} דקות חינם{s.paid > 0 ? ` · מתוכן ${fmt(toMin(s.paid))} דקות שטענתם` : ''}</div>
  </a>;
}

const KIND_ICON: Record<string, string> = { grant: '🎁', expire: '⌛', use_learn: '📚', use_play: '🏝️', use_ai: '🎙️', buy: '⚡', buy_ai: '🎙️', grant_ai: '🎁', bonus: '🏆', refund: '↩️', ask: '🙋' };

/** העמוד המלא */
export function EnergyPage({ kids }: { kids: Row[] }) {
  const [s, reload] = useEnergy(kids);
  const [msg, setMsg] = useState<{ at: string; t: string }>({ at: '', t: '' });
  const [busy, setBusy] = useState('');
  if (s === undefined) return <div className="a-card">טוען…</div>;
  if (s === null) return <div className="a-card"><h2>⚡ אנרגיה</h2><p>מערכת האנרגיה עוד לא הופעלה בחשבון הזה. בינתיים הכול פתוח וחינם.</p></div>;
  const nameOf = (id?: string | null) => kids.find(k => k.id === id)?.name;
  const buy = async (id: string, at: string) => {
    setBusy(id); setMsg({ at: '', t: '' });
    const r = await buyPack(id, !s.demo);
    setBusy('');
    if (r.url) { window.location.href = r.url; return; }
    if (r.ok) { setMsg({ at, t: '✅ נטען!' }); reload(); return; }
    if (r.granted) { setMsg({ at, t: '🎁 כרגע זה במתנה! הוספנו לכם את השיעורים עם דיאנה. תודה – נעדכן כשהתשלום ייפתח.' }); reload(); return; }
    if (r.still) { setMsg({ at, t: '🎉 כרגע זה בחינם – ונשארו לכם עוד שיעורים. כשייגמרו, לחצו שוב.' }); return; }
    setMsg({ at, t: r.reason === 'free-now' || r.reason === 'payments-not-connected' ? '🎉 כרגע הכול בחינם! תודה שרציתם לטעון – נעדכן אתכם כשזה ייפתח.' : 'משהו השתבש. נסו שוב עוד רגע.' });
  };
  const Msg = ({ at }: { at: string }) => msg.at === at && msg.t ? <p className="en-msg" role="status">{msg.t}</p> : null;
  const R = s.rates, D = s.diana;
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
        {s.packs.map(p => <button key={p.id} className={`en-pack ${p.best ? 'best' : ''}`} disabled={!!busy} onClick={() => buy(p.id, 'energy')}>
          {p.best && <em>הכי משתלם</em>}
          <b>{fmt(toMin(p.energy))} דקות</b><span>{p.title}</span><small>⚡{fmt(p.energy)} · ₪{(p.price / toMin(p.energy) * 60).toFixed(1)} לשעה</small><strong>₪{p.price}</strong>
        </button>)}
      </div>
      <p className="a-help" style={{ marginTop: 8 }}>⏳ טעינה תקפה עד {dateHe(s.periodEnd)}.</p>
      <button className="en-plan" disabled={!!busy} onClick={() => buy(s.planOffer.id, 'energy')}><b>⭐ {s.planOffer.title} – ₪{s.planOffer.price} לחודש</b><span>{s.planOffer.note}. אפשר לבטל מתי שרוצים.</span><small>להצטרפות למנוי ←</small></button>
      <Msg at="energy" />
    </div>

    {D && <div className="a-card en-diana" id="diana">
      <h2>🎙️ שיעורים עם דיאנה</h2>
      <p className="a-help">מורה AI שמדברת עם הילד בקול. {D.trialLessons} שיעורים ראשונים במתנה, ואחר כך – חבילת שיעורים בתשלום נפרד (לא יורד מהדקות החינמיות ולא מהאנרגיה).</p>
      <div className="en-split">
        <div><b>{fmt(D.min)} דק׳</b><span>נשארו לדיאנה{D.min >= D.lessonMin ? ` (כ־${fmt(Math.floor(D.min / D.lessonMin))} שיעורים)` : ''}</span></div>
        <div><b>₪{D.perLesson.toFixed(2)}</b><span>לשיעור של {D.lessonMin} דקות</span></div>
      </div>
      {D.min < 1 && <p className="en-note a-urgent">🎙️ השיעורים עם דיאנה נגמרו – בחרו חבילה כדי להמשיך.</p>}
      <div className="en-packs">
        {D.packs.map(p => <button key={p.id} className={`en-pack ${p.best ? 'best' : ''}`} disabled={!!busy} onClick={() => buy(p.id, 'diana')}>
          {p.best && <em>הכי נוח</em>}
          <b>{p.lessons} שיעורים</b><span>{p.min} דקות עם דיאנה</span><small>₪{(p.price / p.lessons).toFixed(2)} לשיעור</small><strong>₪{p.price}</strong>
        </button>)}
      </div>
      <p className="a-help" style={{ marginTop: 8 }}>💡 המחיר = מה שהשיעור עולה לנו (קול + בינה מלאכותית) ועוד 35%. משלמים רק על הדקות שדיברו בפועל, עד {D.dailyMin} דקות ביום לילד. לא פג בסוף החודש.</p>
      <Msg at="diana" />
    </div>}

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
        <li><b>יש דברים יקרים יותר ופחות:</b> למידה – הכי משתלם. משחק חופשי באי – פי {R.play.rate / BASE_RATE}.</li>
        <li><b>שיעור חי עם דיאנה – בנפרד:</b> תמיד בתשלום, ביתרה משלו, לפי העלות שלנו + 35%.</li>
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
