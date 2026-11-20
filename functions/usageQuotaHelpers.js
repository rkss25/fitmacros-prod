
const FOOD_SCAN_FAILED_ATTEMPT_DEFAULTS = Object.freeze({
  freeAttempts: 3,
  windowMs: 10 * 60 * 1000,
  idleResetMs: 30 * 60 * 1000,
  firstCooldownMs: 2 * 60 * 1000,
  repeatCooldownMs: 5 * 60 * 1000,
});

function normalizeNonNegativeInteger(value, fallback = 0) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(0, Math.floor(parsed));
}

function normalizeFailedAttemptConfig(config = {}) {
  return {
    freeAttempts: normalizeNonNegativeInteger(config.freeAttempts, FOOD_SCAN_FAILED_ATTEMPT_DEFAULTS.freeAttempts),
    windowMs: normalizeNonNegativeInteger(config.windowMs, FOOD_SCAN_FAILED_ATTEMPT_DEFAULTS.windowMs),
    idleResetMs: normalizeNonNegativeInteger(config.idleResetMs, FOOD_SCAN_FAILED_ATTEMPT_DEFAULTS.idleResetMs),
    firstCooldownMs: normalizeNonNegativeInteger(config.firstCooldownMs, FOOD_SCAN_FAILED_ATTEMPT_DEFAULTS.firstCooldownMs),
    repeatCooldownMs: normalizeNonNegativeInteger(config.repeatCooldownMs, FOOD_SCAN_FAILED_ATTEMPT_DEFAULTS.repeatCooldownMs),
  };
}

function getTimestampMs(value) {
  if (!value) return 0;
  if (value instanceof Date) return value.getTime();
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.toDate === 'function') return value.toDate().getTime();
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildFoodScanFailedAttemptState(existing = {}, options = {}) {
  const config = normalizeFailedAttemptConfig(options.config || options);
  const nowMs = getTimestampMs(options.now || new Date()) || Date.now();
  const cooldownUntilMs = getTimestampMs(existing.cooldownUntilMs || existing.cooldownUntil || 0);
  const lastFailedAtMs = getTimestampMs(existing.lastFailedAtMs || existing.lastFailedAt || 0);
  const existingWindowStartedAtMs = getTimestampMs(existing.windowStartedAtMs || existing.windowStartedAt || 0);
  const previousCooldownLevel = normalizeNonNegativeInteger(existing.cooldownLevel, 0);
  const isCooldownActive = cooldownUntilMs > nowMs;

  if (isCooldownActive) {
    return {
      allowed: false,
      blocked: true,
      failedCount: normalizeNonNegativeInteger(existing.failedCount, 0),
      windowStartedAtMs: existingWindowStartedAtMs || nowMs,
      cooldownUntilMs,
      cooldownMs: cooldownUntilMs - nowMs,
      cooldownLevel: previousCooldownLevel,
      reasonCode: 'food_scan_failed_attempt_cooldown',
    };
  }

  const shouldResetForIdle = !lastFailedAtMs || (nowMs - lastFailedAtMs) >= config.idleResetMs;
  const shouldResetForWindow = !existingWindowStartedAtMs || (nowMs - existingWindowStartedAtMs) >= config.windowMs;
  const nextWindowStartedAtMs = shouldResetForIdle || shouldResetForWindow
    ? nowMs
    : existingWindowStartedAtMs;
  const nextFailedCount = shouldResetForIdle || shouldResetForWindow
    ? 1
    : normalizeNonNegativeInteger(existing.failedCount, 0) + 1;
  const shouldCooldown = nextFailedCount > config.freeAttempts;
  const nextCooldownLevel = shouldCooldown ? previousCooldownLevel + 1 : previousCooldownLevel;
  const nextCooldownMs = shouldCooldown
    ? (previousCooldownLevel >= 1 ? config.repeatCooldownMs : config.firstCooldownMs)
    : 0;

  return {
    allowed: true,
    blocked: false,
    failedCount: nextFailedCount,
    windowStartedAtMs: nextWindowStartedAtMs,
    cooldownUntilMs: shouldCooldown ? nowMs + nextCooldownMs : 0,
    cooldownMs: nextCooldownMs,
    cooldownLevel: nextCooldownLevel,
    reasonCode: shouldCooldown ? 'food_scan_failed_attempt_cooldown' : '',
  };
}

function buildFoodScanFailedAttemptBlockedState(existing = {}, options = {}) {
  const config = normalizeFailedAttemptConfig(options.config || options);
  const nowMs = getTimestampMs(options.now || new Date()) || Date.now();
  const cooldownUntilMs = getTimestampMs(existing.cooldownUntilMs || existing.cooldownUntil || 0);

  if (cooldownUntilMs > nowMs) {
    return {
      allowed: false,
      blocked: true,
      failedCount: normalizeNonNegativeInteger(existing.failedCount, 0),
      cooldownUntilMs,
      cooldownMs: cooldownUntilMs - nowMs,
      cooldownLevel: normalizeNonNegativeInteger(existing.cooldownLevel, 0),
      reasonCode: 'food_scan_failed_attempt_cooldown',
    };
  }

  const lastFailedAtMs = getTimestampMs(existing.lastFailedAtMs || existing.lastFailedAt || 0);
  if (lastFailedAtMs && nowMs - lastFailedAtMs >= config.idleResetMs) {
    return {
      allowed: true,
      blocked: false,
      failedCount: 0,
      cooldownUntilMs: 0,
      cooldownMs: 0,
      cooldownLevel: 0,
      reasonCode: '',
      resetStaleState: true,
    };
  }

  return {
    allowed: true,
    blocked: false,
    failedCount: normalizeNonNegativeInteger(existing.failedCount, 0),
    cooldownUntilMs: 0,
    cooldownMs: 0,
    cooldownLevel: normalizeNonNegativeInteger(existing.cooldownLevel, 0),
    reasonCode: '',
  };
}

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


function buildScannerReservationReleasePlan(reservation = {}, group = {}) {
  const valid = reservation?.status === 'reserved'
    && reservation?.type === 'food_photo'
    && reservation?.groupKey === 'daily'
    && reservation?.countField === 'foodPhotoScanCount'
    && (reservation?.source === 'daily_limit' || reservation?.source === 'signup_bonus')
    && typeof reservation?.periodKey === 'string'
    && reservation.periodKey.length > 0;
  if (!valid) return { valid: false, refundCount: false, refundSignupBonus: false, refundBonusUsed: false };

  // A late provider failure must never deduct from the next day's counter.
  const samePeriod = group?.periodKey === reservation.periodKey;
  const refundCount = samePeriod && normalizeUsageCount(group.foodPhotoScanCount) > 0;
  const refundSignupBonus = reservation.source === 'signup_bonus';
  return {
    valid: true,
    refundCount,
    refundSignupBonus,
    refundBonusUsed: refundCount && refundSignupBonus && normalizeUsageCount(group.foodPhotoBonusUsed) > 0,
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
  buildFoodScanFailedAttemptBlockedState,
  buildFoodScanFailedAttemptState,
  buildScannerReservationReleasePlan,
  buildUsageQuotaResponse,
  buildUsageQuotaState,
  getUsageDayKey,
  getUsageMonthKey,
  getUsagePeriodInfo,
  getUsageWeekKey,
  resolveUsageQuotaLimit,
};
