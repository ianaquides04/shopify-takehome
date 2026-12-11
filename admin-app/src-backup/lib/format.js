const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });
const moneyFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const relFmt = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export const formatDate = (iso) => (iso ? dateFmt.format(new Date(iso)) : 'Not set');
export const formatShortDate = (iso) => (iso ? shortFmt.format(new Date(iso)) : 'Not set');
export const formatDateTime = (iso) =>
  iso ? `${dateFmt.format(new Date(iso))}, ${timeFmt.format(new Date(iso))}` : 'Not set';
export const formatTime = (iso) => timeFmt.format(new Date(iso));
export const formatDayHeading = (iso) => dayFmt.format(new Date(iso));
export const formatPrice = (value) => (value == null || value === '' ? '—' : moneyFmt.format(Number(value)));
export const formatNumber = (n) => new Intl.NumberFormat('en').format(n);

export function formatRelative(iso, nowMs = Date.now()) {
  const diff = new Date(iso).getTime() - nowMs;
  const abs = Math.abs(diff);
  const min = 60 * 1000;
  if (abs < min) return 'just now';
  if (abs < 60 * min) return relFmt.format(Math.round(diff / min), 'minute');
  if (abs < 24 * 60 * min) return relFmt.format(Math.round(diff / (60 * min)), 'hour');
  if (abs < 30 * 24 * 60 * min) return relFmt.format(Math.round(diff / (24 * 60 * min)), 'day');
  return formatDate(iso);
}

export const pluralize = (n, one, many = `${one}s`) => `${formatNumber(n)} ${n === 1 ? one : many}`;

/* Convert between ISO strings and <input type="datetime-local"> values (local time) */
export function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null);

/* Break a millisecond gap into days / hours / minutes for the countdown */
export function countdownParts(ms) {
  const safe = Math.max(0, ms);
  const days = Math.floor(safe / 86400000);
  const hours = Math.floor((safe % 86400000) / 3600000);
  const minutes = Math.floor((safe % 3600000) / 60000);
  return { days, hours, minutes };
}
