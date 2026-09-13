import type { DateTimeFieldMode } from './DateTimeField.types';

function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function formatDateTimeFieldValue(value: Date, mode: DateTimeFieldMode) {
  if (mode === 'time') {
    return `${pad(value.getHours())}:${pad(value.getMinutes())}`;
  }

  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

export function parseDateTimeFieldValue(
  rawValue: string,
  mode: DateTimeFieldMode,
  previousValue: Date,
) {
  if (mode === 'time') {
    const match = /^(\d{2}):(\d{2})$/.exec(rawValue);
    if (!match) return null;

    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return null;

    const next = new Date(previousValue);
    next.setHours(hours, minutes, 0, 0);
    return next;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawValue);
  if (!match) return null;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const next = new Date(previousValue);
  next.setFullYear(year, monthIndex, day);

  if (
    next.getFullYear() !== year
    || next.getMonth() !== monthIndex
    || next.getDate() !== day
  ) {
    return null;
  }

  return next;
}

export function formatDateTimeFieldDisplay(value: Date, mode: DateTimeFieldMode) {
  if (mode === 'time') {
    return value.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return value.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
