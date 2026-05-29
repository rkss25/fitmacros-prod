import { useEffect, useMemo, useState } from 'react';
import { appIcons } from '../../components/ui/appIcons';

import Card from '../../components/ui/Card';
import AdSlot from '../../components/ads/AdSlot';

import { useAuthUser } from '../../stores/authStore.selectors';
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
import {
  useClearFeedbackAction,
  useResolveFeedbackAction,
  useShowFeedbackLoaderAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import { useUiStore } from '../../stores/uiStore';

import ProfileInformationSection from './components/ProfileInformationSection';
import ProfileMacrosSection from './components/ProfileMacrosSection';
import ProfileOnboardingBaselineCard from './components/ProfileOnboardingBaselineCard';
import ProfileOverviewPanel from './components/ProfileOverviewPanel';
import {
  ProfileActionBar,
  ProfileActionButton,
  ProfileOnboardingActions,
} from './components/ProfileActionBar';
import {
  buildInfoForm,
  buildMacroForm,
  buildProfilePayload,
  buildRecommendedMacroForm,
  buildTargetPayload,
  getInformationValidationMessage,
  getMacroValidationMessage,
  getProfileDerivedData,
  hasInformationChanges,
  hasMacroChanges,
} from './lib/profileForm';
import { formatGoalLabel } from '../../lib/utils/text';
import { formatValueWithUnit } from '../../lib/utils/format';
import { getInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import styles from './ProfileScreen.module.css';

export default function ProfileScreen({ mode = 'update' }) {
  const isOnboarding = mode === 'onboarding';

  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const saveProfile = useSaveProfileAction();
  const completeOnboarding = useCompleteOnboardingAction();
  const profileSaving = useProfileSaving();
  const saveTarget = useSaveTargetAction();
  const targetSaving = useTargetSaving();
  const clearFeedback = useClearFeedbackAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const resolveFeedback = useResolveFeedbackAction();
  const appActiveTab = useUiStore((state) => state.activeTab);

  const [editing, setEditing] = useState(isOnboarding);
  const [infoForm, setInfoForm] = useState(() => buildInfoForm(savedProfile));
  const activeTarget = useActiveTarget();
  const [macroForm, setMacroForm] = useState(() => buildMacroForm(activeTarget));
  const [onboardingRecord, setOnboardingRecord] = useState(null);
  const [onboardingRecordLoading, setOnboardingRecordLoading] = useState(false);

  // Engine insights are read-only — they do not feed into persistence.

  useEffect(() => {
    if (isOnboarding) {
      setEditing(true);
      return;
    }

    setEditing(false);
  }, [isOnboarding]);

  useEffect(() => {
    if (isOnboarding) {
      return;
    }

    if (appActiveTab !== 'profile') {
      setInfoForm(buildInfoForm(savedProfile));
      setMacroForm(buildMacroForm(activeTarget));
      setEditing(false);
      clearFeedback();
    }
  }, [appActiveTab, isOnboarding, savedProfile, activeTarget, clearFeedback]);

  useEffect(() => {
    if (isOnboarding || !user?.uid) {
      return;
    }

    let cancelled = false;
    setOnboardingRecordLoading(true);

    getInitialOnboardingRecord(user.uid)
      .then((record) => {
        if (!cancelled) {
          setOnboardingRecord(record);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOnboardingRecord(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setOnboardingRecordLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOnboarding, user?.uid]);

  const derived = useMemo(() => getProfileDerivedData(infoForm), [infoForm]);
  const isBusy = profileSaving || targetSaving;

  const infoDirty = useMemo(
    () => hasInformationChanges(infoForm, savedProfile),
    [infoForm, savedProfile]
  );

  const macroDirty = useMemo(
    () => hasMacroChanges(macroForm, infoForm, activeTarget),
    [macroForm, infoForm, activeTarget]
  );

  function setError(text) {
    showFeedbackToast({ variant: 'error', message: text });
  }

  function setInfoNotice(text) {
    showFeedbackToast({ variant: 'info', message: text });
  }

  function updateInfoField(key, value) {
    setInfoForm((previous) => ({ ...previous, [key]: value }));
  }

  function updateMacroField(key, value) {
    setMacroForm((previous) => ({ ...previous, [key]: value }));
  }

  function resetInfoForm() {
    setInfoForm(buildInfoForm(savedProfile));
  }

  function resetMacroForm() {
    setMacroForm(buildMacroForm(activeTarget));
  }

  function applyRecommendedMacros() {
    setMacroForm(buildRecommendedMacroForm(derived, { useDefaults: true }));
    clearFeedback();
  }

  function validateInformation(contextLabel = 'saving') {
    const validationMessage = getInformationValidationMessage(infoForm);

    if (!validationMessage) {
      return true;
    }

    setError(
      contextLabel === 'saving'
        ? validationMessage.replace('before continuing', 'before saving')
        : validationMessage
    );
    return false;
  }

  function validateMacros() {
    const validationMessage = getMacroValidationMessage(macroForm, infoForm);
    if (!validationMessage) {
      return true;
    }

    setError(validationMessage);
    return false;
  }

  async function handleSaveWorkspace() {
    clearFeedback();

    if (!validateInformation('saving')) {
      return;
    }

    if (!validateMacros()) {
      return;
    }

    if (!infoDirty && !macroDirty) {
      setInfoNotice('Your profile and daily targets are already up to date.');
      setEditing(false);
      return;
    }

    showFeedbackLoader('Saving your profile workspace...');

    if (infoDirty) {
      const savedProfileResult = await saveProfile(
        user?.uid,
        buildProfilePayload(infoForm)
      );

      if (!savedProfileResult) {
        resolveFeedback({
          variant: 'error',
          message: 'Unable to save your profile information right now.',
        });
        return;
      }
    }

    if (macroDirty) {
      const savedTargetResult = await saveTarget(
        user?.uid,
        buildTargetPayload(macroForm, infoForm)
      );

      if (!savedTargetResult) {
        resolveFeedback({
          variant: 'error',
          message: 'Unable to save your daily targets right now.',
        });
        return;
      }
    }

    setEditing(false);
    resolveFeedback({
      variant: 'success',
      message: 'Profile and daily targets updated successfully.',
    });
  }

  async function handleCompleteOnboarding() {
    clearFeedback();

    if (!validateInformation('saving')) {
      return;
    }

    if (!validateMacros()) {
      return;
    }

    showFeedbackLoader('Saving your setup...');

    const savedProfileResult = await saveProfile(
      user?.uid,
      buildProfilePayload(infoForm)
    );

    if (!savedProfileResult) {
      resolveFeedback({
        variant: 'error',
        message: 'Unable to save your profile information right now.',
      });
      return;
    }

    const savedTarget = await saveTarget(
      user?.uid,
      buildTargetPayload(macroForm, infoForm)
    );

    if (!savedTarget) {
      resolveFeedback({
        variant: 'error',
        message: 'Unable to save your daily targets right now.',
      });
      return;
    }

    const completed = await completeOnboarding(user?.uid, true);

    if (!completed) {
      resolveFeedback({
        variant: 'error',
        message: 'Unable to complete setup right now.',
      });
      return;
    }

    resolveFeedback({
      variant: 'success',
      message: 'Your profile is ready and your plan is in place.',
    });
  }

  function handleCancelWorkspaceEdit() {
    resetInfoForm();
    resetMacroForm();
    setEditing(false);
    clearFeedback();
  }

  function handleStartWorkspaceEdit() {
    clearFeedback();
    setEditing(true);
  }

  const currentWeightValue =
    infoForm.currentWeightKg ||
    savedProfile.currentWeightKg ||
    savedProfile.weightKg ||
    '';
  const targetWeightValue =
    infoForm.targetWeightKg ||
    savedProfile.targetWeightKg ||
    savedProfile.goalWeightKg ||
    savedProfile.targetKg ||
    '';

  const summaryFacts = [
    {
      key: 'goal',
      label: 'Goal',
      value: formatGoalLabel(infoForm.goal),
      icon: appIcons.profile.recommendation,
    },
    {
      key: 'current',
      label: 'Current',
      value: currentWeightValue
        ? formatValueWithUnit(currentWeightValue, 'kg')
        : '—',
      icon: appIcons.profile.current,
    },
    {
      key: 'target',
      label: 'Target',
      value: targetWeightValue
        ? formatValueWithUnit(targetWeightValue, 'kg')
        : '—',
      icon: appIcons.profile.target,
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—',
      icon: appIcons.profile.bmr,
    },
  ];

  const macroFacts = [
    {
      key: 'kcal',
      label: 'Calories',
      value: macroForm.kcal ? formatValueWithUnit(macroForm.kcal, 'kcal') : '—',
    },
    {
      key: 'protein',
      label: 'Protein',
      value: macroForm.proteinG
        ? formatValueWithUnit(macroForm.proteinG, 'g')
        : '—',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: macroForm.carbsG
        ? formatValueWithUnit(macroForm.carbsG, 'g')
        : '—',
    },
    {
      key: 'fat',
      label: 'Fats',
      value: macroForm.fatG ? formatValueWithUnit(macroForm.fatG, 'g') : '—',
    },
  ];

  const goalTrendIcon =
    infoForm.goal === 'gain'
      ? appIcons.profile.goalGain
      : infoForm.goal === 'lose'
      ? appIcons.profile.goalLoss
      : appIcons.profile.goalMaintain;

  const supportItems = [
    {
      key: 'age',
      icon: appIcons.profile.timeline,
      label: derived.age
        ? `${derived.age} years old`
        : 'Age updates from birth date',
    },
    {
      key: 'goal',
      icon: goalTrendIcon,
      label: `${formatGoalLabel(infoForm.goal)} profile goal`,
    },
    {
      key: 'bmr',
      icon: appIcons.profile.bmr,
      label: derived.bmr
        ? `${derived.bmr} kcal BMR`
        : 'BMR updates from profile',
    },
    {
      key: 'recommended',
      icon: appIcons.profile.recommendation,
      label: derived.recommendations.kcal
        ? `${derived.recommendations.kcal} kcal recommended`
        : 'Recommended targets update live',
    },
  ];

  const onboardingActions = (
    <ProfileOnboardingActions
      busy={isBusy}
      onUseRecommended={applyRecommendedMacros}
      onSave={handleCompleteOnboarding}
    />
  );

  const activeStatusText = isOnboarding ? 'Setup' : editing ? 'Editing' : 'Saved';

  const activeWorkspaceTitle = isOnboarding
    ? 'Profile setup'
    : 'Profile workspace';

  const activeWorkspaceDescription = isOnboarding
    ? 'Enter your details once, then confirm the targets you want to follow each day.'
    : 'Keep body metrics and daily targets aligned in one place so profile changes and macro decisions stay in sync.';

  const overviewNode = (
    <ProfileOverviewPanel
      isOnboarding={isOnboarding}
      statusText={activeStatusText}
      summaryFacts={summaryFacts}
      macroFacts={macroFacts}
      supportItems={supportItems}
      workspaceTitle={activeWorkspaceTitle}
      workspaceDescription={activeWorkspaceDescription}
    />
  );

  const unifiedActions = !editing ? (
    <ProfileActionBar>
      <ProfileActionButton
        label="Edit"
        onClick={handleStartWorkspaceEdit}
        disabled={isBusy}
      />
    </ProfileActionBar>
  ) : (
    <ProfileActionBar>
      <ProfileActionButton
        label="Cancel"
        onClick={handleCancelWorkspaceEdit}
        disabled={isBusy}
        variant="ghost"
      />
      <ProfileActionButton
        label="Save"
        onClick={handleSaveWorkspace}
        disabled={isBusy}
      />
    </ProfileActionBar>
  );

  return (
    <section className={screenStyles.pageNoTop}>
      <div className={screenStyles.sections}>
        {overviewNode}

        {!isOnboarding ? (
          <ProfileOnboardingBaselineCard
            onboardingRecord={onboardingRecord}
            onboardingRecordLoading={onboardingRecordLoading}
          />
        ) : null}

        <div className={styles.workspaceGrid}>
          <Card variant="subtle" className={styles.workspacePanel} padding="12px">
            <ProfileInformationSection
              isOnboarding={isOnboarding}
              editing={editing}
              embedded
              customActions={!isOnboarding ? unifiedActions : null}
              infoForm={infoForm}
              derived={derived}
              isBusy={isBusy}
              onFieldChange={updateInfoField}
            />
          </Card>

          <Card variant="subtle" className={styles.workspacePanel} padding="12px">
            <ProfileMacrosSection
              isOnboarding={isOnboarding}
              editing={editing}
              embedded
              infoForm={infoForm}
              macroForm={macroForm}
              derived={derived}
              isBusy={isBusy}
              onFieldChange={updateMacroField}
              onUseRecommended={applyRecommendedMacros}
            />
          </Card>
        </div>

        {isOnboarding ? (
          <Card variant="subtle" className={styles.onboardingFooterCard} padding="12px">
            {onboardingActions}
          </Card>
        ) : (
          <AdSlot placementKey="profileMain" />
        )}
      </div>
    </section>
  );
}

