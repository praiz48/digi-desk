import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createId } from '@/lib/id';
import { createPersistStorage, StorageKeys } from '@/lib/storage';
import type { NewTask, Task } from '@/types/task';

type TaskState = {
  tasks: Task[];
  addTask: (input: NewTask) => Task;
  toggleTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  clearCompleted: () => void;
};

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (input) => {
        const task: Task = {
          id: createId(),
          title: input.title.trim(),
          notes: input.notes?.trim() || undefined,
          priority: input.priority ?? 'normal',
          dueAt: input.dueAt,
          reminderAt: input.reminderAt,
          done: false,
          createdAt: Date.now(),
        };
        set((state) => ({ tasks: [task, ...state.tasks] }));
        return task;
      },
      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, done: !task.done, completedAt: task.done ? undefined : Date.now() }
              : task
          ),
        })),
      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)),
        })),
      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),
      clearCompleted: () =>
        set((state) => ({ tasks: state.tasks.filter((task) => !task.done) })),
    }),
    {
      name: StorageKeys.tasks,
      storage: createPersistStorage<TaskState>(),
    }
  )
);
