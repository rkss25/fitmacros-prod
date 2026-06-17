export const DEFAULT_ADMIN_CLAIMS = Object.freeze({
  admin: false,
  adminRole: '',
  adminScopes: Object.freeze({}),
});

function normalizeText(value = '') {
  return String(value || '').trim();
}

function normalizeAdminScopes(value = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return Object.entries(value).reduce((acc, [key, enabled]) => {
    const normalizedKey = normalizeText(key);
    if (!normalizedKey) {
      return acc;
    }

    acc[normalizedKey] = Boolean(enabled);
    return acc;
  }, {});
}

export function normalizeAdminClaims(claims = {}) {
  const sourceClaims = claims && typeof claims === 'object' ? claims : {};
  const admin = sourceClaims.admin === true;
  const adminRole = admin ? normalizeText(sourceClaims.adminRole || sourceClaims.role || 'owner') : '';

  return {
    admin,
    adminRole,
    adminScopes: admin ? normalizeAdminScopes(sourceClaims.adminScopes) : {},
  };
}

export async function resolveAdminClaimsForUser(user, options = {}) {
  if (!user || typeof user.getIdTokenResult !== 'function') {
    return { ...DEFAULT_ADMIN_CLAIMS, adminScopes: {} };
  }

  const tokenResult = await user.getIdTokenResult(Boolean(options.forceRefresh));
  return normalizeAdminClaims(tokenResult?.claims || {});
}
