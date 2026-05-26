export const CHART_METRIC_Y_AXIS_TICK_COUNT = 4;
export const CHART_METRIC_PERCENT_Y_AXIS_TICKS = [0, 33, 67, 100];

export function buildBalancedMetricTicks(maxValue = 0, { step = 300, fallbackMax = 3000 } = {}) {
  const safeStep = Math.max(Number(step) || 1, 1);
  const safeFallbackMax = Math.max(Number(fallbackMax) || safeStep * 3, safeStep * 3);
  const rawMax = Math.max(Number(maxValue) || 0, 0);
  const roundedMax = rawMax > 0
    ? Math.ceil(rawMax / safeStep) * safeStep
    : safeFallbackMax;
  const safeMax = Math.max(roundedMax, safeStep * 3);
  const division = safeMax / (CHART_METRIC_Y_AXIS_TICK_COUNT - 1);

  return Array.from({ length: CHART_METRIC_Y_AXIS_TICK_COUNT }, (_, index) => Math.round(division * index));
}
