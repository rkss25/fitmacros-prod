import { useMemo } from 'react';
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

import Card from '../../../../components/ui/Card';
import { typography } from '../../../../styles/typography';

// ─── Constants ────────────────────────────────────────────────────────────────

const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

const MEAL_COLORS = {
  Breakfast: '#f59e0b',
  Lunch: 'var(--macro-carbs)',
  Dinner: 'var(--macro-protein)',
  Snack: 'var(--macro-fat)',
};

const MEAL_SHORT = {
  Breakfast: 'BRK',
  Lunch: 'LNC',
  Dinner: 'DIN',
  Snack: 'SNK',
};

// ─── Custom tooltip ───────────────────────────────────────────────────────────

function MealTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{d.name}</div>
      <div style={tooltipValueStyle}>{d.kcal} kcal</div>
      {d.count > 0 ? (
        <div style={tooltipSubStyle}>{d.count} {d.count === 1 ? 'entry' : 'entries'}</div>
      ) : null}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function MealTimingHeroCard({
  todayEntries = [],
  targetKcal = 0,
}) {
  // Aggregate kcal per meal category
  const mealData = useMemo(() => {
    const totals = {};
    const counts = {};

    MEAL_CATEGORIES.forEach((cat) => {
      totals[cat] = 0;
      counts[cat] = 0;
    });

    todayEntries.forEach((entry) => {
      const cat = entry.category || 'Snack';
      const normalised = MEAL_CATEGORIES.includes(cat) ? cat : 'Snack';
      totals[normalised] += Number(entry.kcal || 0);
      counts[normalised] += 1;
    });

    return MEAL_CATEGORIES.map((cat) => ({
      name: cat,
      shortName: MEAL_SHORT[cat],
      kcal: Math.round(totals[cat]),
      count: counts[cat],
      fill: MEAL_COLORS[cat],
    }));
  }, [todayEntries]);

  // Even split reference line: target / 3 (breakfast, lunch, dinner)
  const mealTarget = useMemo(() => {
    const t = Number(targetKcal || 0);
    if (!t) return 0;
    return Math.round(t / 3);
  }, [targetKcal]);

  // Biggest meal — callout
  const peakMeal = useMemo(() => {
    const withKcal = mealData.filter((m) => m.kcal > 0);
    if (!withKcal.length) return null;
    return withKcal.reduce((max, m) => (m.kcal > max.kcal ? m : max), withKcal[0]);
  }, [mealData]);

  const totalLogged = useMemo(
    () => mealData.reduce((sum, m) => sum + m.kcal, 0),
    [mealData],
  );

  const hasAnyData = totalLogged > 0;

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={headerRowStyle}>
        <div style={eyebrowStyle}>MEAL TIMING</div>
        {peakMeal ? (
          <div style={peakBadgeStyle}>
            <span style={peakDotStyle} />
            <span style={peakTextStyle}>{peakMeal.name} heaviest</span>
          </div>
        ) : null}
      </div>

      {/* Chart */}
      <div style={chartContainerStyle}>
        <ResponsiveContainer width="100%" height={80}>
          <BarChart
            data={mealData}
            margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
            barCategoryGap="24%"
          >
            <XAxis
              dataKey="shortName"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 9, fontWeight: 500, fill: 'var(--text-muted)', fontFamily: 'inherit' }}
              interval={0}
            />

            {mealTarget > 0 ? (
              <ReferenceLine
                y={mealTarget}
                stroke="color-mix(in srgb, var(--text-muted) 35%, transparent)"
                strokeDasharray="3 3"
                strokeWidth={1}
              />
            ) : null}

            <Tooltip
              content={<MealTooltip />}
              cursor={{ fill: 'color-mix(in srgb, var(--surface-alt) 60%, transparent)' }}
            />

            <Bar
              dataKey="kcal"
              radius={[3, 3, 0, 0]}
              isAnimationActive
              animationDuration={600}
              animationEasing="ease-out"
              minPointSize={hasAnyData ? 0 : 0}
            >
              {mealData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.kcal > 0 ? entry.fill : 'color-mix(in srgb, var(--surface-alt) 70%, transparent)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom row: total + context */}
      <div style={footerRowStyle}>
        <div style={statBlockStyle}>
          <span style={statLabelStyle}>TOTAL LOGGED</span>
          <span style={statValueStyle}>{totalLogged} <span style={statUnitStyle}>kcal</span></span>
        </div>
        {targetKcal > 0 ? (
          <div style={statBlockStyle}>
            <span style={statLabelStyle}>MEAL TARGET</span>
            <span style={statValueStyle}>{mealTarget} <span style={statUnitStyle}>kcal ea</span></span>
          </div>
        ) : null}
      </div>
    </Card>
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

const headerRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const eyebrowStyle = {
  ...typography.miniCardLabel,
};

const peakBadgeStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
};

const peakDotStyle = {
  width: 5,
  height: 5,
  borderRadius: 999,
  background: 'var(--macro-kcal)',
  display: 'inline-block',
  flexShrink: 0,
};

const peakTextStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-muted)',
  letterSpacing: '0.01em',
};

const chartContainerStyle = {
  flex: 1,
  minHeight: 80,
};

const footerRowStyle = {
  display: 'flex',
  gap: 'var(--space-4)',
};

const statBlockStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const statLabelStyle = {
  ...typography.miniCardLabel,
};

const statValueStyle = {
  fontSize: 'var(--type-size-label)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
  letterSpacing: '-0.01em',
};

const statUnitStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-muted)',
};

const tooltipStyle = {
  background: 'var(--surface-strong)',
  border: '1px solid var(--divider)',
  borderRadius: 'var(--radius-md)',
  padding: '7px 10px',
  boxShadow: 'var(--shadow-md)',
};

const tooltipLabelStyle = {
  fontSize: '11px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
  marginBottom: 2,
};

const tooltipValueStyle = {
  fontSize: '13px',
  fontWeight: 'var(--font-weight-bold)',
  color: 'var(--text)',
  letterSpacing: '-0.01em',
};

const tooltipSubStyle = {
  fontSize: '10px',
  color: 'var(--text-muted)',
  marginTop: 2,
};
