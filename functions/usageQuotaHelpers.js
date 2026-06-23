function padDatePart(value) {
  return String(value).padStart(2, '0');
}

function normalizeDate(value = new Date()) {
  const date = value instanceof Date ? new Date(value) : new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function getUsageDayKey(value = new Date()) {
  const date = normalizeDate(value);
  return `${date.getUTCFullYear()}-${padDatePart(date.getUTCMonth() + 1)}-${padDatePart(date.getUTCDate())}`;
}

function getUsageMonthKey(value = new Date()) {
  const date = normalizeDate(value);
  return `${date.getUTCFullYear()}-${padDatePart(date.getUTCMonth() + 1)}`;
}

function getUsageWeekKey(value = new Date()) {
  const date = normalizeDate(value);
  const normalizedDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = normalizedDate.getUTCDay() || 7;
  normalizedDate.setUTCDate(normalizedDate.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(normalizedDate.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((normalizedDate - yearStart) / 86400000 + 1) / 7);
  return `${normalizedDate.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
}

function getNextUsageDayResetAt(value = new Date()) {
  const date = normalizeDate(value);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1, 0, 0, 0, 0)).toISOString();
}

function getNextUsageWeekResetAt(value = new Date()) {
  const date = normalizeDate(value);
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = start.getUTCDay() || 7;
  start.setUTCDate(start.getUTCDate() + (8 - day));
  start.setUTCHours(0, 0, 0, 0);
  return start.toISOString();
}

function getNextUsageMonthResetAt(value = new Date()) {
  const date = normalizeDate(value);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 0, 0, 0, 0)).toISOString();
}

function getUsagePeriodInfo(period = 'daily', value = new Date()) {
  const normalizedPeriod = String(period || 'daily').trim().toLowerCase();
  if (normalizedPeriod === 'weekly') {
    return {
      period: 'weekly',
      groupKey: 'weekly',
      periodKey: getUsageWeekKey(value),
      resetAt: getNextUsageWeekResetAt(value),
    };
  }

  if (normalizedPeriod === 'monthly') {
    return {
      period: 'monthly',
      groupKey: 'monthly',
      periodKey: getUsageMonthKey(value),
      resetAt: getNextUsageMonthResetAt(value),
    };
  }

  return {
    period: 'daily',
    groupKey: 'daily',
    periodKey: getUsageDayKey(value),
    resetAt: getNextUsageDayResetAt(value),
  };
}

function normalizeUsageCount(value) {
  const parsed = Number(value || 0);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.floor(parsed));
}

function resolveUsageQuotaLimit(config = {}, access = {}) {
  const premiumLike = Boolean(
    access?.hasFullAccess ||
    access?.premiumActive ||
    access?.adminAccess ||
    access?.accessTier === 'premium' ||
    access?.accessTier === 'admin'
  );

  const rawLimit = premiumLike ? config.premiumLimit : config.freeLimit;
  if (rawLimit === Infinity || rawLimit === null) {
    return { limit: Infinity, premiumLike };
  }

  const parsed = Number(rawLimit);
  return {
    limit: Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0,
    premiumLike,
  };
}

function buildUsageQuotaState({ config = {}, group = {}, access = {}, now = new Date(), increment = false } = {}) {
  const periodInfo = getUsagePeriodInfo(config.period, now);
  const storedPeriodKey = String(group?.periodKey || '');
  const samePeriod = storedPeriodKey === periodInfo.periodKey;
  const currentCount = samePeriod ? normalizeUsageCount(group?.[config.countField]) : 0;
  const { limit, premiumLike } = resolveUsageQuotaLimit(config, access);
  const unlimited = limit === Infinity;
  const allowed = unlimited || currentCount < limit;
  const nextCount = increment && allowed && !unlimited ? currentCount + 1 : currentCount;
  const remaining = unlimited ? Infinity : Math.max(0, limit - nextCount);

  return {
    allowed,
    type: config.type || '',
    period: periodInfo.period,
    groupKey: periodInfo.groupKey,
    periodKey: periodInfo.periodKey,
    resetAt: periodInfo.resetAt,
    countField: config.countField || '',
    limit,
    used: nextCount,
    remaining,
    accessTier: access?.accessTier || 'free',
    premiumLike,
    unlimited,
    currentCount,
  };
}

function formatUsageLimit(limit) {
  return limit === Infinity ? null : Math.max(0, Number(limit || 0));
}

function buildUsageQuotaResponse(state = {}, config = {}) {
  return {
    ok: Boolean(state.allowed),
    allowed: Boolean(state.allowed),
    code: state.allowed ? '' : (config.code || 'usage_quota_limit_reached'),
    error: state.allowed ? '' : (config.error || `${config.label || 'Usage'} limit reached.`),
    type: state.type || config.type || '',
    period: state.period || config.period || 'daily',
    periodKey: state.periodKey || '',
    resetAt: state.resetAt || '',
    limit: formatUsageLimit(state.limit),
    used: formatUsageLimit(state.used),
    remaining: formatUsageLimit(state.remaining),
    accessTier: state.accessTier || 'free',
  };
}

module.exports = {
  buildUsageQuotaResponse,
  buildUsageQuotaState,
  getUsageDayKey,
  getUsageMonthKey,
  getUsagePeriodInfo,
  getUsageWeekKey,
  resolveUsageQuotaLimit,
};
