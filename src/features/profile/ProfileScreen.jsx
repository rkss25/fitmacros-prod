import { useEffect, useMemo, useRef, useState } from 'react';
import { appIcons } from '../../components/ui/appIcons';

import Card from '../../components/ui/Card';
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
import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import { TARGET_SOURCES } from '../../domain/targets';
import {
  BRAIN_STRATEGY_REVIEW_TYPES,
} from '../../stores/brainStrategyProgressStore';
import { useRecordBrainStrategyReviewAction } from '../../stores/brainStrategyProgressStore.selectors';
import { useUiStore } from '../../stores/uiStore';

import ProfileInformationSection from './components/ProfileInformationSection';
import ProfileMacrosSection from './components/ProfileMacrosSection';
import ProfileOnboardingBaselineCard from './components/ProfileOnboardingBaselineCard';
import ProfileOverviewPanel from './components/ProfileOverviewPanel';
import ProfileSubscriptionSection from './components/ProfileSubscriptionSection';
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
import { buildProfileDisplayModel } from './lib/profileDisplay';
import { optimizeProfileImage } from '../../lib/images/imageUtility';
import {
  deleteProfilePhoto,
  getProfilePhotoDownloadUrl,
  isEmbeddedProfilePhoto,
  isFirebaseStoragePath,
  uploadProfilePhoto,
} from '../../lib/firebase/profilePhotoRepo';
import { reserveUsageQuota, usageQuotaTypes } from '../../lib/firebase/usageQuotaApi';
import { ONBOARDING_RECORD_READ_STATUS } from '../../domain/onboardingRecordStatus';
import { getInitialOnboardingRecordResult } from '../../lib/firebase/onboardingRepo';
import {
  FIREBASE_SESSION_STATUS,
  subscribeFirebaseSession,
} from '../../lib/firebase/sessionController';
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
  const recordBrainStrategyReview = useRecordBrainStrategyReviewAction();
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
  const [profilePhotoFocus, setProfilePhotoFocus] = useState(() => normalizeProfilePhotoFocus(profileRecord?.profilePhotoFocus));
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
    if (
      isOnboarding ||
      !user?.uid ||
      onboardingRecordStatus !== ONBOARDING_RECORD_READ_STATUS.FAILED
    ) {
      return undefined;
    }

    return subscribeFirebaseSession((sessionState) => {
      if (
        sessionState.uid === user.uid &&
        sessionState.status === FIREBASE_SESSION_STATUS.firestoreReady
      ) {
        setOnboardingRecordRetryToken((value) => value + 1);
      }
    });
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
    setProfilePhotoFocus(normalizeProfilePhotoFocus(profileRecord?.profilePhotoFocus));

    if (!photoReference) {
      setProfilePhotoSrc('');
      return () => {
        cancelled = true;
      };
    }

    const photoCacheKey = getProfilePhotoCacheKey(profileRecord?.updatedAt);

    getProfilePhotoDownloadUrl(photoReference)
      .then((url) => {
        if (!cancelled) {
          setProfilePhotoSrc(
            isFirebaseStoragePath(photoReference)
              ? appendProfilePhotoCacheBust(url, photoCacheKey)
              : url || ''
          );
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
  }, [profileRecord?.photoURL, profileRecord?.profilePhotoFocus, profileRecord?.updatedAt]);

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
      const expectedGoal = inferGoalFromWeights(nextForm.currentWeightKg, nextForm.targetWeightKg);

      if (key === 'currentWeightKg' || key === 'targetWeightKg') {
        nextForm.goal = expectedGoal;
      }

      if (key === 'goal' && value !== expectedGoal) {
        nextForm.goal = expectedGoal;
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
    const previousPhotoFocus = profilePhotoFocus;

    if (localPhotoPreviewRef.current) {
      URL.revokeObjectURL(localPhotoPreviewRef.current);
      localPhotoPreviewRef.current = '';
    }

    const previewUrl = URL.createObjectURL(file);
    localPhotoPreviewRef.current = previewUrl;
    setProfilePhotoSrc(previewUrl);
    setProfilePhotoFocus(normalizeProfilePhotoFocus(focusOptions));
    setProfilePhotoUploading(true);

    try {
      const quota = await reserveUsageQuota(usageQuotaTypes.profilePhotoChange);
      if (!quota.allowed) {
        throw new Error(quota.error || 'Profile photo change limit reached. Try again tomorrow.');
      }

      const optimizedPhoto = await optimizeProfileImage(file, focusOptions);
      const { reference: savedReference, displayUrl } = await saveProfilePhotoReference({
        uid: user.uid,
        optimizedPhoto,
        previewUrl,
        saveProfilePhoto,
        focusOptions,
      });

      setProfilePhotoSrc(displayUrl || savedReference || previewUrl);
      setProfilePhotoFocus(normalizeProfilePhotoFocus(focusOptions));

      if (localPhotoPreviewRef.current) {
        URL.revokeObjectURL(localPhotoPreviewRef.current);
        localPhotoPreviewRef.current = '';
      }
    } catch (error) {
      if (localPhotoPreviewRef.current) {
        URL.revokeObjectURL(localPhotoPreviewRef.current);
        localPhotoPreviewRef.current = '';
      }
      setProfilePhotoSrc(previousPhotoSrc || '');
      setProfilePhotoFocus(previousPhotoFocus);
      showFeedbackToast({
        variant: 'error',
        message: error?.message || feedbackToastMaster.profilePhotoSaveFailed.message,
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
    const previousPhotoFocus = profilePhotoFocus;
    const previousPhotoReference = profileRecord?.photoURL || '';

    if (localPhotoPreviewRef.current) {
      URL.revokeObjectURL(localPhotoPreviewRef.current);
      localPhotoPreviewRef.current = '';
    }

    setProfilePhotoSrc(avatarSrc);
    setProfilePhotoFocus(null);
    setProfilePhotoUploading(true);

    try {
      if (isFirebaseStoragePath(previousPhotoReference)) {
        await deleteProfilePhoto(user.uid);
      }

      const saved = await saveProfilePhoto(user.uid, avatarSrc, null);

      if (!saved) {
        throw new Error('Profile avatar save failed.');
      }
    } catch {
      setProfilePhotoSrc(previousPhotoSrc || '');
      setProfilePhotoFocus(previousPhotoFocus);
      showFeedbackToast({
        variant: 'error',
        message: feedbackToastMaster.profilePhotoSaveFailed.message,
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
    const previousPhotoFocus = profilePhotoFocus;

    if (localPhotoPreviewRef.current) {
      URL.revokeObjectURL(localPhotoPreviewRef.current);
      localPhotoPreviewRef.current = '';
    }

    setProfilePhotoSrc('');
    setProfilePhotoFocus(null);
    setProfilePhotoUploading(true);

    try {
      await deleteProfilePhoto(user.uid);
      const saved = await saveProfilePhoto(user.uid, '', null);

      if (!saved) {
        throw new Error('Profile photo remove failed.');
      }
    } catch {
      setProfilePhotoSrc(previousPhotoSrc || '');
      setProfilePhotoFocus(previousPhotoFocus);
      showFeedbackToast({
        variant: 'error',
        message: feedbackToastMaster.profilePhotoRemoveFailed.message,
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
      recordBrainStrategyReview(user?.uid, {
        reviewType: isOnboarding
          ? BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview
          : BRAIN_STRATEGY_REVIEW_TYPES.targetReview,
        targetId: activeTarget?.targetId || '',
        decision: isOnboarding
          ? 'setup_target_retained'
          : 'current_target_retained',
      });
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
          message: feedbackToastMaster.profileSaveFailed.message,
        });
        return;
      }
    }

    if (macroDirty) {
      const savedTargetResult = await saveTarget(
        user?.uid,
        buildTargetPayload(macroForm, infoForm),
        {
          source: TARGET_SOURCES.userOverride,
          reviewType: isOnboarding
            ? BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview
            : BRAIN_STRATEGY_REVIEW_TYPES.targetReview,
          reviewDecision: isOnboarding ? 'setup_target_saved' : 'profile_target_saved',
          reviewedTargetId: activeTarget?.targetId || '',
        }
      );

      if (!savedTargetResult) {
        resolveFeedback({
          variant: 'error',
          message: feedbackToastMaster.targetSaveFailed.message,
        });
        return;
      }
    }

    setEditing(false);
    resolveFeedback({
      variant: 'success',
      message: feedbackToastMaster.profileSaved.message,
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
        message: feedbackToastMaster.profileSaveFailed.message,
      });
      return;
    }

    const savedTarget = await saveTarget(
      user?.uid,
      buildTargetPayload(macroForm, infoForm),
      {
        source: TARGET_SOURCES.userOverride,
        reviewType: BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview,
        reviewDecision: 'profile_onboarding_target_saved',
        reviewedTargetId: activeTarget?.targetId || '',
      }
    );

    if (!savedTarget) {
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.targetSaveFailed.message,
      });
      return;
    }

    const completed = await completeOnboarding(user?.uid, true);

    if (!completed) {
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.onboardingFinishFailed.message,
      });
      return;
    }

    resolveFeedback({
      variant: 'success',
      message: feedbackToastMaster.profileReady.message,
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
      recordBrainStrategyReview(user?.uid, {
        reviewType: isOnboarding
          ? BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview
          : BRAIN_STRATEGY_REVIEW_TYPES.targetReview,
        targetId: activeTarget?.targetId || '',
        decision: isOnboarding
          ? 'setup_target_retained'
          : 'current_target_retained',
      });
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
          message: feedbackToastMaster.profileSaveFailed.message,
        });
        return;
      }
    }

    if (macroDirty) {
      const savedTargetResult = await saveTarget(
        user?.uid,
        buildTargetPayload(macroForm, infoForm),
        {
          source: TARGET_SOURCES.userOverride,
          reviewType: isOnboarding
            ? BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview
            : BRAIN_STRATEGY_REVIEW_TYPES.targetReview,
          reviewDecision: isOnboarding ? 'setup_target_saved' : 'profile_target_saved',
          reviewedTargetId: activeTarget?.targetId || '',
        }
      );

      if (!savedTargetResult) {
        resolveFeedback({
          variant: 'error',
          message: feedbackToastMaster.targetSaveFailed.message,
        });
        return;
      }
    }

    setActiveComposer('');
    resolveFeedback({
      variant: 'success',
      message: feedbackToastMaster.profileSaved.message,
    });
  }

  const profileDisplay = useMemo(
    () =>
      buildProfileDisplayModel({
        infoForm,
        savedProfile,
        macroForm,
        derived,
        onboardingRecord,
      }),
    [infoForm, savedProfile, macroForm, derived, onboardingRecord]
  );

  const {
    displayName,
    goalSummary,
    miniStats,
    profileFields,
    targetFields,
    onboardingBaselineFields,
  } = profileDisplay;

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
        variant="plain"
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
        ) : (
          <>
            <ProfileOverviewPanel
              displayName={displayName}
              goalSummary={goalSummary}
              photoSrc={profilePhotoSrc}
              photoFocus={profilePhotoFocus}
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

            <ProfileSubscriptionSection />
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
  focusOptions = {},
}) {
  const photoReference = await uploadProfilePhoto(uid, optimizedPhoto);
  const saved = await saveProfilePhoto(uid, photoReference, normalizeProfilePhotoFocus(focusOptions));

  if (!saved) {
    throw new Error('Profile photo save failed.');
  }

  const downloadUrl = await getProfilePhotoDownloadUrl(photoReference);
  return {
    reference: photoReference,
    displayUrl: downloadUrl ? appendProfilePhotoCacheBust(downloadUrl, Date.now()) : previewUrl,
  };
}

function appendProfilePhotoCacheBust(url = '', cacheKey = '') {
  const safeUrl = String(url || '').trim();
  const safeCacheKey = String(cacheKey || '').trim();

  if (!safeUrl || !safeCacheKey || isEmbeddedProfilePhoto(safeUrl)) {
    return safeUrl;
  }

  return `${safeUrl}${safeUrl.includes('?') ? '&' : '?'}fmProfilePhoto=${encodeURIComponent(safeCacheKey)}`;
}

function getProfilePhotoCacheKey(value) {
  if (!value) {
    return '';
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (typeof value.toMillis === 'function') {
    return String(value.toMillis());
  }

  const seconds = Number(value.seconds ?? value._seconds ?? 0);
  const nanoseconds = Number(value.nanoseconds ?? value._nanoseconds ?? 0);

  if (Number.isFinite(seconds) && seconds > 0) {
    return `${seconds}-${Number.isFinite(nanoseconds) ? nanoseconds : 0}`;
  }

  return '';
}

function normalizeProfilePhotoFocus(value) {
  if (!value || typeof value !== 'object') return null;
  return {
    x: clampPercent(value.x ?? value.focusX ?? 50),
    y: clampPercent(value.y ?? value.focusY ?? 50),
  };
}

function clampPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.min(100, Math.max(0, Math.round(number)));
}
