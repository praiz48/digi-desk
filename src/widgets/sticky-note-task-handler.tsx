import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { useNoteStore } from '@/store/noteStore';

import {
  getWidgetBinding,
  readPendingWidgetNote,
  removeWidgetBinding,
  setWidgetBinding,
} from '@/lib/widget-bindings';

import { StickyNoteWidget } from './sticky-note-widget';

async function hydrateNotes() {
  if (!useNoteStore.persist.hasHydrated()) {
    await useNoteStore.persist.rehydrate();
  }
}

/**
 * Headless entry point Android calls for widget lifecycle events. The note
 * store is persisted, so hydrate it before looking up the bound note.
 */
export async function stickyNoteTaskHandler({
  widgetInfo,
  widgetAction,
  renderWidget,
}: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') {
    await removeWidgetBinding(widgetInfo.widgetId);
    return;
  }

  // Our only click action is OPEN_URI, which Android handles natively.
  if (widgetAction === 'WIDGET_CLICK') return;

  try {
    await hydrateNotes();

    const notes = useNoteStore.getState().notes;
    let binding = await getWidgetBinding(widgetInfo.widgetId);

    if (!binding && widgetAction === 'WIDGET_ADDED') {
      const pendingId = await readPendingWidgetNote();
      const pendingNote = pendingId
        ? notes.find((note) => note.id === pendingId)
        : undefined;

      if (pendingNote) {
        await setWidgetBinding(widgetInfo.widgetId, pendingNote.id);
        binding = { noteId: pendingNote.id };
      }
    }

    const note = binding ? notes.find((item) => item.id === binding.noteId) : undefined;

    renderWidget(
      <StickyNoteWidget
        note={note}
        missing={Boolean(binding) && !note}
        widgetInfo={widgetInfo}
      />
    );
  } catch {
    renderWidget(<StickyNoteWidget widgetInfo={widgetInfo} />);
  }
}
