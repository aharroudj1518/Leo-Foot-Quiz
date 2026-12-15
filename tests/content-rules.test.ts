import { expect, it } from 'vitest';
import data from '../src/content/questions.json';
import excluded from '../src/content/excluded-players.json';
import retiredList from '../src/content/retired-questions.json';
import manifest from '../assets/players/manifest.json';
import { normalize, type Question } from '../src/core/quiz';
const bank = data as Question[];
// Owner, 14 Dec 2026: World is 27 after the women’s football removal; the other topics stay at 30.
it('has enough active free Starter questions in each core topic', () => {
  for (const topic of ['world', 'clubs', 'players', 'rules'])
    expect(
      bank.filter(
        (q) => q.category === topic && q.difficulty === 'starter' && !q.premium && !q.retired,
      ).length,
      topic,
    ).toBeGreaterThanOrEqual(topic === 'world' ? 27 : 30);
});
it('shows no excluded player as a photo or an answer', () => {
  for (const name of (excluded.players as string[]).map(normalize))
    for (const q of bank)
      expect(
        [q.answer, ...q.options, ...(q.aliases ?? []), q.visual?.key ?? ''].map(normalize),
        q.id,
      ).not.toContain(name);
});
it('keeps women’s football out of new rounds without moving any question', () => {
  for (const id of retiredList.ids) expect(bank.find((q) => q.id === id)?.retired, id).toBe(true);
  const names = bank
    .filter((q) => q.category === 'portraits' && retiredList.ids.includes(q.id))
    .map((q) => q.answer);
  expect(names).toHaveLength(26);
  // Their photos are deleted (owner, 15 Dec 2026), so none may come back through the manifest.
  for (const p of manifest) expect(names).not.toContain(p.name);
  for (const q of bank.filter((q) => !q.retired)) {
    const shown = [q.prompt, q.answer, ...q.options, ...(q.clues ?? [])].join(' ');
    expect(shown, q.id).not.toMatch(/women/i);
    for (const name of names) expect(shown.includes(name), q.id + ' ' + name).toBe(false);
  }
  // Friend challenge codes carry bank indexes: these positions must never change.
  expect(bank.findIndex((q) => q.id === 'women-1991')).toBe(22);
  expect(bank.findIndex((q) => q.id === 'mystery-putellas')).toBe(2905);
});
