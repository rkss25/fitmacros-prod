function normalizeAdminRole(value = '') {
  return String(value || '').trim() || 'owner';
}

function isAdminToken(authToken = {}) {
  return authToken?.admin === true;
}

function getAdminRole(authToken = {}) {
  if (!isAdminToken(authToken)) {
    return '';
  }

  return normalizeAdminRole(authToken.adminRole || authToken.role || 'owner');
}

function assertAdminToken(authToken = {}) {
  if (!authToken?.uid) {
    const error = new Error('Authentication is required for admin operations.');
    error.status = 401;
    error.code = 'admin_auth_required';
    throw error;
  }

  if (!isAdminToken(authToken)) {
    const error = new Error('Admin access is required.');
    error.status = 403;
    error.code = 'admin_access_denied';
    throw error;
  }

  return {
    uid: String(authToken.uid || '').trim(),
    email: String(authToken.email || '').trim(),
    role: getAdminRole(authToken),
  };
}

function normalizeLimit(value, { fallback = 25, min = 1, max = 50 } = {}) {
  const parsed = Number.parseInt(String(value || ''), 10);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.max(min, Math.min(max, parsed));
}

function timestampToMillis(value) {
  if (!value) {
    return 0;
  }

  if (typeof value.toMillis === 'function') {
    return value.toMillis();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'number') {
    return value;
  }

  return 0;
}

function timestampToIso(value) {
  const millis = timestampToMillis(value);

  if (!millis) {
    return '';
  }

  return new Date(millis).toISOString();
}

function sanitizeMetadata(value = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return Object.entries(value).reduce((acc, [key, entryValue]) => {
    const normalizedKey = String(key || '').trim().slice(0, 80);
    if (!normalizedKey) {
      return acc;
    }

    if (entryValue == null) {
      acc[normalizedKey] = null;
    } else if (typeof entryValue === 'boolean' || typeof entryValue === 'number') {
      acc[normalizedKey] = entryValue;
    } else {
      acc[normalizedKey] = String(entryValue).slice(0, 500);
    }

    return acc;
  }, {});
}

function buildAdminAuditPayload({ admin, action, targetType = 'system', targetId = '', status = 'success', summary = '', metadata = {} }) {
  return {
    adminUid: String(admin?.uid || '').trim(),
    adminEmail: String(admin?.email || '').trim(),
    adminRole: String(admin?.role || '').trim(),
    action: String(action || '').trim().slice(0, 120),
    targetType: String(targetType || 'system').trim().slice(0, 80),
    targetId: String(targetId || '').trim().slice(0, 240),
    status: String(status || 'success').trim().slice(0, 40),
    summary: String(summary || '').trim().slice(0, 500),
    metadata: sanitizeMetadata(metadata),
    schemaVersion: 1,
  };
}

function buildAdminJobRunPayload({ admin, type, mode = 'read', scope = 'system', status = 'completed', summary = '', remarks = '', resultSummary = {}, metadata = {} }) {
  return {
    requestedByUid: String(admin?.uid || '').trim(),
    requestedByEmail: String(admin?.email || '').trim(),
    requestedByRole: String(admin?.role || '').trim(),
    type: String(type || '').trim().slice(0, 120),
    mode: String(mode || 'read').trim().slice(0, 60),
    scope: String(scope || 'system').trim().slice(0, 120),
    status: String(status || 'completed').trim().slice(0, 60),
    summary: String(summary || '').trim().slice(0, 500),
    remarks: String(remarks || '').trim().slice(0, 500),
    resultSummary: sanitizeMetadata(resultSummary),
    metadata: sanitizeMetadata(metadata),
    schemaVersion: 1,
  };
}

function serializeAdminAuditLog(doc) {
  const data = typeof doc.data === 'function' ? doc.data() || {} : doc || {};
  const id = doc.id || data.id || '';

  return {
    id,
    action: String(data.action || ''),
    adminEmail: String(data.adminEmail || ''),
    adminRole: String(data.adminRole || ''),
    targetType: String(data.targetType || ''),
    targetId: String(data.targetId || ''),
    status: String(data.status || ''),
    summary: String(data.summary || ''),
    createdAt: timestampToIso(data.createdAt),
  };
}

function serializeAdminJobRun(doc) {
  const data = typeof doc.data === 'function' ? doc.data() || {} : doc || {};
  const id = doc.id || data.id || '';

  return {
    id,
    type: String(data.type || ''),
    mode: String(data.mode || ''),
    scope: String(data.scope || ''),
    status: String(data.status || ''),
    summary: String(data.summary || ''),
    remarks: String(data.remarks || ''),
    resultSummary: sanitizeMetadata(data.resultSummary || {}),
    requestedByEmail: String(data.requestedByEmail || ''),
    createdAt: timestampToIso(data.createdAt),
    completedAt: timestampToIso(data.completedAt),
  };
}

module.exports = {
  assertAdminToken,
  buildAdminAuditPayload,
  buildAdminJobRunPayload,
  getAdminRole,
  isAdminToken,
  normalizeLimit,
  serializeAdminAuditLog,
  serializeAdminJobRun,
  timestampToIso,
};
