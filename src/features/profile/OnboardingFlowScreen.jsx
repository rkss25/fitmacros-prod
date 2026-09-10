import { useEffect, useMemo, useState } from 'react';

import {
  useCompleteOnboardingAction,
  useProfileSaving,
  useSaveProfileAction,
  useSavedProfile,
  useSetProfileLocalAction,
} from '../../stores/profileStore.selectors';
import {
  useActiveTarget,
  useSaveTargetAction,
  useTargetSaving,
} from '../../stores/targetStore.selectors';
import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';
import {
  useClearFeedbackAction,
  useResolveFeedbackAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import { TARGET_SOURCES } from '../../domain/targets';
import { BRAIN_STRATEGY_REVIEW_TYPES } from '../../stores/brainStrategyProgressStore';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  buildInfoForm,
  buildMacroForm,
  buildProfilePayload,
  buildRecommendedMacroForm,
  buildTargetPayload,
  getProfileDerivedData,
} from './lib/profileForm';
import { saveInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';
import { ensureUserProfile } from '../../lib/firebase/profileRepo';
import { requestWelcomeEmailAfterOnboarding } from '../../lib/firebase/welcomeEmail';
import CenteredLoader from '../../components/ui/CenteredLoader';
import { AUTH_LOADER_MESSAGES } from '../../runtime/auth/authSessionModel';
import OnboardingLayout from './onboarding/components/OnboardingLayout';
import renderStepContent from './onboarding/renderStepContent';
import {
  STORAGE_VERSION,
  applyOnboardingDefaults,
  buildPlanEvaluation,
  buildStorageKey,
  inferGoalFromWeights,
  parseNumber,
} from './onboarding/utils';
import {
  ADMIN_ONBOARDING_SIMULATION_MODES,
  isAdminOnboardingSimulationMode,
} from './onboarding/adminOnboardingSimulation';

const SHARED_ONBOARDING_STEPS = [
  { key: 'name', kind: 'name' },
  { key: 'gender', kind: 'choice' },
  { key: 'dateOfBirth', kind: 'date-select' },
  { key: 'heightCm', kind: 'slider' },
  { key: 'currentWeightKg', kind: 'weight-slider' },
  { key: 'targetWeightKg', kind: 'weight-slider' },
  { key: 'goal', kind: 'choice' },
  { key: 'activityLevel', kind: 'choice' },
  { key: 'personalizing', kind: 'loader' },
  { key: 'recommendedPlan', kind: 'decision' },
];

const RECOMMENDED_ONBOARDING_STEPS = [
  ...SHARED_ONBOARDING_STEPS,
  { key: 'savingPlan', kind: 'loader' },
  { key: 'welcome', kind: 'welcome' },
];


export default function OnboardingFlowScreen({
  adminSimulationMode = '',
  onAdminSimulationExit = null,
} = {}) {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const saveProfile = useSaveProfileAction();
  const saveTarget = useSaveTargetAction();
  const completeOnboarding = useCompleteOnboardingAction();
  const setProfileLocal = useSetProfileLocalAction();
  const profileSaving = useProfileSaving();
  const targetSaving = useTargetSaving();
  const clearFeedback = useClearFeedbackAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const resolveFeedback = useResolveFeedbackAction();
  const { navigateToTab } = useProtectedNavigation();
  const isAdminOnboardingSimulation = isAdminOnboardingSimulationMode(adminSimulationMode);
  const shouldSaveAdminSimulation = adminSimulationMode === ADMIN_ONBOARDING_SIMULATION_MODES.SAVE;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [weightUnits, setWeightUnits] = useState({ current: 'kg', target: 'kg' });
  const [heightUnit, setHeightUnit] = useState('cm');
  const [planSaved, setPlanSaved] = useState(false);
  const [name, setName] = useState('');
  const [infoForm, setInfoForm] = useState(() => applyOnboardingDefaults(buildInfoForm(savedProfile)));
  const activeTarget = useActiveTarget();
  const [macroForm, setMacroForm] = useState(() => buildMacroForm(activeTarget));
  const [calorieTarget, setCalorieTarget] = useState(() => String(activeTarget?.kcal || ''));
  const [saving, setSaving] = useState(false);
  const [enteringApp, setEnteringApp] = useState(false);
  const [completedProfileRecord, setCompletedProfileRecord] = useState(null);

  // Engine insights are read-only — they do not feed into persistence.

  useEffect(() => {
    setInfoForm(applyOnboardingDefaults(buildInfoForm(savedProfile)));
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
    if (isAdminOnboardingSimulation || !user?.uid || typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(buildStorageKey(user.uid));
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.version !== STORAGE_VERSION) return;
      if (typeof parsed.currentStepIndex === 'number') setCurrentStepIndex(parsed.currentStepIndex);
      if (parsed.weightUnits) setWeightUnits((previous) => ({ ...previous, ...parsed.weightUnits }));
      if (typeof parsed.heightUnit === 'string') setHeightUnit(parsed.heightUnit === 'ft' ? 'ft' : 'cm');
      if (typeof parsed.planSaved === 'boolean') setPlanSaved(parsed.planSaved);
      if (typeof parsed.name === 'string') setName(parsed.name);
      if (parsed.infoForm) setInfoForm((previous) => applyOnboardingDefaults({ ...previous, ...parsed.infoForm }));
      if (parsed.macroForm) setMacroForm((previous) => ({ ...previous, ...parsed.macroForm }));
      if (typeof parsed.calorieTarget === 'string') setCalorieTarget(parsed.calorieTarget);
    } catch {
      // ignore stale drafts
    }
  }, [isAdminOnboardingSimulation, user?.uid]);

  useEffect(() => {
    if (isAdminOnboardingSimulation || !user?.uid || typeof window === 'undefined') return;
    window.localStorage.setItem(
      buildStorageKey(user.uid),
      JSON.stringify({
        version: STORAGE_VERSION,
        currentStepIndex,
        weightUnits,
        heightUnit,
        planSaved,
        name,
        infoForm,
        macroForm,
        calorieTarget,
      })
    );
  }, [isAdminOnboardingSimulation, user?.uid, currentStepIndex, weightUnits, heightUnit, planSaved, name, infoForm, macroForm, calorieTarget]);

  const derived = useMemo(() => getProfileDerivedData(infoForm), [infoForm]);
  const estimatedKcal = useMemo(
    () => parseNumber(macroForm.proteinG) * 4 + parseNumber(macroForm.carbsG) * 4 + parseNumber(macroForm.fatG) * 9,
    [macroForm.proteinG, macroForm.carbsG, macroForm.fatG]
  );
  const evaluation = useMemo(
    () => buildPlanEvaluation(infoForm.goal, derived.tdee, calorieTarget || estimatedKcal),
    [infoForm.goal, derived.tdee, calorieTarget, estimatedKcal]
  );
  const isBusy = saving || enteringApp || profileSaving || targetSaving;
  const steps = RECOMMENDED_ONBOARDING_STEPS;
  const activeStep = steps[currentStepIndex];
  const displaySteps = steps.filter((step) => step.key !== 'personalizing' && step.key !== 'savingPlan');
  const displayTotalSteps = displaySteps.length;
  const displayStepIndex = Math.max(
    1,
    steps.slice(0, currentStepIndex + 1).filter((step) => step.key !== 'personalizing' && step.key !== 'savingPlan').length
  );

  useEffect(() => {
    setCurrentStepIndex((previous) => Math.min(previous, steps.length - 1));
  }, [steps.length]);

  useEffect(() => {
    if (activeStep?.key !== 'personalizing') return undefined;

    const timer = window.setTimeout(() => {
      setCurrentStepIndex((previous) => Math.min(previous + 1, steps.length - 1));
    }, 1100);

    return () => window.clearTimeout(timer);
  }, [activeStep?.key, steps.length]);


  useEffect(() => {
    if (activeStep?.key !== 'savingPlan') return undefined;
    let isCancelled = false;

    async function persistRecommendedPlan() {
      const recommendedDraft = getRecommendedTargetDraft();
      setMacroForm(recommendedDraft);
      setCalorieTarget(String(recommendedDraft.kcal || ''));

      const saved = await saveOnboardingPlan(recommendedDraft);
      if (isCancelled) return;

      if (saved) {
        setCurrentStepIndex(RECOMMENDED_ONBOARDING_STEPS.findIndex((step) => step.key === 'welcome'));
        return;
      }

      setCurrentStepIndex(RECOMMENDED_ONBOARDING_STEPS.findIndex((step) => step.key === 'recommendedPlan'));
    }

    persistRecommendedPlan();

    return () => {
      isCancelled = true;
    };
    // The persistence effect intentionally runs once when the saving step opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStep?.key]);

  function updateName(nextName) {
    setName(nextName);
    setPlanSaved(false);
    setCompletedProfileRecord(null);
    clearFeedback();
  }

  function updateInfoField(key, value) {
    setInfoForm((previous) => {
      const nextForm = { ...previous, [key]: value };
      const expectedGoal = inferGoalFromWeights(nextForm.currentWeightKg, nextForm.targetWeightKg);

      if (key === 'currentWeightKg' || key === 'targetWeightKg') {
        nextForm.goal = expectedGoal;
      }

      if (key === 'goal' && value !== expectedGoal) {
        nextForm.goal = expectedGoal;
      }

      return nextForm;
    });
    setPlanSaved(false);
    setCompletedProfileRecord(null);
    clearFeedback();
  }

  function updateMacroField(key, value) {
    setMacroForm((previous) => ({ ...previous, [key]: value }));
    setPlanSaved(false);
    setCompletedProfileRecord(null);
    clearFeedback();
  }

  function updateCalorieTarget(value) {
    setCalorieTarget(value);
    setPlanSaved(false);
    setCompletedProfileRecord(null);
    clearFeedback();
  }

  function updateWeightUnit(key, unit) {
    setWeightUnits((previous) => ({ ...previous, [key]: unit }));
  }

  function updateHeightUnit(unit) {
    setHeightUnit(unit === 'ft' ? 'ft' : 'cm');
  }

  function getRecommendedTargetDraft() {
    return buildRecommendedMacroForm(derived, { useDefaults: true });
  }

  function buildSimulatedCompletedProfile(profilePayload, targetPayload) {
    return {
      ...(savedProfile || {}),
      uid: user?.uid || savedProfile?.uid || '',
      onboardingCompleted: true,
      profile: {
        ...(savedProfile?.profile || {}),
        ...profilePayload,
      },
      activeTarget: {
        ...(savedProfile?.activeTarget || {}),
        ...targetPayload,
      },
    };
  }

  function validateCurrentStep() {
    switch (activeStep?.key) {
      case 'name':
        if (!String(name || '').trim()) {
          showFeedbackToast({ variant: 'error', message: 'Enter your name.' });
          return false;
        }
        return true;
      case 'gender':
        if (!infoForm.sex) {
          showFeedbackToast({ variant: 'error', message: 'Select your gender.' });
          return false;
        }
        return true;
      case 'dateOfBirth':
        if (!infoForm.dateOfBirth) {
          showFeedbackToast({ variant: 'error', message: 'Set your birth date.' });
          return false;
        }
        return true;
      case 'heightCm':
        if (!parseNumber(infoForm.heightCm)) {
          showFeedbackToast({ variant: 'error', message: 'Set your height.' });
          return false;
        }
        return true;
      case 'currentWeightKg':
        if (!parseNumber(infoForm.currentWeightKg)) {
          showFeedbackToast({ variant: 'error', message: 'Set your current weight.' });
          return false;
        }
        return true;
      case 'targetWeightKg':
        if (!parseNumber(infoForm.targetWeightKg)) {
          showFeedbackToast({ variant: 'error', message: 'Set your target weight.' });
          return false;
        }
        return true;
      case 'goal':
        if (!infoForm.goal) {
          showFeedbackToast({ variant: 'error', message: 'Select your goal.' });
          return false;
        }
        return true;
      case 'activityLevel':
        if (!infoForm.activityLevel) {
          showFeedbackToast({ variant: 'error', message: 'Choose your activity level.' });
          return false;
        }
        return true;
      default:
        return true;
    }
  }

  function handleNext() {
    if (!validateCurrentStep()) return;
    setCurrentStepIndex((previous) => Math.min(previous + 1, steps.length - 1));
  }

  function handleBack() {
    setCurrentStepIndex((previous) => {
      const previousIndex = previous - 1;
      if (steps[previousIndex]?.key === 'personalizing' || steps[previousIndex]?.key === 'savingPlan') {
        return Math.max(previousIndex - 1, 0);
      }
      return Math.max(previousIndex, 0);
    });
  }

  async function saveOnboardingPlan(targetDraft) {
    if (isBusy) return false;

    const profilePayload = buildProfilePayload({ ...infoForm, displayName: name });
    const targetPayload = buildTargetPayload(targetDraft, infoForm);

    setSaving(true);
    clearFeedback();

    try {
      if (!user?.uid) throw new Error('Sign in again before saving onboarding.');

      if (isAdminOnboardingSimulation && !shouldSaveAdminSimulation) {
        const simulatedCompletedProfile = buildSimulatedCompletedProfile(profilePayload, targetPayload);
        setCompletedProfileRecord(simulatedCompletedProfile);
        setPlanSaved(true);
        clearFeedback();
        return simulatedCompletedProfile;
      }

      try {
        await ensureUserProfile(user);
      } catch {
        // If the user document already exists but bootstrap creation is rejected by
        // Firestore because createdAt is protected, continue with the normal profile
        // save path. The profile/target writes below remain the source of truth.
      }

      const savedProfileRecord = await saveProfile(user.uid, profilePayload);
      if (!savedProfileRecord) throw new Error('Profile could not be saved.');

      const savedTargetRecord = await saveTarget(user.uid, targetPayload, {
        source: TARGET_SOURCES.engineRecommended,
        reviewType: BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview,
        reviewDecision: 'onboarding_target_accepted',
      });
      if (!savedTargetRecord) throw new Error('Macro target could not be saved.');

      const completedAt = new Date().toISOString();

      const savedOnboardingRecord = await saveInitialOnboardingRecord(user.uid, {
        startDate: completedAt.slice(0, 10),
        displayName: name,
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
        kcal: targetDraft.kcal,
        proteinG: targetDraft.proteinG,
        carbsG: targetDraft.carbsG,
        fatG: targetDraft.fatG,
      });
      if (!savedOnboardingRecord) {
        throw new Error('Your setup reference could not be saved. Please try again.');
      }

      const completedProfile = await completeOnboarding(
        user.uid,
        true,
        { completedAt },
        { hydrateLocalProfile: false }
      );
      if (!completedProfile) throw new Error('Onboarding could not be completed.');

      if (!isAdminOnboardingSimulation) {
        void requestWelcomeEmailAfterOnboarding();
      }

      setCompletedProfileRecord(completedProfile);
      setPlanSaved(true);
      clearFeedback();
      return completedProfile;
    } catch (error) {
      showFeedbackToast({
        variant: 'error',
        message: error?.message || feedbackToastMaster.onboardingSaveFailed.message,
      });
      return false;
    } finally {
      setSaving(false);
    }
  }

  function handleUseRecommended() {
    if (isBusy) return;
    clearFeedback();
    setCurrentStepIndex(RECOMMENDED_ONBOARDING_STEPS.findIndex((step) => step.key === 'savingPlan'));
  }


  async function handleEnterApp() {
    if (isBusy) return;

    let profileToHydrate = completedProfileRecord;

    if (!planSaved) {
      const targetDraft = getRecommendedTargetDraft();
      profileToHydrate = await saveOnboardingPlan(targetDraft);
      if (!profileToHydrate) return;
    }

    if (isAdminOnboardingSimulation) {
      if (shouldSaveAdminSimulation && profileToHydrate) {
        setProfileLocal(profileToHydrate);
      }

      onAdminSimulationExit?.({ saved: shouldSaveAdminSimulation });
      resolveFeedback({
        variant: 'success',
        message: shouldSaveAdminSimulation ? 'Onboarding simulator saved.' : 'Onboarding simulator closed.',
      });
      return;
    }

    setEnteringApp(true);
    clearFeedback();

    try {
      if (profileToHydrate) {
        setProfileLocal(profileToHydrate);
      } else {
        const completed = await completeOnboarding(user?.uid, true, {
          completedAt: new Date().toISOString(),
        });
        if (!completed) throw new Error('Onboarding could not be completed.');
        setProfileLocal(completed);
      }

      void requestWelcomeEmailAfterOnboarding();

      navigateToTab('dashboard');

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(buildStorageKey(user?.uid));
      }

      resolveFeedback({ variant: 'success', message: feedbackToastMaster.onboardingReady.message });
    } catch (error) {
      resolveFeedback({
        variant: 'error',
        message: error?.message || feedbackToastMaster.onboardingFinishFailed.message,
      });
      setEnteringApp(false);
    }
  }

  function getLayoutActions() {
    if (activeStep?.key === 'personalizing' || activeStep?.key === 'savingPlan') {
      return { showPrimary: false, showBack: false };
    }

    if (activeStep?.key === 'recommendedPlan') {
      return {
        primaryLabel: 'Continue',
        onPrimary: handleUseRecommended,
      };
    }

    if (activeStep?.key === 'welcome') {
      return {
        primaryLabel: 'Enter fitmacros',
        onPrimary: handleEnterApp,
      };
    }

    return {
      primaryLabel: 'Continue',
      onPrimary: handleNext,
    };
  }

  const layoutActions = getLayoutActions();
  const stepProps = {
    activeStep,
    name,
    setName: updateName,
    infoForm,
    updateInfoField,
    weightUnits,
    updateWeightUnit,
    heightUnit,
    updateHeightUnit,
    derived,
    macroForm,
    updateMacroField,
    estimatedKcal,
    calorieTarget,
    setCalorieTarget: updateCalorieTarget,
    evaluation,
  };

  if (enteringApp) {
    return <CenteredLoader fullScreen message={AUTH_LOADER_MESSAGES.openingApp} />;
  }

  return (
    <OnboardingLayout
      currentStepIndex={currentStepIndex}
      totalSteps={steps.length}
      displayStepIndex={displayStepIndex}
      displayTotalSteps={displayTotalSteps}
      isBusy={isBusy}
      onBack={handleBack}
      {...layoutActions}
    >
      {renderStepContent(stepProps)}
    </OnboardingLayout>
  );
}
