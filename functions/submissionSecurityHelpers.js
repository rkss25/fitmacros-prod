const { MAX_PUBLIC_SUBMISSION_JSON_BYTES } = require('./submissionAttachmentHelpers');

function normalizeOrigin(origin = '') {
  return String(origin || '').trim().replace(/\/$/, '');
}

function parseAllowedOrigins(value = '') {
  return Array.from(
    new Set(
      String(value || '')
        .split(',')
        .map((item) => normalizeOrigin(item))
        .filter((item) => item && !item.includes('*'))
    )
  );
}

function parseAllowedOriginPatterns(value = '') {
  return Array.from(
    new Set(
      String(value || '')
        .split(',')
        .map((item) => normalizeOrigin(item))
        .filter((item) => item.includes('*'))
    )
  );
}

function escapeRegex(value = '') {
  return String(value || '').replace(/[|{}()[\]^$+?.]/g, '\\$&');
}

function patternToRegex(pattern = '') {
  const normalizedPattern = normalizeOrigin(pattern);
  const regexPattern = escapeRegex(normalizedPattern).replace(/\*/g, '.*');
  return new RegExp(`^${regexPattern}$`);
}

function isAllowedOrigin(requestOrigin, allowedOrigins = [], allowedOriginPatterns = []) {
  const normalizedOrigin = normalizeOrigin(requestOrigin);
  if (!normalizedOrigin) return false;
  if (allowedOrigins.includes(normalizedOrigin)) return true;
  return allowedOriginPatterns.some((pattern) => patternToRegex(pattern).test(normalizedOrigin));
}

function applySubmissionCors(req, res, allowedOrigins, allowedOriginPatterns = []) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
  if (isAllowedOrigin(requestOrigin, allowedOrigins, allowedOriginPatterns)) {
    res.set('Access-Control-Allow-Origin', requestOrigin);
    res.set('Vary', 'Origin');
  }
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Max-Age', '3600');
}

function enforceSubmissionGuards({ req, res, body, allowedOrigins, allowedOriginPatterns = [], allowMissingOrigin = false }) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
  const hasOriginPolicy = allowedOrigins.length > 0 || allowedOriginPatterns.length > 0;

  if (req.method === 'OPTIONS') {
    if (!hasOriginPolicy || !isAllowedOrigin(requestOrigin, allowedOrigins, allowedOriginPatterns)) {
      res.status(403).json({ error: 'Origin not allowed.' });
      return false;
    }
    res.status(204).send('');
    return false;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return false;
  }

  if (!hasOriginPolicy) {
    res.status(503).json({ error: 'Public submission origin policy is not configured yet.' });
    return false;
  }

  if (!requestOrigin && allowMissingOrigin) {
    // Native unauthenticated entry points cannot rely on a browser Origin header.
    // Keep configured-origin enforcement for requests that do provide Origin, while
    // rate limiting and payload validation remain authoritative for originless clients.
  } else if (!isAllowedOrigin(requestOrigin, allowedOrigins, allowedOriginPatterns)) {
    res.status(403).json({ error: 'Origin not allowed.' });
    return false;
  }

  const payloadSize = JSON.stringify(body || {}).length;
  if (payloadSize > MAX_PUBLIC_SUBMISSION_JSON_BYTES) {
    res.status(413).json({ error: 'Request too large.' });
    return false;
  }

  if (String(body?.honeypot || '').trim()) {
    res.status(400).json({ error: 'Invalid submission.' });
    return false;
  }

  return true;
}

function requireAllowedValue(value, allowedValues) {
  return allowedValues.includes(String(value || '').trim());
}

function requireValidEmail(value = '') {
  return /^.+@.+\..+$/.test(String(value || '').trim());
}

function trimText(value = '', maxLength = 3000) {
  return String(value || '').trim().slice(0, maxLength);
}

module.exports = {
  normalizeOrigin,
  parseAllowedOrigins,
  parseAllowedOriginPatterns,
  isAllowedOrigin,
  applySubmissionCors,
  enforceSubmissionGuards,
  requireAllowedValue,
  requireValidEmail,
  trimText,
};
