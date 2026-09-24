import { AUTO_LOG_TIMING_MODES } from '../../../domain/templates';
import { getTodayKey } from '../../../lib/utils/date';

export const DEFAULT_RECURRING_DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6];

export const RECURRING_DAY_OPTIONS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
];

export function createInitialRecurringForm(todayKey = getTodayKey()) {
  return {
    enabled: true,
    timingMode: AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT,
    scheduledMinuteOfDay: 480,
    isInfinite: true,
    startDate: todayKey,
    endDate: '',
    daysOfWeek: [...DEFAULT_RECURRING_DAYS_OF_WEEK],
  };
}

export function normalizeRecurringDaysOfWeek(value) {
  if (!Array.isArray(value)) {
    return [...DEFAULT_RECURRING_DAYS_OF_WEEK];
  }

  const uniqueDays = Array.from(
    new Set(
      value
        .map((entry) => Number(entry))
        .filter((entry) => Number.isInteger(entry) && entry >= 0 && entry <= 6)
    )
  );

  if (!uniqueDays.length) {
    return [];
  }

  return uniqueDays.sort((left, right) => left - right);
}

export function buildRecurringFormFromTemplate(
  template,
  todayKey = getTodayKey()
) {
  const recurringLog = template?.recurringLog;

  if (!recurringLog) {
    return createInitialRecurringForm(todayKey);
  }

  const startDate = String(recurringLog.startDate || '').trim() || todayKey;
  const isInfinite = recurringLog.isInfinite !== false;

  return {
    enabled:
      recurringLog.enabled === undefined ? true : Boolean(recurringLog.enabled),
    isInfinite,
    timingMode: recurringLog.timingMode || AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT,
    scheduledMinuteOfDay: Number.isInteger(recurringLog.scheduledMinuteOfDay) ? recurringLog.scheduledMinuteOfDay : 480,
    startDate,
    endDate: isInfinite ? '' : String(recurringLog.endDate || '').trim(),
    daysOfWeek: normalizeRecurringDaysOfWeek(recurringLog.daysOfWeek),
  };
}

export function updateRecurringFormState(
  previous,
  key,
  value,
  todayKey = getTodayKey()
) {
  if (key === 'enabled') {
    if (!value) {
      return {
        ...previous,
        enabled: false,
      };
    }

    return {
      ...previous,
      enabled: true,
      startDate: previous.startDate || todayKey,
      daysOfWeek: previous.daysOfWeek.length
        ? previous.daysOfWeek
        : [...DEFAULT_RECURRING_DAYS_OF_WEEK],
    };
  }

  if (key === 'mode') {
    if (value === 'infinite') {
      return {
        ...previous,
        isInfinite: true,
        startDate: previous.startDate || todayKey,
        endDate: '',
      };
    }

    return {
      ...previous,
      isInfinite: false,
      startDate: previous.startDate || todayKey,
    };
  }

  if (key === 'toggleDay') {
    const normalizedValue = Number(value);
    const hasDay = previous.daysOfWeek.includes(normalizedValue);
    const nextDays = hasDay
      ? previous.daysOfWeek.filter((day) => day !== normalizedValue)
      : [...previous.daysOfWeek, normalizedValue];

    return {
      ...previous,
      daysOfWeek: normalizeRecurringDaysOfWeek(nextDays),
    };
  }

  if (key === 'daysOfWeek') {
    return {
      ...previous,
      daysOfWeek: normalizeRecurringDaysOfWeek(value),
    };
  }

  if (key === 'startDate') {
    const nextStartDate = String(value || '').trim();
    const shouldResetEndDate =
      previous.endDate &&
      nextStartDate &&
      previous.endDate < nextStartDate &&
      !previous.isInfinite;

    return {
      ...previous,
      startDate: nextStartDate,
      endDate: shouldResetEndDate ? '' : previous.endDate,
    };
  }

  if (key === 'endDate') {
    return {
      ...previous,
      endDate: String(value || '').trim(),
    };
  }

  return {
    ...previous,
    [key]: value,
  };
}

export function buildRecurringPayloadFromForm(form) {
  if (!form.enabled) {
    return {
      enabled: false,
      isInfinite: true,
      startDate: '',
      endDate: '',
      daysOfWeek: [...DEFAULT_RECURRING_DAYS_OF_WEEK],
    };
  }

  return {
    enabled: true,
    timingMode: form.timingMode || AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT,
    scheduledMinuteOfDay: form.timingMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME ? form.scheduledMinuteOfDay : null,
    isInfinite: form.isInfinite !== false,
    startDate: String(form.startDate || '').trim(),
    endDate:
      form.isInfinite !== false ? '' : String(form.endDate || '').trim(),
    daysOfWeek: normalizeRecurringDaysOfWeek(form.daysOfWeek),
  };
}

export function getRecurringValidationError(form) {
  if (!form.enabled) {
    return '';
  }

  if (form.timingMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME && (!Number.isInteger(form.scheduledMinuteOfDay) || form.scheduledMinuteOfDay < 0 || form.scheduledMinuteOfDay > 1439)) {
    return 'Choose a valid time for auto-log.';
  }

  if (!String(form.startDate || '').trim()) {
    return 'Recurring log requires a start date.';
  }

  if (!normalizeRecurringDaysOfWeek(form.daysOfWeek).length) {
    return 'Select at least one day for recurring log.';
  }

  if (!form.isInfinite && !String(form.endDate || '').trim()) {
    return 'Custom recurring setup requires an end date.';
  }

  if (
    !form.isInfinite &&
    String(form.endDate || '').trim() &&
    String(form.startDate || '').trim() &&
    form.endDate < form.startDate
  ) {
    return 'End date must be on or after the start date.';
  }

  return '';
}

// FILE: /src/features/templates/lib/recurringTemplateConfig.js