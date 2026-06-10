import { appIcons } from '../../../components/ui/appIcons';
import { activityOptions, sexOptions } from '../lib/profileOptions';

import { getGoalStory, getGoalOptionLockState } from './utils';
import NameStep from './steps/NameStep';
import IconChoiceStep from './steps/IconChoiceStep';
import DateStep from './steps/DateStep';
import SliderQuestionStep from './steps/SliderQuestionStep';
import WeightStep from './steps/WeightStep';
import PersonalizingStep from './steps/PersonalizingStep';
import RecommendedPlanStep from './steps/RecommendedPlanStep';
import WelcomeStep from './steps/WelcomeStep';

const GENDER_ICON_BY_VALUE = {
  male: { icon: appIcons.onboarding.gender.male, color: 'var(--color-icon-gender-male)' },
  female: { icon: appIcons.onboarding.gender.female, color: 'var(--color-icon-gender-female)' },
};

const GOAL_OPTIONS = [
  { value: 'cut', label: 'Lose Weight', icon: appIcons.onboarding.goals.cut, color: 'var(--color-icon-goal-cut)' },
  { value: 'gain', label: 'Gain Weight', icon: appIcons.onboarding.goals.gain, color: 'var(--color-icon-goal-gain)' },
  { value: 'maintain', label: 'Maintain Weight', icon: appIcons.onboarding.goals.maintain, color: 'var(--color-icon-goal-maintain)' },
];

const ACTIVITY_ICON_BY_LEVEL = {
  sedentary: { icon: appIcons.onboarding.activity.sedentary, color: 'var(--color-icon-activity-sedentary)' },
  light: { icon: appIcons.onboarding.activity.light, color: 'var(--color-icon-activity-light)' },
  moderate: { icon: appIcons.onboarding.activity.moderate, color: 'var(--color-icon-activity-moderate)' },
  active: { icon: appIcons.onboarding.activity.active, color: 'var(--color-icon-activity-active)' },
  very_active: { icon: appIcons.onboarding.activity.very_active, color: 'var(--color-icon-activity-very-active)' },
};

export default function renderStepContent(props) {
  const { activeStep } = props;

  switch (activeStep?.key) {
    case 'name':
      return <NameStep {...props} />;
    case 'gender':
      return (
        <IconChoiceStep
          {...props}
          title="What's your gender?"
          helper="Used to personalize your starting calculations."
          fieldKey="sex"
          variant="grid"
          options={sexOptions.map((option) => ({ ...option, ...GENDER_ICON_BY_VALUE[option.value] }))}
        />
      );
    case 'dateOfBirth':
      return <DateStep {...props} />;
    case 'heightCm':
      return (
        <SliderQuestionStep
          {...props}
          title="How tall are you?"
          helper="Set your height to improve your starting baseline."
          fieldKey="heightCm"
        />
      );
    case 'currentWeightKg':
      return (
        <WeightStep
          {...props}
          title="What's your current weight?"
          helper="Choose the unit that feels natural. We'll handle the conversion."
          fieldKey="currentWeightKg"
          unitKey="current"
        />
      );
    case 'targetWeightKg':
      return (
        <WeightStep
          {...props}
          title="What's your target weight?"
          helper="Choose the unit that feels natural. We'll save the target consistently."
          fieldKey="targetWeightKg"
          unitKey="target"
        />
      );
    case 'goal': {
      const goalLockState = getGoalOptionLockState(props.infoForm);
      return (
        <IconChoiceStep
          {...props}
          title="What's your main goal?"
          helper={goalLockState.helper || getGoalStory(props.infoForm.goal)}
          fieldKey="goal"
          options={GOAL_OPTIONS.map((option) => ({
            ...option,
            disabled: option.value !== goalLockState.expectedGoal,
            disabledReason: goalLockState.disabledReason,
          }))}
        />
      );
    }
    case 'activityLevel':
      return (
        <IconChoiceStep
          {...props}
          title="What's your activity level?"
          helper="Your daily movement changes your calorie estimate."
          fieldKey="activityLevel"
          options={activityOptions.map((option) => ({ ...option, ...ACTIVITY_ICON_BY_LEVEL[option.value] }))}
        />
      );
    case 'personalizing':
      return <PersonalizingStep />;
    case 'savingPlan':
      return (
        <PersonalizingStep
          title="Saving your recommended plan"
          description="We are saving your starting calories, macros, and profile baseline."
          label="Saving your starting plan..."
        />
      );
    case 'recommendedPlan':
      return <RecommendedPlanStep {...props} />;
    case 'welcome':
      return <WelcomeStep {...props} />;
    default:
      return null;
  }
}
