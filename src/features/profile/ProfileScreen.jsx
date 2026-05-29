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
import { formatActivityLevelLabel, formatGoalLabel } from '../../lib/utils/text';
import { formatValueWithUnit } from '../../lib/utils/format';
import { formatDisplayDate } from '../../lib/utils/date';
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

  const displayName = String(
    savedProfile?.preferredName ||
      savedProfile?.displayName ||
      savedProfile?.name ||
      ''
  ).trim();

  const goalLabel = formatGoalLabel(infoForm.goal);

  const macroFacts = [
    {
      key: 'kcal',
      label: 'Calories',
      value: macroForm.kcal ? formatValueWithUnit(macroForm.kcal, 'kcal') : '—',
      icon: appIcons.dashboard.highlights.calories,
      tone: 'calories',
    },
    {
      key: 'protein',
      label: 'Protein',
      value: macroForm.proteinG
        ? formatValueWithUnit(macroForm.proteinG, 'g')
        : '—',
      icon: appIcons.dashboard.highlights.macros,
      tone: 'protein',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: macroForm.carbsG
        ? formatValueWithUnit(macroForm.carbsG, 'g')
        : '—',
      icon: appIcons.dashboard.highlights.carbs,
      tone: 'carbs',
    },
    {
      key: 'fat',
      label: 'Fat',
      value: macroForm.fatG ? formatValueWithUnit(macroForm.fatG, 'g') : '—',
      icon: appIcons.meals.fallback,
      tone: 'fat',
    },
  ];

  const profileDetails = [
    {
      key: 'birthDate',
      label: 'Birth date',
      value: infoForm.dateOfBirth ? formatDisplayDate(infoForm.dateOfBirth) : '—',
      icon: appIcons.profile.timeline,
    },
    {
      key: 'age',
      label: 'Age',
      value: derived.age ? `${derived.age} years` : '—',
      icon: appIcons.profile.timeline,
    },
    {
      key: 'sex',
      label: 'Gender',
      value: infoForm.sex ? String(infoForm.sex).charAt(0).toUpperCase() + String(infoForm.sex).slice(1) : '—',
      icon: appIcons.profile.current,
    },
    {
      key: 'height',
      label: 'Height',
      value: infoForm.heightCm ? formatValueWithUnit(infoForm.heightCm, 'cm') : '—',
      icon: appIcons.profile.current,
    },
    {
      key: 'activity',
      label: 'Activity',
      value: formatActivityLevelLabel(infoForm.activityLevel) || '—',
      icon: appIcons.profile.bmr,
    },
    {
      key: 'goal',
      label: 'Goal',
      value: goalLabel,
      icon: appIcons.profile.recommendation,
    },
  ];

  const referenceFacts = [
    {
      key: 'bmr',
      label: 'BMR',
      value: derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : '—',
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—',
    },
    {
      key: 'recommendedKcal',
      label: 'Recommended kcal',
      value: derived.recommendations.kcal
        ? formatValueWithUnit(derived.recommendations.kcal, 'kcal')
        : '—',
    },
    {
      key: 'recommendedProtein',
      label: 'Recommended protein',
      value: derived.recommendations.proteinG
        ? formatValueWithUnit(derived.recommendations.proteinG, 'g')
        : '—',
    },
  ];

  const onboardingActions = (
    <ProfileOnboardingActions
      busy={isBusy}
      onUseRecommended={applyRecommendedMacros}
      onSave={handleCompleteOnboarding}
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
        {isOnboarding ? (
          <Card variant="subtle" className={styles.workspaceCard} padding="12px">
            <div className={styles.headerRow}>
              <div className={styles.headerCopy}>
                <div className={styles.eyebrow}>Workspace</div>
                <div className={styles.title}>Complete your setup</div>
                <div className={styles.description}>
                  Your recommendations update live while you edit. Save once to
                  enter the app with both your profile and targets aligned.
                </div>
              </div>
            </div>

            <div className={styles.sectionBlock}>
              <ProfileInformationSection
                isOnboarding
                editing
                embedded
                infoForm={infoForm}
                derived={derived}
                isBusy={isBusy}
                onFieldChange={updateInfoField}
              />

              <ProfileMacrosSection
                isOnboarding
                editing
                embedded
                infoForm={infoForm}
                macroForm={macroForm}
                derived={derived}
                isBusy={isBusy}
                onFieldChange={updateMacroField}
                onUseRecommended={applyRecommendedMacros}
              />
            </div>

            <div className={styles.onboardingFooter}>{onboardingActions}</div>
          </Card>
        ) : editing ? (
          <>
            <Card variant="subtle" className={styles.workspaceCard} padding="12px">
              <div className={styles.workspaceBody}>
                <div className={styles.headerRow}>
                  <div className={styles.headerCopy}>
                    <div className={styles.eyebrow}>Edit profile</div>
                    <div className={styles.title}>Update your profile workspace</div>
                    <div className={styles.description}>
                      This temporary edit view keeps the existing save behavior. The
                      onboarding-style composer edit flow can replace it later.
                    </div>
                  </div>
                  {unifiedActions}
                </div>

                <ProfileInformationSection
                  isOnboarding={false}
                  editing={editing}
                  embedded
                  infoForm={infoForm}
                  derived={derived}
                  isBusy={isBusy}
                  onFieldChange={updateInfoField}
                />

                <ProfileMacrosSection
                  isOnboarding={false}
                  editing={editing}
                  embedded
                  infoForm={infoForm}
                  macroForm={macroForm}
                  derived={derived}
                  isBusy={isBusy}
                  onFieldChange={updateMacroField}
                  onUseRecommended={applyRecommendedMacros}
                />
              </div>
            </Card>
            <AdSlot placementKey="profileMain" />
          </>
        ) : (
          <>
            <ProfileOverviewPanel
              displayName={displayName}
              goalLabel={goalLabel}
              currentWeight={currentWeightValue}
              targetWeight={targetWeightValue}
              calories={macroForm.kcal}
              protein={macroForm.proteinG}
              macroFacts={macroFacts}
              details={profileDetails}
              references={referenceFacts}
              isBusy={isBusy}
              onEditProfile={handleStartWorkspaceEdit}
            />

            <ProfileOnboardingBaselineCard
              onboardingRecord={onboardingRecord}
              onboardingRecordLoading={onboardingRecordLoading}
            />

            <AdSlot placementKey="profileMain" />
          </>
        )}
      </div>
    </section>
  );
}
