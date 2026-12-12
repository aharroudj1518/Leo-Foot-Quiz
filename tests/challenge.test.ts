import { expect, it } from 'vitest';
import data from '../src/content/questions.json';
import {
  advance,
  hydrate,
  initialProfile,
  makeSession,
  Profile,
  Question,
  submit,
} from '../src/core/quiz';
import { challengeCode, challengeSession, readChallenge } from '../src/core/challenge';
const bank = data as Question[];
function play(session: ReturnType<typeof makeSession>, right: number) {
  let p: Profile = { ...initialProfile(), session };
  while (!p.session!.completed) {
    const q = bank.find((q) => q.id === p.session!.questionIds[p.session!.index])!;
    p = advance(submit(p, bank, p.session!.index < right ? q.answer : '__skipped__', false));
  }
  return p;
}
const round = () => play(makeSession(bank, 'mixed', 'fan', [], 'seed-a'), 7);
it('round-trips a finished round into the same questions, order and score', () => {
  const done = round().session!,
    code = challengeCode(done, bank)!;
  expect(code).toMatch(/^[0-9a-z-]+$/);
  expect(code.length).toBeLessThan(60);
  const read = readChallenge(code, bank)!;
  expect(read.ids).toEqual(done.questionIds);
  expect(read.score).toBe(7);
  expect(
    readChallenge('  https://leo-foot-quiz.vercel.app/?c=' + code.toUpperCase() + ' ', bank)?.ids,
  ).toEqual(done.questionIds);
});
it('lets the friend play, keeps the comparison through a restart and allows a rematch code', () => {
  const code = challengeCode(round().session!, bank)!;
  const friend = play(challengeSession(readChallenge(code, bank)!, 'starter'), 3);
  const restored = hydrate(JSON.stringify(friend), bank);
  expect(restored.session?.challenge).toEqual({ score: 7 });
  expect(restored.history.at(-1)?.challenge).toEqual({ score: 7 });
  expect(readChallenge(challengeCode(restored.session!, bank)!, bank)?.score).toBe(3);
});
it('rejects typos, tampered scores and codes from another question bank', () => {
  const code = challengeCode(round().session!, bank)!,
    parts = code.split('-');
  expect(readChallenge('', bank)).toBeNull();
  expect(readChallenge('hello world', bank)).toBeNull();
  expect(readChallenge(['9', ...parts.slice(1)].join('-'), bank)).toBeNull();
  expect(
    readChallenge([parts[0], parts[2], parts[1], ...parts.slice(3)].join('-'), bank),
  ).toBeNull();
  expect(readChallenge(code, [...bank].reverse())).toBeNull();
});
it('never turns daily, family, unfinished or paid-pack rounds into a code, and never opens paid questions from one', () => {
  expect(
    challengeCode(
      play(makeSession(bank, 'mixed', 'fan', [], 'daily-2026-12-01', { daily: true }), 5).session!,
      bank,
    ),
  ).toBeNull();
  expect(
    challengeCode(
      play(makeSession(bank, 'mixed', 'fan', [], 'fam', { family: true }), 5).session!,
      bank,
    ),
  ).toBeNull();
  expect(challengeCode(makeSession(bank, 'mixed', 'fan', [], 'open'), bank)).toBeNull();
  const legends = play(
    makeSession(bank, 'legends', 'fan', [], 'paid', { premium: true }),
    5,
  ).session!;
  expect(legends.questionIds.some((id) => bank.find((q) => q.id === id)!.premium)).toBe(true);
  expect(challengeCode(legends, bank)).toBeNull();
  const free = round().session!,
    paid = bank.findIndex((q) => q.premium);
  const forged = challengeCode(
    { ...free, questionIds: [free.questionIds[0]], index: 0, answers: free.answers.slice(0, 1) },
    bank,
  )!.split('-');
  expect(readChallenge([forged[0], paid.toString(36), forged[2]].join('-'), bank)).toBeNull();
});
it('rejects a saved round whose friend score is impossible', () => {
  const friend = play(
    challengeSession(readChallenge(challengeCode(round().session!, bank)!, bank)!, 'fan'),
    1,
  );
  expect(() =>
    hydrate(
      JSON.stringify({ ...friend, history: [{ ...friend.session, challenge: { score: 99 } }] }),
      bank,
    ),
  ).toThrow();
  expect(() => hydrate(JSON.stringify({ ...friend, reminder: 'yes' }), bank)).toThrow();
});
