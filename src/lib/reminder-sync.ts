import { Platform } from 'react-native';

import {
  cancelTaskReminder,
  getExactAlarmPermission,
  scheduleTaskReminder,
} from '@/lib/notifications';
import { useTaskStore } from '@/store/taskStore';

/**
 * Re-books future reminders after exact-alarm access changes. Existing Android
 * alarms do not gain exact delivery on their own, so they must be replaced.
 */
export async function syncTaskReminders() {
  if (Platform.OS !== 'android') return;
  if (!(await getExactAlarmPermission())) return;

  const { tasks, updateTask } = useTaskStore.getState();
  const now = Date.now();

  for (const task of tasks) {
    const reminderAt = task.reminderAt;

    if (task.done || reminderAt === undefined || reminderAt <= now) {
      if (task.reminderId) {
        await cancelTaskReminder(task.reminderId);
        updateTask(task.id, { reminderId: undefined });
      }
      continue;
    }

    if (task.reminderId) {
      await cancelTaskReminder(task.reminderId);
    }

    const reminderId = await scheduleTaskReminder({
      title: task.title,
      body: task.notes,
      at: reminderAt,
    });

    updateTask(task.id, { reminderId: reminderId ?? undefined });
  }
}
