// Question review queue for the owner (issue #9). Records verdicts in review-ledger.json.
//   node scripts/review-queue.mjs [sitting]                       show the next sitting of 30 (or sitting N)
//   node scripts/review-queue.mjs approve <id> --reviewer "Name"  record an approval
//   node scripts/review-queue.mjs reject <id> --reviewer "Name" --note "why"
// Order: hand-written questions (every category except squads), Starter, then Fan, then Expert.
import fs from 'node:fs';
import { contentHash } from './release-content.mjs';
const dir = new URL('../src/content/', import.meta.url);
const read = (name) => JSON.parse(fs.readFileSync(new URL(name, dir), 'utf8'));
const bank = read('questions.json');
const ledger = read('review-ledger.json');
const [cmd, id, ...rest] = process.argv.slice(2);
const flag = (name) => {
  const i = rest.indexOf('--' + name);
  return i >= 0 ? rest[i + 1] : undefined;
};
const levels = ['starter', 'fan', 'expert'];
const reviewed = (q) => ledger.questions[q.id]?.contentSha256 === contentHash(q);
if (cmd === 'approve' || cmd === 'reject') {
  const q = bank.find((x) => x.id === id);
  const reviewer = flag('reviewer');
  if (!q) throw new Error('No question with id ' + id);
  if (!reviewer?.trim()) throw new Error('--reviewer "Your name" is required');
  if (cmd === 'reject' && !flag('note')?.trim())
    throw new Error('--note is required when rejecting');
  const today = new Date().toISOString().slice(0, 10);
  const reviewBy = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
  ledger.questions[id] = {
    status: cmd === 'approve' ? 'approved' : 'rejected',
    author: flag('author') ?? 'Leoqo development bank (AI-drafted)',
    reviewer: reviewer.trim(),
    contentSha256: contentHash(q),
    verifiedAt: today,
    reviewBy,
    ...(flag('note') ? { note: flag('note') } : {}),
  };
  fs.writeFileSync(new URL('review-ledger.json', dir), JSON.stringify(ledger, null, 2) + '\n');
  console.log(`${id}: ${ledger.questions[id].status} by ${reviewer.trim()}`);
} else {
  const queue = bank
    .filter((q) => q.category !== 'squads' && !q.retired)
    .sort((a, b) => levels.indexOf(a.difficulty) - levels.indexOf(b.difficulty));
  const todo = queue.filter((q) => !reviewed(q));
  const sitting = Number(cmd) || 1;
  const list = cmd ? queue.slice((sitting - 1) * 30, sitting * 30) : todo.slice(0, 30);
  console.log(
    `${queue.length - todo.length} of ${queue.length} reviewed. Showing ${list.length}.\n`,
  );
  for (const q of list)
    console.log(
      [
        `[${reviewed(q) ? ledger.questions[q.id].status : 'to review'}] ${q.id} · ${q.category} · ${q.difficulty}${q.premium ? ' · pack' : ''}`,
        'Q: ' + q.prompt.replace(/\n+/g, ' '),
        ...(q.clues ?? []).map((clue, i) => 'Clue ' + (i + 1) + ': ' + clue),
        'A: ' + q.answer + (q.aliases?.length ? ` (also: ${q.aliases.join(', ')})` : ''),
        'Options: ' + q.options.join(' | '),
        'Why: ' + q.explanation,
        'Hint: ' + q.hint,
        'Source: ' + q.source,
        '',
      ].join('\n'),
    );
}
