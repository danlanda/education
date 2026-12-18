'use client';
import { pageG as G } from '@/lib/gender.js';
import { useState } from 'react';
import { api, vowelize, fmtTime, type Row } from '@/lib/admin';
import { PAPER, PAPER_REWARD, paperWrites, parseFixWords, photoFromFile } from '@/lib/game/paper.js';

/* 📄 משימת דף: הילד מצייר / כותב על דף אמיתי, ההורה מצלם ומעלה. במשימה עם כתיבה – ההורה רושם
   את המילים שצריך לתקן (בכתיב הנכון), והילד מתקן אותן במשחק לפני שהוא מקבל את הפרס.
   ההעלאה: אירוע paper במסד (התמונה) + settings.paperOk (הסימן למשחק לתת פרס). */
const NIKUD = /[֑-ׇ]/g;
const plain = (s: string) => String(s || '').replace(NIKUD, '');

export default function PaperCard({ s, child, settings, setSettings, papers, reload }: { s: Row; child: Row; settings: Row; setSettings: (s: Row) => void; papers: Row[]; reload: () => void }) {
  const [shot, setShot] = useState<{ img: string; thumb: string } | null>(null);
  const [words, setWords] = useState(''), [note, setNote] = useState('');
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [big, setBig] = useState<Row | null>(null);
  const name = child.name || G('הילד');
  const p = s.paper, task: Row | undefined = p && (PAPER as Row[]).find(x => x.id === p.id);
  const ok = settings.paperOk;
  const sent = !!(p && ok && ok.id === p.id && (ok.at || '') >= (p.atIso || ''));
  const open = task && p.status !== 'done' && p.status !== 'fix' && !sent;
  const writes = paperWrites(task);
  const helperPlain = plain(settings.helperName || 'אבא');
  if (settings.paperTasks === false && !papers.length) return null;

  const pickFile = async (f?: File) => {
    setErr(''); if (!f) return;
    try { setShot(await photoFromFile(f)); } catch { setErr('לא הצלחתי לקרוא את התמונה. נסו שוב.'); }
  };
  const send = async () => {
    if (!shot || !task) return;
    setBusy(true); setErr('');
    try {
      const list = writes ? parseFixWords(words) : [];
      const fix = await Promise.all(list.map(async (w: string) => { const n = await vowelize(w).catch(() => ''); return { w, n: plain(n) === w ? n : '' }; }));
      const nn = note.trim() ? await vowelize(note.trim()).catch(() => '') : '';
      await api().addPaper(child.id, { id: task.id, title: plain(task.title), img: shot.img, thumb: shot.thumb, fix: list, by: 'parent' });
      const next = { ...settings, paperOk: { id: task.id, at: new Date().toISOString(), fix, note: note.trim() || null, note_nikud: nn || null } };
      await api().saveSettings(child.id, next); setSettings(next);
      setShot(null); setWords(''); setNote(''); reload();
    } catch (e) { setErr('ההעלאה נכשלה – בדקו חיבור לאינטרנט ונסו שוב.'); console.warn(e); }
    setBusy(false);
  };

  /** ✔ בקליק אחד, בלי צילום ובלי בדיקת כתיבה */
  const quick = async () => {
    if (!task) return;
    setBusy(true); setErr('');
    try { const next = { ...settings, paperOk: { id: task.id, at: new Date().toISOString(), fix: [], nophoto: true } }; await api().saveSettings(child.id, next); setSettings(next); reload(); }
    catch { setErr('השמירה נכשלה – נסו שוב.'); }
    setBusy(false);
  };
  return (
    <div className="a-card"><h2>📄 משימת דף</h2>
      {settings.paperTasks === false ? <p className="a-help">משימות הדף כבויות בהגדרות.</p>
      : !s.tutorialDone ? <p className="a-help">ייפתח אחרי ההדרכה במשחק. פעם בכמה ימים {name} יקבל משימה לצייר או לכתוב על דף אמיתי – אתם מסתכלים ומאשרים בקליק (צילום לתערוכה – רק אם בא לכם).</p>
      : open ? <>
        <div className="a-row" style={{ alignItems: 'flex-start', gap: 12 }}>
          <span style={{ fontSize: 40, lineHeight: 1 }}>{task.e}</span>
          <div className="a-grow"><b>{plain(task.title)}</b>
            <div>{plain(String(task.text).replace(/\{helper\}/g, helperPlain))}</div>
            {task.parent && <div className="a-help" style={{ marginTop: 4 }}>💡 {task.parent}</div>}
            <div style={{ marginTop: 6 }}>{p.status === 'asked' ? <b style={{ color: '#b25d00' }}>{G`⏳ ${name} סיים ומחכה שתצלמו ותעלו`}</b> : <span className="a-help">{G("עוד לא סיים (אפשר להעלות כבר עכשיו אם הדף מוכן)")}</span>}</div>
          </div></div>
        <div className="a-row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
          {!shot && <button className="a-btn gold" disabled={busy} onClick={quick}>✔ ראיתי – אשר ותן פרס</button>}
          <label className="a-btn light" style={{ display: 'inline-block' }}>📸 {shot ? 'צלמו שוב' : 'לצלם לתערוכה (לא חובה)'}
            <input type="file" accept="image/*" capture="environment" hidden onChange={e => pickFile(e.target.files?.[0])} /></label>
          <span className="a-help">בטלפון – נפתחת המצלמה. במחשב – בוחרים תמונה.</span></div>
        {shot && <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shot.thumb} alt="" style={{ display: 'block', maxWidth: 220, margin: '10px 0', borderRadius: 10, border: '2px solid #eee' }} />
          {writes && <>
            <label className="a-label">✍️ בדיקת הכתיבה: מילים עם שגיאת כתיב – כתבו אותן בכתיב הנכון (מילה בכל שורה, עד 6)</label>
            <textarea className="a-textarea" rows={3} value={words} onChange={e => setWords(e.target.value)} placeholder={'למשל:\nשלום\nהגיבור'} />
            <p className="a-help">{name} יראה כל מילה, היא תתכסה, והוא יכתוב אותה בעצמו. רק אחרי שיתקן את כולן יקבל את הפרס. אם הכול נכון – השאירו ריק.</p>
          </>}
          <label className="a-label">{G("פתק אישי שיופיע לו עם הפרס (לא חובה)")}</label>
          <input className="a-input" value={note} onChange={e => setNote(e.target.value)} placeholder="למשל: איזה ציור מדהים!" />
          <div className="a-row" style={{ marginTop: 10 }}><button className="a-btn gold" disabled={busy} onClick={send}>
            {busy ? 'מעלה…' : `✔ העלה ותן פרס (🎟️ ${PAPER_REWARD.tickets} + ${PAPER_REWARD.coins} מטבעות)`}</button></div>
        </>}
        {err && <p className="a-help" style={{ color: '#c0392b' }}>{err}</p>}
      </> : <p className="a-help">{sent && p?.status !== 'done' ? G`✔ הועלה – ${name} יקבל את הפרס${(ok.fix || []).length ? ' אחרי שיתקן את המילים' : ''} בכניסה הבאה למשחק.`
        : p?.status === 'fix' ? `✍️ ${name} באמצע תיקון המילים – אחרי זה יקבל את הפרס.` : 'אין משימה פתוחה כרגע – הבאה תגיע בעוד כמה ימים.'}</p>}

      {papers.length > 0 && <>
        <h3 style={{ marginTop: 16 }}>🖼️ התערוכה של {name}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 10 }}>{papers.map((e, i) => <figure key={i} style={{ margin: 0, cursor: 'pointer' }} onClick={() => setBig(e)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={e.data?.thumb || e.data?.img} alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 10, border: '2px solid #eee', background: '#fff' }} />
          <figcaption className="a-help">{e.data?.title} · {fmtTime(e.created_at)}{(e.data?.fix || []).length ? <><br />{G("✍️ תיקן:")} {(e.data.fix as string[]).join(', ')}</> : null}</figcaption></figure>)}</div>
      </>}
      {big && <div onClick={() => setBig(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.8)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, cursor: 'zoom-out' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={big.data?.img || big.data?.thumb} alt="" style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: 8, background: '#fff' }} /></div>}
    </div>
  );
}
