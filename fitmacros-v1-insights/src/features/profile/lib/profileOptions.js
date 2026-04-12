import {
  formatActivityLevelLabel,
  formatGoalLabel,
} from '../../../lib/utils/text';

export const sexOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

export const activityOptions = [
  { value: 'sedentary', label: formatActivityLevelLabel('sedentary') },
  { value: 'light', label: formatActivityLevelLabel('light') },
  { value: 'moderate', label: formatActivityLevelLabel('moderate') },
  { value: 'active', label: formatActivityLevelLabel('active') },
  { value: 'very_active', label: formatActivityLevelLabel('very_active') },
];

export const goalOptions = [
  { value: 'cut', label: formatGoalLabel('cut') },
  { value: 'maintain', label: formatGoalLabel('maintain') },
  { value: 'gain', label: formatGoalLabel('gain') },
];
