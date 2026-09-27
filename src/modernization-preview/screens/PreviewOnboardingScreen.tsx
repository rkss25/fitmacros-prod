import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewOnboardingDraft } from '../state/types';
import { inferPreviewGoalFromWeights, validatePreviewOnboardingStep } from '../state/onboardingModel';
import { Button, IconButton } from '../components/Button';
import { FormControl } from '../components/FormControl';
import { PreviewText } from '../components/PreviewText';
import { SectionCard } from '../components/Cards';
import { SelectionChips } from '../components/Controls';
import { BrandLockup } from '../components/Shells';

const STEPS = [
  'Name', 'Gender', 'Date of birth', 'Height', 'Current weight', 'Target weight', 'Goal', 'Activity level',
  'Personalizing', 'Recommended plan', 'Saving plan', 'Welcome',
] as const;

const choiceData = {
  gender: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] as const,
  goal: [{ value: 'cut', label: 'Lose weight' }, { value: 'maintain', label: 'Maintain' }, { value: 'gain', label: 'Gain weight' }] as const,
  activityLevel: [
    { value: 'sedentary', label: 'Sedentary' }, { value: 'light', label: 'Light' }, { value: 'moderate', label: 'Moderate' },
    { value: 'active', label: 'Active' }, { value: 'very_active', label: 'Very active' },
  ] as const,
};

export default function PreviewOnboardingScreen() {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = usePreviewState();
  const step = state.onboardingStep;
  const draft = state.onboarding;
  const Back = previewIcons.back;

  useEffect(() => {
    if (step !== 8 && step !== 10) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'SET_ONBOARDING_STEP', step: step + 1 }), 650);
    return () => clearTimeout(timer);
  }, [dispatch, step]);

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
  const back = () => dispatch({ type: 'SET_ONBOARDING_STEP', step: Math.max(0, step - 1) });

  let body = null;
  if (step === 0) body = <FormControl label="What should we call you?" value={draft.name} onChangeText={(v) => setField('name', v)} placeholder="Name" />;
  if (step === 1) body = <SelectionChips values={choiceData.gender} selected={draft.gender} onChange={(v) => setField('gender', v)} />;
  if (step === 2) body = <FormControl label="Date of birth" value={draft.dateOfBirth} onChangeText={(v) => setField('dateOfBirth', v)} placeholder="YYYY-MM-DD" />;
  if (step === 3) body = <FormControl label="Height (cm)" value={draft.heightCm} onChangeText={(v) => setField('heightCm', v)} keyboardType="numeric" />;
  if (step === 4) body = <FormControl label="Current weight (kg)" value={draft.currentWeightKg} onChangeText={(v) => setField('currentWeightKg', v)} keyboardType="decimal-pad" />;
  if (step === 5) body = <FormControl label="Target weight (kg)" value={draft.targetWeightKg} onChangeText={(v) => setField('targetWeightKg', v)} keyboardType="decimal-pad" />;
  if (step === 6) body = (
    <View style={styles.goalBlock}>
      <SelectionChips values={choiceData.goal} selected={draft.goal} onChange={(v) => setField('goal', v)} />
      <PreviewText variant="detail" tone="muted">We use your current and target weight to keep your goal consistent with the plan you are building.</PreviewText>
    </View>
  );
  if (step === 7) body = <SelectionChips values={choiceData.activityLevel} selected={draft.activityLevel} onChange={(v) => setField('activityLevel', v)} />;
  if (step === 8 || step === 10) body = (
    <View style={styles.processing}>
      <previewIcons.loading size={34} color={theme.accent.foreground} />
      <PreviewText variant="section">{step === 8 ? 'Personalizing your plan…' : 'Saving your plan…'}</PreviewText>
      <PreviewText tone="muted" style={styles.center}>We’re using your answers to prepare a plan that fits your goal and activity level.</PreviewText>
    </View>
  );
  if (step === 9) body = (
    <SectionCard title="Recommended plan" subtitle="A starting target based on the information you provided">
      <View style={styles.planGrid}>
        <PlanMetric label="Calories" value="2,000 kcal" color={theme.metrics.calories} />
        <PlanMetric label="Protein" value="150 g" color={theme.metrics.protein} />
        <PlanMetric label="Carbs" value="210 g" color={theme.metrics.carbs} />
        <PlanMetric label="Fats" value="60 g" color={theme.metrics.fats} />
      </View>
    </SectionCard>
  );
  if (step === 11) body = (
    <View style={styles.processing}>
      <previewIcons.check size={38} color={theme.status.success} />
      <PreviewText variant="title">Welcome, {draft.name || 'Alex'}!</PreviewText>
      <PreviewText tone="muted" style={styles.center}>Your plan is ready. You can adjust your profile and targets later at any time.</PreviewText>
    </View>
  );

  const automatic = step === 8 || step === 10;
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.canvas }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: Math.max(78, insets.top + 64), paddingBottom: Math.max(28, insets.bottom + 20) }]}>
        <View style={styles.topRow}>
          {step > 0 && !automatic ? <IconButton label="Back" onPress={back} icon={<Back size={22} color={theme.accent.foreground} />} /> : <View style={styles.backSpacer} />}
          <BrandLockup compact />
          <PreviewText variant="caption" tone="muted">{Math.min(step + 1, 12)} / 12</PreviewText>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.border }]}><View style={[styles.progressFill, { backgroundColor: theme.accent.base, width: `${((step + 1) / 12) * 100}%` }]} /></View>
        <View style={styles.heading}>
          <PreviewText variant="title">{STEPS[step]}</PreviewText>
          <PreviewText tone="muted">A few quick details help fitmacros set up your starting targets.</PreviewText>
        </View>
        <View style={styles.body}>{body}</View>
        {!automatic ? (
          <Button fullWidth size="large" onPress={step === 11 ? () => dispatch({ type: 'COMPLETE_ONBOARDING' }) : next}>
            {step === 11 ? 'Get started' : 'Continue'}
          </Button>
        ) : null}
      </ScrollView>
    </View>
  );
}

function PlanMetric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.planMetric}>
      <View style={[styles.metricDot, { backgroundColor: color }]} />
      <PreviewText variant="caption" tone="muted">{label}</PreviewText>
      <PreviewText variant="label">{value}</PreviewText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: previewSpacing.md, gap: previewSpacing.lg },
  topRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backSpacer: { width: 44 },
  progressTrack: { height: 5, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  heading: { gap: previewSpacing.xxs },
  body: { minHeight: 230, justifyContent: 'center', gap: previewSpacing.md },
  processing: { alignItems: 'center', gap: previewSpacing.sm, paddingVertical: previewSpacing.xl },
  center: { textAlign: 'center' },
  goalBlock: { gap: previewSpacing.sm },
  planGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.sm },
  planMetric: { minWidth: 120, flex: 1, gap: 2 },
  metricDot: { width: 8, height: 8, borderRadius: 4 },
});
