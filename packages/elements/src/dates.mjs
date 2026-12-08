/**
 * Date-only arithmetic. ISO dates stay civil dates: no local timezone conversion.
 * A date-only string is never parsed with `new Date(iso)`, which is UTC midnight
 * and shifts the calendar day in timezones behind UTC.
 */

const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year, month) {
  if (month === 2 && isLeapYear(year)) return 29;
  return MONTH_LENGTHS[month - 1];
}

export function parseISODate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function formatISODate(date) {
  const year = String(date.year).padStart(4, '0');
  const month = String(date.month).padStart(2, '0');
  const day = String(date.day).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toUTCDate(date) {
  return new Date(Date.UTC(date.year, date.month - 1, date.day));
}

export function compareDates(a, b) {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function addDays(date, amount) {
  const utc = new Date(Date.UTC(date.year, date.month - 1, date.day + amount));
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() };
}

export function addMonths(date, amount) {
  const index = date.year * 12 + (date.month - 1) + amount;
  const year = Math.floor(index / 12);
  const month = index - year * 12 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

export function weekday(date) {
  return toUTCDate(date).getUTCDay();
}

export function startOfWeek(date, weekStartsOn) {
  const delta = (weekday(date) - weekStartsOn + 7) % 7;
  return addDays(date, -delta);
}

export function monthGrid(year, month, weekStartsOn) {
  const start = startOfWeek({ year, month, day: 1 }, weekStartsOn);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function weekDates(anchor, weekStartsOn) {
  const start = startOfWeek(anchor, weekStartsOn);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

/** Intl firstDay is 1–7 (Monday–Sunday). Returns 0–6, Sunday = 0. */
export function weekStartFromLocale(locale) {
  try {
    const loc = new Intl.Locale(locale || 'en');
    const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && Number.isInteger(info.firstDay)) return info.firstDay % 7;
  } catch {
    /* Unknown locale tags fall back to Sunday. */
  }
  return 0;
}

export function formatDate(date, locale, options) {
  return new Intl.DateTimeFormat(locale || undefined, {
    timeZone: 'UTC',
    ...options,
  }).format(toUTCDate(date));
}

export function parseTime(value) {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value || '');
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

export function formatTime(value, locale) {
  const time = parseTime(value);
  if (!time) return value || '';
  return new Intl.DateTimeFormat(locale || undefined, {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(Date.UTC(1970, 0, 1, time.hour, time.minute)));
}
