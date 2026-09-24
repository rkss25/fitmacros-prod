import { FREE_TEMPLATE_LIMIT, FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT } from './features';

const STORAGE_KEY = 'fitmacros.templateManagementUsage';

/** @returns {Pick<Storage, 'getItem' | 'setItem'> | null} */
function getStorage(environment = globalThis) {
  try {
    const storage = environment?.localStorage;

    if (
      !storage ||
      typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function'
    ) {
      return null;
    }

    return storage;
  } catch {
    return null;
  }
}

export function getTemplateManagementWeekKey(referenceDate = new Date()) {
  const date = new Date(referenceDate);
  const normalizedDate = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const day = normalizedDate.getUTCDay() || 7;
  normalizedDate.setUTCDate(normalizedDate.getUTCDate() + 4 - day);

  const yearStart = new Date(Date.UTC(normalizedDate.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(
    ((normalizedDate - yearStart) / 86400000 + 1) / 7
  );

  return `${normalizedDate.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
}

function readStoredUsage(storage = getStorage()) {

  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    return {
      weekKey: String(parsed.weekKey || ''),
      count: Math.max(Number(parsed.count || 0), 0),
    };
  } catch {
    return null;
  }
}

function writeStoredUsage(value, storage = getStorage()) {

  if (!storage) {
    return;
  }

  storage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export function getTemplateManagementUsageState(
  referenceDate = new Date(),
  limit = FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT,
  storage = getStorage()
) {
  const weekKey = getTemplateManagementWeekKey(referenceDate);
  const stored = readStoredUsage(storage);

  if (!stored || stored.weekKey !== weekKey) {
    return {
      weekKey,
      count: 0,
      remaining: limit,
      limit,
      hasCapacity: true,
    };
  }

  const safeCount = Math.min(Math.max(stored.count, 0), limit);

  return {
    weekKey,
    count: safeCount,
    remaining: Math.max(limit - safeCount, 0),
    limit,
    hasCapacity: safeCount < limit,
  };
}

export function consumeTemplateManagementUsage(
  referenceDate = new Date(),
  limit = FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT,
  storage = getStorage()
) {
  const current = getTemplateManagementUsageState(referenceDate, limit, storage);
  const nextCount = Math.min(current.count + 1, limit);

  writeStoredUsage({
    weekKey: current.weekKey,
    count: nextCount,
  }, storage);

  return {
    ...current,
    count: nextCount,
    remaining: Math.max(limit - nextCount, 0),
    hasCapacity: nextCount < limit,
  };
}


export function getTemplateLibraryLimitPromptCopy(limit = FREE_TEMPLATE_LIMIT) {
  return {
    title: 'Template library limit reached',
    description: `Free plan includes up to ${limit} saved templates in the app. Premium removes that free-plan limit.`,
  };
}

export function getTemplateManagementLimitPromptCopy(
  limit = FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT,
  storage = getStorage()
) {
  return {
    title: 'Weekly template management limit reached',
    description: `Free plan includes up to ${limit} template edits or deletes per week. Premium removes that free-plan limit.`,
  };
}

export function getTemplateLibraryUsageHelperText(
  count,
  limit = FREE_TEMPLATE_LIMIT
) {
  return `${count}/${limit} templates used in the free plan. Premium removes that limit.`;
}
