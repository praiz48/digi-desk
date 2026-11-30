export type Priority = 'low' | 'normal' | 'high';

export type Task = {
  id: string;
  title: string;
  notes?: string;
  done: boolean;
  priority: Priority;
  /** Timestamp (ms) the task is due, if any. */
  dueAt?: number;
  /** Timestamp (ms) the user wants to be reminded at, if any. */
  reminderAt?: number;
  /** Identifier of the scheduled local notification, set once a reminder is booked. */
  reminderId?: string;
  createdAt: number;
  completedAt?: number;
};

export type NewTask = {
  title: string;
  notes?: string;
  priority?: Priority;
  dueAt?: number;
  reminderAt?: number;
};
