import { useMemo } from 'react';
import { History } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Card from '../../../../components/ui/Card';
import {
  getAdherenceTone,
  HERO_CARD_ICON_SIZE,
  HERO_CARD_ICON_STROKE,
  heroCardStyles,
} from './heroCardPrimitives';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ADHERENCE_THRESHOLD = 0.15;

function buildLastSevenDays(historyDays = [], targetKcal = 0) {
  const today = new Date();
  const days = [];

  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - index);
    const dayId = date.toISOString().slice(0, 10);
    const label = DAY_LABELS[date.getDay()];
    const summary = historyDays.find((item) => item.dayId === dayId);
    const kcal = summary ? Math.round(Number(summary.totals?.kcal || 0)) : 0;
    const onTarget = targetKcal > 0
      && kcal > 0
      && Math.abs(kcal - targetKcal) / targetKcal <= ADHERENCE_THRESHOLD;

    days.push({ dayId, label, kcal, onTarget, isToday: index === 0 });
  }

  return days;
}

function barFill(entry) {
  if (!entry.kcal) return 'color-mix(in srgb, var(--text) 8%, transparent)';
  if (entry.onTarget) return 'var(--success, #16a34a)';
  return 'var(--macro-kcal)';
}

function HistoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const entry = payload[0]?.payload;
  if (!entry) return null;

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{entry.isToday ? 'Today' : entry.dayId}</div>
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
}) {
  const days = useMemo(
    () => buildLastSevenDays(historyDays, targetKcal),
    [historyDays, targetKcal],
  );

  const loggedDays = days.filter((day) => day.kcal > 0).length;
  const onTargetDays = days.filter((day) => day.onTarget).length;
  const onTargetRate = loggedDays ? Math.round((onTargetDays / loggedDays) * 100) : 0;
  const tone = getAdherenceTone(onTargetRate);

  const summaryText = loggedDays
    ? `${onTargetDays} of ${loggedDays} logged days landed near target.`
    : 'Log meals through the week to see your consistency.';

  const yMax = useMemo(() => {
    const maxKcal = Math.max(...days.map((day) => day.kcal), targetKcal || 0);
    return Math.ceil((maxKcal * 1.15) / 100) * 100 || 3000;
  }, [days, targetKcal]);

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleGroup}>
          <span style={{ ...heroCardStyles.titleIconWrap, color: '#FB923C' }}>
            <History size={HERO_CARD_ICON_SIZE} strokeWidth={HERO_CARD_ICON_STROKE} />
          </span>
          <div style={heroCardStyles.title}>Calorie History</div>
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
        <ResponsiveContainer width="100%" height={98}>
          <ComposedChart
            key={animationKey}
            data={days}
            margin={{ top: 6, right: 4, left: -30, bottom: 0 }}
            barCategoryGap="18%"
          >
            <CartesianGrid
              vertical={false}
              stroke="color-mix(in srgb, var(--text) 7%, transparent)"
              strokeDasharray="0"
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
              cursor={{ fill: 'color-mix(in srgb, var(--text) 5%, transparent)' }}
            />

            <Bar
              dataKey="kcal"
              radius={[4, 4, 0, 0]}
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            >
              {days.map((entry, index) => (
                <Cell key={`bar-${entry.dayId}-${index}`} fill={barFill(entry)} />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div style={footerStackStyle}>
        <div style={summaryStyle}>{summaryText}</div>
        <div style={heroCardStyles.compactFooter}>
          <FooterChip label="Logged" value={loggedDays} unit="/7" />
          {targetKcal > 0 ? (
            <FooterChip label="Target" value={Math.round(targetKcal)} unit="kcal" />
          ) : null}
        </div>
      </div>
    </Card>
  );
}

function FooterChip({ label, value, unit }) {
  return (
    <div style={heroCardStyles.compactFooterChip}>
      <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      <span style={heroCardStyles.compactFooterValue}>{value}</span>
      <span style={heroCardStyles.compactFooterUnit}>{unit}</span>
    </div>
  );
}

const cardStyle = {
  ...heroCardStyles.card,
};

const chartWrapStyle = {
  flex: 1,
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
};

const tooltipLabelStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-muted)',
  marginBottom: 2,
};

const tooltipValueStyle = {
  fontSize: '12px',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text)',
};

const tooltipTagStyle = {
  fontSize: '10px',
  fontWeight: 'var(--font-weight-medium)',
  marginTop: 2,
};
