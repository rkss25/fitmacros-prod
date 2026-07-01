import { cloneElement, isValidElement, useEffect, useState } from 'react';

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

import ChartHorizontalGuideLines from '../ChartHorizontalGuideLines';
import {
  CHART_CURSOR_STROKE,
  CHART_DEFAULT_MARGIN,
  CHART_FRAME_HEIGHT,
  CHART_GRID_STROKE,
  chartAxisTickStyle,
  chartXAxisTickStyle,
} from '../chartMetricConfig';
import { getMenuPanelMotionClassName } from '../menuPanelMotion';
import useMenuPresence from '../useMenuPresence';
import styles from './ChartCardFrame.module.css';

export default function ChartFrame({
  animationKey = 0,
  chartType = 'line',
  data = [],
  ticks = [],
  domain = [0, 'auto'],
  tooltip = null,
  children,
  defs = null,
  margin = CHART_DEFAULT_MARGIN,
  height = CHART_FRAME_HEIGHT,
  xAxisTicks = undefined,
  xAxisInterval = 0,
  xAxisDataKey = 'label',
  xAxisTickFormatter = undefined,
  xAxisHeight = undefined,
  xAxisMinTickGap = 8,
  xAxisTickMargin = 6,
  yAxisWidth = undefined,
}) {
  const ChartComponent = chartType === 'area' ? AreaChart : LineChart;

  return (
    <div className={styles.chartWrap}>
      <ResponsiveContainer width="100%" height={height} minWidth={1} minHeight={1}>
        <ChartComponent key={animationKey} data={data} margin={margin}>
          {defs}
          <CartesianGrid vertical={false} horizontal={false} stroke={CHART_GRID_STROKE} />
          <ChartHorizontalGuideLines ticks={ticks} />
          <XAxis
            dataKey={xAxisDataKey}
            axisLine={false}
            tickLine={false}
            interval={xAxisInterval}
            ticks={xAxisTicks}
            tickFormatter={xAxisTickFormatter}
            padding={{ right: 12 }}
            tick={chartXAxisTickStyle}
            height={xAxisHeight}
            minTickGap={xAxisMinTickGap}
            tickMargin={xAxisTickMargin}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            domain={domain}
            ticks={ticks}
            interval={0}
            tick={chartAxisTickStyle}
            width={yAxisWidth}
          />
          {tooltip ? (
            <Tooltip
              content={<ChartTooltipMotionContent tooltip={tooltip} />}
              cursor={{ stroke: CHART_CURSOR_STROKE, strokeWidth: 1 }}
              wrapperStyle={{ visibility: 'visible' }}
            />
          ) : null}
          {children}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}

export function ChartSeriesLine({
  dataKey,
  color,
  strokeWidth = 2,
  animationDuration = 680,
  animationEasing = 'ease-out',
  label = undefined,
}) {
  return (
    <Line
      type="monotone"
      dataKey={dataKey}
      stroke={color}
      strokeWidth={strokeWidth}
      dot={false}
      activeDot={{ r: 3, strokeWidth: 0, fill: color }}
      label={label}
      isAnimationActive
      animationDuration={animationDuration}
      animationEasing={animationEasing}
    />
  );
}

export function ChartTargetSeriesLine({
  dataKey,
  color,
  strokeOpacity = 0.65,
}) {
  return (
    <Line
      type="monotone"
      dataKey={dataKey}
      stroke={color}
      strokeDasharray="3 3"
      strokeOpacity={strokeOpacity}
      strokeWidth={1}
      dot={false}
      activeDot={false}
      isAnimationActive={false}
    />
  );
}

export function ChartReferenceLine({
  value,
  color,
  strokeDasharray = '3 3',
  strokeWidth = 1,
}) {
  const numericValue = Number(value || 0);
  if (!Number.isFinite(numericValue)) return null;

  return (
    <ReferenceLine
      y={numericValue}
      stroke={color}
      strokeDasharray={strokeDasharray}
      strokeWidth={strokeWidth}
    />
  );
}

export function ChartSeriesArea({
  dataKey,
  color,
  fill,
  stackId = '1',
  strokeWidth = 1.5,
  animationDuration = 680,
}) {
  return (
    <Area
      type="monotone"
      dataKey={dataKey}
      stackId={stackId}
      stroke={color}
      strokeWidth={strokeWidth}
      fill={fill}
      isAnimationActive
      animationDuration={animationDuration}
      animationEasing="ease-out"
    />
  );
}

export function ChartLinearGradients({ items = [], animationKey = 0 }) {
  return (
    <defs>
      {items.map((item) => (
        <linearGradient key={item.id} id={`${item.id}-${animationKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={item.color} stopOpacity={item.startOpacity ?? 0.55} />
          <stop offset="95%" stopColor={item.color} stopOpacity={item.endOpacity ?? 0.1} />
        </linearGradient>
      ))}
    </defs>
  );
}


function ChartTooltipMotionContent({ tooltip, active, payload, label, ...rest }) {
  const hasActiveTooltip = Boolean(active && Array.isArray(payload) && payload.length > 0);
  const activeTooltipProps = hasActiveTooltip
    ? {
        active: true,
        payload,
        label,
        ...rest,
      }
    : null;
  const [lastActiveProps, setLastActiveProps] = useState(null);

  useEffect(() => {
    if (hasActiveTooltip) {
      setLastActiveProps({
        active: true,
        payload,
        label,
      });
    }
  }, [hasActiveTooltip, label, payload]);

  const { isPresent, isExiting } = useMenuPresence(hasActiveTooltip);

  if (!isPresent) {
    return null;
  }

  const tooltipProps = activeTooltipProps || lastActiveProps;

  if (!tooltipProps) {
    return null;
  }

  const content = isValidElement(tooltip)
    ? cloneElement(tooltip, tooltipProps)
    : typeof tooltip === 'function'
      ? tooltip(tooltipProps)
      : null;

  if (!content) {
    return null;
  }

  return (
    <div
      className={[
        styles.tooltipMotion,
        getMenuPanelMotionClassName({ isExiting }),
      ].join(' ')}
      style={{
        '--fm-menu-panel-enter-y': '-4px',
        '--fm-menu-panel-exit-y': '-4px',
        '--fm-menu-panel-start-scale': '0.9',
        '--fm-menu-panel-exit-scale': '0.9',
        '--fm-menu-panel-bounce-scale': '1.01',
        '--fm-menu-panel-settle-scale': '0.998',
      }}
    >
      {content}
    </div>
  );
}
