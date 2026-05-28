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
  getAdherenceTone,
  getHeroTitleIcon,
  getLoggingStreak,
  HERO_CHART_FRAME_HEIGHT,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';
import styles from './DashboardHeroCards.module.css';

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
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{entry.isToday ? 'Today' : (entry.tooltipLabel || entry.dayId)}</div>
      <div className={styles.tooltipValue}>{entry.kcal ? `${entry.kcal} kcal` : 'No data'}</div>
      {entry.kcal > 0 ? (
        <div
          className={styles.tooltipTag}
          style={{ '--hero-tooltip-tag-color': entry.onTarget ? 'var(--success, #16a34a)' : 'var(--text-muted)' }}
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
  showHeaderStatus = true,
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

  const yTicks = useMemo(() => {
    const maxKcal = Math.max(...days.map((day) => day.kcal), targetKcal || 0);
    return buildBalancedChartTicks(maxKcal * 1.15, 300);
  }, [days, targetKcal]);
  const yMax = yTicks[yTicks.length - 1] || 3000;

  return (
    <Card variant="hero" className={styles.heroCard}>
      <div className={styles.headerRow}>
        <div className={styles.titleRow}>
          <span className={styles.titleIcon}>
            <CalorieTrendTitleIcon size={11} strokeWidth={2} />
          </span>
          <div className={styles.title}>Calorie Trend</div>
        </div>
        {showHeaderStatus ? (
          <div
            className={styles.tonePill}
            style={{
              '--hero-tone-color': tone.color,
              '--hero-tone-background': tone.background,
            }}
          >
            {loggedDays ? `${onTargetDays}/${loggedDays} on target` : tone.label}
          </div>
        ) : null}
      </div>

      <div className={styles.chartWrap}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT} minWidth={1} minHeight={1}>
          <AreaChart
            key={animationKey}
            data={days}
            margin={CHART_DEFAULT_MARGIN}
          >
            <defs>
              <linearGradient id={`calorie-trend-${animationKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CALORIES_TREND_COLOR} stopOpacity={0.5} />
                <stop offset="95%" stopColor={CALORIES_TREND_COLOR} stopOpacity={0.08} />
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
              cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }}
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

      <ChartMetricFooter
        items={[
          { key: 'daily-average', label: 'Daily Avg.', value: dailyAverage || '—', unit: dailyAverage ? 'kcal' : '' },
          { key: 'target', label: 'Target', value: targetKcal > 0 ? Math.round(targetKcal) : '—', unit: targetKcal > 0 ? 'kcal' : '' },
          { key: 'streak', label: 'Streak', value: streak, unit: 'day', icon: appIcons.dashboard.eaten, iconColor: CALORIES_TREND_COLOR },
        ]}
      />
    </Card>
  );
}
