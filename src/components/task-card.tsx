import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDueChip, isOverdue } from '@/lib/dates';
import type { Task } from '@/types/task';

type TaskCardProps = {
  task: Task;
  now: number;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function TaskCard({ task, now, onToggle, onEdit, onDelete }: TaskCardProps) {
  const theme = useTheme();
  const overdue = task.dueAt !== undefined && !task.done && isOverdue(task.dueAt, now);
  const dueLabel = task.dueAt === undefined ? null : formatDueChip(task.dueAt, now);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens the task editor"
      onPress={() => onEdit(task)}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      <ThemedView
        type="surfaceContainerLowest"
        style={[styles.card, task.done && styles.doneCard]}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.done }}
          accessibilityLabel={task.done ? `Mark ${task.title} as pending` : `Complete ${task.title}`}
          hitSlop={Spacing.two}
          onPress={() => onToggle(task.id)}
          style={[
            styles.checkbox,
            { borderColor: task.done ? theme.primary : theme.outline },
            task.done && { backgroundColor: theme.primary },
          ]}>
          {task.done ? (
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={14}
              weight="bold"
              tintColor={theme.onPrimary}
            />
          ) : null}
        </Pressable>

        <View style={styles.body}>
          <ThemedText
            themeColor={task.done ? 'onSurfaceVariant' : 'onSurface'}
            style={[styles.title, task.done && styles.doneTitle]}>
            {task.title}
          </ThemedText>

          {task.notes ? (
            <ThemedText
              type="small"
              themeColor="onSurfaceVariant"
              numberOfLines={2}
              style={task.done && styles.doneText}>
              {task.notes}
            </ThemedText>
          ) : null}

          {dueLabel || (!task.done && task.reminderAt !== undefined) ? (
            <View style={styles.metaRow}>
              {dueLabel ? (
                <View
                  style={[
                    styles.chip,
                    { backgroundColor: overdue ? theme.errorContainer : theme.surfaceContainer },
                  ]}>
                  <SymbolView
                    name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                    size={12}
                    tintColor={overdue ? theme.onErrorContainer : theme.onSurfaceVariant}
                  />
                  <ThemedText
                    themeColor={overdue ? 'onErrorContainer' : 'onSurfaceVariant'}
                    style={styles.chipText}>
                    {dueLabel}
                  </ThemedText>
                </View>
              ) : null}

              {!task.done && task.reminderAt !== undefined ? (
                <View style={styles.metaItem}>
                  <SymbolView
                    name={{
                      ios: 'bell.fill',
                      android: 'notifications_active',
                      web: 'notifications_active',
                    }}
                    size={13}
                    tintColor={theme.secondary}
                  />
                  <ThemedText type="small" themeColor="onSurfaceVariant" style={styles.chipText}>
                    {formatDueChip(task.reminderAt, now)}
                  </ThemedText>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${task.title}`}
          hitSlop={Spacing.two}
          onPress={() => onDelete(task)}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'trash', android: 'delete', web: 'delete' }}
            size={18}
            tintColor={theme.onSurfaceVariant}
          />
        </Pressable>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: Spacing.three,
  },
  pressed: {
    opacity: 0.75,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#dee2f0',
    boxShadow: '0px 1px 8px rgba(23, 28, 37, 0.05)',
  },
  doneCard: {
    opacity: 0.8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.half,
  },
  body: {
    flex: 1,
    gap: Spacing.one,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  doneTitle: {
    textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  doneText: {
    opacity: 0.7,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.half,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.two,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  chipText: {
    fontSize: 12,
    lineHeight: 16,
  },
  deleteButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
