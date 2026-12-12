import { Platform } from 'react-native';
const ID = 'leoqo-daily-five',
  CHANNEL = 'daily-five';
export const REMINDER_HOUR = 18;
export const remindersSupported = Platform.OS !== 'web';
/**
 * Turns the local daily reminder on or off. Resolves false when it could not be switched on
 * (permission refused or unsupported). Nothing is sent to a server: no push token is requested.
 */
// ponytail: one repeating local notification at a fixed hour; it also fires on days already played.
// Reschedule per day (or add an hour picker) if players find that noisy.
export async function setDailyReminder(on: boolean, title: string, body: string): Promise<boolean> {
  if (!remindersSupported) return false;
  const N = await import('expo-notifications');
  await N.cancelScheduledNotificationAsync(ID);
  if (!on) return true;
  // Android 13+ only shows its permission prompt once a channel exists.
  if (Platform.OS === 'android')
    await N.setNotificationChannelAsync(CHANNEL, {
      name: title,
      importance: N.AndroidImportance.DEFAULT,
    });
  const current = await N.getPermissionsAsync();
  if (!current.granted && !(await N.requestPermissionsAsync()).granted) return false;
  await N.scheduleNotificationAsync({
    identifier: ID,
    content: { title, body },
    trigger: {
      type: N.SchedulableTriggerInputTypes.DAILY,
      hour: REMINDER_HOUR,
      minute: 0,
      channelId: CHANNEL,
    },
  });
  return true;
}
