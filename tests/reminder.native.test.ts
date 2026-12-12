import { beforeEach, expect, it, vi } from 'vitest';
const N = vi.hoisted(() => ({
  cancelScheduledNotificationAsync: vi.fn(),
  setNotificationChannelAsync: vi.fn(),
  getPermissionsAsync: vi.fn(),
  requestPermissionsAsync: vi.fn(),
  scheduleNotificationAsync: vi.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));
const platform = vi.hoisted(() => ({ OS: 'android' }));
vi.mock('react-native', () => ({ Platform: platform }));
vi.mock('expo-notifications', () => N);
beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  platform.OS = 'android';
  N.getPermissionsAsync.mockResolvedValue({ granted: false });
  N.requestPermissionsAsync.mockResolvedValue({ granted: true });
});
it('asks permission, then schedules exactly one repeating local reminder', async () => {
  const { setDailyReminder } = await import('../src/services/reminder');
  expect(await setDailyReminder(true, 'Daily five', 'Ready')).toBe(true);
  expect(N.setNotificationChannelAsync.mock.invocationCallOrder[0]).toBeLessThan(
    N.requestPermissionsAsync.mock.invocationCallOrder[0],
  );
  expect(N.cancelScheduledNotificationAsync).toHaveBeenCalledWith('leoqo-daily-five');
  expect(N.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  expect(N.scheduleNotificationAsync).toHaveBeenCalledWith({
    identifier: 'leoqo-daily-five',
    content: { title: 'Daily five', body: 'Ready' },
    trigger: { type: 'daily', hour: 18, minute: 0, channelId: 'daily-five' },
  });
});
it('does not prompt again once allowed', async () => {
  N.getPermissionsAsync.mockResolvedValue({ granted: true });
  const { setDailyReminder } = await import('../src/services/reminder');
  await setDailyReminder(true, 'a', 'b');
  expect(N.requestPermissionsAsync).not.toHaveBeenCalled();
});
it('reports refusal without scheduling anything', async () => {
  N.requestPermissionsAsync.mockResolvedValue({ granted: false });
  const { setDailyReminder } = await import('../src/services/reminder');
  expect(await setDailyReminder(true, 'a', 'b')).toBe(false);
  expect(N.scheduleNotificationAsync).not.toHaveBeenCalled();
});
it('switching off cancels and never asks for permission', async () => {
  const { setDailyReminder } = await import('../src/services/reminder');
  expect(await setDailyReminder(false, 'a', 'b')).toBe(true);
  expect(N.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(1);
  expect(N.getPermissionsAsync).not.toHaveBeenCalled();
  expect(N.scheduleNotificationAsync).not.toHaveBeenCalled();
});
it('is inert on web', async () => {
  platform.OS = 'web';
  const { setDailyReminder, remindersSupported } = await import('../src/services/reminder');
  expect(remindersSupported).toBe(false);
  expect(await setDailyReminder(true, 'a', 'b')).toBe(false);
  expect(N.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
});
