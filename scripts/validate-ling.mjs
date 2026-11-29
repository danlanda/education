// בודק את שאלות הידע הלשוני (ling) והתיוג של ממדי ההבנה (dim) בעונה. שימוש:
//   node scripts/validate-ling.mjs lib/game/seasons/genghis.js [more files...]
import { pathToFileURL } from 'url';
import path from 'path';

export const LING_TOPICS = ['verb', 'adj', 'noun', 'time', 'pron', 'tense', 'agree', 'plural', 'root', 'syn', 'opp', 'conn', 'punct'];
export const DIMS = ['explicit', 'implicit', 'interpret', 'evaluate'];
const plain = s => String(s).replace(/[֑-ׇ]/g, '');
const norm = s => plain(s).replace(/[^א-ת0-9a-zA-Z]/g, '');
const flat = s => plain(s).replace(/[^א-ת0-9a-zA-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
const NIK = /[ְ-ׇּׁׂ]/g, HEB = /[א-ת]/g;
let bad = 0;
for (const file of process.argv.slice(2)) {
  const mod = await import(pathToFileURL(path.resolve(file)).href);
  const eps = Object.values(mod).find(v => Array.isArray(v) && v[0] && v[0].steps);
  const errs = [];
  for (const ep of eps) {
    const reads = ep.steps.filter(s => s.t === 'read').map(s => flat(s.lines.join(' ')));
    const lings = ep.steps.filter(s => s.ling);
    if (lings.length !== 2) errs.push(`${ep.id}: expected 2 ling steps, found ${lings.length}`);
    if (new Set(lings.map(s => s.ling)).size !== lings.length) errs.push(`${ep.id}: both ling steps have the same topic`);
    ep.steps.forEach((s, i) => {
      const at = `${ep.id} step ${i} (${s.t}${s.ling ? ':' + s.ling : ''})`;
      if (s.dim && !DIMS.includes(s.dim)) errs.push(`${at}: bad dim "${s.dim}"`);
      if (!s.ling) return;
      if (!LING_TOPICS.includes(s.ling)) errs.push(`${at}: unknown topic`);
      if (!['find', 'choice'].includes(s.t)) errs.push(`${at}: ling must be find or choice`);
      if (i === 0 || ep.steps[i - 1].t === 'video') errs.push(`${at}: must come after a read step`);
      for (const [k, v] of [['q', s.q], ['hint', s.hint], ...(s.options || []).map((o, j) => ['opt' + j, o])]) {
        if (typeof v !== 'string' || !v.trim()) { if (k !== 'hint') errs.push(`${at}: empty ${k}`); continue; }
        const h = (v.match(HEB) || []).length, n = (v.match(NIK) || []).length;
        if (h >= 3 && n / h < 0.35) errs.push(`${at}: ${k} missing nikud: "${v.slice(0, 50)}"`);
        if (/\{name\}/.test(v)) errs.push(`${at}: no {name} in ling questions`);
      }
      if (s.t === 'find') {
        if (!s.text || !s.answer) { errs.push(`${at}: find needs text + answer`); return; }
        if (!reads.some(r => r.includes(flat(s.text)))) errs.push(`${at}: text is not copied verbatim from a read page of this episode: "${plain(s.text).slice(0, 60)}"`);
        const hits = s.text.split(/\s+/).filter(w => norm(w) === norm(s.answer)).length;
        if (hits !== 1) errs.push(`${at}: answer "${plain(s.answer)}" must appear exactly once in text (found ${hits})`);
      } else {
        if (!Array.isArray(s.options) || s.options.length < 2 || s.options.length > 4) errs.push(`${at}: choice needs 2-4 options`);
        else if (!(s.answer >= 0 && s.answer < s.options.length)) errs.push(`${at}: bad answer index`);
        if (new Set((s.options || []).map(norm)).size !== (s.options || []).length) errs.push(`${at}: duplicate options`);
      }
    });
  }
  bad += errs.length;
  console.log(`${path.basename(file)}: ${errs.length ? errs.length + ' problems' : 'OK'}`); errs.forEach(e => console.log('  - ' + e));
}
process.exit(bad ? 1 : 0);
