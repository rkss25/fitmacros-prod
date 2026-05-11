import { appIcons } from '../../../../components/ui/appIcons';
import QuestionFrame from '../components/QuestionFrame';
import { MacroMiniStat, MetricOrb } from '../components/StatBlocks';
import styles from '../components/OnboardingShared.module.css';
import { formatValueWithUnit } from '../../../../lib/utils/format';

export default function RecommendedPlanStep({ derived }) {
  const recommendations = derived.recommendations;

  return (
    <QuestionFrame
      title="Your recommended plan is ready"
      description="Use this clean starting point. Targets can be edited later in your Profile section."
    >
      <div className={styles.recommendedShell}>
        <div className={styles.metricRail}>
          <MetricOrb
            icon={appIcons.onboarding.plan.bmr}
            iconColor="var(--color-icon-bmr)"
            label="BMR"
            value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : '—'}
            helper="Estimated burn at rest."
          />
          <MetricOrb
            icon={appIcons.onboarding.plan.tdee}
            iconColor="var(--color-icon-tdee)"
            label="TDEE"
            value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—'}
            helper="Estimated daily burn."
          />
        </div>

        <div className={styles.planGrid}>
          <MacroMiniStat icon={appIcons.onboarding.plan.calories} iconColor="var(--macro-kcal)" label="Calories" value={formatValueWithUnit(recommendations.kcal, 'kcal')} />
          <MacroMiniStat icon={appIcons.onboarding.plan.protein} iconColor="var(--macro-protein)" label="Protein" value={formatValueWithUnit(recommendations.proteinG, 'g')} />
          <MacroMiniStat icon={appIcons.onboarding.plan.carbs} iconColor="var(--macro-carbs)" label="Carbs" value={formatValueWithUnit(recommendations.carbsG, 'g')} />
          <MacroMiniStat icon={appIcons.onboarding.plan.fat} iconColor="var(--macro-fat)" label="Fats" value={formatValueWithUnit(recommendations.fatG, 'g')} />
        </div>

        <p className={styles.planExplanation}>
          These recommendations use your age, sex, height, weight, goal, and activity level. You can edit calories and macros later in Profile.
        </p>
      </div>
    </QuestionFrame>
  );
}
