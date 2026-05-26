export const CHART_Y_AXIS_TICK_COUNT = 4;
export const CHART_PERCENT_TICKS = Object.freeze([0, 33, 67, 100]);
export const CHART_DEFAULT_MARGIN = Object.freeze({ top: 8, right: 16, left: -30, bottom: 0 });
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
