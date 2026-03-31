export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function createLinearScale(domainMin, domainMax, rangeMin, rangeMax) {
  const safeMin = Number.isFinite(domainMin) ? domainMin : 0;
  const safeMax = Number.isFinite(domainMax) ? domainMax : safeMin + 1;
  const span = safeMax - safeMin || 1;
  const rangeSpan = rangeMax - rangeMin;

  return (value) => {
    const ratio = (value - safeMin) / span;
    return rangeMin + ratio * rangeSpan;
  };
}

export function formatAxisValue(value, unit = '') {
  const rounded = Math.round(Number(value || 0));
  return `${rounded}${unit}`;
}

export function getNiceTicks(minValue, maxValue, count = 4) {
  const min = Number.isFinite(minValue) ? minValue : 0;
  const max = Number.isFinite(maxValue) ? maxValue : 0;

  if (min === max) {
    return [min];
  }

  const span = Math.abs(max - min);
  const roughStep = span / Math.max(count - 1, 1);
  const magnitude = 10 ** Math.floor(Math.log10(roughStep || 1));
  const residual = roughStep / magnitude;

  let niceStep = magnitude;
  if (residual > 5) niceStep = 10 * magnitude;
  else if (residual > 2) niceStep = 5 * magnitude;
  else if (residual > 1) niceStep = 2 * magnitude;

  const niceMin = Math.floor(min / niceStep) * niceStep;
  const niceMax = Math.ceil(max / niceStep) * niceStep;
  const ticks = [];

  for (let value = niceMin; value <= niceMax + niceStep * 0.5; value += niceStep) {
    ticks.push(value);
  }

  return ticks;
}

export function getVisibleTickIndexes(length, width = 320) {
  if (length <= 1) return [0];
  const targetCount = width >= 380 ? 6 : width >= 330 ? 5 : width >= 290 ? 4 : 3;
  const step = Math.max(1, Math.ceil((length - 1) / Math.max(targetCount - 1, 1)));
  const indexes = [];
  for (let index = 0; index < length; index += step) {
    indexes.push(index);
  }
  if (indexes[indexes.length - 1] !== length - 1) {
    indexes.push(length - 1);
  }
  return [...new Set(indexes)];
}

export function buildAxis({ labels = [], minValue = 0, maxValue = 0, width = 320, yTickCount = 4 }) {
  return {
    xTickIndexes: getVisibleTickIndexes(labels.length, width),
    yTicks: getNiceTicks(minValue, maxValue, yTickCount),
  };
}
