import { describe, it, expect } from 'vitest';
import data from '../src/content/questions.json';
import {
  correctAnswer,
  STAMINA_MAX,
  staminaState,
  hydrate,
  initialProfile,
  makeSession,
  Question,
  refillStamina,
  submit,
} from '../src/core/quiz';

const bank = data as Question[];

function wrongAnswerFor(q: Question) {
  return q.options.find((o) => !correctAnswer(q, o))!;
}

describe('stamina regen math', () => {
  const t0 = '2026-01-01T00:00:00.000Z';
  it('defaults to full stamina when nothing is stored (legacy saves)', () => {
    expect(staminaState(undefined, t0)).toEqual({ count: STAMINA_MAX, nextRegenAt: null });
  });
  it('regenerates one stamina point per tick since the stored anchor', () => {
    const stamina = { count: STAMINA_MAX - 2, regenAt: t0 };
    expect(staminaState(stamina, '2026-01-01T00:19:00.000Z').count).toBe(STAMINA_MAX - 2);
    expect(staminaState(stamina, '2026-01-01T00:20:00.000Z').count).toBe(STAMINA_MAX - 1);
    const after40 = staminaState(stamina, '2026-01-01T00:40:00.000Z');
    expect(after40.count).toBe(STAMINA_MAX);
    expect(after40.nextRegenAt).toBeNull();
  });
  it('never regenerates past the maximum', () => {
    expect(staminaState({ count: STAMINA_MAX, regenAt: t0 }, '2099-01-01T00:00:00.000Z')).toEqual({
      count: STAMINA_MAX,
      nextRegenAt: null,
    });
  });
});

describe('refillStamina', () => {
  const t = '2026-01-01T00:00:00.000Z';
  it('clears the stored state once a refill reaches the maximum', () => {
    expect(refillStamina({ count: STAMINA_MAX - 1, regenAt: t }, t)).toBeUndefined();
  });
  it('keeps the pending regen schedule when still below max', () => {
    const next = refillStamina({ count: STAMINA_MAX - 3, regenAt: t }, t);
    expect(next?.count).toBe(STAMINA_MAX - 2);
  });
});

describe('losing and keeping stamina while playing', () => {
  const t = '2026-01-01T00:00:00.000Z';
  it('costs a stamina point on a wrong answer in a standard round', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'stamina-test-1');
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], wrongAnswerFor(q), false, t);
    expect(next.stamina).toEqual({ count: STAMINA_MAX - 1, regenAt: t });
  });
  it('never costs a stamina point on the daily round', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'daily-2026-01-01', {
      daily: true,
    });
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], wrongAnswerFor(q), false, t);
    expect(next.stamina).toBeUndefined();
  });
  it('never costs a stamina point in family mode', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'stamina-test-family', {
      family: true,
    });
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], wrongAnswerFor(q), false, t);
    expect(next.stamina).toBeUndefined();
  });
  it('does not cost a stamina point on a correct answer', () => {
    const q = bank.find((q) => !q.premium)!;
    const session = makeSession([q], 'mixed', q.difficulty, [], 'stamina-test-2');
    const profile = { ...initialProfile(), session };
    const next = submit(profile, [q], q.answer, false, t);
    expect(next.stamina).toBeUndefined();
  });
  it('does not cost a stamina point on a skipped or timed-out question', () => {
    const q = bank.find((q) => !q.premium)!;
    const skipped = {
      ...initialProfile(),
      session: makeSession([q], 'mixed', q.difficulty, [], 'stamina-test-skip'),
    };
    expect(submit(skipped, [q], '__skipped__', false, t).stamina).toBeUndefined();
    const timedOut = {
      ...initialProfile(),
      session: makeSession([q], 'mixed', q.difficulty, [], 'stamina-test-timeout'),
    };
    expect(submit(timedOut, [q], '__timed_out__', false, t).stamina).toBeUndefined();
  });
});

describe('hydrate validates saved stamina', () => {
  it('accepts a profile with no stamina field at all', () => {
    const p = hydrate(JSON.stringify({ ...initialProfile() }), bank);
    expect(p.stamina).toBeUndefined();
  });
  it('rejects a malformed stamina shape', () => {
    const raw = JSON.stringify({ ...initialProfile(), stamina: { count: 'nope' } });
    expect(() => hydrate(raw, bank)).toThrow('Saved stamina could not be read.');
  });
  it('rejects a count above the maximum', () => {
    const raw = JSON.stringify({
      ...initialProfile(),
      stamina: { count: STAMINA_MAX + 1, regenAt: '2026-01-01T00:00:00.000Z' },
    });
    expect(() => hydrate(raw, bank)).toThrow('Saved stamina could not be read.');
  });
});
