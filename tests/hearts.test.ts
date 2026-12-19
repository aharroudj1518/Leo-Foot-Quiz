import { describe, it, expect } from 'vitest';
import data from '../src/content/questions.json';
import {
  correctAnswer,
  HEARTS_MAX,
  heartsState,
  hydrate,
  initialProfile,
  makeSession,
  Question,
  refillHeart,
  submit,
} from '../src/core/quiz';

const bank = data as Question[];

function wrongAnswerFor(q: Question) {
  return q.options.find((o) => !correctAnswer(q, o))!;
}

describe('hearts regen math', () => {
  const t0 = '2026-01-01T00:00:00.000Z';
  it('defaults to full hearts when nothing is stored (legacy saves)', () => {
    expect(heartsState(undefined, t0)).toEqual({ count: HEARTS_MAX, nextRegenAt: null });
  });
  it('regenerates one heart per tick since the stored anchor', () => {
    const hearts = { count: HEARTS_MAX - 2, regenAt: t0 };
    expect(heartsState(hearts, '2026-01-01T00:19:00.000Z').count).toBe(HEARTS_MAX - 2);
    expect(heartsState(hearts, '2026-01-01T00:20:00.000Z').count).toBe(HEARTS_MAX - 1);
    const after40 = heartsState(hearts, '2026-01-01T00:40:00.000Z');
    expect(after40.count).toBe(HEARTS_MAX);
    expect(after40.nextRegenAt).toBeNull();
  });
  it('never regenerates past the maximum', () => {
    expect(heartsState({ count: HEARTS_MAX, regenAt: t0 }, '2099-01-01T00:00:00.000Z')).toEqual({
      count: HEARTS_MAX,
      nextRegenAt: null,
    });
  });
});

describe('refillHeart', () => {
  const t = '2026-01-01T00:00:00.000Z';
  it('clears the stored state once a refill reaches the maximum', () => {
    expect(refillHeart({ count: HEARTS_MAX - 1, regenAt: t }, t)).toBeUndefined();
  });
  it('keeps the pending regen schedule when still below max', () => {
    const next = refillHeart({ count: HEARTS_MAX - 3, regenAt: t }, t);
    expect(next?.count).toBe(HEARTS_MAX - 2);
  });
});

describe('losing and keeping hearts while playing', () => {
  const t = '2026-01-01T00:00:00.000Z';
  it('costs a heart on a wrong answer in a standard round', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'hearts-test-1');
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], wrongAnswerFor(q), false, t);
    expect(next.hearts).toEqual({ count: HEARTS_MAX - 1, regenAt: t });
  });
  it('never costs a heart on the daily round', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'daily-2026-01-01', {
      daily: true,
    });
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], wrongAnswerFor(q), false, t);
    expect(next.hearts).toBeUndefined();
  });
  it('never costs a heart in family mode', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'hearts-test-family', {
      family: true,
    });
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], wrongAnswerFor(q), false, t);
    expect(next.hearts).toBeUndefined();
  });
  it('does not cost a heart on a correct answer', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'hearts-test-2');
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], q.answer, false, t);
    expect(next.hearts).toBeUndefined();
  });
  it('does not cost a heart on a skipped or timed-out question', () => {
    const q = bank.find((q) => !q.premium)!;
    const skipped = {
      ...initialProfile(),
      session: makeSession([q], 'mixed', q.difficulty, [], 'hearts-test-skip'),
    };
    expect(submit(skipped, [q], '__skipped__', false, t).hearts).toBeUndefined();
    const timedOut = {
      ...initialProfile(),
      session: makeSession([q], 'mixed', q.difficulty, [], 'hearts-test-timeout'),
    };
    expect(submit(timedOut, [q], '__timed_out__', false, t).hearts).toBeUndefined();
  });
});

describe('hydrate validates saved hearts', () => {
  it('accepts a profile with no hearts field at all', () => {
    const p = hydrate(JSON.stringify({ ...initialProfile() }), bank);
    expect(p.hearts).toBeUndefined();
  });
  it('rejects a malformed hearts shape', () => {
    const raw = JSON.stringify({ ...initialProfile(), hearts: { count: 'nope' } });
    expect(() => hydrate(raw, bank)).toThrow('Saved hearts could not be read.');
  });
  it('rejects a count above the maximum', () => {
    const raw = JSON.stringify({
      ...initialProfile(),
      hearts: { count: HEARTS_MAX + 1, regenAt: '2026-01-01T00:00:00.000Z' },
    });
    expect(() => hydrate(raw, bank)).toThrow('Saved hearts could not be read.');
  });
});
