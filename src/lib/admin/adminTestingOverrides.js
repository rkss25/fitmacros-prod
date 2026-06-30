export const ADMIN_PLAN_SIMULATION_MODES = {
  ACTUAL: 'actual',
  FREE: 'free',
  PREMIUM: 'premium',
};

const ADMIN_PLAN_SIMULATION_STORAGE_KEY = 'fitmacros.adminPlanSimulationMode';
const LEGACY_ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY = 'fitmacros.adminPremiumOverrideEnabled';
const VALID_ADMIN_PLAN_SIMULATION_MODES = new Set(Object.values(ADMIN_PLAN_SIMULATION_MODES));

function isStorageAvailable() {
  return typeof window !== 'undefined' && window?.localStorage;
}

export function normalizeAdminPlanSimulationMode(mode) {
  return VALID_ADMIN_PLAN_SIMULATION_MODES.has(mode)
    ? mode
    : ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
}

export function readStoredAdminPlanSimulationMode() {
  if (!isStorageAvailable()) {
    return null;
  }

  const rawMode = window.localStorage.getItem(ADMIN_PLAN_SIMULATION_STORAGE_KEY);
  if (VALID_ADMIN_PLAN_SIMULATION_MODES.has(rawMode)) {
    return rawMode;
  }

  const legacyPremiumOverride = window.localStorage.getItem(LEGACY_ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY);
  if (legacyPremiumOverride === 'true') {
    return ADMIN_PLAN_SIMULATION_MODES.PREMIUM;
  }

  if (legacyPremiumOverride === 'false') {
    return ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
  }

  return null;
}

export function writeStoredAdminPlanSimulationMode(mode) {
  if (!isStorageAvailable()) {
    return;
  }

  const normalizedMode = normalizeAdminPlanSimulationMode(mode);
  window.localStorage.setItem(ADMIN_PLAN_SIMULATION_STORAGE_KEY, normalizedMode);
  window.localStorage.removeItem(LEGACY_ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY);
}

export function clearStoredAdminPlanSimulationMode() {
  if (!isStorageAvailable()) {
    return;
  }

  window.localStorage.removeItem(ADMIN_PLAN_SIMULATION_STORAGE_KEY);
  window.localStorage.removeItem(LEGACY_ADMIN_PREMIUM_OVERRIDE_STORAGE_KEY);
}

export function resolveInitialAdminPlanSimulationMode(isAdmin) {
  if (!isAdmin) {
    return ADMIN_PLAN_SIMULATION_MODES.ACTUAL;
  }

  return normalizeAdminPlanSimulationMode(readStoredAdminPlanSimulationMode());
}

export function isAdminPremiumSimulationMode(mode) {
  return normalizeAdminPlanSimulationMode(mode) === ADMIN_PLAN_SIMULATION_MODES.PREMIUM;
}

// Legacy compatibility for older code/tests. New code should use the plan simulation helpers above.
export function readStoredAdminPremiumOverride() {
  return readStoredAdminPlanSimulationMode() === ADMIN_PLAN_SIMULATION_MODES.PREMIUM;
}

export function writeStoredAdminPremiumOverride(enabled) {
  writeStoredAdminPlanSimulationMode(
    enabled ? ADMIN_PLAN_SIMULATION_MODES.PREMIUM : ADMIN_PLAN_SIMULATION_MODES.ACTUAL
  );
}

export function clearStoredAdminPremiumOverride() {
  clearStoredAdminPlanSimulationMode();
}

export function resolveInitialAdminPremiumOverride(isAdmin) {
  return isAdminPremiumSimulationMode(resolveInitialAdminPlanSimulationMode(isAdmin));
}
