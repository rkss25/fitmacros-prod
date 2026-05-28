import { appIcons } from '../../../components/ui/appIcons';

import { buildEngineProjectionReportViewModel } from '../../../core/engine/indexPublic';

import DialogOverlay from '../../../components/ui/overlays/DialogOverlay';
import Card from '../../../components/ui/Card';
import DragScrollRegion from '../../../components/ui/DragScrollRegion';
import ProjectionReportPdfButton from './ProjectionReportPdfButton';
import styles from './ProjectionDetailedReportOverlay.module.css';

export default function ProjectionDetailedReportOverlay({
  onClose,
  scenario,
  referenceMetrics,
  macroPlan,
  metrics,
  adaptiveRecommendation,
  chart,
  insights,
  sensitivities,
  checkpoints,
  plateau,
  targetDatePlan,
}) {
  const { displaySensitivities, displayPlateau, displayInsights } =
    buildEngineProjectionReportViewModel({
      scenario,
      macroPlan,
      plateau,
      insights,
      sensitivities,
    });

  return (
    <DialogOverlay
      open
      onClose={onClose}
      className={styles.overlayWrap}
      backdropClassName={styles.overlayBackdrop}
      panelLayerClassName={styles.overlayPanelWrap}
      ariaLabel="Projection report"
      backdropAs="div"
      closeOnBackdrop
      closeOnEscape
      scrollable
    >
        <Card className={styles.overlayCard} padding="14px">
          <div className={styles.overlayHeader}>
            <div className={styles.overlayHeaderCopy}>
              <div className={styles.overlayEyebrow}>Projection report</div>
              <div className={styles.overlayTitle}>Detailed simulator readout</div>
              <div className={styles.overlayDescription}>
                Projection curve, coach insights, sensitivities, plateau logic,
                and weekly checkpoints in one compact surface.
              </div>
            </div>

            <div className={styles.overlayHeaderActions}>
              <ProjectionReportPdfButton
                scenario={scenario}
                referenceMetrics={referenceMetrics}
                macroPlan={macroPlan}
                metrics={metrics}
                adaptiveRecommendation={adaptiveRecommendation}
                plateau={displayPlateau}
                targetDatePlan={targetDatePlan}
                sensitivities={displaySensitivities}
                insights={displayInsights}
                checkpoints={checkpoints}
              />

              <button type="button" onClick={onClose} className={styles.closeButton}>
                <X size={15} strokeWidth={2.2} />
              </button>
            </div>
          </div>

          <div className={styles.overlayContent}>
            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Projection"
                description="Best, realistic, and worst-case scenario curves."
              />
              <div className={styles.sectionSurface}>
                <ProjectionChart chart={chart} goal={scenario.goal} />
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Coach view"
                description="What the current setup is signalling right now."
              />

              <div className={styles.reportInsightGrid}>
                {displayInsights.map((item) => (
                  <InsightCard key={item.title} {...item} />
                ))}
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Sensitivity"
                description="See which small adjustments change the path most."
              />

              <div className={styles.reportSensitivityGrid}>
                {displaySensitivities.map((item) => (
                  <div key={item.id} className={styles.reportSensitivityCard}>
                    <div className={styles.reportSensitivityLabel}>{item.label}</div>
                    <div className={styles.reportSensitivityImpact}>
                      {item.impact}
                    </div>
                    <div className={styles.reportSensitivityDetail}>
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Feasibility"
                description="Plateau and deadline context for the current scenario."
              />

              <div className={styles.reportDualColumn}>
                <div className={styles.feasibilityPanel}>
                  <div className={styles.feasibilityTitle}>Plateau watch</div>
                  <div className={styles.feasibilityLabel}>
                    {displayPlateau.label}
                  </div>
                  <div className={styles.reportPlateauList}>
                    {(displayPlateau.reasons.length
                      ? displayPlateau.reasons
                      : ['No major plateau signal stands out yet.']
                    ).map((reason) => (
                      <div key={reason} className={styles.reportPlateauItem}>
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>

                {targetDatePlan ? (
                  <div className={styles.feasibilityPanel}>
                    <div className={styles.feasibilityTitle}>Target date</div>
                    <div className={styles.feasibilityLabel}>
                      {targetDatePlan.realismLabel}
                    </div>
                    <div className={styles.reportPlateauItem}>
                      {targetDatePlan.detail}
                    </div>
                  </div>
                ) : null}
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Weekly path"
                description="Drag horizontally on desktop or swipe on touch devices."
              />

              <DragScrollRegion
                className={styles.weeklyScrollWrap}
                contentClassName={styles.weeklyScrollContent}
              >
                {checkpoints.map((point) => (
                  <div key={point.week} className={styles.weeklyCarouselCard}>
                    <div className={styles.weeklyCarouselLabel}>{point.label}</div>
                    <div className={styles.weeklyCarouselValue}>
                      {point.weight} kg
                    </div>
                    <div className={styles.weeklyCarouselMeta}>
                      {point.week === 0
                        ? 'Starting point'
                        : `${formatSigned(point.weeklyChange)} kg this week`}
                    </div>
                    <div className={styles.weeklyCarouselMeta}>
                      {point.tdee} TDEE · {point.effectiveIntake} intake
                    </div>
                    <div className={styles.weeklyCarouselMeta}>
                      {point.distanceFromGoal} kg from goal
                    </div>
                  </div>
                ))}
              </DragScrollRegion>
            </section>
          </div>

          <div className={styles.reportEndCap}>
            <div className={styles.reportEndRule} />
            <div className={styles.reportEndLabel}>End of report</div>
          </div>
        </Card>
    </DialogOverlay>
  );
}

function CompactSectionHeader({ title, description }) {
  return (
    <div className={styles.sectionHeader}>
      <div className={styles.sectionTitle}>{title}</div>
      <div className={styles.sectionDescription}>{description}</div>
    </div>
  );
}

function InsightCard({ title, body, tone = 'default' }) {
  const toneClass =
    tone === 'warning'
      ? styles.insightWarning
      : tone === 'success'
      ? styles.insightSuccess
      : '';

  return (
    <div className={[styles.insightCard, toneClass].filter(Boolean).join(' ')}>
      <div className={styles.insightTitle}>{title}</div>
      <div className={styles.insightBody}>{body}</div>
    </div>
  );
}

function ProjectionChart({ chart, goal }) {
  if (!chart?.points?.length) {
    return null;
  }

  const width = 720;
  const height = 228;
  const padding = { top: 14, right: 14, bottom: 28, left: 38 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const stepX =
    chart.points.length > 1 ? innerWidth / (chart.points.length - 1) : 0;

  const mapY = (value) => {
    const progress = (value - chart.yMin) / (chart.yMax - chart.yMin || 1);
    return height - padding.bottom - progress * innerHeight;
  };

  const realisticPoints = chart.points
    .map((point, index) => {
      const x = padding.left + index * stepX;
      const y = mapY(point.realisticWeight);
      return `${x},${y}`;
    })
    .join(' ');

  const bestPoints = chart.points
    .map((point, index) => {
      const x = padding.left + index * stepX;
      const y = mapY(point.bestWeight);
      return `${x},${y}`;
    })
    .join(' ');

  const worstPoints = chart.points
    .map((point, index) => {
      const x = padding.left + index * stepX;
      const y = mapY(point.worstWeight);
      return `${x},${y}`;
    })
    .join(' ');

  const targetY = mapY(chart.points[0].targetWeight);
  const ticks = buildYAxisTicks(chart.yMin, chart.yMax, 5);
  const latest = chart.points[chart.points.length - 1];

  return (
    <div className={styles.chartWrap}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.chartSvg}
        role="img"
        aria-label="Weight projection scenarios chart"
      >
        {ticks.map((tick) => {
          const y = mapY(tick);
          return (
            <g key={tick}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                stroke="var(--divider)"
                strokeDasharray="4 6"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--text-soft)"
                fontWeight="700"
              >
                {tick.toFixed(1)}
              </text>
            </g>
          );
        })}

        <line
          x1={padding.left}
          x2={width - padding.right}
          y1={targetY}
          y2={targetY}
          stroke="var(--accent)"
          strokeDasharray="7 6"
        />

        <text
          x={width - padding.right}
          y={targetY - 7}
          textAnchor="end"
          fontSize="10"
          fill="var(--accent)"
          fontWeight="700"
        >
          Target {chart.points[0].targetWeight} kg
        </text>

        <polyline
          points={worstPoints}
          fill="none"
          stroke="color-mix(in srgb, var(--danger) 72%, var(--text-soft) 28%)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.78"
        />

        <polyline
          points={bestPoints}
          fill="none"
          stroke="color-mix(in srgb, var(--success) 74%, var(--accent) 26%)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.82"
        />

        <polyline
          points={realisticPoints}
          fill="none"
          stroke="var(--premium)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {chart.points.map((point, index) => {
          const x = padding.left + index * stepX;
          const y = mapY(point.realisticWeight);
          const active = point.week === latest.week;

          return (
            <g key={point.week}>
              <circle
                cx={x}
                cy={y}
                r={active ? 4 : 3}
                fill={active ? 'var(--accent)' : 'var(--premium)'}
              />
              <title>{`${point.label}: ${point.realisticWeight} kg`}</title>
            </g>
          );
        })}

        {chart.points.map((point, index) => {
          const x = padding.left + index * stepX;

          return (
            <text
              key={`x-${point.week}`}
              x={x}
              y={height - 10}
              textAnchor="middle"
              fontSize="10"
              fill="var(--text-soft)"
              fontWeight="700"
            >
              {index === 0 ||
              index === chart.points.length - 1 ||
              index % 2 === 0
                ? point.week
                : ''}
            </text>
          );
        })}
      </svg>

      <div className={styles.chartLegend}>
        <LegendPill label="Worst case" tone="warning" />
        <LegendPill label="Realistic" tone="premium" />
        <LegendPill label="Best case" tone="success" />
        <LegendPill
          label={goal === 'maintain' ? 'Maintenance target' : 'Target line'}
          tone="accent"
        />
      </div>
    </div>
  );
}

function LegendPill({ label, tone }) {
  const toneClass =
    tone === 'warning'
      ? styles.legendWarning
      : tone === 'success'
      ? styles.legendSuccess
      : tone === 'accent'
      ? styles.legendAccent
      : styles.legendPremium;

  return <div className={[styles.legendPill, toneClass].join(' ')}>{label}</div>;
}

function buildYAxisTicks(min, max, count) {
  if (count <= 1) {
    return [min, max];
  }

  const step = (max - min) / (count - 1 || 1);
  return Array.from({ length: count }, (_, index) =>
    roundDisplay(min + step * index, 1)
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

// FILE: /src/features/projection/components/ProjectionDetailedReportOverlay.jsx
