import { useMemo } from 'react';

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
import { buildInsightsChartPresentationModel } from '../../../lib/charts/chartPresentationModel';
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
  const model = useMemo(() => buildInsightsChartPresentationModel(card), [card]);

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        data={data}
        ticks={model.ticks}
        domain={model.domain}
        tooltip={<CalorieTooltip />}
      >
        {model.series.map((series) => series.dashed ? (
          <ChartTargetSeriesLine
            key={series.key}
            dataKey={series.key}
            color={getWebToneColor(series.tone)}
            strokeOpacity={series.strokeOpacity}
          />
        ) : (
          <ChartSeriesLine
            key={series.key}
            dataKey={series.key}
            color={getWebToneColor(series.tone)}
          />
        ))}
      </ChartFrame>
    </BaseTrendCard>
  );
}

function MacroIntakeTrendCard({ card, animationKey }) {
  const data = safeData(card);
  const model = useMemo(() => buildInsightsChartPresentationModel(card), [card]);

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        data={data}
        ticks={model.ticks}
        domain={model.domain}
        tooltip={<MacroIntakeTooltip />}
      >
        {model.series.map((series) => series.dashed ? (
          <ChartTargetSeriesLine
            key={series.key}
            dataKey={series.key}
            color={getWebToneColor(series.tone)}
            strokeOpacity={series.strokeOpacity}
          />
        ) : (
          <ChartSeriesLine
            key={series.key}
            dataKey={series.key}
            color={getWebToneColor(series.tone)}
          />
        ))}
      </ChartFrame>
    </BaseTrendCard>
  );
}

function MacroSplitTrendCard({ card, animationKey }) {
  const data = safeData(card);
  const model = useMemo(() => buildInsightsChartPresentationModel(card), [card]);
  const gradientItems = model.series.map((series) => ({
    id: MACRO_GRADIENT_IDS[series.key],
    color: getWebToneColor(series.tone),
  }));

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        chartType="area"
        data={data}
        ticks={model.ticks}
        domain={model.domain}
        tooltip={<MacroSplitTooltip />}
        defs={<ChartLinearGradients items={gradientItems} animationKey={animationKey} />}
      >
        {[...model.series].reverse().map((series) => (
          <ChartSeriesArea
            key={series.key}
            dataKey={series.key}
            color={getWebToneColor(series.tone)}
            fill={`url(#${MACRO_GRADIENT_IDS[series.key]}-${animationKey})`}
          />
        ))}
      </ChartFrame>
    </BaseTrendCard>
  );
}

export function MacroAdherenceCard({ card, animationKey = 0 }) {
  const model = useMemo(() => buildInsightsChartPresentationModel(card), [card]);
  return (
    <BaseTrendCard card={card}>
      <PercentLineChart
        animationKey={animationKey}
        data={safeData(card)}
        tooltip={<AdherenceTooltip />}
        model={model}
      />
    </BaseTrendCard>
  );
}

export function ConsistencyAdherenceCard({ card, animationKey = 0 }) {
  const model = useMemo(() => buildInsightsChartPresentationModel(card), [card]);
  return (
    <BaseTrendCard card={card}>
      <PercentLineChart
        animationKey={animationKey}
        data={safeData(card)}
        tooltip={<ConsistencyTooltip />}
        model={model}
      />
    </BaseTrendCard>
  );
}

function WeightAnalysisCard({ card, animationKey = 0 }) {
  const data = safeData(card);
  const model = useMemo(() => buildInsightsChartPresentationModel(card), [card]);

  return (
    <BaseTrendCard card={card}>
      <ChartFrame
        animationKey={animationKey}
        data={data}
        ticks={model.ticks}
        domain={model.domain}
        tooltip={<WeightAnalysisTooltip />}
      >
        {model.referenceLines.map((line, index) => (
          <ChartReferenceLine
            key={`${line.label || 'reference'}-${index}`}
            value={line.value}
            color={getWebToneColor(line.tone)}
          />
        ))}
        {model.series.map((series) => (
          <ChartSeriesLine key={series.key} dataKey={series.key} color={getWebToneColor(series.tone)} />
        ))}
      </ChartFrame>
    </BaseTrendCard>
  );
}

function PercentLineChart({ animationKey, data, model, tooltip }) {
  return (
    <ChartFrame
      animationKey={animationKey}
      data={data}
      ticks={model.ticks}
      domain={model.domain}
      tooltip={tooltip}
    >
      {model.series.map((series) => (
        <ChartSeriesLine key={series.key} dataKey={series.key} color={getWebToneColor(series.tone)} />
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
        icon: null,
        iconColor: undefined,
      };
    }

    return item;
  });
}

function getWebToneColor(tone) {
  if (tone === 'calories') return insightsChartColors.calories;
  if (tone === 'protein') return insightsChartColors.protein;
  if (tone === 'carbs') return insightsChartColors.carbs;
  if (tone === 'fat') return insightsChartColors.fat;
  if (tone === 'consistency') return insightsChartColors.consistency;
  if (tone === 'adherence') return insightsChartColors.adherence;
  if (tone === 'accent') return 'var(--accent)';
  return 'color-mix(in srgb, var(--text) 28%, transparent)';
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
