import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Card from '../../../components/ui/Card';
import ChartHorizontalGuideLines from '../../../components/ui/ChartHorizontalGuideLines';
import ChartMetricFooter from '../../../components/ui/ChartMetricFooter';
import { appIcons } from '../../../components/ui/appIcons';
import {
  CHART_CURSOR_STROKE,
  CHART_DEFAULT_MARGIN,
  CHART_GRID_STROKE,
  CHART_PERCENT_TICKS,
  buildBalancedChartTicks,
  buildBalancedDivergingChartTicks,
  chartAxisTickStyle,
  chartXAxisTickStyle,
} from '../../../components/ui/chartMetricConfig';
import { insightsChartColors } from '../lib/insightsViewModel';
import { HERO_CHART_FRAME_HEIGHT } from '../../dashboard/components/hero/heroCardPrimitives';
import styles from '../../dashboard/components/hero/DashboardHeroCards.module.css';

const MACRO_GRADIENT_IDS = Object.freeze({
  protein: 'insights-macro-protein-gradient',
  carbs: 'insights-macro-carbs-gradient',
  fat: 'insights-macro-fat-gradient',
});

export function InsightsChartCard({ card, animationKey = 0 }) {
  if (!card) return null;

  if (card.chartType === 'calorie-trend') {
    return <CalorieTrendCard card={card} animationKey={animationKey} />;
  }

  if (card.chartType === 'macro-intake-trend') {
    return <MacroIntakeTrendCard card={card} animationKey={animationKey} />;
  }

  if (card.chartType === 'macro-split-trend') {
    return <MacroSplitTrendCard card={card} animationKey={animationKey} />;
  }

  if (card.chartType === 'macro-adherence-trend') {
    return <MacroAdherenceCard card={card} animationKey={animationKey} />;
  }

  if (card.chartType === 'consistency-adherence-trend') {
    return <ConsistencyAdherenceCard card={card} animationKey={animationKey} />;
  }

  if (card.chartType === 'weight-analysis-trend') {
    return <WeightAnalysisCard card={card} animationKey={animationKey} />;
  }

  return <WeightAnalysisCard card={card} animationKey={animationKey} />;
}

function CalorieTrendCard({ card, animationKey }) {
  const ticks = useMemo(() => {
    const maxValue = Math.max(
      ...safeData(card).flatMap((day) => [
        Number(day.value || 0),
        Number(day.target || 0),
      ]),
      Number(card.targetValue || 0),
    );
    return buildBalancedChartTicks(maxValue * 1.15, 300);
  }, [card]);
  const yMax = ticks[ticks.length - 1] || 3000;

  return (
    <BaseTrendCard card={card}>
      <SingleValueLineChart
        animationKey={animationKey}
        data={safeData(card)}
        ticks={ticks}
        yMax={yMax}
        valueKey="value"
        valueColor={insightsChartColors.calories}
        targetSeriesKey="target"
        targetValue={card.targetValue}
        targetColor={insightsChartColors.calories}
        tooltip={<CalorieTooltip />}
      />
      <SharedFooter card={card} />
    </BaseTrendCard>
  );
}

function MacroIntakeTrendCard({ card, animationKey }) {
  const ticks = useMemo(() => {
    const targetValues = Object.values(card.targetValues || {}).map(Number);
    const maxValue = Math.max(
      ...safeData(card).flatMap((day) => [
        Number(day.protein || 0),
        Number(day.carbs || 0),
        Number(day.fat || 0),
        Number(day.proteinTarget || 0),
        Number(day.carbsTarget || 0),
        Number(day.fatTarget || 0),
      ]),
      ...targetValues,
      0,
    );
    return buildBalancedChartTicks(maxValue * 1.15, 25);
  }, [card]);
  const yMax = ticks[ticks.length - 1] || 300;

  return (
    <BaseTrendCard card={card}>
      <div className={styles.chartWrap}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <LineChart key={animationKey} data={safeData(card)} margin={CHART_DEFAULT_MARGIN}>
            <CartesianGrid vertical={false} horizontal={false} stroke={CHART_GRID_STROKE} />
            <ChartHorizontalGuideLines ticks={ticks} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={chartXAxisTickStyle} />
            <YAxis axisLine={false} tickLine={false} domain={[0, yMax]} ticks={ticks} interval={0} tick={chartAxisTickStyle} />
            <MacroTargetSeriesLine dataKey="proteinTarget" color={insightsChartColors.protein} />
            <MacroTargetSeriesLine dataKey="carbsTarget" color={insightsChartColors.carbs} />
            <MacroTargetSeriesLine dataKey="fatTarget" color={insightsChartColors.fat} />
            <Tooltip content={<MacroIntakeTooltip />} cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }} />
            <Line type="monotone" dataKey="protein" stroke={insightsChartColors.protein} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: insightsChartColors.protein }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="carbs" stroke={insightsChartColors.carbs} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: insightsChartColors.carbs }} isAnimationActive animationDuration={680} />
            <Line type="monotone" dataKey="fat" stroke={insightsChartColors.fat} strokeWidth={2} dot={false} activeDot={{ r: 3, strokeWidth: 0, fill: insightsChartColors.fat }} isAnimationActive animationDuration={680} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <SharedFooter card={card} />
    </BaseTrendCard>
  );
}

function MacroSplitTrendCard({ card, animationKey }) {
  const ticks = useMemo(() => {
    const maxValue = Math.max(
      ...safeData(card).map((day) => Number(day.protein || 0) + Number(day.carbs || 0) + Number(day.fat || 0)),
      0,
    );
    return buildBalancedChartTicks(maxValue * 1.15, 300);
  }, [card]);
  const yMax = ticks[ticks.length - 1] || 3000;

  return (
    <BaseTrendCard card={card}>
      <div className={styles.chartWrap}>
        <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
          <AreaChart key={animationKey} data={safeData(card)} margin={CHART_DEFAULT_MARGIN}>
            <defs>
              {['protein', 'carbs', 'fat'].map((key) => (
                <linearGradient key={key} id={`${MACRO_GRADIENT_IDS[key]}-${animationKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={insightsChartColors[key]} stopOpacity={0.55} />
                  <stop offset="95%" stopColor={insightsChartColors[key]} stopOpacity={0.1} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} horizontal={false} stroke={CHART_GRID_STROKE} />
            <ChartHorizontalGuideLines ticks={ticks} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={chartXAxisTickStyle} />
            <YAxis axisLine={false} tickLine={false} domain={[0, yMax]} ticks={ticks} interval={0} tick={chartAxisTickStyle} />
            <Tooltip content={<MacroSplitTooltip />} cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }} />
            <Area type="monotone" dataKey="fat" stackId="1" stroke={insightsChartColors.fat} strokeWidth={1.5} fill={`url(#${MACRO_GRADIENT_IDS.fat}-${animationKey})`} isAnimationActive animationDuration={680} animationEasing="ease-out" />
            <Area type="monotone" dataKey="carbs" stackId="1" stroke={insightsChartColors.carbs} strokeWidth={1.5} fill={`url(#${MACRO_GRADIENT_IDS.carbs}-${animationKey})`} isAnimationActive animationDuration={680} animationEasing="ease-out" />
            <Area type="monotone" dataKey="protein" stackId="1" stroke={insightsChartColors.protein} strokeWidth={1.5} fill={`url(#${MACRO_GRADIENT_IDS.protein}-${animationKey})`} isAnimationActive animationDuration={680} animationEasing="ease-out" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <SharedFooter card={card} />
    </BaseTrendCard>
  );
}

export function MacroAdherenceCard({ card, animationKey = 0 }) {
  return (
    <BaseTrendCard card={card}>
      <PercentLineChart
        animationKey={animationKey}
        data={safeData(card)}
        tooltip={<AdherenceTooltip />}
        lines={[
          { key: 'protein', color: insightsChartColors.protein },
          { key: 'carbs', color: insightsChartColors.carbs },
          { key: 'fat', color: insightsChartColors.fat },
        ]}
      />
      <SharedFooter card={card} />
    </BaseTrendCard>
  );
}

export function ConsistencyAdherenceCard({ card, animationKey = 0 }) {
  return (
    <BaseTrendCard card={card}>
      <PercentLineChart
        animationKey={animationKey}
        data={safeData(card)}
        tooltip={<ConsistencyTooltip />}
        lines={[
          { key: 'consistency', color: insightsChartColors.consistency },
          { key: 'adherence', color: insightsChartColors.adherence },
        ]}
      />
      <SharedFooter card={card} />
    </BaseTrendCard>
  );
}

function WeightAnalysisCard({ card, animationKey = 0 }) {
  const ticks = useMemo(() => {
    const values = safeData(card).map((day) => Number(day.value || 0));
    const minValue = Math.min(...values, 0);
    const maxValue = Math.max(...values, 0);
    return buildBalancedDivergingChartTicks(minValue * 1.15, maxValue * 1.15, 150);
  }, [card]);
  const yMin = ticks[0] ?? -450;
  const yMax = ticks[ticks.length - 1] ?? 450;

  return (
    <BaseTrendCard card={card}>
      <BalanceLineChart
        animationKey={animationKey}
        data={safeData(card)}
        ticks={ticks}
        yMin={yMin}
        yMax={yMax}
        tooltip={<WeightAnalysisTooltip />}
      />
      <SharedFooter card={card} />
    </BaseTrendCard>
  );
}

function BalanceLineChart({ animationKey, data, ticks, yMin, yMax, tooltip }) {
  return (
    <div className={styles.chartWrap}>
      <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
        <LineChart key={animationKey} data={data} margin={CHART_DEFAULT_MARGIN}>
          <CartesianGrid vertical={false} horizontal={false} stroke={CHART_GRID_STROKE} />
          <ChartHorizontalGuideLines ticks={ticks} />
          <ReferenceLine y={0} stroke="color-mix(in srgb, var(--text) 28%, transparent)" strokeDasharray="3 3" strokeWidth={1} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={chartXAxisTickStyle} />
          <YAxis axisLine={false} tickLine={false} domain={[yMin, yMax]} ticks={ticks} interval={0} tick={chartAxisTickStyle} />
          <Tooltip content={tooltip} cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={insightsChartColors.calories}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0, fill: insightsChartColors.calories }}
            isAnimationActive
            animationDuration={680}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function SingleValueLineChart({
  animationKey,
  data,
  ticks,
  yMax,
  valueKey,
  valueColor,
  targetSeriesKey = '',
  targetValue = 0,
  targetColor = 'color-mix(in srgb, var(--text) 25%, transparent)',
  tooltip,
}) {
  return (
    <div className={styles.chartWrap}>
      <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
        <LineChart key={animationKey} data={data} margin={CHART_DEFAULT_MARGIN}>
          <CartesianGrid vertical={false} horizontal={false} stroke={CHART_GRID_STROKE} />
          <ChartHorizontalGuideLines ticks={ticks} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={chartXAxisTickStyle} />
          <YAxis axisLine={false} tickLine={false} domain={[0, yMax]} ticks={ticks} interval={0} tick={chartAxisTickStyle} />
          {targetSeriesKey ? (
            <Line
              type="monotone"
              dataKey={targetSeriesKey}
              stroke={targetColor}
              strokeDasharray="3 3"
              strokeOpacity={0.65}
              strokeWidth={1}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          ) : Number(targetValue || 0) > 0 ? (
            <ReferenceLine y={Number(targetValue)} stroke={targetColor} strokeDasharray="3 3" strokeWidth={1} />
          ) : null}
          <Tooltip content={tooltip} cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }} />
          <Line
            type="monotone"
            dataKey={valueKey}
            stroke={valueColor}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0, fill: valueColor }}
            isAnimationActive
            animationDuration={680}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function PercentLineChart({ animationKey, data, lines, tooltip }) {
  return (
    <div className={styles.chartWrap}>
      <ResponsiveContainer width="100%" height={HERO_CHART_FRAME_HEIGHT}>
        <LineChart key={animationKey} data={data} margin={CHART_DEFAULT_MARGIN}>
          <CartesianGrid vertical={false} horizontal={false} stroke={CHART_GRID_STROKE} />
          <ChartHorizontalGuideLines ticks={CHART_PERCENT_TICKS} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} padding={{ right: 12 }} tick={chartXAxisTickStyle} />
          <YAxis axisLine={false} tickLine={false} domain={[0, 100]} ticks={CHART_PERCENT_TICKS} interval={0} tick={chartAxisTickStyle} />
          <Tooltip content={tooltip} cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }} />
          {lines.map((line) => (
            <Line
              key={line.key}
              type="monotone"
              dataKey={line.key}
              stroke={line.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0, fill: line.color }}
              isAnimationActive
              animationDuration={680}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function BaseTrendCard({ card, children }) {
  return (
    <Card variant="hero" className={styles.heroCard}>
      <div className={styles.headerRow}>
        <div className={styles.titleRow}>
          <div className={styles.title}>{card?.title}</div>
        </div>
      </div>
      {children}
    </Card>
  );
}

function SharedFooter({ card }) {
  const items = (Array.isArray(card?.footerItems) ? card.footerItems : []).map((item) => {
    if (item?.iconKey === 'streak') {
      return {
        ...item,
        icon: appIcons.dashboard.burned,
        iconColor: insightsChartColors.calories,
      };
    }

    return item;
  });

  return <ChartMetricFooter items={items} />;
}

function MacroTargetSeriesLine({ dataKey, color }) {
  return (
    <Line
      type="monotone"
      dataKey={dataKey}
      stroke={color}
      strokeDasharray="3 3"
      strokeOpacity={0.45}
      strokeWidth={1}
      dot={false}
      activeDot={false}
      isAnimationActive={false}
    />
  );
}

function safeData(card) {
  return Array.isArray(card?.data) ? card.data : [];
}

function CalorieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      <div className={styles.tooltipValue}>{point.value ? `${point.value} kcal` : 'No data'}</div>
      {point.target ? <div className={styles.tooltipTag}>Target: {point.target} kcal</div> : null}
    </div>
  );
}

function MacroIntakeTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <TooltipRow color={insightsChartColors.protein} label="Protein" value={`${point.protein}g`} />
          <TooltipRow color={insightsChartColors.carbs} label="Carbs" value={`${point.carbs}g`} />
          <TooltipRow color={insightsChartColors.fat} label="Fat" value={`${point.fat}g`} />
        </>
      ) : <div className={styles.tooltipValue}>No data</div>}
    </div>
  );
}

function MacroSplitTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  const protein = Number(point.protein || 0);
  const carbs = Number(point.carbs || 0);
  const fat = Number(point.fat || 0);
  const total = protein + carbs + fat;

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      {total > 0 ? (
        <>
          <TooltipRow color={insightsChartColors.protein} label="Protein" value={`${protein} kcal`} />
          <TooltipRow color={insightsChartColors.carbs} label="Carbs" value={`${carbs} kcal`} />
          <TooltipRow color={insightsChartColors.fat} label="Fat" value={`${fat} kcal`} />
          <div className={styles.tooltipTotal}>{total} kcal</div>
        </>
      ) : <div className={styles.tooltipNoData}>No data</div>}
    </div>
  );
}

function AdherenceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div className={styles.tooltipValue}>Protein: {point.protein}%</div>
          <div className={styles.tooltipValue}>Carbs: {point.carbs}%</div>
          <div className={styles.tooltipValue}>Fat: {point.fat}%</div>
        </>
      ) : <div className={styles.tooltipValue}>No data</div>}
    </div>
  );
}

function ConsistencyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <div className={styles.tooltipValue}>Consistency: {point.consistency}%</div>
          <div className={styles.tooltipValue}>Adherence: {point.adherence}%</div>
        </>
      ) : <div className={styles.tooltipValue}>No data</div>}
    </div>
  );
}

function WeightAnalysisTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  const balance = Number(point.balance || 0);
  const balanceText = point.balance === null || point.balance === undefined
    ? ''
    : balance > 0
      ? `+${balance} kcal surplus`
      : balance < 0
        ? `${Math.abs(balance)} kcal deficit`
        : 'Neutral';
  const projectedText = point.projectedKg === null || point.projectedKg === undefined
    ? ''
    : `${point.projectedKg > 0 ? '+' : ''}${Number(point.projectedKg).toFixed(1)} kg/week`;

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      {point.hasData ? (
        <>
          <TooltipRow color={insightsChartColors.calories} label="Balance" value={balanceText} />
          {projectedText ? <TooltipRow color={insightsChartColors.balance} label="Projected" value={projectedText} /> : null}
          <div className={styles.tooltipTotal}>{point.intake} kcal intake · {point.burn || 0} kcal TDEE</div>
        </>
      ) : <div className={styles.tooltipValue}>No data</div>}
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
