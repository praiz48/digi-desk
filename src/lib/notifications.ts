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
