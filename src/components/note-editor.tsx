import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getNotePalette } from '@/lib/note-colors';
import type { Note } from '@/types/note';

export type NoteDraft = {
  title: string;
  body: string;
  pinned: boolean;
};

type NoteEditorProps = {
  note?: Note | null;
  onSubmit: (draft: NoteDraft) => void | Promise<void>;
  onDelete?: (note: Note) => void;
  onAddToHome?: (note: Note) => void | Promise<void>;
  onShowWidgetHelp?: () => void;
  onClose: () => void;
};

export function NoteEditor({
  note,
  onSubmit,
  onDelete,
  onAddToHome,
  onShowWidgetHelp,
  onClose,
}: NoteEditorProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const palette = getNotePalette(note?.id ?? 'new-note');

  const [title, setTitle] = useState(note?.title ?? '');
  const [body, setBody] = useState(note?.body ?? '');
  const [pinned, setPinned] = useState(note?.pinned ?? false);
  const [saving, setSaving] = useState(false);
  const [pinning, setPinning] = useState(false);

  const canSave = title.trim().length > 0 || body.trim().length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        body: body.trim(),
        pinned,
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePin = async () => {
    if (!note || !onAddToHome || pinning) return;
    setPinning(true);
    try {
      await onAddToHome(note);
    } finally {
      setPinning(false);
    }
  };

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close note editor"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboard}>
          <ThemedView
            type="surfaceContainerLowest"
            style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.four }]}>
            <View style={styles.sheetHeader}>
              <ThemedText type="smallBold">{note ? 'Edit note' : 'New note'}</ThemedText>

              <View style={styles.headerActions}>
                {note && onDelete ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Delete note"
                    hitSlop={Spacing.two}
                    onPress={() => onDelete(note)}
                    style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
                    <SymbolView
                      name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                      size={17}
                      tintColor={theme.onSurfaceVariant}
                    />
                  </Pressable>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  hitSlop={Spacing.two}
                  onPress={onClose}
                  style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
                  <SymbolView
                    name={{ ios: 'xmark', android: 'close', web: 'close' }}
                    size={16}
                    tintColor={theme.onSurfaceVariant}
                  />
                </Pressable>
              </View>
            </View>

            <ScrollView
              style={styles.formScroll}
              contentContainerStyle={styles.form}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              <View style={styles.colorRow}>
                <View
                  style={[
                    styles.colorDot,
                    { backgroundColor: palette.background, borderColor: palette.border },
                  ]}
                />
                <ThemedText type="small" themeColor="onSurfaceVariant">
                  Color is picked automatically.
                </ThemedText>
              </View>

              <View style={styles.field}>
                <ThemedText type="smallBold">Title</ThemedText>
                <TextInput
                  autoFocus={!note}
                  maxLength={80}
                  onChangeText={setTitle}
                  placeholder="Give it a name"
                  placeholderTextColor={theme.outline}
                  returnKeyType="next"
                  style={[
                    styles.input,
                    { backgroundColor: theme.surfaceContainer, color: theme.onSurface },
                  ]}
                  value={title}
                />
              </View>

              <View style={styles.field}>
                <ThemedText type="smallBold">Note</ThemedText>
                <TextInput
                  multiline
                  onChangeText={setBody}
                  placeholder="Write something worth keeping…"
                  placeholderTextColor={theme.outline}
                  style={[
                    styles.input,
                    styles.multilineInput,
                    { backgroundColor: theme.surfaceContainer, color: theme.onSurface },
                  ]}
                  textAlignVertical="top"
                  value={body}
                />
              </View>

              <View style={styles.switchRow}>
                <View style={styles.switchLabel}>
                  <ThemedText type="smallBold">Pin to top</ThemedText>
                  <ThemedText type="small" themeColor="onSurfaceVariant">
                    Keep this note above the rest.
                  </ThemedText>
                </View>
                <Switch
                  value={pinned}
                  onValueChange={setPinned}
                  trackColor={{ false: theme.surfaceDim, true: theme.primary }}
                  thumbColor={theme.surfaceContainerLowest}
                />
              </View>
            </ScrollView>

            <View style={styles.footerArea}>
              {note && onAddToHome ? (
                <View style={styles.homeArea}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={pinning}
                    onPress={handlePin}
                    style={({ pressed }) => pressed && styles.pressed}>
                    <ThemedView type="surfaceContainer" style={styles.homeButton}>
                      <SymbolView
                        name={{ ios: 'square.grid.2x2', android: 'widgets', web: 'widgets' }}
                        size={18}
                        tintColor={theme.primary}
                      />
                      <ThemedText type="smallBold" themeColor="primary">
                        {pinning ? 'Opening launcher…' : 'Add to home screen'}
                      </ThemedText>
                    </ThemedView>
                  </Pressable>

                  <View style={styles.homeHint}>
                    <ThemedText type="small" themeColor="onSurfaceVariant">
                      If no prompt appears, add it from your home screen’s Widgets menu.
                    </ThemedText>
                    {onShowWidgetHelp ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={onShowWidgetHelp}
                        style={({ pressed }) => pressed && styles.pressed}>
                        <ThemedText type="smallBold" themeColor="primary">
                          Show steps
                        </ThemedText>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              ) : null}

              <View style={styles.footer}>
                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  style={({ pressed }) => [styles.footerButton, pressed && styles.pressed]}>
                  <ThemedView type="surfaceContainer" style={styles.cancelButton}>
                    <ThemedText type="smallBold">Cancel</ThemedText>
                  </ThemedView>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !canSave || saving }}
                  disabled={!canSave || saving}
                  onPress={handleSave}
                  style={({ pressed }) => [styles.footerButton, pressed && styles.pressed]}>
                  <View
                    style={[
                      styles.saveButton,
                      { backgroundColor: theme.primary },
                      (!canSave || saving) && styles.disabledButton,
                    ]}>
                    <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                      {saving ? 'Saving…' : note ? 'Save changes' : 'Add note'}
                    </ThemedText>
                  </View>
                </Pressable>
              </View>
            </View>
          </ThemedView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 28, 37, 0.35)',
    justifyContent: 'flex-end',
  },
  keyboard: {
    width: '100%',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 720,
    maxHeight: '92%',
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  formScroll: {
    flexShrink: 1,
  },
  form: {
    gap: Spacing.four,
    paddingBottom: Spacing.two,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  colorDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
  },
  field: {
    gap: Spacing.two,
  },
  input: {
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  multilineInput: {
    minHeight: 160,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  switchLabel: {
    flex: 1,
    gap: Spacing.half,
  },
  footerArea: {
    gap: Spacing.two,
  },
  homeArea: {
    gap: Spacing.one,
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.four,
  },
  homeHint: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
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
  saveButton: {
    borderRadius: Spacing.four,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
});
