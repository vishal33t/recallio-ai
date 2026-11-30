// Shared India (IST, UTC+05:30) date helpers for deadlines and reminders.
// India does not observe daylight saving, so a fixed offset is correct.

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateOnly(dateString) {
  if (!dateString) return null;

  const match = String(dateString).match(DATE_ONLY);
  if (!match) return null;

  const [, year, month, day] = match;
  return { year, month, day };
}

/**
 * YYYY-MM-DD -> Date for 11:59:59 PM IST on that day.
 * Returns null for missing or invalid input.
 */
export function createIndiaDeadlineDate(dateString) {
  const parts = parseDateOnly(dateString);
  if (!parts) return null;

  const date = new Date(
    `${parts.year}-${parts.month}-${parts.day}T23:59:59+05:30`
  );

  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * YYYY-MM-DD -> Date for 9:00 AM IST on the day before the deadline.
 * Returns null for missing or invalid input.
 */
export function createIndiaReminderDate(dateString) {
  const parts = parseDateOnly(dateString);
  if (!parts) return null;

  const deadlineMorning = new Date(
    `${parts.year}-${parts.month}-${parts.day}T09:00:00+05:30`
  );

  if (Number.isNaN(deadlineMorning.getTime())) return null;

  const reminderDate = new Date(deadlineMorning);
  reminderDate.setUTCDate(reminderDate.getUTCDate() - 1);

  return reminderDate;
}

/**
 * Guard against implausible AI-extracted dates (e.g. a misread year).
 * A deadline is accepted only if it is within [-1 year, +3 years] of now.
 */
export function isPlausibleDeadline(date, now = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return false;

  const min = new Date(now);
  min.setFullYear(min.getFullYear() - 1);

  const max = new Date(now);
  max.setFullYear(max.getFullYear() + 3);

  return date >= min && date <= max;
}
