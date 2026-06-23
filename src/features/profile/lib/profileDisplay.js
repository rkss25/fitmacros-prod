import { formatValueWithUnit } from '../../../lib/utils/format';
import { formatActivityLevelLabel, formatGoalLabel } from '../../../lib/utils/text';
import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';

export const PROFILE_DISPLAY_EMPTY_VALUE = '—';

function hasDisplayValue(value) {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

function getCurrentWeightValue(source = {}) {
  return source.currentWeightKg ?? source.weightKg ?? source.currentKg ?? '';
}

function getTargetWeightValue(source = {}) {
  return source.targetWeightKg ?? source.goalWeightKg ?? source.targetKg ?? '';
}

function firstDisplayValue(...values) {
  return values.find((value) => hasDisplayValue(value)) ?? '';
}

export function formatProfileDateDisplay(value) {
  if (!hasDisplayValue(value)) {
    return PROFILE_DISPLAY_EMPTY_VALUE;
  }

  return formatDateRangeDisplay(value) || PROFILE_DISPLAY_EMPTY_VALUE;
}

export function formatProfileUnitDisplay(value, unit = '') {
  if (!hasDisplayValue(value)) {
    return PROFILE_DISPLAY_EMPTY_VALUE;
  }

  return formatValueWithUnit(value, unit);
}

export function formatProfileWeightDisplay(value) {
  return formatProfileUnitDisplay(value, 'kg');
}

export function formatProfileHeightDisplay(value) {
  return formatProfileUnitDisplay(value, 'cm');
}

export function formatProfileEnergyDisplay(value) {
  return formatProfileUnitDisplay(value, 'kcal');
}

export function formatProfileMacroDisplay(value) {
  return formatProfileUnitDisplay(value, 'g');
}

export function formatProfileNumberDisplay(value) {
  if (!hasDisplayValue(value)) {
    return PROFILE_DISPLAY_EMPTY_VALUE;
  }

  return String(value);
}

export function formatProfileGoalDisplay(value = '') {
  if (!hasDisplayValue(value)) {
    return PROFILE_DISPLAY_EMPTY_VALUE;
  }

  return formatGoalLabel(value) || PROFILE_DISPLAY_EMPTY_VALUE;
}

export function formatProfileGenderDisplay(value = '') {
  const normalized = String(value || '').trim().toLowerCase();

  if (normalized === 'male') {
    return 'Male';
  }

  if (normalized === 'female') {
    return 'Female';
  }

  return PROFILE_DISPLAY_EMPTY_VALUE;
}

export function formatProfileActivityDisplay(value = '') {
  if (!hasDisplayValue(value)) {
    return PROFILE_DISPLAY_EMPTY_VALUE;
  }

  return formatActivityLevelLabel(value) || PROFILE_DISPLAY_EMPTY_VALUE;
}

export function resolveProfileDisplayName(profile = {}) {
  return String(
    profile?.preferredName || profile?.displayName || profile?.name || ''
  ).trim();
}

export function resolveProfileWeightValues(infoForm = {}, savedProfile = {}) {
  const currentWeightValue = firstDisplayValue(
    getCurrentWeightValue(infoForm),
    savedProfile.currentWeightKg,
    savedProfile.weightKg
  );
  const targetWeightValue = firstDisplayValue(
    getTargetWeightValue(infoForm),
    savedProfile.targetWeightKg,
    savedProfile.goalWeightKg,
    savedProfile.targetKg
  );

  return {
    currentWeightValue,
    targetWeightValue,
  };
}

export function buildProfileMiniStats({ derived = {}, currentWeightLabel = PROFILE_DISPLAY_EMPTY_VALUE } = {}) {
  return [
    {
      key: 'tdee',
      label: 'TDEE',
      value: formatProfileEnergyDisplay(derived.tdee),
    },
    {
      key: 'weight',
      label: 'Weight',
      value: currentWeightLabel,
    },
    {
      key: 'age',
      label: 'Age',
      value: formatProfileNumberDisplay(derived.age),
    },
  ];
}

export function buildProfileInformationFields({
  infoForm = {},
  displayName = '',
  currentWeightLabel = PROFILE_DISPLAY_EMPTY_VALUE,
  heightLabel = PROFILE_DISPLAY_EMPTY_VALUE,
  derived = {},
} = {}) {
  return [
    {
      key: 'name',
      label: 'Name',
      value: displayName || PROFILE_DISPLAY_EMPTY_VALUE,
    },
    {
      key: 'birthDate',
      label: 'Birth Date',
      value: formatProfileDateDisplay(infoForm.dateOfBirth),
    },
    {
      key: 'sex',
      label: 'Gender',
      value: formatProfileGenderDisplay(infoForm.sex),
    },
    {
      key: 'height',
      label: 'Height',
      value: heightLabel,
    },
    {
      key: 'weight',
      label: 'Weight',
      value: currentWeightLabel,
    },
    {
      key: 'activity',
      label: 'Activity',
      value: formatProfileActivityDisplay(infoForm.activityLevel),
    },
    {
      key: 'bmr',
      label: 'BMR',
      value: formatProfileEnergyDisplay(derived.bmr),
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: formatProfileEnergyDisplay(derived.tdee),
    },
  ];
}

export function buildProfileTargetFields({
  macroForm = {},
  goalLabel = PROFILE_DISPLAY_EMPTY_VALUE,
  currentWeightLabel = PROFILE_DISPLAY_EMPTY_VALUE,
  targetWeightLabel = PROFILE_DISPLAY_EMPTY_VALUE,
  derived = {},
} = {}) {
  return [
    {
      key: 'currentWeight',
      label: 'Current Weight',
      value: currentWeightLabel,
    },
    {
      key: 'targetWeight',
      label: 'Target Weight',
      value: targetWeightLabel,
    },
    {
      key: 'goal',
      label: 'Goal',
      value: goalLabel,
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: formatProfileEnergyDisplay(derived.tdee),
    },
    {
      key: 'kcal',
      label: 'Calories',
      value: formatProfileEnergyDisplay(macroForm.kcal),
    },
    {
      key: 'protein',
      label: 'Protein',
      value: formatProfileMacroDisplay(macroForm.proteinG),
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: formatProfileMacroDisplay(macroForm.carbsG),
    },
    {
      key: 'fat',
      label: 'Fat',
      value: formatProfileMacroDisplay(macroForm.fatG),
    },
  ];
}

export function buildProfileOnboardingBaselineFields(onboardingRecord = null) {
  if (!onboardingRecord) {
    return [];
  }

  return [
    {
      key: 'currentWeight',
      label: 'Current Weight',
      value: formatProfileWeightDisplay(onboardingRecord.currentWeightKg),
    },
    {
      key: 'targetWeight',
      label: 'Target Weight',
      value: formatProfileWeightDisplay(onboardingRecord.targetWeightKg),
    },
    {
      key: 'goal',
      label: 'Goal',
      value: formatProfileGoalDisplay(onboardingRecord.goal),
    },
    {
      key: 'activity',
      label: 'Activity',
      value: formatProfileActivityDisplay(onboardingRecord.activityLevel),
    },
    {
      key: 'bmr',
      label: 'BMR',
      value: formatProfileEnergyDisplay(onboardingRecord.bmr),
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: formatProfileEnergyDisplay(onboardingRecord.tdee),
    },
    {
      key: 'kcal',
      label: 'Calories',
      value: formatProfileEnergyDisplay(onboardingRecord.kcal),
    },
    {
      key: 'protein',
      label: 'Protein',
      value: formatProfileMacroDisplay(onboardingRecord.proteinG),
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: formatProfileMacroDisplay(onboardingRecord.carbsG),
    },
    {
      key: 'fat',
      label: 'Fat',
      value: formatProfileMacroDisplay(onboardingRecord.fatG),
    },
  ];
}

export function buildProfileDisplayModel({
  infoForm = {},
  savedProfile = {},
  macroForm = {},
  derived = {},
  onboardingRecord = null,
} = {}) {
  const displayName = resolveProfileDisplayName(savedProfile);
  const { currentWeightValue, targetWeightValue } = resolveProfileWeightValues(
    infoForm,
    savedProfile
  );
  const goalLabel = formatProfileGoalDisplay(infoForm.goal);
  const currentWeightLabel = formatProfileWeightDisplay(currentWeightValue);
  const targetWeightLabel = formatProfileWeightDisplay(targetWeightValue);
  const heightLabel = formatProfileHeightDisplay(infoForm.heightCm);
  const goalSummary = `${goalLabel} · ${currentWeightLabel} → ${targetWeightLabel}`;

  return {
    displayName,
    goalLabel,
    currentWeightValue,
    targetWeightValue,
    currentWeightLabel,
    targetWeightLabel,
    heightLabel,
    goalSummary,
    miniStats: buildProfileMiniStats({ derived, currentWeightLabel }),
    profileFields: buildProfileInformationFields({
      infoForm,
      displayName,
      currentWeightLabel,
      heightLabel,
      derived,
    }),
    targetFields: buildProfileTargetFields({
      macroForm,
      goalLabel,
      currentWeightLabel,
      targetWeightLabel,
      derived,
    }),
    onboardingBaselineFields: buildProfileOnboardingBaselineFields(onboardingRecord),
  };
}
