export const GOAL_VALUES = {
  CUT: 'cut',
  MAINTAIN: 'maintain',
  GAIN: 'gain',
};

export function normalizeGoalValue(value) {
  switch (
    String(value || '')
      .trim()
      .toLowerCase()
  ) {
    case 'lose':
    case 'cut':
      return GOAL_VALUES.CUT;
    case 'gain':
    case 'bulk':
      return GOAL_VALUES.GAIN;
    default:
      return GOAL_VALUES.MAINTAIN;
  }
}

export function formatGoalLabel(value = '') {
  switch (normalizeGoalValue(value)) {
    case GOAL_VALUES.CUT:
      return 'Lose Weight';
    case GOAL_VALUES.GAIN:
      return 'Gain Weight';
    default:
      return 'Maintain Weight';
  }
}
