import { expect, it } from 'vitest';
import data from '../src/content/questions.json';
import {
  advance,
  clueStars,
  hydrate,
  initialProfile,
  makeSession,
  parkRound,
  revealNextClue,
  submit,
  type Profile,
  type Question,
} from '../src/core/quiz';
import { challengeCode, challengeSession, readChallenge } from '../src/core/challenge';
import { C } from '../src/colors';
const bank = data as Question[];
const mysteries = bank.filter((q) => q.clues);
const find = (id: string) => bank.find((q) => q.id === id)!;
const play = () =>
  parkRound(initialProfile(), makeSession(bank, 'mystery', 'starter', [], 'three-clues'));
it('offers thirty distinct mysteries across every level with a short five-player round', () => {
  expect(mysteries.length).toBe(30);
  expect(new Set(mysteries.map((q) => q.answer)).size).toBe(30);
  expect(mysteries.every((q) => q.clues?.length === 3 && q.clues.every((c) => c.length > 15))).toBe(
    true,
  );
  for (const difficulty of ['starter', 'fan', 'expert'] as const) {
    const ids = makeSession(bank, 'mystery', difficulty, [], 'abc').questionIds;
    expect(ids).toHaveLength(5);
    expect(ids.every((id) => find(id).clues)).toBe(true);
  }
});
it('saves each clue, locks the answer, resets the price and calculates stars without speed bonuses', () => {
  let p = play();
  const a = find(p.session!.questionIds[0]);
  const b = find(p.session!.questionIds[1]);
  expect(revealNextClue(p, b)).toBe(p);
  p = revealNextClue(p, a);
  p = hydrate(JSON.stringify(p), bank);
  expect(p.session!.revealed).toBe(2);
  p = submit(p, bank, a.answer, false);
  expect(clueStars(p.session!.answers)).toBe(2);
  expect(revealNextClue(p, a)).toBe(p);
  expect(p.session!.answers[0].hinted).toBe(true);
  p = advance(p);
  expect(p.session!.revealed).toBeUndefined();
  p = advance(submit(p, bank, b.answer, false));
  expect(clueStars(p.session!.answers)).toBe(5);
  const c = find(p.session!.questionIds[2]);
  p = revealNextClue(revealNextClue(p, c), c);
  expect(revealNextClue(p, c)).toBe(p);
  p = advance(submit(p, bank, c.answer, false));
  expect(clueStars(p.session!.answers)).toBe(6);
  p = advance(submit(p, bank, '__skipped__', false));
  p = advance(submit(p, bank, '__timed_out__', false));
  expect(clueStars(p.session!.answers)).toBe(6);
  expect(p.totals).toEqual({ rounds: 1, answered: 5, correct: 3 });
  const code = readChallenge(challengeCode(p.session!, bank)!, bank)!;
  expect(code.score).toBe(3);
  expect(challengeSession(code, 'fan').questionIds).toEqual(p.session!.questionIds);
});
it('returns to an interrupted player puzzle after a completed daily without changing either score', () => {
  let p: Profile = play();
  const a = find(p.session!.questionIds[0]);
  p = revealNextClue(p, a);
  const original = p.session!;
  p = parkRound(p, makeSession(bank, 'mixed', 'fan', [], 'daily-2026-12-13', { daily: true }));
  for (let i = 0; i < 5; i++) p = advance(submit(p, bank, '__skipped__', false));
  p = hydrate(JSON.stringify(p), bank);
  p = parkRound(p, p.paused![0]);
  expect(p.session).toEqual(original);
  expect(p.paused).toEqual([]);
  expect(p.latestDaily?.answers).toHaveLength(5);
  expect(p.history).toHaveLength(1);
});
it('drops stale suspended rounds and refuses fabricated clue counts', () => {
  const p = play();
  expect(() =>
    hydrate(JSON.stringify({ ...p, session: null, paused: [{ ...p.session, revealed: 4 }] }), bank),
  ).toThrow();
  const saved = parkRound(p, makeSession(bank, 'clubs', 'fan', [], 'abc'));
  expect(
    hydrate(
      JSON.stringify(saved),
      bank.filter((q) => !q.clues),
    ).paused,
  ).toEqual([]);
});
it('pairs pictures with stories in Daily Five, with no repeated answers or yesterday’s puzzles', () => {
  let previous: string[] = [];
  for (let date = 1; date <= 28; date++) {
    const ids = makeSession(
      bank,
      'mixed',
      'fan',
      [],
      'daily-2026-12-' + String(date).padStart(2, '0'),
      { daily: true },
    ).questionIds;
    const items = ids.map(find);
    expect(new Set(items.map((q) => q.answer)).size).toBe(5);
    expect(new Set(items.map((q) => q.category)).size).toBe(5);
    expect(items.filter((q) => q.visual || q.clubConnections).length).toBeGreaterThanOrEqual(2);
    expect(
      items.filter((q) => ['clubs', 'players', 'world', 'rules'].includes(q.category)).length,
    ).toBeGreaterThanOrEqual(2);
    expect(ids.every((id) => !previous.includes(id))).toBe(true);
    previous = ids;
  }
});
it('gives every historic final a distinct story', () => {
  const stories = bank.filter((q) => /^(clubs|world|women|euro)-\d{4}$/.test(q.id));
  expect(stories).toHaveLength(73);
  for (const q of stories) {
    expect(q.prompt).not.toMatch(/^Who won the \d+|^Which club won the men’s/);
    expect(q.explanation.length).toBeGreaterThan(40);
    expect(q.explanation).not.toMatch(/current champions/);
  }
});
function luminance(hex: string) {
  const v = hex
    .slice(1)
    .match(/../g)!
    .map((component) => parseInt(component, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722;
}
it('keeps interface text and the action label above 4.5:1', () => {
  for (const [fg, bg] of [
    [C.navy, C.lime],
    [C.ink, C.panel],
    [C.ink, C.bg],
    [C.muted, C.bg],
    [C.muted, C.panel],
    [C.green, C.panel],
    [C.red, C.panel],
    [C.ink, C.line],
    [C.lime, C.bg],
    [C.ink, '#123F36'],
    [C.ink, '#4C252D'],
  ]) {
    const a = luminance(fg),
      b = luminance(bg);
    expect(
      (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      fg + ' on ' + bg,
    ).toBeGreaterThanOrEqual(4.5);
  }
});
