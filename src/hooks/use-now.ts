import { useSyncExternalStore } from 'react';

const TICK_MS = 60 * 1000;
const INITIAL_NOW = Date.now();

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, TICK_MS);
  return () => clearInterval(id);
}

function getSnapshot() {
  return Math.floor(Date.now() / TICK_MS);
}

function getServerSnapshot() {
  return Math.floor(INITIAL_NOW / TICK_MS);
}

/**
 * Current timestamp (ms), refreshed once a minute.
 * Uses an external store so the clock is read outside of render.
 */
export function useNow() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) * TICK_MS;
}
