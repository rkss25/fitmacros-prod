import { X } from 'lucide-react';

import Card from '../../../components/ui/Card';
import DragScrollRegion from '../../../components/ui/DragScrollRegion';
import ProjectionReportPdfButton from './ProjectionReportPdfButton';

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
  const displaySensitivities = buildDisplaySensitivities({
    scenario,
    sensitivities,
  });
  const displayPlateau = buildDisplayPlateauState({
    plateau,
    scenario,
    macroPlan,
  });
  const displayInsights = buildDisplayInsights({
    insights,
    scenario,
    displaySensitivities,
  });

  return (
    <div style={overlayWrapStyle}>
      <div style={overlayBackdropStyle} onClick={onClose} />
      <div style={overlayPanelWrapStyle}>
        <Card style={overlayCardStyle} padding="14px">
          <div style={overlayHeaderStyle}>
            <div style={overlayHeaderCopyStyle}>
              <div style={overlayEyebrowStyle}>Projection report</div>
              <div style={overlayTitleStyle}>Detailed simulator readout</div>
              <div style={overlayDescriptionStyle}>
                Projection curve, coach insights, sensitivities, plateau logic,
                and weekly checkpoints in one compact surface.
              </div>
            </div>

            <div style={overlayHeaderActionsStyle}>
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

              <button type="button" onClick={onClose} style={closeButtonStyle}>
                <X size={15} strokeWidth={2.2} />
              </button>
            </div>
          </div>

          <div style={overlayContentStyle}>
            <section style={reportSectionStyle}>
              <CompactSectionHeader
                title="Projection"
                description="Best, realistic, and worst-case scenario curves."
              />
              <div style={sectionSurfaceStyle}>
                <ProjectionChart chart={chart} goal={scenario.goal} />
              </div>
            </section>

            <section style={reportSectionStyle}>
              <CompactSectionHeader
                title="Coach view"
                description="What the current setup is signalling right now."
              />

              <div style={reportInsightGridStyle}>
                {displayInsights.map((item) => (
                  <InsightCard key={item.title} {...item} />
                ))}
              </div>
            </section>

            <section style={reportSectionStyle}>
              <CompactSectionHeader
                title="Sensitivity"
                description="See which small adjustments change the path most."
              />

              <div style={reportSensitivityGridStyle}>
                {displaySensitivities.map((item) => (
                  <div key={item.id} style={reportSensitivityCardStyle}>
                    <div style={reportSensitivityLabelStyle}>{item.label}</div>
                    <div style={reportSensitivityImpactStyle}>
                      {item.impact}
                    </div>
                    <div style={reportSensitivityDetailStyle}>
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section style={reportSectionStyle}>
              <CompactSectionHeader
                title="Feasibility"
                description="Plateau and deadline context for the current scenario."
              />

              <div style={reportDualColumnStyle}>
                <div style={feasibilityPanelStyle}>
                  <div style={feasibilityTitleStyle}>Plateau watch</div>
                  <div style={feasibilityLabelStyle}>
                    {displayPlateau.label}
                  </div>
                  <div style={reportPlateauListStyle}>
                    {(displayPlateau.reasons.length
                      ? displayPlateau.reasons
                      : ['No major plateau signal stands out yet.']
                    ).map((reason) => (
                      <div key={reason} style={reportPlateauItemStyle}>
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>

                {targetDatePlan ? (
                  <div style={feasibilityPanelStyle}>
                    <div style={feasibilityTitleStyle}>Target date</div>
                    <div style={feasibilityLabelStyle}>
                      {targetDatePlan.realismLabel}
                    </div>
                    <div style={reportPlateauItemStyle}>
                      {targetDatePlan.detail}
                    </div>
                  </div>
                ) : null}
              </div>
            </section>

            <section style={reportSectionStyle}>
              <CompactSectionHeader
                title="Weekly path"
                description="Drag horizontally on desktop or swipe on touch devices."
              />

              <DragScrollRegion
                style={weeklyScrollWrapStyle}
                contentStyle={weeklyScrollContentStyle}
              >
                {checkpoints.map((point) => (
                  <div key={point.week} style={weeklyCarouselCardStyle}>
                    <div style={weeklyCarouselLabelStyle}>{point.label}</div>
                    <div style={weeklyCarouselValueStyle}>
                      {point.weight} kg
                    </div>
                    <div style={weeklyCarouselMetaStyle}>
                      {point.week === 0
                        ? 'Starting point'
                        : `${formatSigned(point.weeklyChange)} kg this week`}
                    </div>
                    <div style={weeklyCarouselMetaStyle}>
                      {point.tdee} TDEE · {point.effectiveIntake} intake
                    </div>
                    <div style={weeklyCarouselMetaStyle}>
                      {point.distanceFromGoal} kg from goal
                    </div>
                  </div>
                ))}
              </DragScrollRegion>
            </section>
          </div>

          <div style={reportEndCapStyle}>
            <div style={reportEndRuleStyle} />
            <div style={reportEndLabelStyle}>End of report</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function buildDisplaySensitivities({ scenario, sensitivities }) {
  return sensitivities.map((item) => {
    if (
      item.id === 'plus-10-consistency' &&
      Number(scenario.consistency) >= 100
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Consistency is already at 100%, so the stronger levers are calories, bias, or target pacing.',
      };
    }

    if (
      item.id === 'plus-10-protein-adherence' &&
      Number(scenario.proteinAdherence) >= 100
    ) {
      return {
        ...item,
        impact: 'already maxed in this scenario',
        detail:
          'Protein adherence is already at 100%, so plan quality now depends more on total calories and execution consistency.',
      };
    }

    return item;
  });
}

function buildDisplayPlateauState({ plateau, scenario, macroPlan }) {
  const nextReasons = [...(plateau?.reasons || [])];
  let nextLabel = plateau?.label || 'Not likely yet';

  if (
    Number(scenario.consistency) >= 95 &&
    Number(scenario.proteinAdherence) >= 95 &&
    macroPlan?.proteinAdequacyLabel !== 'low'
  ) {
    nextLabel =
      nextLabel === 'High plateau risk' ? 'Moderate risk' : 'Not likely yet';

    if (!nextReasons.length) {
      nextReasons.push(
        'Execution quality is very strong, so plateau risk is being driven more by calories and adaptation than by behaviour.'
      );
    }
  }

  if (Number(scenario.proteinAdherence) < 75) {
    nextReasons.unshift(
      'Protein adherence is low enough to weaken recovery and lean-mass retention even if scale weight keeps moving.'
    );
  }

  return {
    ...plateau,
    label: nextLabel,
    reasons: Array.from(new Set(nextReasons)),
  };
}

function buildDisplayInsights({ insights, scenario, displaySensitivities }) {
  const consistencySensitivity = displaySensitivities.find(
    (item) => item.id === 'plus-10-consistency'
  );
  const proteinSensitivity = displaySensitivities.find(
    (item) => item.id === 'plus-10-protein-adherence'
  );
  const biasSensitivity = displaySensitivities.find(
    (item) => item.id === 'bias-correction'
  );

  return insights.map((item) => {
    if (item.title !== 'Trade-off') {
      return item;
    }

    if (
      Number(scenario.consistency) >= 100 &&
      Number(scenario.proteinAdherence) >= 100
    ) {
      return {
        ...item,
        body: `${
          biasSensitivity?.label || 'Bias correction'
        } now matters more because execution quality is already near max.`,
      };
    }

    if (Number(scenario.consistency) <= Number(scenario.proteinAdherence)) {
      return {
        ...item,
        body: `${consistencySensitivity?.label || '+10% consistency'} ${String(
          consistencySensitivity?.impact ||
            'changes the projection meaningfully'
        ).toLowerCase()}. In many cases, better execution beats a harsher calorie target.`,
      };
    }

    return {
      ...item,
      body: `${proteinSensitivity?.label || '+10% protein adherence'} ${String(
        proteinSensitivity?.impact || 'changes plan quality meaningfully'
      ).toLowerCase()}. When scale speed is close, protein execution often improves plan quality more than pushing calories lower.`,
    };
  });
}

function CompactSectionHeader({ title, description }) {
  return (
    <div style={sectionHeaderStyle}>
      <div style={sectionTitleStyle}>{title}</div>
      <div style={sectionDescriptionStyle}>{description}</div>
    </div>
  );
}

function InsightCard({ title, body, tone = 'default' }) {
  const toneStyle =
    tone === 'warning'
      ? insightWarningStyle
      : tone === 'success'
      ? insightSuccessStyle
      : null;

  return (
    <div style={{ ...insightCardStyle, ...toneStyle }}>
      <div style={insightTitleStyle}>{title}</div>
      <div style={insightBodyStyle}>{body}</div>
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
    <div style={chartWrapStyle}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={chartSvgStyle}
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

      <div style={chartLegendStyle}>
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
  const toneStyle =
    tone === 'warning'
      ? legendWarningStyle
      : tone === 'success'
      ? legendSuccessStyle
      : tone === 'accent'
      ? legendAccentStyle
      : legendPremiumStyle;

  return <div style={{ ...legendPillStyle, ...toneStyle }}>{label}</div>;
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

const overlayWrapStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 50,
  height: '100dvh',
  overflow: 'hidden',
};

const overlayBackdropStyle = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(7, 11, 24, 0.48)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
};

const overlayPanelWrapStyle = {
  position: 'relative',
  zIndex: 1,
  height: '100dvh',
  minHeight: '100dvh',
  overflowY: 'auto',
  padding:
    'calc(var(--header-offset-height) + 8px) max(10px, var(--safe-area-right)) max(56px, var(--safe-area-bottom)) max(10px, var(--safe-area-left))',
  boxSizing: 'border-box',
  overscrollBehavior: 'contain',
};

const overlayCardStyle = {
  width: 'min(var(--content-max-width), 100%)',
  minHeight: 'calc(100dvh - var(--header-offset-height) - 72px)',
  margin: '0 auto',
  display: 'grid',
  gap: 12,
  background:
    'color-mix(in srgb, var(--surface) 94%, rgba(12, 18, 32, 0.68) 6%)',
};

const overlayHeaderStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 10,
};

const overlayHeaderCopyStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
  flex: 1,
};

const overlayHeaderActionsStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  flexShrink: 0,
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
};

const overlayEyebrowStyle = {
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-soft)',
};

const overlayTitleStyle = {
  fontSize: '14px',
  fontWeight: 700,
  lineHeight: 1.2,
  color: 'var(--text)',
};

const overlayDescriptionStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const closeButtonStyle = {
  width: 30,
  height: 30,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-strong)',
  color: 'var(--text)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  flexShrink: 0,
};

const overlayContentStyle = {
  display: 'grid',
  gap: 12,
  paddingBottom: 8,
};

const reportSectionStyle = {
  display: 'grid',
  gap: 10,
  paddingTop: 2,
};

const sectionSurfaceStyle = {
  padding: '10px',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
};

const sectionHeaderStyle = {
  display: 'grid',
  gap: 2,
};

const sectionTitleStyle = {
  fontSize: '12px',
  fontWeight: 700,
  lineHeight: 1.2,
  color: 'var(--text)',
};

const sectionDescriptionStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const chartWrapStyle = {
  display: 'grid',
  gap: 8,
};

const chartSvgStyle = {
  width: '100%',
  height: 'auto',
  display: 'block',
};

const chartLegendStyle = {
  display: 'flex',
  gap: '6px 8px',
  flexWrap: 'wrap',
};

const legendPillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 22,
  padding: '0 7px',
  borderRadius: 999,
  fontSize: '11px',
  fontWeight: 700,
  whiteSpace: 'nowrap',
};

const legendWarningStyle = {
  background:
    'color-mix(in srgb, var(--danger) 12%, var(--surface-strong) 88%)',
  color: 'var(--text)',
  border: '1px solid color-mix(in srgb, var(--danger) 22%, var(--divider))',
};

const legendSuccessStyle = {
  background:
    'color-mix(in srgb, var(--success) 12%, var(--surface-strong) 88%)',
  color: 'var(--text)',
  border: '1px solid color-mix(in srgb, var(--success) 22%, var(--divider))',
};

const legendAccentStyle = {
  background:
    'color-mix(in srgb, var(--accent) 14%, var(--surface-strong) 86%)',
  color: 'var(--text)',
  border: '1px solid color-mix(in srgb, var(--accent) 22%, var(--divider))',
};

const legendPremiumStyle = {
  background:
    'color-mix(in srgb, var(--premium) 12%, var(--surface-strong) 88%)',
  color: 'var(--text)',
  border: '1px solid color-mix(in srgb, var(--premium) 22%, var(--divider))',
};

const reportInsightGridStyle = {
  display: 'grid',
  gap: 8,
};

const insightCardStyle = {
  display: 'grid',
  gap: 3,
  padding: '10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
};

const insightWarningStyle = {
  borderColor: 'color-mix(in srgb, var(--danger) 18%, var(--divider))',
  background: 'color-mix(in srgb, var(--danger) 6%, var(--surface) 94%)',
};

const insightSuccessStyle = {
  borderColor: 'color-mix(in srgb, var(--success) 18%, var(--divider))',
  background: 'color-mix(in srgb, var(--success) 6%, var(--surface) 94%)',
};

const insightTitleStyle = {
  fontSize: '11px',
  fontWeight: 700,
  lineHeight: 1.2,
  color: 'var(--text)',
};

const insightBodyStyle = {
  fontSize: '11px',
  lineHeight: 1.4,
  color: 'var(--text-muted)',
};

const reportSensitivityGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(148px, 1fr))',
  gap: '8px 10px',
};

const reportSensitivityCardStyle = {
  display: 'grid',
  gap: 3,
  padding: '10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
};

const reportSensitivityLabelStyle = {
  fontSize: '11px',
  fontWeight: 700,
  color: 'var(--text-soft)',
  lineHeight: 1.2,
};

const reportSensitivityImpactStyle = {
  fontSize: '12px',
  fontWeight: 700,
  color: 'var(--text)',
  lineHeight: 1.25,
};

const reportSensitivityDetailStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const reportDualColumnStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: '8px 10px',
};

const feasibilityPanelStyle = {
  display: 'grid',
  gap: 4,
  padding: '10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
};

const feasibilityTitleStyle = {
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: 'var(--text-soft)',
};

const feasibilityLabelStyle = {
  fontSize: '12px',
  fontWeight: 700,
  color: 'var(--text)',
};

const reportPlateauListStyle = {
  display: 'grid',
  gap: 3,
};

const reportPlateauItemStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const weeklyScrollWrapStyle = {
  paddingBottom: 10,
  paddingRight: 2,
};

const weeklyScrollContentStyle = {
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(148px, 1fr)',
  gap: 8,
};

const weeklyCarouselCardStyle = {
  display: 'grid',
  gap: 3,
  padding: '10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  minWidth: 0,
};

const weeklyCarouselLabelStyle = {
  fontSize: '11px',
  fontWeight: 700,
  color: 'var(--text-soft)',
};

const weeklyCarouselValueStyle = {
  fontSize: '12px',
  fontWeight: 800,
  color: 'var(--text)',
};

const weeklyCarouselMetaStyle = {
  fontSize: '11px',
  lineHeight: 1.35,
  color: 'var(--text-muted)',
};

const reportEndCapStyle = {
  display: 'grid',
  gap: 8,
  paddingTop: 4,
  paddingBottom: 4,
};

const reportEndRuleStyle = {
  height: 1,
  width: '100%',
  background: 'var(--divider)',
};

const reportEndLabelStyle = {
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-soft)',
  textAlign: 'center',
};

// FILE: /src/features/projection/components/ProjectionDetailedReportOverlay.jsx
