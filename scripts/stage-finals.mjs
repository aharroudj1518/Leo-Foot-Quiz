import fs from 'node:fs';
import { finalsToQuestions, worldCupToQuestions } from '../src/core/facts.ts';
import { validateBank } from '../src/core/quiz.ts';
// Staged only: not merged into questions.json (generated, order-sensitive, needs review first).
const dir = new URL('../src/content/', import.meta.url);
const read = (f) => JSON.parse(fs.readFileSync(new URL('sources/' + f, dir), 'utf8'));
const cl = read('european-cup-finals.json'),
  wc = read('world-cup-finals.json');
const qs = [
  ...finalsToQuestions(cl.finals, cl.source),
  ...worldCupToQuestions(wc.finals, wc.source),
];
const errors = validateBank(qs);
if (errors.length) throw new Error(errors.join('\n'));
fs.mkdirSync(new URL('staging/', dir), { recursive: true });
fs.writeFileSync(new URL('staging/finals-questions.json', dir), JSON.stringify(qs, null, 2) + '\n');
console.log(qs.length + ' staged questions, unreviewed.');
