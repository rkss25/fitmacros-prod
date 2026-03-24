export function formatNumber(value) {
  const num = Number(value || 0);
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)));
}

export function formatValueWithUnit(value, unit = '') {
  return `${formatNumber(value)}${unit}`;
}
