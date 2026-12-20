import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: false },
  });
  return requested.granted;
}

export async function cancelScheduledNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(scheduled.map(({ identifier }) => Notifications.cancelScheduledNotificationAsync(identifier)));
}

export async function scheduleFastNotifications(
  startedAt: number,
  durationMs: number,
  options: { halfway: boolean; goal: boolean },
  copy: { halfway: string; goal: string },
): Promise<void> {
  if (Platform.OS === 'web') return;
  await cancelScheduledNotifications();
  const moments = [
    options.halfway ? { at: startedAt + durationMs / 2, body: copy.halfway } : null,
    options.goal ? { at: startedAt + durationMs, body: copy.goal } : null,
  ].filter((moment): moment is { at: number; body: string } => moment !== null && moment.at > Date.now());

  await Promise.all(moments.map(({ at, body }) => Notifications.scheduleNotificationAsync({
    content: { title: 'Daywell', body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(at) },
  })));
}

