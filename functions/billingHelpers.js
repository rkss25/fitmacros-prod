function normalizeOrigin(value) {
  const text = String(value || '').trim();

  if (!text) {
    return '';
  }

  try {
    const url = new URL(text);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return '';
    }

    return url.origin;
  } catch {
    return '';
  }
}


function parseAllowedOrigins(value) {
  return Array.from(
    new Set(
      String(value || '')
        .split(',')
        .map((entry) => normalizeOrigin(entry))
        .filter(Boolean)
    )
  );
}

function isAllowedOrigin(origin, allowedOrigins = []) {
  const normalizedOrigin = normalizeOrigin(origin);

  if (!normalizedOrigin) {
    return false;
  }

  if (!Array.isArray(allowedOrigins) || allowedOrigins.length === 0) {
    return false;
  }

  return allowedOrigins.includes(normalizedOrigin);
}

function validateReturnOrigin(returnUrl, requestOrigin = '', allowedOrigins = []) {
  const normalizedReturnOrigin = normalizeOrigin(returnUrl);
  const normalizedRequestOrigin = normalizeOrigin(requestOrigin);

  if (!normalizedReturnOrigin) {
    return '';
  }

  if (!isAllowedOrigin(normalizedReturnOrigin, allowedOrigins)) {
    return '';
  }

  if (
    normalizedRequestOrigin &&
    normalizedReturnOrigin !== normalizedRequestOrigin
  ) {
    return '';
  }

  return normalizedReturnOrigin;
}

module.exports = {
  normalizeOrigin,
  parseAllowedOrigins,
  isAllowedOrigin,
  validateReturnOrigin,
};
