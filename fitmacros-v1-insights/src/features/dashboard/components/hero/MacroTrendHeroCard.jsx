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
import { toIsoDayKey } from '../../../../lib/utils/date';
import {
  buildLocalLastSevenDayKeys,
  buildSmartRangeDays,
  getHeroTitleIcon,
  HERO_CHART_FRAME_HEIGHT,
  heroCardStyles,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';

const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 };
const MacroTrendTitleIcon = getHeroTitleIcon('Macro Trend');

function buildTrendData(historyDays = []) {
  const historyMap = new Map(historyDays.map((item) => [toIsoDayKey(item?.dayId || item), item]).filter(([dayId]) => dayId));

  return buildLocalLastSevenDayKeys().map(({ dayId, label }) => {
    const summary = historyMap.get(dayId);
    const totals = summary?.totals || {};

    return {
      dayId,
      label,
      protein: Math.round(Number(totals.proteinG || 0) * KCAL_PER_GRAM.protein),
      carbs: Math.round(Number(totals.carbsG || 0) * KCAL_PER_GRAM.carbs),
      fat: Math.round(Number(totals.fatG || 0) * KCAL_PER_GRAM.fat),
    };
  });
}

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const pt      = payload[0]?.payload;
  const protein = payload.find((item) => item.dataKey === 'protein')?.value ?? 0;
  const carbs   = payload.find((item) => item.dataKey === 'carbs')?.value ?? 0;
  const fat     = payload.find((item) => item.dataKey === 'fat')?.value ?? 0;
  const total   = protein + carbs + fat;

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{pt?.tooltipLabel || pt?.dayId || ''}</div>
      {total > 0 ? (
        <>
          <TooltipRow color={DASHBOARD_CHART_COLORS.protein} label="Protein" value={`${protein} kcal`} />
          <TooltipRow color={DASHBOARD_CHART_COLORS.carbs} label="Carbs" value={`${carbs} kcal`} />
          <TooltipRow color={DASHBOARD_CHART_COLORS.fat} label="Fat" value={`${fat} kcal`} />
          <div style={tooltipTotalStyle}>{total} kcal</div>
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

function buildSmartTrendData(historyDays = []) {
  // buildSmartRangeDays returns all raw days — each with label (sparse) and tooltipLabel (always full date)
  return buildSmartRangeDays(historyDays, 0).map((day) => ({
    dayId:        day.dayId,
    label:        day.label,
    tooltipLabel: day.tooltipLabel,
    protein:      Math.round(day.proteinG * KCAL_PER_GRAM.protein),
    carbs:        Math.round(day.carbsG   * KCAL_PER_GRAM.carbs),
    fat:          Math.round(day.fatG     * KCAL_PER_GRAM.fat),
  }));
}

export default function MacroTrendHeroCard({
  historyDays = [],
  animationKey = 0,
  mode = 'week', // 'week' = fixed 7-day window (Today); 'range' = full historyDays with smart labels (Insights)
}) {
  const data = useMemo(
    () => mode === 'range'
      ? buildSmartTrendData(historyDays)
      : buildTrendData(historyDays),
    [historyDays, mode],
  );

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
      </div>

      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <AreaChart
            key={animationKey}
            data={data}
            margin={{ top: 8, right: 16, left: -30, bottom: 0 }}
          >
            <defs>
              <linearGradient id={`${chartIdBase}-protein`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={DASHBOARD_CHART_COLORS.protein} stopOpacity={0.55} />
                <stop offset="95%" stopColor={DASHBOARD_CHART_COLORS.protein} stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id={`${chartIdBase}-carbs`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={DASHBOARD_CHART_COLORS.carbs} stopOpacity={0.55} />
                <stop offset="95%" stopColor={DASHBOARD_CHART_COLORS.carbs} stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id={`${chartIdBase}-fat`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={DASHBOARD_CHART_COLORS.fat} stopOpacity={0.55} />
                <stop offset="95%" stopColor={DASHBOARD_CHART_COLORS.fat} stopOpacity={0.1} />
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
              padding={{ right: 12 }}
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
              stroke={DASHBOARD_CHART_COLORS.fat}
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
              stroke={DASHBOARD_CHART_COLORS.carbs}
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
              stroke={DASHBOARD_CHART_COLORS.protein}
              strokeWidth={1.5}
              fill={`url(#${chartIdBase}-protein)`}
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={footerGridStyle}>
        {splitSummary ? (
          <>
            <FooterChip label="Protein" value={splitSummary.protein} dotColor={DASHBOARD_CHART_COLORS.protein} />
            <FooterChip label="Carbs" value={splitSummary.carbs} dotColor={DASHBOARD_CHART_COLORS.carbs} />
            <FooterChip label="Fat" value={splitSummary.fat} dotColor={DASHBOARD_CHART_COLORS.fat} />
          </>
        ) : (
          <>
            <FooterChip label="Protein" value="—" dotColor={DASHBOARD_CHART_COLORS.protein} />
            <FooterChip label="Carbs" value="—" dotColor={DASHBOARD_CHART_COLORS.carbs} />
            <FooterChip label="Fat" value="—" dotColor={DASHBOARD_CHART_COLORS.fat} />
          </>
        )}
      </div>
    </Card>
  );
}

function FooterChip({ label, value, dotColor }) {
  return (
    <div style={footerChipStyle}>
      <div style={chipLabelRowStyle}>
        <span style={{ ...legendDotStyle, background: dotColor }} />
        <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      </div>
      <div style={chipValueRowStyle}>
        <span style={heroCardStyles.compactFooterValue}>{value}</span>
        {value !== '—' ? <span style={heroCardStyles.compactFooterUnit}>%</span> : null}
      </div>
    </div>
  );
}

const cardStyle = {
  ...heroCardStyles.card,
};

const legendDotStyle = {
  width: 6,
  height: 6,
  borderRadius: 999,
  flexShrink: 0,
};

const chartWrapStyle = {
  height: HERO_CHART_FRAME_HEIGHT,
};

const footerGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const footerChipStyle = {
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

const chipValueRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 4,
  minWidth: 0,
};

const tooltipStyle = {
  background: 'var(--surface-strong)',
  border: '1px solid color-mix(in srgb, var(--divider) 80%, transparent)',
  borderRadius: 'var(--radius-md)',
  padding: '7px 10px',
  boxShadow: '0 2px 8px color-mix(in srgb, var(--text) 10%, transparent)',
};

const tooltipLabelStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-muted)',
};

const tooltipRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  marginTop: 4,
};

const tooltipDotStyle = {
  width: 6,
  height: 6,
  borderRadius: 999,
  flexShrink: 0,
};

const tooltipSmallLabelStyle = {
  fontSize: '10px',
  color: 'var(--text-muted)',
  minWidth: 46,
};

const tooltipValueRowStyle = {
  fontSize: '11px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
};

const tooltipTotalStyle = {
  marginTop: 6,
  fontSize: '10px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-muted)',
};

const tooltipNoDataStyle = {
  marginTop: 4,
  fontSize: '10px',
  color: 'var(--text-muted)',
};

