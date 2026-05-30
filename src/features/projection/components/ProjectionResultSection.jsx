import { appIcons } from '../../../components/ui/appIcons';

import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import ProjectionChartCard from './ProjectionChartCard';

import styles from './ProjectionResultSection.module.css';

export default function ProjectionResultSection({
  scenario,
  metrics,
  plateau,
  targetDatePlan,
  chart,
  onOpenDetailedReport,
}) {
  const resultItems = [
    {
      key: 'weekly-change',
      icon: getGoalIcon(scenario.goal),
      label: 'Weekly',
      value: `${formatSigned(metrics.expectedWeeklyChange)} kg/wk`,
    },
    {
      key: 'projected-weight',
      icon: appIcons.projection.scale,
      label: scenario.planningMode === 'targetDate' ? 'Projected' : 'At horizon',
      value: `${metrics.projectedWeightAtHorizon} kg`,
    },
    {
      key: 'goal-gap',
      icon: appIcons.projection.arrow,
      label: 'Goal gap',
      value: `${metrics.distanceFromGoal} kg`,
    },
    {
      key: 'timeline',
      icon: appIcons.profile.timeline,
      label: 'Timeline',
      value: getTimelineLabel(metrics),
    },
  ];

  const contextLabel = getContextLabel({ scenario, metrics, plateau, targetDatePlan });
  const HeroIcon = appIcons.more.simulator;

  return (
    <Card variant="subtle" padding="0" className={styles.heroCard}>
      <div className={styles.heroGrid}>
        <div className={styles.copyColumn}>
          <div className={styles.heroHeader}>
            <span className={styles.heroIcon} aria-hidden="true">
              <HeroIcon size={30} strokeWidth={2.45} />
            </span>
            <div className={styles.heroTitleBlock}>
              <p className={styles.eyebrow}>Simulator</p>
              <h2 className={styles.title}>Projection result</h2>
              <p className={styles.subtitle}>{contextLabel}</p>
            </div>
          </div>

          <div className={styles.statGrid}>
            {resultItems.map(({ key, ...item }) => (
              <MiniStatCard key={key} {...item} className={styles.statCard} />
            ))}
          </div>

          <div className={styles.heroActions}>
            <Button variant="primary" onClick={onOpenDetailedReport} className={styles.reportButton}>
              Open detailed report
            </Button>
          </div>
        </div>

        <ProjectionChartCard
          chart={chart}
          goal={scenario.goal}
          title="Projected path"
          compact
          className={styles.chartCard}
        />
      </div>
    </Card>
  );
}

function getContextLabel({ scenario, metrics, plateau, targetDatePlan }) {
  if (scenario.planningMode === 'targetDate' && targetDatePlan?.realismLabel) {
    return `${targetDatePlan.realismLabel} target-date setup using the current simulator inputs.`;
  }

  if (metrics.targetLikelyReached) {
    return 'Current scenario is projected to reach the target if behaviour stays close to this setup.';
  }

  return `${plateau?.label || 'Scenario needs review'} — adjust inputs below to pressure-test the path.`;
}

function getGoalIcon(goal) {
  if (goal === 'gain') return appIcons.projection.trendUp;
  if (goal === 'maintain') return appIcons.projection.maintain;
  return appIcons.projection.trendDown;
}

function getTimelineLabel(metrics) {
  if (metrics.targetLikelyReached && metrics.projectedWeeksToGoal) {
    return `${metrics.projectedWeeksToGoal} weeks`;
  }

  return metrics.targetLikelyReached ? 'Reachable' : 'Needs adjustment';
}

function formatSigned(value) {
  const number = roundDisplay(value, 2);
  return `${number > 0 ? '+' : ''}${number}`;
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}
