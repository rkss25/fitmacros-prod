import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Card from '../../../../components/ui/Card';
import {
  getHeroTitleIcon,
  HERO_CHART_FRAME_HEIGHT,
  heroCardStyles,
} from './heroCardPrimitives';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 };
const MacroTrendTitleIcon = getHeroTitleIcon('Macro Trend');

function buildTrendData(historyDays = []) {
  const today = new Date();
  const historyMap = new Map(historyDays.map((item) => [String(item?.dayId || ''), item]));

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    const dayId = date.toISOString().slice(0, 10);
    const summary = historyMap.get(dayId);
    const totals = summary?.totals || {};

    return {
      dayId,
      label: DAY_LABELS[date.getDay()],
      protein: Math.round(Number(totals.proteinG || 0) * KCAL_PER_GRAM.protein),
      carbs: Math.round(Number(totals.carbsG || 0) * KCAL_PER_GRAM.carbs),
      fat: Math.round(Number(totals.fatG || 0) * KCAL_PER_GRAM.fat),
    };
  });
}

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const protein = payload.find((item) => item.dataKey === 'protein')?.value ?? 0;
  const carbs = payload.find((item) => item.dataKey === 'carbs')?.value ?? 0;
  const fat = payload.find((item) => item.dataKey === 'fat')?.value ?? 0;
  const total = protein + carbs + fat;

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{label}</div>
      {total > 0 ? (
        <>
          <TooltipRow color="var(--macro-protein)" label="P" value={`${protein} kcal`} />
          <TooltipRow color="var(--macro-carbs)" label="C" value={`${carbs} kcal`} />
          <TooltipRow color="var(--macro-fat)" label="F" value={`${fat} kcal`} />
          <div style={tooltipTotalStyle}>{total} kcal total</div>
        </>
      ) : (
        <div style={tooltipNoDataStyle}>No data</div>
      )}
    </div>
  );
}

function TooltipRow({ color, label, value }) {
  return (
    <div style={tooltipRowStyle}>
      <span style={{ ...tooltipDotStyle, background: color }} />
      <span style={tooltipSmallLabelStyle}>{label}</span>
      <span style={tooltipValueRowStyle}>{value}</span>
    </div>
  );
}

export default function MacroTrendHeroCard({
  historyDays = [],
  animationKey = 0,
}) {
  const data = useMemo(() => buildTrendData(historyDays), [historyDays]);

  const today = data[data.length - 1] || { protein: 0, carbs: 0, fat: 0 };
  const todayTotal = today.protein + today.carbs + today.fat;

  const splitSummary = todayTotal
    ? {
      protein: Math.round((today.protein / todayTotal) * 100),
      carbs: Math.round((today.carbs / todayTotal) * 100),
      fat: Math.round((today.fat / todayTotal) * 100),
    }
    : null;

  const chartIdBase = `macro-trend-${animationKey}`;

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <MacroTrendTitleIcon size={11} strokeWidth={2} />
          </span>
          <div style={heroCardStyles.title}>Macro Trend</div>
        </div>
        <div style={legendRowStyle}>
          <LegendDot color="var(--macro-protein)" label="P" />
          <LegendDot color="var(--macro-carbs)" label="C" />
          <LegendDot color="var(--macro-fat)" label="F" />
        </div>
      </div>

      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <AreaChart
            key={animationKey}
            data={data}
            margin={{ top: 8, right: 4, left: -30, bottom: 0 }}
          >
            <defs>
              <linearGradient id={`${chartIdBase}-protein`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--macro-protein)" stopOpacity={0.55} />
                <stop offset="95%" stopColor="var(--macro-protein)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id={`${chartIdBase}-carbs`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--macro-carbs)" stopOpacity={0.55} />
                <stop offset="95%" stopColor="var(--macro-carbs)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id={`${chartIdBase}-fat`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--macro-fat)" stopOpacity={0.55} />
                <stop offset="95%" stopColor="var(--macro-fat)" stopOpacity={0.1} />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="color-mix(in srgb, var(--text) 7%, transparent)"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              interval={0}
              tick={{ fontSize: 9, fontWeight: 500, fill: 'var(--text-muted)', fontFamily: 'inherit' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickCount={3}
              tick={{ fontSize: 9, fill: 'var(--text-muted)', fontFamily: 'inherit' }}
            />
            <Tooltip
              content={<TrendTooltip />}
              cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }}
            />

            <Area
              type="monotone"
              dataKey="fat"
              stackId="1"
              stroke="var(--macro-fat)"
              strokeWidth={1.5}
              fill={`url(#${chartIdBase}-fat)`}
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            />
            <Area
              type="monotone"
              dataKey="carbs"
              stackId="1"
              stroke="var(--macro-carbs)"
              strokeWidth={1.5}
              fill={`url(#${chartIdBase}-carbs)`}
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            />
            <Area
              type="monotone"
              dataKey="protein"
              stackId="1"
              stroke="var(--macro-protein)"
              strokeWidth={1.5}
              fill={`url(#${chartIdBase}-protein)`}
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={footerStackStyle}>
        <div style={summaryStyle}>
          {splitSummary
            ? `Today split ${splitSummary.protein}P · ${splitSummary.carbs}C · ${splitSummary.fat}F`
            : 'Log meals to see how your macro balance shifts through the week.'}
        </div>
        {splitSummary ? (
          <div style={heroCardStyles.compactFooter}>
            <FooterChip label="Protein" value={splitSummary.protein} color="var(--macro-protein)" />
            <FooterChip label="Carbs" value={splitSummary.carbs} color="var(--macro-carbs)" />
            <FooterChip label="Fat" value={splitSummary.fat} color="var(--macro-fat)" />
          </div>
        ) : null}
      </div>
    </Card>
  );
}

function LegendDot({ color, label }) {
  return (
    <div style={legendItemStyle}>
      <span style={{ ...legendDotStyle, background: color }} />
      <span style={legendLabelStyle}>{label}</span>
    </div>
  );
}

function FooterChip({ label, value, color }) {
  return (
    <div style={heroCardStyles.compactFooterChip}>
      <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      <span style={{ ...heroCardStyles.compactFooterValue, color }}>{value}</span>
      <span style={heroCardStyles.compactFooterUnit}>%</span>
    </div>
  );
}

const cardStyle = {
  ...heroCardStyles.card,
};

const legendRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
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
  fontSize: '9px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-muted)',
  letterSpacing: '0.02em',
};

const chartWrapStyle = {
  height: HERO_CHART_FRAME_HEIGHT,
};

const footerStackStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-2)',
};

const summaryStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-muted)',
  lineHeight: 1.35,
};

const tooltipStyle = {
  background: 'var(--surface-strong)',
  border: '1px solid color-mix(in srgb, var(--divider) 80%, transparent)',
  borderRadius: 'var(--radius-md)',
  padding: '7px 10px',
  boxShadow: '0 2px 8px color-mix(in srgb, var(--text) 10%, transparent)',
  minWidth: 110,
};

const tooltipLabelStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
  marginBottom: 4,
};

const tooltipTotalStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-muted)',
  marginTop: 4,
  borderTop: '1px solid color-mix(in srgb, var(--divider) 60%, transparent)',
  paddingTop: 4,
};

const tooltipNoDataStyle = {
  fontSize: '10px',
  color: 'var(--text-muted)',
};

const tooltipRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  marginBottom: 2,
};

const tooltipDotStyle = {
  width: 6,
  height: 6,
  borderRadius: 999,
  flexShrink: 0,
};

const tooltipSmallLabelStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-muted)',
};

const tooltipValueRowStyle = {
  fontSize: '10px',
  color: 'var(--text)',
  fontWeight: 'var(--font-weight-medium)',
};
