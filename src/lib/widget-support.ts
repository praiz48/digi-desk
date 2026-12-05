import { Platform, TurboModuleRegistry } from 'react-native';

export const STICKY_NOTE_WIDGET = 'StickyNote';

/**
 * The widget library calls `getEnforcing` as soon as it is imported, which
 * throws in Expo Go, web and iOS. Check for the native module first and only
 * load the library behind that guard.
 */
export function isStickyWidgetSupported() {
  if (Platform.OS !== 'android') return false;
  return TurboModuleRegistry.get('AndroidWidget') != null;
}
