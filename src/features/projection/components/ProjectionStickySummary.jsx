import { appIcons } from '../../../components/ui/appIcons';

import Button from '../../../components/ui/Button';
import styles from './ProjectionStickySummary.module.css';

export default function ProjectionStickySummary({
  scenario,
  referenceMetrics,
  metrics,
  targetDatePlan,
  onOpenDetailedReport,
}) {
  const weeklyIcon =
    scenario.goal === 'gain'
      ? appIcons.projection.trendUp
      : scenario.goal === 'maintain'
      ? appIcons.projection.maintain
      : appIcons.projection.trendDown;

  const planningSummary =
    scenario.planningMode === 'targetDate'
      ? targetDatePlan?.realismLabel || 'Target date'
      : `${referenceMetrics.horizonWeeks} weeks`;

  const projectionLabel =
    scenario.planningMode === 'targetDate' ? 'Projected' : 'At horizon';

  const summaryItems = [
    {
      key: 'weekly',
      icon: weeklyIcon,
      label: 'Weekly',
      value: `${formatSigned(metrics.expectedWeeklyChange)} kg/wk`,
    },
    {
      key: 'projection',
      icon: appIcons.projection.scale,
      label: projectionLabel,
      value: `${metrics.projectedWeightAtHorizon} kg`,
    },
    {
      key: 'goal-gap',
      icon: appIcons.projection.arrow,
      label: 'Goal gap',
      value: `${metrics.distanceFromGoal} kg`,
    },
  ];

  return (
    <div className={styles.stickyWrap}>
      <div className={styles.stickyBar}>
        <div className={styles.copyColumn}>
          <div className={styles.eyebrow}>Simulator</div>
          <div className={styles.titleRow}>
            <div className={styles.title}>Nutrition target simulator</div>
            <div className={styles.context}>
              {referenceMetrics.currentWeightKg} kg
              <appIcons.projection.arrow size={11} strokeWidth={2.2} />
              {referenceMetrics.targetWeightKg} kg
              <span className={styles.dividerDot}>·</span>
              {planningSummary}
            </div>
          </div>
        </div>

        <Button
          variant="secondary"
          onClick={onOpenDetailedReport}
          className={styles.detailButton}
        >
          Report
        </Button>
      </div>

      <div className={styles.summaryGrid}>
        {summaryItems.map((item) => (
          <SummaryStat key={item.key} {...item} />
        ))}
      </div>
    </div>
  );
}

function SummaryStat({ icon: Icon, label, value }) {
  return (
    <div className={styles.summaryStat}>
      <div className={styles.summaryStatLabelRow}>
        {Icon ? (
          <span className={styles.summaryIcon}>
            <Icon size={11} strokeWidth={2.1} />
          </span>
        ) : null}
        <span className={styles.summaryLabel}>{label}</span>
      </div>
      <div className={styles.summaryValue}>{value}</div>
    </div>
  );
}

function formatSigned(value) {
  const number = roundDisplay(value, 2);
  return `${number > 0 ? '+' : ''}${number}`;
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}

// FILE: /src/features/projection/components/ProjectionStickySummary.jsx
