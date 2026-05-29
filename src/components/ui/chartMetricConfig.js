export const CHART_Y_AXIS_TICK_COUNT = 4;
export const CHART_PERCENT_TICKS = Object.freeze([0, 33, 67, 100]);
export const CHART_DEFAULT_MARGIN = Object.freeze({ top: 8, right: 16, left: -30, bottom: 0 });
export const CHART_FRAME_HEIGHT = 112;
export const CHART_GRID_STROKE = 'color-mix(in srgb, var(--text) 7%, transparent)';
export const CHART_CURSOR_STROKE = 'color-mix(in srgb, var(--text) 15%, transparent)';

export const chartAxisTickStyle = Object.freeze({
  fontSize: 9,
  fill: 'var(--text-muted)',
  fontFamily: 'inherit',
});

export const chartXAxisTickStyle = Object.freeze({
  ...chartAxisTickStyle,
  fontWeight: 500,
});


export function buildBalancedChartTicks(maxValue, stepSize = 100) {
  const numericMax = Number(maxValue);
  const safeStep = Number(stepSize) > 0 ? Number(stepSize) : 100;

  if (!Number.isFinite(numericMax) || numericMax <= 0) {
    return [0, safeStep, safeStep * 2, safeStep * 3];
  }

  const balancedMax = Math.max(
    safeStep * 3,
    Math.ceil(numericMax / (safeStep * 3)) * safeStep * 3,
  );
  const balancedStep = balancedMax / 3;

  return [0, balancedStep, balancedStep * 2, balancedMax].map((tick) => Math.round(tick));
}


export function buildBalancedDivergingChartTicks(minValue, maxValue, stepSize = 100) {
  const numericMin = Number(minValue);
  const numericMax = Number(maxValue);
  const safeStep = Number(stepSize) > 0 ? Number(stepSize) : 100;

  if (!Number.isFinite(numericMin) && !Number.isFinite(numericMax)) {
    return [-safeStep * 3, -safeStep * 2, -safeStep, 0];
  }

  const safeMin = Number.isFinite(numericMin) ? numericMin : 0;
  const safeMax = Number.isFinite(numericMax) ? numericMax : 0;

  if (safeMin < 0 && safeMax > 0) {
    const extent = Math.max(Math.abs(safeMin), Math.abs(safeMax), safeStep * 3);
    const balancedMax = Math.ceil(extent / (safeStep * 3)) * safeStep * 3;
    const balancedStep = (balancedMax * 2) / 3;

    return [-balancedMax, -balancedMax + balancedStep, balancedMax - balancedStep, balancedMax].map((tick) => Math.round(tick));
  }

  if (safeMax <= 0) {
    const extent = Math.max(Math.abs(safeMin), safeStep * 3);
    const balancedMin = -Math.ceil(extent / (safeStep * 3)) * safeStep * 3;
    const balancedStep = Math.abs(balancedMin) / 3;

    return [balancedMin, balancedMin + balancedStep, balancedMin + balancedStep * 2, 0].map((tick) => Math.round(tick));
  }

  return buildBalancedChartTicks(safeMax, safeStep);
}
