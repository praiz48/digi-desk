import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

export const StorageKeys = {
  tasks: 'digidesk.tasks.v1',
  notes: 'digidesk.notes.v1',
  widgetBindings: 'digidesk.widget-bindings.v1',
  pendingWidgetNote: 'digidesk.widget-pending-note.v1',
} as const;

/**
 * AsyncStorage's web build reads `window.localStorage` directly, so on the
 * server pass (Expo Router renders routes during static/server output) we hand
 * zustand a no-op store instead. The client hydrates from real storage.
 */
const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

function resolveStorage() {
  if (Platform.OS === 'web' && typeof window === 'undefined') {
    return serverStorage;
  }
  return AsyncStorage;
}

/** Persist storage backed by AsyncStorage (localStorage on web). */
export function createPersistStorage<T>() {
  return createJSONStorage<T>(resolveStorage);
}
