import { expect, it } from 'vitest';
import data from '../src/content/questions.json';
import excluded from '../src/content/excluded-players.json';
import { normalize, type Question } from '../src/core/quiz';
const bank = data as Question[];
it('has at least 30 active free Starter questions in each core topic', () => {
  for (const topic of ['world', 'clubs', 'players', 'rules'])
    expect(
      bank.filter(
        (q) => q.category === topic && q.difficulty === 'starter' && !q.premium && !q.retired,
      ).length,
      topic,
    ).toBeGreaterThanOrEqual(30);
});
it('shows no excluded player as a photo or an answer', () => {
  for (const name of (excluded.players as string[]).map(normalize))
    for (const q of bank)
      expect(
        [q.answer, ...q.options, ...(q.aliases ?? []), q.visual?.key ?? ''].map(normalize),
        q.id,
      ).not.toContain(name);
});
