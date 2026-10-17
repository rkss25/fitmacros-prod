import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewIcons, type PreviewIconComponent } from '../foundation/icons';
import { previewTextPresets, previewSpacing  } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewFocusScrollView } from '../interaction/focus/PreviewFocusScrollView';
import { Button, IconButton } from './Button';
import { FormControl } from './FormControl';
import { PreviewText } from './PreviewText';
import { SelectionCard, SelectionIndicator } from './Controls';

export function OnboardingFrame({
  currentStep,
  totalSteps,
  canGoBack,
  onBack,
  showAction,
  actionLabel,
  onAction,
  children,
}: {
  currentStep: number;
  totalSteps: number;
  canGoBack: boolean;
  onBack: () => void;
  showAction: boolean;
  actionLabel: string;
  onAction: () => void;
  children: ReactNode;
}) {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.canvas, paddingTop: Math.max(insets.top, 8), paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.frame}>
        <View style={styles.header}>
          {canGoBack ? (
            <IconButton label="Go back" onPress={onBack} icon={<previewIcons.back size={21} color={theme.colors.text} />} />
          ) : <View style={styles.headerSpacer} />}
          <View style={[styles.progressTrack, { backgroundColor: theme.colors.divider }]}>
            <View style={[styles.progressFill, { backgroundColor: theme.accent.base, width: `${(currentStep / totalSteps) * 100}%` }]} />
          </View>
          <PreviewText variant="caption" tone="muted" style={styles.stepCount}>{currentStep}/{totalSteps}</PreviewText>
        </View>

        <PreviewFocusScrollView
          focusOwnerId={`onboarding:${currentStep}`}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {children}
        </PreviewFocusScrollView>

        {showAction ? (
          <View style={styles.actionRail}>
            <Button fullWidth size="large" onPress={onAction}>{actionLabel}</Button>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function OnboardingQuestionHeader({
  icon: Icon,
  title,
  helper,
}: {
  icon: PreviewIconComponent;
  title: string;
  helper: string;
}) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.questionCopy}>
      <View style={[styles.questionIcon, { backgroundColor: theme.colors.surfaceNeutral }]}>
        <Icon size={34} color={theme.accent.foreground} strokeWidth={2} />
      </View>
      <PreviewText variant="title" style={styles.questionTitle}>{title}</PreviewText>
      <PreviewText variant="body" tone="muted" style={styles.questionHelper}>{helper}</PreviewText>
    </View>
  );
}

export function OnboardingBody({ children }: { children: ReactNode }) {
  return <View style={styles.body}>{children}</View>;
}

export function OnboardingTextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.inputWrap}>
      <FormControl value={value} onChangeText={onChange} placeholder={placeholder} textAlign="center" style={styles.largeInput} />
    </View>
  );
}

export function OnboardingMetricInput({
  value,
  unit,
  onChange,
}: {
  value: string;
  unit: string;
  onChange: (value: string) => void;
}) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.metricInputWrap}>
      <FormControl value={value} onChangeText={onChange} keyboardType="decimal-pad" textAlign="center" style={styles.metricInput} />
      <PreviewText variant="section" tone="muted">{unit}</PreviewText>
      <View style={[styles.sliderTrack, { backgroundColor: theme.colors.divider }]}>
        <View style={[styles.sliderFill, { backgroundColor: theme.accent.base }]} />
      </View>
    </View>
  );
}

export function OnboardingChoiceGrid<T extends string>({
  options,
  selected,
  onSelect,
  columns = false,
}: {
  options: ReadonlyArray<{ value: T; label: string; detail?: string }>;
  selected: T;
  onSelect: (value: T) => void;
  columns?: boolean;
}) {
  return (
    <View accessibilityRole="radiogroup" style={[styles.choiceList, columns && styles.choiceGrid]}>
      {options.map((item) => {
        const active = selected === item.value;
        return (
          <SelectionCard
            key={item.value}
            selected={active}
            selectedFill="surface"
            strongSelectedBorder
            onPress={() => onSelect(item.value)}
            style={[styles.choiceCard, columns && styles.choiceCardGrid]}
            accessibilityLabel={item.label}
          >
            <SelectionIndicator selected={active} />
            <View style={styles.choiceCopy}>
              <PreviewText variant="label" style={styles.choiceLabel}>{item.label}</PreviewText>
              {item.detail ? <PreviewText variant="caption" tone="muted" style={styles.choiceDetail}>{item.detail}</PreviewText> : null}
            </View>
          </SelectionCard>
        );
      })}
    </View>
  );
}

export function OnboardingProcessingState({ label = 'Preparing your plan…' }: { label?: string }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.processing}>
      <previewIcons.loading size={78} color={theme.accent.foreground} />
      <PreviewText variant="section">{label}</PreviewText>
    </View>
  );
}

export type OnboardingPlanMetric = { label: string; value: string; color: string };

export function OnboardingRecommendedPlan({ items }: { items: ReadonlyArray<OnboardingPlanMetric> }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.planGrid}>
      {items.map((item) => (
        <View key={item.label} style={[styles.planCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={[styles.planDot, { backgroundColor: item.color }]} />
          <PreviewText variant="caption" tone="muted">{item.label}</PreviewText>
          <PreviewText variant="section">{item.value}</PreviewText>
        </View>
      ))}
    </View>
  );
}

export function OnboardingWelcomeState({ name }: { name: string }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.welcome}>
      <View style={[styles.welcomeIcon, { backgroundColor: theme.colors.surfaceNeutral }]}>
        <previewIcons.check size={42} color={theme.accent.foreground} />
      </View>
      <PreviewText variant="title">Welcome, {name}!</PreviewText>
      <PreviewText variant="body" tone="muted" style={styles.center}>Your plan is ready. You can adjust your profile and targets later at any time.</PreviewText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  frame: { flex: 1, width: '100%', maxWidth: 430, alignSelf: 'center', paddingHorizontal: previewSpacing.md, paddingTop: 6 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerSpacer: { width: 44, height: 44 },
  progressTrack: { flex: 1, height: 4, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  stepCount: { width: 44, textAlign: 'right', ...previewTextPresets.caption, fontWeight: '600' },
  content: { flexGrow: 1, paddingVertical: 12 },
  questionCopy: { alignItems: 'center', paddingTop: 18, gap: 10 },
  questionIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  questionTitle: { textAlign: 'center', maxWidth: 360, ...previewTextPresets.display },
  questionHelper: { textAlign: 'center', maxWidth: 340, ...previewTextPresets.detail },
  body: { flex: 1, minHeight: 390, justifyContent: 'center', paddingVertical: 24 },
  inputWrap: { width: '100%', maxWidth: 350, alignSelf: 'center' },
  largeInput: { minHeight: 64, borderRadius: 18, fontSize: previewTextPresets.section.fontSize },
  metricInputWrap: { width: '100%', maxWidth: 350, alignSelf: 'center', alignItems: 'center', gap: 12 },
  metricInput: { minHeight: 78, borderRadius: 20, fontSize: previewTextPresets.scoreValue.fontSize, fontWeight: '700' },
  sliderTrack: { width: '100%', height: 6, borderRadius: 99, overflow: 'hidden', marginTop: 8 },
  sliderFill: { width: '58%', height: '100%', borderRadius: 99 },
  choiceList: { width: '100%', maxWidth: 370, alignSelf: 'center', gap: 12 },
  choiceGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  choiceCard: { minHeight: 72, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  choiceCardGrid: { width: '48%', minHeight: 138, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  choiceCopy: { flex: 1, gap: 3 },
  choiceLabel: { ...previewTextPresets.itemTitle },
  choiceDetail: { ...previewTextPresets.caption },
  processing: { alignItems: 'center', justifyContent: 'center', gap: 18 },
  planGrid: { width: '100%', maxWidth: 370, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  planCard: { width: '48%', minHeight: 110, borderWidth: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 5 },
  planDot: { width: 10, height: 10, borderRadius: 5 },
  welcome: { alignItems: 'center', gap: 14, paddingHorizontal: 20 },
  welcomeIcon: { width: 82, height: 82, borderRadius: 41, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center', maxWidth: 320 },
  actionRail: { paddingTop: 8, paddingBottom: 4 },
});
