import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { SectionCard } from '@/components/section-card';
import { ThemedText } from '@/components/themed-text';

const icon = { ios: 'note.text', android: 'description', web: 'description' } as const;

export default function NotesScreen() {
  return (
    <Screen>
      <ThemedText type="subtitle">Notes</ThemedText>
      <SectionCard title="Coming next">
        <EmptyState
          icon={icon}
          title="Notes are on the way"
          hint="Writing, pinning and editing notes lands in a later step."
        />
      </SectionCard>
    </Screen>
  );
}
