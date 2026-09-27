import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewIcons, type PreviewIconComponent } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { PreviewOnboardingDraft } from '../state/types';
import { inferPreviewGoalFromWeights, validatePreviewOnboardingStep } from '../state/onboardingModel';
import { Button, IconButton } from '../components/Button';
import { FormControl } from '../components/FormControl';
import { PreviewText } from '../components/PreviewText';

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
  const insets = useSafeAreaInsets();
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
    <View style={[styles.root, { backgroundColor: theme.colors.canvas, paddingTop: Math.max(insets.top, 8), paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.frame}>
        <View style={styles.header}>
          {step > 0 && !automatic ? (
            <IconButton label="Go back" onPress={() => dispatch({ type: 'SET_ONBOARDING_STEP', step: Math.max(0, step - 1) })} icon={<previewIcons.back size={21} color={theme.colors.text} />} />
          ) : <View style={styles.headerSpacer} />}
          <View style={[styles.progressTrack, { backgroundColor: theme.colors.divider }]}>
            <View style={[styles.progressFill, { backgroundColor: theme.accent.base, width: `${(visibleStep / displaySteps) * 100}%` }]} />
          </View>
          <PreviewText variant="caption" tone="muted" style={styles.stepCount}>{visibleStep}/{displaySteps}</PreviewText>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <QuestionHeader icon={copy.icon} title={copy.title} helper={copy.helper} />
          <View style={styles.body}>{renderStep(step, draft, setField)}</View>
        </ScrollView>

        {!automatic ? (
          <View style={styles.actionRail}>
            <Button fullWidth size="large" style={styles.primaryButton} onPress={step === 11 ? () => dispatch({ type: 'COMPLETE_ONBOARDING' }) : next}>
              {step === 11 ? 'Enter fitmacros' : 'Continue'}
            </Button>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function QuestionHeader({ icon: Icon, title, helper }: { icon: PreviewIconComponent; title: string; helper: string }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.questionCopy}>
      <View style={[styles.questionIcon, { backgroundColor: theme.accent.surface }]}><Icon size={34} color={theme.accent.foreground} strokeWidth={2} /></View>
      <PreviewText variant="title" style={styles.questionTitle}>{title}</PreviewText>
      <PreviewText variant="body" tone="muted" style={styles.questionHelper}>{helper}</PreviewText>
    </View>
  );
}

function renderStep(step: number, draft: PreviewOnboardingDraft, setField: (key: keyof PreviewOnboardingDraft, value: string) => void): ReactNode {
  if (step === 0) return <View style={styles.inputWrap}><FormControl value={draft.name} onChangeText={(v) => setField('name', v)} placeholder="Your name" textAlign="center" style={styles.largeInput} /></View>;
  if (step === 1) return <ChoiceGrid options={GENDER} selected={draft.gender} onSelect={(value) => setField('gender', value)} columns />;
  if (step === 2) return <View style={styles.inputWrap}><FormControl value={draft.dateOfBirth} onChangeText={(v) => setField('dateOfBirth', v)} placeholder="YYYY-MM-DD" textAlign="center" style={styles.largeInput} /></View>;
  if (step === 3) return <MetricInput value={draft.heightCm} unit="cm" onChange={(v) => setField('heightCm', v)} />;
  if (step === 4) return <MetricInput value={draft.currentWeightKg} unit="kg" onChange={(v) => setField('currentWeightKg', v)} />;
  if (step === 5) return <MetricInput value={draft.targetWeightKg} unit="kg" onChange={(v) => setField('targetWeightKg', v)} />;
  if (step === 6) return <ChoiceGrid options={GOAL} selected={draft.goal} onSelect={(value) => setField('goal', value)} />;
  if (step === 7) return <ChoiceGrid options={ACTIVITY} selected={draft.activityLevel} onSelect={(value) => setField('activityLevel', value)} />;
  if (step === 8 || step === 10) return <ProcessingState />;
  if (step === 9) return <RecommendedPlan />;
  return <WelcomeState name={draft.name || 'Alex'} />;
}

function MetricInput({ value, unit, onChange }: { value: string; unit: string; onChange: (value: string) => void }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.metricInputWrap}>
      <FormControl value={value} onChangeText={onChange} keyboardType="decimal-pad" textAlign="center" style={styles.metricInput} />
      <PreviewText variant="section" tone="muted">{unit}</PreviewText>
      <View style={[styles.sliderTrack, { backgroundColor: theme.colors.divider }]}><View style={[styles.sliderFill, { backgroundColor: theme.accent.base }]} /></View>
    </View>
  );
}

function ChoiceGrid<T extends string>({ options, selected, onSelect, columns = false }: { options: ReadonlyArray<{ value: T; label: string; detail?: string }>; selected: T; onSelect: (value: T) => void; columns?: boolean }) {
  const theme = usePreviewTheme();
  return (
    <View style={[styles.choiceList, columns && styles.choiceGrid]}>
      {options.map((item) => {
        const active = selected === item.value;
        return (
          <Pressable key={item.value} accessibilityRole="radio" accessibilityState={{ checked: active }} onPress={() => onSelect(item.value)} style={({ pressed }) => [styles.choiceCard, columns && styles.choiceCardGrid, { backgroundColor: theme.colors.surface, borderColor: active ? theme.accent.base : theme.colors.border }, active && { borderWidth: 2 }, pressed && { opacity: 0.78 }]}>
            <View style={[styles.choiceDot, { borderColor: active ? theme.accent.base : theme.colors.border }]}>{active ? <View style={[styles.choiceDotInner, { backgroundColor: theme.accent.base }]} /> : null}</View>
            <View style={styles.choiceCopy}><PreviewText variant="label" style={styles.choiceLabel}>{item.label}</PreviewText>{item.detail ? <PreviewText variant="caption" tone="muted" style={styles.choiceDetail}>{item.detail}</PreviewText> : null}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

function ProcessingState() {
  const theme = usePreviewTheme();
  return <View style={styles.processing}><previewIcons.loading size={78} color={theme.accent.foreground} /><PreviewText variant="section">Preparing your plan…</PreviewText></View>;
}

function RecommendedPlan() {
  const theme = usePreviewTheme();
  const items = [
    ['Calories', '2,000 kcal', theme.metrics.calories],
    ['Protein', '150 g', theme.metrics.protein],
    ['Carbs', '210 g', theme.metrics.carbs],
    ['Fats', '60 g', theme.metrics.fats],
  ] as const;
  return <View style={styles.planGrid}>{items.map(([label, value, color]) => <View key={label} style={[styles.planCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><View style={[styles.planDot, { backgroundColor: color }]} /><PreviewText variant="caption" tone="muted">{label}</PreviewText><PreviewText variant="section">{value}</PreviewText></View>)}</View>;
}

function WelcomeState({ name }: { name: string }) {
  const theme = usePreviewTheme();
  return <View style={styles.welcome}><View style={[styles.welcomeIcon, { backgroundColor: theme.accent.surface }]}><previewIcons.check size={42} color={theme.accent.foreground} /></View><PreviewText variant="title">Welcome, {name}!</PreviewText><PreviewText variant="body" tone="muted" style={styles.center}>Your plan is ready. You can adjust your profile and targets later at any time.</PreviewText></View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 430, alignSelf: 'center', paddingHorizontal: previewSpacing.md, paddingTop: 6 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerSpacer: { width: 44, height: 44 },
  progressTrack: { flex: 1, height: 4, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  stepCount: { width: 44, textAlign: 'right', fontSize: 12, lineHeight: 16, fontWeight: '600' },
  content: { flexGrow: 1, paddingVertical: 12 },
  questionCopy: { alignItems: 'center', paddingTop: 18, gap: 10 },
  questionIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  questionTitle: { textAlign: 'center', maxWidth: 360, fontSize: 28, lineHeight: 34 },
  questionHelper: { textAlign: 'center', maxWidth: 340, fontSize: 14, lineHeight: 20 },
  body: { flex: 1, minHeight: 390, justifyContent: 'center', paddingVertical: 24 },
  inputWrap: { width: '100%', maxWidth: 350, alignSelf: 'center' },
  largeInput: { minHeight: 64, borderRadius: 18, fontSize: 18 },
  metricInputWrap: { width: '100%', maxWidth: 350, alignSelf: 'center', alignItems: 'center', gap: 12 },
  metricInput: { minHeight: 78, borderRadius: 20, fontSize: 32, fontWeight: '700' },
  sliderTrack: { width: '100%', height: 6, borderRadius: 99, overflow: 'hidden', marginTop: 8 },
  sliderFill: { width: '58%', height: '100%', borderRadius: 99 },
  choiceList: { width: '100%', maxWidth: 370, alignSelf: 'center', gap: 12 },
  choiceGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  choiceCard: { minHeight: 72, borderWidth: 1, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  choiceCardGrid: { width: '48%', minHeight: 138, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' },
  choiceDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  choiceDotInner: { width: 10, height: 10, borderRadius: 5 },
  choiceCopy: { flex: 1, gap: 3 },
  choiceLabel: { fontSize: 16, lineHeight: 21 },
  choiceDetail: { fontSize: 12, lineHeight: 16 },
  processing: { alignItems: 'center', justifyContent: 'center', gap: 18 },
  planGrid: { width: '100%', maxWidth: 370, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  planCard: { width: '48%', minHeight: 110, borderWidth: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 5 },
  planDot: { width: 10, height: 10, borderRadius: 5 },
  welcome: { alignItems: 'center', gap: 14, paddingHorizontal: 20 },
  welcomeIcon: { width: 82, height: 82, borderRadius: 41, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center', maxWidth: 320 },
  actionRail: { paddingTop: 8, paddingBottom: 4 },
  primaryButton: { borderRadius: previewRadii.pill },
});
