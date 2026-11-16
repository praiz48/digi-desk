import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDueLabel, isOverdue } from '@/lib/dates';
import type { Task } from '@/types/task';

type TaskRowProps = {
  task: Task;
  onToggle: (id: string) => void;
  onPress?: (task: Task) => void;
};

export function TaskRow({ task, onToggle, onPress }: TaskRowProps) {
  const theme = useTheme();
  const overdue = task.dueAt !== undefined && !task.done && isOverdue(task.dueAt);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress ? () => onPress(task) : undefined}
      style={({ pressed }) => [styles.row, pressed && onPress ? styles.pressed : null]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.done }}
        accessibilityLabel={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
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
          numberOfLines={1}
          themeColor={task.done ? 'onSurfaceVariant' : 'onSurface'}
          style={task.done && styles.doneText}>
          {task.title}
        </ThemedText>
        {task.dueAt !== undefined ? (
          <ThemedText type="small" themeColor={overdue ? 'error' : 'onSurfaceVariant'}>
            {overdue ? 'Overdue · ' : ''}
            {formatDueLabel(task.dueAt)}
          </ThemedText>
        ) : null}
      </View>

      {task.priority === 'high' ? (
        <SymbolView
          name={{ ios: 'flag.fill', android: 'flag', web: 'flag' }}
          size={14}
          tintColor={theme.error}
          accessibilityLabel="High priority"
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: Spacing.half,
  },
  doneText: {
    textDecorationLine: 'line-through',
  },
});
