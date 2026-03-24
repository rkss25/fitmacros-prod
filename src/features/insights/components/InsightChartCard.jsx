import { useEffect, useMemo, useRef, useState } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import { createTextStyle } from '../../../styles/typography';
import {
  clamp,
  createLinearScale,
  formatAxisValue,
  getNiceTicks,
  getVisibleTickIndexes,
} from '../lib/chartAxisUtils';

const GRID_COLOR = 'color-mix(in srgb, var(--divider) 72%, transparent)';
const AXIS_COLOR = 'var(--text-soft-ui)';

function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const observer = new ResizeObserver((entries) => {
      const nextWidth = Math.round(entries[0]?.contentRect?.width || 0);
      setWidth(nextWidth);
    });

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}

function safeNumber(value) {
  const numeric = Number(value || 0);
  return Number.isFinite(numeric) ? numeric : 0;
}

function getChartMetrics(width, reportMode) {
  const compact = width > 0 && width < 460;

  if (reportMode) {
    return {
      compact,
      cardHeight: 'auto',
      plotHeight: compact ? 176 : 204,
      padding: compact ? 16 : 18,
      plotPadding: compact
        ? { top: 10, right: 10, bottom: 26, left: 36 }
        : { top: 12, right: 12, bottom: 28, left: 42 },
    };
  }

  return {
    compact,
    cardHeight: 240,
    plotHeight: compact ? 104 : 112,
    padding: compact ? 12 : 14,
    plotPadding: compact
      ? { top: 8, right: 8, bottom: 22, left: 32 }
      : { top: 8, right: 10, bottom: 24, left: 36 },
  };
}

function buildLinePath(points, toX, toY) {
  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${toX(index)} ${toY(point.value)}`)
    .join(' ');
}

function AxisLayer({ width, height, xLabels, yTicks, valueToY, xToPosition, axisTextStyle }) {
  const tickIndexes = getVisibleTickIndexes(xLabels.length, width);

  return (
    <g>
      {yTicks.map((tick) => {
        const y = valueToY(tick);
        return (
          <g key={`y-${tick}`}>
            <line x1={0} x2={width} y1={y} y2={y} stroke={GRID_COLOR} strokeWidth="1" />
            <text x={-8} y={y + 4} textAnchor="end" style={axisTextStyle}>
              {formatAxisValue(tick)}
            </text>
          </g>
        );
      })}

      {xLabels.map((label, index) => {
        if (!tickIndexes.has(index)) {
          return null;
        }
        return (
          <text
            key={`x-${label}-${index}`}
            x={xToPosition(index)}
            y={height + 18}
            textAnchor="middle"
            style={axisTextStyle}
          >
            {label}
          </text>
        );
      })}
    </g>
  );
}

function LineChartRenderer({ chart, width, metrics, axisTextStyle }) {
  const lines = chart.payload?.lines || [];
  const labels = lines[0]?.points?.map((point) => point.label) || [];
  const values = lines.flatMap((line) => line.points.map((point) => safeNumber(point.value)));
  const corridor = chart.payload?.corridor;
  if (corridor) {
    values.push(corridor.low, corridor.high);
  }

  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const yTicks = getNiceTicks(min, max, width);
  const innerWidth = Math.max(width - metrics.plotPadding.left - metrics.plotPadding.right, 180);
  const innerHeight = metrics.plotHeight - metrics.plotPadding.top - metrics.plotPadding.bottom;
  const valueToInnerY = createLinearScale({
    min: yTicks[0],
    max: yTicks[yTicks.length - 1],
    pixelMin: 0,
    pixelMax: innerHeight,
  });
  const stepX = labels.length > 1 ? innerWidth / (labels.length - 1) : 0;
  const xToInner = (index) => stepX * index;
  const toX = (index) => metrics.plotPadding.left + xToInner(index);
  const toY = (value) => metrics.plotPadding.top + valueToInnerY(value);

  const corridorPath = corridor
    ? `M ${toX(0)} ${toY(corridor.high)} L ${toX(labels.length - 1)} ${toY(corridor.high)} L ${toX(labels.length - 1)} ${toY(corridor.low)} L ${toX(0)} ${toY(corridor.low)} Z`
    : null;

  return (
    <svg viewBox={`0 0 ${Math.max(width, 240)} ${metrics.plotHeight}`} style={svgStyle} aria-hidden="true">
      {corridorPath ? (
        <path d={corridorPath} fill="color-mix(in srgb, var(--premium) 10%, transparent)" />
      ) : null}
      <g transform={`translate(${metrics.plotPadding.left}, ${metrics.plotPadding.top})`}>
        <AxisLayer
          width={innerWidth}
          height={innerHeight}
          xLabels={labels}
          yTicks={yTicks}
          valueToY={valueToInnerY}
          xToPosition={xToInner}
          axisTextStyle={axisTextStyle}
        />
      </g>
      {lines.map((line) => {
        const path = buildLinePath(line.points, toX, toY);
        return (
          <g key={line.key}>
            <path
              d={path}
              fill="none"
              stroke={line.color}
              strokeWidth={line.strokeWidth || 2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={line.dashed ? '5 4' : undefined}
            />
            {!line.dashed
              ? line.points.map((point, index) => (
                  <circle key={`${line.key}-${point.label}`} cx={toX(index)} cy={toY(point.value)} r={2} fill={line.color} />
                ))
              : null}
          </g>
        );
      })}
    </svg>
  );
}

function BulletChartRenderer({ chart, compact }) {
  const items = chart.payload?.items || [];
  const maxValue = Math.max(
    ...items.map((item) => Math.max(safeNumber(item.actual), safeNumber(item.target), safeNumber(item.acceptableHigh))),
    1
  );

  return (
    <div style={{ ...bulletStackStyle, gap: compact ? 8 : 10 }}>
      {items.map((item) => {
        const actualWidth = `${clamp((safeNumber(item.actual) / maxValue) * 100, 2, 100)}%`;
        const acceptableLeft = `${clamp((safeNumber(item.acceptableLow) / maxValue) * 100, 0, 100)}%`;
        const acceptableWidth = `${clamp(((safeNumber(item.acceptableHigh) - safeNumber(item.acceptableLow)) / maxValue) * 100, 2, 100)}%`;
        const targetLeft = `${clamp((safeNumber(item.target) / maxValue) * 100, 0, 100)}%`;

        return (
          <div key={item.label} style={bulletRowStyle}>
            <div style={bulletRowHeaderStyle}>
              <span style={bulletLabelStyle}>{item.label}</span>
              <span style={bulletMetaStyle}>{Math.round(item.actual)} / {Math.round(item.target)} {item.unit}</span>
            </div>
            <div style={bulletTrackStyle}>
              <span style={{ ...bulletAcceptableStyle, left: acceptableLeft, width: acceptableWidth, background: item.rangeColor || 'color-mix(in srgb, var(--premium) 18%, transparent)' }} />
              <span style={{ ...bulletActualStyle, width: actualWidth, background: item.color }} />
              <span style={{ ...bulletTargetStyle, left: targetLeft, borderColor: item.color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DivergingChartRenderer({ chart }) {
  const items = chart.payload?.items || [];
  const maxMagnitude = Math.max(...items.map((item) => Math.abs(safeNumber(item.delta))), 1);

  return (
    <div style={divergingWrapStyle}>
      {items.map((item) => {
        const positive = safeNumber(item.delta) >= 0;
        const widthPercent = clamp((Math.abs(safeNumber(item.delta)) / maxMagnitude) * 100, 4, 100);
        return (
          <div key={item.label} style={divergingRowStyle}>
            <div style={divergingLabelStyle}>{item.label}</div>
            <div style={divergingTrackStyle}>
              <span style={divergingCenterLineStyle} />
              <span
                style={{
                  ...divergingBarStyle,
                  width: `${widthPercent / 2}%`,
                  background: item.color,
                  left: positive ? '50%' : `calc(50% - ${widthPercent / 2}%)`,
                  opacity: positive ? 0.92 : 0.74,
                }}
              />
            </div>
            <div style={divergingValueStyle}>{safeNumber(item.delta) > 0 ? '+' : ''}{Math.round(item.delta)} {item.unit}</div>
          </div>
        );
      })}
    </div>
  );
}

function HeatStripRenderer({ chart, width, compact }) {
  const rows = chart.payload?.rows || [];
  const labels = chart.payload?.labels || [];
  const columns = Math.max(labels.length, 1);
  const gridWidth = Math.max(width - 52, 170);
  const gap = compact ? 3 : 4;
  const cellWidth = Math.max(Math.floor((gridWidth - gap * (columns - 1)) / columns), compact ? 8 : 10);
  const tickIndexes = getVisibleTickIndexes(labels.length, width);

  return (
    <div style={matrixWrapStyle}>
      <div style={matrixHeaderRowStyle}>
        <span style={matrixCornerStyle}> </span>
        <div style={{ ...matrixHeaderTrackStyle, gap }}>
          {labels.map((label, index) => (
            <span key={`${label}-${index}`} style={{ ...matrixHeaderLabelStyle, width: cellWidth, opacity: tickIndexes.has(index) ? 1 : 0 }}>
              {tickIndexes.has(index) ? label.replace(' ', '\n') : ''}
            </span>
          ))}
        </div>
      </div>
      <div style={{ display: 'grid', gap: compact ? 4 : 5 }}>
        {rows.map((row) => (
          <div key={row.key} style={matrixRowStyle}>
            <span style={matrixRowLabelStyle}>{row.label}</span>
            <div style={{ ...matrixCellsStyle, gap }}>
              {row.cells.map((cell) => (
                <span
                  key={`${row.key}-${cell.dayId}`}
                  style={{ ...matrixCellStyle, width: cellWidth, background: getMatrixCellColor(cell.state, row.color) }}
                  title={`${row.label} • ${cell.label} • ${cell.state}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WaterfallRenderer({ chart, width, metrics, axisTextStyle }) {
  const points = chart.payload?.points || [];
  const values = points.map((point) => safeNumber(point.value));

  if (!points.length) {
    return <div style={{ ...emptyChartStyle, minHeight: metrics.plotHeight }}>More logged days will unlock this chart.</div>;
  }

  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0, 1);
  const yTicks = getNiceTicks(min, max, width);
  const innerWidth = Math.max(width - metrics.plotPadding.left - metrics.plotPadding.right, 180);
  const innerHeight = metrics.plotHeight - metrics.plotPadding.top - metrics.plotPadding.bottom;
  const valueToInnerY = createLinearScale({ min: yTicks[0], max: yTicks[yTicks.length - 1], pixelMin: 0, pixelMax: innerHeight });
  const stepX = points.length > 1 ? innerWidth / (points.length - 1) : 0;
  const xToInner = (index) => stepX * index;
  const toX = (index) => metrics.plotPadding.left + xToInner(index);
  const toY = (value) => metrics.plotPadding.top + valueToInnerY(value);
  const baseY = toY(0);
  const path = buildLinePath(points, toX, toY);
  const areaPath = `M ${toX(0)} ${baseY} ${points.map((point, index) => `L ${toX(index)} ${toY(point.value)}`).join(' ')} L ${toX(points.length - 1)} ${baseY} Z`;
  const tickIndexes = getVisibleTickIndexes(points.length, width);

  return (
    <svg viewBox={`0 0 ${Math.max(width, 240)} ${metrics.plotHeight}`} style={svgStyle} aria-hidden="true">
      <rect x={metrics.plotPadding.left} y={metrics.plotPadding.top} width={innerWidth} height={Math.max(baseY - metrics.plotPadding.top, 0)} fill="color-mix(in srgb, var(--danger) 10%, transparent)" />
      <rect x={metrics.plotPadding.left} y={baseY} width={innerWidth} height={Math.max(metrics.plotHeight - metrics.plotPadding.bottom - baseY, 0)} fill="color-mix(in srgb, var(--success) 10%, transparent)" />
      <g transform={`translate(${metrics.plotPadding.left}, ${metrics.plotPadding.top})`}>
        <AxisLayer width={innerWidth} height={innerHeight} xLabels={points.map((point) => point.label)} yTicks={yTicks} valueToY={valueToInnerY} xToPosition={xToInner} axisTextStyle={axisTextStyle} />
      </g>
      <line x1={metrics.plotPadding.left} x2={metrics.plotPadding.left + innerWidth} y1={baseY} y2={baseY} stroke="color-mix(in srgb, var(--text-soft-ui) 60%, transparent)" strokeWidth="1.25" strokeDasharray="4 4" />
      <path d={areaPath} fill="color-mix(in srgb, var(--premium) 12%, transparent)" />
      <path d={path} fill="none" stroke="var(--premium)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((point, index) => (
        <g key={`${point.dayId || point.label}-trajectory`}>
          {tickIndexes.has(index) ? <line x1={toX(index)} x2={toX(index)} y1={metrics.plotPadding.top} y2={metrics.plotHeight - metrics.plotPadding.bottom} stroke="color-mix(in srgb, var(--divider) 42%, transparent)" strokeWidth="1" opacity="0.4" /> : null}
          <circle cx={toX(index)} cy={toY(point.value)} r={index === points.length - 1 ? 3.5 : 2.5} fill={point.value >= 0 ? 'var(--danger)' : 'var(--success)'} />
        </g>
      ))}
    </svg>
  );
}

function getMatrixCellColor(state, color) {
  if (state === 'low') {
    return 'color-mix(in srgb, var(--macro-carbs) 82%, transparent)';
  }
  if (state === 'high') {
    return 'color-mix(in srgb, var(--macro-fat) 84%, transparent)';
  }
  if (state === 'on-target') {
    return `color-mix(in srgb, ${color || 'var(--success)'} 32%, transparent)`;
  }
  return 'color-mix(in srgb, var(--text-soft-ui) 22%, transparent)';
}

function renderChart(chart, width, metrics, axisTextStyle) {
  switch (chart.family) {
    case 'line':
      return <LineChartRenderer chart={chart} width={width} metrics={metrics} axisTextStyle={axisTextStyle} />;
    case 'bullet':
      return <BulletChartRenderer chart={chart} compact={metrics.compact} />;
    case 'diverging':
      return <DivergingChartRenderer chart={chart} />;
    case 'heat-strip':
      return <HeatStripRenderer chart={chart} width={width} compact={metrics.compact} />;
    case 'waterfall':
      return <WaterfallRenderer chart={chart} width={width} metrics={metrics} axisTextStyle={axisTextStyle} />;
    default:
      return <div style={{ ...emptyChartStyle, minHeight: metrics.plotHeight }}>More logged days will unlock this chart.</div>;
  }
}

export default function InsightChartCard({ chart, onOpenDetails, reportMode = false }) {
  const [measureRef, width] = useElementWidth();
  const metrics = useMemo(() => getChartMetrics(width, reportMode), [width, reportMode]);
  const axisTextStyle = useMemo(
    () => createTextStyle('helper', { fontSize: metrics.compact ? '11px' : '12px', color: AXIS_COLOR, fontWeight: 'var(--font-weight-medium)' }),
    [metrics.compact]
  );

  const primaryMetric = (chart.summaryStats || [])[0];
  const footerMetrics = (chart.summaryStats || []).slice(0, 3);

  return (
    <Card
      style={{ ...cardStyle, height: metrics.cardHeight }}
      padding={metrics.padding}
    >
      <div ref={measureRef} style={reportMode ? reportInnerStyle : cardInnerStyle}>
        <div style={headerStyle}>
          <div style={titleStackStyle}>
            <div style={titleRowStyle}>
              <div style={titleStyle}>{chart.title}</div>
              {chart.statusPill ? <span style={getPillStyle(chart.statusPill.tone)}>{chart.statusPill.label}</span> : null}
            </div>
            <div style={questionStyle}>{chart.question}</div>
          </div>
          {!reportMode && onOpenDetails ? (
            <Button variant="ghost" compact onClick={() => onOpenDetails(chart)}>
              View detail
            </Button>
          ) : null}
        </div>

        <div style={metricRowStyle}>
          <div style={primaryMetricValueStyle}>{primaryMetric?.value || '—'}</div>
          <div style={primaryMetricLabelStyle}>{primaryMetric?.label || chart.takeaway || chart.question}</div>
        </div>

        <div style={plotShellStyle}>
          <div style={axisLabelsRowStyle}>
            <span style={axisLabelStyle}>{chart.yAxisLabel || ' '}</span>
            <span style={axisLabelStyle}>{chart.xAxisLabel || ' '}</span>
          </div>
          <div style={{ ...plotSurfaceStyle, height: metrics.plotHeight }}>
            {renderChart(chart, width || 320, metrics, axisTextStyle)}
          </div>
        </div>

        <div style={footerWrapStyle}>
          <div style={summaryGridStyle}>
            {footerMetrics.map((item) => (
              <div key={`${chart.id}-${item.label}`} style={summaryItemStyle}>
                <div style={summaryLabelStyle}>{item.label}</div>
                <div style={summaryValueStyle}>{item.value}</div>
              </div>
            ))}
          </div>
          {reportMode ? <div style={takeawayStyle}>{chart.takeaway}</div> : null}
        </div>
      </div>
    </Card>
  );
}

function getPillStyle(tone = 'neutral') {
  const tones = {
    calm: { color: 'var(--success)', borderColor: 'color-mix(in srgb, var(--success) 22%, var(--divider))', background: 'color-mix(in srgb, var(--success) 10%, var(--surface))' },
    warn: { color: 'var(--premium)', borderColor: 'color-mix(in srgb, var(--premium) 22%, var(--divider))', background: 'color-mix(in srgb, var(--premium) 10%, var(--surface))' },
    neutral: { color: 'var(--text-secondary)', borderColor: 'var(--divider)', background: 'var(--surface)' },
  };
  const toneStyle = tones[tone] || tones.neutral;
  return {
    display: 'inline-flex', alignItems: 'center', minHeight: 22, padding: '0 8px', borderRadius: 999,
    border: `1px solid ${toneStyle.borderColor}`, background: toneStyle.background, color: toneStyle.color,
    ...createTextStyle('helper', { fontSize: '11px' }),
  };
}

const cardStyle = { overflow: 'hidden' };
const cardInnerStyle = { height: '100%', display: 'grid', gridTemplateRows: 'auto auto minmax(0,1fr) auto', gap: 10 };
const reportInnerStyle = { display: 'grid', gap: 14 };
const headerStyle = { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 };
const titleStackStyle = { display: 'grid', gap: 4, minWidth: 0, flex: 1 };
const titleRowStyle = { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' };
const titleStyle = createTextStyle('sectionTitle', { fontSize: '16px', lineHeight: '1.15', fontWeight: 'var(--font-weight-semibold)' });
const questionStyle = createTextStyle('helper', { fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: '1.3' });
const metricRowStyle = { display: 'grid', gap: 2 };
const primaryMetricValueStyle = createTextStyle('sectionTitle', { fontSize: '24px', lineHeight: '1', fontWeight: 'var(--font-weight-semibold)' });
const primaryMetricLabelStyle = createTextStyle('helper', { fontSize: '11.5px', color: 'var(--text-secondary)' });
const plotShellStyle = { display: 'grid', gap: 6, alignContent: 'start' };
const axisLabelsRowStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 };
const axisLabelStyle = createTextStyle('helper', { fontSize: '11px', fontWeight: 'var(--font-weight-medium)', color: 'var(--text-soft-ui)' });
const plotSurfaceStyle = { borderRadius: '14px', background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-strong) 76%, transparent) 0%, color-mix(in srgb, var(--surface) 96%, transparent) 100%)', border: '1px solid color-mix(in srgb, var(--divider) 78%, transparent)', padding: '6px 4px 2px', overflow: 'hidden' };
const footerWrapStyle = { display: 'grid', gap: 8 };
const summaryGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 };
const summaryItemStyle = { display: 'grid', gap: 1, minWidth: 0, padding: '8px 8px', borderRadius: '12px', background: 'color-mix(in srgb, var(--surface) 92%, transparent)', border: '1px solid color-mix(in srgb, var(--divider) 78%, transparent)' };
const summaryLabelStyle = createTextStyle('helper', { fontSize: '10.5px' });
const summaryValueStyle = createTextStyle('bodyStrong', { fontWeight: 'var(--font-weight-semibold)', fontSize: '12.5px' });
const takeawayStyle = createTextStyle('body', { color: 'var(--text-secondary)', lineHeight: 'var(--line-height-relaxed)' });
const svgStyle = { width: '100%', height: '100%', display: 'block' };
const emptyChartStyle = { display: 'grid', placeItems: 'center', ...createTextStyle('helper') };
const bulletStackStyle = { display: 'grid', paddingTop: 2 };
const bulletRowStyle = { display: 'grid', gap: 4 };
const bulletRowHeaderStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 };
const bulletLabelStyle = createTextStyle('body', { fontSize: '12px', fontWeight: 'var(--font-weight-medium)' });
const bulletMetaStyle = createTextStyle('helper', { fontSize: '11px' });
const bulletTrackStyle = { position: 'relative', height: 12, borderRadius: 999, background: 'color-mix(in srgb, var(--surface-strong) 72%, transparent)', overflow: 'hidden' };
const bulletAcceptableStyle = { position: 'absolute', top: 0, bottom: 0, borderRadius: 999 };
const bulletActualStyle = { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: 999 };
const bulletTargetStyle = { position: 'absolute', top: -2, bottom: -2, width: 2, borderRadius: 999, borderLeft: '2px solid currentColor' };
const divergingWrapStyle = { display: 'grid', gap: 8, paddingTop: 2 };
const divergingRowStyle = { display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr) 52px', gap: 8, alignItems: 'center' };
const divergingLabelStyle = createTextStyle('helper', { fontSize: '11px' });
const divergingTrackStyle = { position: 'relative', height: 12, borderRadius: 999, background: 'color-mix(in srgb, var(--surface-strong) 72%, transparent)', overflow: 'hidden' };
const divergingCenterLineStyle = { position: 'absolute', top: 0, bottom: 0, left: '50%', width: 1, background: GRID_COLOR };
const divergingBarStyle = { position: 'absolute', top: 0, bottom: 0, borderRadius: 999 };
const divergingValueStyle = createTextStyle('helper', { fontSize: '11px', textAlign: 'right' });
const matrixWrapStyle = { display: 'grid', gap: 6, alignContent: 'start' };
const matrixHeaderRowStyle = { display: 'grid', gridTemplateColumns: '28px minmax(0,1fr)', alignItems: 'end', gap: 6 };
const matrixCornerStyle = { display: 'block' };
const matrixHeaderTrackStyle = { display: 'flex', alignItems: 'end' };
const matrixHeaderLabelStyle = { ...createTextStyle('helper', { fontSize: '9px', color: 'var(--text-soft-ui)', textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.05 }), flexShrink: 0 };
const matrixRowStyle = { display: 'grid', gridTemplateColumns: '28px minmax(0,1fr)', alignItems: 'center', gap: 6 };
const matrixRowLabelStyle = { ...createTextStyle('helper', { fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 'var(--font-weight-semibold)' }) };
const matrixCellsStyle = { display: 'flex', alignItems: 'center' };
const matrixCellStyle = { height: 10, borderRadius: 3, display: 'inline-block', flexShrink: 0 };
