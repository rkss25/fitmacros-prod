import { formatDisplayDate, getTodayKey, toIsoDayKey } from './date';

export const DATE_RANGE_PRESET_DAY_COUNTS = {
  7: 7,
  14: 14,
  30: 30,
  90: 90,
  '6m': 183,
  '1y': 365,
};

export function getPresetDayCount(preset) {
  return DATE_RANGE_PRESET_DAY_COUNTS[preset] || null;
}

function getSortedHistoryDayIds(historyDays = []) {
  return historyDays
    .map((day) => toIsoDayKey(day?.dayId || day))
    .filter(Boolean)
    .sort();
}

function getFallbackDateRange(historyDays = []) {
  const sortedDayIds = getSortedHistoryDayIds(historyDays);
  const fallbackEnd = sortedDayIds[sortedDayIds.length - 1] || getTodayKey();
  const fallbackStart = sortedDayIds[0] || fallbackEnd;

  return {
    fallbackStart,
    fallbackEnd,
  };
}

function normalizeIsoRangeValue(value, fallback = '') {
  return toIsoDayKey(value) || fallback;
}

export function shiftIsoDate(isoDate, dayOffset) {
  const safeIsoDate = normalizeIsoRangeValue(isoDate);

  if (!safeIsoDate) {
    return '';
  }

  const date = new Date(`${safeIsoDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  date.setDate(date.getDate() + dayOffset);

  return toIsoDayKey(date);
}

export function formatDateRangeDisplay(value) {
  const safeIsoDate = normalizeIsoRangeValue(value);

  if (!safeIsoDate) {
    return '';
  }

  return formatDisplayDate(safeIsoDate).replace(/ /g, '-');
}

export function getPresetDateRange(preset, historyDays = []) {
  const { fallbackStart, fallbackEnd } = getFallbackDateRange(historyDays);
  const dayCount = getPresetDayCount(preset);

  if (!dayCount) {
    return {
      startDate: fallbackStart,
      endDate: fallbackEnd,
    };
  }

  const shiftedStartDate = shiftIsoDate(fallbackEnd, -(dayCount - 1));

  return {
    startDate: shiftedStartDate || fallbackStart,
    endDate: fallbackEnd,
  };
}

export function normalizeDateRange(startDate, endDate, historyDays = []) {
  const { fallbackStart, fallbackEnd } = getFallbackDateRange(historyDays);

  const safeStart = normalizeIsoRangeValue(startDate, fallbackStart);
  const safeEnd = normalizeIsoRangeValue(endDate, fallbackEnd);

  if (safeStart <= safeEnd) {
    return {
      startDate: safeStart,
      endDate: safeEnd,
    };
  }

  return {
    startDate: safeEnd,
    endDate: safeStart,
  };
}

export function getInclusiveDayCount(startDate, endDate) {
  const safeStart = normalizeIsoRangeValue(startDate);
  const safeEnd = normalizeIsoRangeValue(endDate);

  if (!safeStart || !safeEnd) {
    return 1;
  }

  const start = new Date(`${safeStart}T00:00:00`);
  const end = new Date(`${safeEnd}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 1;
  }

  const milliseconds = end.getTime() - start.getTime();

  return Math.max(Math.floor(milliseconds / 86400000) + 1, 1);
}

export function getDateRangeSummary(startDate, endDate) {
  const safeStart = normalizeIsoRangeValue(startDate);
  const safeEnd = normalizeIsoRangeValue(endDate);

  if (!safeStart || !safeEnd) {
    return 'No range selected';
  }

  if (safeStart === safeEnd) {
    return formatDateRangeDisplay(safeStart);
  }

  return `${formatDateRangeDisplay(safeStart)} — ${formatDateRangeDisplay(
    safeEnd
  )}`;
}

export function findOptionByValue(
  value,
  primaryOptions = [],
  moreOptions = []
) {
  return [...primaryOptions, ...moreOptions].find(
    (option) => option.value === value
  );
}

export function getMoreButtonLabel(
  selectedValue,
  primaryOptions = [],
  moreOptions = []
) {
  const isPrimary = primaryOptions.some(
    (option) => option.value === selectedValue
  );

  if (isPrimary) {
    return 'More';
  }

  const selectedOption = findOptionByValue(
    selectedValue,
    primaryOptions,
    moreOptions
  );

  return selectedOption?.label || 'More';
}

export function isMoreOptionSelected(
  selectedValue,
  primaryOptions = [],
  moreOptions = []
) {
  return Boolean(
    !primaryOptions.some((option) => option.value === selectedValue) &&
      moreOptions.some((option) => option.value === selectedValue)
  );
}

// FILE: /src/lib/utils/dateRange.js
