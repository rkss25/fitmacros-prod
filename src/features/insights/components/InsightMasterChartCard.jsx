import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import { createTextStyle } from '../../../styles/typography';
import {
  buildAxis,
  clamp,
  createLinearScale,
  formatAxisValue,
} from '../lib/chartAxisUtils';

const STATUS_TONES = {
  good: { bg: 'color-mix(in srgb, var(--success) 14%, var(--surface-elevated))', border: 'color-mix(in srgb, var(--success) 24%, var(--border))', color: 'var(--success)' },
  warn: { bg: 'color-mix(in srgb, var(--warning, #f59e0b) 14%, var(--surface-elevated))', border: 'color-mix(in srgb, var(--warning, #f59e0b) 24%, var(--border))', color: 'var(--warning, #f59e0b)' },
  cool: { bg: 'color-mix(in srgb, var(--accent) 12%, var(--surface-elevated))', border: 'color-mix(in srgb, var(--accent) 22%, var(--border))', color: 'var(--accent)' },
  neutral: { bg: 'var(--surface-elevated)', border: 'var(--border)', color: 'var(--text-secondary)' },
};

const CHART_WIDTH = 312;
const CHART_HEIGHT = 124;
const MARGIN = { top: 6, right: 12, bottom: 22, left: 36 };
const INNER_WIDTH = CHART_WIDTH - MARGIN.left - MARGIN.right;
const INNER_HEIGHT = CHART_HEIGHT - MARGIN.top - MARGIN.bottom;

export default function InsightMasterChartCard({ chart, onOpenReport }) {
  const tone = STATUS_TONES[chart?.status?.tone] || STATUS_TONES.neutral;

  return (
    <Card style={cardStyle}>
      <div style={headerStyle}>
        <div style={titleWrapStyle}>
          <div style={createTextStyle('helper', { color: 'var(--text-soft-ui)' })}>{chart.question}</div>
          <div style={createTextStyle('cardTitle', titleStyle)}>{chart.title}</div>
        </div>
        <div style={{ ...pillStyle, background: tone.bg, borderColor: tone.border, color: tone.color }}>{chart.status?.label}</div>
      </div>

      <div style={metricRowStyle}>
        <div>
          <div style={createTextStyle('metricPrimary', metricStyle)}>{chart.primaryMetric}</div>
          <div style={createTextStyle('helper', { color: 'var(--text-secondary)' })}>{chart.primaryLabel}</div>
        </div>
        <Button variant="ghost" compact onClick={() => onOpenReport?.(chart)} style={viewButtonStyle}>
          Open report
        </Button>
      </div>

      <div style={plotWrapStyle}>
        <ChartPlot chart={chart} />
      </div>

      <div style={footerStyle}>
        {chart.stats.map((stat) => (
          <div key={stat.label} style={statStyle}>
            <div style={createTextStyle('helper', { color: 'var(--text-soft-ui)' })}>{stat.label}</div>
            <div style={createTextStyle('bodyStrong', statValueStyle)}>{stat.value}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ChartPlot({ chart }) {
  switch (chart.type) {
    case 'calories':
      return <CaloriesChart payload={chart.payload} />;
    case 'protein':
      return <ProteinChart payload={chart.payload} />;
    case 'drift':
      return <DriftChart payload={chart.payload} />;
    case 'pattern':
      return <PatternChart payload={chart.payload} />;
    default:
      return null;
  }
}

function BaseSvg({ children }) {
  return (
    <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} width="100%" height="100%" preserveAspectRatio="none">
      {children}
    </svg>
  );
}

function AxisLines({ yTicks, yScale, labels, xScale, unit }) {
  const axis = buildAxis({ labels, minValue: yTicks[0] || 0, maxValue: yTicks[yTicks.length - 1] || 0, width: CHART_WIDTH - 32 });
  return (
    <>
      {axis.yTicks.map((tick) => {
        const y = yScale(tick);
        return (
          <g key={`y-${tick}`}>
            <line x1={MARGIN.left} y1={y} x2={CHART_WIDTH - MARGIN.right} y2={y} stroke="var(--divider)" strokeOpacity="0.45" />
            <text x={MARGIN.left - 8} y={y + 4} textAnchor="end" style={axisLabelStyle}>{formatAxisValue(tick, unit)}</text>
          </g>
        );
      })}
      {axis.xTickIndexes.map((index) => {
        const x = xScale(index);
        return (
          <text key={`x-${labels[index]}-${index}`} x={x} y={CHART_HEIGHT - 4} textAnchor="middle" style={axisLabelStyle}>
            {labels[index]}
          </text>
        );
      })}
    </>
  );
}

function CaloriesChart({ payload }) {
  const { labels, points, target, band, unit } = payload;
  const domainMin = Math.min(...points, band.min, target);
  const domainMax = Math.max(...points, band.max, target);
  const yScale = createLinearScale(domainMin, domainMax, MARGIN.top + INNER_HEIGHT, MARGIN.top);
  const xScale = createLinearScale(0, Math.max(points.length - 1, 1), MARGIN.left, CHART_WIDTH - MARGIN.right);
  const path = points.map((value, index) => `${index === 0 ? 'M' : 'L'} ${xScale(index)} ${yScale(value)}`).join(' ');
  const bandY = yScale(band.max);
  const bandHeight = yScale(band.min) - yScale(band.max);
  const pointDots = points.map((value, index) => ({ x: xScale(index), y: yScale(value), value }));

  return (
    <BaseSvg>
      <rect x={MARGIN.left} y={bandY} width={INNER_WIDTH} height={bandHeight} rx="10" fill="color-mix(in srgb, var(--success) 12%, transparent)" />
      <AxisLines yTicks={[domainMin, ...buildAxis({ labels, minValue: domainMin, maxValue: domainMax }).yTicks.slice(1)]} yScale={yScale} labels={labels} xScale={xScale} unit={unit} />
      <line x1={MARGIN.left} y1={yScale(target)} x2={CHART_WIDTH - MARGIN.right} y2={yScale(target)} stroke="var(--text-soft-ui)" strokeDasharray="5 4" strokeWidth="1.5" />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
      {pointDots.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r="3.4"
          fill={point.value > band.max ? 'var(--warning, #f59e0b)' : point.value < band.min ? 'var(--accent)' : 'var(--success)'}
          stroke="var(--surface-elevated)"
          strokeWidth="1.4"
        />
      ))}
    </BaseSvg>
  );
}

function ProteinChart({ payload }) {
  const { labels, points, target, band, unit } = payload;
  const domainMin = 0;
  const domainMax = Math.max(...points, band.max, target, 10);
  const yScale = createLinearScale(domainMin, domainMax, MARGIN.top + INNER_HEIGHT, MARGIN.top);
  const xScale = createLinearScale(0, Math.max(points.length - 1, 1), MARGIN.left, CHART_WIDTH - MARGIN.right);
  const barWidth = clamp(INNER_WIDTH / Math.max(points.length, 1) - 5, 8, 18);

  return (
    <BaseSvg>
      <rect x={MARGIN.left} y={yScale(band.max)} width={INNER_WIDTH} height={yScale(band.min) - yScale(band.max)} rx="10" fill="color-mix(in srgb, var(--success) 10%, transparent)" />
      <AxisLines yTicks={[domainMin, ...buildAxis({ labels, minValue: domainMin, maxValue: domainMax }).yTicks.slice(1)]} yScale={yScale} labels={labels} xScale={xScale} unit={unit} />
      <line x1={MARGIN.left} y1={yScale(target)} x2={CHART_WIDTH - MARGIN.right} y2={yScale(target)} stroke="var(--success)" strokeDasharray="5 4" strokeWidth="1.5" />
      {points.map((value, index) => {
        const x = xScale(index) - barWidth / 2;
        const y = yScale(value);
        return (
          <rect
            key={index}
            x={x}
            y={y}
            width={barWidth}
            height={MARGIN.top + INNER_HEIGHT - y}
            rx="5"
            fill={value >= target ? 'var(--success)' : 'color-mix(in srgb, var(--success) 42%, var(--surface-elevated))'}
          />
        );
      })}
    </BaseSvg>
  );
}

function DriftChart({ payload }) {
  const { labels, points, unit } = payload;
  const min = Math.min(...points, 0);
  const max = Math.max(...points, 0);
  const yScale = createLinearScale(min, max, MARGIN.top + INNER_HEIGHT, MARGIN.top);
  const xScale = createLinearScale(0, Math.max(points.length - 1, 1), MARGIN.left, CHART_WIDTH - MARGIN.right);
  const path = points.map((value, index) => `${index === 0 ? 'M' : 'L'} ${xScale(index)} ${yScale(value)}`).join(' ');

  return (
    <BaseSvg>
      <rect x={MARGIN.left} y={MARGIN.top} width={INNER_WIDTH} height={yScale(0) - MARGIN.top} fill="color-mix(in srgb, var(--warning, #f59e0b) 10%, transparent)" />
      <rect x={MARGIN.left} y={yScale(0)} width={INNER_WIDTH} height={MARGIN.top + INNER_HEIGHT - yScale(0)} fill="color-mix(in srgb, var(--success) 10%, transparent)" />
      <AxisLines yTicks={[min, ...buildAxis({ labels, minValue: min, maxValue: max }).yTicks.slice(1)]} yScale={yScale} labels={labels} xScale={xScale} unit={unit} />
      <line x1={MARGIN.left} y1={yScale(0)} x2={CHART_WIDTH - MARGIN.right} y2={yScale(0)} stroke="var(--text-soft-ui)" strokeDasharray="5 4" strokeWidth="1.4" />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={xScale(points.length - 1)} cy={yScale(points[points.length - 1] || 0)} r="4.2" fill="var(--accent)" stroke="var(--surface-elevated)" strokeWidth="1.4" />
    </BaseSvg>
  );
}

function PatternChart({ payload }) {
  const { labels, rows } = payload;
  const cellGap = 4;
  const rowHeight = 18;
  const leftLabelWidth = 58;
  const cellWidth = Math.max(8, (CHART_WIDTH - leftLabelWidth - 18 - (labels.length - 1) * cellGap) / Math.max(labels.length, 1));
  const colors = {
    good: 'color-mix(in srgb, var(--success) 76%, white)',
    low: 'color-mix(in srgb, var(--accent) 66%, white)',
    high: 'color-mix(in srgb, var(--warning, #f59e0b) 78%, white)',
    mid: 'color-mix(in srgb, var(--text-soft-ui) 42%, var(--surface-elevated))',
    none: 'var(--surface-alt)',
  };

  return (
    <div style={patternWrapStyle}>
      {rows.map((row) => (
        <div key={row.key} style={patternRowStyle}>
          <div style={patternLabelStyle}>{row.label}</div>
          <div style={patternCellsWrapStyle}>
            {row.cells.map((cell, index) => (
              <div
                key={`${row.key}-${index}`}
                title={`${row.label}: ${cell.value}`}
                style={{
                  width: cellWidth,
                  height: rowHeight,
                  borderRadius: 6,
                  background: colors[cell.state] || colors.none,
                  border: '1px solid color-mix(in srgb, var(--border) 70%, transparent)',
                }}
              />
            ))}
          </div>
        </div>
      ))}
      <div style={patternTicksStyle}>
        {labels.map((label, index) => (
          <div key={`${label}-${index}`} style={{ width: cellWidth, textAlign: 'center' }}>{label}</div>
        ))}
      </div>
    </div>
  );
}

const cardStyle = {
  display: 'grid',
  gridTemplateRows: 'auto auto 1fr auto',
  gap: 10,
  minHeight: 280,
  maxHeight: 280,
  padding: 16,
  overflow: 'hidden',
};

const headerStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
};

const titleWrapStyle = { display: 'grid', gap: 2, minWidth: 0 };
const titleStyle = { fontSize: '1rem', lineHeight: 1.15 };
const pillStyle = {
  ...createTextStyle('helper', {}),
  minHeight: 22,
  padding: '0 8px',
  borderRadius: 999,
  border: '1px solid var(--border)',
  display: 'inline-flex',
  alignItems: 'center',
  whiteSpace: 'nowrap',
};

const metricRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const metricStyle = { fontSize: '1.55rem', lineHeight: 1 };
const viewButtonStyle = { minHeight: 30, padding: '0 10px', color: 'var(--accent)' };
const plotWrapStyle = { height: 132, minHeight: 132, maxHeight: 132, overflow: 'hidden' };
const footerStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, paddingTop: 8, borderTop: '1px solid var(--divider)' };
const statStyle = { minWidth: 0 };
const statValueStyle = { fontSize: '0.93rem' };
const axisLabelStyle = { ...createTextStyle('helper', { color: 'var(--text-soft-ui)' }), fontSize: 10 };
const patternWrapStyle = { display: 'grid', gap: 6, paddingTop: 4 };
const patternRowStyle = { display: 'grid', gridTemplateColumns: '56px 1fr', gap: 8, alignItems: 'center' };
const patternLabelStyle = { ...createTextStyle('helper', { color: 'var(--text-secondary)' }) };
const patternCellsWrapStyle = { display: 'flex', gap: 4, alignItems: 'center' };
const patternTicksStyle = { display: 'grid', gridTemplateColumns: `56px repeat(auto-fit, minmax(0, 1fr))`, gap: 8, marginLeft: 0, color: 'var(--text-soft-ui)', fontSize: 10 };
