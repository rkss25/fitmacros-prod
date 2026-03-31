import { useMemo } from 'react';
import { Cell, Pie, PieChart } from 'recharts';

import Card from '../../../../components/ui/Card';
import { typography } from '../../../../styles/typography';

// ─── Constants ────────────────────────────────────────────────────────────────

const MACRO_COLORS = {
  protein: 'var(--macro-protein)',
  carbs: 'var(--macro-carbs)',
  fat: 'var(--macro-fat)',
};

// Convert grams to kcal equivalents for ratio display
// Protein: 4 kcal/g · Carbs: 4 kcal/g · Fat: 9 kcal/g
function gramsToKcal(protein, carbs, fat) {
  return {
    protein: Number(protein || 0) * 4,
    carbs: Number(carbs || 0) * 4,
    fat: Number(fat || 0) * 9,
  };
}

function buildSplitSegments(protein, carbs, fat) {
  const kcal = gramsToKcal(protein, carbs, fat);
  const total = kcal.protein + kcal.carbs + kcal.fat;

  if (total <= 0) {
    return [
      { name: 'protein', value: 1, fill: 'color-mix(in srgb, var(--surface-alt) 80%, transparent)', pct: 0 },
      { name: 'carbs', value: 1, fill: 'color-mix(in srgb, var(--surface-alt) 60%, transparent)', pct: 0 },
      { name: 'fat', value: 1, fill: 'color-mix(in srgb, var(--surface-alt) 40%, transparent)', pct: 0 },
    ];
  }

  return [
    {
      name: 'protein',
      value: kcal.protein,
      fill: MACRO_COLORS.protein,
      pct: Math.round((kcal.protein / total) * 100),
    },
    {
      name: 'carbs',
      value: kcal.carbs,
      fill: MACRO_COLORS.carbs,
      pct: Math.round((kcal.carbs / total) * 100),
    },
    {
      name: 'fat',
      value: kcal.fat,
      fill: MACRO_COLORS.fat,
      pct: Math.round((kcal.fat / total) * 100),
    },
  ];
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function MacroSplitHeroCard({
  actualProtein = 0,
  actualCarbs = 0,
  actualFat = 0,
  targetProtein = 0,
  targetCarbs = 0,
  targetFat = 0,
}) {
  const actualSegments = useMemo(
    () => buildSplitSegments(actualProtein, actualCarbs, actualFat),
    [actualProtein, actualCarbs, actualFat],
  );

  const targetSegments = useMemo(
    () => buildSplitSegments(targetProtein, targetCarbs, targetFat),
    [targetProtein, targetCarbs, targetFat],
  );

  const hasActualData = useMemo(
    () => (Number(actualProtein) + Number(actualCarbs) + Number(actualFat)) > 0,
    [actualProtein, actualCarbs, actualFat],
  );

  const hasTargetData = useMemo(
    () => (Number(targetProtein) + Number(targetCarbs) + Number(targetFat)) > 0,
    [targetProtein, targetCarbs, targetFat],
  );

  // Delta between actual and target split for the dominant macro
  const splitInsight = useMemo(() => {
    if (!hasActualData || !hasTargetData) return null;

    const actualMap = Object.fromEntries(actualSegments.map((s) => [s.name, s.pct]));
    const targetMap = Object.fromEntries(targetSegments.map((s) => [s.name, s.pct]));

    const deltas = ['protein', 'carbs', 'fat'].map((key) => ({
      key,
      delta: actualMap[key] - targetMap[key],
    }));

    const biggest = deltas.reduce((max, d) =>
      Math.abs(d.delta) > Math.abs(max.delta) ? d : max,
    );

    if (Math.abs(biggest.delta) < 3) return 'Split matches target';

    const label = biggest.key.charAt(0).toUpperCase() + biggest.key.slice(1);
    return biggest.delta > 0
      ? `${label} ${biggest.delta}pp above target`
      : `${label} ${Math.abs(biggest.delta)}pp below target`;
  }, [actualSegments, targetSegments, hasActualData, hasTargetData]);

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={eyebrowStyle}>MACRO SPLIT</div>

      <div style={chartsRowStyle}>
        {/* Actual */}
        <SplitPie
          label="TODAY"
          segments={actualSegments}
          isEmpty={!hasActualData}
        />

        {/* Divider */}
        <div style={verticalDividerStyle} />

        {/* Target */}
        <SplitPie
          label="TARGET"
          segments={targetSegments}
          isEmpty={!hasTargetData}
        />
      </div>

      {/* Legend */}
      <div style={legendRowStyle}>
        {['protein', 'carbs', 'fat'].map((key) => (
          <LegendItem
            key={key}
            color={MACRO_COLORS[key]}
            label={key}
            actualPct={actualSegments.find((s) => s.name === key)?.pct ?? 0}
            targetPct={targetSegments.find((s) => s.name === key)?.pct ?? 0}
            hasData={hasActualData}
          />
        ))}
      </div>

      {splitInsight ? (
        <div style={insightStyle}>{splitInsight}</div>
      ) : null}
    </Card>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SplitPie({ label, segments, isEmpty }) {
  return (
    <div style={splitPieWrapStyle}>
      <div style={pieLabelStyle}>{label}</div>

      <PieChart width={80} height={80}>
        <Pie
          data={segments}
          cx={40}
          cy={40}
          innerRadius={isEmpty ? 28 : 22}
          outerRadius={36}
          dataKey="value"
          stroke="none"
          startAngle={90}
          endAngle={-270}
          paddingAngle={isEmpty ? 0 : 1.5}
          isAnimationActive
          animationDuration={600}
          animationEasing="ease-out"
        >
          {segments.map((entry, index) => (
            <Cell key={`split-${label}-${index}`} fill={entry.fill} />
          ))}
        </Pie>
      </PieChart>

      {/* Pct labels inside */}
      {!isEmpty ? (
        <div style={pieInnerLabelStyle}>
          <span style={pieInnerValueStyle}>{segments[0]?.pct}</span>
          <span style={pieInnerUnitStyle}>%P</span>
        </div>
      ) : (
        <div style={pieInnerLabelStyle}>
          <span style={pieEmptyStyle}>—</span>
        </div>
      )}
    </div>
  );
}

function LegendItem({ color, label, actualPct, targetPct, hasData }) {
  const delta = hasData ? actualPct - targetPct : null;

  return (
    <div style={legendItemStyle}>
      <span style={{ ...legendDotStyle, background: color }} />
      <span style={legendLabelStyle}>{label}</span>
      {hasData ? (
        <span style={legendPctStyle}>{actualPct}%</span>
      ) : null}
      {delta !== null && Math.abs(delta) >= 2 ? (
        <span style={{
          ...legendDeltaStyle,
          color: delta > 0 ? 'var(--warning, #ca8a04)' : 'var(--text-muted)',
        }}>
          {delta > 0 ? `+${delta}` : delta}
        </span>
      ) : null}
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const cardStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-2)',
  minHeight: 174,
  height: '100%',
};

const eyebrowStyle = {
  ...typography.miniCardLabel,
};

const chartsRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 'var(--space-3)',
  flex: 1,
};

const splitPieWrapStyle = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
};

const pieLabelStyle = {
  fontSize: '9px',
  fontWeight: 'var(--font-weight-bold)',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
};

const pieInnerLabelStyle = {
  position: 'absolute',
  top: 22,
  left: 0,
  right: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
};

const pieInnerValueStyle = {
  fontSize: '11px',
  fontWeight: 'var(--font-weight-bold)',
  color: 'var(--text)',
  letterSpacing: '-0.01em',
};

const pieInnerUnitStyle = {
  fontSize: '8px',
  color: 'var(--text-muted)',
  fontWeight: 'var(--font-weight-medium)',
  marginLeft: 1,
  marginTop: 2,
};

const pieEmptyStyle = {
  fontSize: '13px',
  color: 'var(--text-muted)',
};

const verticalDividerStyle = {
  width: 1,
  height: 64,
  background: 'color-mix(in srgb, var(--divider) 60%, transparent)',
  flexShrink: 0,
};

const legendRowStyle = {
  display: 'flex',
  gap: 'var(--space-3)',
  justifyContent: 'center',
};

const legendItemStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
};

const legendDotStyle = {
  width: 6,
  height: 6,
  borderRadius: 999,
  flexShrink: 0,
};

const legendLabelStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-muted)',
  textTransform: 'capitalize',
};

const legendPctStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
};

const legendDeltaStyle = {
  fontSize: '9px',
  fontWeight: 'var(--font-weight-semibold)',
};

const insightStyle = {
  fontSize: 'var(--type-size-caption)',
  color: 'var(--text-muted)',
  fontWeight: 'var(--font-weight-regular)',
  textAlign: 'center',
};
