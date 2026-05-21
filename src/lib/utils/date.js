// FILE: /src/lib/utils/date.js

function padDatePart(value) {
  return String(value).padStart(2, '0');
}

function formatDateToIsoDayKey(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = padDatePart(date.getMonth() + 1);
  const day = padDatePart(date.getDate());

  return `${year}-${month}-${day}`;
}

export function normalizeDate(value) {
  if (!value) return null;

  // already Date
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  // Firestore Timestamp
  if (typeof value?.toDate === 'function') {
    const date = value.toDate();
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // Firestore raw object { seconds, nanoseconds }
  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const date = new Date(value.seconds * 1000);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // string / number
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

export function formatDisplayDate(value) {
  const date = normalizeDate(value);
  if (!date) return '';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatEntryTime(value) {
  const date = normalizeDate(value);
  if (!date) return '';

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRange(start, end) {
  const startDate = normalizeDate(start);
  const endDate = normalizeDate(end);

  if (!startDate || !endDate) return '';

  return `${formatDisplayDate(startDate)} — ${formatDisplayDate(endDate)}`;
}

export function getTodayKey() {
  return formatDateToIsoDayKey(new Date());
}

export function isIsoDayKey(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || '').trim());
}

function parseIsoDayKey(value) {
  if (!isIsoDayKey(value)) {
    return null;
  }

  const [year, month, day] = String(value).split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function addDaysToDayKey(dayKey, deltaDays = 0) {
  const date = parseIsoDayKey(dayKey);

  if (!date) {
    return '';
  }

  date.setDate(date.getDate() + Math.trunc(Number(deltaDays || 0)));
  return formatDateToIsoDayKey(date);
}

export function getWeekdayFromDayKey(dayKey) {
  const date = parseIsoDayKey(dayKey);
  return date ? date.getDay() : -1;
}

export function enumerateDayKeys(startDayKey, endDayKey, options = {}) {
  if (
    !isIsoDayKey(startDayKey) ||
    !isIsoDayKey(endDayKey) ||
    startDayKey > endDayKey
  ) {
    return [];
  }

  const maxDays = Math.max(Number(options.maxDays || Infinity), 0);
  const dayKeys = [];
  let cursor = startDayKey;

  while (cursor && cursor <= endDayKey && dayKeys.length < maxDays) {
    dayKeys.push(cursor);
    cursor = addDaysToDayKey(cursor, 1);
  }

  return dayKeys;
}

export function toIsoDayKey(value) {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return '';
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)) {
      return trimmedValue;
    }

    const normalizedFromString = normalizeDate(trimmedValue);
    return normalizedFromString
      ? formatDateToIsoDayKey(normalizedFromString)
      : '';
  }

  if (
    value instanceof Date ||
    typeof value === 'number' ||
    typeof value?.toDate === 'function' ||
    (typeof value === 'object' && typeof value.seconds === 'number')
  ) {
    const normalizedDate = normalizeDate(value);
    return normalizedDate ? formatDateToIsoDayKey(normalizedDate) : '';
  }

  if (typeof value === 'object') {
    const nestedCandidate =
      value.dayId ??
      value.date ??
      value.startDate ??
      value.endDate ??
      value.value ??
      value.id ??
      '';

    if (nestedCandidate && nestedCandidate !== value) {
      return toIsoDayKey(nestedCandidate);
    }
  }

  return '';
}

// FILE: /src/lib/utils/date.js
