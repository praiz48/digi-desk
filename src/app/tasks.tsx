import { SectionCard } from '@/components/section-card';
import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

const icon = { ios: 'checklist', android: 'checklist', web: 'checklist' } as const;

export default function TasksScreen() {
  return (
    <Screen>
      <ThemedText type="subtitle">Tasks</ThemedText>
      <SectionCard title="Coming next">
        <EmptyState
          icon={icon}
          title="Task list is on the way"
          hint="Adding, completing and reminding tasks lands in the next step."
        />
      </SectionCard>
    </Screen>
  );
}
