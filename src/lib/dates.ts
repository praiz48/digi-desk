const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

export function startOfDay(ts: number) {
  const date = new Date(ts);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function isSameDay(a: number, b: number) {
  return startOfDay(a) === startOfDay(b);
}

export function isToday(ts: number, now = Date.now()) {
  return isSameDay(ts, now);
}

export function isTomorrow(ts: number, now = Date.now()) {
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return isSameDay(ts, tomorrow.getTime());
}

function isYesterday(ts: number, now = Date.now()) {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(ts, yesterday.getTime());
}

export function isOverdue(ts: number, now = Date.now()) {
  return ts < now;
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** "4:30 PM". */
export function formatTimeLabel(ts: number) {
  return formatTime(ts);
}

/** "Today", "Tomorrow", "Mon, 1 Dec". */
export function formatDayLabel(ts: number, now = Date.now()) {
  if (isToday(ts, now)) return 'Today';
  if (isTomorrow(ts, now)) return 'Tomorrow';
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** "Today · 4:30 PM", used by task cards and chips. */
export function formatDueChip(ts: number, now = Date.now()) {
  return `${formatDayLabel(ts, now)} · ${formatTimeLabel(ts)}`;
}

/** "Today · 4:00 PM", "Tomorrow · 9:30 AM", "Nov 24". */
export function formatDueLabel(ts: number) {
  if (isToday(ts)) return `Today · ${formatTime(ts)}`;
  if (isTomorrow(ts)) return `Tomorrow · ${formatTime(ts)}`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function startOfToday(now = Date.now()) {
  return startOfDay(now);
}

export function addDays(ts: number, days: number) {
  const date = new Date(ts);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

/** Minutes since midnight for a timestamp. */
export function getMinutesOfDay(ts: number) {
  const date = new Date(ts);
  return date.getHours() * 60 + date.getMinutes();
}

/** Combine a start-of-day timestamp with minutes since midnight. */
export function withTimeOfDay(dayTs: number, minutes: number) {
  const date = new Date(dayTs);
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date.getTime();
}

/** "Monday, 16 November". */
export function formatHeaderDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** "Just now", "12m ago", "3h ago", "Yesterday", "Nov 24". */
export function formatRelativeUpdate(ts: number) {
  const diff = Date.now() - ts;
  if (diff < MINUTE) return 'Just now';
  if (diff < HOUR) return `${Math.max(1, Math.round(diff / MINUTE))}m ago`;
  if (diff < 24 * HOUR) return `${Math.round(diff / HOUR)}h ago`;
  if (isYesterday(ts)) return 'Yesterday';
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function getGreeting(ts = Date.now()) {
  const hours = new Date(ts).getHours();
  if (hours < 12) return 'Good morning';
  if (hours < 18) return 'Good afternoon';
  return 'Good evening';
}
