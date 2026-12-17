'use client';
/* ⚡ אנרגיה באזור ההורים: כרטיס בלוח הבקרה + העמוד המלא (/admin/energy) */
import { useEffect, useState } from 'react';
import { api, type Row } from '@/lib/admin';
import { energySummary, buyPack, type EnergySummary } from '@/lib/energyClient';
import { freeMonthly, FREE_BASE, FREE_PER_EXTRA_KID, BONUS, ENGLISH_PER_DAY } from '@/lib/energy.js';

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
  const cap = Math.max(freeMonthly(s.kids), s.balance, 1);
  const pct = Math.max(0, Math.min(1, s.balance / cap));
  const tone = s.empty ? 'empty' : s.low ? 'low' : 'ok';
  return <div className={`en-bat ${tone} ${big ? 'big' : ''}`} role="img" aria-label={`${fmt(Math.max(0, s.balance))} אנרגיה`}>
    <div className="en-bat-body"><i style={{ width: `${Math.max(pct * 100, s.empty ? 0 : 4)}%` }} /><b>⚡ {fmt(Math.max(0, s.balance))}</b></div><span className="en-bat-tip" />
  </div>;
}

function statusLine(s: EnergySummary) {
  if (s.empty) return s.enforced ? 'האנרגיה נגמרה – יום משחק חדש לא ייפתח עד שתטעינו' : 'האנרגיה של החודש נגמרה (בינתיים לא חוסמים)';
  const d = s.daysLeft >= 60 ? 'יותר מחודשיים' : `כ־${fmt(s.daysLeft)} ימי משחק`;
  return `מספיק ל${d}`;
}

/** הכרטיס בלוח הבקרה */
export function EnergyCard({ kids }: { kids: Row[] }) {
  const [s] = useEnergy(kids);
  if (!s) return null;   // עוד לא הופעל (או נטען) – לא מציגים כלום
  return <a href="/admin/energy" className={`a-card en-card ${s.empty ? 'a-urgent' : ''}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
    <div className="en-head"><h2>⚡ אנרגיה</h2><span className="en-more">{s.empty || s.low ? 'להטעין ←' : 'פרטים ←'}</span></div>
    <Battery s={s} />
    <div className="en-line"><b>{statusLine(s)}</b></div>
    <div className="a-help">עוד {fmt(s.refillIn)} ימים מתמלא מחדש ב־{fmt(freeMonthly(s.kids))}⚡ חינם{s.paid > 0 ? ` · מתוכם ${fmt(s.paid)}⚡ שטענתם (לא פג)` : ''}</div>
  </a>;
}

const KIND_ICON: Record<string, string> = { grant: '🎁', expire: '⌛', day: '🎮', english: '🎙️', free_use: '🎮', free_use_english: '🎙️', buy: '⚡', bonus: '🏆', refund: '↩️', ask: '🙋' };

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
  return <>
    <div className={`a-card ${s.empty ? 'a-urgent' : ''}`}>
      <h2>⚡ האנרגיה של המשפחה</h2>
      <Battery s={s} big />
      <div className="en-line big"><b>{statusLine(s)}</b></div>
      <div className="en-split">
        <div><b>{fmt(Math.max(0, s.free))}⚡</b><span>חינם החודש (מתחדש ב־{dateHe(s.periodEnd)})</span></div>
        <div><b>{fmt(s.paid)}⚡</b><span>שטענתם / בונוסים (לא פג)</span></div>
      </div>
      {!s.enforced && <p className="en-note">🧪 תקופת הרצה: סופרים ומראים, אבל גם אם נגמר – הילדים ממשיכים לשחק. החסימה תופעל רק אחרי חיבור תשלום.</p>}
    </div>

    <div className="a-card">
      <h2>🔋 להטעין</h2>
      <div className="en-packs">
        {s.packs.map(p => <button key={p.id} className={`en-pack ${p.best ? 'best' : ''}`} disabled={!!busy} onClick={() => buy(p.id)}>
          {p.best && <em>הכי משתלם</em>}
          <b>⚡ {fmt(p.energy)}</b><span>{p.title}</span><small>≈ {fmt(p.energy / s.costs.day.cost)} ימי משחק</small><strong>₪{p.price}</strong>
        </button>)}
      </div>
      <div className="en-plan"><b>⭐ {s.planOffer.title} – ₪{s.planOffer.price} לחודש</b><span>{s.planOffer.note}. אפשר לבטל מתי שרוצים.</span><small>(יופעל יחד עם התשלום)</small></div>
      {msg && <p className="en-msg">{msg}</p>}
    </div>

    <div className="a-card">
      <h2>👀 מי השתמש החודש</h2>
      <div className="a-list">{s.usage.map(u => <div key={u.id} className="en-use"><b>{u.name}</b><span>🎮 {u.day} ימי משחק · 🎙️ {u.english} שיעורים</span><em>{fmt(u.day * s.costs.day.cost + u.english * s.costs.english.cost)}⚡</em></div>)}</div>
    </div>

    <div className="a-card">
      <h2>💡 איך זה עובד</h2>
      <ul className="en-how">
        <li><b>כל חודש מקבלים אנרגיה חינם:</b> {fmt(FREE_BASE)}⚡ למשפחה, ועוד {fmt(FREE_PER_EXTRA_KID)}⚡ לכל ילד נוסף. החינמית לא נצברת לחודש הבא.</li>
        <li><b>{s.costs.day.icon} {s.costs.day.label} – {s.costs.day.cost}⚡</b> {s.costs.day.per}. נגבה פעם אחת ביום, רק כשבאמת פתרו משימה.</li>
        <li><b>{s.costs.english.icon} {s.costs.english.label} – {s.costs.english.cost}⚡</b> {s.costs.english.per}. נגבה רק על שיעור שהתקיים (לא אם לא התחבר), ועד {ENGLISH_PER_DAY} שיעורים ביום לילד.</li>
        <li><b>לעולם לא עוצרים באמצע:</b> אם נגמר באמצע היום – ממשיכים עד הסוף. רק למחרת יופיע לילד &quot;הסוללה ריקה&quot;, עם כפתור שמבקש מכם להטעין.</li>
        <li><b>מתנה על התמדה:</b> עמדו ביעד השבועי שקבעתם יחד? +{BONUS.weekGoal}⚡ שלא פגים.</li>
        <li><b>תדעו מראש:</b> כשנשארים כ־3 ימי משחק – תקבלו תזכורת לטלפון.</li>
        <li>מה שטוענים לא פג, ומנוצל רק אחרי החינמית.</li>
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
