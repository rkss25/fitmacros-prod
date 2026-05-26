import { ReferenceLine } from 'recharts';

import { CHART_GRID_STROKE } from './chartMetricConfig';

export default function ChartHorizontalGuideLines({ ticks = [], stroke = CHART_GRID_STROKE }) {
  return ticks
    .filter((tick) => Number.isFinite(Number(tick)) && Number(tick) > 0)
    .map((tick) => (
      <ReferenceLine
        key={`chart-horizontal-guide-${tick}`}
        y={Number(tick)}
        stroke={stroke}
        strokeWidth={1}
        ifOverflow="extendDomain"
      />
    ));
}
