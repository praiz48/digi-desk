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

/** "Today · 4:00 PM", "Tomorrow · 9:30 AM", "Nov 24". */
export function formatDueLabel(ts: number) {
  if (isToday(ts)) return `Today · ${formatTime(ts)}`;
  if (isTomorrow(ts)) return `Tomorrow · ${formatTime(ts)}`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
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
