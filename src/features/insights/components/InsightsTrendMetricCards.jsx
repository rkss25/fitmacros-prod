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

import Card from '../../../components/ui/Card';
import { DASHBOARD_CHART_COLORS } from '../../dashboard/lib/chartTheme';
import {
  computeEngineStrictAdherencePercent,
} from '../../../core/engine/indexPublic';
import {
  buildSmartRangeDays,
  getAdherenceTone,
  getHeroTitleIcon,
  heroCardStyles,
  HERO_CHART_FRAME_HEIGHT,
} from '../../dashboard/components/hero/heroCardPrimitives';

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
    <Card variant="hero" style={heroCardStyles.card}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <MacroAdherenceTitleIcon size={11} strokeWidth={2} />
          </span>
          <div style={heroCardStyles.title}>Macro Adherence</div>
        </div>
        <div style={{ ...heroCardStyles.tonePill, color: tone.color, background: tone.background }}>
          {avg.overall}% Overall
        </div>
      </div>

      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <LineChart key={animationKey} data={chartData} margin={{ top: 8, right: 16, left: -30, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="color-mix(in srgb, var(--text) 7%, transparent)" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={axisTickStyle} />
            <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tickCount={3} tick={axisTickStyle} />
            <Tooltip content={<AdherenceTooltip />} cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }} />
            <Line type="monotone" dataKey="protein" stroke={DASHBOARD_CHART_COLORS.protein} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.protein }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="carbs" stroke={DASHBOARD_CHART_COLORS.carbs} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.carbs }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="fat" stroke={DASHBOARD_CHART_COLORS.fat} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: DASHBOARD_CHART_COLORS.fat }} isAnimationActive animationDuration={680} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={footerGridStyle}>
        <FooterChip label="Protein" value={avg.protein} dotColor={DASHBOARD_CHART_COLORS.protein} />
        <FooterChip label="Carbs" value={avg.carbs} dotColor={DASHBOARD_CHART_COLORS.carbs} />
        <FooterChip label="Fat" value={avg.fat} dotColor={DASHBOARD_CHART_COLORS.fat} />
      </div>
    </Card>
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
    const total = chartData.length;
    const logged = chartData.filter((day) => day.hasData).length;
    const withData = chartData.filter((day) => day.hasData);
    const avgConsistency = withData.length
      ? Math.round(withData.reduce((sum, day) => sum + day.consistency, 0) / withData.length)
      : 0;
    const avgAdherence = withData.length
      ? Math.round(withData.reduce((sum, day) => sum + day.adherence, 0) / withData.length)
      : 0;
    return { total, logged, avgConsistency, avgAdherence };
  }, [chartData]);

  const tone = getAdherenceTone(stats.avgAdherence);

  return (
    <Card variant="hero" style={heroCardStyles.card}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <ConsistencyTitleIcon size={11} strokeWidth={2} />
          </span>
          <div style={heroCardStyles.title}>Consistency &amp; Adherence</div>
        </div>
        <div style={{ ...heroCardStyles.tonePill, color: tone.color, background: tone.background }}>
          {tone.label}
        </div>
      </div>

      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <LineChart key={animationKey} data={chartData} margin={{ top: 8, right: 16, left: -30, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="color-mix(in srgb, var(--text) 7%, transparent)" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={axisTickStyle} />
            <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tickCount={3} tick={axisTickStyle} />
            <Tooltip content={<ConsistencyTooltip />} cursor={{ stroke: 'color-mix(in srgb, var(--text) 15%, transparent)', strokeWidth: 1 }} />
            <Line type="monotone" dataKey="consistency" stroke={INSIGHTS_CONSISTENCY_COLOR} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: INSIGHTS_CONSISTENCY_COLOR }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="adherence" stroke={INSIGHTS_ADHERENCE_COLOR} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: INSIGHTS_ADHERENCE_COLOR }} isAnimationActive animationDuration={680} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={footerGridStyle}>
        <FooterChip label="Logged" value={`${stats.logged}/${stats.total}`} unit="" dotColor={null} />
        <FooterChip label="Consistency" value={stats.avgConsistency} dotColor={INSIGHTS_CONSISTENCY_COLOR} />
        <FooterChip label="Adherence" value={stats.avgAdherence} dotColor={INSIGHTS_ADHERENCE_COLOR} />
      </div>
    </Card>
  );
}

function FooterChip({ label, value, unit = '%', dotColor = null }) {
  return (
    <div style={footerChipStyle}>
      <div style={chipLabelRowStyle}>
        {dotColor ? <span style={{ ...legendDotStyle, background: dotColor }} /> : null}
        <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      </div>
      <div style={chipValueRowStyle}>
        <span style={heroCardStyles.compactFooterValue}>{value}</span>
        {unit && value !== '—' ? <span style={heroCardStyles.compactFooterUnit}>{unit}</span> : null}
      </div>
    </div>
  );
}

function AdherenceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div style={tooltipValueStyle}>Protein: {point.protein}%</div>
          <div style={tooltipValueStyle}>Carbs: {point.carbs}%</div>
          <div style={tooltipValueStyle}>Fat: {point.fat}%</div>
        </>
      ) : <div style={tooltipValueStyle}>No data</div>}
    </div>
  );
}

function ConsistencyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div style={tooltipValueStyle}>Consistency: {point.consistency}%</div>
          <div style={tooltipValueStyle}>Adherence: {point.adherence}%</div>
        </>
      ) : <div style={tooltipValueStyle}>No data</div>}
    </div>
  );
}

const chartWrapStyle = { height: HERO_CHART_FRAME_HEIGHT };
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
const chipLabelRowStyle = { display: 'inline-flex', alignItems: 'center', gap: 4, minWidth: 0 };
const chipValueRowStyle = { display: 'flex', alignItems: 'baseline', gap: 4, minWidth: 0 };
const legendDotStyle = { width: 6, height: 6, borderRadius: 999, flexShrink: 0 };
const axisTickStyle = { fontSize: 9, fontWeight: 500, fill: 'var(--text-muted)', fontFamily: 'inherit' };
const tooltipStyle = {
  display: 'grid', gap: 4, minWidth: 88,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  background: 'var(--surface-elevated)',
  boxShadow: 'var(--shadow-sm)',
  padding: '8px 10px',
};
const tooltipLabelStyle = { fontSize: '11px', lineHeight: 1.2, color: 'var(--text-secondary)' };
const tooltipValueStyle = { fontSize: '12px', lineHeight: 1.2, fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' };
