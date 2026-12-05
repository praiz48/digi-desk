import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { WidgetConfigurationScreenProps } from 'react-native-android-widget';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatRelativeUpdate } from '@/lib/dates';
import { getNotePalette } from '@/lib/note-colors';
import {
  getWidgetBinding,
  setWidgetBinding,
  takePendingWidgetNote,
} from '@/lib/widget-bindings';
import { useNoteStore } from '@/store/noteStore';

import { StickyNoteWidget } from './sticky-note-widget';

async function hydrateNotes() {
  if (!useNoteStore.persist.hasHydrated()) {
    await useNoteStore.persist.rehydrate();
  }
}

export function StickyNoteConfigurationScreen(props: WidgetConfigurationScreenProps) {
  return (
    <SafeAreaProvider>
      <ConfigurationContent {...props} />
    </SafeAreaProvider>
  );
}

function ConfigurationContent({
  widgetInfo,
  renderWidget,
  setResult,
}: WidgetConfigurationScreenProps) {
  const theme = useTheme();
  const notes = useNoteStore((state) => state.notes);

  const [ready, setReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const ordered = useMemo(
    () =>
      [...notes].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      }),
    [notes]
  );

  const selectedNote = useMemo(
    () => ordered.find((note) => note.id === selectedId) ?? null,
    [ordered, selectedId]
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let cancelled = false;

    void (async () => {
      try {
        await hydrateNotes();

        // Arriving from "Add to home screen": bind the note the user chose
        // without making them pick it again.
        const pendingId = await takePendingWidgetNote();
        if (pendingId) {
          const pendingNote = useNoteStore
            .getState()
            .notes.find((note) => note.id === pendingId);
          if (pendingNote) {
            await setWidgetBinding(widgetInfo.widgetId, pendingNote.id);
            if (cancelled) return;
            renderWidget(
              <StickyNoteWidget note={pendingNote} widgetInfo={widgetInfo} />
            );
            setResult('ok');
            return;
          }
        }

        // Reconfiguring an existing widget: preselect its current note but
        // still show the picker so the choice can be changed.
        const binding = await getWidgetBinding(widgetInfo.widgetId);
        if (cancelled) return;
        if (binding) setSelectedId(binding.noteId);
        setReady(true);
      } catch {
        if (cancelled) return;
        setError('Could not load your notes.');
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [renderWidget, setResult, widgetInfo]);

  const handleConfirm = async () => {
    if (!selectedNote || saving) return;
    setSaving(true);
    setError(null);
    try {
      await setWidgetBinding(widgetInfo.widgetId, selectedNote.id);
      renderWidget(<StickyNoteWidget note={selectedNote} widgetInfo={widgetInfo} />);
      setResult('ok');
    } catch {
      setError('Could not save this widget. Try again.');
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <ThemedText type="code" themeColor="primary" style={styles.brand}>
          STICKY NOTE
        </ThemedText>
        <ThemedText style={styles.title}>Choose a note</ThemedText>
        <ThemedText type="small" themeColor="onSurfaceVariant">
          This widget will show the note you pick.
        </ThemedText>
      </View>

      {!ready ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.primary} />
          <ThemedText type="small" themeColor="onSurfaceVariant">
            Loading your notes…
          </ThemedText>
        </View>
      ) : ordered.length === 0 ? (
        <View style={styles.center}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.surfaceContainer }]}>
            <SymbolView
              name={{ ios: 'note.text', android: 'description', web: 'description' }}
              size={24}
              tintColor={theme.onSurfaceVariant}
            />
          </View>
          <ThemedText type="smallBold">No notes yet</ThemedText>
          <ThemedText type="small" themeColor="onSurfaceVariant" style={styles.emptyHint}>
            Create a note in Digi Desk, then add this widget again.
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void Linking.openURL('digidesk://notes').catch(() => undefined);
              setResult('cancel');
            }}
            style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText type="smallBold" themeColor="primary">
              Open Digi Desk
            </ThemedText>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          style={styles.listScroll}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}>
          {ordered.map((note) => {
            const palette = getNotePalette(note.id);
            const selected = note.id === selectedId;

            return (
              <Pressable
                key={note.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setSelectedId(note.id)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: theme.surfaceContainerLowest,
                    borderColor: selected ? theme.primary : theme.outlineVariant,
                  },
                  selected && styles.selectedRow,
                  pressed && styles.pressed,
                ]}>
                <View
                  style={[
                    styles.swatch,
                    { backgroundColor: palette.background, borderColor: palette.border },
                  ]}>
                  {note.pinned ? (
                    <SymbolView
                      name={{ ios: 'pin.fill', android: 'push_pin', web: 'push_pin' }}
                      size={13}
                      tintColor={palette.ink}
                    />
                  ) : null}
                </View>

                <View style={styles.rowBody}>
                  <ThemedText type="smallBold" numberOfLines={1}>
                    {note.title || 'Untitled note'}
                  </ThemedText>
                  <ThemedText type="small" themeColor="onSurfaceVariant" numberOfLines={2}>
                    {note.body || 'No content yet'}
                  </ThemedText>
                  <ThemedText type="small" themeColor="onSurfaceVariant" style={styles.updated}>
                    {formatRelativeUpdate(note.updatedAt)}
                  </ThemedText>
                </View>

                {selected ? (
                  <SymbolView
                    name={{
                      ios: 'checkmark.circle.fill',
                      android: 'check_circle',
                      web: 'check_circle',
                    }}
                    size={22}
                    tintColor={theme.primary}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {error ? (
        <ThemedText type="small" themeColor="error">
          {error}
        </ThemedText>
      ) : null}

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setResult('cancel')}
          style={({ pressed }) => [styles.footerButton, pressed && styles.pressed]}>
          <ThemedView type="surfaceContainer" style={styles.cancelButton}>
            <ThemedText type="smallBold">Cancel</ThemedText>
          </ThemedView>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !selectedNote || saving }}
          disabled={!selectedNote || saving}
          onPress={handleConfirm}
          style={({ pressed }) => [styles.footerButton, pressed && styles.pressed]}>
          <View
            style={[
              styles.confirmButton,
              { backgroundColor: theme.primary },
              (!selectedNote || saving) && styles.disabled,
            ]}>
            <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
              {saving ? 'Saving…' : 'Add widget'}
            </ThemedText>
          </View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.half,
    paddingTop: Spacing.two,
  },
  brand: {
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  emptyIcon: {
    width: Spacing.six,
    height: Spacing.six,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyHint: {
    textAlign: 'center',
    maxWidth: 280,
  },
  listScroll: {
    flex: 1,
  },
  list: {
    gap: Spacing.two,
    paddingBottom: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
  },
  selectedRow: {
    borderWidth: 2,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: Spacing.half,
  },
  updated: {
    fontSize: 12,
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  footerButton: {
    flex: 1,
  },
  cancelButton: {
    borderRadius: Spacing.four,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  confirmButton: {
    borderRadius: Spacing.four,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
});
