import { SymbolView } from 'expo-symbols';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type WidgetHelpSheetProps = {
  visible: boolean;
  onClose: () => void;
};

const steps = [
  'Go to your home screen.',
  'Long-press an empty space, then tap Widgets.',
  'Find Digi Desk and choose Sticky note.',
  'Place the widget where you want it.',
];

export function WidgetHelpSheet({ visible, onClose }: WidgetHelpSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close widget instructions"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />

        <ThemedView
          type="surfaceContainerLowest"
          style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.four }]}>
          <View style={styles.grabber} />

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <View style={[styles.iconWrap, { backgroundColor: theme.primaryFixed }]}>
                <SymbolView
                  name={{ ios: 'square.grid.2x2', android: 'widgets', web: 'widgets' }}
                  size={22}
                  tintColor={theme.primary}
                />
              </View>

              <View style={styles.headerText}>
                <ThemedText type="code" themeColor="primary" style={styles.eyebrow}>
                  STICKY NOTE WIDGET
                </ThemedText>
                <ThemedText style={styles.title}>Add it manually</ThemedText>
              </View>
            </View>

            <ThemedText type="small" themeColor="onSurfaceVariant">
              Android lets your launcher decide whether to show a pin prompt. Some launchers, including
              Xiaomi/Redmi, often skip it.
            </ThemedText>

            <View style={styles.steps}>
              {steps.map((step, index) => (
                <View key={step} style={styles.step}>
                  <View style={[styles.stepNumber, { backgroundColor: theme.primary }]}>
                    <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                      {index + 1}
                    </ThemedText>
                  </View>
                  <ThemedText type="small" style={styles.stepText}>
                    {step}
                  </ThemedText>
                </View>
              ))}
            </View>

            <ThemedView type="surfaceContainer" style={styles.tip}>
              <ThemedText type="small" themeColor="onSurfaceVariant">
                The note you picked from Digi Desk is remembered for 15 minutes. If the picker asks,
                choose it again.
              </ThemedText>
            </ThemedView>
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
            <View style={[styles.closeButtonInner, { backgroundColor: theme.primary }]}>
              <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                Got it
              </ThemedText>
            </View>
          </Pressable>
        </ThemedView>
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
  sheet: {
    width: '100%',
    maxWidth: 720,
    maxHeight: '88%',
    alignSelf: 'center',
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  grabber: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#d6dae7',
    marginBottom: Spacing.two,
  },
  content: {
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: Spacing.half,
  },
  eyebrow: {
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  steps: {
    gap: Spacing.three,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
    paddingTop: 2,
  },
  tip: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  closeButton: {
    width: '100%',
  },
  closeButtonInner: {
    borderRadius: Spacing.four,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
