import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

import { Spacing } from '@/constants/theme';
import { formatRelativeUpdate } from '@/lib/dates';
import { getNotePalette } from '@/lib/note-colors';
import type { Note } from '@/types/note';

type NoteCardProps = {
  note: Note;
  onPress: (note: Note) => void;
  onTogglePin: (note: Note) => void;
  onOpenMenu: (note: Note) => void;
};

export function NoteCard({ note, onPress, onTogglePin, onOpenMenu }: NoteCardProps) {
  const palette = getNotePalette(note.id);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens the note editor"
      onPress={() => onPress(note)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
        },
        pressed && styles.pressed,
      ]}>
      <View style={styles.tape} />

      <View style={styles.titleRow}>
        <ThemedText
          numberOfLines={2}
          style={[styles.title, { color: palette.ink }]}>
          {note.title || 'Untitled note'}
        </ThemedText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
          hitSlop={Spacing.two}
          onPress={() => onTogglePin(note)}
          style={({ pressed }) => [
            styles.iconButton,
            note.pinned && styles.pinnedButton,
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={{ ios: note.pinned ? 'pin.fill' : 'pin', android: 'push_pin', web: 'push_pin' }}
            size={15}
            tintColor={palette.ink}
          />
        </Pressable>
      </View>

      <ThemedText numberOfLines={5} style={[styles.body, { color: palette.muted }]}>
        {note.body || 'Tap to add content…'}
      </ThemedText>

      <View style={styles.footer}>
        <ThemedText style={[styles.updated, { color: palette.muted }]}>
          {formatRelativeUpdate(note.updatedAt)}
        </ThemedText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`More actions for ${note.title || 'untitled note'}`}
          hitSlop={Spacing.two}
          onPress={() => onOpenMenu(note)}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }}
            size={18}
            tintColor={palette.muted}
          />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    minHeight: 168,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
    boxShadow: '0px 4px 12px rgba(23, 28, 37, 0.10)',
  },
  tape: {
    position: 'absolute',
    top: -5,
    left: '50%',
    marginLeft: -17,
    width: 34,
    height: 10,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    transform: [{ rotate: '-3deg' }],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.one,
  },
  title: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '700',
  },
  iconButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinnedButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  body: {
    marginTop: Spacing.two,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  updated: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
});
