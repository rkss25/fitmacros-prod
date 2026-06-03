import { formatGoalLabel as formatCanonicalGoalLabel } from '../../domain/goals';

export function toTitleCase(value = '') {
  return String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function formatActivityLevelLabel(value = '') {
  switch (String(value)) {
    case 'sedentary':
      return 'Sedentary';
    case 'light':
      return 'Lightly Active';
    case 'moderate':
      return 'Moderately Active';
    case 'active':
      return 'Active';
    case 'very_active':
      return 'Very Active';
    default:
      return toTitleCase(value);
  }
}

export function formatGoalLabel(value = '') {
  return formatCanonicalGoalLabel(value);
}
