'use client';
import { pageG as G } from '@/lib/gender.js';
import type { Row } from '@/lib/admin';
import { challengeProgress, factKey, isFast } from '@/lib/game/times.js';

/* 📊 איפה הוא עומד מול כיתה ג / סוף גן חובה.
   לא ציון ולא השוואה לילדים אחרים: לכל תחום – עוד לא / בדרך / יציב, ומתי בערך זה מצופה.
   הספים הם הערכה שלנו (רוב המספרים הרשמיים לא פורסמו או לא אומתו) – ראו reports/תרגולי אופק ורמת כיתה ג.md */

type Lv = 0 | 1 | 2;
const LV: Record<Lv, [string, string, string]> = { 0: ['עוד לא', '#f2f0f7', '#8a8299'], 1: ['בדרך', '#fff1c2', '#7a5a00'], 2: ['יציב', '#bff0cf', '#11663a'] };
const lvOf = (r?: Row, minN = 6, good = 0.8): Lv => (!r || !r.n || r.n < 3 ? 0 : r.ok / r.n >= good && r.n >= minN ? 2 : r.ok / r.n >= 0.5 ? 1 : 0);
const sum = (rs: (Row | undefined)[]) => rs.reduce((a: { n: number; ok: number }, r) => ({ n: a.n + ((r && r.n) || 0), ok: a.ok + ((r && r.ok) || 0) }), { n: 0, ok: 0 });
const pct = (r?: Row) => (r && r.n ? `${Math.round((r.ok / r.n) * 100)}% · ${r.n}` : '');

function Line({ name, what, lv, when, note }: { name: string; what: string; lv: Lv | null; when: string; note?: string }) {
  const [t, bg, fg] = lv === null ? ['נמדד', '#e7f0ff', '#2363d6'] : LV[lv];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(120px,1.1fr) 2fr auto', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee' }}>
      <span><b style={{ fontSize: 14 }}>{name}</b><div className="a-help" style={{ fontSize: 12 }}>מצופה: {when}</div></span>
      <span style={{ fontSize: 13 }}>{what}{note && <div className="a-help" style={{ fontSize: 12 }}>{note}</div>}</span>
      <span style={{ background: bg, color: fg, fontWeight: 700, fontSize: 13, borderRadius: 10, padding: '4px 10px', whiteSpace: 'nowrap' }}>{t}</span>
    </div>
  );
}

export default function Grade3Card({ s, settings }: { s: Row; settings: Row }) {
  const run: Row = s.g3run || { runs: [], tests: [], best: 0 }, sp: Row = s.g3spell || { g: {} }, tm: Row = s.g3time || {}, mx: Row = s.g3mix || { k: {} }, cd: Row = s.g3card || { done: {} };
  const dim: Row = s.dimStat || {}, T: Row = s.times || { facts: {} }, facts: Row = T.facts || {};
  /* לוח הכפל: 45 התרגילים השונים של 2–10 – אותו מודל כמו באתגר ובכרטיס לוח הכפל */
  const known = challengeProgress(T).known; let fast = 0;
  for (let a = 2; a <= 10; a++) for (let b = a; b <= 10; b++) if (isFast(facts[factKey(a, b)])) fast++;
  const tests: Row[] = run.tests || [], lastT = tests[tests.length - 1], firstT = tests[0];
  const runs: Row[] = run.runs || [], lastR = runs[runs.length - 1];
  const nik = settings.nikud === false ? 'בלי ניקוד' : 'ניקוד מלא';
  const spellAll = sum(Object.values(sp.g || {}) as Row[]);
  const pairs = Object.entries(sp.g || {}).map(([g, r]) => `${g.split('').join('/')} ${pct(r as Row)}`).join(' · ');
  const k = mx.k || {};
  return (
    <div className="a-card"><h2>{G("📊 איפה הוא עומד מול כיתה ג")}</h2>
      <p className="a-help">{G("לכל תחום: עוד לא / בדרך / יציב – לפי מה שהוא עושה במשחק (תשובה נכונה בניסיון ראשון). זה לא ציון ולא השוואה לילדים אחרים. הספים הם הערכה שלנו, לא תקן רשמי של משרד החינוך.")}</p>
      <Line name="🏃 שטף קריאה" lv={tests.length || runs.length ? null : 0} when="נמדד בתחילת השנה ובסופה (מבחן 45 שניות)"
        what={tests.length ? `מבחן 45 שניות: ${lastT.n} מילים נכונות${tests.length > 1 ? ` (בהתחלה: ${firstT.n})` : ''}` : runs.length ? `ריצת קריאה: ${lastR.wcpm} מילים בדקה · שיא ${run.best}` : G('עוד לא קרא בריצת השומר')}
        note="אין עדיין נורמה ארצית רשמית לכיתה ג – מסתכלים על מגמה, לא על מספר אחד." />
      <Line name="🔤 מעבר מניקוד" lv={null} when="בהדרגה, סוף כיתה ג עד כיתה ד" what={`הגדרה עכשיו: ${nik}`} note="מומלץ להשאיר ניקוד מלא כברירת מחדל, ולהוריד רק כשההבנה נשארת גבוהה." />
      <Line name="📖 הבנה – איתור" lv={lvOf(dim.explicit)} when="לאורך השנה" what={pct(dim.explicit) || 'עוד אין מספיק שאלות'} />
      <Line name="🧠 הבנה – הסקה" lv={lvOf(sum([dim.implicit, dim.interpret]))} when="לאורך השנה" what={pct(sum([dim.implicit, dim.interpret])) || 'עוד אין מספיק שאלות'} />
      <Line name="⚖️ הבנה – הערכה" lv={lvOf(dim.evaluate, 4)} when="לאורך השנה (מתחזק בכיתה ד)" what={pct(dim.evaluate) || 'עוד אין מספיק שאלות'} />
      <Line name="🕵️ כתיב: אותיות דומות" lv={lvOf(spellAll, 12, 0.85)} when="כיתות ג–ד" what={pairs || G('עוד לא שיחק בבלש האותיות')} note="ט/ת, כ/ח, ס/שׂ, א/ה/ע, ק/כּ, ב/ו – לפי השורש." />
      <Line name="✖️ לוח הכפל" lv={known >= 40 ? 2 : known >= 10 ? 1 : 0} when="המחצית הראשונה, ובוודאות עד סוף השנה" what={G`יודע ${known}/45 · מהר (עד 4 שניות): ${fast}`} />
      <Line name="🔢 מספרים עד 10,000" lv={lvOf(tm)} when="השליש הראשון של השנה" what={pct(tm) || G('עוד לא שיחק בקו הזמן')} />
      <Line name="📦 חילוק עם שארית" lv={lvOf(k.rem, 4)} when="במהלך השנה" what={pct(k.rem) || 'עוד לא'} />
      <Line name="⏰ שעון ומשך זמן" lv={lvOf(k.clock, 4)} when="במהלך השנה" what={pct(k.clock) || 'עוד לא'} />
      <Line name="🏰 היקף ושטח" lv={lvOf(k.fence, 4)} when="במהלך השנה" what={pct(k.fence) || 'עוד לא'} />
      <Line name="🪙 כסף ועודף" lv={lvOf(k.change, 4)} when="במהלך השנה" what={pct(k.change) || 'עוד לא'} />
      <Line name="🃏 כתיבת טקסט מידע" lv={Object.keys(cd.done || {}).length >= 4 ? 2 : Object.keys(cd.done || {}).length ? 1 : 0} when="כיתות ג–ד" what={`${Object.keys(cd.done || {}).length} כרטיסי גיבור (כותרת, 3 משפטים, מילת קישור)`} />
    </div>
  );
}

/* 🐣 סוף גן חובה: רשימת סימון פשוטה – "עוד לא" / "כבר כן", בלי אדום */
const GAN: [string, string[], string][] = [
  ['🎵 חרוזים', ['rhyme'], 'לזהות מילים שמתחרזות'], ['👏 ספירת הברות', ['clap'], 'כמה חלקים במילה'], ['🤖 חיבור הברות', ['robot'], 'בָּ...נָ...נָה → בננה'],
  ['🔤 הברה פותחת', ['opener'], 'בָּנָנָה מתחילה ב־בָּ'], ['👂 צליל פותח', ['starts', 'first'], 'מה שומעים בהתחלה'], ['🔚 צליל סוגר', ['ends'], 'מה שומעים בסוף'],
  ['🔢 ספירת חפצים', ['count', 'feed'], 'עד 20'], ['🎲 ספרות וכמויות', ['dice', 'hop'], 'ספרות 0–10, קובייה'], ['⚖️ יותר ופחות', ['more', 'compare'], 'להשוות קבוצות'], ['🔺 צורות', ['shapes'], 'עיגול, ריבוע, משולש, מלבן'],
];
export function GanReadyCard({ s }: { s: Row }) {
  const kd: Row = s.kd || {}, gs: Row = kd.gs || {}, letters: string[] = kd.letters || [], stat: Row = kd.stat || {};
  const yes = (names: string[]) => { const w: number[] = names.flatMap(n => gs[n] || []); if (!w.length) return null; return w.length >= 5 && w.reduce((a, b) => a + b, 0) / w.length >= 0.7; };
  const knownL = letters.filter(l => { const w: number[] = (stat[l] || {}).win || []; return w.length >= 3 && w.reduce((a, b) => a + b, 0) / w.length >= 0.7; });
  return (
    <div className="a-card"><h2>🐣 לקראת כיתה א׳</h2>
      <p className="a-help">{G("מה מצופה בסוף גן חובה, לפי משרד החינוך: שמיעת צלילים והברות, הכרת אותיות (בלי מספר יעד), ספירה וכמויות. לא מלמדים קריאה פורמלית בגן – ולכן אין כאן \"נכשל\".")}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 8 }}>
        {GAN.map(([n, g, sub]) => { const v = yes(g); return (
          <div key={n} style={{ border: '1px solid #eee', borderRadius: 12, padding: '8px 10px', background: v ? '#e9fbef' : '#faf9fc' }}>
            <b style={{ fontSize: 14 }}>{n}</b> <span style={{ float: 'left', fontWeight: 700, color: v ? '#11663a' : '#8a8299' }}>{v ? '✔ כבר כן' : v === null ? G('עוד לא ניסה') : 'עוד לא'}</span>
            <div className="a-help" style={{ fontSize: 12 }}>{sub}</div></div>); })}
      </div>
      <div className="a-msg" style={{ background: '#eef7ff', marginTop: 10 }}>{G("🔠 אותיות שהוא כבר מכיר:")} {knownL.length ? knownL.join(' ') : 'עוד לא'}{letters.length > knownL.length ? ` · בתרגול: ${letters.filter(l => !knownL.includes(l)).join(' ')}` : ''}</div>
    </div>
  );
}
