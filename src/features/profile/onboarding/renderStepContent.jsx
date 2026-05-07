import {
  Armchair,
  Bike,
  Circle,
  Dumbbell,
  Footprints,
  Mars,
  Trophy,
  TrendingDown,
  TrendingUp,
  Venus,
} from 'lucide-react';

import { activityOptions, sexOptions } from '../lib/profileOptions';

import { getGoalStory } from './utils';
import NameStep from './steps/NameStep';
import IconChoiceStep from './steps/IconChoiceStep';
import DateStep from './steps/DateStep';
import SliderQuestionStep from './steps/SliderQuestionStep';
import WeightStep from './steps/WeightStep';
import PersonalizingStep from './steps/PersonalizingStep';
import RecommendedPlanStep from './steps/RecommendedPlanStep';
import WelcomeStep from './steps/WelcomeStep';

const GENDER_ICON_BY_VALUE = {
  male: { icon: Mars, color: 'var(--color-icon-gender-male)' },
  female: { icon: Venus, color: 'var(--color-icon-gender-female)' },
};

const GOAL_OPTIONS = [
  { value: 'cut', label: 'Lose weight', icon: TrendingDown, color: 'var(--color-icon-goal-cut)' },
  { value: 'gain', label: 'Gain weight', icon: TrendingUp, color: 'var(--color-icon-goal-gain)' },
  { value: 'maintain', label: 'Maintain weight', icon: Circle, color: 'var(--color-icon-goal-maintain)' },
];

const ACTIVITY_ICON_BY_LEVEL = {
  sedentary: { icon: Armchair, color: 'var(--color-icon-activity-sedentary)' },
  light: { icon: Footprints, color: 'var(--color-icon-activity-light)' },
  moderate: { icon: Dumbbell, color: 'var(--color-icon-activity-moderate)' },
  active: { icon: Bike, color: 'var(--color-icon-activity-active)' },
  very_active: { icon: Trophy, color: 'var(--color-icon-activity-very-active)' },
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
    case 'goal':
      return (
        <IconChoiceStep
          {...props}
          title="What's your main goal?"
          helper={getGoalStory(props.infoForm.goal)}
          fieldKey="goal"
          options={GOAL_OPTIONS}
        />
      );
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
