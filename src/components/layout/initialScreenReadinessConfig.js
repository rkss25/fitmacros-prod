export const INITIAL_SCREEN_SETTLE_MS = 140;

export const INITIAL_SCREEN_READINESS_SCREENS = Object.freeze([
  'dashboard',
  'history',
  'quickLog',
  'insights',
  'templates',
  'premium',
  'projectionSimulator',
  'admin',
]);

export const initialScreenReadinessConfig = Object.freeze({
  initialScreenSettleMs: INITIAL_SCREEN_SETTLE_MS,
  readinessScreens: INITIAL_SCREEN_READINESS_SCREENS,
});
