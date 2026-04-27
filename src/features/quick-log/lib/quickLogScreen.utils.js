import {
  areTemplateSnapshotsEqual,
  buildLoggedEntryFromTemplate,
  buildTemplateSnapshot,
  isAutoLoggedEntry,
} from '../../../domain/dailyLogs';
import { formatDisplayDate, formatEntryTime } from '../../../lib/utils/date';

export function isEligibleRecentEntry(entry, template) {
  if (!entry?.templateId || !template?.id || template.id !== entry.templateId) {
    return false;
  }

  if (!entry?.templateSnapshot) {
    return false;
  }

  if (
    !areTemplateSnapshotsEqual(
      entry.templateSnapshot,
      buildTemplateSnapshot(template)
    )
  ) {
    return false;
  }

  const replayedEntry = buildLoggedEntryFromTemplate(
    template,
    Number(entry.servings || 1)
  );

  return (
    String(replayedEntry.templateName || '').trim() ===
      String(entry.templateName || '').trim() &&
    String(replayedEntry.category || '').trim() ===
      String(entry.category || '').trim() &&
    Number(replayedEntry.servings || 0) === Number(entry.servings || 0) &&
    Number(replayedEntry.proteinG || 0) === Number(entry.proteinG || 0) &&
    Number(replayedEntry.carbsG || 0) === Number(entry.carbsG || 0) &&
    Number(replayedEntry.fatG || 0) === Number(entry.fatG || 0) &&
    Number(replayedEntry.kcal || 0) === Number(entry.kcal || 0)
  );
}

export function sortTemplates(templates, order) {
  return [...templates].sort((left, right) => {
    const leftTime = getTimestamp(left.createdAt);
    const rightTime = getTimestamp(right.createdAt);

    if (order === 'asc') {
      return leftTime - rightTime;
    }

    return rightTime - leftTime;
  });
}

export function matchesQuickLogFilters(
  item,
  normalizedSearch,
  activeCategory,
  keys
) {
  const normalizedName = String(item?.[keys.nameKey] || '').toLowerCase();
  const normalizedCategory = String(
    item?.[keys.categoryKey] || ''
  ).toLowerCase();

  if (activeCategory !== 'all' && normalizedCategory !== activeCategory) {
    return false;
  }

  if (!normalizedSearch) {
    return true;
  }

  return (
    normalizedName.includes(normalizedSearch) ||
    normalizedCategory.includes(normalizedSearch)
  );
}

export function getEntryDateTimeMeta(value) {
  const time = getTimestamp(value);

  if (!time) {
    return {
      date: '',
      time: '',
    };
  }

  const resolvedDate = new Date(time);

  return {
    date: formatDisplayDate(resolvedDate),
    time: formatEntryTime(resolvedDate),
  };
}

export function getQuickLogTimestamp(value) {
  return getTimestamp(value);
}

export function isQuickLogAutoLoggedEntry(entry) {
  return isAutoLoggedEntry(entry);
}

function getTimestamp(value) {
  if (!value) {
    return 0;
  }

  if (typeof value?.toDate === 'function') {
    return value.toDate().getTime();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const seconds = value.seconds * 1000;
    const nanos = Math.floor((value.nanoseconds || 0) / 1000000);
    return seconds + nanos;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
  }

  return 0;
}
