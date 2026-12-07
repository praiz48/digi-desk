"use no memo";

import type { WidgetInfo } from 'react-native-android-widget';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

import { formatRelativeUpdate } from '@/lib/dates';
import { getNotePalette, type NotePalette } from '@/lib/note-colors';
import type { Note } from '@/types/note';

type StickyNoteWidgetProps = {
  note?: Note | null;
  widgetInfo: WidgetInfo;
  /** True when a widget was bound to a note that no longer exists. */
  missing?: boolean;
};

const emptyPalette: NotePalette = {
  background: '#F0F3FF',
  ink: '#444653',
  muted: '#747685',
  border: '#C4C5D5',
};

export function StickyNoteWidget({ note, widgetInfo, missing = false }: StickyNoteWidgetProps) {
  const palette = note ? getNotePalette(note.id) : emptyPalette;

  const title = note ? note.title || 'Untitled note' : missing ? 'Note removed' : 'Choose a note';
  const body = note
    ? note.body || 'Tap to open in Digi Desk.'
    : missing
      ? 'This note was deleted. Tap to open Digi Desk.'
      : 'Tap to open Digi Desk and pick a note for this widget.';
  const footer = note ? `Digi Desk · ${formatRelativeUpdate(note.updatedAt)}` : 'Digi Desk';

  const height = Number.isFinite(widgetInfo.height) ? widgetInfo.height : 150;
  const bodyLines = Math.max(2, Math.min(12, Math.floor((height - 78) / 18)));

  // A tiny deterministic tilt makes each note feel hand-placed.
  const tilt = ((widgetInfo.widgetId % 5) - 2) * 0.6;

  return (
    <FlexWidget
      accessibilityLabel={note ? `Open ${title} in Digi Desk` : 'Open Digi Desk notes'}
      clickAction="OPEN_URI"
      clickActionData={{ uri: 'digidesk://notes' }}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: palette.background,
        borderColor: palette.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        rotation: tilt,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}>
      <FlexWidget style={{ width: 'match_parent', flexDirection: 'column' }}>
        <TextWidget
          maxLines={2}
          text={title}
          truncate="END"
          style={{
            color: palette.ink,
            fontSize: 16,
            fontWeight: '700',
            lineHeight: 20,
          }}
        />
        <TextWidget
          maxLines={bodyLines}
          text={body}
          truncate="END"
          style={{
            color: palette.muted,
            fontSize: 12,
            lineHeight: 17,
            marginTop: 6,
          }}
        />
      </FlexWidget>

      <TextWidget
        maxLines={1}
        text={footer}
        truncate="END"
        style={{
          color: palette.muted,
          fontSize: 9,
          letterSpacing: 0.5,
          lineHeight: 12,
        }}
      />
    </FlexWidget>
  );
}
