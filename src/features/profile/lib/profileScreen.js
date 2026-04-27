import {
  CalendarClock,
  Gauge,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  UserRound,
  Waves,
} from 'lucide-react';

import { formatGoalLabel } from '../../../lib/utils/text';
import { formatValueWithUnit } from '../../../lib/utils/format';

export function buildProfileSummaryFacts({ infoForm, savedProfile, derived }) {
  const currentWeightValue =
    infoForm.currentWeightKg ||
    savedProfile.currentWeightKg ||
    savedProfile.weightKg ||
    '';
  const targetWeightValue =
    infoForm.targetWeightKg ||
    savedProfile.targetWeightKg ||
    savedProfile.goalWeightKg ||
    savedProfile.targetKg ||
    '';

  return [
    {
      key: 'goal',
      label: 'Goal',
      value: formatGoalLabel(infoForm.goal),
      icon: Sparkles,
    },
    {
      key: 'current',
      label: 'Current',
      value: currentWeightValue
        ? formatValueWithUnit(currentWeightValue, 'kg')
        : '—',
      icon: UserRound,
    },
    {
      key: 'target',
      label: 'Target',
      value: targetWeightValue
        ? formatValueWithUnit(targetWeightValue, 'kg')
        : '—',
      icon: Target,
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—',
      icon: Gauge,
    },
  ];
}

export function buildProfileMacroFacts(macroForm) {
  return [
    {
      key: 'kcal',
      label: 'Calories',
      value: macroForm.kcal ? formatValueWithUnit(macroForm.kcal, 'kcal') : '—',
    },
    {
      key: 'protein',
      label: 'Protein',
      value: macroForm.proteinG
        ? formatValueWithUnit(macroForm.proteinG, 'g')
        : '—',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: macroForm.carbsG
        ? formatValueWithUnit(macroForm.carbsG, 'g')
        : '—',
    },
    {
      key: 'fat',
      label: 'Fat',
      value: macroForm.fatG ? formatValueWithUnit(macroForm.fatG, 'g') : '—',
    },
  ];
}

export function buildProfileSupportItems({ infoForm, derived }) {
  const goalTrendIcon =
    infoForm.goal === 'gain'
      ? TrendingUp
      : infoForm.goal === 'lose'
      ? TrendingDown
      : Waves;

  return [
    {
      key: 'age',
      icon: CalendarClock,
      label: derived.age
        ? `${derived.age} years old`
        : 'Age updates from birth date',
    },
    {
      key: 'goal',
      icon: goalTrendIcon,
      label: `${formatGoalLabel(infoForm.goal)} profile goal`,
    },
    {
      key: 'bmr',
      icon: Gauge,
      label: derived.bmr
        ? `${derived.bmr} kcal BMR`
        : 'BMR updates from profile',
    },
    {
      key: 'recommended',
      icon: Sparkles,
      label: derived.recommendations.kcal
        ? `${derived.recommendations.kcal} kcal recommended`
        : 'Recommended targets update live',
    },
  ];
}

export function buildProfileWorkspaceMeta({ isOnboarding, editing }) {
  return {
    statusText: isOnboarding ? 'Setup' : editing ? 'Editing' : 'Saved',
    workspaceTitle: isOnboarding ? 'Profile setup' : 'Profile workspace',
    workspaceDescription: isOnboarding
      ? 'Enter your details once, then confirm the targets you want to follow each day.'
      : 'Keep body metrics and daily targets aligned in one place so profile changes and macro decisions stay in sync.',
  };
}

export const compactSummaryCardStyle = {
  display: 'grid',
  gap: 8,
};

export const workspaceCardStyle = {
  display: 'grid',
  gap: 10,
};

export const workspaceBodyStyle = {
  display: 'grid',
  gap: 14,
};

export const onboardingFooterStyle = {
  paddingTop: 10,
  borderTop: '1px solid var(--divider)',
};
