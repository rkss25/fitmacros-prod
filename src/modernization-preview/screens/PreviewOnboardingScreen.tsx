import { useEffect, type ReactNode } from 'react';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewOnboardingDraft } from '../state/types';
import { inferPreviewGoalFromWeights, validatePreviewOnboardingStep } from '../state/onboardingModel';
import {
  OnboardingBody,
  OnboardingChoiceGrid,
  OnboardingFrame,
  OnboardingMetricInput,
  OnboardingProcessingState,
  OnboardingQuestionHeader,
  OnboardingRecommendedPlan,
  OnboardingTextInput,
  OnboardingWelcomeState,
} from '../components/Onboarding';

const STEP_COPY = [
  { title: "What's your name?", helper: 'This is how fitmacros will personalize your experience.', icon: previewIcons.profile },
  { title: "What's your gender?", helper: 'Used to personalize your starting calculations.', icon: previewIcons.profile },
  { title: 'When were you born?', helper: 'Your age helps improve your starting baseline.', icon: previewIcons.calendar },
  { title: 'How tall are you?', helper: 'Set your height to improve your starting baseline.', icon: previewIcons.activity },
  { title: "What's your current weight?", helper: "Choose the value that reflects where you're starting today.", icon: previewIcons.weight },
  { title: "What's your target weight?", helper: 'Your target helps fitmacros determine the direction of your plan.', icon: previewIcons.goal },
  { title: "What's your main goal?", helper: 'Your goal is kept consistent with your current and target weight.', icon: previewIcons.goal },
  { title: "What's your activity level?", helper: 'Your daily movement changes your starting calorie estimate.', icon: previewIcons.activity },
  { title: 'Personalizing your plan', helper: 'We are using your answers to prepare your starting targets.', icon: previewIcons.loading },
  { title: 'Your recommended plan', helper: 'A starting point based on the information you provided.', icon: previewIcons.goal },
  { title: 'Saving your recommended plan', helper: 'We are preparing your starting calories, macros, and profile baseline.', icon: previewIcons.loading },
  { title: 'Your plan is ready', helper: 'You can adjust your profile and targets later at any time.', icon: previewIcons.check },
] as const;

const GENDER = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
] as const;
const GOAL = [
  { value: 'cut', label: 'Lose Weight' },
  { value: 'maintain', label: 'Maintain Weight' },
  { value: 'gain', label: 'Gain Weight' },
] as const;
const ACTIVITY = [
  { value: 'sedentary', label: 'Sedentary', detail: 'Mostly seated with limited daily movement.' },
  { value: 'light', label: 'Light', detail: 'Some walking or light training during the week.' },
  { value: 'moderate', label: 'Moderate', detail: 'Regular training and an active day-to-day routine.' },
  { value: 'active', label: 'Active', detail: 'Frequent training with a physically active routine.' },
  { value: 'very_active', label: 'Very active', detail: 'Very high daily movement or demanding training.' },
] as const;

export default function PreviewOnboardingScreen() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const step = state.onboardingStep;
  const draft = state.onboarding;
  const copy = STEP_COPY[step];
  const displaySteps = 10;
  const visibleStep = step < 8 ? step + 1 : step === 9 ? 9 : step === 11 ? 10 : Math.min(10, step + 1);
  const automatic = step === 8 || step === 10;

  useEffect(() => {
    if (!automatic) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'SET_ONBOARDING_STEP', step: step + 1 }), 850);
    return () => clearTimeout(timer);
  }, [automatic, dispatch, step]);

  const setField = (key: keyof PreviewOnboardingDraft, value: string) => {
    if (key === 'currentWeightKg' || key === 'targetWeightKg') {
      const nextDraft = { ...draft, [key]: value };
      dispatch({ type: 'SET_ONBOARDING_FIELD', key, value });
      dispatch({ type: 'SET_ONBOARDING_FIELD', key: 'goal', value: inferPreviewGoalFromWeights(nextDraft.currentWeightKg, nextDraft.targetWeightKg) });
      return;
    }
    if (key === 'goal') {
      dispatch({ type: 'SET_ONBOARDING_FIELD', key: 'goal', value: inferPreviewGoalFromWeights(draft.currentWeightKg, draft.targetWeightKg) });
      return;
    }
    dispatch({ type: 'SET_ONBOARDING_FIELD', key, value });
  };

  const next = () => {
    const validationMessage = validatePreviewOnboardingStep(step, draft);
    if (validationMessage) {
      dispatch({ type: 'SET_TOAST', message: validationMessage, tone: 'error' });
      return;
    }
    dispatch({ type: 'SET_ONBOARDING_STEP', step: Math.min(11, step + 1) });
  };

  return (
    <OnboardingFrame
      currentStep={visibleStep}
      totalSteps={displaySteps}
      canGoBack={step > 0 && !automatic}
      onBack={() => dispatch({ type: 'SET_ONBOARDING_STEP', step: Math.max(0, step - 1) })}
      showAction={!automatic}
      actionLabel={step === 11 ? 'Enter fitmacros' : 'Continue'}
      onAction={step === 11 ? () => dispatch({ type: 'COMPLETE_ONBOARDING' }) : next}
    >
      <OnboardingQuestionHeader icon={copy.icon} title={copy.title} helper={copy.helper} />
      <OnboardingBody>
        {renderStep(step, draft, setField, {
          calories: theme.metrics.calories,
          protein: theme.metrics.protein,
          carbs: theme.metrics.carbs,
          fats: theme.metrics.fats,
        })}
      </OnboardingBody>
    </OnboardingFrame>
  );
}

function renderStep(
  step: number,
  draft: PreviewOnboardingDraft,
  setField: (key: keyof PreviewOnboardingDraft, value: string) => void,
  metricColors: { calories: string; protein: string; carbs: string; fats: string },
): ReactNode {
  if (step === 0) return <OnboardingTextInput value={draft.name} onChange={(value) => setField('name', value)} placeholder="Your name" />;
  if (step === 1) return <OnboardingChoiceGrid options={GENDER} selected={draft.gender} onSelect={(value) => setField('gender', value)} columns />;
  if (step === 2) return <OnboardingTextInput value={draft.dateOfBirth} onChange={(value) => setField('dateOfBirth', value)} placeholder="YYYY-MM-DD" />;
  if (step === 3) return <OnboardingMetricInput value={draft.heightCm} unit="cm" onChange={(value) => setField('heightCm', value)} />;
  if (step === 4) return <OnboardingMetricInput value={draft.currentWeightKg} unit="kg" onChange={(value) => setField('currentWeightKg', value)} />;
  if (step === 5) return <OnboardingMetricInput value={draft.targetWeightKg} unit="kg" onChange={(value) => setField('targetWeightKg', value)} />;
  if (step === 6) return <OnboardingChoiceGrid options={GOAL} selected={draft.goal} onSelect={(value) => setField('goal', value)} />;
  if (step === 7) return <OnboardingChoiceGrid options={ACTIVITY} selected={draft.activityLevel} onSelect={(value) => setField('activityLevel', value)} />;
  if (step === 8 || step === 10) return <OnboardingProcessingState />;
  if (step === 9) return (
    <OnboardingRecommendedPlan
      items={[
        { label: 'Calories', value: '2,000 kcal', color: metricColors.calories },
        { label: 'Protein', value: '150 g', color: metricColors.protein },
        { label: 'Carbs', value: '210 g', color: metricColors.carbs },
        { label: 'Fats', value: '60 g', color: metricColors.fats },
      ]}
    />
  );
  return <OnboardingWelcomeState name={draft.name || 'Alex'} />;
}

