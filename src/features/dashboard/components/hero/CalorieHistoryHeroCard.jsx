import { useMemo } from 'react';
import { appIcons } from '../../../../components/ui/appIcons';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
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
  getAdherenceTone,
  getHeroTitleIcon,
  getLoggingStreak,
  HERO_CHART_FRAME_HEIGHT,
  HERO_CHART_NO_FOOTER_FRAME_HEIGHT,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';
import chartStyles from '../../../../components/ui/ChartMetricCard.module.css';

const ADHERENCE_THRESHOLD = 0.15;
const CALORIES_TREND_COLOR = DASHBOARD_CHART_COLORS.calories;
const CalorieTrendTitleIcon = getHeroTitleIcon('Calorie Trend');

function buildLastSevenDays(historyDays = [], targetKcal = 0) {
  const historyMap = new Map(historyDays.map((item) => [toIsoDayKey(item?.dayId || item), item]).filter(([dayId]) => dayId));

  return buildLocalLastSevenDayKeys().map(({ dayId, label, isToday }) => {
    const summary = historyMap.get(dayId);
    const kcal = Math.round(Number(summary?.totals?.kcal || 0));
    const onTarget = targetKcal > 0
      && kcal > 0
      && Math.abs(kcal - targetKcal) / targetKcal <= ADHERENCE_THRESHOLD;

    return { dayId, label, kcal, onTarget, isToday };
  });
}

function HistoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const entry = payload[0]?.payload;
  if (!entry) return null;

  return (
    <div className={chartStyles.tooltip}>
      <div className={chartStyles.tooltipLabel}>{entry.isToday ? 'Today' : (entry.tooltipLabel || entry.dayId)}</div>
      <div className={chartStyles.tooltipValue}>{entry.kcal ? `${entry.kcal} kcal` : 'No data'}</div>
      {entry.kcal > 0 ? (
        <div
          className={chartStyles.tooltipTag}
          style={{ '--chart-metric-tooltip-tag-color': entry.onTarget ? 'var(--success, #16a34a)' : 'var(--text-muted)' }}
        >
          {entry.onTarget ? 'On target' : 'Off target'}
        </div>
      ) : null}
    </div>
  );
}

export default function CalorieHistoryHeroCard({
  historyDays = [],
  targetKcal = 0,
  animationKey = 0,
  mode = 'week', // 'week' = fixed 7-day window (Today); 'range' = full historyDays with smart labels (Insights)
  showFooter = true,
}) {
  const days = useMemo(
    () => mode === 'range'
      ? buildSmartRangeDays(historyDays, targetKcal)
      : buildLastSevenDays(historyDays, targetKcal),
    [historyDays, targetKcal, mode],
  );

  const loggedDays = days.filter((day) => day.kcal > 0).length;
  const dailyAverage = loggedDays ? Math.round(days.reduce((sum, day) => sum + day.kcal, 0) / loggedDays) : 0;
  const onTargetDays = days.filter((day) => day.onTarget).length;
  const onTargetRate = loggedDays ? Math.round((onTargetDays / loggedDays) * 100) : 0;
  const tone = getAdherenceTone(onTargetRate);
  const streak = useMemo(() => getLoggingStreak(historyDays), [historyDays]);
  const chartHeight = showFooter ? HERO_CHART_FRAME_HEIGHT : HERO_CHART_NO_FOOTER_FRAME_HEIGHT;

  const yAxisTicks = useMemo(() => {
    const maxKcal = Math.max(...days.map((day) => day.kcal), targetKcal || 0);
    return buildBalancedMetricTicks(maxKcal * 1.15, { step: 300, fallbackMax: 3000 });
  }, [days, targetKcal]);

  return (
    <ChartMetricCard
      icon={CalorieTrendTitleIcon}
      title="Calorie Trend"
      expandedChart={!showFooter}
      toneLabel={loggedDays ? `${onTargetDays}/${loggedDays} on target` : tone.label}
      toneStyle={{
        '--chart-metric-tone-color': tone.color,
        '--chart-metric-tone-background': tone.background,
      }}
    >
      <div className={chartStyles.chartWrap}>
        <ResponsiveContainer width="100%" height={chartHeight}>
          <AreaChart
            key={animationKey}
            data={days}
            margin={{ top: 8, right: 16, left: -30, bottom: 0 }}
          >
            <defs>
              <linearGradient id={`calorie-trend-${animationKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CALORIES_TREND_COLOR} stopOpacity={0.5} />
                <stop offset="95%" stopColor={CALORIES_TREND_COLOR} stopOpacity={0.08} />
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
            {targetKcal > 0 ? (
              <ReferenceLine
                y={targetKcal}
                stroke="color-mix(in srgb, var(--text) 25%, transparent)"
                strokeDasharray="3 3"
                strokeWidth={1}
              />
            ) : null}
            <Tooltip
              content={<HistoryTooltip />}
              cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="kcal"
              stroke={CALORIES_TREND_COLOR}
              strokeWidth={2}
              fill={`url(#calorie-trend-${animationKey})`}
              dot={{ r: 0 }}
              activeDot={{ r: 3, strokeWidth: 0, fill: CALORIES_TREND_COLOR }}
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {showFooter ? (
        <div className={chartStyles.footerGrid}>
          <FooterChip label="Daily Avg." value={dailyAverage || '—'} unit={dailyAverage ? 'kcal' : ''} />
          {targetKcal > 0 ? (
            <FooterChip label="Target" value={Math.round(targetKcal)} unit="kcal" />
          ) : (
            <FooterChip label="Target" value="—" unit="" />
          )}
          <FooterChip label="Streak" value={streak} unit="day" icon={appIcons.dashboard.eaten} iconColor={CALORIES_TREND_COLOR} />
        </div>
      ) : null}
    </ChartMetricCard>
  );
}

function FooterChip({ label, value, unit, icon: Icon, iconColor }) {
  return (
    <div className={chartStyles.footerChip}>
      <div className={chartStyles.chipLabelRow}>
        {Icon ? (
          <span className={chartStyles.chipIconWrap} style={{ '--chart-metric-chip-icon-color': iconColor || CALORIES_TREND_COLOR }}>
            <Icon size={11} strokeWidth={2} />
          </span>
        ) : null}
        <span className={chartStyles.chipLabel}>{label}</span>
      </div>
      <div className={chartStyles.chipValueRow}>
        <span className={chartStyles.chipValue}>{value}</span>
        {unit ? <span className={chartStyles.chipUnit}>{unit}</span> : null}
      </div>
    </div>
  );
}
