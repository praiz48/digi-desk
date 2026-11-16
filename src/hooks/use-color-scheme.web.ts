/**
 * Light mode only for now. Returning a constant keeps the server and client
 * render in agreement during static/server output.
 */
export function useColorScheme() {
  return 'light' as const;
}
