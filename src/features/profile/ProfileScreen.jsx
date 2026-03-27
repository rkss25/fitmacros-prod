import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Gauge,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  UserRound,
  Waves,
} from 'lucide-react';

import Card from '../../components/ui/Card';
import MiniStatCard from '../../components/ui/MiniStatCard';
import AdSlot from '../../components/ads/AdSlot';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionDescriptionTextStyle,
  sectionEyebrowTextStyle,
  sectionHeaderCopyLayoutStyle,
  sectionHeaderRowLayoutStyle,
  sectionTitleTextStyle,
  sectionsLayoutStyle,
  stickyPanelLayoutStyle,
  stickyRegionLayoutStyle,
} from '../../components/layout/screenLayout';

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
import { getInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';

export default function ProfileScreen({ mode = 'update' }) {
  const isOnboarding = mode === 'onboarding';

  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const saveProfile = useSaveProfileAction();
  const completeOnboarding = useCompleteOnboardingAction();
  const profileSaving = useProfileSaving();
  const activeTarget = useActiveTarget();
  const saveTarget = useSaveTargetAction();
  const targetSaving = useTargetSaving();
  const clearFeedback = useClearFeedbackAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const resolveFeedback = useResolveFeedbackAction();
  const appActiveTab = useUiStore((state) => state.activeTab);

  const [editing, setEditing] = useState(isOnboarding);
  const [infoForm, setInfoForm] = useState(() => buildInfoForm(savedProfile));
  const [macroForm, setMacroForm] = useState(() => buildMacroForm(activeTarget));
  const [onboardingRecord, setOnboardingRecord] = useState(null);
  const [onboardingRecordLoading, setOnboardingRecordLoading] = useState(false);

  const [useCompactSummaryLayout, setUseCompactSummaryLayout] = useState(() => {
    if (typeof window === 'undefined') {
      return false;
    }

    return window.innerWidth <= 480 || window.innerHeight <= 740;
  });

  useEffect(() => {
    setInfoForm(buildInfoForm(savedProfile));
  }, [savedProfile]);

  useEffect(() => {
    setMacroForm(buildMacroForm(activeTarget));
  }, [activeTarget]);

  useEffect(() => {
    function updateViewportMode() {
      if (typeof window === 'undefined') {
        return;
      }

      setUseCompactSummaryLayout(
        window.innerWidth <= 480 || window.innerHeight <= 740
      );
    }

    updateViewportMode();

    window.addEventListener('resize', updateViewportMode);
    window.addEventListener('orientationchange', updateViewportMode);

    return () => {
      window.removeEventListener('resize', updateViewportMode);
      window.removeEventListener('orientationchange', updateViewportMode);
    };
  }, []);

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
      icon: Sparkles,
    },
    {
      key: 'current',
      label: 'Current',
      value: currentWeightValue
        ? formatValueWithUnit(currentWeightValue, 'kg')
        : '—',
      icon: UserRound,
    },
    {
      key: 'target',
      label: 'Target',
      value: targetWeightValue
        ? formatValueWithUnit(targetWeightValue, 'kg')
        : '—',
      icon: Target,
    },
    {
      key: 'tdee',
      label: 'TDEE',
      value: derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—',
      icon: Gauge,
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
      label: 'Fat',
      value: macroForm.fatG ? formatValueWithUnit(macroForm.fatG, 'g') : '—',
    },
  ];

  const goalTrendIcon =
    infoForm.goal === 'gain'
      ? TrendingUp
      : infoForm.goal === 'lose'
      ? TrendingDown
      : Waves;

  const supportItems = [
    {
      key: 'age',
      icon: CalendarClock,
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
      icon: Gauge,
      label: derived.bmr
        ? `${derived.bmr} kcal BMR`
        : 'BMR updates from profile',
    },
    {
      key: 'recommended',
      icon: Sparkles,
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

  const summaryNode = (
    <ProfileStickySummary
      compact={useCompactSummaryLayout}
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
    <section style={pageLayoutStyle}>
      <div style={sectionsLayoutStyle}>
        {useCompactSummaryLayout ? (
          <Card variant="subtle" style={compactSummaryCardStyle} padding="10px">
            {summaryNode}
          </Card>
        ) : (
          <div style={stickyRegionLayoutStyle}>
            <div style={stickyPanelLayoutStyle}>{summaryNode}</div>
          </div>
        )}

        {!isOnboarding && (onboardingRecordLoading || onboardingRecord) ? (
          <Card variant="subtle" style={workspaceCardStyle} padding="12px">
            <div style={workspaceHeaderStyle}>
              <div style={workspaceCopyStyle}>
                <div style={workspaceEyebrowStyle}>Starting profile</div>
                <div style={workspaceTitleStyle}>Your onboarding baseline</div>
                <div style={workspaceDescriptionStyle}>
                  This is the immutable snapshot saved when you first completed setup. It remains separate from your editable current profile.
                </div>
              </div>
            </div>

            {onboardingRecord ? (
              <div style={startingProfileGridStyle}>
                <ProfileHistoryStat label="Starting weight" value={formatValueWithUnit(onboardingRecord.currentWeightKg, 'kg')} />
                <ProfileHistoryStat label="Target weight" value={formatValueWithUnit(onboardingRecord.targetWeightKg, 'kg')} />
                <ProfileHistoryStat label="Goal" value={formatGoalLabel(onboardingRecord.goal)} />
                <ProfileHistoryStat label="Activity" value={formatActivityLevelLabel(onboardingRecord.activityLevel)} />
                <ProfileHistoryStat label="BMR" value={formatValueWithUnit(onboardingRecord.bmr, 'kcal')} />
                <ProfileHistoryStat label="TDEE" value={formatValueWithUnit(onboardingRecord.tdee, 'kcal')} />
                <ProfileHistoryStat label="Protein" value={formatValueWithUnit(onboardingRecord.proteinG, 'g')} />
                <ProfileHistoryStat label="Carbs" value={formatValueWithUnit(onboardingRecord.carbsG, 'g')} />
                <ProfileHistoryStat label="Fat" value={formatValueWithUnit(onboardingRecord.fatG, 'g')} />
                <ProfileHistoryStat label="Calories" value={formatValueWithUnit(onboardingRecord.kcal, 'kcal')} />
              </div>
            ) : (
              <div style={workspaceDescriptionStyle}>Loading your onboarding baseline…</div>
            )}
          </Card>
        ) : null}

        {isOnboarding ? (
          <Card variant="subtle" style={workspaceCardStyle} padding="12px">
            <div style={workspaceHeaderStyle}>
              <div style={workspaceCopyStyle}>
                <div style={workspaceEyebrowStyle}>Workspace</div>
                <div style={workspaceTitleStyle}>Complete your setup</div>
                <div style={workspaceDescriptionStyle}>
                  Your recommendations update live while you edit. Save once to
                  enter the app with both your profile and targets aligned.
                </div>
              </div>
            </div>

            <div style={onboardingBodyStyle}>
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

            <div style={onboardingFooterStyle}>{onboardingActions}</div>
          </Card>
        ) : (
          <>
            <Card variant="subtle" style={workspaceCardStyle} padding="12px">
              <div style={workspaceBodyStyle}>
                <ProfileInformationSection
                  isOnboarding
                  editing={editing}
                  embedded
                  customActions={unifiedActions}
                  infoForm={infoForm}
                  derived={derived}
                  isBusy={isBusy}
                  onFieldChange={updateInfoField}
                />

                <ProfileMacrosSection
                  isOnboarding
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
        )}
      </div>
    </section>
  );
}

function ProfileStickySummary({
  compact = false,
  isOnboarding,
  statusText,
  summaryFacts,
  macroFacts,
  supportItems,
  workspaceTitle,
  workspaceDescription,
}) {
  const topCards = [...summaryFacts, ...macroFacts];

  return (
    <div style={stickyWrapStyle}>
      <div style={stickyBarStyle}>
        <div style={copyColumnStyle}>
          <div style={eyebrowStyle}>Profile</div>
          <div style={titleRowStyle}>
            <div style={titleStyle}>{workspaceTitle}</div>
            <div style={contextStyle}>
              <span>
                {isOnboarding
                  ? 'One-screen onboarding'
                  : 'Saved profile controls'}
              </span>
              <ArrowRight size={11} strokeWidth={2.2} />
              <span>{statusText}</span>
            </div>
          </div>
          {!compact ? (
            <div style={workspaceSummaryTextStyle}>{workspaceDescription}</div>
          ) : null}
        </div>
      </div>

      <div style={compact ? compactSummaryGridStyle : summaryGridStyle}>
        {topCards.map((item) => (
          <MiniStatCard
            key={item.key}
            icon={item.icon}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>

      {!compact ? (
        <div style={supportRowStyle}>
          {supportItems.map((item) => (
            <SupportChip key={item.key} {...item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SupportChip({ icon: Icon, label }) {
  return (
    <div style={supportChipStyle}>
      {Icon ? (
        <span style={supportChipIconStyle}>
          <Icon size={10} strokeWidth={2.1} />
        </span>
      ) : null}
      <span style={supportChipLabelStyle}>{label}</span>
    </div>
  );
}

const stickyWrapStyle = {
  display: 'grid',
  gap: 8,
};

const stickyBarStyle = sectionHeaderRowLayoutStyle;

const copyColumnStyle = {
  ...sectionHeaderCopyLayoutStyle,
  gap: 3,
};

const eyebrowStyle = sectionEyebrowTextStyle;

const titleRowStyle = {
  display: 'grid',
  gap: 2,
};

const titleStyle = {
  ...sectionTitleTextStyle,
  fontSize: '14px',
};

const contextStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  flexWrap: 'wrap',
  fontSize: '11px',
  lineHeight: 1.3,
  color: 'var(--text-muted)',
};

const workspaceSummaryTextStyle = {
  ...sectionDescriptionTextStyle,
  maxWidth: 720,
};

const summaryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 8,
};

const compactSummaryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 8,
};

const supportRowStyle = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
};

const supportChipStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  minHeight: 28,
  padding: '0 10px',
  borderRadius: '999px',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 94%, transparent)',
  color: 'var(--text-muted)',
};

const supportChipIconStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-muted-ui)',
};

const supportChipLabelStyle = {
  fontSize: '11px',
  fontWeight: 500,
  lineHeight: 1.2,
};


function ProfileHistoryStat({ label, value }) {
  return (
    <div style={historyStatStyle}>
      <div style={historyStatLabelStyle}>{label}</div>
      <div style={historyStatValueStyle}>{value}</div>
    </div>
  );
}

const compactSummaryCardStyle = {
  display: 'grid',
  gap: 8,
};

const workspaceCardStyle = {
  display: 'grid',
  gap: 10,
};

const workspaceHeaderStyle = sectionHeaderRowLayoutStyle;

const workspaceCopyStyle = sectionHeaderCopyLayoutStyle;

const workspaceEyebrowStyle = sectionEyebrowTextStyle;

const workspaceTitleStyle = sectionTitleTextStyle;

const workspaceDescriptionStyle = sectionDescriptionTextStyle;

const workspaceActionsWrapStyle = {
  flexShrink: 0,
};

const workspaceBodyStyle = {
  ...sectionBlockLayoutStyle,
  gap: 14,
};

const onboardingBodyStyle = sectionBlockLayoutStyle;

const onboardingFooterStyle = {
  paddingTop: 10,
  borderTop: '1px solid var(--divider)',
};

const startingProfileGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
  gap: 10,
};

const historyStatStyle = {
  display: 'grid',
  gap: 4,
  padding: '12px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 96%, transparent)',
};

const historyStatLabelStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-bold)',
  lineHeight: 'var(--line-height-tight)',
  letterSpacing: 'var(--tracking-wide)',
  textTransform: 'uppercase',
  color: 'var(--type-color-eyebrow)',
};

const historyStatValueStyle = {
  fontSize: 'var(--type-size-body-strong)',
  fontWeight: 'var(--type-weight-body-strong)',
  lineHeight: 'var(--line-height-snug)',
  color: 'var(--type-color-title)',
};

// FILE: /src/features/profile/ProfileScreen.jsx
