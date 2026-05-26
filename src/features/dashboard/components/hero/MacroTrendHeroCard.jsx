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

import ChartMetricCard from '../../../../components/ui/ChartMetricCard';
import { buildBalancedMetricTicks } from '../../../../components/ui/chartMetricCardConfig';
import { toIsoDayKey } from '../../../../lib/utils/date';
import {
  buildLocalLastSevenDayKeys,
  buildSmartRangeDays,
  getHeroTitleIcon,
  HERO_CHART_FRAME_HEIGHT,
  HERO_CHART_NO_FOOTER_FRAME_HEIGHT,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';
import chartStyles from '../../../../components/ui/ChartMetricCard.module.css';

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
    <div className={chartStyles.tooltip}>
      <div className={chartStyles.tooltipLabel}>{pt?.tooltipLabel || pt?.dayId || ''}</div>
      {total > 0 ? (
        <>
          <TooltipRow color={DASHBOARD_CHART_COLORS.protein} label="Protein" value={`${protein} kcal`} />
          <TooltipRow color={DASHBOARD_CHART_COLORS.carbs} label="Carbs" value={`${carbs} kcal`} />
          <TooltipRow color={DASHBOARD_CHART_COLORS.fat} label="Fat" value={`${fat} kcal`} />
          <div className={chartStyles.tooltipTotal}>{total} kcal</div>
        </>
      ) : (
        <div className={chartStyles.tooltipNoData}>No data</div>
      )}
    </div>
  );
}

function TooltipRow({ color, label, value }) {
  return (
    <div className={chartStyles.tooltipRow}>
      <span className={chartStyles.tooltipDot} style={{ '--chart-metric-dot-color': color }} />
      <span className={chartStyles.tooltipSmallLabel}>{label}</span>
      <span className={chartStyles.tooltipValueRow}>{value}</span>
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
  showFooter = true,
}) {
  const data = useMemo(
    () => mode === 'range'
      ? buildSmartTrendData(historyDays)
      : buildTrendData(historyDays),
    [historyDays, mode],
  );

  const splitSummary = useMemo(() => {
    const sourceRows = mode === 'range'
      ? data.filter((item) => item.protein + item.carbs + item.fat > 0)
      : [data[data.length - 1]].filter(Boolean);

    const totals = sourceRows.reduce(
      (accumulator, item) => ({
        protein: accumulator.protein + Number(item?.protein || 0),
        carbs: accumulator.carbs + Number(item?.carbs || 0),
        fat: accumulator.fat + Number(item?.fat || 0),
      }),
      { protein: 0, carbs: 0, fat: 0 }
    );
    const total = totals.protein + totals.carbs + totals.fat;

    if (!total) return null;

    return {
      protein: Math.round((totals.protein / total) * 100),
      carbs: Math.round((totals.carbs / total) * 100),
      fat: Math.round((totals.fat / total) * 100),
    };
  }, [data, mode]);

  const chartHeight = showFooter ? HERO_CHART_FRAME_HEIGHT : HERO_CHART_NO_FOOTER_FRAME_HEIGHT;

  const yAxisTicks = useMemo(() => {
    const maxStackedKcal = Math.max(...data.map((item) => Number(item.protein || 0) + Number(item.carbs || 0) + Number(item.fat || 0)), 0);
    return buildBalancedMetricTicks(maxStackedKcal * 1.15, { step: 300, fallbackMax: 1800 });
  }, [data]);

  const chartIdBase = `macro-trend-${animationKey}`;

  return (
    <ChartMetricCard icon={MacroTrendTitleIcon} title="Macro Trend" expandedChart={!showFooter}>
      <div className={chartStyles.chartWrap}>
        <ResponsiveContainer width="100%" height={chartHeight}>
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
              domain={[0, yAxisTicks[yAxisTicks.length - 1]]}
              ticks={yAxisTicks}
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

      {showFooter ? (
        <div className={chartStyles.footerGrid}>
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
      ) : null}
    </ChartMetricCard>
  );
}

function FooterChip({ label, value, dotColor }) {
  return (
    <div className={chartStyles.footerChip}>
      <div className={chartStyles.chipLabelRow}>
        <span className={chartStyles.legendDot} style={{ '--chart-metric-dot-color': dotColor }} />
        <span className={chartStyles.chipLabel}>{label}</span>
      </div>
      <div className={chartStyles.chipValueRow}>
        <span className={chartStyles.chipValue}>{value}</span>
        {value !== '—' ? <span className={chartStyles.chipUnit}>%</span> : null}
      </div>
    </div>
  );
}
