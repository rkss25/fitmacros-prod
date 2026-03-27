import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Gauge, Sparkles } from 'lucide-react';

import Button from '../../components/ui/Button';
import { typography } from '../../styles/typography';
import { appTabs } from '../../app/navigation';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useCompleteOnboardingAction,
  useSaveProfileAction,
  useSavedProfile,
  useProfileSaving,
} from '../../stores/profileStore.selectors';
import {
  useActiveTarget,
  useSaveTargetAction,
  useTargetSaving,
} from '../../stores/targetStore.selectors';
import { useUiStore } from '../../stores/uiStore';
import {
  useClearFeedbackAction,
  useShowFeedbackLoaderAction,
  useShowFeedbackToastAction,
  useResolveFeedbackAction,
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

const STORAGE_VERSION = 2;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const INTRO_STEPS = [
  {
    key: 'intro-1',
    line: 'Most people do not struggle because of effort.',
  },
  {
    key: 'intro-2',
    line: 'They struggle because their nutrition is not structured.',
  },
  {
    key: 'intro-3',
    line: 'When meals are inconsistent, tracking becomes difficult to sustain.',
  },
  {
    key: 'intro-4',
    line: 'fitmacros brings structure, repeatability, and precision to your daily nutrition.',
    support: 'This guided setup builds your baseline before you enter the app.',
  },
  {
    key: 'intro-5',
    lines: [
      'Build your nutrition system once.',
      'Reuse it daily with less friction.',
      'Stay consistent with more clarity.',
    ],
  },
  {
    key: 'intro-6',
    line: 'We will set up your profile, define your targets, and prepare your starting system.',
    ctaLabel: 'Continue setup',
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
    title: 'This is where your daily tracking happens.',
    description:
      'Use it to see what you have eaten today and where you stand against your targets.',
  },
  {
    key: 'tab-history',
    tabKey: 'history',
    title: 'This is your record over time.',
    description:
      'Use it to review past days, spot consistency, and understand how your habits are stacking up.',
  },
  {
    key: 'tab-quick-log',
    tabKey: 'quickLog',
    title: 'This is the fastest way to add intake.',
    description:
      'Use it when you want to log directly without building a full saved meal first.',
  },
  {
    key: 'tab-insights',
    tabKey: 'insights',
    title: 'This is where patterns become visible.',
    description:
      'Use it to understand trends, adherence, and how your behavior is moving over time.',
  },
  {
    key: 'tab-more',
    tabKey: 'more',
    title: 'This is where the rest of your system opens up.',
    description:
      'Meals templates live here, along with the profile and deeper tools that make the app more repeatable.',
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

function parseLooseNumber(value) {
  const cleaned = String(value ?? '').replace(/[^0-9.-]/g, '');
  const numericValue = Number(cleaned);
  return Number.isFinite(numericValue) ? numericValue : null;
}

function buildPlanEvaluation(goal, tdee, kcal) {
  const delta = Math.round(parseNumber(kcal) - parseNumber(tdee));
  const band = 120;

  if (delta <= -band) {
    return {
      relation: 'below',
      alignment: 'fat loss',
      summary: 'At this level, your intake sits below your daily burn.',
      detail: 'This supports a calorie deficit and aligns with fat-loss progress.',
      caution:
        delta <= -700
          ? 'This target may be aggressive. Consider a smaller deficit if adherence becomes difficult.'
          : '',
    };
  }

  if (delta >= band) {
    return {
      relation: 'above',
      alignment: 'gain',
      summary: 'At this level, your intake sits above your daily burn.',
      detail: 'This supports a calorie surplus and aligns with weight gain.',
      caution:
        goal === 'cut'
          ? 'This conflicts with a fat-loss goal. A lower calorie target would align more closely.'
          : delta >= 800
          ? 'This surplus may be larger than needed. A smaller increase can be easier to sustain.'
          : '',
    };
  }

  return {
    relation: 'near',
    alignment: 'maintenance',
    summary: 'At this level, your intake sits close to your daily burn.',
    detail: 'This aligns with maintenance and supports a stable baseline.',
    caution:
      goal === 'gain'
        ? 'If your goal is to gain, a modest increase above this level may be more appropriate.'
        : goal === 'cut'
        ? 'If your goal is to lose weight, a modest reduction below this level may be more appropriate.'
        : '',
  };
}

function getGoalStory(goal) {
  switch (goal) {
    case 'gain':
      return 'We will structure your nutrition around a sustainable surplus and clearer repeatability.';
    case 'cut':
      return 'We will structure your nutrition around a controlled deficit while protecting muscle retention.';
    default:
      return 'We will structure your nutrition around consistency, stability, and easier daily adherence.';
  }
}

function getMacroCopy(kind, recommendation) {
  switch (kind) {
    case 'protein':
      return {
        title: `Based on your profile, your recommended protein is ${formatValueWithUnit(recommendation, 'g')}.`,
        description: 'Protein supports muscle retention, recovery, and satiety.',
      };
    case 'carbs':
      return {
        title: `Your recommended carbs are ${formatValueWithUnit(recommendation, 'g')}.`,
        description: 'Carbohydrates support energy, training performance, and day-to-day sustainability.',
      };
    default:
      return {
        title: `Your recommended fats are ${formatValueWithUnit(recommendation, 'g')}.`,
        description: 'Fats support hormonal function and overall dietary balance.',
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
        min: 50,
        max: 260,
        step: 1,
        center: clampNumber(parseNumber(infoForm.heightCm, 170), 50, 260),
        suffix: 'cm',
      };
    case 'currentWeightKg':
      return {
        min: 20,
        max: 300,
        step: 1,
        center: clampNumber(parseNumber(infoForm.currentWeightKg, 70), 20, 300),
        suffix: 'kg',
      };
    case 'targetWeightKg':
      return {
        min: 20,
        max: 300,
        step: 1,
        center: clampNumber(parseNumber(infoForm.currentWeightKg || infoForm.targetWeightKg, 70), 20, 300),
        suffix: 'kg',
      };
    case 'calorie-target':
      return {
        min: 800,
        max: 6000,
        step: 10,
        center: clampNumber(parseNumber(estimatedKcal || derived.tdee || 2200, 2200), 800, 6000),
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
  const center = clampNumber(parseNumber(recommendation, 0), 20, 700);
  switch (kind) {
    case 'protein':
      return { min: Math.max(20, center - 140), max: center + 140, step: 1, center, suffix: 'g' };
    case 'carbs':
      return { min: Math.max(20, center - 220), max: center + 220, step: 1, center, suffix: 'g' };
    default:
      return { min: Math.max(10, center - 90), max: center + 90, step: 1, center, suffix: 'g' };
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
    }, activeStep.key === 'intro-5' ? 1500 : 850);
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
        // Non-fatal: onboarding should still complete even if the immutable baseline save is delayed.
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
            <div style={brandHelperStyle}>Build your starting baseline.</div>
          </div>
          {activeStep?.kind !== 'intro' ? (
            <div style={progressWrapStyle}>
              <div style={progressLabelStyle}>Step {functionalStepIndex} of {functionalStepsTotal}</div>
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
              ) : null}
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
    case 'intro-4':
    case 'intro-5':
    case 'intro-6':
      return <IntroStep {...props} />;
    case 'name':
      return <NameStep {...props} />;
    case 'why-data':
      return <WhyDataStep />;
    case 'gender':
      return <ReelChoiceStep {...props} title="What is your gender?" helper="Used to improve baseline calculations." fieldKey="sex" options={sexOptions} />;
    case 'dateOfBirth':
      return <DateReelStep {...props} />;
    case 'heightCm':
      return <SliderQuestionStep {...props} title="What is your height?" helper="We use this to tighten your metabolic baseline." fieldKey="heightCm" />;
    case 'currentWeightKg':
      return <SliderQuestionStep {...props} title="What is your current weight?" helper="This becomes the starting point of your onboarding record." fieldKey="currentWeightKg" />;
    case 'activityLevel':
      return <ReelChoiceStep {...props} title="How active are you?" helper="This changes your estimated daily burn." fieldKey="activityLevel" options={activityOptions.map((option) => ({ value: option.value, label: option.label }))} />;
    case 'metabolism':
      return <MetabolismStep {...props} />;
    case 'goal':
      return <ReelChoiceStep {...props} title="What is your goal?" helper={getGoalStory(props.infoForm.goal)} fieldKey="goal" options={GOAL_OPTIONS} />;
    case 'targetWeightKg':
      return <SliderQuestionStep {...props} title="What is your target weight?" helper="This helps define the direction you want to move toward over time." fieldKey="targetWeightKg" />;
    case 'macro-intro':
      return <MacroIntroStep {...props} />;
    case 'protein':
    case 'carbs':
    case 'fat':
      return <MacroSliderStep {...props} macroKey={activeStep.key} />;
    case 'calorie-synthesis':
      return <CalorieSynthesisStep {...props} />;
    case 'calorie-target':
      return <SliderQuestionStep {...props} title="How much would you like to target daily?" helper={`The center position matches your estimated intake of ${formatValueWithUnit(props.estimatedKcal, 'kcal')}. Keep it or adjust it before we evaluate the plan.`} fieldKey="calorie-target" />;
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
      {Array.isArray(activeStep.lines) ? (
        <div style={introLinesStyle}>
          {activeStep.lines.map((line, index) => (
            <div key={line} style={{ ...introLineStyle, animationDelay: `${index * 180}ms` }}>
              {line}
            </div>
          ))}
        </div>
      ) : (
        <div style={introSingleWrapStyle}>
          <div style={introHeadlineStyle}>{activeStep.line}</div>
          {activeStep.support ? <div style={introSupportStyle}>{activeStep.support}</div> : null}
        </div>
      )}
    </div>
  );
}

function NameStep({ name, setName }) {
  return (
    <QuestionFrame title="What should we call you?">
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Enter your first name"
        autoFocus
        autoComplete="given-name"
        spellCheck={false}
        style={floatingTextInputStyle}
      />
    </QuestionFrame>
  );
}

function WhyDataStep() {
  const lines = [
    'To build your nutrition system, we need to understand your body.',
    'Your metabolism determines how much energy you burn.',
    'Your profile allows us to calculate that more accurately.',
  ];

  return (
    <QuestionFrame title="Why these questions matter">
      <div style={storyStackStyle}>
        {lines.map((line, index) => (
          <div key={line} style={{ ...storyLineStyle, animationDelay: `${index * 200}ms` }}>
            {line}
          </div>
        ))}
      </div>
    </QuestionFrame>
  );
}

function ReelChoiceStep({ title, helper, fieldKey, options, infoForm, updateInfoField }) {
  return (
    <QuestionFrame title={title}>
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
    <QuestionFrame title="When is your date of birth?">
      <div style={dateReelsStyle}>
        <div style={dateColumnStyle}>
          <div style={dateColumnLabelStyle}>Day</div>
          <CenteredReel
            options={days.map((value) => ({ value, label: String(value).padStart(2, '0') }))}
            value={parts.day}
            onChange={(value) => updateDate({ ...parts, day: parseNumber(value, parts.day) })}
            width={88}
          />
        </div>
        <div style={dateColumnStyle}>
          <div style={dateColumnLabelStyle}>Month</div>
          <CenteredReel
            options={MONTHS.map((label, index) => ({ value: index, label }))}
            value={parts.monthIndex}
            onChange={(value) => updateDate({ ...parts, monthIndex: parseNumber(value, parts.monthIndex) })}
            width={94}
          />
        </div>
        <div style={dateColumnStyle}>
          <div style={dateColumnLabelStyle}>Year</div>
          <CenteredReel
            options={years.map((year) => ({ value: year, label: String(year) }))}
            value={parts.year}
            onChange={(value) => updateDate({ ...parts, year: parseNumber(value, parts.year) })}
            width={102}
          />
        </div>
      </div>
    </QuestionFrame>
  );
}

function SliderQuestionStep({ title, helper, fieldKey, infoForm, updateInfoField, derived, estimatedKcal, calorieTarget, setCalorieTarget }) {
  const sliderConfig = getSliderConfig(fieldKey, infoForm, derived, estimatedKcal);
  const value =
    fieldKey === 'calorie-target'
      ? parseNumber(calorieTarget || sliderConfig.center, sliderConfig.center)
      : parseNumber(infoForm[fieldKey] || sliderConfig.center, sliderConfig.center);

  return (
    <QuestionFrame title={title}>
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
    <QuestionFrame title="Here is your baseline">
      <div style={metricRailStyle}>
        <MetricOrb icon={Gauge} label="BMR" value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : '—'} helper="Your body burns this amount at rest." />
        <MetricOrb icon={Sparkles} label="TDEE" value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—'} helper="With your activity, this is your approximate daily burn." />
      </div>
      <div style={bodyCopyStyle}>
        Everything that follows is evaluated against this baseline so your targets feel explainable, not arbitrary.
      </div>
    </QuestionFrame>
  );
}

function MacroIntroStep({ derived }) {
  return (
    <QuestionFrame title="Starting nutrition targets">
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
    <QuestionFrame title={copy.title}>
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
    <QuestionFrame title={`Based on the values you selected, your estimated intake is ${formatValueWithUnit(estimatedKcal, 'kcal')} per day.`}>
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
    <QuestionFrame title={evaluation.summary}>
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
    <QuestionFrame title="This is your starting profile with fitmacros">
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
    <QuestionFrame title="Before you begin, here is how the core screens work">
      <div style={tourStageStyle}>
        <div style={tourIconHaloStyle}>
          <Icon size={24} strokeWidth={2.1} />
        </div>
        <div style={tourLabelStyle}>{activeStep.label}</div>
        <div style={tourTitleStyle}>{activeStep.title}</div>
        <div style={tourDescriptionStyle}>{activeStep.description}</div>
      </div>
    </QuestionFrame>
  );
}

function EntryStep() {
  return (
    <QuestionFrame title="Your system is ready">
      <div style={entryListStyle}>
        <div style={entryItemStyle}>Your baseline is saved.</div>
        <div style={entryItemStyle}>Your targets are aligned.</div>
        <div style={entryItemStyle}>Your onboarding report will remain available from Profile later.</div>
      </div>
    </QuestionFrame>
  );
}

function QuestionFrame({ title, children }) {
  return (
    <div style={questionFrameStyle}>
      <div style={questionCopyStyle}>
        <div style={questionTitleStyle}>{title}</div>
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
  const visibleItems = [-2, -1, 0, 1, 2].map((offset) => {
    const index = clampNumber(selectedIndex + offset, 0, options.length - 1);
    return {
      option: options[index],
      offset,
      index,
    };
  });

  return (
    <div
      style={{ ...reelShellStyle, width }}
      onWheel={(event) => {
        event.preventDefault();
        const nextIndex = clampNumber(selectedIndex + (event.deltaY > 0 ? 1 : -1), 0, options.length - 1);
        onChange(options[nextIndex].value);
      }}
    >
      <div style={reelBandStyle} />
      {visibleItems.map(({ option, offset, index }) => {
        const isActive = offset === 0;
        const scale = offset === 0 ? 1 : offset === 1 || offset === -1 ? 0.9 : 0.78;
        const opacity = offset === 0 ? 1 : offset === 1 || offset === -1 ? 0.52 : 0.18;
        return (
          <button
            key={`${option.value}-${offset}-${index}`}
            type="button"
            style={{
              ...reelItemStyle,
              transform: `translateY(${offset * 50}px) scale(${scale})`,
              opacity,
              fontWeight: isActive ? 700 : 500,
              letterSpacing: isActive ? '-0.02em' : '-0.01em',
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
  const tickCount = 3;
  const ticks = Array.from({ length: tickCount }, (_, index) => {
    const ratio = index / (tickCount - 1);
    const tickValue = Math.round((min + (max - min) * ratio) / step) * step;
    return clampNumber(tickValue, min, max);
  });

  function commitInput(rawValue) {
    const parsed = parseLooseNumber(rawValue);
    if (parsed == null) return;
    const clamped = clampNumber(parsed, min, max);
    onChange(clamped);
  }

  return (
    <div style={sliderShellStyle}>
      <div style={sliderValueWrapStyle}>
        <input
          type="text"
          inputMode="numeric"
          value={String(safeValue)}
          onChange={(event) => commitInput(event.target.value)}
          style={sliderValueInputStyle}
          aria-label={`Selected value in ${suffix || 'units'}`}
        />
        <div style={sliderValueSuffixStyle}>{suffix}</div>
      </div>
      <div style={sliderTrackShellStyle}>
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
        {ticks.map((tick) => (
          <div key={tick} style={sliderTickItemStyle}>
            <div style={sliderTickMarkStyle} />
            <div style={sliderTickLabelStyle}>{formatValueWithUnit(tick, suffix)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricOrb({ icon: Icon, label, value, helper }) {
  return (
    <div style={metricOrbStyle}>
      <div style={metricIconWrapStyle}><Icon size={18} strokeWidth={2.1} /></div>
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

const shellStyle = {
  minHeight: 'max(100vh, var(--app-height))',
  padding:
    'max(18px, var(--safe-area-top)) max(16px, var(--safe-area-right)) max(calc(var(--keyboard-inset-height) + 18px), 24px, var(--safe-area-bottom)) max(16px, var(--safe-area-left))',
  background: 'radial-gradient(circle at top, color-mix(in srgb, var(--accent) 10%, transparent) 0%, transparent 35%), var(--bg)',
  color: 'var(--text)',
  boxSizing: 'border-box',
  position: 'relative',
  overflow: 'hidden',
};

const ambientGlowStyle = {
  position: 'absolute',
  inset: '8% auto auto 50%',
  width: 520,
  height: 520,
  transform: 'translateX(-50%)',
  borderRadius: '50%',
  background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 12%, transparent) 0%, transparent 72%)',
  pointerEvents: 'none',
};

const frameWrapStyle = {
  width: '100%',
  maxWidth: 860,
  margin: '0 auto',
  display: 'grid',
  gap: 'var(--space-3)',
  position: 'relative',
  zIndex: 1,
};

const headerStripStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};

const brandCopyStyle = { display: 'grid', gap: 2 };
const brandHelperStyle = { ...typography.helperSoft, color: 'var(--text-soft)' };
const brandEyebrowStyle = { ...typography.eyebrow, textTransform: 'none', letterSpacing: '-0.02em', fontSize: '0.95rem' };
const brandTitleStyle = { ...typography.sectionTitle };

const progressWrapStyle = { display: 'grid', gap: 6, minWidth: 180 };
const progressLabelStyle = { ...typography.helperSoft, textAlign: 'right' };
const progressTrackStyle = { width: '100%', height: 6, borderRadius: 999, background: 'var(--surface-alt)', overflow: 'hidden' };
const progressFillStyle = { height: '100%', borderRadius: 999, background: 'var(--accent)', transition: 'width 220ms ease' };

const stageStyle = {
  minHeight: 'calc(var(--app-height) - 88px)',
  display: 'grid',
  gridTemplateRows: '1fr auto',
  overflow: 'hidden',
};

const frameBodyStyle = {
  display: 'grid',
  alignItems: 'center',
  padding: 'clamp(10px, 2vw, 18px) 0',
  minHeight: 0,
};

const actionRailStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
  padding: '10px 0 0',
};
const actionRailLeftStyle = { display: 'flex', alignItems: 'center', gap: 12 };
const actionRailRightStyle = { display: 'flex', alignItems: 'center', gap: 12 };
const ghostBackButtonStyle = { paddingLeft: 0 };

const questionFrameStyle = { display: 'grid', gap: 14, minHeight: 0 };
const questionCopyStyle = { display: 'grid', gap: 6, maxWidth: 680, justifyItems: 'center', textAlign: 'center' };
const questionEyebrowStyle = { ...typography.eyebrow };
const questionTitleStyle = { ...typography.sectionTitle, fontSize: 'clamp(22px, 4vw, 32px)', lineHeight: 1.08, letterSpacing: '-0.035em', maxWidth: 700 };
const questionDescriptionStyle = { ...typography.body, maxWidth: 760, color: 'var(--text-soft)' };
const questionContentStyle = { display: 'grid', gap: 12, justifyItems: 'center' };

const introWrapStyle = { minHeight: 260, display: 'grid', placeItems: 'center' };
const introSingleWrapStyle = { display: 'grid', gap: 10, textAlign: 'center', maxWidth: 620 };
const introHeadlineStyle = { ...typography.sectionTitle, fontSize: 'clamp(26px, 4.2vw, 40px)', lineHeight: 1.06, letterSpacing: '-0.04em' };
const introSupportStyle = { ...typography.helperSoft, color: 'var(--text-soft)', maxWidth: 560, margin: '0 auto' };
const introLinesStyle = { display: 'grid', gap: 8, justifyItems: 'center' };
const introLineStyle = { ...typography.sectionTitle, fontSize: 'clamp(22px, 3.6vw, 32px)', lineHeight: 1.08, letterSpacing: '-0.035em' };

const storyStackStyle = { display: 'grid', gap: 8, width: 'min(100%, 640px)' };
const storyLineStyle = {
  ...typography.body,
  color: 'var(--text)',
  padding: '10px 14px',
  borderRadius: 16,
  background: 'color-mix(in srgb, var(--surface-highlight-subtle) 70%, transparent)',
  border: '1px solid color-mix(in srgb, var(--border-strong) 38%, transparent)',
};

const floatingTextInputStyle = {
  width: 'min(100%, 360px)',
  border: '1px solid transparent',
  outline: 'none',
  boxShadow: 'none',
  background: 'color-mix(in srgb, var(--surface) 88%, transparent)',
  color: 'var(--text)',
  fontSize: 'clamp(18px, 3vw, 22px)',
  fontWeight: 650,
  letterSpacing: '-0.02em',
  padding: '14px 16px',
  borderRadius: 18,
  textAlign: 'center',
  appearance: 'none',
  WebkitAppearance: 'none',
};

const reelShellStyle = {
  position: 'relative',
  height: 180,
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
  height: 42,
  transform: 'translateY(-50%)',
  borderTop: '1px solid color-mix(in srgb, var(--border-strong) 86%, transparent)',
  borderBottom: '1px solid color-mix(in srgb, var(--border-strong) 86%, transparent)',
  background: 'linear-gradient(90deg, transparent, color-mix(in srgb, var(--surface-highlight-subtle) 88%, transparent), transparent)',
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
  fontSize: 'clamp(16px, 3vw, 22px)',
  lineHeight: 1,
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'transform 160ms ease, opacity 160ms ease',
};
const dateReelsStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, width: 'min(100%, 420px)' };
const dateColumnStyle = { display: 'grid', gap: 6, justifyItems: 'center' };
const dateColumnLabelStyle = { ...typography.helperSoft, color: 'var(--text-soft)', textTransform: 'none' };

const sliderShellStyle = { display: 'grid', gap: 10, width: 'min(100%, 560px)' };
const sliderValueStyle = { ...typography.hero, fontSize: 'clamp(34px, 6vw, 62px)', lineHeight: 1, letterSpacing: '-0.05em' };
const sliderValueWrapStyle = { display: 'inline-flex', alignItems: 'center', justifySelf: 'center', gap: 8, padding: '10px 14px', borderRadius: 18, background: 'color-mix(in srgb, var(--surface) 88%, transparent)', border: '1px solid transparent' };
const sliderValueInputStyle = { width: 96, border: 'none', outline: 'none', boxShadow: 'none', background: 'transparent', color: 'var(--text)', fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 700, letterSpacing: '-0.03em', textAlign: 'center', appearance: 'none', WebkitAppearance: 'none' };
const sliderValueSuffixStyle = { ...typography.helperSoft, color: 'var(--text-soft)', minWidth: 32 };
const sliderTrackShellStyle = { position: 'relative', padding: '8px 0 2px' };
const sliderInputStyle = { width: '100%', margin: 0, appearance: 'none', WebkitAppearance: 'none', background: 'transparent', height: 26 };
const sliderTicksStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 };
const sliderTickItemStyle = { display: 'grid', gap: 4 };
const sliderTickMarkStyle = { height: 8, width: 1, background: 'var(--divider)' };
const sliderTickLabelStyle = { ...typography.helperSoft, color: 'var(--text-soft)' };
const sliderHelperStyle = { ...typography.helperSoft, color: 'var(--text-soft)' };

const metricRailStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, width: 'min(100%, 560px)' };
const metricOrbStyle = {
  display: 'grid',
  gap: 10,
  padding: '14px 14px',
  borderRadius: 24,
  border: '1px solid color-mix(in srgb, var(--border-strong) 72%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface) 90%, transparent), transparent)',
};
const metricIconWrapStyle = { width: 36, height: 36, borderRadius: 999, display: 'grid', placeItems: 'center', background: 'color-mix(in srgb, var(--surface-highlight-subtle) 90%, transparent)' };
const metricLabelStyle = { ...typography.helperSoft };
const metricValueStyle = { ...typography.sectionTitle, fontSize: 'clamp(22px, 3.6vw, 28px)', lineHeight: 1.05 };
const metricHelperStyle = { ...typography.body, color: 'var(--text-soft)' };
const bodyCopyStyle = { ...typography.helperSoft, color: 'var(--text-soft)', maxWidth: 560, textAlign: 'center', justifySelf: 'center' };

const macroIntroRailStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, width: 'min(100%, 560px)' };
const macroMiniStatStyle = {
  display: 'grid',
  gap: 8,
  padding: '12px 12px',
  borderRadius: 22,
  border: '1px solid color-mix(in srgb, var(--border-strong) 72%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, transparent), transparent)',
};

const synthesisListStyle = { display: 'grid', gap: 8, width: 'min(100%, 520px)' };
const synthesisRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 18,
  padding: '8px 0',
  borderBottom: '1px solid color-mix(in srgb, var(--divider) 86%, transparent)',
};
const synthesisStrongValueStyle = { ...typography.body, fontWeight: 700, fontSize: '1.05rem' };

const evaluationShellStyle = {
  display: 'grid',
  gap: 16,
  padding: '14px',
  borderRadius: 24,
  border: '1px solid color-mix(in srgb, var(--border-strong) 72%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, transparent), transparent)',
};
const evaluationStatsStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 };
const evalStatStyle = { display: 'grid', gap: 8 };
const cautionCopyStyle = { ...typography.body, color: 'var(--warning-text, #f0b56a)' };

const reportShellStyle = {
  display: 'grid',
  gap: 10,
  padding: '14px',
  borderRadius: 24,
  border: '1px solid color-mix(in srgb, var(--border-strong) 72%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface) 88%, transparent), transparent)',
};
const reportTitleStyle = { ...typography.sectionTitle };
const reportSubtitleStyle = { ...typography.helperSoft, color: 'var(--text-soft)' };
const reportGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginTop: 4 };
const reportCellStyle = { display: 'grid', gap: 8, padding: '8px 0' };
const reportLabelStyle = { ...typography.helperSoft, color: 'var(--text-soft)' };
const reportValueStyle = { ...typography.body, fontWeight: 650 };

const tourStageStyle = {
  display: 'grid',
  gap: 14,
  justifyItems: 'start',
  padding: '8px 0',
};
const tourIconHaloStyle = {
  width: 46,
  height: 46,
  borderRadius: 999,
  display: 'grid',
  placeItems: 'center',
  background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 24%, transparent), color-mix(in srgb, var(--surface-highlight-subtle) 86%, transparent))',
  border: '1px solid color-mix(in srgb, var(--border-strong) 72%, transparent)',
};
const tourLabelStyle = { ...typography.eyebrow };
const tourTitleStyle = { ...typography.sectionTitle, maxWidth: 620, fontSize: 'clamp(20px, 3.6vw, 28px)' };
const tourDescriptionStyle = { ...typography.helperSoft, color: 'var(--text-soft)', maxWidth: 620 };

const entryListStyle = { display: 'grid', gap: 10 };
const entryItemStyle = {
  ...typography.body,
  padding: '10px 0',
  borderBottom: '1px solid color-mix(in srgb, var(--divider) 86%, transparent)',
};
