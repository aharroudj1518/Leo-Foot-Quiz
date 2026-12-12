// Appends src/content/starter-questions.json to the bank without reordering it:
// challenge codes carry question indexes, so existing questions must keep their positions.
import fs from 'node:fs';
const dir = new URL('../src/content/', import.meta.url);
const read = (name) => JSON.parse(fs.readFileSync(new URL(name, dir), 'utf8'));
const write = (name, value) =>
  fs.writeFileSync(new URL(name, dir), JSON.stringify(value, null, 2) + '\n');
const bank = read('questions.json');
const ids = new Set(bank.map((q) => q.id));
const additions = read('starter-questions.json').filter((q) => !ids.has(q.id));
bank.push(...additions);
write('questions.json', bank);
const editorial = read('editorial-status.json');
editorial.questions = bank.length;
editorial.independentEditorialApproval = false;
editorial.contentUpdatedTo = new Date().toISOString().slice(0, 10);
write('editorial-status.json', editorial);
console.log(`Added ${additions.length} Starter questions; the bank has ${bank.length}.`);
