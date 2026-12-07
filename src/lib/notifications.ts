import { Platform } from 'react-native';

type NotificationsModule = typeof import('expo-notifications');

const CHANNEL_ID = 'task-reminders';

let modulePromise: Promise<NotificationsModule> | null = null;
let configured = false;

/** Local reminders are not available on web. */
export function notificationsSupported() {
  return Platform.OS !== 'web';
}

async function getNotifications(): Promise<NotificationsModule | null> {
  if (!notificationsSupported()) return null;
  modulePromise ??= import('expo-notifications');
  try {
    return await modulePromise;
  } catch {
    return null;
  }
}

async function ensureAndroidChannel(Notifications: NotificationsModule) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Task reminders',
    importance: Notifications.AndroidImportance.HIGH,
  });
}

/** Wire the foreground handler and Android channel. Call once from the root layout. */
export async function configureNotifications() {
  if (configured) return;
  const Notifications = await getNotifications();
  if (!Notifications) return;

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    await ensureAndroidChannel(Notifications);
    configured = true;
  } catch {
    // Leave `configured` false so a later mount can retry.
  }
}

export async function ensureReminderPermission() {
  const Notifications = await getNotifications();
  if (!Notifications) return false;

  try {
    await ensureAndroidChannel(Notifications);
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return true;
    if (!existing.canAskAgain) return false;

    const requested = await Notifications.requestPermissionsAsync();
    return (
      requested.granted ||
      requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    );
  } catch {
    return false;
  }
}

/**
 * Android 14+ denies exact alarms by default. Without this special access,
 * notifications are scheduled as best-effort and Android can batch/delay them.
 */
export async function getExactAlarmPermission() {
  const Notifications = await getNotifications();
  if (!Notifications || Platform.OS !== 'android') return true;

  try {
    const permission = await Notifications.getExactAlarmPermissionsAsync();
    return permission.granted;
  } catch {
    return false;
  }
}

/** Opens the Android "Alarms & reminders" settings screen. */
export async function requestExactAlarmPermission() {
  const Notifications = await getNotifications();
  if (!Notifications || Platform.OS !== 'android') return true;

  try {
    const permission = await Notifications.requestExactAlarmPermissionsAsync();
    return permission.granted;
  } catch {
    return false;
  }
}

type ScheduleReminderInput = {
  title: string;
  body?: string;
  at: number;
};

/** Schedules a one-off local reminder and returns its notification id. */
export async function scheduleTaskReminder({ title, body, at }: ScheduleReminderInput) {
  const Notifications = await getNotifications();
  if (!Notifications) return null;
  if (at <= Date.now()) return null;

  try {
    await ensureAndroidChannel(Notifications);
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body: body || 'Task reminder',
        sound: true,
        data: { url: '/tasks' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(at),
        channelId: CHANNEL_ID,
        // Best-effort uses an exact alarm once the user grants SCHEDULE_EXACT_ALARM.
        delivery: 'bestEffort',
      },
    });
  } catch {
    return null;
  }
}

export async function cancelTaskReminder(identifier?: string) {
  if (!identifier) return;
  const Notifications = await getNotifications();
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch {
    // The reminder may already have fired or been cancelled.
  }
}
