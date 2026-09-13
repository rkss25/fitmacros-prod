import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import firebaseDataService from '@/data/firebase/firebaseDataService';
import { TARGET_SOURCES } from '@/domain/targets';
import { Button, Card, DateTimeField, FormScrollView, Input, Select, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { resolveNativeProtectedReturnPath } from '@/navigation/auth/nativeAuthReturnIntent';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useProfileStore } from '@/stores/profileStore';
import { useTargetStore } from '@/stores/targetStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { BRAIN_STRATEGY_REVIEW_TYPES } from '@/stores/brainStrategyProgressStore';
import {
  applyOnboardingDefaults,
  inferGoalFromWeights,
} from '@/features/profile/onboarding/utils';
import {
  buildInfoForm,
  buildProfilePayload,
  buildRecommendedMacroForm,
  buildTargetPayload,
  getInformationValidationMessage,
  getMacroValidationMessage,
  getProfileDerivedData,
} from '@/features/profile/lib/profileForm';
import { formatIsoDate, parseIsoDate } from '@/features/native/lib/nativeFeatureUtils';
import { NativeMacroGrid, NativeMetricGrid, NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

const STEPS = ['About you', 'Goal', 'Plan', 'Review'] as const;
const SEX_OPTIONS = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
] as const;
const GOAL_OPTIONS = [
  { label: 'Lose weight', value: 'cut' },
  { label: 'Maintain weight', value: 'maintain' },
  { label: 'Gain weight', value: 'gain' },
] as const;
const ACTIVITY_OPTIONS = [
  { label: 'Sedentary', value: 'sedentary' },
  { label: 'Lightly active', value: 'light' },
  { label: 'Moderately active', value: 'moderate' },
  { label: 'Active', value: 'active' },
  { label: 'Very active', value: 'very_active' },
] as const;

export default function OnboardingNativeScreen() {
  const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const session = useAuthSession();
  const profileRecord = useProfileStore((state) => state.profile);
  const saveProfile = useProfileStore((state) => state.saveProfile);
  const completeOnboarding = useProfileStore((state) => state.completeOnboarding);
  const profileSaving = useProfileStore((state) => Boolean(state.profileSaving));
  const profileError = useProfileStore((state) => String(state.profileError || ''));
  const saveTarget = useTargetStore((state) => state.saveTarget);
  const targetSaving = useTargetStore((state) => Boolean(state.targetSaving));
  const targetError = useTargetStore((state) => String(state.targetError || ''));
  const savedProfile = (profileRecord?.profile || {}) as Record<string, unknown>;

  const [stepIndex, setStepIndex] = useState(0);
  const [infoForm, setInfoForm] = useState<Record<string, any>>(() => applyOnboardingDefaults(buildInfoForm(savedProfile)));
  const derived = useMemo(() => getProfileDerivedData(infoForm), [infoForm]);
  const [macroForm, setMacroForm] = useState<Record<string, any>>(() => buildRecommendedMacroForm(getProfileDerivedData(applyOnboardingDefaults(buildInfoForm(savedProfile))), { useDefaults: true }));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const busy = profileSaving || targetSaving;

  function updateInfo(key: string, value: string) {
    setInfoForm((current) => {
      const next = { ...current, [key]: value };
      if ((key === 'currentWeightKg' || key === 'targetWeightKg') && current.goal === inferGoalFromWeights(current.currentWeightKg, current.targetWeightKg)) {
        next.goal = inferGoalFromWeights(next.currentWeightKg, next.targetWeightKg);
      }
      return next;
    });
  }

  function validateStep() {
    if (stepIndex <= 1) return getInformationValidationMessage(infoForm) || '';
    if (stepIndex >= 2) return getMacroValidationMessage(macroForm, infoForm) || '';
    return '';
  }

  function next() {
    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setStepIndex((value) => Math.min(value + 1, STEPS.length - 1));
  }

  async function save() {
    const uid = session.user?.uid || '';
    if (!uid) {
      setError('Sign in again before saving your setup.');
      return;
    }
    const validation = getInformationValidationMessage(infoForm) || getMacroValidationMessage(macroForm, infoForm);
    if (validation) {
      setError(validation);
      return;
    }

    setError('');
    const profilePayload = buildProfilePayload(infoForm);
    const targetPayload = buildTargetPayload(macroForm, infoForm);
    const savedProfileRecord = await saveProfile(uid, profilePayload);
    if (!savedProfileRecord) {
      setError(profileError || 'Your profile could not be saved.');
      return;
    }
    const savedTarget = await saveTarget(uid, targetPayload, {
      source: TARGET_SOURCES.engineRecommended,
      reviewType: BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview,
      reviewDecision: 'onboarding_target_accepted',
    });
    if (!savedTarget) {
      setError(targetError || 'Your macro target could not be saved.');
      return;
    }

    const completedAt = new Date().toISOString();
    const onboardingRepo = firebaseDataService.implementation?.onboarding;
    if (!onboardingRepo) {
      setError('Onboarding is unavailable right now.');
      return;
    }
    await onboardingRepo.saveInitialOnboardingRecord(uid, {
      startDate: completedAt.slice(0, 10),
      displayName: String(infoForm.displayName || ''),
      sex: infoForm.sex,
      dateOfBirth: infoForm.dateOfBirth,
      heightCm: infoForm.heightCm,
      currentWeightKg: infoForm.currentWeightKg,
      targetWeightKg: infoForm.targetWeightKg,
      activityLevel: infoForm.activityLevel,
      goal: infoForm.goal,
      age: derived.age,
      bmr: derived.bmr,
      tdee: derived.tdee,
      ...targetPayload,
    });

    const completed = await completeOnboarding(uid, true, { completedAt });
    if (!completed) {
      setError('Your setup was saved, but onboarding could not be finalized. Please try again.');
      return;
    }
    await session.refreshProfile();
    void firebaseDataService.implementation?.welcomeEmail
      ?.requestWelcomeEmailAfterOnboarding()
      .catch(() => null);
    void triggerNativeHaptic('success');
    setSaved(true);
  }

  function enterApp() {
    const returnTo = resolveNativeProtectedReturnPath(params.returnTo);
    router.replace((returnTo || '/today') as never);
  }

  if (saved) {
    return (
      <FormScrollView contentContainerStyle={styles.content}>
        <NativeScreenHeader title="Welcome to fitmacros" subtitle="Your profile and nutrition targets are ready." />
        <Card variant="hero" style={styles.stack}>
          <Text variant="sectionTitle">Your starting plan</Text>
          <NativeMacroGrid totals={macroForm} target={macroForm} />
          <Text tone="secondary">You can change these targets anytime from Profile.</Text>
        </Card>
        <Button fullWidth onPress={enterApp}>Enter fitmacros</Button>
      </FormScrollView>
    );
  }

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader title="Set up fitmacros" subtitle={`Step ${stepIndex + 1} of ${STEPS.length} · ${STEPS[stepIndex]}`} />
      <View style={styles.progressRow} accessibilityLabel={`Onboarding progress ${stepIndex + 1} of ${STEPS.length}`}>
        {STEPS.map((step, index) => <View key={step} style={[styles.progressDot, index <= stepIndex && styles.progressDotActive]} />)}
      </View>

      {stepIndex === 0 ? (
        <Card style={styles.stack}>
          <Input label="Name" keyboardIntent="name" value={String(infoForm.displayName || '')} onChangeText={(value) => updateInfo('displayName', value)} autoCapitalize="words" />
          <Select label="Gender" value={String(infoForm.sex || '')} options={SEX_OPTIONS} onValueChange={(value) => updateInfo('sex', value)} />
          <DateTimeField label="Date of birth" mode="date" value={parseIsoDate(infoForm.dateOfBirth, new Date(new Date().getFullYear() - 26, 5, 15))} maximumDate={new Date()} onValueChange={(value) => updateInfo('dateOfBirth', formatIsoDate(value))} />
        </Card>
      ) : null}

      {stepIndex === 1 ? (
        <Card style={styles.stack}>
          <Input label="Height (cm)" keyboardIntent="decimal" value={String(infoForm.heightCm || '')} onChangeText={(value) => updateInfo('heightCm', value)} />
          <Input label="Current weight (kg)" keyboardIntent="decimal" value={String(infoForm.currentWeightKg || '')} onChangeText={(value) => updateInfo('currentWeightKg', value)} />
          <Input label="Target weight (kg)" keyboardIntent="decimal" value={String(infoForm.targetWeightKg || '')} onChangeText={(value) => updateInfo('targetWeightKg', value)} />
          <Select label="Goal" value={String(infoForm.goal || '')} options={GOAL_OPTIONS} onValueChange={(value) => updateInfo('goal', value)} />
          <Select label="Activity level" value={String(infoForm.activityLevel || '')} options={ACTIVITY_OPTIONS} onValueChange={(value) => updateInfo('activityLevel', value)} />
        </Card>
      ) : null}

      {stepIndex === 2 ? (
        <View style={styles.stack}>
          <NativeMetricGrid items={[
            { label: 'Age', value: derived.age || '—' },
            { label: 'BMR', value: `${Math.round(Number(derived.bmr || 0))} kcal` },
            { label: 'TDEE', value: `${Math.round(Number(derived.tdee || 0))} kcal` },
          ]} />
          <Card style={styles.stack}>
            <Text variant="sectionTitle">Recommended targets</Text>
            <NativeMacroGrid totals={derived.recommendations} target={derived.recommendations} />
            <Button variant="secondary" onPress={() => setMacroForm(buildRecommendedMacroForm(derived, { useDefaults: true }))}>Use recommended</Button>
            <Input label="Calories" keyboardIntent="integer" value={String(macroForm.kcal || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, kcal: value }))} />
            <Input label="Protein (g)" keyboardIntent="integer" value={String(macroForm.proteinG || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, proteinG: value }))} />
            <Input label="Carbs (g)" keyboardIntent="integer" value={String(macroForm.carbsG || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, carbsG: value }))} />
            <Input label="Fat (g)" keyboardIntent="integer" value={String(macroForm.fatG || '')} onChangeText={(value) => setMacroForm((current) => ({ ...current, fatG: value }))} />
          </Card>
        </View>
      ) : null}

      {stepIndex === 3 ? (
        <View style={styles.stack}>
          <Card style={styles.stack}>
            <Text variant="sectionTitle">Review your plan</Text>
            <Text>{String(infoForm.displayName || 'Your plan')} · {String(infoForm.goal || 'maintain').replace('_', ' ')}</Text>
            <Text tone="secondary">{String(infoForm.currentWeightKg)} kg → {String(infoForm.targetWeightKg)} kg · {String(infoForm.activityLevel).replace('_', ' ')}</Text>
            <NativeMacroGrid totals={macroForm} target={macroForm} />
          </Card>
          <Button fullWidth disabled={busy} onPress={save}>{busy ? 'Saving…' : 'Save my plan'}</Button>
        </View>
      ) : null}

      {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
      {stepIndex < STEPS.length - 1 ? <Button fullWidth onPress={next}>Continue</Button> : null}
      {stepIndex > 0 ? <Button fullWidth variant="secondary" disabled={busy} onPress={() => { setError(''); setStepIndex((value) => Math.max(value - 1, 0)); }}>Back</Button> : null}
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacingTokens.lg, padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  stack: { gap: spacingTokens.md },
  progressRow: { flexDirection: 'row', gap: spacingTokens.xs },
  progressDot: { backgroundColor: '#D1D5DB', borderRadius: 999, flex: 1, height: 4 },
  progressDotActive: { backgroundColor: '#22C55E' },
});
