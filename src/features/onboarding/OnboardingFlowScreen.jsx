import { useEffect, useMemo, useState } from 'react';

import Card from '../../components/ui/Card';
import Text from '../../components/ui/Text';
import Button from '../../components/ui/Button';
import {
  useAuthUser,
} from '../../stores/authStore.selectors';
import {
  useSavedProfile,
  useSaveProfileAction,
  useCompleteOnboardingAction,
  useProfileSaving,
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
} from '../../stores/uiStore.selectors';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { saveOnboardingReport } from '../../lib/firebase/onboardingRepo';
import {
  ACTIVITY_CHOICES,
  GOAL_CHOICES,
  INTRO_FRAMES,
  ONBOARDING_STEPS,
  SEX_CHOICES,
  TAB_TOUR_STEPS,
  buildInitialProfileDraft,
  buildInitialTargetDraft,
  buildOnboardingPayloads,
  buildOnboardingReportSnapshot,
  calculateMacroBreakdown,
  getEvaluationCopy,
  getOnboardingDerived,
  getProfileStepValidation,
  getRecommendedDraftTargets,
  getTargetStepValidation,
} from './lib/onboardingFlow';
import OnboardingStepFrame from './components/OnboardingStepFrame';
import AnimatedTextBlock from './components/AnimatedTextBlock';
import ChoiceCardGroup from './components/ChoiceCardGroup';
import NumericInputStep from './components/NumericInputStep';
import MacroStep from './components/MacroStep';
import MetabolismCard from './components/MetabolismCard';
import OnboardingReportCard from './components/OnboardingReportCard';
import TabTourOverlay from './components/TabTourOverlay';
import { formatGoalLabel } from '../../lib/utils/text';
import { formatValueWithUnit } from '../../lib/utils/format';
import { typography } from '../../styles/typography';
import {
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../components/ui/sharedFieldStyles';

const MACRO_SCREEN_CONTENT = Object.freeze({
  protein: {
    title: 'Based on your profile, your recommended protein is',
    body: 'Protein supports muscle retention, recovery, and satiety.',
    field: 'proteinG',
    modeField: 'proteinMode',
    label: 'protein',
  },
  carbs: {
    title: 'Your recommended carbs are',
    body: 'Carbohydrates support energy, training performance, and day-to-day sustainability.',
    field: 'carbsG',
    modeField: 'carbsMode',
    label: 'carbs',
  },
  fat: {
    title: 'Your recommended fats are',
    body: 'Fats support hormonal function and overall dietary balance.',
    field: 'fatG',
    modeField: 'fatMode',
    label: 'fat',
  },
});

export default function OnboardingFlowScreen() {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const activeTarget = useActiveTarget();
  const saveProfile = useSaveProfileAction();
  const completeOnboarding = useCompleteOnboardingAction();
  const saveTarget = useSaveTargetAction();
  const profileSaving = useProfileSaving();
  const targetSaving = useTargetSaving();
  const clearFeedback = useClearFeedbackAction();
  const resolveFeedback = useResolveFeedbackAction();
  const showFeedbackLoader = useShowFeedbackLoaderAction();

  const onboardingStep = useOnboardingStore((state) => state.onboardingStep);
  const onboardingDraftProfile = useOnboardingStore(
    (state) => state.onboardingDraftProfile
  );
  const onboardingDraftTargets = useOnboardingStore(
    (state) => state.onboardingDraftTargets
  );
  const hydrateDrafts = useOnboardingStore((state) => state.hydrateDrafts);
  const nextStep = useOnboardingStore((state) => state.nextOnboardingStep);
  const previousStep = useOnboardingStore((state) => state.previousOnboardingStep);
  const setStep = useOnboardingStore((state) => state.setOnboardingStep);
  const updateDraftProfile = useOnboardingStore(
    (state) => state.updateDraftProfile
  );
  const updateDraftTargets = useOnboardingStore(
    (state) => state.updateDraftTargets
  );
  const setCompletionMeta = useOnboardingStore(
    (state) => state.setOnboardingCompletionMeta
  );
  const setOnboardingReportLocal = useOnboardingStore(
    (state) => state.setOnboardingReportLocal
  );
  const resetOnboardingDraft = useOnboardingStore(
    (state) => state.resetOnboardingDraft
  );

  const [introReady, setIntroReady] = useState(false);
  const [tabTourIndex, setTabTourIndex] = useState(0);

  useEffect(() => {
    hydrateDrafts({
      profile: buildInitialProfileDraft(savedProfile, user),
      targets: buildInitialTargetDraft(activeTarget),
    });
    // hydrate only on initial mount with latest saved state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentStepKey = ONBOARDING_STEPS[onboardingStep] || ONBOARDING_STEPS[0];
  const derived = useMemo(
    () => getOnboardingDerived(onboardingDraftProfile),
    [onboardingDraftProfile]
  );
  const recommendedTargets = useMemo(
    () => getRecommendedDraftTargets(onboardingDraftProfile),
    [onboardingDraftProfile]
  );
  const macroBreakdown = useMemo(
    () => calculateMacroBreakdown(onboardingDraftTargets),
    [onboardingDraftTargets]
  );
  const evaluation = useMemo(
    () =>
      getEvaluationCopy({
        kcal: onboardingDraftTargets.kcal,
        tdee: derived.tdee,
        goal: onboardingDraftProfile.goal,
      }),
    [derived.tdee, onboardingDraftProfile.goal, onboardingDraftTargets.kcal]
  );
  const isBusy = profileSaving || targetSaving;

  useEffect(() => {
    if (!['intro_1', 'intro_2', 'intro_3', 'intro_4', 'intro_5', 'intro_6'].includes(currentStepKey)) {
      setIntroReady(true);
      return;
    }

    setIntroReady(false);
  }, [currentStepKey]);

  function goNext() {
    clearFeedback();

    const profileError = getProfileStepValidation(
      currentStepKey,
      onboardingDraftProfile
    );

    if (profileError) {
      resolveFeedback({ variant: 'error', message: profileError });
      return;
    }

    const targetError = getTargetStepValidation(
      currentStepKey,
      onboardingDraftTargets,
      onboardingDraftProfile
    );

    if (targetError) {
      resolveFeedback({ variant: 'error', message: targetError });
      return;
    }

    if (currentStepKey === 'macro_synthesis') {
      updateDraftTargets({ kcal: String(macroBreakdown.totalKcal || '') });
    }

    nextStep();
  }

  function goBack() {
    clearFeedback();
    if (currentStepKey === 'tab_tour') {
      if (tabTourIndex > 0) {
        setTabTourIndex((value) => Math.max(value - 1, 0));
        return;
      }
    }
    previousStep();
  }

  async function handleCompleteEntry() {
    clearFeedback();
    showFeedbackLoader('Saving your starting system...');

    try {
      const { profilePayload, targetPayload } = buildOnboardingPayloads(
        onboardingDraftProfile,
        onboardingDraftTargets
      );

      const savedProfileResult = await saveProfile(user?.uid, profilePayload);
      if (!savedProfileResult) {
        resolveFeedback({
          variant: 'error',
          message: 'Unable to save your profile information right now.',
        });
        return;
      }

      const savedTargetResult = await saveTarget(user?.uid, targetPayload);
      if (!savedTargetResult) {
        resolveFeedback({
          variant: 'error',
          message: 'Unable to save your daily targets right now.',
        });
        return;
      }

      const reportSnapshot = buildOnboardingReportSnapshot(
        onboardingDraftProfile,
        onboardingDraftTargets,
        derived
      );
      const savedReport = await saveOnboardingReport(user?.uid, reportSnapshot);
      setOnboardingReportLocal(savedReport);
      setCompletionMeta({
        reportRecordId: savedReport?.reportId || '',
        completedAt: savedReport?.createdAt || new Date().toISOString(),
      });

      const completed = await completeOnboarding(user?.uid, true, {
        onboardingReportRecordId: savedReport?.reportId || '',
        onboardingCompletedAt: savedReport?.createdAt || new Date().toISOString(),
      });

      if (!completed) {
        resolveFeedback({
          variant: 'error',
          message: 'Unable to complete setup right now.',
        });
        return;
      }

      resetOnboardingDraft();
      resolveFeedback({
        variant: 'success',
        message: 'Your starting profile is ready.',
      });
    } catch (error) {
      resolveFeedback({
        variant: 'error',
        message: 'Unable to finish onboarding right now.',
      });
    }
  }

  function renderIntroStep() {
    const frame = INTRO_FRAMES.find((item) => item.key === currentStepKey) || INTRO_FRAMES[0];

    return (
      <OnboardingStepFrame
        eyebrow="FitMacros"
        title=""
        description=""
        centerContent
        narrow
        primaryAction={{
          label: frame.buttonLabel,
          onClick: goNext,
          disabled: !introReady,
        }}
      >
        <AnimatedTextBlock
          lines={frame.lines}
          variant="pageTitle"
          lineVariant="pageDescription"
          align="center"
          onComplete={() => setIntroReady(true)}
          staggerMs={440}
        />
      </OnboardingStepFrame>
    );
  }

  function renderQuestionStep(config) {
    return (
      <OnboardingStepFrame
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        primaryAction={{ label: config.primaryLabel || 'Continue', onClick: config.onPrimary || goNext, disabled: config.primaryDisabled }}
        secondaryAction={config.showBack ? { label: 'Back', onClick: goBack } : null}
        tertiaryAction={config.tertiaryAction || null}
      >
        {config.children}
      </OnboardingStepFrame>
    );
  }

  switch (currentStepKey) {
    case 'intro_1':
    case 'intro_2':
    case 'intro_3':
    case 'intro_4':
    case 'intro_5':
    case 'intro_6':
      return <section style={shellStyle}>{renderIntroStep()}</section>;
    case 'name':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Setup',
            title: 'What should we call you?',
            description: '',
            showBack: true,
            primaryDisabled: !String(onboardingDraftProfile.name || '').trim(),
            children: (
              <div style={singleFieldWrapStyle}>
                <input
                  className={sharedTextEntryControlClassName}
                  style={nameInputStyle}
                  type="text"
                  value={onboardingDraftProfile.name}
                  onChange={(event) =>
                    updateDraftProfile({ name: event.target.value })
                  }
                  placeholder="Your first name"
                  autoFocus
                />
              </div>
            ),
          })}
        </section>
      );
    case 'why_data':
      return (
        <section style={shellStyle}>
          <OnboardingStepFrame
            eyebrow="Profile logic"
            title=""
            description=""
            primaryAction={{ label: 'Continue', onClick: goNext }}
            secondaryAction={{ label: 'Back', onClick: goBack }}
            narrow
          >
            <AnimatedTextBlock
              lines={[
                'To build your nutrition system, we need to understand your body.',
                'Your metabolism determines how much energy you burn.',
                'Your profile allows us to calculate that more accurately.',
              ]}
              variant="sectionTitle"
              lineVariant="body"
              staggerMs={520}
            />
          </OnboardingStepFrame>
        </section>
      );
    case 'gender':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Profile',
            title: 'What is your gender?',
            description: 'Used to improve baseline calculations.',
            showBack: true,
            children: (
              <ChoiceCardGroup
                options={SEX_CHOICES}
                value={onboardingDraftProfile.sex}
                onChange={(value) => updateDraftProfile({ sex: value })}
                columns={2}
              />
            ),
          })}
        </section>
      );
    case 'date_of_birth':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Profile',
            title: 'When is your date of birth?',
            showBack: true,
            primaryDisabled: !onboardingDraftProfile.dateOfBirth,
            children: (
              <NumericInputStep
                value={onboardingDraftProfile.dateOfBirth}
                onChange={(value) => updateDraftProfile({ dateOfBirth: value })}
                helper="Used to calculate your age more accurately."
                useDateField
              />
            ),
          })}
        </section>
      );
    case 'height':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Profile',
            title: 'What is your height?',
            showBack: true,
            primaryDisabled: !onboardingDraftProfile.heightCm,
            children: (
              <NumericInputStep
                value={onboardingDraftProfile.heightCm}
                onChange={(value) => updateDraftProfile({ heightCm: value })}
                unit="cm"
                helper="FitMacros uses your height for baseline energy calculations."
                autoFocus
              />
            ),
          })}
        </section>
      );
    case 'current_weight':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Profile',
            title: 'What is your current weight?',
            showBack: true,
            primaryDisabled: !onboardingDraftProfile.currentWeightKg,
            children: (
              <NumericInputStep
                value={onboardingDraftProfile.currentWeightKg}
                onChange={(value) =>
                  updateDraftProfile({ currentWeightKg: value })
                }
                unit="kg"
                helper="This becomes the starting weight in your onboarding record."
                autoFocus
              />
            ),
          })}
        </section>
      );
    case 'activity':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Profile',
            title: 'How active are you?',
            showBack: true,
            children: (
              <ChoiceCardGroup
                options={ACTIVITY_CHOICES}
                value={onboardingDraftProfile.activityLevel}
                onChange={(value) => updateDraftProfile({ activityLevel: value })}
              />
            ),
          })}
        </section>
      );
    case 'metabolism':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Baseline',
            title: 'Here is your baseline.',
            description: `Your body burns approximately ${formatValueWithUnit(derived.bmr, 'kcal')} at rest. With your activity level, your total daily burn is around ${formatValueWithUnit(derived.tdee, 'kcal')}.`,
            showBack: true,
            children: <MetabolismCard bmr={derived.bmr} tdee={derived.tdee} />,
          })}
        </section>
      );
    case 'goal':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Goal',
            title: 'What is your goal?',
            showBack: true,
            children: (
              <ChoiceCardGroup
                options={GOAL_CHOICES}
                value={onboardingDraftProfile.goal}
                onChange={(value) => updateDraftProfile({ goal: value })}
              />
            ),
          })}
        </section>
      );
    case 'target_weight':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Goal',
            title: 'What is your target weight?',
            description: 'This helps define your direction over time.',
            showBack: true,
            primaryDisabled: !onboardingDraftProfile.targetWeightKg,
            children: (
              <NumericInputStep
                value={onboardingDraftProfile.targetWeightKg}
                onChange={(value) => updateDraftProfile({ targetWeightKg: value })}
                unit="kg"
                autoFocus
              />
            ),
          })}
        </section>
      );
    case 'macro_intro':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Targets',
            title: 'Based on your profile, here is a structured starting point.',
            showBack: true,
            children: (
              <div style={macroIntroGridStyle}>
                {[
                  ['Protein', recommendedTargets.proteinG, 'g'],
                  ['Carbs', recommendedTargets.carbsG, 'g'],
                  ['Fat', recommendedTargets.fatG, 'g'],
                ].map(([label, value, unit]) => (
                  <Card key={label} variant="subtle" padding="14px" style={macroIntroCardStyle}>
                    <Text as="div" variant="statLabel">
                      {label}
                    </Text>
                    <Text as="div" variant="metricPrimary">
                      {formatValueWithUnit(value, unit)}
                    </Text>
                  </Card>
                ))}
              </div>
            ),
          })}
        </section>
      );
    case 'protein':
    case 'carbs':
    case 'fat': {
      const macroConfig = MACRO_SCREEN_CONTENT[currentStepKey.replace('fat', 'fat')];
      const field = macroConfig.field;
      const modeField = macroConfig.modeField;
      const recommendedValue = recommendedTargets[field];

      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Macro target',
            title: `${macroConfig.title} ${formatValueWithUnit(recommendedValue, 'g')}.`,
            description: 'You can use this recommendation or enter your own target.',
            showBack: true,
            children: (
              <MacroStep
                macroKey={macroConfig.label}
                value={onboardingDraftTargets[field]}
                recommendation={recommendedValue}
                mode={onboardingDraftTargets[modeField]}
                description={macroConfig.body}
                onUseRecommended={() =>
                  updateDraftTargets({
                    [field]: String(recommendedValue || ''),
                    [modeField]: 'recommended',
                  })
                }
                onCustomize={() =>
                  updateDraftTargets({
                    [field]: onboardingDraftTargets[field] || String(recommendedValue || ''),
                    [modeField]: 'custom',
                  })
                }
                onChange={(value) =>
                  updateDraftTargets({
                    [field]: value,
                    [modeField]: 'custom',
                  })
                }
              />
            ),
          })}
        </section>
      );
    }
    case 'macro_synthesis':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Calories',
            title: `Based on the values you selected, your estimated intake is ${formatValueWithUnit(macroBreakdown.totalKcal, 'kcal')} per day.`,
            showBack: true,
            children: (
              <Card variant="subtle" padding="16px" style={rowsCardStyle}>
                {[
                  ['Protein kcal', formatValueWithUnit(macroBreakdown.proteinKcal, 'kcal')],
                  ['Carbs kcal', formatValueWithUnit(macroBreakdown.carbsKcal, 'kcal')],
                  ['Fats kcal', formatValueWithUnit(macroBreakdown.fatKcal, 'kcal')],
                  ['Estimated total kcal', formatValueWithUnit(macroBreakdown.totalKcal, 'kcal')],
                ].map(([label, value]) => (
                  <div key={label} style={summaryRowStyle}>
                    <Text as="div" variant="helperSoft">{label}</Text>
                    <Text as="div" variant="bodyStrong">{value}</Text>
                  </div>
                ))}
              </Card>
            ),
          })}
        </section>
      );
    case 'calorie_target':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Calories',
            title: 'How much would you like to target daily?',
            showBack: true,
            primaryDisabled: !onboardingDraftTargets.kcal,
            tertiaryAction: {
              label: 'Use estimate',
              onClick: () =>
                updateDraftTargets({ kcal: String(macroBreakdown.totalKcal || '') }),
            },
            children: (
              <NumericInputStep
                value={onboardingDraftTargets.kcal || String(macroBreakdown.totalKcal || '')}
                onChange={(value) => updateDraftTargets({ kcal: value })}
                unit="kcal"
                helper="You can keep the estimate or define your own daily calorie target."
                autoFocus
              />
            ),
          })}
        </section>
      );
    case 'evaluation':
      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Evaluation',
            title: evaluation.primary,
            description: evaluation.secondary,
            showBack: true,
            primaryLabel: 'Review starting profile',
            children: (
              <Card variant="subtle" padding="16px" style={rowsCardStyle}>
                <Text as="div" variant="bodyStrong">{evaluation.comparison}</Text>
                {evaluation.caution ? (
                  <Text as="div" variant="helperSoft">{evaluation.caution}</Text>
                ) : null}
                <Text as="div" variant="helperSoft">
                  Goal: {formatGoalLabel(onboardingDraftProfile.goal)}
                </Text>
              </Card>
            ),
          })}
        </section>
      );
    case 'report': {
      const report = buildOnboardingReportSnapshot(
        onboardingDraftProfile,
        onboardingDraftTargets,
        derived
      );

      return (
        <section style={shellStyle}>
          {renderQuestionStep({
            eyebrow: 'Starting profile',
            title: 'This is your starting profile with FitMacros.',
            description:
              'It will remain available in your profile later as your onboarding record.',
            showBack: true,
            children: <OnboardingReportCard report={report} title="Starting profile with FitMacros" />,
          })}
        </section>
      );
    }
    case 'tab_tour':
      return (
        <section style={shellStyle}>
          <OnboardingStepFrame
            eyebrow="Orientation"
            title="Before you begin, here is how the core screens work."
            description="One short concept at a time so the app feels familiar before you enter it."
            primaryAction={{
              label: 'Continue',
              onClick: () => {
                if (tabTourIndex < TAB_TOUR_STEPS.length - 1) {
                  setTabTourIndex((value) => value + 1);
                  return;
                }
                goNext();
              },
            }}
            secondaryAction={{ label: 'Back', onClick: goBack }}
          >
            <TabTourOverlay
              step={TAB_TOUR_STEPS[tabTourIndex]}
              index={tabTourIndex}
              total={TAB_TOUR_STEPS.length}
              onNext={() => {
                if (tabTourIndex < TAB_TOUR_STEPS.length - 1) {
                  setTabTourIndex((value) => value + 1);
                  return;
                }
                goNext();
              }}
              onPrevious={() => setTabTourIndex((value) => Math.max(value - 1, 0))}
            />
          </OnboardingStepFrame>
        </section>
      );
    case 'entry':
      return (
        <section style={shellStyle}>
          <OnboardingStepFrame
            eyebrow="Ready"
            title="Your system is ready."
            description="You can now begin using FitMacros with your starting profile in place."
            primaryAction={{ label: 'Enter FitMacros', onClick: handleCompleteEntry, disabled: isBusy }}
            secondaryAction={{ label: 'Back', onClick: goBack, disabled: isBusy }}
            centerContent
            narrow
          >
            <Card variant="subtle" padding="16px" style={entryCardStyle}>
              <Text as="div" variant="bodyStrong">
                {String(onboardingDraftProfile.name || '').trim()
                  ? `${onboardingDraftProfile.name}, your baseline, target direction, and daily nutrition plan are prepared.`
                  : 'Your baseline, target direction, and daily nutrition plan are prepared.'}
              </Text>
              <Text as="div" variant="body">
                Starting plan: {formatGoalLabel(onboardingDraftProfile.goal)} · {formatValueWithUnit(onboardingDraftTargets.kcal, 'kcal')} · {formatValueWithUnit(onboardingDraftTargets.proteinG, 'g')} protein.
              </Text>
            </Card>
          </OnboardingStepFrame>
        </section>
      );
    default:
      return null;
  }
}

const shellStyle = {
  minHeight: 'max(100vh, var(--app-height))',
  background: 'var(--bg)',
  color: 'var(--text)',
  display: 'flex',
  justifyContent: 'center',
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
  overscrollBehaviorY: 'contain',
  touchAction: 'pan-y',
  padding:
    'max(24px, var(--safe-area-top)) max(16px, var(--safe-area-right)) max(calc(var(--keyboard-inset-height) + 20px), 32px, var(--safe-area-bottom)) max(16px, var(--safe-area-left))',
  boxSizing: 'border-box',
};

const nameInputStyle = {
  ...standardFormControlStyle,
  minHeight: 50,
  height: 50,
  width: '100%',
  borderRadius: 'var(--radius-lg)',
  padding: '0 14px',
  fontSize: 'var(--type-size-body-strong)',
};

const singleFieldWrapStyle = {
  width: '100%',
};

const macroIntroGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
  gap: 'var(--space-2)',
};

const macroIntroCardStyle = {
  display: 'grid',
  gap: 6,
};

const rowsCardStyle = {
  display: 'grid',
  gap: '10px',
};

const summaryRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
  paddingBottom: '10px',
  borderBottom: '1px solid var(--divider)',
};

const entryCardStyle = {
  display: 'grid',
  gap: '10px',
  width: '100%',
};
