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
import ChartHorizontalGuideLines from '../../../../components/ui/ChartHorizontalGuideLines';
import ChartMetricFooter from '../../../../components/ui/ChartMetricFooter';
import {
  CHART_CURSOR_STROKE,
  CHART_DEFAULT_MARGIN,
  CHART_GRID_STROKE,
  buildBalancedChartTicks,
  chartAxisTickStyle,
  chartXAxisTickStyle,
} from '../../../../components/ui/chartMetricConfig';
import { toIsoDayKey } from '../../../../lib/utils/date';
import {
  buildLocalLastSevenDayKeys,
  buildSmartRangeDays,
  getHeroTitleIcon,
  HERO_CHART_FRAME_HEIGHT,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';
import styles from './DashboardHeroCards.module.css';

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
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{pt?.tooltipLabel || pt?.dayId || ''}</div>
      {total > 0 ? (
        <>
          <TooltipRow color={DASHBOARD_CHART_COLORS.protein} label="Protein" value={`${protein} kcal`} />
          <TooltipRow color={DASHBOARD_CHART_COLORS.carbs} label="Carbs" value={`${carbs} kcal`} />
          <TooltipRow color={DASHBOARD_CHART_COLORS.fat} label="Fat" value={`${fat} kcal`} />
          <div className={styles.tooltipTotal}>{total} kcal</div>
        </>
      ) : (
        <div className={styles.tooltipNoData}>No data</div>
      )}
    </div>
  );
}

function TooltipRow({ color, label, value }) {
  return (
    <div className={styles.tooltipRow}>
      <span className={styles.tooltipDot} style={{ '--hero-dot-color': color }} />
      <span className={styles.tooltipSmallLabel}>{label}</span>
      <span className={styles.tooltipValueRow}>{value}</span>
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

  const splitSummary = useMemo(() => {
    const rows = mode === 'range' ? data.filter((row) => row.protein + row.carbs + row.fat > 0) : [data[data.length - 1]].filter(Boolean);
    const totals = rows.reduce(
      (accumulator, row) => ({
        protein: accumulator.protein + Number(row.protein || 0),
        carbs: accumulator.carbs + Number(row.carbs || 0),
        fat: accumulator.fat + Number(row.fat || 0),
      }),
      { protein: 0, carbs: 0, fat: 0 },
    );
    const total = totals.protein + totals.carbs + totals.fat;
    if (!total) return null;
    return {
      protein: Math.round((totals.protein / total) * 100),
      carbs: Math.round((totals.carbs / total) * 100),
      fat: Math.round((totals.fat / total) * 100),
    };
  }, [data, mode]);

  const yTicks = useMemo(() => {
    const maxStackedKcal = Math.max(...data.map((row) => (Number(row.protein) || 0) + (Number(row.carbs) || 0) + (Number(row.fat) || 0)));
    return buildBalancedChartTicks(maxStackedKcal * 1.15, 500);
  }, [data]);
  const yMax = yTicks[yTicks.length - 1] || 1500;

  const chartIdBase = `macro-trend-${animationKey}`;

  return (
    <Card variant="hero" className={styles.heroCard}>
      <div className={styles.headerRow}>
        <div className={styles.titleRow}>
          <span className={styles.titleIcon}>
            <MacroTrendTitleIcon size={11} strokeWidth={2} />
          </span>
          <div className={styles.title}>Macro Trend</div>
        </div>
      </div>

      <div className={styles.chartWrap}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT} minWidth={1} minHeight={1}>
          <AreaChart
            key={animationKey}
            data={data}
            margin={CHART_DEFAULT_MARGIN}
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
              horizontal={false}
              stroke={CHART_GRID_STROKE}
            />
            <ChartHorizontalGuideLines ticks={yTicks} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              interval={0}
              padding={{ right: 12 }}
              tick={chartXAxisTickStyle}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              domain={[0, yMax]}
              ticks={yTicks}
              interval={0}
              tick={chartAxisTickStyle}
            />
            <Tooltip
              content={<TrendTooltip />}
              cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }}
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

      <ChartMetricFooter
        items={[
          { key: 'protein', label: 'Protein', value: splitSummary?.protein ?? '—', unit: splitSummary ? '%' : '', dotColor: DASHBOARD_CHART_COLORS.protein },
          { key: 'carbs', label: 'Carbs', value: splitSummary?.carbs ?? '—', unit: splitSummary ? '%' : '', dotColor: DASHBOARD_CHART_COLORS.carbs },
          { key: 'fat', label: 'Fat', value: splitSummary?.fat ?? '—', unit: splitSummary ? '%' : '', dotColor: DASHBOARD_CHART_COLORS.fat },
        ]}
      />
    </Card>
  );
}
