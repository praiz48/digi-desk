import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { TaskCard } from '@/components/task-card';
import { TaskEditor, type TaskDraft } from '@/components/task-editor';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { useTaskActions } from '@/hooks/use-task-actions';
import {
  cancelTaskReminder,
  ensureReminderPermission,
  scheduleTaskReminder,
} from '@/lib/notifications';
import { useTaskStore } from '@/store/taskStore';
import type { Task } from '@/types/task';

type Filter = 'all' | 'pending' | 'completed';

const emptyIcons = {
  all: { ios: 'checklist', android: 'checklist', web: 'checklist' },
  pending: { ios: 'checkmark.circle', android: 'task_alt', web: 'task_alt' },
  completed: { ios: 'checkmark.circle.fill', android: 'task_alt', web: 'task_alt' },
} as const;

export default function TasksScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const now = useNow();

  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const { toggleTask, deleteTask } = useTaskActions();

  const [filter, setFilter] = useState<Filter>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const ordered = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      if (a.done && b.done) return (b.completedAt ?? 0) - (a.completedAt ?? 0);
      if (a.dueAt !== undefined && b.dueAt !== undefined) return a.dueAt - b.dueAt;
      if (a.dueAt !== undefined) return -1;
      if (b.dueAt !== undefined) return 1;
      return b.createdAt - a.createdAt;
    });
  }, [tasks]);

  const pending = useMemo(() => ordered.filter((task) => !task.done), [ordered]);
  const completed = useMemo(() => ordered.filter((task) => task.done), [ordered]);

  const showPending = filter !== 'completed';
  const showCompleted = filter !== 'pending';
  const visibleCount =
    (showPending ? pending.length : 0) + (showCompleted ? completed.length : 0);

  const openNew = () => {
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (draft: TaskDraft) => {
    let reminderAt = draft.reminderAt;
    let reminderId: string | undefined;

    if (reminderAt !== undefined) {
      const allowed = await ensureReminderPermission();
      if (!allowed) {
        reminderAt = undefined;
        if (Platform.OS !== 'web') {
          Alert.alert(
            'Reminders are off',
            'The task was saved, but notifications are disabled. You can enable them in system settings.'
          );
        }
      } else {
        const scheduledId = await scheduleTaskReminder({
          title: draft.title,
          body: draft.description,
          at: reminderAt,
        });
        if (scheduledId) {
          reminderId = scheduledId;
        } else {
          reminderAt = undefined;
          if (Platform.OS !== 'web') {
            Alert.alert('Reminder not set', 'That reminder time has already passed.');
          }
        }
      }
    }

    if (editing) {
      await cancelTaskReminder(editing.reminderId);
      updateTask(editing.id, {
        title: draft.title,
        notes: draft.description,
        dueAt: draft.dueAt,
        reminderAt,
        reminderId,
      });
    } else {
      const task = addTask({ ...draft, reminderAt });
      if (reminderId) {
        updateTask(task.id, { reminderId });
      }
    }

    closeEditor();
  };

  const requestDelete = (task: Task) => {
    if (Platform.OS === 'web') {
      deleteTask(task.id);
      return;
    }
    Alert.alert('Delete task?', task.title, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTask(task.id) },
    ]);
  };

  const fabBottom =
    Platform.OS === 'web' ? Spacing.five : insets.bottom + BottomTabInset + Spacing.three;

  return (
    <View style={styles.screen}>
      <Screen>
        <View style={styles.header}>
          <ThemedText type="code" themeColor="primary" style={styles.brand}>
            TASKS
          </ThemedText>
          <ThemedText type="subtitle">Your tasks</ThemedText>
          <ThemedText type="small" themeColor="onSurfaceVariant">
            Small steps add up.
          </ThemedText>
        </View>

        <ThemedView type="surfaceContainerLow" style={styles.metrics}>
          <Metric label="Total" value={tasks.length} color={theme.onSurface} />
          <View style={[styles.metricDivider, { backgroundColor: theme.outlineVariant }]} />
          <Metric label="Done" value={completed.length} color={theme.tertiary} />
          <View style={[styles.metricDivider, { backgroundColor: theme.outlineVariant }]} />
          <Metric label="Left" value={pending.length} color={theme.primary} />
        </ThemedView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}>
          <FilterChip
            label="All"
            count={tasks.length}
            active={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          <FilterChip
            label="Pending"
            count={pending.length}
            active={filter === 'pending'}
            onPress={() => setFilter('pending')}
          />
          <FilterChip
            label="Completed"
            count={completed.length}
            active={filter === 'completed'}
            onPress={() => setFilter('completed')}
          />
        </ScrollView>

        {visibleCount === 0 ? (
          <ThemedView type="surfaceContainerLowest" style={styles.emptyCard}>
            <EmptyState
              icon={emptyIcons[filter]}
              title={
                filter === 'completed'
                  ? 'Nothing completed yet'
                  : filter === 'pending'
                    ? 'No pending tasks'
                    : 'No tasks yet'
              }
              hint={
                filter === 'completed'
                  ? 'Check something off and it will land here.'
                  : 'Tap the + button to add your first task.'
              }
            />
          </ThemedView>
        ) : (
          <View style={styles.list}>
            {showPending
              ? pending.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    now={now}
                    onToggle={toggleTask}
                    onEdit={openEdit}
                    onDelete={requestDelete}
                  />
                ))
              : null}

            {showPending && showCompleted && pending.length > 0 && completed.length > 0 ? (
              <View style={styles.sectionDivider}>
                <ThemedText type="code" themeColor="onSurfaceVariant">
                  COMPLETED
                </ThemedText>
                <View style={[styles.dividerLine, { backgroundColor: theme.surfaceContainerHigh }]} />
              </View>
            ) : null}

            {showCompleted
              ? completed.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    now={now}
                    onToggle={toggleTask}
                    onEdit={openEdit}
                    onDelete={requestDelete}
                  />
                ))
              : null}
          </View>
        )}

        <View style={styles.fabSpacer} />
      </Screen>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New task"
        onPress={openNew}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: theme.primary, bottom: fabBottom },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'plus', android: 'add', web: 'add' }}
          size={28}
          weight="semibold"
          tintColor={theme.onPrimary}
        />
      </Pressable>

      {editorOpen ? (
        <TaskEditor
          key={editing?.id ?? 'new-task'}
          task={editing}
          onSubmit={handleSubmit}
          onClose={closeEditor}
        />
      ) : null}
    </View>
  );
}

function Metric({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.metric}>
      <ThemedText type="small" themeColor="onSurfaceVariant">
        {label}
      </ThemedText>
      <ThemedText style={[styles.metricValue, { color }]}>{value}</ThemedText>
    </View>
  );
}

function FilterChip({
  label,
  count,
  active,
  onPress,
}: {
  label: string;
  count: number;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterChip,
        { backgroundColor: active ? theme.primary : theme.surfaceContainerLowest },
        pressed && styles.pressed,
      ]}>
      <ThemedText
        type="smallBold"
        style={{ color: active ? theme.onPrimary : theme.onSurfaceVariant }}>
        {label}
      </ThemedText>
      <View
        style={[
          styles.filterBadge,
          { backgroundColor: active ? 'rgba(255,255,255,0.24)' : theme.surfaceContainer },
        ]}>
        <ThemedText
          type="small"
          style={{ color: active ? theme.onPrimary : theme.onSurfaceVariant }}>
          {count}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    gap: Spacing.half,
    paddingTop: Spacing.two,
  },
  brand: {
    letterSpacing: 1.5,
  },
  metrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.three,
  },
  metric: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.half,
  },
  metricValue: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
  },
  metricDivider: {
    width: 1,
    height: 24,
  },
  filters: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
  },
  filterBadge: {
    minWidth: 22,
    paddingHorizontal: Spacing.one,
    paddingVertical: 1,
    borderRadius: Spacing.two,
    alignItems: 'center',
  },
  list: {
    gap: Spacing.two,
  },
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.three,
  },
  dividerLine: {
    flex: 1,
    height: 2,
    borderRadius: 1,
  },
  emptyCard: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
  },
  fabSpacer: {
    height: 72,
  },
  fab: {
    position: 'absolute',
    right: Spacing.four,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 8px 20px rgba(45, 83, 195, 0.35)',
  },
  pressed: {
    opacity: 0.8,
  },
});
