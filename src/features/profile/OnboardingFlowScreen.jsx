import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Gauge,
  Sparkles,
} from 'lucide-react';

import Button from '../../components/ui/Button';
import { typography } from '../../styles/typography';
import { appTabs } from '../../app/navigation';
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
import { useUiStore } from '../../stores/uiStore';
import {
  useClearFeedbackAction,
  useResolveFeedbackAction,
  useShowFeedbackLoaderAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import {
  buildInfoForm,
  buildMacroForm,
  buildProfilePayload,
  buildTargetPayload,
  getProfileDerivedData,
} from './lib/profileForm';
import { activityOptions, sexOptions } from './lib/profileOptions';
import {
  formatActivityLevelLabel,
  formatGoalLabel,
  toTitleCase,
} from '../../lib/utils/text';
import { formatValueWithUnit } from '../../lib/utils/format';
import { saveInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';

const STORAGE_VERSION = 3;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const REEL_ITEM_HEIGHT = 42;

const INTRO_STEPS = [
  {
    key: 'intro-1',
    line: 'Most people do not struggle because of effort.',
  },
  {
    key: 'intro-2',
    line: 'They struggle because their nutrition lacks structure.',
  },
  {
    key: 'intro-3',
    line: 'fitmacros helps you build that structure once and repeat it daily.',
    ctaLabel: 'Start setup',
  },
];

const GOAL_OPTIONS = [
  { value: 'cut', label: 'Lose weight' },
  { value: 'maintain', label: 'Maintain weight' },
  { value: 'gain', label: 'Gain weight' },
];

const TAB_TOUR_STEPS = [
  {
    key: 'tab-today',
    tabKey: 'dashboard',
    title: 'Track your day here.',
    description: 'See today\'s intake and how it compares with your targets.',
  },
  {
    key: 'tab-history',
    tabKey: 'history',
    title: 'Review your past days here.',
    description: 'Use it to spot consistency and understand your recent pattern.',
  },
  {
    key: 'tab-quick-log',
    tabKey: 'quickLog',
    title: 'Log fast here.',
    description: 'Use it when you want speed without building a saved template first.',
  },
  {
    key: 'tab-insights',
    tabKey: 'insights',
    title: 'Read your trends here.',
    description: 'This is where adherence and pattern become easier to understand.',
  },
  {
    key: 'tab-more',
    tabKey: 'more',
    title: 'Open the rest of your system here.',
    description: 'Templates, profile, and deeper tools live here.',
  },
].map((step) => {
  const tab = appTabs.find((item) => item.key === step.tabKey);
  return {
    ...step,
    label: tab?.label || step.tabKey,
    icon: tab?.icon || Sparkles,
  };
});

function buildStorageKey(uid) {
  return `fitmacros:onboarding-draft:${uid || 'guest'}`;
}

function parseNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function roundToStep(value, step) {
  if (!step) return value;
  return Math.round(value / step) * step;
}

function buildPlanEvaluation(goal, tdee, kcal) {
  const delta = Math.round(parseNumber(kcal) - parseNumber(tdee));
  const band = 120;

  if (delta <= -band) {
    return {
      relation: 'below',
      alignment: 'fat loss',
      summary: 'Your intake sits below your daily burn.',
      detail: 'This supports a deficit and aligns with fat-loss progress.',
      caution:
        delta <= -700
          ? 'This target may be aggressive. A smaller deficit may be easier to sustain.'
          : '',
    };
  }

  if (delta >= band) {
    return {
      relation: 'above',
      alignment: 'gain',
      summary: 'Your intake sits above your daily burn.',
      detail: 'This supports a surplus and aligns with weight gain.',
      caution:
        goal === 'cut'
          ? 'This conflicts with a fat-loss goal. A lower target would align more closely.'
          : delta >= 800
            ? 'This surplus may be larger than needed. A smaller increase may be easier to sustain.'
            : '',
    };
  }

  return {
    relation: 'near',
    alignment: 'maintenance',
    summary: 'Your intake sits close to your daily burn.',
    detail: 'This aligns with maintenance and creates a stable baseline.',
    caution:
      goal === 'gain'
        ? 'If your goal is to gain, a modest increase above this level may fit better.'
        : goal === 'cut'
          ? 'If your goal is to lose weight, a modest reduction below this level may fit better.'
          : '',
  };
}

function getGoalStory(goal) {
  switch (goal) {
    case 'gain':
      return 'We will structure your nutrition around a sustainable surplus.';
    case 'cut':
      return 'We will structure your nutrition around a controlled deficit.';
    default:
      return 'We will structure your nutrition around consistency and stability.';
  }
}

function getMacroCopy(kind, recommendation) {
  switch (kind) {
    case 'protein':
      return {
        title: 'Protein target',
        description: `Recommended starting point: ${formatValueWithUnit(recommendation, 'g')}. Protein supports recovery, satiety, and muscle retention.`,
      };
    case 'carbs':
      return {
        title: 'Carbohydrate target',
        description: `Recommended starting point: ${formatValueWithUnit(recommendation, 'g')}. Carbs support energy and training performance.`,
      };
    default:
      return {
        title: 'Fat target',
        description: `Recommended starting point: ${formatValueWithUnit(recommendation, 'g')}. Fats support hormonal and dietary balance.`,
      };
  }
}

function getDaysInMonth(monthIndex, year) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function safeDateParts(dateString) {
  const today = new Date();
  const fallback = {
    year: today.getFullYear() - 25,
    monthIndex: 0,
    day: 1,
  };

  if (!dateString) {
    return fallback;
  }

  const [yearRaw, monthRaw, dayRaw] = String(dateString).split('-');
  const year = parseNumber(yearRaw, fallback.year);
  const monthIndex = clampNumber(parseNumber(monthRaw, 1) - 1, 0, 11);
  const maxDay = getDaysInMonth(monthIndex, year);
  const day = clampNumber(parseNumber(dayRaw, 1), 1, maxDay);
  return { year, monthIndex, day };
}

function buildIsoDate(year, monthIndex, day) {
  const safeMonth = String(monthIndex + 1).padStart(2, '0');
  const safeDay = String(day).padStart(2, '0');
  return `${year}-${safeMonth}-${safeDay}`;
}

function getYears() {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear - 80; year <= currentYear - 10; year += 1) {
    years.push(year);
  }
  return years.reverse();
}

function getSliderConfig(stepKey, infoForm, derived, estimatedKcal) {
  switch (stepKey) {
    case 'heightCm':
      return {
        min: 130,
        max: 220,
        step: 1,
        center: clampNumber(parseNumber(infoForm.heightCm, 170), 130, 220),
        suffix: 'cm',
      };
    case 'currentWeightKg':
      return {
        min: 35,
        max: 200,
        step: 1,
        center: clampNumber(parseNumber(infoForm.currentWeightKg, 70), 35, 200),
        suffix: 'kg',
      };
    case 'targetWeightKg':
      return {
        min: 35,
        max: 200,
        step: 1,
        center: clampNumber(parseNumber(infoForm.currentWeightKg || infoForm.targetWeightKg, 70), 35, 200),
        suffix: 'kg',
      };
    case 'calorie-target':
      return {
        min: 1200,
        max: 4500,
        step: 10,
        center: clampNumber(parseNumber(estimatedKcal || derived.tdee || 2200, 2200), 1200, 4500),
        suffix: 'kcal',
      };
    default:
      return {
        min: 0,
        max: 100,
        step: 1,
        center: 50,
        suffix: '',
      };
  }
}

function getMacroSliderConfig(kind, recommendation) {
  const center = clampNumber(parseNumber(recommendation, 0), 25, 420);
  switch (kind) {
    case 'protein':
      return { min: Math.max(60, center - 80), max: Math.min(320, center + 80), step: 1, center, suffix: 'g' };
    case 'carbs':
      return { min: Math.max(60, center - 120), max: Math.min(500, center + 120), step: 1, center, suffix: 'g' };
    default:
      return { min: Math.max(30, center - 45), max: Math.min(160, center + 45), step: 1, center, suffix: 'g' };
  }
}

export default function OnboardingFlowScreen() {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const activeTarget = useActiveTarget();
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
  const [macroForm, setMacroForm] = useState(() => buildMacroForm(activeTarget));
  const [calorieTarget, setCalorieTarget] = useState(() => String(activeTarget?.kcal || ''));
  const [saving, setSaving] = useState(false);
  const [introReady, setIntroReady] = useState(false);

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
    } catch (_error) {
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
  const estimatedKcal =
    parseNumber(macroForm.proteinG) * 4 + parseNumber(macroForm.carbsG) * 4 + parseNumber(macroForm.fatG) * 9;
  const evaluation = useMemo(
    () => buildPlanEvaluation(infoForm.goal, derived.tdee, calorieTarget || estimatedKcal),
    [infoForm.goal, derived.tdee, calorieTarget, estimatedKcal]
  );
  const isBusy = saving || profileSaving || targetSaving;

  const steps = useMemo(
    () => [
      ...INTRO_STEPS.map((step) => ({ ...step, kind: 'intro' })),
      { key: 'name', kind: 'name' },
      { key: 'why-data', kind: 'explanation' },
      { key: 'gender', kind: 'reel' },
      { key: 'dateOfBirth', kind: 'date-reel' },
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
      ...TAB_TOUR_STEPS.map((step) => ({ ...step, kind: 'tab-tour' })),
      { key: 'entry', kind: 'entry' },
    ],
    []
  );

  const activeStep = steps[currentStepIndex];
  const functionalStepIndex = Math.max(currentStepIndex - INTRO_STEPS.length + 1, 1);
  const functionalStepsTotal = steps.length - INTRO_STEPS.length;

  useEffect(() => {
    setIntroReady(false);
    if (!activeStep || activeStep.kind !== 'intro') {
      setIntroReady(true);
      return;
    }
    const timeoutId = window.setTimeout(() => {
      setIntroReady(true);
    }, activeStep.key === 'intro-3' ? 850 : 600);
    return () => window.clearTimeout(timeoutId);
  }, [activeStep]);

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
    showFeedbackLoader({ message: 'Saving your starting system...' });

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
      } catch (_recordError) {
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

  return (
    <div style={shellStyle}>
      <div style={ambientGlowStyle} />
      <div style={frameWrapStyle}>
        <div style={headerStripStyle}>
          <div style={brandCopyStyle}>
            <div style={brandEyebrowStyle}>fitmacros</div>
            {activeStep?.kind !== 'intro' ? (
              <div style={progressLabelStyle}>Step {functionalStepIndex} of {functionalStepsTotal}</div>
            ) : (
              <div style={progressLabelStyle}>Set up your starting system</div>
            )}
          </div>

          {activeStep?.kind !== 'intro' ? (
            <div style={progressWrapStyle} aria-hidden="true">
              <div style={progressTrackStyle}>
                <div
                  style={{
                    ...progressFillStyle,
                    width: `${(functionalStepIndex / functionalStepsTotal) * 100}%`,
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>

        <div style={stageStyle}>
          <div style={frameBodyStyle}>
            {renderStepContent({
              activeStep,
              introReady,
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
            })}
          </div>

          <div style={actionRailStyle}>
            <div style={actionRailLeftStyle}>
              {currentStepIndex > 0 ? (
                <Button variant="ghost" onClick={handleBack} disabled={isBusy} style={ghostBackButtonStyle}>
                  <ArrowLeft size={14} strokeWidth={2.1} />
                  Back
                </Button>
              ) : (
                <span style={actionSpacerStyle} />
              )}
            </div>

            <div style={actionRailRightStyle}>
              {activeStep?.key === 'entry' ? (
                <Button variant="secondary" onClick={handleFinishOnboarding} disabled={isBusy}>
                  Enter fitmacros
                  <ArrowRight size={14} strokeWidth={2.1} />
                </Button>
              ) : (
                <Button
                  variant={activeStep?.kind === 'intro' ? 'premium' : 'secondary'}
                  onClick={handleNext}
                  disabled={isBusy || !introReady}
                >
                  {activeStep?.ctaLabel || 'Continue'}
                  <ArrowRight size={14} strokeWidth={2.1} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderStepContent(props) {
  const { activeStep } = props;

  switch (activeStep?.key) {
    case 'intro-1':
    case 'intro-2':
    case 'intro-3':
      return <IntroStep {...props} />;
    case 'name':
      return <NameStep {...props} />;
    case 'why-data':
      return <WhyDataStep />;
    case 'gender':
      return (
        <ReelChoiceStep
          {...props}
          title="What is your gender?"
          helper="Used to improve baseline calculations."
          fieldKey="sex"
          options={sexOptions}
        />
      );
    case 'dateOfBirth':
      return <DateReelStep {...props} />;
    case 'heightCm':
      return (
        <SliderQuestionStep
          {...props}
          title="What is your height?"
          helper="We use this to tighten your metabolic baseline."
          fieldKey="heightCm"
        />
      );
    case 'currentWeightKg':
      return (
        <SliderQuestionStep
          {...props}
          title="What is your current weight?"
          helper="This becomes the starting point of your onboarding record."
          fieldKey="currentWeightKg"
        />
      );
    case 'activityLevel':
      return (
        <ReelChoiceStep
          {...props}
          title="How active are you?"
          helper="This changes your estimated daily burn."
          fieldKey="activityLevel"
          options={activityOptions.map((option) => ({ value: option.value, label: option.label }))}
        />
      );
    case 'metabolism':
      return <MetabolismStep {...props} />;
    case 'goal':
      return (
        <ReelChoiceStep
          {...props}
          title="What is your goal?"
          helper={getGoalStory(props.infoForm.goal)}
          fieldKey="goal"
          options={GOAL_OPTIONS}
        />
      );
    case 'targetWeightKg':
      return (
        <SliderQuestionStep
          {...props}
          title="What is your target weight?"
          helper="This defines the direction you want to move toward over time."
          fieldKey="targetWeightKg"
        />
      );
    case 'macro-intro':
      return <MacroIntroStep {...props} />;
    case 'protein':
    case 'carbs':
    case 'fat':
      return <MacroSliderStep {...props} macroKey={activeStep.key} />;
    case 'calorie-synthesis':
      return <CalorieSynthesisStep {...props} />;
    case 'calorie-target':
      return (
        <SliderQuestionStep
          {...props}
          title="How much would you like to target daily?"
          helper={`Centered on your estimate of ${formatValueWithUnit(props.estimatedKcal, 'kcal')}. Keep it or adjust it.`}
          fieldKey="calorie-target"
        />
      );
    case 'plan-evaluation':
      return <PlanEvaluationStep {...props} />;
    case 'starting-profile':
      return <StartingProfileStep {...props} />;
    case 'tab-today':
    case 'tab-history':
    case 'tab-quick-log':
    case 'tab-insights':
    case 'tab-more':
      return <TabTourStep {...props} />;
    case 'entry':
      return <EntryStep />;
    default:
      return null;
  }
}

function IntroStep({ activeStep }) {
  return (
    <div style={introWrapStyle}>
      <div style={introSingleWrapStyle}>
        <div style={introEyebrowStyle}>fitmacros</div>
        <div style={introHeadlineStyle}>{activeStep.line}</div>
      </div>
    </div>
  );
}

function NameStep({ name, setName }) {
  return (
    <QuestionFrame
      eyebrow="Profile"
      title="What should we call you?"
      description="A simple name cue keeps the setup personal without turning this into a form."
    >
      <div style={nameInputShellStyle}>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter your first name"
          autoFocus
          style={nameInputStyle}
        />
      </div>
    </QuestionFrame>
  );
}

function WhyDataStep() {
  return (
    <QuestionFrame
      eyebrow="Profile"
      title="Why these questions matter"
      description="Your body data helps fitmacros estimate a baseline before targets are set."
    >
      <div style={storyGridStyle}>
        <InfoChip title="Metabolism" body="Your profile helps estimate daily energy use." />
        <InfoChip title="Targets" body="Your baseline guides calories and macros." />
        <InfoChip title="Consistency" body="A better starting point reduces guesswork later." />
      </div>
    </QuestionFrame>
  );
}

function ReelChoiceStep({ title, helper, fieldKey, options, infoForm, updateInfoField }) {
  return (
    <QuestionFrame eyebrow="Profile" title={title} description={helper}>
      <CenteredReel
        options={options}
        value={infoForm[fieldKey]}
        onChange={(value) => updateInfoField(fieldKey, value)}
      />
    </QuestionFrame>
  );
}

function DateReelStep({ infoForm, updateInfoField }) {
  const parts = safeDateParts(infoForm.dateOfBirth);
  const years = getYears();
  const days = Array.from({ length: getDaysInMonth(parts.monthIndex, parts.year) }, (_, index) => index + 1);

  function updateDate(nextParts) {
    const monthDays = getDaysInMonth(nextParts.monthIndex, nextParts.year);
    const safeDay = clampNumber(nextParts.day, 1, monthDays);
    updateInfoField('dateOfBirth', buildIsoDate(nextParts.year, nextParts.monthIndex, safeDay));
  }

  return (
    <QuestionFrame
      eyebrow="Profile"
      title="When is your date of birth?"
      description="Age shapes the baseline. The math stays in the background."
    >
      <div style={dateReelsStyle}>
        <div style={dateColumnStyle}>
          <div style={dateColumnLabelStyle}>Day</div>
          <CenteredReel
            options={days.map((value) => ({ value, label: String(value).padStart(2, '0') }))}
            value={parts.day}
            onChange={(value) => updateDate({ ...parts, day: parseNumber(value, parts.day) })}
            width="100%"
          />
        </div>
        <div style={dateColumnStyle}>
          <div style={dateColumnLabelStyle}>Month</div>
          <CenteredReel
            options={MONTHS.map((label, index) => ({ value: index, label }))}
            value={parts.monthIndex}
            onChange={(value) => updateDate({ ...parts, monthIndex: parseNumber(value, parts.monthIndex) })}
            width="100%"
          />
        </div>
        <div style={dateColumnStyle}>
          <div style={dateColumnLabelStyle}>Year</div>
          <CenteredReel
            options={years.map((year) => ({ value: year, label: String(year) }))}
            value={parts.year}
            onChange={(value) => updateDate({ ...parts, year: parseNumber(value, parts.year) })}
            width="100%"
          />
        </div>
      </div>
    </QuestionFrame>
  );
}

function SliderQuestionStep({
  title,
  helper,
  fieldKey,
  infoForm,
  updateInfoField,
  derived,
  estimatedKcal,
  calorieTarget,
  setCalorieTarget,
}) {
  const sliderConfig = getSliderConfig(fieldKey, infoForm, derived, estimatedKcal);
  const value =
    fieldKey === 'calorie-target'
      ? parseNumber(calorieTarget || sliderConfig.center, sliderConfig.center)
      : parseNumber(infoForm[fieldKey] || sliderConfig.center, sliderConfig.center);

  return (
    <QuestionFrame eyebrow="Profile" title={title} description={helper}>
      <PrecisionSlider
        min={sliderConfig.min}
        max={sliderConfig.max}
        step={sliderConfig.step}
        center={sliderConfig.center}
        value={value}
        suffix={sliderConfig.suffix}
        onChange={(nextValue) => {
          if (fieldKey === 'calorie-target') {
            setCalorieTarget(String(nextValue));
            return;
          }
          updateInfoField(fieldKey, String(nextValue));
        }}
      />
    </QuestionFrame>
  );
}

function MetabolismStep({ derived }) {
  return (
    <QuestionFrame
      eyebrow="Baseline"
      title="Here is your baseline"
      description="fitmacros turns your profile into a working estimate before targets are set."
    >
      <div style={metricRailStyle}>
        <MetricOrb
          icon={Gauge}
          label="BMR"
          value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : '—'}
          helper="Estimated burn at rest."
        />
        <MetricOrb
          icon={Sparkles}
          label="TDEE"
          value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—'}
          helper="Estimated daily burn with activity."
        />
      </div>
    </QuestionFrame>
  );
}

function MacroIntroStep({ derived }) {
  return (
    <QuestionFrame
      eyebrow="Targets"
      title="Here is a structured starting point"
      description="These recommendations are centered defaults. Adjust only if you want tighter control."
    >
      <div style={macroIntroRailStyle}>
        <MacroMiniStat label="Protein" value={formatValueWithUnit(derived.recommendations.proteinG, 'g')} />
        <MacroMiniStat label="Carbs" value={formatValueWithUnit(derived.recommendations.carbsG, 'g')} />
        <MacroMiniStat label="Fats" value={formatValueWithUnit(derived.recommendations.fatG, 'g')} />
      </div>
    </QuestionFrame>
  );
}

function MacroSliderStep({ macroKey, derived, macroForm, updateMacroField }) {
  const configMap = {
    protein: { field: 'proteinG', recommendation: derived.recommendations.proteinG },
    carbs: { field: 'carbsG', recommendation: derived.recommendations.carbsG },
    fat: { field: 'fatG', recommendation: derived.recommendations.fatG },
  };
  const config = configMap[macroKey];
  const copy = getMacroCopy(macroKey, config.recommendation);
  const sliderConfig = getMacroSliderConfig(macroKey, config.recommendation);
  const value = parseNumber(macroForm[config.field] || sliderConfig.center, sliderConfig.center);

  return (
    <QuestionFrame eyebrow="Targets" title={copy.title} description={copy.description}>
      <PrecisionSlider
        min={sliderConfig.min}
        max={sliderConfig.max}
        step={sliderConfig.step}
        center={sliderConfig.center}
        value={value}
        suffix={sliderConfig.suffix}
        onChange={(nextValue) => updateMacroField(config.field, String(nextValue))}
      />
    </QuestionFrame>
  );
}

function CalorieSynthesisStep({ macroForm, estimatedKcal }) {
  const proteinKcal = parseNumber(macroForm.proteinG) * 4;
  const carbsKcal = parseNumber(macroForm.carbsG) * 4;
  const fatKcal = parseNumber(macroForm.fatG) * 9;

  return (
    <QuestionFrame
      eyebrow="Calories"
      title={`Estimated intake: ${formatValueWithUnit(estimatedKcal, 'kcal')} per day`}
      description="This keeps the math visible before you set the final calorie target."
    >
      <div style={synthesisListStyle}>
        <SynthesisRow label="Protein" value={formatValueWithUnit(proteinKcal, 'kcal')} />
        <SynthesisRow label="Carbs" value={formatValueWithUnit(carbsKcal, 'kcal')} />
        <SynthesisRow label="Fats" value={formatValueWithUnit(fatKcal, 'kcal')} />
        <SynthesisRow label="Estimated total" value={formatValueWithUnit(estimatedKcal, 'kcal')} strong />
      </div>
    </QuestionFrame>
  );
}

function PlanEvaluationStep({ evaluation, derived, calorieTarget }) {
  return (
    <QuestionFrame eyebrow="Evaluation" title={evaluation.summary} description={evaluation.detail}>
      <div style={evaluationShellStyle}>
        <div style={evaluationStatsStyle}>
          <EvalStat label="Daily burn" value={formatValueWithUnit(derived.tdee, 'kcal')} />
          <EvalStat label="Chosen intake" value={formatValueWithUnit(calorieTarget, 'kcal')} />
          <EvalStat label="Plan alignment" value={toTitleCase(evaluation.alignment)} />
        </div>
        {evaluation.caution ? <div style={cautionCopyStyle}>{evaluation.caution}</div> : null}
      </div>
    </QuestionFrame>
  );
}

function StartingProfileStep({ name, infoForm, derived, macroForm, calorieTarget }) {
  const stats = [
    ['Starting weight', formatValueWithUnit(infoForm.currentWeightKg, 'kg')],
    ['Target weight', formatValueWithUnit(infoForm.targetWeightKg, 'kg')],
    ['Goal', formatGoalLabel(infoForm.goal)],
    ['Activity', formatActivityLevelLabel(infoForm.activityLevel)],
    ['BMR', formatValueWithUnit(derived.bmr, 'kcal')],
    ['TDEE', formatValueWithUnit(derived.tdee, 'kcal')],
    ['Protein', formatValueWithUnit(macroForm.proteinG, 'g')],
    ['Carbs', formatValueWithUnit(macroForm.carbsG, 'g')],
    ['Fats', formatValueWithUnit(macroForm.fatG, 'g')],
    ['Calories', formatValueWithUnit(calorieTarget, 'kcal')],
  ];

  return (
    <QuestionFrame
      eyebrow="Report"
      title="This is your starting profile"
      description="It remains available later in profile as your onboarding baseline."
    >
      <div style={reportShellStyle}>
        <div style={reportTitleStyle}>{name ? `${name}'s starting profile` : 'Starting profile'}</div>
        <div style={reportSubtitleStyle}>Saved as your immutable onboarding baseline</div>
        <div style={reportGridStyle}>
          {stats.map(([label, value]) => (
            <div key={label} style={reportCellStyle}>
              <div style={reportLabelStyle}>{label}</div>
              <div style={reportValueStyle}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </QuestionFrame>
  );
}

function TabTourStep({ activeStep }) {
  const Icon = activeStep.icon;
  return (
    <QuestionFrame
      eyebrow="Orientation"
      title={activeStep.title}
      description={activeStep.description}
    >
      <div style={tourStageStyle}>
        <div style={tourIconHaloStyle}>
          <Icon size={22} strokeWidth={2.1} />
        </div>
        <div style={tourLabelStyle}>{activeStep.label}</div>
      </div>
    </QuestionFrame>
  );
}

function EntryStep() {
  return (
    <QuestionFrame
      eyebrow="Ready"
      title="Your system is ready"
      description="You can now begin using fitmacros with your starting profile in place."
    >
      <div style={entryListStyle}>
        <div style={entryItemStyle}>Your baseline is saved.</div>
        <div style={entryItemStyle}>Your targets are aligned.</div>
        <div style={entryItemStyle}>Your onboarding report remains available in Profile later.</div>
      </div>
    </QuestionFrame>
  );
}

function QuestionFrame({ eyebrow, title, description, children }) {
  return (
    <div style={questionFrameStyle}>
      <div style={questionCopyStyle}>
        <div style={questionEyebrowStyle}>{eyebrow}</div>
        <div style={questionTitleStyle}>{title}</div>
        {description ? <div style={questionDescriptionStyle}>{description}</div> : null}
      </div>
      <div style={questionContentStyle}>{children}</div>
    </div>
  );
}

function CenteredReel({ options, value, onChange, width = 220 }) {
  const selectedIndex = Math.max(
    options.findIndex((option) => String(option.value) === String(value)),
    0
  );
  const touchRef = useRef({ startY: 0, locked: false });

  function moveSelection(direction) {
    const nextIndex = clampNumber(selectedIndex + direction, 0, options.length - 1);
    onChange(options[nextIndex].value);
  }

  const visibleItems = [-2, -1, 0, 1, 2].map((offset) => {
    const index = selectedIndex + offset;
    const option = options[index];
    return {
      option,
      offset,
      index,
      isMissing: !option,
    };
  });

  return (
    <div
      style={{ ...reelShellStyle, width }}
      onWheel={(event) => {
        event.preventDefault();
        moveSelection(event.deltaY > 0 ? 1 : -1);
      }}
      onTouchStart={(event) => {
        touchRef.current = {
          startY: event.touches[0]?.clientY || 0,
          locked: false,
        };
      }}
      onTouchMove={(event) => {
        const currentY = event.touches[0]?.clientY || 0;
        const deltaY = touchRef.current.startY - currentY;
        if (Math.abs(deltaY) < 14 || touchRef.current.locked) return;
        moveSelection(deltaY > 0 ? 1 : -1);
        touchRef.current = { startY: currentY, locked: true };
      }}
      onTouchEnd={() => {
        touchRef.current = { startY: 0, locked: false };
      }}
      role="listbox"
      aria-activedescendant={`reel-option-${selectedIndex}`}
    >
      <div style={reelBandStyle} />
      {visibleItems.map(({ option, offset, index, isMissing }) => {
        if (isMissing) {
          return <div key={`empty-${offset}`} style={{ ...reelGhostItemStyle, transform: `translateY(${offset * REEL_ITEM_HEIGHT}px)` }} />;
        }
        const isActive = offset === 0;
        const scale = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.92 : 0.82;
        const opacity = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.46 : 0.16;
        return (
          <button
            key={`${option.value}-${index}`}
            id={`reel-option-${index}`}
            type="button"
            style={{
              ...reelItemStyle,
              transform: `translateY(${offset * REEL_ITEM_HEIGHT}px) scale(${scale})`,
              opacity,
              fontWeight: isActive ? 650 : 500,
            }}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function PrecisionSlider({ min, max, step, center, value, suffix, onChange }) {
  const safeValue = clampNumber(parseNumber(value, center), min, max);
  const [draftValue, setDraftValue] = useState(String(safeValue));

  useEffect(() => {
    setDraftValue(String(safeValue));
  }, [safeValue]);

  const percentage = ((safeValue - min) / (max - min)) * 100;
  const centerPercentage = ((center - min) / (max - min)) * 100;

  function commitDraft(nextRawValue) {
    const numeric = clampNumber(roundToStep(parseNumber(nextRawValue, center), step), min, max);
    onChange(numeric);
    setDraftValue(String(numeric));
  }

  return (
    <div style={sliderShellStyle}>
      <div style={sliderValueWrapStyle}>
        <input
          inputMode="numeric"
          value={draftValue}
          onChange={(event) => setDraftValue(event.target.value.replace(/[^\d.\-]/g, ''))}
          onBlur={() => commitDraft(draftValue)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur();
            }
          }}
          style={sliderValueInputStyle}
          aria-label={`Adjust ${suffix || 'value'}`}
        />
        <span style={sliderValueSuffixStyle}>{suffix}</span>
      </div>

      <div style={sliderTrackShellStyle}>
        <div style={sliderTrackBackgroundStyle} />
        <div style={{ ...sliderTrackFillStyle, width: `${percentage}%` }} />
        <div style={{ ...sliderCenterMarkerStyle, left: `${centerPercentage}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={safeValue}
          onChange={(event) => onChange(parseNumber(event.target.value, center))}
          style={sliderInputStyle}
        />
      </div>

      <div style={sliderTicksStyle}>
        <div style={sliderTickItemStyle}>
          <div style={sliderTickTopStyle}>Min</div>
          <div style={sliderTickLabelStyle}>{formatValueWithUnit(min, suffix)}</div>
        </div>
        <div style={{ ...sliderTickItemStyle, alignItems: 'center' }}>
          <div style={sliderTickTopStyle}>Recommended</div>
          <div style={sliderTickLabelStyle}>{formatValueWithUnit(center, suffix)}</div>
        </div>
        <div style={{ ...sliderTickItemStyle, alignItems: 'flex-end' }}>
          <div style={sliderTickTopStyle}>Max</div>
          <div style={sliderTickLabelStyle}>{formatValueWithUnit(max, suffix)}</div>
        </div>
      </div>
    </div>
  );
}

function MetricOrb({ icon: Icon, label, value, helper }) {
  return (
    <div style={metricOrbStyle}>
      <div style={metricIconWrapStyle}><Icon size={16} strokeWidth={2.1} /></div>
      <div style={metricLabelStyle}>{label}</div>
      <div style={metricValueStyle}>{value}</div>
      <div style={metricHelperStyle}>{helper}</div>
    </div>
  );
}

function MacroMiniStat({ label, value }) {
  return (
    <div style={macroMiniStatStyle}>
      <div style={reportLabelStyle}>{label}</div>
      <div style={reportValueStyle}>{value}</div>
    </div>
  );
}

function SynthesisRow({ label, value, strong = false }) {
  return (
    <div style={synthesisRowStyle}>
      <div style={reportLabelStyle}>{label}</div>
      <div style={strong ? synthesisStrongValueStyle : reportValueStyle}>{value}</div>
    </div>
  );
}

function EvalStat({ label, value }) {
  return (
    <div style={evalStatStyle}>
      <div style={reportLabelStyle}>{label}</div>
      <div style={reportValueStyle}>{value}</div>
    </div>
  );
}

function InfoChip({ title, body }) {
  return (
    <div style={infoChipStyle}>
      <div style={questionEyebrowStyle}>{title}</div>
      <div style={infoChipBodyStyle}>{body}</div>
    </div>
  );
}

const shellStyle = {
  minHeight: 'max(100vh, var(--app-height))',
  padding:
    'max(18px, var(--safe-area-top)) max(16px, var(--safe-area-right)) max(calc(var(--keyboard-inset-height) + 14px), 18px, var(--safe-area-bottom)) max(16px, var(--safe-area-left))',
  background:
    'radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--accent) 9%, transparent) 0%, transparent 32%), var(--bg)',
  color: 'var(--text)',
  boxSizing: 'border-box',
  position: 'relative',
  overflow: 'hidden',
};

const ambientGlowStyle = {
  position: 'absolute',
  inset: '2% auto auto 50%',
  width: 420,
  height: 420,
  transform: 'translateX(-50%)',
  borderRadius: '50%',
  background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 10%, transparent) 0%, transparent 72%)',
  pointerEvents: 'none',
};

const frameWrapStyle = {
  width: '100%',
  maxWidth: 760,
  minHeight: 'calc(max(100vh, var(--app-height)) - 36px - var(--keyboard-inset-height))',
  margin: '0 auto',
  display: 'grid',
  gridTemplateRows: 'auto 1fr',
  gap: '14px',
  position: 'relative',
  zIndex: 1,
};

const headerStripStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
};

const brandCopyStyle = { display: 'grid', gap: 2 };
const brandEyebrowStyle = { ...typography.eyebrow, fontSize: '0.68rem' };
const progressWrapStyle = { width: 'min(170px, 34vw)' };
const progressLabelStyle = { ...typography.helperSoft, fontSize: '0.72rem' };
const progressTrackStyle = {
  width: '100%',
  height: 4,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--surface-alt) 92%, transparent)',
  overflow: 'hidden',
};
const progressFillStyle = {
  height: '100%',
  borderRadius: 999,
  background: 'var(--accent)',
  transition: 'width 220ms ease',
};

const stageStyle = {
  minHeight: 0,
  display: 'grid',
  gridTemplateRows: '1fr auto',
};

const frameBodyStyle = {
  minHeight: 0,
  display: 'grid',
  alignItems: 'center',
  justifyItems: 'center',
  padding: 'clamp(8px, 2vh, 16px) 0',
};

const actionRailStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  paddingTop: '8px',
};
const actionRailLeftStyle = { display: 'flex', alignItems: 'center', gap: 12, minWidth: 84 };
const actionRailRightStyle = { display: 'flex', alignItems: 'center', gap: 12 };
const ghostBackButtonStyle = { paddingLeft: 0, minHeight: 34 };
const actionSpacerStyle = { display: 'block', width: 1, height: 34 };

const questionFrameStyle = {
  width: '100%',
  maxWidth: 700,
  display: 'grid',
  gap: 22,
  alignItems: 'center',
  justifyItems: 'center',
  textAlign: 'center',
};
const questionCopyStyle = { display: 'grid', gap: 8, maxWidth: 580, justifyItems: 'center' };
const questionEyebrowStyle = { ...typography.eyebrow, fontSize: '0.7rem' };
const questionTitleStyle = {
  ...typography.pageTitle,
  maxWidth: 620,
  fontSize: 'clamp(1.5rem, 2.4vw, 2rem)',
  lineHeight: 1.08,
  letterSpacing: '-0.03em',
};
const questionDescriptionStyle = {
  ...typography.body,
  maxWidth: 560,
  fontSize: '0.95rem',
  lineHeight: 1.45,
  color: 'var(--text-soft)',
};
const questionContentStyle = { display: 'grid', gap: 16, width: '100%', justifyItems: 'center' };

const introWrapStyle = { minHeight: 'min(54vh, 360px)', display: 'grid', placeItems: 'center' };
const introSingleWrapStyle = { display: 'grid', gap: 10, textAlign: 'center', maxWidth: 520 };
const introEyebrowStyle = { ...typography.eyebrow, fontSize: '0.68rem', justifySelf: 'center' };
const introHeadlineStyle = {
  ...typography.pageTitle,
  fontSize: 'clamp(1.8rem, 3.7vw, 2.7rem)',
  lineHeight: 1.05,
  letterSpacing: '-0.04em',
};

const nameInputShellStyle = {
  width: 'min(100%, 360px)',
  padding: '4px',
  borderRadius: 22,
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 96%, transparent), color-mix(in srgb, var(--surface) 92%, transparent))',
  border: '1px solid color-mix(in srgb, var(--border-strong) 54%, transparent)',
  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.18)',
};
const nameInputStyle = {
  width: '100%',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  color: 'var(--text)',
  fontSize: '1rem',
  fontWeight: 600,
  letterSpacing: '-0.02em',
  padding: '14px 16px',
  textAlign: 'center',
};

const storyGridStyle = {
  width: '100%',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: 10,
};
const infoChipStyle = {
  display: 'grid',
  gap: 8,
  padding: '14px 14px',
  textAlign: 'left',
  borderRadius: 18,
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
  border: '1px solid color-mix(in srgb, var(--border-strong) 54%, transparent)',
};
const infoChipBodyStyle = { ...typography.body, fontSize: '0.9rem', color: 'var(--text-soft)' };

const reelShellStyle = {
  position: 'relative',
  height: 190,
  margin: '0 auto',
  overflow: 'hidden',
  display: 'grid',
  placeItems: 'center',
  userSelect: 'none',
  touchAction: 'pan-y',
};
const reelBandStyle = {
  position: 'absolute',
  left: 0,
  right: 0,
  top: '50%',
  height: 44,
  transform: 'translateY(-50%)',
  borderRadius: 16,
  border: '1px solid color-mix(in srgb, var(--border-strong) 56%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 92%, transparent), color-mix(in srgb, var(--surface) 88%, transparent))',
  boxShadow: '0 8px 28px rgba(0, 0, 0, 0.16)',
};
const reelItemStyle = {
  position: 'absolute',
  left: 0,
  right: 0,
  margin: '0 auto',
  width: '100%',
  border: 'none',
  background: 'transparent',
  color: 'var(--text)',
  fontSize: '1rem',
  lineHeight: 1,
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'transform 140ms ease, opacity 140ms ease',
};
const reelGhostItemStyle = { position: 'absolute', left: 0, right: 0, height: 20 };
const dateReelsStyle = { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 };
const dateColumnStyle = { display: 'grid', gap: 8, minWidth: 0 };
const dateColumnLabelStyle = { ...typography.helperSoft, fontSize: '0.72rem', textAlign: 'center' };

const sliderShellStyle = { display: 'grid', gap: 16, width: 'min(100%, 540px)' };
const sliderValueWrapStyle = {
  justifySelf: 'center',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '10px 14px',
  minWidth: 132,
  borderRadius: 18,
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 96%, transparent), color-mix(in srgb, var(--surface) 92%, transparent))',
  border: '1px solid color-mix(in srgb, var(--border-strong) 58%, transparent)',
  boxShadow: '0 10px 28px rgba(0, 0, 0, 0.16)',
};
const sliderValueInputStyle = {
  width: 72,
  background: 'transparent',
  border: 'none',
  outline: 'none',
  color: 'var(--text)',
  fontSize: '1.45rem',
  fontWeight: 700,
  letterSpacing: '-0.04em',
  textAlign: 'center',
};
const sliderValueSuffixStyle = { ...typography.helperSoft, fontSize: '0.82rem', color: 'var(--text)' };
const sliderTrackShellStyle = { position: 'relative', height: 28, display: 'grid', alignItems: 'center' };
const sliderTrackBackgroundStyle = {
  position: 'absolute',
  left: 0,
  right: 0,
  height: 8,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--surface-alt) 90%, transparent)',
};
const sliderTrackFillStyle = {
  position: 'absolute',
  left: 0,
  height: 8,
  borderRadius: 999,
  background: 'linear-gradient(90deg, color-mix(in srgb, var(--accent) 64%, white), var(--accent))',
  pointerEvents: 'none',
};
const sliderInputStyle = {
  position: 'relative',
  width: '100%',
  margin: 0,
  opacity: 0,
  cursor: 'pointer',
  height: 28,
};
const sliderCenterMarkerStyle = {
  position: 'absolute',
  top: 2,
  bottom: 2,
  width: 2,
  transform: 'translateX(-50%)',
  background: 'color-mix(in srgb, var(--text) 80%, transparent)',
  borderRadius: 999,
  pointerEvents: 'none',
};
const sliderTicksStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 };
const sliderTickItemStyle = { display: 'grid', gap: 4 };
const sliderTickTopStyle = { ...typography.helperSoft, fontSize: '0.68rem', color: 'var(--text-soft)' };
const sliderTickLabelStyle = { ...typography.helperSoft, fontSize: '0.74rem', color: 'var(--text)' };

const metricRailStyle = { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 };
const metricOrbStyle = {
  display: 'grid',
  gap: 8,
  padding: '16px 14px',
  borderRadius: 20,
  border: '1px solid color-mix(in srgb, var(--border-strong) 58%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};
const metricIconWrapStyle = {
  width: 30,
  height: 30,
  borderRadius: 999,
  display: 'grid',
  placeItems: 'center',
  background: 'color-mix(in srgb, var(--surface-highlight-subtle) 90%, transparent)',
};
const metricLabelStyle = { ...typography.helperSoft, fontSize: '0.72rem' };
const metricValueStyle = { ...typography.sectionTitle, fontSize: '1.3rem', lineHeight: 1.05 };
const metricHelperStyle = { ...typography.body, fontSize: '0.9rem', color: 'var(--text-soft)' };

const macroIntroRailStyle = { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 };
const macroMiniStatStyle = {
  display: 'grid',
  gap: 6,
  padding: '14px 12px',
  borderRadius: 18,
  border: '1px solid color-mix(in srgb, var(--border-strong) 58%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};

const synthesisListStyle = { width: 'min(100%, 520px)', display: 'grid', gap: 10 };
const synthesisRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 18,
  padding: '10px 0',
  borderBottom: '1px solid color-mix(in srgb, var(--divider) 86%, transparent)',
};
const synthesisStrongValueStyle = { ...typography.body, fontWeight: 700 };

const evaluationShellStyle = {
  width: 'min(100%, 560px)',
  display: 'grid',
  gap: 14,
  padding: '16px',
  borderRadius: 22,
  border: '1px solid color-mix(in srgb, var(--border-strong) 58%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};
const evaluationStatsStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 };
const evalStatStyle = { display: 'grid', gap: 6 };
const cautionCopyStyle = { ...typography.body, fontSize: '0.92rem', color: 'var(--warning-text, #f0b56a)' };

const reportShellStyle = {
  width: 'min(100%, 620px)',
  display: 'grid',
  gap: 8,
  padding: '18px',
  borderRadius: 22,
  border: '1px solid color-mix(in srgb, var(--border-strong) 58%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};
const reportTitleStyle = { ...typography.sectionTitle, fontSize: '1.1rem' };
const reportSubtitleStyle = { ...typography.helperSoft, color: 'var(--text-soft)' };
const reportGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 4 };
const reportCellStyle = { display: 'grid', gap: 6, padding: '8px 0' };
const reportLabelStyle = { ...typography.helperSoft, fontSize: '0.72rem', color: 'var(--text-soft)' };
const reportValueStyle = { ...typography.body, fontSize: '0.95rem', fontWeight: 650 };

const tourStageStyle = {
  display: 'grid',
  gap: 12,
  justifyItems: 'center',
  padding: '8px 0',
};
const tourIconHaloStyle = {
  width: 52,
  height: 52,
  borderRadius: 999,
  display: 'grid',
  placeItems: 'center',
  background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 20%, transparent), color-mix(in srgb, var(--surface-highlight-subtle) 86%, transparent))',
  border: '1px solid color-mix(in srgb, var(--border-strong) 58%, transparent)',
};
const tourLabelStyle = { ...typography.sectionTitle, fontSize: '1rem' };

const entryListStyle = { width: 'min(100%, 520px)', display: 'grid', gap: 8 };
const entryItemStyle = {
  ...typography.body,
  fontSize: '0.95rem',
  padding: '12px 0',
  borderBottom: '1px solid color-mix(in srgb, var(--divider) 86%, transparent)',
};

