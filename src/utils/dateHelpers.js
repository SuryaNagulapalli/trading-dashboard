// src/utils/dateHelpers.js

/**
 * Format date to display string
 */
export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '—';
  const date = new Date(dateStr + 'T00:00:00');
  const defaults = { day: '2-digit', month: 'short', year: 'numeric' };
  return date.toLocaleDateString('en-IN', { ...defaults, ...options });
}

/**
 * Get today's date as YYYY-MM-DD
 */
export function getToday() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get start of range based on period
 */
export function getRangeStart(period) {
  const now = new Date();
  switch (period) {
    case '1W':
      now.setDate(now.getDate() - 7);
      break;
    case '1M':
      now.setMonth(now.getMonth() - 1);
      break;
    case '6M':
      now.setMonth(now.getMonth() - 6);
      break;
    case '1Y':
      now.setFullYear(now.getFullYear() - 1);
      break;
    default:
      break;
  }
  return now.toISOString().split('T')[0];
}

/**
 * Get all days in a month as YYYY-MM-DD strings
 */
export function getDaysInMonth(year, month) {
  const days = [];
  const daysCount = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= daysCount; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    days.push(`${year}-${mm}-${dd}`);
  }
  return days;
}

/**
 * Get first weekday of month (0=Sun, 1=Mon...)
 */
export function getFirstWeekday(year, month) {
  return new Date(year, month, 1).getDay();
}

/**
 * Get week number of year
 */
export function getWeekNumber(dateStr) {
  const date = new Date(dateStr);
  const start = new Date(date.getFullYear(), 0, 1);
  const diff = date - start;
  const oneWeek = 1000 * 60 * 60 * 24 * 7;
  return Math.floor(diff / oneWeek);
}

/**
 * Get last 12 months as YYYY-MM strings
 */
export function getLast12Months() {
  const months = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

/**
 * Check if date is today
 */
export function isToday(dateStr) {
  return dateStr === getToday();
}

/**
 * Check if date is in the future
 */
export function isFuture(dateStr) {
  return dateStr > getToday();
}
