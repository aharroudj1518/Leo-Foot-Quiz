import type { Profile, Session } from './quiz';

export function isUtcDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function dailyDate(session: Session | null | undefined): string | null {
  if (!session?.daily || !session.completed || !session.seed.startsWith('daily-')) return null;
  const day = session.seed.slice(6);
  return isUtcDate(day) ? day : null;
}
function dailySessions(profile: Profile) {
  return [
    ...profile.history,
    ...(profile.latestDaily ? [profile.latestDaily] : []),
    ...(profile.session ? [profile.session] : []),
  ].filter((s) => dailyDate(s) !== null);
}
export function completedDailyDates(profile: Profile): string[] {
  return [
    ...new Set([
      ...(profile.dailyCompleted ?? []),
      ...dailySessions(profile).map((s) => dailyDate(s)!),
    ]),
  ]
    .filter(isUtcDate)
    .sort();
}
export function retainDailyProgress(profile: Profile): Profile {
  const latestDaily =
    dailySessions(profile).sort((a, b) => dailyDate(b)!.localeCompare(dailyDate(a)!))[0] ?? null;
  return { ...profile, dailyCompleted: completedDailyDates(profile), latestDaily };
}
export function dailyResult(profile: Profile, day: string): Session | undefined {
  return dailySessions(profile).find((s) => dailyDate(s) === day);
}
function shiftDay(day: string, offset: number) {
  return new Date(Date.parse(day + 'T00:00:00Z') + offset * 86400000).toISOString().slice(0, 10);
}
// Streak freeze: every player starts with one, earns one per 7 days of streak, holds at most one.
// Only the dates a freeze was used on are saved; the rest is derived by replaying the dates.
function replay(profile: Profile, end: string) {
  const done = new Set(completedDailyDates(profile)),
    used = new Set(profile.freezesUsed ?? []);
  let streak = 0,
    freezes = 1;
  for (let day = [...done][0]; day && day <= end; day = shiftDay(day, 1)) {
    if (done.has(day)) {
      if (++streak % 7 === 0) freezes = 1;
    } else if (used.has(day)) freezes = 0;
    else if (day < end) streak = 0; // the last day still has time to be played
  }
  return { streak, freezes, done, used };
}
/** Uses the freeze on the first missed date after the last completed one. Returns the same profile when nothing changes. */
export function spendStreakFreeze(profile: Profile, today: string): Profile {
  if (!isUtcDate(today)) throw new Error('Expected a UTC calendar date');
  const last = completedDailyDates(profile)
    .filter((day) => day < today)
    .pop();
  if (!last) return profile;
  const missed = shiftDay(last, 1);
  if (missed >= today || profile.freezesUsed?.includes(missed) || !replay(profile, last).freezes)
    return profile;
  return { ...profile, freezesUsed: [...(profile.freezesUsed ?? []), missed] };
}
export function dailyCalendar(profile: Profile, today: string) {
  const { streak, freezes, done, used } = replay(spendStreakFreeze(profile, today), today);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = shiftDay(today, i - 6);
    return { day, completed: done.has(day), frozen: used.has(day), today: day === today };
  });
  return { streak, freezes, saved: streak > 0 && used.has(shiftDay(today, -1)), days };
}
