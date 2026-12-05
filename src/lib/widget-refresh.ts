import { createElement } from 'react';

import { useNoteStore } from '@/store/noteStore';

import { getWidgetBindings, setPendingWidgetNote, clearPendingWidgetNote } from './widget-bindings';
import { isStickyWidgetSupported, STICKY_NOTE_WIDGET } from './widget-support';

/**
 * Push the latest note data into every home-screen widget.
 *
 * The widget library is imported lazily so Expo Go, web and iOS never touch
 * its `getEnforcing` native module call.
 */
export async function refreshStickyNoteWidgets() {
  if (!isStickyWidgetSupported()) return;

  try {
    const [{ requestWidgetUpdate }, { StickyNoteWidget }, bindings] = await Promise.all([
      import('react-native-android-widget'),
      import('@/widgets/sticky-note-widget'),
      getWidgetBindings(),
    ]);

    const notes = useNoteStore.getState().notes;

    await requestWidgetUpdate({
      widgetName: STICKY_NOTE_WIDGET,
      renderWidget: (widgetInfo) => {
        const binding = bindings[String(widgetInfo.widgetId)];
        const note = binding ? notes.find((item) => item.id === binding.noteId) : undefined;
        return createElement(StickyNoteWidget, { note, widgetInfo });
      },
    });
  } catch {
    // Widgets are optional; never let a refresh failure affect the notes UI.
  }
}

/**
 * Ask the launcher to pin a StickyNote widget, remembering which note the
 * widget should open with. Returns false when the launcher cannot pin widgets.
 */
export async function pinStickyNote(noteId: string) {
  if (!isStickyWidgetSupported()) return false;

  try {
    const { requestPinWidget } = await import('react-native-android-widget');
    await setPendingWidgetNote(noteId);
    const accepted = await requestPinWidget({ widgetName: STICKY_NOTE_WIDGET });
    if (!accepted) {
      await clearPendingWidgetNote();
    }
    return accepted;
  } catch {
    await clearPendingWidgetNote();
    return false;
  }
}
