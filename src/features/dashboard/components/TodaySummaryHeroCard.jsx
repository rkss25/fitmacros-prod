import { useMemo } from 'react';
import { Activity, CalendarDays, Flame } from 'lucide-react';

import Card from '../../../components/ui/Card';
import { DASHBOARD_CHART_COLORS } from '../lib/chartTheme';
import styles from './TodaySummaryHeroCard.module.css';

const RING_VIEWBOX_SIZE = 120;
const RING_CENTER = RING_VIEWBOX_SIZE / 2;
const CALORIE_RING_RADIUS = 52;
const MACRO_RING_RADIUS = 48;
const EMPTY_TRACK_COLOR = DASHBOARD_CHART_COLORS.emptyTrack;

function clampRatio(actual, target) {
  const safeActual = Math.max(Number(actual || 0), 0);
  const safeTarget = Math.max(Number(target || 0), 0);

  if (safeTarget <= 0) {
    return safeActual > 0 ? 1 : 0;
  }

  return Math.max(0, Math.min(safeActual / safeTarget, 1));
}

function formatWholeNumber(value) {
  return Math.max(Math.round(Number(value || 0)), 0).toLocaleString('en-US');
}

function formatTodayLabel() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function TodaySummaryHeroCard({
  loggedCalories = 0,
  remainingCalories = 0,
  targetCalories = 0,
  burnedCalories = 0,
  macroCards = [],
}) {
  const dateLabel = useMemo(() => formatTodayLabel(), []);
  const roundedRemaining = Math.max(Math.round(Number(remainingCalories || 0)), 0);
  const calorieProgress = clampRatio(loggedCalories, targetCalories);
  const calorieColor =
    macroCards.find((card) => card.key === 'kcal')?.color ||
    DASHBOARD_CHART_COLORS.calories;
  const visibleMacroCards = useMemo(
    () => macroCards.filter((card) => card.key !== 'kcal').slice(0, 3),
    [macroCards]
  );

  return (
    <Card variant="hero" className={styles.card} padding="var(--space-5)">
      <div className={styles.dateRow} aria-label={`Today, ${dateLabel}`}>
        <span className={styles.dateText}>Today, {dateLabel}</span>
        <CalendarDays size={13} strokeWidth={2.1} aria-hidden="true" />
      </div>

      <div className={styles.energyRow}>
        <SideMetric
          icon={Activity}
          iconClassName={styles.eatenIcon}
          label="Eaten"
          value={loggedCalories}
          unit="kcal"
        />

        <div className={styles.calorieRing} aria-label={`${roundedRemaining} kcal left`}>
          <ProgressRing
            progress={calorieProgress}
            radius={CALORIE_RING_RADIUS}
            color={calorieColor}
            className={styles.calorieSvg}
          />
          <div className={styles.calorieRingCenter}>
            <div className={styles.calorieValue}>{formatWholeNumber(roundedRemaining)}</div>
            <div className={styles.calorieLabel}>kcal left</div>
          </div>
        </div>

        <SideMetric
          icon={Flame}
          iconClassName={styles.burnedIcon}
          label="Burned"
          value={burnedCalories}
          unit="kcal"
        />
      </div>

      <div className={styles.divider} />

      <div className={styles.macroGrid}>
        {visibleMacroCards.map((macro) => (
          <MacroRing key={macro.key} macro={macro} />
        ))}
      </div>
    </Card>
  );
}

function ProgressRing({ progress, radius, color, className = '' }) {
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${RING_VIEWBOX_SIZE} ${RING_VIEWBOX_SIZE}`}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        className={styles.ringTrack}
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={radius}
        fill="none"
        stroke={EMPTY_TRACK_COLOR}
      />
      <circle
        className={styles.ringProgress}
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={radius}
        fill="none"
        stroke={color}
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
}

function SideMetric({ icon: Icon, iconClassName = '', label, value, unit }) {
  return (
    <div className={styles.sideMetric}>
      <div className={styles.sideLabel}>
        <Icon className={iconClassName} size={12} strokeWidth={2.25} aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className={styles.sideValue}>{formatWholeNumber(value)}</div>
      <div className={styles.sideUnit}>{unit}</div>
    </div>
  );
}

function MacroRing({ macro }) {
  const progress = clampRatio(macro.current, macro.target);
  const current = formatWholeNumber(macro.current);
  const target = formatWholeNumber(macro.target);

  return (
    <div className={styles.macroItem}>
      <div className={styles.macroRingWrap} aria-label={`${macro.label}: ${current} of ${target}${macro.unit}`}>
        <ProgressRing
          progress={progress}
          radius={MACRO_RING_RADIUS}
          color={macro.color}
          className={styles.macroSvg}
        />
        <div className={styles.macroCenter}>
          <div className={styles.macroValue}>{current}</div>
          <div className={styles.macroTarget}>/ {target} {macro.unit}</div>
        </div>
      </div>
      <div className={styles.macroLabel}>{macro.label}</div>
    </div>
  );
}
