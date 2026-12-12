import { expect, it } from 'vitest';
import data from '../src/content/questions.json';
import {
  advance,
  hydrate,
  initialProfile,
  makeSession,
  Profile,
  Question,
  readProgressFile,
  submit,
} from '../src/core/quiz';
import { dailyCalendar, dailyResult, isUtcDate, spendStreakFreeze } from '../src/core/daily';
import editorial from '../src/content/editorial-status.json';
const bank = data.slice(0, 5) as Question[];
function finish(profile: Profile, seed: string, daily = false) {
  let p = {
    ...profile,
    session: makeSession(bank, 'mixed', 'fan', [], seed, {
      daily,
      revision: bank.map((q) => q.id),
    }),
  };
  while (!p.session?.completed) {
    const q = bank.find((q) => q.id === p.session!.questionIds[p.session!.index])!;
    p = advance(submit(p, bank, q.answer, false)) as typeof p;
  }
  return p;
}
it('retains today’s result when a hundred practice rounds evict it from recent history', () => {
  let p: Profile = finish(initialProfile(), 'daily-2026-09-11', true);
  for (let i = 0; i < 100; i++) p = finish(p, 'practice-' + i);
  expect(p.history).toHaveLength(100);
  expect(p.history.some((s) => s.daily)).toBe(false);
  const restored = hydrate(JSON.stringify(p), bank);
  expect(dailyResult(restored, '2026-09-11')?.answers.filter((a) => a.correct)).toHaveLength(5);
  expect(restored.dailyCompleted).toEqual(['2026-09-11']);
  expect(dailyCalendar(restored, '2026-09-11').streak).toBe(1);
});
it('migrates only completed daily rounds from an older save', () => {
  const finished = finish(initialProfile(), 'daily-2026-09-10', true);
  const { dailyCompleted, latestDaily, ...old } = finished;
  old.session = makeSession(bank, 'mixed', 'fan', [], 'daily-2026-09-11', { daily: true });
  const restored = hydrate(JSON.stringify(old), bank);
  expect(restored.dailyCompleted).toEqual(['2026-09-10']);
  expect(dailyResult(restored, '2026-09-11')).toBeUndefined();
  expect(dailyResult(restored, '2026-09-10')?.completed).toBe(true);
});
it('counts consecutive completed days, gives today time to play, and resets after two missed days', () => {
  const p = {
    ...initialProfile(),
    dailyCompleted: ['2026-08-30', '2026-08-31', '2026-09-01', '2026-09-01', '2026-10-01'],
  };
  expect(dailyCalendar(p, '2026-09-01').streak).toBe(3);
  expect(dailyCalendar(p, '2026-09-02').streak).toBe(3);
  expect(dailyCalendar(p, '2026-09-03').streak).toBe(3);
  expect(dailyCalendar(p, '2026-09-03').saved).toBe(true);
  expect(dailyCalendar(p, '2026-09-04').streak).toBe(0);
  expect(dailyCalendar(p, '2026-09-02').days.filter((d) => d.completed)).toHaveLength(3);
});
it('does not count finishing the same daily challenge twice as two days', () => {
  let p = finish(initialProfile(), 'daily-2026-09-11', true);
  p = finish(p, 'daily-2026-09-11', true);
  expect(p.dailyCompleted).toEqual(['2026-09-11']);
  expect(advance(p)).toBe(p);
});
it('rejects malformed retained data and validates leap-day dates', () => {
  expect(isUtcDate('2026-02-29')).toBe(false);
  expect(isUtcDate('2028-02-29')).toBe(true);
  expect(() =>
    hydrate(JSON.stringify({ ...initialProfile(), dailyCompleted: ['2026-02-30'] }), bank),
  ).toThrow('daily progress');
  expect(() =>
    hydrate(JSON.stringify({ ...initialProfile(), latestDaily: { completed: true } }), bank),
  ).toThrow('daily result');
});
const run = (from: string, n: number) =>
  Array.from({ length: n }, (_, i) =>
    new Date(Date.parse(from + 'T00:00:00Z') + i * 86400000).toISOString().slice(0, 10),
  );
it('starts every player with one streak freeze, including older saves', () => {
  expect(dailyCalendar(initialProfile(), '2026-09-01').freezes).toBe(1);
  const old = { ...initialProfile(), dailyCompleted: ['2026-08-01', '2026-08-20', '2026-08-21'] };
  const restored = hydrate(JSON.stringify(old), bank);
  expect(restored.freezesUsed).toBeUndefined();
  expect(dailyCalendar(restored, '2026-08-22')).toMatchObject({ streak: 2, freezes: 1 });
});
it('uses the freeze on the first missed date, once, and saves which date', () => {
  const p = { ...initialProfile(), dailyCompleted: ['2026-09-01', '2026-09-02'] };
  expect(spendStreakFreeze(p, '2026-09-03')).toBe(p); // yesterday was played
  const spent = spendStreakFreeze(p, '2026-09-04');
  expect(spent.freezesUsed).toEqual(['2026-09-03']);
  expect(spendStreakFreeze(spent, '2026-09-04')).toBe(spent);
  expect(dailyCalendar(spent, '2026-09-04')).toMatchObject({ streak: 2, freezes: 0, saved: true });
  // Playing on keeps the streak; the next missed date has no freeze left.
  const on = { ...spent, dailyCompleted: [...p.dailyCompleted, '2026-09-04'] };
  expect(dailyCalendar(on, '2026-09-04').streak).toBe(3);
  expect(spendStreakFreeze(on, '2026-09-06')).toBe(on);
  expect(dailyCalendar(on, '2026-09-06').streak).toBe(0);
});
it('earns a freeze back at a 7-day streak and never holds more than one', () => {
  const gap = spendStreakFreeze(
    { ...initialProfile(), dailyCompleted: ['2026-09-01'] },
    '2026-09-03',
  );
  const spent = { ...gap, dailyCompleted: ['2026-09-01', ...run('2026-09-03', 5)] };
  expect(dailyCalendar(spent, '2026-09-07')).toMatchObject({ streak: 6, freezes: 0 });
  const seven = { ...spent, dailyCompleted: [...spent.dailyCompleted!, '2026-09-08'] };
  expect(spent.freezesUsed).toEqual(['2026-09-02']);
  expect(dailyCalendar(seven, '2026-09-08')).toMatchObject({ streak: 7, freezes: 1 });
  const fourteen = { ...initialProfile(), dailyCompleted: run('2026-09-01', 14) };
  expect(dailyCalendar(fourteen, '2026-09-14')).toMatchObject({ streak: 14, freezes: 1 });
});
it('rejects a malformed freeze date in a save', () => {
  expect(() =>
    hydrate(JSON.stringify({ ...initialProfile(), freezesUsed: ['yesterday'] }), bank),
  ).toThrow('daily progress');
});
it('round-trips an exported progress file and refuses anything else', () => {
  const p = finish(initialProfile(), 'daily-2026-09-11', true);
  const exported = JSON.stringify(p, null, 2);
  expect(readProgressFile(exported, bank)).toEqual(hydrate(JSON.stringify(p), bank));
  for (const bad of ['', '  ', 'not json', '[]', '{"version":2}', JSON.stringify(p.reports)])
    expect(readProgressFile(bad, bank), bad).toBeNull();
});
it('ships a valid content date', () => {
  expect(isUtcDate(editorial.contentUpdatedTo)).toBe(true);
});
