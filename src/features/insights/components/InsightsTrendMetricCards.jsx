import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import ChartMetricCard from '../../../components/ui/ChartMetricCard';
import { CHART_METRIC_PERCENT_Y_AXIS_TICKS } from '../../../components/ui/chartMetricCardConfig';
import { DASHBOARD_CHART_COLORS } from '../../dashboard/lib/chartTheme';
import {
  buildEngineConsistencyAdherenceMetrics,
  computeEngineStrictAdherencePercent,
} from '../../../core/engine/indexPublic';
import {
  buildSmartRangeDays,
  getAdherenceTone,
  getHeroTitleIcon,
  HERO_CHART_FRAME_HEIGHT,
} from '../../dashboard/components/hero/heroCardPrimitives';
import chartStyles from '../../../components/ui/ChartMetricCard.module.css';

const MacroAdherenceTitleIcon = getHeroTitleIcon('Macro Adherence');
const ConsistencyTitleIcon = getHeroTitleIcon('Calorie Trend');
const INSIGHTS_CONSISTENCY_COLOR = '#6366F1';
const INSIGHTS_ADHERENCE_COLOR = '#14B8A6';

export function MacroAdherenceCard({ rangeDays = [], activeTarget = null, animationKey = 0 }) {
  const chartData = useMemo(() => {
    const smartDays = buildSmartRangeDays(rangeDays, Number(activeTarget?.kcal || 0));
    return smartDays.map((day) => {
      const raw = rangeDays.find((d) => (d?.dayId || d?.date) === day.dayId);
      const totals = raw?.totals || {};
      const hasData = day.kcal > 0;
      return {
        dayId: day.dayId,
        label: day.label,
        tooltipLabel: day.tooltipLabel,
        protein: hasData ? computeEngineStrictAdherencePercent(totals.proteinG, activeTarget?.proteinG) : 0,
        carbs: hasData ? computeEngineStrictAdherencePercent(totals.carbsG, activeTarget?.carbsG) : 0,
        fat: hasData ? computeEngineStrictAdherencePercent(totals.fatG, activeTarget?.fatG) : 0,
        hasData,
      };
    });
  }, [rangeDays, activeTarget]);

  const avg = useMemo(() => {
    const withData = chartData.filter((d) => d.hasData);
    if (!withData.length) return { protein: 0, carbs: 0, fat: 0, overall: 0 };
    const summary = withData.reduce(
      (accumulator, day) => ({
        protein: accumulator.protein + day.protein,
        carbs: accumulator.carbs + day.carbs,
        fat: accumulator.fat + day.fat,
      }),
      { protein: 0, carbs: 0, fat: 0 }
    );
    const protein = Math.round(summary.protein / withData.length);
    const carbs = Math.round(summary.carbs / withData.length);
    const fat = Math.round(summary.fat / withData.length);
    return {
      protein,
      carbs,
      fat,
      overall: Math.round((protein + carbs + fat) / 3),
    };
  }, [chartData]);

  const tone = getAdherenceTone(avg.overall);

  return (
    <ChartMetricCard
      icon={MacroAdherenceTitleIcon}
      title="Macro Adherence"
      toneLabel={`${avg.overall}% Overall`}
      toneStyle={{
        '--chart-metric-tone-color': tone.color,
        '--chart-metric-tone-background': tone.background,
      }}
    >
      <div className={chartStyles.chartWrap}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <LineChart key={animationKey} data={chartData} margin={{ top: 8, right: 16, left: -30, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="color-mix(in srgb, var(--text) 7%, transparent)" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={<ChartAxisTick />} />
            <YAxis axisLine={false} tickLine={false} domain={[0, 100]} ticks={CHART_METRIC_PERCENT_Y_AXIS_TICKS} tick={<ChartAxisTick />} />
            <Tooltip content={<AdherenceTooltip />} cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }} />
            <Line type="monotone" dataKey="protein" stroke={DASHBOARD_CHART_COLORS.protein} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.protein }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="carbs" stroke={DASHBOARD_CHART_COLORS.carbs} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.carbs }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="fat" stroke={DASHBOARD_CHART_COLORS.fat} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.fat }} isAnimationActive animationDuration={680} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className={chartStyles.footerGrid}>
        <FooterChip label="Protein" value={avg.protein} dotColor={DASHBOARD_CHART_COLORS.protein} />
        <FooterChip label="Carbs" value={avg.carbs} dotColor={DASHBOARD_CHART_COLORS.carbs} />
        <FooterChip label="Fat" value={avg.fat} dotColor={DASHBOARD_CHART_COLORS.fat} />
      </div>
    </ChartMetricCard>
  );
}

export function ConsistencyAdherenceCard({ rangeDays = [], activeTarget = null, animationKey = 0 }) {
  const chartData = useMemo(() => {
    const smartDays = buildSmartRangeDays(rangeDays, Number(activeTarget?.kcal || 0));
    return smartDays.map((day) => {
      const raw = rangeDays.find((d) => (d?.dayId || d?.date) === day.dayId);
      const hasData = day.kcal > 0;
      const calorieAdherence = hasData
        ? computeEngineStrictAdherencePercent(raw?.totals?.kcal, activeTarget?.kcal)
        : 0;
      const proteinAdherence = hasData
        ? computeEngineStrictAdherencePercent(raw?.totals?.proteinG, activeTarget?.proteinG)
        : 0;
      return {
        dayId: day.dayId,
        label: day.label,
        tooltipLabel: day.tooltipLabel,
        consistency: hasData ? calorieAdherence : 0,
        adherence: hasData ? Math.round((calorieAdherence + proteinAdherence) / 2) : 0,
        hasData,
      };
    });
  }, [rangeDays, activeTarget]);

  const stats = useMemo(() => {
    const metrics = buildEngineConsistencyAdherenceMetrics({
      rangeDays,
      activeTarget,
    });

    return {
      total: metrics.totalDayCount,
      logged: metrics.loggedDayCount,
      avgConsistency: metrics.avgConsistency,
      avgAdherence: metrics.avgAdherence,
    };
  }, [activeTarget, rangeDays]);

  const tone = getAdherenceTone(stats.avgAdherence);

  return (
    <ChartMetricCard
      icon={ConsistencyTitleIcon}
      title="Consistency & Adherence"
      toneLabel={tone.label}
      toneStyle={{
        '--chart-metric-tone-color': tone.color,
        '--chart-metric-tone-background': tone.background,
      }}
    >
      <div className={chartStyles.chartWrap}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <LineChart key={animationKey} data={chartData} margin={{ top: 8, right: 16, left: -30, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="color-mix(in srgb, var(--text) 7%, transparent)" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={<ChartAxisTick />} />
            <YAxis axisLine={false} tickLine={false} domain={[0, 100]} ticks={CHART_METRIC_PERCENT_Y_AXIS_TICKS} tick={<ChartAxisTick />} />
            <Tooltip content={<ConsistencyTooltip />} cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }} />
            <Line type="monotone" dataKey="consistency" stroke={INSIGHTS_CONSISTENCY_COLOR} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: INSIGHTS_CONSISTENCY_COLOR }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="adherence" stroke={INSIGHTS_ADHERENCE_COLOR} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: INSIGHTS_ADHERENCE_COLOR }} isAnimationActive animationDuration={680} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className={chartStyles.footerGrid}>
        <FooterChip label="Logged" value={`${stats.logged}/${stats.total}`} unit="" dotColor={null} />
        <FooterChip label="Consistency" value={stats.avgConsistency} dotColor={INSIGHTS_CONSISTENCY_COLOR} />
        <FooterChip label="Adherence" value={stats.avgAdherence} dotColor={INSIGHTS_ADHERENCE_COLOR} />
      </div>
    </ChartMetricCard>
  );
}

function FooterChip({ label, value, unit = '%', dotColor = null }) {
  return (
    <div className={chartStyles.footerChip}>
      <div className={chartStyles.chipLabelRow}>
        {dotColor ? <span className={chartStyles.legendDot} style={{ '--chart-metric-dot-color': dotColor }} /> : null}
        <span className={chartStyles.chipLabel}>{label}</span>
      </div>
      <div className={chartStyles.chipValueRow}>
        <span className={chartStyles.chipValue}>{value}</span>
        {unit && value !== '—' ? <span className={chartStyles.chipUnit}>{unit}</span> : null}
      </div>
    </div>
  );
}

function AdherenceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className={chartStyles.tooltip}>
      <div className={chartStyles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div className={chartStyles.tooltipValue}>Protein: {point.protein}%</div>
          <div className={chartStyles.tooltipValue}>Carbs: {point.carbs}%</div>
          <div className={chartStyles.tooltipValue}>Fat: {point.fat}%</div>
        </>
      ) : <div className={chartStyles.tooltipValue}>No data</div>}
    </div>
  );
}

function ConsistencyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className={chartStyles.tooltip}>
      <div className={chartStyles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div className={chartStyles.tooltipValue}>Consistency: {point.consistency}%</div>
          <div className={chartStyles.tooltipValue}>Adherence: {point.adherence}%</div>
        </>
      ) : <div className={chartStyles.tooltipValue}>No data</div>}
    </div>
  );
}

function ChartAxisTick(props) {
  const { x, y, payload, textAnchor = 'middle' } = props;
  return (
    <text
      x={x}
      y={y}
      dy={12}
      textAnchor={textAnchor}
      className={chartStyles.axisTick}
    >
      {payload?.value}
    </text>
  );
}
