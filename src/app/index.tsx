import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, ToastAndroid, View } from 'react-native';

import { AnimatedIcon } from '@/components/animated-icon';
import { EmptyState } from '@/components/empty-state';
import { NoteActionSheet } from '@/components/note-actions';
import { NoteCard } from '@/components/note-card';
import { Screen } from '@/components/screen';
import { SectionCard } from '@/components/section-card';
import { StatCard } from '@/components/stat-card';
import { TaskRow } from '@/components/task-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WidgetHelpSheet } from '@/components/widget-help-sheet';
import { Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useTaskActions } from '@/hooks/use-task-actions';
import { useTheme } from '@/hooks/use-theme';
import { formatHeaderDate, getGreeting, isOverdue, isToday } from '@/lib/dates';
import { removeWidgetBindingsForNote } from '@/lib/widget-bindings';
import { pinStickyNote, refreshStickyNoteWidgets } from '@/lib/widget-refresh';
import { isStickyWidgetSupported } from '@/lib/widget-support';
import { useNoteStore } from '@/store/noteStore';
import { useTaskStore } from '@/store/taskStore';
import type { Note } from '@/types/note';

const emptyTodayIcon = { ios: 'checkmark.circle', android: 'task_alt', web: 'task_alt' } as const;
const emptyNotesIcon = { ios: 'note.text', android: 'description', web: 'description' } as const;
const newTaskIcon = { ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' } as const;
const newNoteIcon = { ios: 'square.and.pencil', android: 'edit_note', web: 'edit_note' } as const;

export default function HomeScreen() {
  const theme = useTheme();
  const tasks = useTaskStore((state) => state.tasks);
  const { toggleTask } = useTaskActions();
  const notes = useNoteStore((state) => state.notes);
  const deleteNote = useNoteStore((state) => state.deleteNote);
  const togglePin = useNoteStore((state) => state.togglePin);

  const [menuNote, setMenuNote] = useState<Note | null>(null);
  const [widgetHelpOpen, setWidgetHelpOpen] = useState(false);

  const widgetsSupported = isStickyWidgetSupported();
  const now = useNow();

  const stats = useMemo(() => {
    const open = tasks.filter((task) => !task.done);
    return {
      open: open.length,
      dueNow: open.filter(
        (task) =>
          task.dueAt !== undefined && (isToday(task.dueAt, now) || isOverdue(task.dueAt, now))
      ).length,
      doneToday: tasks.filter(
        (task) => task.done && task.completedAt !== undefined && isToday(task.completedAt, now)
      ).length,
    };
  }, [tasks, now]);

  const todayTasks = useMemo(
    () =>
      tasks
        .filter(
          (task) =>
            !task.done &&
            task.dueAt !== undefined &&
            (isToday(task.dueAt, now) || isOverdue(task.dueAt, now))
        )
        .sort((a, b) => (a.dueAt ?? 0) - (b.dueAt ?? 0))
        .slice(0, 4),
    [tasks, now]
  );

  const recentNotes = useMemo(
    () => [...notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4),
    [notes]
  );

  const handleTogglePin = (note: Note) => {
    togglePin(note.id);
    void refreshStickyNoteWidgets();
  };

  const performDelete = (id: string) => {
    deleteNote(id);
    void removeWidgetBindingsForNote(id).then(() => refreshStickyNoteWidgets());
  };

  const requestDelete = (note: Note) => {
    if (Platform.OS === 'web') {
      performDelete(note.id);
      return;
    }

    Alert.alert('Delete note?', note.title || 'Untitled note', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => performDelete(note.id) },
    ]);
  };

  const handleAddToHome = async (note: Note) => {
    if (!widgetsSupported) {
      Alert.alert(
        'Widgets need the Android app',
        'Home screen widgets are available in the Android app.'
      );
      return;
    }

    const accepted = await pinStickyNote(note.id);
    if (accepted) {
      ToastAndroid.show(
        'Check your home screen. If nothing appeared, add the widget from your Widgets menu.',
        ToastAndroid.LONG
      );
      return;
    }

    setWidgetHelpOpen(true);
  };

  const summary = [
    `${stats.open} open`,
    `${stats.dueNow} due now`,
    `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`,
  ].join(' · ');

  return (
    <>
      <Screen>
        <View style={styles.header}>
          <AnimatedIcon size={64} />
          <View style={styles.headerText}>
            <ThemedText type="code" themeColor="primary" style={styles.brand}>
              DIGI DESK
            </ThemedText>
            <ThemedText type="small" themeColor="onSurfaceVariant">
              {formatHeaderDate(now)}
            </ThemedText>
            <ThemedText type="subtitle">{getGreeting(now)}</ThemedText>
          </View>
        </View>

        <ThemedText type="small" themeColor="onSurfaceVariant">
          {summary}
        </ThemedText>

        <View style={styles.statsRow}>
          <StatCard label="Open tasks" value={stats.open} />
          <StatCard label="Due now" value={stats.dueNow} accent />
          <StatCard label="Done today" value={stats.doneToday} />
        </View>

        <SectionCard title="Today" actionLabel="All tasks" onAction={() => router.push('/tasks')}>
          {todayTasks.length === 0 ? (
            <EmptyState
              icon={emptyTodayIcon}
              title="Nothing due today"
              hint="Your day is clear. Add a task to start filling this list."
            />
          ) : (
            <View style={styles.list}>
              {todayTasks.map((task) => (
                <TaskRow key={task.id} task={task} onToggle={toggleTask} />
              ))}
            </View>
          )}
        </SectionCard>

        <SectionCard
          title="Recent notes"
          actionLabel="All notes"
          onAction={() => router.push('/notes')}>
          {recentNotes.length === 0 ? (
            <EmptyState
              icon={emptyNotesIcon}
              title="No notes yet"
              hint="Jot down an idea and it will show up here."
            />
          ) : (
            <View style={styles.noteGrid}>
              {recentNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onPress={() => router.push('/notes')}
                  onTogglePin={handleTogglePin}
                  onOpenMenu={setMenuNote}
                />
              ))}
            </View>
          )}
        </SectionCard>

        <View style={styles.actionsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/tasks')}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <ThemedView type="surfaceContainer" style={styles.actionInner}>
              <SymbolView name={newTaskIcon} size={20} tintColor={theme.primary} />
              <ThemedText type="smallBold">New task</ThemedText>
            </ThemedView>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/notes')}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <ThemedView type="surfaceContainer" style={styles.actionInner}>
              <SymbolView name={newNoteIcon} size={20} tintColor={theme.primary} />
              <ThemedText type="smallBold">New note</ThemedText>
            </ThemedView>
          </Pressable>
        </View>
      </Screen>

      {menuNote ? (
        <NoteActionSheet
          note={menuNote}
          canPinToHome={widgetsSupported}
          onTogglePin={handleTogglePin}
          onAddToHome={handleAddToHome}
          onShowWidgetHelp={() => setWidgetHelpOpen(true)}
          onDelete={requestDelete}
          onClose={() => setMenuNote(null)}
        />
      ) : null}

      {widgetHelpOpen ? (
        <WidgetHelpSheet visible onClose={() => setWidgetHelpOpen(false)} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    paddingTop: Spacing.two,
  },
  headerText: {
    flex: 1,
    gap: Spacing.half,
  },
  brand: {
    letterSpacing: 1.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  list: {
    gap: Spacing.one,
  },
  noteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.three,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  action: {
    flex: 1,
  },
  actionInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.four,
  },
  pressed: {
    opacity: 0.7,
  },
});
