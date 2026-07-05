import { useMemo, useState } from 'react';
import { appIcons } from '../../../components/ui/appIcons';
import { Cell, Pie, PieChart, Sector } from '../../../lib/charts/rechartsAdapter';

import Card from '../../../components/ui/Card';
import { DASHBOARD_CHART_COLORS } from '../lib/chartTheme';
import styles from './TodaySummaryHeroCard.module.css';

const CALORIE_INNER_RADIUS = '72%';
const CALORIE_OUTER_RADIUS = '88%';
const CALORIE_OVERAGE_INNER_RADIUS = '92%';
const CALORIE_OVERAGE_OUTER_RADIUS = '99%';
const MACRO_INNER_RADIUS = '70%';
const MACRO_OUTER_RADIUS = '88%';
const MACRO_OVERAGE_INNER_RADIUS = '92%';
const MACRO_OVERAGE_OUTER_RADIUS = '99%';
const EMPTY_TRACK_COLOR = DASHBOARD_CHART_COLORS.emptyTrack;
const OVERAGE_COLOR = DASHBOARD_CHART_COLORS.overage;
const FULL_RING_VALUE = 1;
const MIN_REMAINDER_SEGMENT = 0.001;
const MAX_OVERAGE_OVERLAY_RATIO = 1;
const TRACK_RING_CORNER_RADIUS = 0;
const COMPLETE_RING_CORNER_RADIUS = 0;
const CALORIE_RING_CORNER_RADIUS = 7;
const CALORIE_OVERAGE_CORNER_RADIUS = 5;
const MACRO_RING_CORNER_RADIUS = 5;
const MACRO_OVERAGE_CORNER_RADIUS = 4;

function toNonNegativeNumber(value) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return 0;
  }

  return Math.max(numericValue, 0);
}

function clampRatio(actual, target) {
  const safeActual = toNonNegativeNumber(actual);
  const safeTarget = toNonNegativeNumber(target);

  if (safeTarget <= 0) {
    return safeActual > 0 ? 1 : 0;
  }

  return Math.max(0, Math.min(safeActual / safeTarget, 1));
}

function getOverageAmount(actual, target) {
  const safeActual = toNonNegativeNumber(actual);
  const safeTarget = toNonNegativeNumber(target);

  if (safeTarget <= 0 || safeActual <= safeTarget) {
    return 0;
  }

  return safeActual - safeTarget;
}

function getOverageRatio(actual, target) {
  const safeTarget = toNonNegativeNumber(target);
  const overageAmount = getOverageAmount(actual, target);

  if (safeTarget <= 0 || overageAmount <= 0) {
    return 0;
  }

  return Math.min(overageAmount / safeTarget, MAX_OVERAGE_OVERLAY_RATIO);
}

function formatWholeNumber(value) {
  return Math.max(Math.round(Number(value || 0)), 0).toLocaleString('en-US');
}

function formatHeroNumber(value) {
  const wholeValue = Math.max(Math.round(Number(value || 0)), 0);

  if (wholeValue >= 10000) {
    const compactValue = wholeValue / 1000;
    const precision = wholeValue >= 100000 || wholeValue % 1000 === 0 ? 0 : 1;

    return `${compactValue.toFixed(precision).replace(/\.0$/, '')}K`;
  }

  return wholeValue.toLocaleString('en-US');
}

function formatTodayLabel() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function buildTrackSegments() {
  return [
    {
      name: 'Track',
      value: FULL_RING_VALUE,
      fill: EMPTY_TRACK_COLOR,
      opacity: 1,
    },
  ];
}

function buildProgressSegments(progress, color) {
  const safeProgress = Math.max(Math.min(progress, FULL_RING_VALUE), 0);

  if (safeProgress <= 0) {
    return [];
  }

  if (safeProgress >= FULL_RING_VALUE) {
    return [{ name: 'Completed', value: FULL_RING_VALUE, fill: color, opacity: 1 }];
  }

  return [
    {
      name: 'Logged',
      value: safeProgress,
      fill: color,
      opacity: 1,
    },
    {
      name: 'Hidden remainder',
      value: Math.max(FULL_RING_VALUE - safeProgress, MIN_REMAINDER_SEGMENT),
      fill: 'transparent',
      opacity: 0,
    },
  ];
}

function buildCompletedRingSegments(color) {
  return [{ name: 'Completed', value: FULL_RING_VALUE, fill: color, opacity: 1 }];
}

function buildOverageSegments(overageRatio) {
  const safeOverageRatio = Math.max(Math.min(overageRatio, FULL_RING_VALUE), 0);

  if (safeOverageRatio <= 0) {
    return [];
  }

  if (safeOverageRatio >= FULL_RING_VALUE) {
    return [
      {
        name: 'Overage',
        value: FULL_RING_VALUE,
        fill: OVERAGE_COLOR,
        opacity: 1,
      },
    ];
  }

  return [
    {
      name: 'Overage',
      value: Math.max(safeOverageRatio, MIN_REMAINDER_SEGMENT),
      fill: OVERAGE_COLOR,
      opacity: 1,
    },
    {
      name: 'Overlay remainder',
      value: Math.max(FULL_RING_VALUE - safeOverageRatio, MIN_REMAINDER_SEGMENT),
      fill: 'transparent',
      opacity: 0,
    },
  ];
}

function renderActiveRingShape(props) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, cornerRadius } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        cornerRadius={cornerRadius}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 1}
        outerRadius={outerRadius + 3}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.22}
        cornerRadius={cornerRadius}
      />
    </g>
  );
}

export default function TodaySummaryHeroCard({
  loggedCalories = 0,
  remainingCalories = 0,
  targetCalories = 0,
  burnedCalories = 0,
  macroCards = [],
  loading = false,
}) {
  const dateLabel = useMemo(() => formatTodayLabel(), []);
  const roundedRemaining = Math.max(Math.round(Number(remainingCalories || 0)), 0);
  const calorieProgress = clampRatio(loggedCalories, targetCalories);
  const calorieOverage = getOverageAmount(loggedCalories, targetCalories);
  const isCaloriesOverTarget = calorieOverage > 0;
  const calorieCenterValue = isCaloriesOverTarget ? calorieOverage : roundedRemaining;
  const calorieCenterLabel = isCaloriesOverTarget ? 'kcal over' : 'kcal left';
  const calorieColor =
    macroCards.find((card) => card.key === 'kcal')?.color ||
    DASHBOARD_CHART_COLORS.calories;
  const visibleMacroCards = useMemo(
    () => macroCards.filter((card) => card.key !== 'kcal').slice(0, 3),
    [macroCards]
  );

  if (loading) {
    return <TodaySummaryHeroCardSkeleton dateLabel={dateLabel} />;
  }

  return (
    <Card variant="hero" className={styles.card} padding="var(--space-5)">
      <div className={styles.dateRow} aria-label={dateLabel}>
        <span className={styles.dateText}>{dateLabel}</span>
      </div>

      <div className={styles.energyRow}>
        <SideMetric
          icon={appIcons.dashboard.eaten}
          iconClassName={styles.eatenIcon}
          label="Eaten"
          value={loggedCalories}
          unit="kcal"
        />

        <div
          className={styles.calorieRing}
          aria-label={`${formatWholeNumber(calorieCenterValue)} ${calorieCenterLabel}`}
        >
          <RechartsProgressRing
            value={loggedCalories}
            target={targetCalories}
            progress={calorieProgress}
            innerRadius={CALORIE_INNER_RADIUS}
            outerRadius={CALORIE_OUTER_RADIUS}
            cornerRadius={CALORIE_RING_CORNER_RADIUS}
            overageInnerRadius={CALORIE_OVERAGE_INNER_RADIUS}
            overageOuterRadius={CALORIE_OVERAGE_OUTER_RADIUS}
            overageCornerRadius={CALORIE_OVERAGE_CORNER_RADIUS}
            color={calorieColor}
            label="Calories progress"
          />
          <div
            className={styles.calorieRingCenter}
            data-state={isCaloriesOverTarget ? 'over' : 'normal'}
          >
            <div className={styles.calorieValue}>{formatHeroNumber(calorieCenterValue)}</div>
            <div className={styles.calorieLabel}>{calorieCenterLabel}</div>
          </div>
        </div>

        <SideMetric
          icon={appIcons.dashboard.burned}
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


function TodaySummaryHeroCardSkeleton({ dateLabel }) {
  return (
    <Card
      variant="hero"
      className={[styles.card, styles.loadingCard].join(' ')}
      padding="var(--space-5)"
      aria-busy="true"
      aria-label="Today summary loading"
    >
      <div className={styles.dateRow} aria-label={dateLabel}>
        <span className={styles.dateText}>{dateLabel}</span>
      </div>

      <div className={styles.energyRow}>
        <SideMetricPlaceholder icon={appIcons.dashboard.eaten} iconClassName={styles.eatenIcon} label="Eaten" />
        <div className={styles.calorieRing} aria-hidden="true">
          <div className={[styles.loadingRing, styles.loadingRingLarge].join(' ')} />
          <div className={styles.calorieRingCenter}>
            <div className={styles.loadingValue}>—</div>
            <div className={styles.loadingLabel}>kcal left</div>
          </div>
        </div>
        <SideMetricPlaceholder icon={appIcons.dashboard.burned} iconClassName={styles.burnedIcon} label="Burned" />
      </div>

      <div className={styles.divider} />

      <div className={styles.macroGrid} aria-hidden="true">
        {[
          ['protein', 'Protein'],
          ['carbs', 'Carbs'],
          ['fat', 'Fats'],
        ].map(([key, label]) => (
          <div key={key} className={styles.macroItem}>
            <div className={styles.macroRingWrap}>
              <div className={styles.loadingRing} />
              <div className={styles.macroCenter}>
                <div className={styles.loadingMacroValue}>—</div>
                <div className={styles.loadingMacroTarget}>/ — g</div>
              </div>
            </div>
            <div className={styles.macroLabel}>{label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SideMetricPlaceholder({ icon: Icon, iconClassName = '', label }) {
  return (
    <div className={styles.sideMetric} aria-hidden="true">
      <div className={styles.sideLabel}>
        <Icon className={iconClassName} size={13} strokeWidth={2.85} aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className={styles.loadingSideValue}>—</div>
      <div className={styles.sideUnit}>kcal</div>
    </div>
  );
}

function RechartsProgressRing({
  value,
  target,
  progress,
  innerRadius,
  outerRadius,
  cornerRadius,
  overageInnerRadius,
  overageOuterRadius,
  overageCornerRadius,
  color,
  label,
}) {
  const [activeRing, setActiveRing] = useState(null);
  const overageRatio = useMemo(() => getOverageRatio(value, target), [target, value]);
  const isOverTarget = overageRatio > 0;
  const trackData = useMemo(() => buildTrackSegments(), []);
  const progressData = useMemo(
    () => buildProgressSegments(progress, color),
    [color, progress]
  );
  const completedBaseData = useMemo(() => buildCompletedRingSegments(color), [color]);
  const overageData = useMemo(() => buildOverageSegments(overageRatio), [overageRatio]);

  function getActiveIndex(layerKey) {
    return activeRing?.layer === layerKey ? activeRing.index : undefined;
  }

  function renderRingPie({
    data,
    layerKey,
    segmentKey,
    layerInnerRadius = innerRadius,
    layerOuterRadius = outerRadius,
    layerCornerRadius = cornerRadius,
    interactive = true,
    animated = true,
  }) {
    if (!data.length) {
      return null;
    }

    return (
      <Pie
        activeIndex={interactive ? getActiveIndex(layerKey) : undefined}
        activeShape={interactive ? renderActiveRingShape : undefined}
        data={data}
        data-ring-layer={layerKey}
        cx="50%"
        cy="50%"
        innerRadius={layerInnerRadius}
        outerRadius={layerOuterRadius}
        cornerRadius={layerCornerRadius}
        dataKey="value"
        onMouseEnter={
          interactive ? (_, index) => setActiveRing({ layer: layerKey, index }) : undefined
        }
        stroke="none"
        startAngle={90}
        endAngle={-270}
        isAnimationActive={animated}
        animationDuration={680}
        animationEasing="ease-out"
      >
        {data.map((entry, index) => (
          <Cell
            key={`${layerKey}-${entry.name}-${index}`}
            data-ring-segment={`${segmentKey}-${entry.name.toLowerCase().replaceAll(' ', '-')}`}
            fill={entry.fill}
            fillOpacity={entry.opacity ?? 1}
          />
        ))}
      </Pie>
    );
  }

  return (
    <div
      className={styles.ringChart}
      data-chart-engine="recharts"
      data-ring-state={isOverTarget ? 'over-target' : progress >= 1 ? 'complete' : 'under-target'}
      aria-label={label}
      role="img"
      onMouseLeave={() => setActiveRing(null)}
    >
      <PieChart width={120} height={120}>
          {renderRingPie({
            data: trackData,
            layerKey: 'track',
            segmentKey: 'track',
            layerCornerRadius: TRACK_RING_CORNER_RADIUS,
            interactive: false,
            animated: false,
          })}
          {isOverTarget ? (
            <>
              {renderRingPie({
                data: completedBaseData,
                layerKey: 'completed-base',
                segmentKey: 'base',
                layerCornerRadius: COMPLETE_RING_CORNER_RADIUS,
              })}
              {renderRingPie({
                data: overageData,
                layerKey: 'overage-overlay',
                segmentKey: 'overage',
                layerInnerRadius: overageInnerRadius,
                layerOuterRadius: overageOuterRadius,
                layerCornerRadius:
                  overageRatio >= FULL_RING_VALUE ? COMPLETE_RING_CORNER_RADIUS : overageCornerRadius,
              })}
            </>
          ) : (
            renderRingPie({
              data: progressData,
              layerKey: progress >= 1 ? 'completed' : 'progress',
              segmentKey: progress >= 1 ? 'completed' : 'progress',
              layerCornerRadius:
                progress >= FULL_RING_VALUE ? COMPLETE_RING_CORNER_RADIUS : cornerRadius,
            })
          )}
        </PieChart>
    </div>
  );
}

function SideMetric({ icon: Icon, iconClassName = '', label, value, unit }) {
  return (
    <div className={styles.sideMetric}>
      <div className={styles.sideLabel}>
        <Icon className={iconClassName} size={13} strokeWidth={2.85} aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className={styles.sideValue}>{formatHeroNumber(value)}</div>
      <div className={styles.sideUnit}>{unit}</div>
    </div>
  );
}

function MacroRing({ macro }) {
  const progress = clampRatio(macro.current, macro.target);
  const overageAmount = getOverageAmount(macro.current, macro.target);
  const isOverTarget = overageAmount > 0;
  const current = formatHeroNumber(macro.current);
  const target = formatHeroNumber(macro.target);
  const fullCurrent = formatWholeNumber(macro.current);
  const fullTarget = formatWholeNumber(macro.target);
  const ariaLabel = isOverTarget
    ? `${macro.label}: ${fullCurrent} of ${fullTarget}${macro.unit}, ${formatWholeNumber(overageAmount)} ${macro.unit} over`
    : `${macro.label}: ${fullCurrent} of ${fullTarget}${macro.unit}`;

  return (
    <div className={styles.macroItem}>
      <div className={styles.macroRingWrap} aria-label={ariaLabel}>
        <RechartsProgressRing
          value={macro.current}
          target={macro.target}
          progress={progress}
          innerRadius={MACRO_INNER_RADIUS}
          outerRadius={MACRO_OUTER_RADIUS}
          cornerRadius={MACRO_RING_CORNER_RADIUS}
          overageInnerRadius={MACRO_OVERAGE_INNER_RADIUS}
          overageOuterRadius={MACRO_OVERAGE_OUTER_RADIUS}
          overageCornerRadius={MACRO_OVERAGE_CORNER_RADIUS}
          color={macro.color}
          label={`${macro.label} progress`}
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
