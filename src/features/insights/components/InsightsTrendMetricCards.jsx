import { useMemo } from 'react';

import { appIcons } from '../../../components/ui/appIcons';
import ChartCardFrame, {
  ChartTooltip,
  ChartTooltipLabel,
  ChartTooltipNoData,
  ChartTooltipRow,
  ChartTooltipTag,
  ChartTooltipTotal,
  ChartTooltipValue,
} from '../../../components/ui/charts/ChartCardFrame';
import ChartFrame, {
  ChartLinearGradients,
  ChartReferenceLine,
  ChartSeriesArea,
  ChartSeriesLine,
  ChartTargetSeriesLine,
} from '../../../components/ui/charts/ChartFrame';
import {
  CHART_PERCENT_TICKS,
  buildBalancedChartTicks,
  buildBalancedDivergingChartTicks,
} from '../../../components/ui/chartMetricConfig';
import { insightsChartColors } from '../lib/insightsViewModel';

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
  const data = safeData(card);
  const ticks = useMemo(() => {
    const maxValue = Math.max(
      ...data.flatMap((day) => [Number(day.value || 0), Number(day.target || 0)]),
      Number(card.targetValue || 0),
    );
    return buildBalancedChartTicks(maxValue * 1.15, 300);
  }, [card.targetValue, data]);
  const yMax = ticks[ticks.length - 1] || 3000;

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        data={data}
        ticks={ticks}
        domain={[0, yMax]}
        tooltip={<CalorieTooltip />}
      >
        <ChartTargetSeriesLine dataKey="target" color={insightsChartColors.calories} />
        <ChartSeriesLine dataKey="value" color={insightsChartColors.calories} />
      </ChartFrame>
    </BaseTrendCard>
  );
}

function MacroIntakeTrendCard({ card, animationKey }) {
  const data = safeData(card);
  const ticks = useMemo(() => {
    const targetValues = Object.values(card.targetValues || {}).map(Number);
    const maxValue = Math.max(
      ...data.flatMap((day) => [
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
  }, [card.targetValues, data]);
  const yMax = ticks[ticks.length - 1] || 300;

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        data={data}
        ticks={ticks}
        domain={[0, yMax]}
        tooltip={<MacroIntakeTooltip />}
      >
        <ChartTargetSeriesLine dataKey="proteinTarget" color={insightsChartColors.protein} strokeOpacity={0.45} />
        <ChartTargetSeriesLine dataKey="carbsTarget" color={insightsChartColors.carbs} strokeOpacity={0.45} />
        <ChartTargetSeriesLine dataKey="fatTarget" color={insightsChartColors.fat} strokeOpacity={0.45} />
        <ChartSeriesLine dataKey="protein" color={insightsChartColors.protein} />
        <ChartSeriesLine dataKey="carbs" color={insightsChartColors.carbs} />
        <ChartSeriesLine dataKey="fat" color={insightsChartColors.fat} />
      </ChartFrame>
    </BaseTrendCard>
  );
}

function MacroSplitTrendCard({ card, animationKey }) {
  const data = safeData(card);
  const ticks = useMemo(() => {
    const maxValue = Math.max(
      ...data.map((day) => Number(day.protein || 0) + Number(day.carbs || 0) + Number(day.fat || 0)),
      0,
    );
    return buildBalancedChartTicks(maxValue * 1.15, 300);
  }, [data]);
  const yMax = ticks[ticks.length - 1] || 3000;
  const gradientItems = [
    { id: MACRO_GRADIENT_IDS.protein, color: insightsChartColors.protein },
    { id: MACRO_GRADIENT_IDS.carbs, color: insightsChartColors.carbs },
    { id: MACRO_GRADIENT_IDS.fat, color: insightsChartColors.fat },
  ];

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        chartType="area"
        data={data}
        ticks={ticks}
        domain={[0, yMax]}
        tooltip={<MacroSplitTooltip />}
        defs={<ChartLinearGradients items={gradientItems} animationKey={animationKey} />}
      >
        <ChartSeriesArea dataKey="fat" color={insightsChartColors.fat} fill={`url(#${MACRO_GRADIENT_IDS.fat}-${animationKey})`} />
        <ChartSeriesArea dataKey="carbs" color={insightsChartColors.carbs} fill={`url(#${MACRO_GRADIENT_IDS.carbs}-${animationKey})`} />
        <ChartSeriesArea dataKey="protein" color={insightsChartColors.protein} fill={`url(#${MACRO_GRADIENT_IDS.protein}-${animationKey})`} />
      </ChartFrame>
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
    </BaseTrendCard>
  );
}

function WeightAnalysisCard({ card, animationKey = 0 }) {
  const data = safeData(card);
  const ticks = useMemo(() => {
    const values = data.map((day) => Number(day.value || 0));
    const minValue = Math.min(...values, 0);
    const maxValue = Math.max(...values, 0);
    return buildBalancedDivergingChartTicks(minValue * 1.15, maxValue * 1.15, 150);
  }, [data]);
  const yMin = ticks[0] ?? -450;
  const yMax = ticks[ticks.length - 1] ?? 450;

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        data={data}
        ticks={ticks}
        domain={[yMin, yMax]}
        tooltip={<WeightAnalysisTooltip />}
      >
        <ChartReferenceLine value={0} color="color-mix(in srgb, var(--text) 28%, transparent)" />
        <ChartSeriesLine dataKey="value" color={insightsChartColors.calories} />
      </ChartFrame>
    </BaseTrendCard>
  );
}

function PercentLineChart({ animationKey, data, lines, tooltip }) {
  return (
    <ChartFrame
      animationKey={animationKey}
      data={data}
      ticks={CHART_PERCENT_TICKS}
      domain={[0, 100]}
      tooltip={tooltip}
    >
      {lines.map((line) => (
        <ChartSeriesLine key={line.key} dataKey={line.key} color={line.color} />
      ))}
    </ChartFrame>
  );
}

function BaseTrendCard({ card, children }) {
  return (
    <ChartCardFrame title={card?.title} footerItems={getDecoratedFooterItems(card)}>
      {children}
    </ChartCardFrame>
  );
}

function getDecoratedFooterItems(card) {
  return (Array.isArray(card?.footerItems) ? card.footerItems : []).map((item) => {
    if (item?.iconKey === 'streak') {
      return {
        ...item,
        icon: appIcons.dashboard.burned,
        iconColor: insightsChartColors.calories,
      };
    }

    return item;
  });
}

function safeData(card) {
  return Array.isArray(card?.data) ? card.data : [];
}

function CalorieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <ChartTooltip>
      <ChartTooltipLabel>{point.tooltipLabel || point.dayId}</ChartTooltipLabel>
      <ChartTooltipValue>{point.value ? `${point.value} kcal` : 'No data'}</ChartTooltipValue>
      {point.target ? <ChartTooltipTag>Target: {point.target} kcal</ChartTooltipTag> : null}
    </ChartTooltip>
  );
}

function MacroIntakeTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <ChartTooltip>
      <ChartTooltipLabel>{point.tooltipLabel || point.dayId}</ChartTooltipLabel>
      {point.hasData ? (
        <>
          <ChartTooltipRow color={insightsChartColors.protein} label="Protein" value={`${point.protein}g`} />
          <ChartTooltipRow color={insightsChartColors.carbs} label="Carbs" value={`${point.carbs}g`} />
          <ChartTooltipRow color={insightsChartColors.fat} label="Fat" value={`${point.fat}g`} />
        </>
      ) : <ChartTooltipValue>No data</ChartTooltipValue>}
    </ChartTooltip>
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
    <ChartTooltip>
      <ChartTooltipLabel>{point.tooltipLabel || point.dayId}</ChartTooltipLabel>
      {total > 0 ? (
        <>
          <ChartTooltipRow color={insightsChartColors.protein} label="Protein" value={`${protein} kcal`} />
          <ChartTooltipRow color={insightsChartColors.carbs} label="Carbs" value={`${carbs} kcal`} />
          <ChartTooltipRow color={insightsChartColors.fat} label="Fat" value={`${fat} kcal`} />
          <ChartTooltipTotal>{total} kcal</ChartTooltipTotal>
        </>
      ) : <ChartTooltipNoData />}
    </ChartTooltip>
  );
}

function AdherenceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <ChartTooltip>
      <ChartTooltipLabel>{point.tooltipLabel || point.dayId}</ChartTooltipLabel>
      {point.hasData ? (
        <>
          <ChartTooltipValue>Protein: {point.protein}%</ChartTooltipValue>
          <ChartTooltipValue>Carbs: {point.carbs}%</ChartTooltipValue>
          <ChartTooltipValue>Fat: {point.fat}%</ChartTooltipValue>
        </>
      ) : <ChartTooltipValue>No data</ChartTooltipValue>}
    </ChartTooltip>
  );
}

function ConsistencyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <ChartTooltip>
      <ChartTooltipLabel>{point.tooltipLabel || point.dayId}</ChartTooltipLabel>
      {point.hasData ? (
        <>
          <ChartTooltipValue>Consistency: {point.consistency}%</ChartTooltipValue>
          <ChartTooltipValue>Adherence: {point.adherence}%</ChartTooltipValue>
        </>
      ) : <ChartTooltipValue>No data</ChartTooltipValue>}
    </ChartTooltip>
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
    <ChartTooltip>
      <ChartTooltipLabel>{point.tooltipLabel || point.dayId}</ChartTooltipLabel>
      {point.hasData ? (
        <>
          <ChartTooltipRow color={insightsChartColors.calories} label="Balance" value={balanceText} />
          {projectedText ? <ChartTooltipRow color={insightsChartColors.balance} label="Projected" value={projectedText} /> : null}
          <ChartTooltipTotal>{point.intake} kcal intake · {point.burn || 0} kcal TDEE</ChartTooltipTotal>
        </>
      ) : <ChartTooltipValue>No data</ChartTooltipValue>}
    </ChartTooltip>
  );
}
