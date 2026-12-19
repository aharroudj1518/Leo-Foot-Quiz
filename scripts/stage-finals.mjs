import fs from 'node:fs';
import { finalsToQuestions } from '../src/core/facts.ts';
import { validateBank } from '../src/core/quiz.ts';
// Staged only: not merged into questions.json (generated, order-sensitive, needs review first).
const dir = new URL('../src/content/', import.meta.url);
const data = JSON.parse(fs.readFileSync(new URL('sources/european-cup-finals.json', dir), 'utf8'));
const qs = finalsToQuestions(data.finals, data.source);
const errors = validateBank(qs);
if (errors.length) throw new Error(errors.join('\n'));
fs.mkdirSync(new URL('staging/', dir), { recursive: true });
fs.writeFileSync(new URL('staging/finals-questions.json', dir), JSON.stringify(qs, null, 2) + '\n');
console.log(qs.length + ' staged questions, unreviewed.');
