const {
  normalizeOrigin,
  parseAllowedOrigins,
  parseAllowedOriginPatterns,
  isAllowedOrigin,
} = require('./submissionSecurityHelpers');

const MAX_STRING_LENGTH = 1000;
const MAX_STACK_LENGTH = 4000;
const MAX_ARRAY_LENGTH = 25;
const MAX_OBJECT_KEYS = 50;
const SENSITIVE_FIELD_PATTERN = /(authorization|token|secret|password|cookie|set-cookie|rawbody|provider_secret|webhook_secret)/i;

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

function sanitizeString(value, maxLength = MAX_STRING_LENGTH) {
  return String(value || '').slice(0, maxLength);
}

function sanitizeValue(key, value, depth = 0) {
  if (depth > 4) {
    return '[truncated]';
  }

  if (SENSITIVE_FIELD_PATTERN.test(String(key || ''))) {
    return '[redacted]';
  }

  if (value == null) {
    return value;
  }

  if (typeof value === 'string') {
    const maxLength = /stack/i.test(String(key || ''))
      ? MAX_STACK_LENGTH
      : MAX_STRING_LENGTH;
    return sanitizeString(value, maxLength);
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value
      .slice(0, MAX_ARRAY_LENGTH)
      .map((entry) => sanitizeValue(key, entry, depth + 1));
  }

  if (isPlainObject(value)) {
    const sanitized = {};

    for (const [childKey, childValue] of Object.entries(value).slice(0, MAX_OBJECT_KEYS)) {
      sanitized[childKey] = sanitizeValue(childKey, childValue, depth + 1);
    }

    return sanitized;
  }

  return sanitizeString(String(value), MAX_STRING_LENGTH);
}

function sanitizeObservabilityRecord(record = {}) {
  const type = sanitizeString(record?.type || 'unknown', 64) || 'unknown';

  return {
    type,
    payload: sanitizeValue('payload', isPlainObject(record?.payload) ? record.payload : {}),
    context: sanitizeValue('context', isPlainObject(record?.context) ? record.context : {}),
    recordedAt: sanitizeString(record?.recordedAt || new Date().toISOString(), 64),
    receivedAt: new Date().toISOString(),
  };
}

function buildObservabilityConfig(env = process.env) {
  return {
    allowedOrigins: parseAllowedOrigins(
      env.OBSERVABILITY_ALLOWED_ORIGINS ||
        env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS ||
        env.PUBLIC_ALLOWED_ORIGINS ||
        env.PADDLE_ALLOWED_ORIGINS ||
        ''
    ),
    allowedOriginPatterns: parseAllowedOriginPatterns(
      env.OBSERVABILITY_ALLOWED_ORIGIN_PATTERNS ||
        env.PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS ||
        env.PUBLIC_ALLOWED_ORIGIN_PATTERNS ||
        ''
    ),
  };
}

function isObservabilityOriginAllowed(origin, env = process.env) {
  const normalizedOrigin = normalizeOrigin(origin || '');

  if (!normalizedOrigin) {
    return true;
  }

  const { allowedOrigins, allowedOriginPatterns } = buildObservabilityConfig(env);
  return isAllowedOrigin(normalizedOrigin, allowedOrigins, allowedOriginPatterns);
}

function resolveObservabilityLogLevel(record = {}) {
  const type = String(record?.type || '').trim().toLowerCase();
  const payloadLevel = String(record?.payload?.level || '').trim().toLowerCase();

  if (type === 'error' || payloadLevel === 'error') {
    return 'error';
  }

  if (payloadLevel === 'warn' || payloadLevel === 'warning') {
    return 'warn';
  }

  return 'info';
}

function buildPublicSubmissionOpsContext({
  req,
  submissionType = 'unknown',
  payload = {},
  authToken = null,
  stage = '',
  outcome = '',
  reason = '',
} = {}) {
  const attachments = Array.isArray(payload?.attachments) ? payload.attachments : [];

  return sanitizeValue('context', {
    submissionType: sanitizeString(submissionType, 40) || 'unknown',
    stage: sanitizeString(stage, 48),
    outcome: sanitizeString(outcome, 32),
    reason: sanitizeString(reason, 160),
    origin: normalizeOrigin(req?.headers?.origin || ''),
    route: sanitizeString(payload?.route || `/${submissionType}`, 120),
    topic: sanitizeString(payload?.topic || '', 80),
    feedbackType: sanitizeString(payload?.feedbackType || '', 80),
    attachmentCount: attachments.length,
    hasAccountContext: Boolean(String(payload?.accountContext || '').trim()),
    authenticated: Boolean(authToken?.uid),
    uid: sanitizeString(authToken?.uid || '', 128),
    userAgent: sanitizeString(req?.headers?.['user-agent'] || '', 160),
  });
}

function buildAccountDeletionOpsContext({
  req,
  authToken = null,
  stage = '',
  outcome = '',
  mode = '',
  status = '',
  reason = '',
} = {}) {
  return sanitizeValue('context', {
    stage: sanitizeString(stage, 48),
    outcome: sanitizeString(outcome, 32),
    mode: sanitizeString(mode, 32),
    status: sanitizeString(status, 32),
    reason: sanitizeString(reason, 160),
    origin: normalizeOrigin(req?.headers?.origin || ''),
    uid: sanitizeString(authToken?.uid || '', 128),
    userAgent: sanitizeString(req?.headers?.['user-agent'] || '', 160),
  });
}

module.exports = {
  buildAccountDeletionOpsContext,
  buildObservabilityConfig,
  buildPublicSubmissionOpsContext,
  isObservabilityOriginAllowed,
  resolveObservabilityLogLevel,
  sanitizeObservabilityRecord,
};
