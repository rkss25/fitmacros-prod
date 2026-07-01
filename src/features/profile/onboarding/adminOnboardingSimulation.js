export const ADMIN_ONBOARDING_SIMULATION_MODES = Object.freeze({
  PREVIEW: 'preview',
  SAVE: 'save',
});

export function isAdminOnboardingSimulationMode(mode) {
  return Object.values(ADMIN_ONBOARDING_SIMULATION_MODES).includes(mode);
}
