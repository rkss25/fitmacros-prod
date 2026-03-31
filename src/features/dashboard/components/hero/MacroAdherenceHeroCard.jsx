import { memo, useMemo } from 'react';
import { Cell, Pie, PieChart } from 'recharts';

import Card from '../../../../components/ui/Card';
import {
  clampPercent,
  getAdherenceTone,
  getHeroTitleIcon,
  HERO_DONUT_SIZE,
  heroCardStyles,
} from './heroCardPrimitives';

const RINGS = Object.freeze([
  { key: 'protein', label: 'Protein', color: 'var(--macro-protein)', innerRadius: 38, outerRadius: 46 },
  { key: 'carbs', label: 'Carbs', color: 'var(--macro-carbs)', innerRadius: 28, outerRadius: 35 },
  { key: 'fat', label: 'Fat', color: 'var(--macro-fat)', innerRadius: 18, outerRadius: 25 },
]);
const MacroAdherenceTitleIcon = getHeroTitleIcon('Macro Adherence');

function getPercent(actual, target) {
  const safeActual = Number(actual || 0);
  const safeTarget = Number(target || 0);
  if (!safeTarget) return 0;
  return clampPercent((safeActual / safeTarget) * 100);
}

function buildRingData(percent, color) {
  const clamped = clampPercent(percent);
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
        percent: getPercent(actualProtein, targetProtein),
      },
      carbs: {
        actual: Math.round(Number(actualCarbs || 0)),
        target: Math.round(Number(targetCarbs || 0)),
        percent: getPercent(actualCarbs, targetCarbs),
      },
      fat: {
        actual: Math.round(Number(actualFat || 0)),
        target: Math.round(Number(targetFat || 0)),
        percent: getPercent(actualFat, targetFat),
      },
    };

    return items;
  }, [actualProtein, actualCarbs, actualFat, targetProtein, targetCarbs, targetFat]);

  const availablePercents = Object.values(macroData)
    .filter((macro) => macro.target > 0)
    .map((macro) => macro.percent);

  const overallPercent = availablePercents.length
    ? Math.round(availablePercents.reduce((sum, value) => sum + value, 0) / availablePercents.length)
    : 0;

  const tone = getAdherenceTone(overallPercent);

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <MacroAdherenceTitleIcon size={11} strokeWidth={2} />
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
          <PieChart key={animationKey} width={HERO_DONUT_SIZE} height={HERO_DONUT_SIZE}>
            {RINGS.map((ring) => {
              const macro = macroData[ring.key];
              const ringData = buildRingData(macro.percent, ring.color);

              return (
                <Pie
                  key={ring.key}
                  data={ringData}
                  dataKey="value"
                  cx={56}
                  cy={56}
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

          <div style={statusLineStyle}>Overall</div>
        </div>
      </div>

      <div style={footerGridStyle}>
        {RINGS.map((ring) => {
          const macro = macroData[ring.key];
          return (
            <MacroChip
              key={ring.key}
              label={ring.label}
              value={macro.percent}
              color={ring.color}
            />
          );
        })}
      </div>
    </Card>
  );
}

const MacroChip = memo(function MacroChip({ label, value, color }) {
  return (
    <div style={chipStyle}>
      <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      <div style={chipValueRowStyle}>
        <span style={{ ...heroCardStyles.compactFooterValue, color }}>{value}</span>
        <span style={heroCardStyles.compactFooterUnit}>%</span>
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
  width: HERO_DONUT_SIZE,
  height: HERO_DONUT_SIZE,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const contentStyle = {
  minWidth: 0,
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: 4,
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

const footerGridStyle = {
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

const chipValueRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 4,
  minWidth: 0,
};
