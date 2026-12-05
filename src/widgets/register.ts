import { isStickyWidgetSupported } from '@/lib/widget-support';

if (isStickyWidgetSupported()) {
  // The library calls getEnforcing on import, so it must stay behind the
  // native-module check above. Expo Go, web and iOS skip this block entirely.
  const { registerWidgetConfigurationScreen, registerWidgetTaskHandler } =
    require('react-native-android-widget') as typeof import('react-native-android-widget');
  const { StickyNoteConfigurationScreen } =
    require('./sticky-note-configuration-screen') as typeof import('./sticky-note-configuration-screen');
  const { stickyNoteTaskHandler } =
    require('./sticky-note-task-handler') as typeof import('./sticky-note-task-handler');

  registerWidgetTaskHandler(stickyNoteTaskHandler);
  registerWidgetConfigurationScreen(StickyNoteConfigurationScreen);
}
