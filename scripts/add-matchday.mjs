// Apply after the existing import scripts. Never sort the bank: shared codes contain indexes.
import fs from 'node:fs';
import { validateBank } from '../src/core/quiz.ts';
const dir = new URL('../src/content/', import.meta.url);
const read = (name) => JSON.parse(fs.readFileSync(new URL(name, dir), 'utf8'));
const write = (name, value) =>
  fs.writeFileSync(new URL(name, dir), JSON.stringify(value, null, 2) + '\n');
const bank = read('questions.json');
const byId = new Map(bank.map((q) => [q.id, q]));
const stories = read('finals.json');
for (const [id, { prompt, explanation }] of Object.entries(stories)) {
  const q = byId.get(id);
  if (!q) throw Error('Missing historic question ' + id);
  const [type, year] = id.split('-');
  const article = {
    euro: 'UEFA_Euro_' + year + '_final',
    world:
      year === '1950' ? 'Uruguay_v_Brazil_(1950_FIFA_World_Cup)' : year + '_FIFA_World_Cup_final',
    women: year + '_FIFA_Women%27s_World_Cup_final',
    clubs: year + '_UEFA_Champions_League_final',
  }[type];
  Object.assign(q, { prompt, explanation, source: 'https://en.wikipedia.org/wiki/' + article });
}
const puzzles = read('mystery-players.json');
for (const [i, p] of puzzles.entries()) {
  const portrait = bank.find((q) => q.category === 'portraits' && q.answer === p.name);
  const options = p.choices.map((id) => puzzles.find((other) => other.id === id)?.name ?? id);
  const q = {
    id: 'mystery-' + p.id,
    prompt: 'Who am I?',
    clues: p.clues,
    answer: p.name,
    options: [p.name, ...options],
    aliases: portrait?.aliases ?? [p.name.split(' ').at(-1)],
    ...(portrait?.ambiguousAliases ? { ambiguousAliases: portrait.ambiguousAliases } : {}),
    explanation: p.explanation,
    hint: p.clues[2],
    category: 'players',
    difficulty: ['starter', 'fan', 'expert'][Math.floor(i / 10)],
    source: p.source,
    era: 'Career highlights through 2024',
    premium: false,
  };
  const old = byId.get(q.id);
  if (old) Object.assign(old, q);
  else bank.push(q);
}
const visuals = read('visual-questions.json');
const assets = read('asset-register.json').assets;
const newBadges = read('badge-details.json');
for (const item of newBadges) {
  const key = 'crest-ucl27-' + item.id;
  const asset = assets.find((a) => a.id === key);
  if (!asset) throw Error('Unknown club ' + key);
  const q = {
    id: 'visual-' + key,
    prompt: 'Which club uses this crest?',
    answer: asset.creator,
    options: [],
    explanation: item.explanation,
    hint: item.hint,
    category: 'badges',
    difficulty: 'fan',
    source: asset.licenseEvidence,
    era: 'Club crests',
    premium: false,
    visual: { kind: 'badge', key, description: item.description },
    assetIds: [key],
  };
  const old = visuals.find((x) => x.id === q.id);
  if (old) Object.assign(old, q);
  else visuals.push(q);
  if (!byId.has(q.id)) {
    bank.push(q);
    byId.set(q.id, q);
  }
}
const badges = visuals.filter((q) => q.category === 'badges');
badges.forEach((q, i) => {
  // Each club is a distractor exactly three times, from three different parts of the collection.
  q.options = [0, 5, 11, 17].map((offset) => badges[(i + offset) % badges.length].answer);
});
for (const q of visuals) {
  if (q.category === 'portraits') {
    q.explanation = q.explanation.split(' This archive portrait')[0];
    const puzzle = puzzles.find((p) => p.name === q.answer);
    if (puzzle) {
      q.explanation = puzzle.explanation;
      q.source = puzzle.source;
    }
  }
  if (q.category === 'stadiums') q.explanation = q.explanation.split(' This archive photograph')[0];
  if (q.category === 'badges') q.explanation = q.explanation.split(' This is the club')[0];
  Object.assign(byId.get(q.id), q);
}
for (const q of bank.filter((q) => /^player-\d+$/.test(q.id))) {
  const info = puzzles.find((p) => p.name === q.answer);
  if (info) {
    q.explanation = info.explanation;
    q.source = info.source;
  } else
    q.explanation = q.explanation
      .split(' These are selected')[0]
      .replace(' represents ', ' represented ');
}
// Retire, never delete: shared codes contain indexes. The list is src/content/retired-questions.json.
for (const id of read('retired-questions.json').ids) {
  const q = byId.get(id);
  if (!q) throw Error('Unknown retired question ' + id);
  q.retired = true;
  const visual = visuals.find((v) => v.id === id);
  if (visual) visual.retired = true;
}
const issues = validateBank(bank);
if (issues.length) throw Error(issues.join('\n'));
write('questions.json', bank);
write('visual-questions.json', visuals);
write('editorial-status.json', {
  ...read('editorial-status.json'),
  independentEditorialApproval: false,
  contentUpdatedTo: '2026-12-13',
  questions: bank.length,
});
console.log(
  puzzles.length +
    ' three-clue puzzles and ' +
    Object.keys(stories).length +
    ' finals. ' +
    bank.length +
    ' questions including archived saves.',
);
