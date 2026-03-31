import { memo, useMemo } from 'react';
import { Cell, Pie, PieChart } from 'recharts';

import Card from '../../../../components/ui/Card';
import {
  computeStrictAdherencePercent,
  getAdherenceTone,
  getHeroTitleIcon,
  HERO_DONUT_CENTER,
  HERO_DONUT_SIZE,
  HERO_EMPTY_TRACK_COLOR,
  heroCardStyles,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';

const RINGS = Object.freeze([
  { key: 'protein', label: 'PROTEIN', color: DASHBOARD_CHART_COLORS.protein, innerRadius: 30, outerRadius: 35 },
  { key: 'carbs', label: 'CARBS', color: DASHBOARD_CHART_COLORS.carbs, innerRadius: 21, outerRadius: 26 },
  { key: 'fat', label: 'FAT', color: DASHBOARD_CHART_COLORS.fat, innerRadius: 12, outerRadius: 17 },
]);
const MacroAdherenceTitleIcon = getHeroTitleIcon('Macro Adherence');

function buildRingData(percent, color) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  return [
    { name: 'progress', value: Math.max(clamped, 0.001), fill: color },
    {
      name: 'track',
      value: Math.max(100 - clamped, 0.001),
      fill: HERO_EMPTY_TRACK_COLOR,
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
        percent: computeStrictAdherencePercent(actualProtein, targetProtein),
      },
      carbs: {
        actual: Math.round(Number(actualCarbs || 0)),
        target: Math.round(Number(targetCarbs || 0)),
        percent: computeStrictAdherencePercent(actualCarbs, targetCarbs),
      },
      fat: {
        actual: Math.round(Number(actualFat || 0)),
        target: Math.round(Number(targetFat || 0)),
        percent: computeStrictAdherencePercent(actualFat, targetFat),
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
                  cx={HERO_DONUT_CENTER}
                  cy={HERO_DONUT_CENTER}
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
          const macroTone = getAdherenceTone(macro.percent);
          return (
            <MacroChip
              key={ring.key}
              label={ring.label}
              value={macro.percent}
              dotColor={ring.color}
              valueColor={macroTone.color}
            />
          );
        })}
      </div>
    </Card>
  );
}

const MacroChip = memo(function MacroChip({ label, value, dotColor, valueColor }) {
  return (
    <div style={chipStyle}>
      <div style={chipLabelRowStyle}>
        <span style={{ ...chipDotStyle, background: dotColor }} />
        <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      </div>
      <div style={chipValueRowStyle}>
        <span style={{ ...heroCardStyles.compactFooterValue, color: valueColor }}>{value}</span>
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
  fontSize: 'var(--type-size-heading-sm)',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text)',
  lineHeight: 1.1,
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

const chipLabelRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  minWidth: 0,
};

const chipDotStyle = {
  width: 6,
  height: 6,
  borderRadius: 999,
  flexShrink: 0,
};

const chipValueRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 4,
  minWidth: 0,
};
