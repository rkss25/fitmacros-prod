import { memo, useMemo } from 'react';
import { Target } from 'lucide-react';
import { Cell, Pie, PieChart } from 'recharts';

import Card from '../../../../components/ui/Card';
import {
  calculateProgressPercent,
  getAdherenceTone,
  HERO_CARD_ICON_SIZE,
  HERO_CARD_ICON_STROKE,
  heroCardStyles,
} from './heroCardPrimitives';

const CHART_SIZE = 120;
const CHART_CENTER = CHART_SIZE / 2;
const RINGS = Object.freeze([
  { key: 'protein', label: 'P', color: 'var(--macro-protein)', innerRadius: 38, outerRadius: 46 },
  { key: 'carbs', label: 'C', color: 'var(--macro-carbs)', innerRadius: 27, outerRadius: 35 },
  { key: 'fat', label: 'F', color: 'var(--macro-fat)', innerRadius: 16, outerRadius: 24 },
]);

function buildRingData(percent, color) {
  const clamped = calculateProgressPercent(percent, 100);
  return [
    { name: 'progress', value: Math.max(clamped, 0.001), fill: color },
    {
      name: 'track',
      value: Math.max(100 - Math.min(clamped, 100), 0.001),
      fill: 'color-mix(in srgb, var(--text) 9%, transparent)',
    },
  ];
}

export default function MacroAdherenceHeroCard({
  actualProtein = 0,
  actualCarbs = 0,
  actualFat = 0,
  targetProtein = 0,
  targetCarbs = 0,
  targetFat = 0,
  animationKey = 0,
}) {
  const macroData = useMemo(() => {
    const items = {
      protein: {
        actual: Math.round(Number(actualProtein || 0)),
        target: Math.round(Number(targetProtein || 0)),
        percent: calculateProgressPercent(actualProtein, targetProtein),
      },
      carbs: {
        actual: Math.round(Number(actualCarbs || 0)),
        target: Math.round(Number(targetCarbs || 0)),
        percent: calculateProgressPercent(actualCarbs, targetCarbs),
      },
      fat: {
        actual: Math.round(Number(actualFat || 0)),
        target: Math.round(Number(targetFat || 0)),
        percent: calculateProgressPercent(actualFat, targetFat),
      },
    };

    return items;
  }, [actualProtein, actualCarbs, actualFat, targetProtein, targetCarbs, targetFat]);

  const activeTargets = Object.values(macroData).filter((macro) => macro.target > 0);
  const overallPercent = activeTargets.length
    ? Math.round(activeTargets.reduce((sum, macro) => sum + macro.percent, 0) / activeTargets.length)
    : 0;

  const tone = getAdherenceTone(overallPercent);
  const summaryLine = activeTargets.length
    ? `${activeTargets.length} active targets across protein, carbs, and fat.`
    : 'Set macro targets to track adherence.';

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleGroup}>
          <span style={heroCardStyles.titleIconWrap}>
            <Target size={HERO_CARD_ICON_SIZE} strokeWidth={HERO_CARD_ICON_STROKE} />
          </span>
          <div style={heroCardStyles.title}>Macro Adherence</div>
        </div>
        <div
          style={{
            ...heroCardStyles.tonePill,
            color: tone.color,
            background: tone.background,
          }}
        >
          {tone.label}
        </div>
      </div>

      <div style={bodyStyle}>
        <div style={chartWrapStyle}>
          <PieChart key={animationKey} width={CHART_SIZE} height={CHART_SIZE}>
            {RINGS.map((ring) => {
              const macro = macroData[ring.key];
              const ringData = buildRingData(macro.percent, ring.color);

              return (
                <Pie
                  key={ring.key}
                  data={ringData}
                  dataKey="value"
                  cx={CHART_CENTER}
                  cy={CHART_CENTER}
                  innerRadius={ring.innerRadius}
                  outerRadius={ring.outerRadius}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  isAnimationActive
                  animationBegin={0}
                  animationDuration={680}
                  animationEasing="ease-out"
                >
                  {ringData.map((entry, index) => (
                    <Cell key={`${ring.key}-${entry.name}-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              );
            })}
          </PieChart>
        </div>

        <div style={contentStyle}>
          <div style={primaryRowStyle}>
            <div style={heroCardStyles.primaryValue}>{overallPercent}</div>
            <div style={heroCardStyles.primaryUnit}>%</div>
          </div>
          <div style={statusLineStyle}>{tone.label}</div>
          <div style={supportLineStyle}>{summaryLine}</div>
          <div style={heroCardStyles.helperText}>Overall score follows the current average of active macro target percentages.</div>
        </div>
      </div>

      <div style={footerStyle}>
        {RINGS.map((ring) => {
          const macro = macroData[ring.key];
          return (
            <MacroChip
              key={ring.key}
              label={ring.label}
              value={macro.percent}
              color={ring.color}
              detail={`${macro.actual}/${macro.target || 0}g`}
            />
          );
        })}
      </div>
    </Card>
  );
}

const MacroChip = memo(function MacroChip({ label, value, color, detail }) {
  return (
    <div style={chipStyle}>
      <div style={chipTopRowStyle}>
        <span style={{ ...chipDotStyle, background: color }} />
        <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      </div>
      <div style={chipValueRowStyle}>
        <span style={{ ...heroCardStyles.compactFooterValue, color }}>{value}%</span>
        <span style={detailStyle}>{detail}</span>
      </div>
    </div>
  );
});

const cardStyle = {
  ...heroCardStyles.card,
};

const bodyStyle = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
};

const chartWrapStyle = {
  width: CHART_SIZE,
  height: CHART_SIZE,
  flexShrink: 0,
};

const contentStyle = {
  minWidth: 0,
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
};

const primaryRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 5,
  flexWrap: 'wrap',
};

const statusLineStyle = {
  fontSize: 'var(--type-size-label)',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text)',
  lineHeight: 1.15,
};

const supportLineStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-muted)',
  lineHeight: 1.35,
};

const footerStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const chipStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '8px 9px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--text) 5%, transparent)',
  minWidth: 0,
};

const chipTopRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
};

const chipDotStyle = {
  width: 7,
  height: 7,
  borderRadius: 999,
  flexShrink: 0,
};

const chipValueRowStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const detailStyle = {
  fontSize: '10px',
  lineHeight: 1.2,
  color: 'var(--text-muted)',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};
