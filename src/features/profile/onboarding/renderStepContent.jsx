import { activityOptions, sexOptions } from '../lib/profileOptions';

import { GOAL_OPTIONS, getGoalStory } from './utils';
import NameStep from './steps/NameStep';
import WhyDataStep from './steps/WhyDataStep';
import ReelChoiceStep from './steps/ReelChoiceStep';
import DateStep from './steps/DateStep';
import SliderQuestionStep from './steps/SliderQuestionStep';
import MetabolismStep from './steps/MetabolismStep';
import MacroIntroStep from './steps/MacroIntroStep';
import MacroStep from './steps/MacroStep';
import CalorieSynthesisStep from './steps/CalorieSynthesisStep';
import PlanEvaluationStep from './steps/PlanEvaluationStep';
import StartingProfileStep from './steps/StartingProfileStep';
import EntryStep from './steps/EntryStep';
import { formatValueWithUnit } from '../../../lib/utils/format';



export default function renderStepContent(props) {
  const { activeStep } = props;

  switch (activeStep?.key) {
    case 'name':
      return <NameStep {...props} />;
    case 'why-data':
      return <WhyDataStep />;
    case 'gender':
      return (
        <ReelChoiceStep
          {...props}
          title="What is your gender?"
          helper="Used to improve baseline calculations."
          fieldKey="sex"
          options={sexOptions}
        />
      );
    case 'dateOfBirth':
      return <DateStep {...props} />;
    case 'heightCm':
      return (
        <SliderQuestionStep
          {...props}
          title="What is your height?"
          helper="We use this to tighten your metabolic baseline."
          fieldKey="heightCm"
        />
      );
    case 'currentWeightKg':
      return (
        <SliderQuestionStep
          {...props}
          title="What is your current weight?"
          helper="This becomes the starting point of your onboarding record."
          fieldKey="currentWeightKg"
        />
      );
    case 'activityLevel':
      return (
        <ReelChoiceStep
          {...props}
          title="How active are you?"
          helper="This changes your estimated daily burn."
          fieldKey="activityLevel"
          options={activityOptions.map((option) => ({ value: option.value, label: option.label }))}
        />
      );
    case 'metabolism':
      return <MetabolismStep {...props} />;
    case 'goal':
      return (
        <ReelChoiceStep
          {...props}
          title="What is your goal?"
          helper={getGoalStory(props.infoForm.goal)}
          fieldKey="goal"
          options={GOAL_OPTIONS}
        />
      );
    case 'targetWeightKg':
      return (
        <SliderQuestionStep
          {...props}
          title="What is your target weight?"
          helper="This defines the direction you want to move toward over time."
          fieldKey="targetWeightKg"
        />
      );
    case 'macro-intro':
      return <MacroIntroStep {...props} />;
    case 'protein':
    case 'carbs':
    case 'fat':
      return <MacroStep {...props} macroKey={activeStep.key} />;
    case 'calorie-synthesis':
      return <CalorieSynthesisStep {...props} />;
    case 'calorie-target':
      return (
        <SliderQuestionStep
          {...props}
          title="How much would you like to target daily?"
          helper={`Centered on your estimate of ${formatValueWithUnit(props.estimatedKcal, 'kcal')}. Keep it or adjust it.`}
          fieldKey="calorie-target"
        />
      );
    case 'plan-evaluation':
      return <PlanEvaluationStep {...props} />;
    case 'starting-profile':
      return <StartingProfileStep {...props} />;
    case 'entry':
      return <EntryStep />;
    default:
      return null;
  }
}
