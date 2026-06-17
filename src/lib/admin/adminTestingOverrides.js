const ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY = 'fitmacros.adminPremiumOverrideEnabled';

function isStorageAvailable() {
  return typeof window !== 'undefined' && window?.localStorage;
}

export function readStoredAdminPremiumOverride() {
  if (!isStorageAvailable()) {
    return null;
  }

  const rawValue = window.localStorage.getItem(ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY);

  if (rawValue === 'true') {
    return true;
  }

  if (rawValue === 'false') {
    return false;
  }

  return null;
}

export function writeStoredAdminPremiumOverride(enabled) {
  if (!isStorageAvailable()) {
    return;
  }

  window.localStorage.setItem(ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY, enabled ? 'true' : 'false');
}

export function clearStoredAdminPremiumOverride() {
  if (!isStorageAvailable()) {
    return;
  }

  window.localStorage.removeItem(ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY);
}

export function resolveInitialAdminPremiumOverride(isAdmin) {
  if (!isAdmin) {
    return false;
  }

  const storedValue = readStoredAdminPremiumOverride();
  if (typeof storedValue === 'boolean') {
    return storedValue;
  }

  return true;
}
