import AsyncStorage from '@react-native-async-storage/async-storage';

import { StorageKeys } from './storage';

export type WidgetBinding = {
  noteId: string;
};

type BindingMap = Record<string, WidgetBinding>;

type PendingWidgetNote = {
  noteId: string;
  at: number;
};

/** A pending pin is only trusted briefly, in case the launcher was cancelled. */
const PENDING_NOTE_TTL = 3 * 60 * 1000;

async function readBindings(): Promise<BindingMap> {
  try {
    const raw = await AsyncStorage.getItem(StorageKeys.widgetBindings);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as BindingMap) : {};
  } catch {
    return {};
  }
}

async function writeBindings(bindings: BindingMap) {
  await AsyncStorage.setItem(StorageKeys.widgetBindings, JSON.stringify(bindings));
}

export async function getWidgetBindings() {
  return readBindings();
}

export async function getWidgetBinding(widgetId: number): Promise<WidgetBinding | null> {
  const bindings = await readBindings();
  return bindings[String(widgetId)] ?? null;
}

export async function setWidgetBinding(widgetId: number, noteId: string) {
  const bindings = await readBindings();
  bindings[String(widgetId)] = { noteId };
  await writeBindings(bindings);
}

export async function removeWidgetBinding(widgetId: number) {
  const bindings = await readBindings();
  if (!(String(widgetId) in bindings)) return;
  delete bindings[String(widgetId)];
  await writeBindings(bindings);
}

export async function removeWidgetBindingsForNote(noteId: string) {
  const bindings = await readBindings();
  let changed = false;
  for (const [widgetId, binding] of Object.entries(bindings)) {
    if (binding.noteId === noteId) {
      delete bindings[widgetId];
      changed = true;
    }
  }
  if (changed) {
    await writeBindings(bindings);
  }
}

export async function setPendingWidgetNote(noteId: string) {
  const pending: PendingWidgetNote = { noteId, at: Date.now() };
  await AsyncStorage.setItem(StorageKeys.pendingWidgetNote, JSON.stringify(pending));
}

async function readPending(): Promise<PendingWidgetNote | null> {
  try {
    const raw = await AsyncStorage.getItem(StorageKeys.pendingWidgetNote);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingWidgetNote>;
    if (typeof parsed.noteId !== 'string' || typeof parsed.at !== 'number') return null;
    if (Date.now() - parsed.at > PENDING_NOTE_TTL) return null;
    return { noteId: parsed.noteId, at: parsed.at };
  } catch {
    return null;
  }
}

/** Read without consuming; the configuration screen is the one that consumes it. */
export async function readPendingWidgetNote(): Promise<string | null> {
  const pending = await readPending();
  return pending?.noteId ?? null;
}

/** Consume the pending note so a later widget does not inherit it. */
export async function takePendingWidgetNote(): Promise<string | null> {
  const pending = await readPending();
  await AsyncStorage.removeItem(StorageKeys.pendingWidgetNote);
  return pending?.noteId ?? null;
}

export async function clearPendingWidgetNote() {
  await AsyncStorage.removeItem(StorageKeys.pendingWidgetNote);
}
