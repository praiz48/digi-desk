import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StatCardProps = {
  label: string;
  value: ReactNode;
  accent?: boolean;
};

export function StatCard({ label, value, accent = false }: StatCardProps) {
  const theme = useTheme();

  return (
    <ThemedView type="surfaceContainer" style={styles.card}>
      <ThemedText type="subtitle" style={[styles.value, accent && { color: theme.primary }]}>
        {value}
      </ThemedText>
      <ThemedText type="small" themeColor="onSurfaceVariant" numberOfLines={1}>
        {label}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Spacing.four,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    gap: Spacing.half,
  },
  value: {
    fontSize: 30,
    lineHeight: 36,
  },
});
