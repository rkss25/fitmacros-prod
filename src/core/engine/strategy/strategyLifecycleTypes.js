export const BRAIN_STRATEGY_LIFECYCLE_VERSION = 'brain_strategy_lifecycle_v1';

export const BRAIN_STRATEGY_LIFECYCLE_EVENTS = Object.freeze({
  inactive: 'inactive',
  blocked: 'blocked',
  started: 'started',
  continued: 'continued',
  held: 'held',
  completed: 'completed',
  replaced: 'replaced',
  invalidated: 'invalidated',
});

export const BRAIN_STRATEGY_EVIDENCE_TRENDS = Object.freeze({
  none: 'none',
  strengthened: 'strengthened',
  stable: 'stable',
  weakened: 'weakened',
});

export const BRAIN_STRATEGY_MINIMUM_HOLD_DAYS = 3;
export const BRAIN_STRATEGY_TERMINAL_COOLDOWN_DAYS = 7;
