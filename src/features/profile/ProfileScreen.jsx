import { useEffect, useMemo, useRef, useState } from 'react';
import { appIcons } from '../../components/ui/appIcons';

import Card from '../../components/ui/Card';
import AdSlot from '../../components/ads/AdSlot';

import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useCompleteOnboardingAction,
  useProfileRecord,
  useProfileSaving,
  useSaveProfileAction,
  useSaveProfilePhotoAction,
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
import { ProfileWorkspaceComposer } from './components/ProfileEditComposer';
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
import { inferGoalFromWeights } from './onboarding/utils';
import { formatActivityLevelLabel } from '../../lib/utils/text';
import { formatValueWithUnit } from '../../lib/utils/format';
import { formatDisplayDate } from '../../lib/utils/date';
import { optimizeProfileImage } from '../../lib/images/optimizeProfileImage';
import {
  deleteProfilePhoto,
  getProfilePhotoDownloadUrl,
  isFirebaseStoragePath,
  profilePhotoBlobToDataUrl,
  uploadProfilePhoto,
} from '../../lib/firebase/profilePhotoRepo';
import { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
import { getInitialOnboardingRecordResult } from '../../lib/firebase/onboardingRepo';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import styles from './ProfileScreen.module.css';

const ONBOARDING_RECORD_RECOVERY_RETRY_DELAYS_MS = [2000, 5000, 15000, 30000];

export default function ProfileScreen({ mode = 'update' }) {
  const isOnboarding = mode === 'onboarding';

  const user = useAuthUser();
  const profileRecord = useProfileRecord();
  const savedProfile = useSavedProfile();
  const saveProfile = useSaveProfileAction();
  const saveProfilePhoto = useSaveProfilePhotoAction();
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
  const [macroForm, setMacroForm] = useState(() => buildMacroForm(activeTarget || profileRecord?.activeTarget));
  const [onboardingRecord, setOnboardingRecord] = useState(null);
  const [onboardingRecordStatus, setOnboardingRecordStatus] = useState(
    ONBOARDING_RECORD_READ_STATUS.MISSING
  );
  const [onboardingRecordLoading, setOnboardingRecordLoading] = useState(false);
  const [onboardingRecordRetryToken, setOnboardingRecordRetryToken] = useState(0);
  const [profilePhotoSrc, setProfilePhotoSrc] = useState('');
  const [profilePhotoUploading, setProfilePhotoUploading] = useState(false);
  const [activeComposer, setActiveComposer] = useState('');
  const localPhotoPreviewRef = useRef('');
  const onboardingRecordRetryAttemptRef = useRef(0);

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
      setMacroForm(buildMacroForm(activeTarget || profileRecord?.activeTarget));
      setEditing(false);
      clearFeedback();
    }
  }, [appActiveTab, isOnboarding, savedProfile, activeTarget, profileRecord?.activeTarget, clearFeedback]);

  useEffect(() => {
    if (isOnboarding || editing || activeComposer) {
      return;
    }

    setMacroForm(buildMacroForm(activeTarget || profileRecord?.activeTarget));
  }, [activeTarget, activeComposer, editing, isOnboarding, profileRecord?.activeTarget]);

  useEffect(() => {
    if (isOnboarding || !user?.uid) {
      return;
    }

    let cancelled = false;
    setOnboardingRecordLoading(true);

    getInitialOnboardingRecordResult(user.uid)
      .then((result) => {
        if (!cancelled) {
          setOnboardingRecord(result.record || null);
          setOnboardingRecordStatus(result.status);

          if (result.status !== ONBOARDING_RECORD_READ_STATUS.FAILED) {
            onboardingRecordRetryAttemptRef.current = 0;
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOnboardingRecord(null);
          setOnboardingRecordStatus(ONBOARDING_RECORD_READ_STATUS.FAILED);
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
  }, [isOnboarding, onboardingRecordRetryToken, user?.uid]);

  useEffect(() => {
    if (
      isOnboarding ||
      !user?.uid ||
      onboardingRecordStatus !== ONBOARDING_RECORD_READ_STATUS.FAILED
    ) {
      return undefined;
    }

    const attemptIndex = Math.min(
      onboardingRecordRetryAttemptRef.current,
      ONBOARDING_RECORD_RECOVERY_RETRY_DELAYS_MS.length - 1
    );
    const timeoutId = window.setTimeout(() => {
      onboardingRecordRetryAttemptRef.current += 1;
      setOnboardingRecordRetryToken((value) => value + 1);
    }, ONBOARDING_RECORD_RECOVERY_RETRY_DELAYS_MS[attemptIndex]);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isOnboarding, onboardingRecordStatus, user?.uid]);

  useEffect(() => {
    if (isOnboarding || !user?.uid || typeof window === 'undefined') {
      return undefined;
    }

    const requestImmediateRetry = () => {
      if (onboardingRecordStatus === ONBOARDING_RECORD_READ_STATUS.FAILED) {
        setOnboardingRecordRetryToken((value) => value + 1);
      }
    };
    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        requestImmediateRetry();
      }
    };

    window.addEventListener('online', requestImmediateRetry);

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      window.removeEventListener('online', requestImmediateRetry);

      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [isOnboarding, onboardingRecordStatus, user?.uid]);


  useEffect(() => {
    return () => {
      if (localPhotoPreviewRef.current) {
        URL.revokeObjectURL(localPhotoPreviewRef.current);
        localPhotoPreviewRef.current = '';
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const photoReference = profileRecord?.photoURL || '';

    if (!photoReference) {
      setProfilePhotoSrc('');
      return () => {
        cancelled = true;
      };
    }

    getProfilePhotoDownloadUrl(photoReference)
      .then((url) => {
        if (!cancelled) {
          setProfilePhotoSrc(url || '');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProfilePhotoSrc('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [profileRecord?.photoURL]);

  const effectiveActiveTarget = activeTarget || profileRecord?.activeTarget || null;
  const derived = useMemo(() => getProfileDerivedData(infoForm), [infoForm]);
  const isBusy = profileSaving || targetSaving;

  const infoDirty = useMemo(
    () => hasInformationChanges(infoForm, savedProfile),
    [infoForm, savedProfile]
  );

  const macroDirty = useMemo(
    () => hasMacroChanges(macroForm, infoForm, effectiveActiveTarget),
    [macroForm, infoForm, effectiveActiveTarget]
  );

  function setError(text) {
    showFeedbackToast({ variant: 'error', message: text });
  }

  function setInfoNotice(text) {
    showFeedbackToast({ variant: 'info', message: text });
  }

  function updateInfoField(key, value) {
    setInfoForm((previous) => {
      const nextForm = { ...previous, [key]: value };

      if (key === 'currentWeightKg' || key === 'targetWeightKg') {
        nextForm.goal = inferGoalFromWeights(nextForm.currentWeightKg, nextForm.targetWeightKg);
      }

      return nextForm;
    });
  }

  function updateMacroField(key, value) {
    setMacroForm((previous) => ({ ...previous, [key]: value }));
  }

  function resetInfoForm() {
    setInfoForm(buildInfoForm(savedProfile));
  }

  function resetMacroForm() {
    setMacroForm(buildMacroForm(effectiveActiveTarget));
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


  async function handleProfilePhotoSelected(file, focusOptions = {}) {
    if (!user?.uid || !file) {
      return;
    }

    clearFeedback();
    const previousPhotoSrc = profilePhotoSrc;

    if (localPhotoPreviewRef.current) {
      URL.revokeObjectURL(localPhotoPreviewRef.current);
      localPhotoPreviewRef.current = '';
    }

    const previewUrl = URL.createObjectURL(file);
    localPhotoPreviewRef.current = previewUrl;
    setProfilePhotoSrc(previewUrl);
    setProfilePhotoUploading(true);

    try {
      const optimizedPhoto = await optimizeProfileImage(file, focusOptions);
      const { reference: savedReference, displayUrl } = await saveProfilePhotoReference({
        uid: user.uid,
        optimizedPhoto,
        previewUrl,
        saveProfilePhoto,
      });

      setProfilePhotoSrc(displayUrl || savedReference || previewUrl);

      if (localPhotoPreviewRef.current) {
        URL.revokeObjectURL(localPhotoPreviewRef.current);
        localPhotoPreviewRef.current = '';
      }
    } catch {
      if (localPhotoPreviewRef.current) {
        URL.revokeObjectURL(localPhotoPreviewRef.current);
        localPhotoPreviewRef.current = '';
      }
      setProfilePhotoSrc(previousPhotoSrc || '');
      showFeedbackToast({
        variant: 'error',
        message: 'Unable to save your profile photo right now.',
      });
    } finally {
      setProfilePhotoUploading(false);
    }
  }


  async function handleProfileAvatarSelected(avatarSrc) {
    if (!user?.uid || !avatarSrc) {
      return;
    }

    clearFeedback();
    const previousPhotoSrc = profilePhotoSrc;
    const previousPhotoReference = profileRecord?.photoURL || '';

    if (localPhotoPreviewRef.current) {
      URL.revokeObjectURL(localPhotoPreviewRef.current);
      localPhotoPreviewRef.current = '';
    }

    setProfilePhotoSrc(avatarSrc);
    setProfilePhotoUploading(true);

    try {
      if (isFirebaseStoragePath(previousPhotoReference)) {
        await deleteProfilePhoto(user.uid);
      }

      const saved = await saveProfilePhoto(user.uid, avatarSrc);

      if (!saved) {
        throw new Error('Profile avatar save failed.');
      }
    } catch {
      setProfilePhotoSrc(previousPhotoSrc || '');
      showFeedbackToast({
        variant: 'error',
        message: 'Unable to save your profile picture right now.',
      });
    } finally {
      setProfilePhotoUploading(false);
    }
  }


  async function handleRemoveProfilePhoto() {
    if (!user?.uid) {
      return;
    }

    clearFeedback();
    const previousPhotoSrc = profilePhotoSrc;

    if (localPhotoPreviewRef.current) {
      URL.revokeObjectURL(localPhotoPreviewRef.current);
      localPhotoPreviewRef.current = '';
    }

    setProfilePhotoSrc('');
    setProfilePhotoUploading(true);

    try {
      await deleteProfilePhoto(user.uid);
      const saved = await saveProfilePhoto(user.uid, '');

      if (!saved) {
        throw new Error('Profile photo remove failed.');
      }
    } catch {
      setProfilePhotoSrc(previousPhotoSrc || '');
      showFeedbackToast({
        variant: 'error',
        message: 'Unable to remove your profile photo right now.',
      });
    } finally {
      setProfilePhotoUploading(false);
    }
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



  function handleCloseComposer() {
    resetInfoForm();
    resetMacroForm();
    setActiveComposer('');
    clearFeedback();
  }

  async function handleSaveProfileWorkspaceComposer() {
    clearFeedback();

    if (!validateInformation('saving')) {
      return;
    }

    if (!validateMacros()) {
      return;
    }

    if (!infoDirty && !macroDirty) {
      setActiveComposer('');
      setInfoNotice('Your profile and daily targets are already up to date.');
      return;
    }

    showFeedbackLoader('Saving your profile...');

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

    setActiveComposer('');
    resolveFeedback({
      variant: 'success',
      message: 'Profile and daily targets updated.',
    });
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

  const goalLabel = getProfileGoalDisplayLabel(infoForm.goal);
  const currentWeightLabel = currentWeightValue ? formatValueWithUnit(currentWeightValue, 'kg') : '—';
  const targetWeightLabel = targetWeightValue ? formatValueWithUnit(targetWeightValue, 'kg') : '—';
  const heightLabel = infoForm.heightCm ? formatValueWithUnit(infoForm.heightCm, 'cm') : '—';
  const goalSummary = `${goalLabel} · ${currentWeightLabel} → ${targetWeightLabel}`;

  const miniStats = [
    {
      key: 'tdee',
      label: 'TDEE',
      value: derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—',
    },
    {
      key: 'weight',
      label: 'Weight',
      value: currentWeightLabel,
    },
    {
      key: 'age',
      label: 'Age',
      value: derived.age ? `${derived.age}` : '—',
    },
  ];

  const profileFields = [
    {
      key: 'name',
      label: 'Name',
      value: displayName || '—',
    },
    {
      key: 'birthDate',
      label: 'Birth Date',
      value: infoForm.dateOfBirth ? formatDisplayDate(infoForm.dateOfBirth) : '—',
    },
    {
      key: 'sex',
      label: 'Gender',
      value: formatGenderLabel(infoForm.sex),
    },
    {
      key: 'height',
      label: 'Height',
      value: heightLabel,
    },
    {
      key: 'weight',
      label: 'Weight',
      value: currentWeightLabel,
    },
    {
      key: 'activity',
      label: 'Activity',
      value: formatActivityLevelLabel(infoForm.activityLevel) || '—',
    },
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
  ];

  const targetFields = [
    {
      key: 'currentWeight',
      label: 'Current Weight',
      value: currentWeightLabel,
    },
    {
      key: 'targetWeight',
      label: 'Target Weight',
      value: targetWeightLabel,
    },
    {
      key: 'goal',
      label: 'Goal',
      value: goalLabel,
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—',
    },
    {
      key: 'kcal',
      label: 'Calories',
      value: macroForm.kcal ? formatValueWithUnit(macroForm.kcal, 'kcal') : '—',
    },
    {
      key: 'protein',
      label: 'Protein',
      value: macroForm.proteinG ? formatValueWithUnit(macroForm.proteinG, 'g') : '—',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: macroForm.carbsG ? formatValueWithUnit(macroForm.carbsG, 'g') : '—',
    },
    {
      key: 'fat',
      label: 'Fat',
      value: macroForm.fatG ? formatValueWithUnit(macroForm.fatG, 'g') : '—',
    },
  ];

  const onboardingBaselineFields = onboardingRecord
    ? [
        {
          key: 'currentWeight',
          label: 'Current Weight',
          value: formatValueWithUnit(onboardingRecord.currentWeightKg, 'kg'),
        },
        {
          key: 'targetWeight',
          label: 'Target Weight',
          value: formatValueWithUnit(onboardingRecord.targetWeightKg, 'kg'),
        },
        {
          key: 'goal',
          label: 'Goal',
          value: getProfileGoalDisplayLabel(onboardingRecord.goal),
        },
        {
          key: 'activity',
          label: 'Activity',
          value: formatActivityLevelLabel(onboardingRecord.activityLevel),
        },
        {
          key: 'bmr',
          label: 'BMR',
          value: formatValueWithUnit(onboardingRecord.bmr, 'kcal'),
        },
        {
          key: 'tdee',
          label: 'TDEE',
          value: formatValueWithUnit(onboardingRecord.tdee, 'kcal'),
        },
        {
          key: 'kcal',
          label: 'Calories',
          value: formatValueWithUnit(onboardingRecord.kcal, 'kcal'),
        },
        {
          key: 'protein',
          label: 'Protein',
          value: formatValueWithUnit(onboardingRecord.proteinG, 'g'),
        },
        {
          key: 'carbs',
          label: 'Carbs',
          value: formatValueWithUnit(onboardingRecord.carbsG, 'g'),
        },
        {
          key: 'fat',
          label: 'Fat',
          value: formatValueWithUnit(onboardingRecord.fatG, 'g'),
        },
      ]
    : [];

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
                    />
              </div>
            </Card>
            <AdSlot placementKey="profileMain" />
          </>
        ) : (
          <>
            <ProfileOverviewPanel
              displayName={displayName}
              goalSummary={goalSummary}
              photoSrc={profilePhotoSrc}
              gender={infoForm.sex}
              miniStats={miniStats}
              profileFields={profileFields}
              targetFields={targetFields}
              photoUploading={profilePhotoUploading}
              isBusy={isBusy}
              onEditWorkspace={() => setActiveComposer('workspace')}
              onPhotoFileSelected={handleProfilePhotoSelected}
              onAvatarSelected={handleProfileAvatarSelected}
              onRemovePhoto={handleRemoveProfilePhoto}
            />

            <ProfileWorkspaceComposer
              open={activeComposer === 'workspace'}
              infoForm={infoForm}
              macroForm={macroForm}
              derived={derived}
              isBusy={isBusy}
              onInfoFieldChange={updateInfoField}
              onMacroFieldChange={updateMacroField}
              onClose={handleCloseComposer}
              onSave={handleSaveProfileWorkspaceComposer}
            />

            <ProfileOnboardingBaselineCard
              fields={onboardingBaselineFields}
              onboardingRecordLoading={onboardingRecordLoading}
              onboardingRecordStatus={onboardingRecordStatus}
            />

            <AdSlot placementKey="profileMain" />
          </>
        )}
      </div>
    </section>
  );
}



async function saveProfilePhotoReference({
  uid,
  optimizedPhoto,
  previewUrl = '',
  saveProfilePhoto,
}) {
  try {
    const storagePath = await uploadProfilePhoto(uid, optimizedPhoto);
    const saved = await saveProfilePhoto(uid, storagePath);

    if (!saved) {
      throw new Error('Profile photo save failed.');
    }

    const downloadUrl = await getProfilePhotoDownloadUrl(storagePath);
    return {
      reference: storagePath,
      displayUrl: downloadUrl || previewUrl,
    };
  } catch (storageError) {
    const embeddedPhoto = await profilePhotoBlobToDataUrl(optimizedPhoto);
    const saved = await saveProfilePhoto(uid, embeddedPhoto);

    if (!saved) {
      throw storageError;
    }

    return {
      reference: embeddedPhoto,
      displayUrl: embeddedPhoto,
    };
  }
}

function getProfileGoalDisplayLabel(value = '') {
  const normalized = String(value || '').trim().toLowerCase();
  if (normalized === 'cut' || normalized === 'lose') {
    return 'Lose Weight';
  }
  if (normalized === 'gain' || normalized === 'bulk') {
    return 'Gain Weight';
  }
  return 'Maintain Weight';
}

function formatGenderLabel(value = '') {
  const normalized = String(value || '').trim().toLowerCase();
  if (normalized === 'male') return 'Male';
  if (normalized === 'female') return 'Female';
  return '—';
}
