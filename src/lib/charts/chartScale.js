export const CHART_PERCENT_TICKS = Object.freeze([0, 33, 67, 100]);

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

export function buildLinearChartTicks(minValue, maxValue, count = 5, decimals = 1) {
  const min = Number(minValue);
  const max = Number(maxValue);
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) ? max : safeMin + 1;
  const safeCount = Math.max(2, Math.round(Number(count) || 5));
  const step = (safeMax - safeMin) / (safeCount - 1);
  const factor = 10 ** Math.max(0, Math.round(decimals));

  return Array.from({ length: safeCount }, (_, index) => (
    Math.round((safeMin + step * index) * factor) / factor
  ));
}

export function buildEvenChartTicks(maxValue, targetTickCount = 7) {
  const max = Math.max(0, Math.round(Number(maxValue) || 0));
  if (max <= 0) return [0];

  const safeTarget = Math.max(2, Math.min(Math.round(Number(targetTickCount) || 7), max + 1));
  const ticks = [];
  for (let index = 0; index < safeTarget; index += 1) {
    ticks.push(Math.round((max * index) / (safeTarget - 1)));
  }
  return Array.from(new Set([0, ...ticks, max])).sort((left, right) => left - right);
}
