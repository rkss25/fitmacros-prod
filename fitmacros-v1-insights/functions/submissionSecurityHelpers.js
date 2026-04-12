const recentRequests = new Map();

function normalizeOrigin(origin = '') {
  return String(origin || '').trim().replace(/\/$/, '');
}

function parseAllowedOrigins(value = '') {
  return String(value || '').split(',').map((item) => normalizeOrigin(item)).filter(Boolean);
}

function applySubmissionCors(req, res, allowedOrigins) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    res.set('Access-Control-Allow-Origin', requestOrigin);
    res.set('Vary', 'Origin');
  }
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Max-Age', '3600');
}

function enforceSubmissionGuards({ req, res, body, allowedOrigins, rateKey }) {
  const requestOrigin = normalizeOrigin(req.headers.origin || '');
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return false;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return false;
  }
  if (allowedOrigins.length && requestOrigin && !allowedOrigins.includes(requestOrigin)) {
    res.status(403).json({ error: 'Origin not allowed.' });
    return false;
  }
  const payloadSize = JSON.stringify(body || {}).length;
  if (payloadSize > 10000) {
    res.status(413).json({ error: 'Request too large.' });
    return false;
  }
  if (String(body?.honeypot || '').trim()) {
    res.status(400).json({ error: 'Invalid submission.' });
    return false;
  }
  const now = Date.now();
  const last = recentRequests.get(rateKey) || 0;
  if (now - last < 10000) {
    res.status(429).json({ error: 'Please wait a moment before trying again.' });
    return false;
  }
  recentRequests.set(rateKey, now);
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

module.exports = { normalizeOrigin, parseAllowedOrigins, applySubmissionCors, enforceSubmissionGuards, requireAllowedValue, requireValidEmail, trimText };
