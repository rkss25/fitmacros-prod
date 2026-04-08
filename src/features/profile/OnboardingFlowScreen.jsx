import { useEffect, useMemo, useState } from 'react';

import {
  useCompleteOnboardingAction,
  useProfileSaving,
  useSaveProfileAction,
  useSavedProfile,
} from '../../stores/profileStore.selectors';
import {
  useActiveTarget,
  useSaveTargetAction,
  useTargetSaving,
} from '../../stores/targetStore.selectors';
import { useUiStore } from '../../stores/uiStore';
import {
  useClearFeedbackAction,
  useResolveFeedbackAction,
  useShowFeedbackLoaderAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  buildInfoForm,
  buildMacroForm,
  buildProfilePayload,
  buildTargetPayload,
  getProfileDerivedData,
} from './lib/profileForm';
import { saveInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';
import OnboardingLayout from './onboarding/components/OnboardingLayout';
import renderStepContent from './onboarding/renderStepContent';
import {
  STORAGE_VERSION,
  buildPlanEvaluation,
  buildStorageKey,
  parseNumber,
} from './onboarding/utils';

const ONBOARDING_STEPS = [
  { key: 'name', kind: 'name' },
  { key: 'why-data', kind: 'explanation' },
  { key: 'gender', kind: 'reel' },
  { key: 'dateOfBirth', kind: 'date-select' },
  { key: 'heightCm', kind: 'slider' },
  { key: 'currentWeightKg', kind: 'slider' },
  { key: 'activityLevel', kind: 'reel' },
  { key: 'metabolism', kind: 'summary' },
  { key: 'goal', kind: 'reel' },
  { key: 'targetWeightKg', kind: 'slider' },
  { key: 'macro-intro', kind: 'macro-intro' },
  { key: 'protein', kind: 'macro-slider' },
  { key: 'carbs', kind: 'macro-slider' },
  { key: 'fat', kind: 'macro-slider' },
  { key: 'calorie-synthesis', kind: 'calorie-synthesis' },
  { key: 'calorie-target', kind: 'slider' },
  { key: 'plan-evaluation', kind: 'plan-evaluation' },
  { key: 'starting-profile', kind: 'starting-profile' },
  { key: 'entry', kind: 'entry' },
];

export default function OnboardingFlowScreen() {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const saveProfile = useSaveProfileAction();
  const saveTarget = useSaveTargetAction();
  const completeOnboarding = useCompleteOnboardingAction();
  const profileSaving = useProfileSaving();
  const targetSaving = useTargetSaving();
  const clearFeedback = useClearFeedbackAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const resolveFeedback = useResolveFeedbackAction();
  const setActiveTab = useUiStore((state) => state.setActiveTab);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [name, setName] = useState('');
  const [infoForm, setInfoForm] = useState(() => buildInfoForm(savedProfile));
  const activeTarget = useActiveTarget();
  const [macroForm, setMacroForm] = useState(() => buildMacroForm(activeTarget));
  const [calorieTarget, setCalorieTarget] = useState(() => String(activeTarget?.kcal || ''));
  const [saving, setSaving] = useState(false);

  // Engine insights are read-only — they do not feed into persistence.

  useEffect(() => {
    setInfoForm(buildInfoForm(savedProfile));
    setName((previous) => previous || savedProfile?.displayName || '');
  }, [savedProfile]);

  useEffect(() => {
    setMacroForm((previous) => ({
      ...buildMacroForm(activeTarget),
      proteinG: previous.proteinG || activeTarget?.proteinG || '',
      carbsG: previous.carbsG || activeTarget?.carbsG || '',
      fatG: previous.fatG || activeTarget?.fatG || '',
    }));
    setCalorieTarget((previous) => previous || String(activeTarget?.kcal || ''));
  }, [activeTarget]);

  useEffect(() => {
    if (!user?.uid || typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(buildStorageKey(user.uid));
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.version !== STORAGE_VERSION) return;
      if (typeof parsed.currentStepIndex === 'number') setCurrentStepIndex(parsed.currentStepIndex);
      if (typeof parsed.name === 'string') setName(parsed.name);
      if (parsed.infoForm) setInfoForm((previous) => ({ ...previous, ...parsed.infoForm }));
      if (parsed.macroForm) setMacroForm((previous) => ({ ...previous, ...parsed.macroForm }));
      if (typeof parsed.calorieTarget === 'string') setCalorieTarget(parsed.calorieTarget);
    } catch {
      // ignore stale drafts
    }
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid || typeof window === 'undefined') return;
    window.localStorage.setItem(
      buildStorageKey(user.uid),
      JSON.stringify({
        version: STORAGE_VERSION,
        currentStepIndex,
        name,
        infoForm,
        macroForm,
        calorieTarget,
      })
    );
  }, [user?.uid, currentStepIndex, name, infoForm, macroForm, calorieTarget]);

  const derived = useMemo(() => getProfileDerivedData(infoForm), [infoForm]);
  const estimatedKcal = useMemo(
    () => parseNumber(macroForm.proteinG) * 4 + parseNumber(macroForm.carbsG) * 4 + parseNumber(macroForm.fatG) * 9,
    [macroForm.proteinG, macroForm.carbsG, macroForm.fatG]
  );
  const evaluation = useMemo(
    () => buildPlanEvaluation(infoForm.goal, derived.tdee, calorieTarget || estimatedKcal),
    [infoForm.goal, derived.tdee, calorieTarget, estimatedKcal]
  );
  const isBusy = saving || profileSaving || targetSaving;
  const steps = ONBOARDING_STEPS;
  const activeStep = steps[currentStepIndex];

  useEffect(() => {
    setCurrentStepIndex((previous) => Math.min(previous, steps.length - 1));
  }, [steps.length]);

  function updateInfoField(key, value) {
    setInfoForm((previous) => ({ ...previous, [key]: value }));
    clearFeedback();
  }

  function updateMacroField(key, value) {
    setMacroForm((previous) => ({ ...previous, [key]: value }));
    clearFeedback();
  }

  function validateCurrentStep() {
    switch (activeStep?.key) {
      case 'name':
        if (!String(name || '').trim()) {
          showFeedbackToast({ variant: 'error', message: 'Enter the name you want fitmacros to use.' });
          return false;
        }
        return true;
      case 'gender':
        if (!infoForm.sex) {
          showFeedbackToast({ variant: 'error', message: 'Select your gender before continuing.' });
          return false;
        }
        return true;
      case 'dateOfBirth':
        if (!infoForm.dateOfBirth) {
          showFeedbackToast({ variant: 'error', message: 'Set your birth date before continuing.' });
          return false;
        }
        return true;
      case 'heightCm':
        if (!parseNumber(infoForm.heightCm)) {
          showFeedbackToast({ variant: 'error', message: 'Set your height before continuing.' });
          return false;
        }
        return true;
      case 'currentWeightKg':
        if (!parseNumber(infoForm.currentWeightKg)) {
          showFeedbackToast({ variant: 'error', message: 'Set your current weight before continuing.' });
          return false;
        }
        return true;
      case 'activityLevel':
        if (!infoForm.activityLevel) {
          showFeedbackToast({ variant: 'error', message: 'Choose your activity level before continuing.' });
          return false;
        }
        return true;
      case 'goal':
        if (!infoForm.goal) {
          showFeedbackToast({ variant: 'error', message: 'Select the direction you want to follow.' });
          return false;
        }
        return true;
      case 'targetWeightKg':
        if (!parseNumber(infoForm.targetWeightKg)) {
          showFeedbackToast({ variant: 'error', message: 'Set your target weight before continuing.' });
          return false;
        }
        return true;
      case 'protein':
        if (!parseNumber(macroForm.proteinG)) {
          showFeedbackToast({ variant: 'error', message: 'Set your protein target before continuing.' });
          return false;
        }
        return true;
      case 'carbs':
        if (!parseNumber(macroForm.carbsG)) {
          showFeedbackToast({ variant: 'error', message: 'Set your carbohydrate target before continuing.' });
          return false;
        }
        return true;
      case 'fat':
        if (!parseNumber(macroForm.fatG)) {
          showFeedbackToast({ variant: 'error', message: 'Set your fat target before continuing.' });
          return false;
        }
        return true;
      case 'calorie-target':
        if (!parseNumber(calorieTarget)) {
          showFeedbackToast({ variant: 'error', message: 'Set the calorie target you want to follow daily.' });
          return false;
        }
        return true;
      default:
        return true;
    }
  }

  function handleNext() {
    if (!validateCurrentStep()) return;
    if (activeStep?.key === 'calorie-target') {
      setMacroForm((previous) => ({ ...previous, kcal: calorieTarget }));
    }
    setCurrentStepIndex((previous) => Math.min(previous + 1, steps.length - 1));
  }

  function handleBack() {
    setCurrentStepIndex((previous) => Math.max(previous - 1, 0));
  }

  async function handleFinishOnboarding() {
    if (isBusy) return;
    if (!validateCurrentStep()) return;

    const profilePayload = buildProfilePayload({ ...infoForm, displayName: name });
    const targetPayload = buildTargetPayload({ ...macroForm, kcal: calorieTarget }, infoForm);

    setSaving(true);
    showFeedbackLoader('Saving your starting system...');

    try {
      const savedProfileRecord = await saveProfile(user?.uid, profilePayload);
      if (!savedProfileRecord) throw new Error('Profile could not be saved.');

      const savedTargetRecord = await saveTarget(user?.uid, targetPayload);
      if (!savedTargetRecord) throw new Error('Macro target could not be saved.');

      try {
        await saveInitialOnboardingRecord(user?.uid, {
          startDate: new Date().toISOString().slice(0, 10),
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
          kcal: calorieTarget,
          proteinG: macroForm.proteinG,
          carbsG: macroForm.carbsG,
          fatG: macroForm.fatG,
        });
      } catch {
        // Non-fatal. Onboarding should still complete.
      }

      setActiveTab('dashboard');
      const completed = await completeOnboarding(user?.uid, true, { completedAt: new Date().toISOString() });
      if (!completed) throw new Error('Onboarding could not be completed.');

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(buildStorageKey(user?.uid));
      }

      resolveFeedback({ variant: 'success', message: 'Your starting system is ready.' });
    } catch (error) {
      resolveFeedback({
        variant: 'error',
        message: error?.message || 'Unable to finish onboarding right now.',
      });
    } finally {
      setSaving(false);
    }
  }

  const stepProps = {
    activeStep,
    name,
    setName,
    infoForm,
    updateInfoField,
    derived,
    macroForm,
    updateMacroField,
    estimatedKcal,
    calorieTarget,
    setCalorieTarget,
    evaluation,
  };

  return (
    <OnboardingLayout
      activeStep={activeStep}
      currentStepIndex={currentStepIndex}
      totalSteps={steps.length}
      isBusy={isBusy}
      onBack={handleBack}
      onNext={handleNext}
      onFinish={handleFinishOnboarding}
    >
      {renderStepContent(stepProps)}
    </OnboardingLayout>
  );
}
