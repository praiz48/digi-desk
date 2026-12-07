import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  ToastAndroid,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { NoteActionSheet } from '@/components/note-actions';
import { NoteCard } from '@/components/note-card';
import { NoteEditor, type NoteDraft } from '@/components/note-editor';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WidgetHelpSheet } from '@/components/widget-help-sheet';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { removeWidgetBindingsForNote } from '@/lib/widget-bindings';
import { pinStickyNote, refreshStickyNoteWidgets } from '@/lib/widget-refresh';
import { isStickyWidgetSupported } from '@/lib/widget-support';
import { useNoteStore } from '@/store/noteStore';
import type { Note } from '@/types/note';

type Filter = 'all' | 'pinned';

const emptyIcons = {
  all: { ios: 'note.text', android: 'description', web: 'description' },
  pinned: { ios: 'pin', android: 'push_pin', web: 'push_pin' },
} as const;

export default function NotesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const notes = useNoteStore((state) => state.notes);
  const addNote = useNoteStore((state) => state.addNote);
  const updateNote = useNoteStore((state) => state.updateNote);
  const deleteNote = useNoteStore((state) => state.deleteNote);
  const togglePin = useNoteStore((state) => state.togglePin);

  const [filter, setFilter] = useState<Filter>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [menuNote, setMenuNote] = useState<Note | null>(null);
  const [widgetHelpOpen, setWidgetHelpOpen] = useState(false);

  const ordered = useMemo(
    () =>
      [...notes].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      }),
    [notes]
  );

  const pinned = useMemo(() => ordered.filter((note) => note.pinned), [ordered]);
  const visible = filter === 'pinned' ? pinned : ordered;

  const openNew = () => {
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = (note: Note) => {
    setEditing(note);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (draft: NoteDraft) => {
    if (editing) {
      updateNote(editing.id, {
        title: draft.title,
        body: draft.body,
        pinned: draft.pinned,
      });
    } else {
      const note = addNote({ title: draft.title, body: draft.body });
      if (draft.pinned) {
        updateNote(note.id, { pinned: true });
      }
    }

    closeEditor();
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

  const handleTogglePin = (note: Note) => {
    togglePin(note.id);
    void refreshStickyNoteWidgets();
  };

  const handleAddToHome = async (note: Note) => {
    if (!isStickyWidgetSupported()) {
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

  const fabBottom =
    Platform.OS === 'web' ? Spacing.five : insets.bottom + BottomTabInset + Spacing.three;

  return (
    <View style={styles.screen}>
      <Screen>
        <View style={styles.header}>
          <ThemedText type="code" themeColor="primary" style={styles.brand}>
            NOTES
          </ThemedText>
          <ThemedText type="subtitle">Sticky notes</ThemedText>
          <ThemedText type="small" themeColor="onSurfaceVariant">
            Ideas, lists and little reminders.
          </ThemedText>
        </View>

        <ThemedText type="small" themeColor="onSurfaceVariant">
          {notes.length} {notes.length === 1 ? 'note' : 'notes'} · {pinned.length} pinned
        </ThemedText>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}>
          <FilterChip
            label="All"
            count={notes.length}
            active={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          <FilterChip
            label="Pinned"
            count={pinned.length}
            active={filter === 'pinned'}
            onPress={() => setFilter('pinned')}
          />
        </ScrollView>

        {visible.length === 0 ? (
          <ThemedView type="surfaceContainerLowest" style={styles.emptyCard}>
            <EmptyState
              icon={emptyIcons[filter]}
              title={filter === 'pinned' ? 'No pinned notes' : 'No notes yet'}
              hint={
                filter === 'pinned'
                  ? 'Pin a note and it will stay at the top of your desk.'
                  : 'Tap the + button to write your first sticky note.'
              }
            />
          </ThemedView>
        ) : (
          <View style={styles.grid}>
            {visible.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onPress={openEdit}
                onTogglePin={handleTogglePin}
                onOpenMenu={setMenuNote}
              />
            ))}
          </View>
        )}

        <View style={styles.fabSpacer} />
      </Screen>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New note"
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
        <NoteEditor
          key={editing?.id ?? 'new-note'}
          note={editing}
          onSubmit={handleSubmit}
          onDelete={
            editing
              ? (note) => {
                  closeEditor();
                  requestDelete(note);
                }
              : undefined
          }
          onAddToHome={isStickyWidgetSupported() ? handleAddToHome : undefined}
          onShowWidgetHelp={() => setWidgetHelpOpen(true)}
          onClose={closeEditor}
        />
      ) : null}

      {menuNote ? (
        <NoteActionSheet
          note={menuNote}
          canPinToHome={isStickyWidgetSupported()}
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.three,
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
