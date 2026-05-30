import ChartCardFrame from '../../../components/ui/charts/ChartCardFrame';

import styles from './ProjectionChartCard.module.css';

export default function ProjectionChartCard({
  chart,
  goal,
  title = 'Projection curve',
  compact = false,
  className = '',
}) {
  if (!chart?.points?.length) {
    return null;
  }

  const first = chart.points[0];
  const latest = chart.points[chart.points.length - 1];
  const footerItems = [
    {
      key: 'start',
      label: 'Start',
      value: first?.realisticWeight ?? '—',
      unit: first?.realisticWeight ? 'kg' : '',
    },
    {
      key: 'projected',
      label: 'Projected',
      value: latest?.realisticWeight ?? '—',
      unit: latest?.realisticWeight ? 'kg' : '',
    },
    {
      key: 'target',
      label: goal === 'maintain' ? 'Maintain' : 'Target',
      value: first?.targetWeight ?? '—',
      unit: first?.targetWeight ? 'kg' : '',
    },
  ];

  return (
    <ChartCardFrame
      title={title}
      footerItems={footerItems}
      className={[
        styles.card,
        compact ? styles.compact : '',
        className,
      ].filter(Boolean).join(' ')}
    >
      <ProjectionChartSvg chart={chart} goal={goal} compact={compact} />
    </ChartCardFrame>
  );
}

function ProjectionChartSvg({ chart, goal, compact }) {
  const width = 720;
  const height = compact ? 188 : 228;
  const padding = { top: 14, right: 14, bottom: 28, left: 38 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const stepX = chart.points.length > 1 ? innerWidth / (chart.points.length - 1) : 0;

  const mapY = (value) => {
    const progress = (value - chart.yMin) / (chart.yMax - chart.yMin || 1);
    return height - padding.bottom - progress * innerHeight;
  };

  const realisticPoints = buildPolylinePoints({ chart, key: 'realisticWeight', padding, stepX, mapY });
  const bestPoints = buildPolylinePoints({ chart, key: 'bestWeight', padding, stepX, mapY });
  const worstPoints = buildPolylinePoints({ chart, key: 'worstWeight', padding, stepX, mapY });
  const targetY = mapY(chart.points[0].targetWeight);
  const ticks = buildYAxisTicks(chart.yMin, chart.yMax, compact ? 4 : 5);
  const latest = chart.points[chart.points.length - 1];

  return (
    <div className={styles.chartWrap}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.chartSvg}
        role="img"
        aria-label="Weight projection scenarios chart"
      >
        {ticks.map((tick) => {
          const y = mapY(tick);
          return (
            <g key={tick}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                className={styles.guideLine}
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className={styles.axisLabel}
              >
                {tick.toFixed(1)}
              </text>
            </g>
          );
        })}

        <line
          x1={padding.left}
          x2={width - padding.right}
          y1={targetY}
          y2={targetY}
          className={styles.targetLine}
        />

        <text
          x={width - padding.right}
          y={targetY - 7}
          textAnchor="end"
          className={styles.targetLabel}
        >
          Target {chart.points[0].targetWeight} kg
        </text>

        <polyline points={worstPoints} className={styles.worstLine} />
        <polyline points={bestPoints} className={styles.bestLine} />
        <polyline points={realisticPoints} className={styles.realisticLine} />

        {chart.points.map((point, index) => {
          const x = padding.left + index * stepX;
          const y = mapY(point.realisticWeight);
          const active = point.week === latest.week;

          return (
            <g key={point.week}>
              <circle
                cx={x}
                cy={y}
                r={active ? 4 : 3}
                className={active ? styles.activePoint : styles.point}
              />
              <title>{`${point.label}: ${point.realisticWeight} kg`}</title>
            </g>
          );
        })}

        {chart.points.map((point, index) => {
          const x = padding.left + index * stepX;

          return (
            <text
              key={`x-${point.week}`}
              x={x}
              y={height - 10}
              textAnchor="middle"
              className={styles.axisLabel}
            >
              {index === 0 || index === chart.points.length - 1 || index % 2 === 0 ? point.week : ''}
            </text>
          );
        })}
      </svg>

      <div className={styles.chartLegend}>
        <LegendPill label="Worst case" tone="warning" />
        <LegendPill label="Realistic" tone="premium" />
        <LegendPill label="Best case" tone="success" />
        <LegendPill
          label={goal === 'maintain' ? 'Maintenance target' : 'Target line'}
          tone="accent"
        />
      </div>
    </div>
  );
}

function LegendPill({ label, tone }) {
  const toneClass =
    tone === 'warning'
      ? styles.legendWarning
      : tone === 'success'
      ? styles.legendSuccess
      : tone === 'accent'
      ? styles.legendAccent
      : styles.legendPremium;

  return <div className={[styles.legendPill, toneClass].join(' ')}>{label}</div>;
}

function buildPolylinePoints({ chart, key, padding, stepX, mapY }) {
  return chart.points
    .map((point, index) => {
      const x = padding.left + index * stepX;
      const y = mapY(point[key]);
      return `${x},${y}`;
    })
    .join(' ');
}

function buildYAxisTicks(min, max, count) {
  if (count <= 1) {
    return [min, max];
  }

  const step = (max - min) / (count - 1 || 1);
  return Array.from({ length: count }, (_, index) => roundDisplay(min + step * index, 1));
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}
