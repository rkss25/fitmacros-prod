import {
  buildInfoForm,
  buildMacroForm,
  buildProfilePayload,
  buildRecommendedMacroForm,
  buildTargetPayload,
  getInformationValidationMessage,
  getMacroValidationMessage,
  getProfileDerivedData,
} from '../../profile/lib/profileForm';
import { formatGoalLabel } from '../../../lib/utils/text';

export const ONBOARDING_STEPS = Object.freeze([
  'intro_1',
  'intro_2',
  'intro_3',
  'intro_4',
  'intro_5',
  'intro_6',
  'name',
  'why_data',
  'gender',
  'date_of_birth',
  'height',
  'current_weight',
  'activity',
  'metabolism',
  'goal',
  'target_weight',
  'macro_intro',
  'protein',
  'carbs',
  'fat',
  'macro_synthesis',
  'calorie_target',
  'evaluation',
  'report',
  'tab_tour',
  'entry',
]);

export const INTRO_FRAMES = Object.freeze([
  {
    key: 'intro_1',
    lines: ['Most people do not struggle because of effort.'],
    buttonLabel: 'Continue',
  },
  {
    key: 'intro_2',
    lines: ['They struggle because their nutrition is not structured.'],
    buttonLabel: 'Continue',
  },
  {
    key: 'intro_3',
    lines: ['When meals are inconsistent, tracking becomes difficult to sustain.'],
    buttonLabel: 'Continue',
  },
  {
    key: 'intro_4',
    lines: [
      'FitMacros brings structure, repeatability, and precision to your daily nutrition.',
      'It is designed to make consistency easier to maintain.',
    ],
    buttonLabel: 'Continue',
  },
  {
    key: 'intro_5',
    lines: [
      'Build your nutrition system once.',
      'Reuse it daily with less friction.',
      'Stay consistent with more clarity.',
    ],
    buttonLabel: 'Continue',
  },
  {
    key: 'intro_6',
    lines: [
      'We will set up your profile, define your targets, and prepare your starting system.',
    ],
    buttonLabel: 'Continue setup',
  },
]);

export const ACTIVITY_CHOICES = Object.freeze([
  { value: 'sedentary', label: 'Sedentary', description: 'Mostly seated with little intentional exercise.' },
  { value: 'light', label: 'Lightly active', description: 'Some movement through the week with light exercise.' },
  { value: 'moderate', label: 'Moderately active', description: 'Regular training or consistently active days.' },
  { value: 'active', label: 'Active', description: 'Frequent training or physically demanding days.' },
  { value: 'very_active', label: 'Very active', description: 'High training volume or highly demanding activity.' },
]);

export const GOAL_CHOICES = Object.freeze([
  { value: 'cut', label: 'Lose weight', helper: 'FitMacros will keep the structure aligned to fat loss.' },
  { value: 'maintain', label: 'Maintain weight', helper: 'FitMacros will organize a stable maintenance plan.' },
  { value: 'gain', label: 'Gain weight', helper: 'FitMacros will structure the plan around growth.' },
]);

export const SEX_CHOICES = Object.freeze([
  { value: 'male', label: 'Male', description: 'Used to improve baseline calculations.' },
  { value: 'female', label: 'Female', description: 'Used to improve baseline calculations.' },
]);

export const TAB_TOUR_STEPS = Object.freeze([
  {
    key: 'dashboard',
    label: 'Today',
    primary: 'This is where your daily tracking happens.',
    secondary:
      'Use it to see what you have eaten today and where you stand against your targets.',
  },
  {
    key: 'history',
    label: 'History',
    primary: 'This is your record over time.',
    secondary:
      'Use it to review past days, spot consistency, and understand how your habits are stacking up.',
  },
  {
    key: 'quickLog',
    label: 'Quick Log',
    primary: 'This is the fastest way to add intake.',
    secondary:
      'Use it when you want to log directly without building a full saved meal first.',
  },
  {
    key: 'insights',
    label: 'Insights',
    primary: 'This is where patterns become visible.',
    secondary:
      'Use it to understand trends, adherence, and how your behavior is moving over time.',
  },
  {
    key: 'templates',
    label: 'Meals',
    primary: 'This is where repeatability becomes powerful.',
    secondary:
      'Save meals once, reuse them later, and reduce friction in daily logging.',
  },
]);

export function buildInitialProfileDraft(savedProfile = {}, user = null) {
  const base = buildInfoForm(savedProfile);

  return {
    ...base,
    name:
      savedProfile?.name ||
      user?.displayName?.split(' ')?.[0]?.trim() ||
      user?.displayName ||
      '',
  };
}

export function buildInitialTargetDraft(activeTarget = null) {
  const base = buildMacroForm(activeTarget);

  return {
    ...base,
    proteinMode: activeTarget?.proteinG ? 'custom' : '',
    carbsMode: activeTarget?.carbsG ? 'custom' : '',
    fatMode: activeTarget?.fatG ? 'custom' : '',
  };
}

export function getOnboardingDerived(profileDraft) {
  return getProfileDerivedData(profileDraft);
}

export function getRecommendedDraftTargets(profileDraft) {
  const derived = getOnboardingDerived(profileDraft);

  return buildRecommendedMacroForm(derived, { useDefaults: true });
}

export function calculateMacroBreakdown(targetDraft) {
  const proteinG = Number(targetDraft?.proteinG || 0);
  const carbsG = Number(targetDraft?.carbsG || 0);
  const fatG = Number(targetDraft?.fatG || 0);

  const proteinKcal = Math.round(proteinG * 4);
  const carbsKcal = Math.round(carbsG * 4);
  const fatKcal = Math.round(fatG * 9);
  const totalKcal = proteinKcal + carbsKcal + fatKcal;

  return {
    proteinKcal,
    carbsKcal,
    fatKcal,
    totalKcal,
  };
}

export function getEvaluationCopy({ kcal, tdee, goal }) {
  const safeKcal = Number(kcal || 0);
  const safeTdee = Number(tdee || 0);
  const delta = safeKcal - safeTdee;
  const absDelta = Math.abs(delta);

  let relation = 'near';
  if (delta <= -100) relation = 'below';
  if (delta >= 100) relation = 'above';

  const goalLabel = formatGoalLabel(goal);
  const goalOutcome =
    goal === 'cut'
      ? 'fat loss'
      : goal === 'gain'
      ? 'gain'
      : 'maintenance';

  let caution = '';
  if (goal === 'cut' && delta > 0) {
    caution = 'This sits above your estimated burn, so it may not support weight loss consistently.';
  } else if (goal === 'gain' && delta < 0) {
    caution = 'This sits below your estimated burn, so it may limit progress for weight gain.';
  } else if (absDelta >= 700) {
    caution = 'This is a fairly aggressive gap from your estimated daily burn. A tighter range may be easier to sustain.';
  }

  return {
    relation,
    primary: `At this level, your intake sits ${relation} your daily burn.`,
    secondary: `This means the plan is currently aligned for ${goalOutcome}.`,
    comparison: safeTdee
      ? `${safeKcal} kcal target vs ${safeTdee} kcal estimated daily burn.`
      : '',
    caution,
    goalLabel,
  };
}

export function buildOnboardingPayloads(profileDraft, targetDraft) {
  return {
    profilePayload: buildProfilePayload(profileDraft),
    targetPayload: buildTargetPayload(targetDraft, profileDraft),
  };
}

export function getProfileStepValidation(stepKey, profileDraft) {
  switch (stepKey) {
    case 'name':
      return String(profileDraft?.name || '').trim()
        ? ''
        : 'Please enter your name to continue.';
    case 'gender':
      return profileDraft?.sex ? '' : 'Please choose your gender.';
    case 'date_of_birth':
      return getInformationValidationMessage({
        ...profileDraft,
        heightCm: 170,
        currentWeightKg: 70,
        targetWeightKg: 70,
        activityLevel: profileDraft?.activityLevel || 'moderate',
        goal: profileDraft?.goal || 'maintain',
      }).includes('Birth date')
        ? 'Please enter a valid birth date.'
        : '';
    case 'height':
      return Number(profileDraft?.heightCm || 0) > 0
        ? ''
        : 'Please enter your height.';
    case 'current_weight':
      return Number(profileDraft?.currentWeightKg || 0) > 0
        ? ''
        : 'Please enter your current weight.';
    case 'activity':
      return profileDraft?.activityLevel ? '' : 'Please select your activity level.';
    case 'goal':
      return profileDraft?.goal ? '' : 'Please select your goal.';
    case 'target_weight': {
      const validation = getInformationValidationMessage(profileDraft);
      return validation;
    }
    default:
      return '';
  }
}

export function getTargetStepValidation(stepKey, targetDraft, profileDraft) {
  switch (stepKey) {
    case 'protein':
      return targetDraft?.proteinMode === 'recommended' || Number(targetDraft?.proteinG || 0) > 0
        ? ''
        : 'Choose the recommended protein target or enter your own value.';
    case 'carbs':
      return targetDraft?.carbsMode === 'recommended' || Number(targetDraft?.carbsG || 0) >= 0
        ? targetDraft?.carbsMode
          ? ''
          : 'Choose the recommended carbs target or enter your own value.'
        : 'Enter a valid carbs target.';
    case 'fat':
      return targetDraft?.fatMode === 'recommended' || Number(targetDraft?.fatG || 0) >= 0
        ? targetDraft?.fatMode
          ? ''
          : 'Choose the recommended fats target or enter your own value.'
        : 'Enter a valid fat target.';
    case 'calorie_target':
      return getMacroValidationMessage(targetDraft, profileDraft);
    default:
      return '';
  }
}

export function buildOnboardingReportSnapshot(profileDraft, targetDraft, derived) {
  return {
    startingWeightKg: Number(profileDraft.currentWeightKg || 0),
    targetWeightKg: Number(profileDraft.targetWeightKg || 0),
    goal: profileDraft.goal,
    bmr: Number(derived?.bmr || 0),
    tdee: Number(derived?.tdee || 0),
    proteinG: Number(targetDraft?.proteinG || 0),
    carbsG: Number(targetDraft?.carbsG || 0),
    fatG: Number(targetDraft?.fatG || 0),
    calorieTarget: Number(targetDraft?.kcal || 0),
    createdAt: new Date().toISOString(),
    displayName: String(profileDraft?.name || '').trim(),
  };
}
