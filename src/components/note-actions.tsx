import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getNotePalette } from '@/lib/note-colors';
import type { Note } from '@/types/note';

type NoteActionSheetProps = {
  note: Note;
  canPinToHome: boolean;
  onTogglePin: (note: Note) => void;
  onAddToHome: (note: Note) => void;
  onShowWidgetHelp: () => void;
  onDelete: (note: Note) => void;
  onClose: () => void;
};

export function NoteActionSheet({
  note,
  canPinToHome,
  onTogglePin,
  onAddToHome,
  onShowWidgetHelp,
  onDelete,
  onClose,
}: NoteActionSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const palette = getNotePalette(note.id);

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close note actions"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />

        <ThemedView
          type="surfaceContainerLowest"
          style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.four }]}>
          <View style={styles.grabber} />

          <View style={styles.header}>
            <View
              style={[
                styles.colorDot,
                { backgroundColor: palette.background, borderColor: palette.border },
              ]}
            />
            <View style={styles.headerText}>
              <ThemedText type="smallBold" numberOfLines={1}>
                {note.title || 'Untitled note'}
              </ThemedText>
              <ThemedText type="small" themeColor="onSurfaceVariant" numberOfLines={1}>
                Note actions
              </ThemedText>
            </View>
          </View>

          <ActionRow
            icon={{ ios: 'pin', android: 'push_pin', web: 'push_pin' }}
            label={note.pinned ? 'Unpin from top' : 'Pin to top'}
            onPress={() => {
              onClose();
              onTogglePin(note);
            }}
          />

          {canPinToHome ? (
            <>
              <ActionRow
                icon={{ ios: 'square.grid.2x2', android: 'widgets', web: 'widgets' }}
                label="Add to home screen"
                onPress={() => {
                  onClose();
                  onAddToHome(note);
                }}
              />

              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  onClose();
                  onShowWidgetHelp();
                }}
                style={({ pressed }) => [styles.widgetHint, pressed && styles.pressed]}>
                <ThemedText type="small" themeColor="onSurfaceVariant">
                  No prompt appeared?{' '}
                  <ThemedText type="smallBold" themeColor="primary">
                    Show steps
                  </ThemedText>
                </ThemedText>
              </Pressable>
            </>
          ) : null}

          <ActionRow
            danger
            icon={{ ios: 'trash', android: 'delete', web: 'delete' }}
            label="Delete note"
            onPress={() => {
              onClose();
              onDelete(note);
            }}
          />

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
            <ThemedView type="surfaceContainer" style={styles.cancelInner}>
              <ThemedText type="smallBold">Cancel</ThemedText>
            </ThemedView>
          </Pressable>
        </ThemedView>
      </View>
    </Modal>
  );
}

function ActionRow({
  icon,
  label,
  danger = false,
  onPress,
}: {
  icon: { ios: string; android: string; web: string };
  label: string;
  danger?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const color = danger ? theme.error : theme.onSurface;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      <SymbolView
        name={icon as ComponentProps<typeof SymbolView>['name']}
        size={20}
        tintColor={danger ? theme.error : theme.onSurfaceVariant}
      />
      <ThemedText type="smallBold" style={{ color }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 28, 37, 0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.one,
  },
  grabber: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#d6dae7',
    marginBottom: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  headerText: {
    flex: 1,
    gap: Spacing.half,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.one,
    borderRadius: Spacing.three,
  },
  widgetHint: {
    paddingHorizontal: Spacing.one,
    paddingBottom: Spacing.two,
  },
  cancel: {
    marginTop: Spacing.two,
  },
  cancelInner: {
    borderRadius: Spacing.four,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
