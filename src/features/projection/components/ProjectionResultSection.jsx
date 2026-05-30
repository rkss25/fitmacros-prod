import { appIcons } from '../../../components/ui/appIcons';

import Button from '../../../components/ui/Button';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import ProjectionChartCard from './ProjectionChartCard';

import styles from './ProjectionResultSection.module.css';

export default function ProjectionResultSection({
  scenario,
  metrics,
  plateau,
  targetDatePlan,
  insights,
  chart,
  onOpenDetailedReport,
}) {
  const primaryInsight = Array.isArray(insights) && insights.length ? insights[0] : null;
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

  return (
    <LogSectionCard
      icon={appIcons.more.simulator}
      title="Projection result"
      metaText="A live read of the current scenario without changing saved targets."
      statusText={metrics.plateauRisk}
      className={styles.sectionCard}
      bodyClassName={styles.sectionBody}
      headerExtras={
        <Button variant="secondary" onClick={onOpenDetailedReport} className={styles.reportButton}>
          Report
        </Button>
      }
    >
      <div className={styles.resultGrid}>
        <div className={styles.resultColumn}>
          <div className={styles.statGrid}>
            {resultItems.map(({ key, ...item }) => (
              <MiniStatCard key={key} {...item} className={styles.statCard} />
            ))}
          </div>

          <div className={styles.readoutCard}>
            <div className={styles.readoutLabel}>Coach read</div>
            <div className={styles.readoutTitle}>{primaryInsight?.title || 'Scenario read'}</div>
            <div className={styles.readoutBody}>
              {primaryInsight?.body || 'Adjust the scenario to pressure-test the projected path.'}
            </div>
          </div>

          {targetDatePlan && scenario.planningMode === 'targetDate' ? (
            <div className={styles.readoutCard}>
              <div className={styles.readoutLabel}>Target date</div>
              <div className={styles.readoutTitle}>{targetDatePlan.realismLabel}</div>
              <div className={styles.readoutBody}>{targetDatePlan.detail}</div>
            </div>
          ) : (
            <div className={styles.readoutCard}>
              <div className={styles.readoutLabel}>Plateau watch</div>
              <div className={styles.readoutTitle}>{plateau.label}</div>
              <div className={styles.readoutBody}>
                {(plateau.reasons || []).length
                  ? plateau.reasons[0]
                  : 'No major plateau signal stands out yet.'}
              </div>
            </div>
          )}
        </div>

        <ProjectionChartCard
          chart={chart}
          goal={scenario.goal}
          title="Projected path"
          compact
          className={styles.chartCard}
        />
      </div>
    </LogSectionCard>
  );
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
