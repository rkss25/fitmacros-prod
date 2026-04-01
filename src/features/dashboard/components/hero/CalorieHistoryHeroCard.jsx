import { useMemo } from 'react';
import { Flame } from 'lucide-react';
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
import { toIsoDayKey } from '../../../../lib/utils/date';
import {
  buildLocalLastSevenDayKeys,
  buildSmartRangeDays,
  getAdherenceTone,
  getHeroTitleIcon,
  getLoggingStreak,
  HERO_CHART_FRAME_HEIGHT,
  heroCardStyles,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';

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
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{entry.isToday ? 'Today' : (entry.tooltipLabel || entry.dayId)}</div>
      <div style={tooltipValueStyle}>{entry.kcal ? `${entry.kcal} kcal` : 'No data'}</div>
      {entry.kcal > 0 ? (
        <div style={{ ...tooltipTagStyle, color: entry.onTarget ? 'var(--success, #16a34a)' : 'var(--text-muted)' }}>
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

  const yMax = useMemo(() => {
    const maxKcal = Math.max(...days.map((day) => day.kcal), targetKcal || 0);
    return Math.ceil((maxKcal * 1.15) / 100) * 100 || 3000;
  }, [days, targetKcal]);

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <CalorieTrendTitleIcon size={11} strokeWidth={2} />
          </span>
          <div style={heroCardStyles.title}>Calorie Trend</div>
        </div>
        <div
          style={{
            ...heroCardStyles.tonePill,
            color: tone.color,
            background: tone.background,
          }}
        >
          {loggedDays ? `${onTargetDays}/${loggedDays} on target` : tone.label}
        </div>
      </div>

      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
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
              domain={[0, yMax]}
              tickCount={3}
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

      <div style={footerGridStyle}>
        <FooterChip label="DAILY AVG." value={dailyAverage || '—'} unit={dailyAverage ? 'kcal' : ''} />
        {targetKcal > 0 ? (
          <FooterChip label="TARGET" value={Math.round(targetKcal)} unit="kcal" />
        ) : (
          <FooterChip label="TARGET" value="—" unit="" />
        )}
        <FooterChip label="STREAK" value={streak} unit="day" icon={Flame} iconColor={CALORIES_TREND_COLOR} />
      </div>
    </Card>
  );
}

function FooterChip({ label, value, unit, icon: Icon, iconColor }) {
  return (
    <div style={footerChipStyle}>
      <div style={chipLabelRowStyle}>
        {Icon ? (
          <span style={{ ...chipIconWrapStyle, color: iconColor || CALORIES_TREND_COLOR }}>
            <Icon size={11} strokeWidth={2} />
          </span>
        ) : null}
        <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      </div>
      <div style={footerValueRowStyle}>
        <span style={heroCardStyles.compactFooterValue}>{value}</span>
        {unit ? <span style={heroCardStyles.compactFooterUnit}>{unit}</span> : null}
      </div>
    </div>
  );
}

const cardStyle = {
  ...heroCardStyles.card,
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

const footerValueRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 4,
  minWidth: 0,
};


const chipLabelRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  minWidth: 0,
};

const chipIconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 0,
  transform: 'translateY(-0.5px)',
  flexShrink: 0,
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

const tooltipValueStyle = {
  fontSize: '11px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
  marginTop: 2,
};

const tooltipTagStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-medium)',
  marginTop: 4,
};

