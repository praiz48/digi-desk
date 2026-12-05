import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatRelativeUpdate } from '@/lib/dates';
import { getNotePalette } from '@/lib/note-colors';
import type { Note } from '@/types/note';

type NoteRowProps = {
  note: Note;
  onPress?: (note: Note) => void;
};

export function NoteRow({ note, onPress }: NoteRowProps) {
  const theme = useTheme();
  const palette = getNotePalette(note.id);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress ? () => onPress(note) : undefined}
      style={({ pressed }) => [styles.row, pressed && onPress ? styles.pressed : null]}>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.swatch,
              { backgroundColor: palette.background, borderColor: palette.border },
            ]}
          />
          {note.pinned ? (
            <SymbolView
              name={{ ios: 'pin.fill', android: 'push_pin', web: 'push_pin' }}
              size={12}
              tintColor={theme.primary}
            />
          ) : null}
          <ThemedText numberOfLines={1} style={styles.title}>
            {note.title || 'Untitled note'}
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="onSurfaceVariant" numberOfLines={1}>
          {note.body || 'No content yet'}
        </ThemedText>
      </View>

      <ThemedText type="small" themeColor="onSurfaceVariant">
        {formatRelativeUpdate(note.updatedAt)}
      </ThemedText>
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
  body: {
    flex: 1,
    gap: Spacing.half,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
    borderWidth: 1,
  },
  title: {
    flexShrink: 1,
  },
});
