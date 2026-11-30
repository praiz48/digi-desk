import { useCallback } from 'react';

import { cancelTaskReminder } from '@/lib/notifications';
import { useTaskStore } from '@/store/taskStore';

/**
 * Task store actions with the notification side effects attached:
 * completing or deleting a task cancels its scheduled reminder.
 */
export function useTaskActions() {
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const updateTask = useTaskStore((state) => state.updateTask);

  const toggle = useCallback(
    (id: string) => {
      const task = useTaskStore.getState().tasks.find((item) => item.id === id);
      if (!task) return;

      if (!task.done && task.reminderId) {
        void cancelTaskReminder(task.reminderId);
        updateTask(id, { reminderId: undefined });
      }
      toggleTask(id);
    },
    [toggleTask, updateTask]
  );

  const remove = useCallback(
    (id: string) => {
      const task = useTaskStore.getState().tasks.find((item) => item.id === id);
      void cancelTaskReminder(task?.reminderId);
      deleteTask(id);
    },
    [deleteTask]
  );

  return { toggleTask: toggle, deleteTask: remove };
}
