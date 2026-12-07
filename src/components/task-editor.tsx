import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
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
import {
  addDays,
  formatDayLabel,
  formatDueChip,
  formatTimeLabel,
  getMinutesOfDay,
  startOfDay,
  startOfToday,
  withTimeOfDay,
} from '@/lib/dates';
import {
  getExactAlarmPermission,
  notificationsSupported,
  requestExactAlarmPermission,
} from '@/lib/notifications';
import { syncTaskReminders } from '@/lib/reminder-sync';
import type { Task } from '@/types/task';

const REMINDER_STEP = 5 * 60 * 1000;
const DUE_STEP = 15;
const DEFAULT_DUE_MINUTES = 17 * 60;

export type TaskDraft = {
  title: string;
  description?: string;
  dueAt?: number;
  reminderAt?: number;
};

type TaskEditorProps = {
  task?: Task | null;
  onSubmit: (draft: TaskDraft) => void | Promise<void>;
  onClose: () => void;
};

export function TaskEditor({ task, onSubmit, onClose }: TaskEditorProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [openedAt] = useState(() => Date.now());
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.notes ?? '');
  const [dueDay, setDueDay] = useState<number | null>(
    task?.dueAt !== undefined ? startOfDay(task.dueAt) : null
  );
  const [dueMinutes, setDueMinutes] = useState(
    task?.dueAt !== undefined ? getMinutesOfDay(task.dueAt) : DEFAULT_DUE_MINUTES
  );
  const [reminderOn, setReminderOn] = useState(
    notificationsSupported() && (task ? task.reminderAt !== undefined : true)
  );
  const [reminderAt, setReminderAt] = useState(
    () => task?.reminderAt ?? openedAt + REMINDER_STEP
  );
  const [saving, setSaving] = useState(false);
  const [exactAlarmGranted, setExactAlarmGranted] = useState<boolean | null>(null);
  const [requestingExactAlarm, setRequestingExactAlarm] = useState(false);

  const supportsReminders = notificationsSupported();

  useEffect(() => {
    if (!supportsReminders || Platform.OS !== 'android') return;

    let active = true;
    void getExactAlarmPermission().then((granted) => {
      if (active) setExactAlarmGranted(granted);
    });

    return () => {
      active = false;
    };
  }, [supportsReminders]);

  const days: number[] = [];
  const firstDay = startOfToday(openedAt);
  for (let offset = 0; offset < 7; offset += 1) {
    days.push(addDays(firstDay, offset));
  }
  if (dueDay !== null && !days.includes(dueDay)) {
    days.unshift(dueDay);
  }

  const reminderInPast = reminderOn && reminderAt <= openedAt;
  const canSave = title.trim().length > 0 && !reminderInPast;

  const nudgeDue = (delta: number) => {
    setDueMinutes((current) => (current + delta + 24 * 60) % (24 * 60));
  };

  const nudgeReminder = (delta: number) => {
    setReminderAt((current) => current + delta);
  };

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        dueAt: dueDay !== null ? withTimeOfDay(dueDay, dueMinutes) : undefined,
        reminderAt: reminderOn ? reminderAt : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAllowExactAlarms = async () => {
    if (requestingExactAlarm) return;
    setRequestingExactAlarm(true);
    try {
      const granted = await requestExactAlarmPermission();
      setExactAlarmGranted(granted);
      if (granted) {
        await syncTaskReminders();
      }
    } finally {
      setRequestingExactAlarm(false);
    }
  };

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close task editor"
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
              <ThemedText type="smallBold">{task ? 'Edit task' : 'New task'}</ThemedText>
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

            <ScrollView
              style={styles.formScroll}
              contentContainerStyle={styles.form}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              <View style={styles.field}>
                <ThemedText type="smallBold">Title</ThemedText>
                <TextInput
                  autoFocus={!task}
                  maxLength={120}
                  onChangeText={setTitle}
                  placeholder="What needs doing?"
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
                <ThemedText type="smallBold">Description (optional)</ThemedText>
                <TextInput
                  multiline
                  onChangeText={setDescription}
                  placeholder="Add a little context"
                  placeholderTextColor={theme.outline}
                  style={[
                    styles.input,
                    styles.multilineInput,
                    { backgroundColor: theme.surfaceContainer, color: theme.onSurface },
                  ]}
                  value={description}
                />
              </View>

              <View style={styles.field}>
                <ThemedText type="smallBold">Due date</ThemedText>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}>
                  <ChoiceChip
                    label="None"
                    selected={dueDay === null}
                    onPress={() => setDueDay(null)}
                  />
                  {days.map((day) => (
                    <ChoiceChip
                      key={day}
                      label={formatDayLabel(day, openedAt)}
                      selected={dueDay === day}
                      onPress={() => setDueDay(day)}
                    />
                  ))}
                </ScrollView>

                {dueDay !== null ? (
                  <Stepper
                    value={formatTimeLabel(withTimeOfDay(dueDay, dueMinutes))}
                    onDecrease={() => nudgeDue(-DUE_STEP)}
                    onIncrease={() => nudgeDue(DUE_STEP)}
                  />
                ) : null}
              </View>

              <View style={styles.field}>
                <ThemedText type="smallBold">Reminder</ThemedText>
                {!supportsReminders ? (
                  <ThemedText type="small" themeColor="onSurfaceVariant">
                    Local reminders run on the iOS and Android app.
                  </ThemedText>
                ) : (
                  <>
                    <View style={styles.switchRow}>
                      <ThemedText type="small" themeColor="onSurfaceVariant">
                        Remind me about this task
                      </ThemedText>
                      <Switch
                        value={reminderOn}
                        onValueChange={setReminderOn}
                        trackColor={{ false: theme.surfaceDim, true: theme.primary }}
                        thumbColor={theme.surfaceContainerLowest}
                      />
                    </View>

                    {reminderOn ? (
                      <>
                        <Stepper
                          value={formatDueChip(reminderAt, openedAt)}
                          onDecrease={() => nudgeReminder(-REMINDER_STEP)}
                          onIncrease={() => nudgeReminder(REMINDER_STEP)}
                        />

                        <View style={styles.chipRow}>
                          <ChoiceChip
                            label="In 5 min"
                            selected={reminderAt === openedAt + REMINDER_STEP}
                            onPress={() => setReminderAt(openedAt + REMINDER_STEP)}
                          />
                          {dueDay !== null ? (
                            <ChoiceChip
                              label="5 min before due"
                              selected={
                                reminderAt ===
                                withTimeOfDay(dueDay, dueMinutes) - REMINDER_STEP
                              }
                              onPress={() =>
                                setReminderAt(withTimeOfDay(dueDay, dueMinutes) - REMINDER_STEP)
                              }
                            />
                          ) : null}
                        </View>

                        {reminderInPast ? (
                          <ThemedText type="small" themeColor="error">
                            Pick a reminder time in the future.
                          </ThemedText>
                        ) : null}

                        {Platform.OS === 'android' && exactAlarmGranted === false ? (
                          <ThemedView type="errorContainer" style={styles.permissionWarning}>
                            <View style={styles.permissionWarningText}>
                              <ThemedText type="smallBold" themeColor="onErrorContainer">
                                Reminders may be late
                              </ThemedText>
                              <ThemedText type="small" themeColor="onErrorContainer">
                                Allow “Alarms & reminders” so Android can deliver them on time.
                              </ThemedText>
                            </View>

                            <Pressable
                              accessibilityRole="button"
                              accessibilityState={{ disabled: requestingExactAlarm }}
                              disabled={requestingExactAlarm}
                              onPress={handleAllowExactAlarms}
                              style={({ pressed }) => [
                                styles.permissionAction,
                                pressed && styles.pressed,
                              ]}>
                              <ThemedText type="smallBold" themeColor="primary">
                                {requestingExactAlarm ? 'Opening…' : 'Allow'}
                              </ThemedText>
                            </Pressable>
                          </ThemedView>
                        ) : null}
                      </>
                    ) : null}
                  </>
                )}
              </View>
            </ScrollView>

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
                    {saving ? 'Saving…' : task ? 'Save changes' : 'Add task'}
                  </ThemedText>
                </View>
              </Pressable>
            </View>
          </ThemedView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function ChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.primary : theme.surfaceContainer,
        },
        pressed && styles.pressed,
      ]}>
      <ThemedText
        type="small"
        style={[styles.chipText, { color: selected ? theme.onPrimary : theme.onSurfaceVariant }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function Stepper({
  value,
  onDecrease,
  onIncrease,
}: {
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  const theme = useTheme();

  return (
    <View style={styles.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Earlier"
        onPress={onDecrease}
        style={({ pressed }) => [
          styles.stepperButton,
          { backgroundColor: theme.surfaceContainer },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'minus', android: 'remove', web: 'remove' }}
          size={14}
          weight="bold"
          tintColor={theme.onSurfaceVariant}
        />
      </Pressable>

      <ThemedText type="smallBold" style={styles.stepperValue}>
        {value}
      </ThemedText>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Later"
        onPress={onIncrease}
        style={({ pressed }) => [
          styles.stepperButton,
          { backgroundColor: theme.surfaceContainer },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'plus', android: 'add', web: 'add' }}
          size={14}
          weight="bold"
          tintColor={theme.onSurfaceVariant}
        />
      </Pressable>
    </View>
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
  form: {
    gap: Spacing.four,
    paddingBottom: Spacing.two,
  },
  formScroll: {
    flexShrink: 1,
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
    minHeight: 88,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
  },
  chipText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    backgroundColor: '#f0f3ff',
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  permissionWarningText: {
    flex: 1,
    gap: Spacing.half,
  },
  permissionAction: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  stepperValue: {
    flex: 1,
    textAlign: 'center',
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
