import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import { createTextStyle } from '../../../styles/typography';
import { macroColors } from '../lib/insightTheme';

const CHART_HEIGHT = 220;

function normalizeNumber(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function getChartPointBounds(data = [], selector) {
  const values = data.map((item) => normalizeNumber(selector(item)));
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  return {
    min,
    max: max === min ? max + 1 : max,
  };
}

function mapY(value, min, max, height, topPad, bottomPad) {
  const chartHeight = height - topPad - bottomPad;
  const ratio = (normalizeNumber(value) - min) / Math.max(max - min, 1);
  return topPad + chartHeight - ratio * chartHeight;
}

function mapX(index, total, width, leftPad, rightPad) {
  const chartWidth = width - leftPad - rightPad;
  if (total <= 1) {
    return leftPad + chartWidth / 2;
  }
  return leftPad + (chartWidth / (total - 1)) * index;
}

function renderChart(spec) {
  const data = Array.isArray(spec?.data) ? spec.data : [];

  if (!data.length) {
    return (
      <EmptyState
        compact
        align="left"
        title="Not enough signal yet"
        description="Keep logging for a few more days so this view can become useful."
      />
    );
  }

  switch (spec.chartKind) {
    case 'diverging-bars':
      return <DivergingBarsChart data={data} />;
    case 'corridor-line':
      return <CorridorLineChart data={data} />;
    case 'binary-strip':
      return <BinaryStripChart data={data} />;
    case 'score-bars':
      return <ScoreBarsChart data={data} />;
    case 'weekday-bars':
      return <WeekdayBarsChart data={data} />;
    case 'scatter':
      return <ScatterChart data={data} />;
    case 'transition-bars':
      return <TransitionBarsChart data={data} />;
    case 'dual-bars':
      return <DualBarsChart data={data} />;
    case 'macro-lines':
      return <MacroLineChart data={data} />;
    case 'line':
    default:
      return <LineChart data={data} />;
  }
}

export default function ChartPanel({ spec, onOpenDetails }) {
  if (!spec) {
    return null;
  }

  return (
    <Card style={panelStyle}>
      <div style={headerStyle}>
        <div style={copyStyle}>
          <div style={titleStyle}>{spec.title}</div>
          <div style={subtitleStyle}>{spec.subtitle}</div>
        </div>
        <div style={metricWrapStyle}>
          <div style={metricLabelStyle}>{spec.meta?.metricLabel}</div>
          <div style={metricValueStyle}>{spec.meta?.metricValue}</div>
        </div>
      </div>

      <div style={chartWrapStyle}>{renderChart(spec)}</div>

      {spec.summaryStats?.length ? (
        <div style={summaryStatsWrapStyle}>
          {spec.summaryStats.slice(0, 3).map((item) => (
            <div key={item.label} style={summaryStatCardStyle}>
              <div style={summaryStatLabelStyle}>{item.label}</div>
              <div style={summaryStatValueStyle}>{item.value}</div>
            </div>
          ))}
        </div>
      ) : null}

      <div style={insightPanelStyle}>
        <InsightRow label="Reading" value={spec.reading} />
        <InsightRow label="Why it matters" value={spec.targetEffect} />
        <InsightRow label="Recommendation" value={spec.recommendation} />
      </div>

      <div style={footerStyle}>
        <div style={footerCopyStyle}>
          <div style={detailLabelStyle}>Why this chart exists</div>
          <div style={detailBodyStyle}>{spec.purpose}</div>
        </div>
        {onOpenDetails ? (
          <button type="button" style={linkButtonStyle} onClick={() => onOpenDetails(spec)}>
            Inspect chart details
          </button>
        ) : null}
      </div>
    </Card>
  );
}

function InsightRow({ label, value }) {
  if (!value) {
    return null;
  }

  return (
    <div style={insightRowStyle}>
      <div style={insightRowLabelStyle}>{label}</div>
      <div style={insightRowValueStyle}>{value}</div>
    </div>
  );
}

function DivergingBarsChart({ data }) {
  const width = 640;
  const height = CHART_HEIGHT;
  const leftPad = 10;
  const rightPad = 10;
  const topPad = 18;
  const bottomPad = 28;
  const { min, max } = getChartPointBounds(data, (item) => item.value);
  const absolutePeak = Math.max(Math.abs(min), Math.abs(max), 1);
  const zeroY = mapY(0, -absolutePeak, absolutePeak, height, topPad, bottomPad);
  const barWidth = Math.max(((width - leftPad - rightPad) / data.length) * 0.58, 12);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily calorie deviation chart" style={svgStyle}>
      <line x1={leftPad} y1={zeroY} x2={width - rightPad} y2={zeroY} stroke="var(--divider)" strokeWidth="1" />
      {data.map((item, index) => {
        const x = mapX(index, data.length, width, leftPad, rightPad) - barWidth / 2;
        const y = mapY(item.value, -absolutePeak, absolutePeak, height, topPad, bottomPad);
        const barTop = Math.min(y, zeroY);
        const barHeight = Math.abs(zeroY - y);
        return (
          <g key={item.key}>
            <rect
              x={x}
              y={barTop}
              width={barWidth}
              height={Math.max(barHeight, 4)}
              rx="7"
              fill={item.value >= 0 ? 'var(--danger)' : 'var(--success)'}
              opacity="0.9"
            />
            <text x={x + barWidth / 2} y={height - 10} textAnchor="middle" style={axisLabelStyle}>
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CorridorLineChart({ data }) {
  const width = 640;
  const height = CHART_HEIGHT;
  const leftPad = 12;
  const rightPad = 12;
  const topPad = 20;
  const bottomPad = 28;
  const { min, max } = getChartPointBounds(data, (item) => item.upperBound || item.value);
  const lowerMin = Math.min(...data.map((item) => normalizeNumber(item.lowerBound || item.value)), min);
  const upperMax = Math.max(...data.map((item) => normalizeNumber(item.upperBound || item.value)), max);
  const buildPoints = (selector) =>
    data
      .map(
        (item, index) =>
          `${mapX(index, data.length, width, leftPad, rightPad)},${mapY(selector(item), lowerMin, upperMax, height, topPad, bottomPad)}`
      )
      .join(' ');

  const upperPoints = buildPoints((item) => item.upperBound || item.value);
  const lowerPoints = buildPoints((item) => item.lowerBound || item.value)
    .split(' ')
    .reverse()
    .join(' ');
  const linePoints = buildPoints((item) => item.value);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Rolling calories versus target corridor" style={svgStyle}>
      <polygon points={`${upperPoints} ${lowerPoints}`} fill="rgba(124, 58, 237, 0.12)" />
      <polyline fill="none" stroke="var(--premium)" strokeWidth="2" opacity="0.35" points={upperPoints} />
      <polyline
        fill="none"
        stroke="var(--premium)"
        strokeWidth="2"
        opacity="0.35"
        points={buildPoints((item) => item.lowerBound || item.value)}
      />
      <polyline fill="none" stroke="var(--macro-kcal)" strokeWidth="3" points={linePoints} />
      {data.map((item, index) => (
        <text
          key={item.key}
          x={mapX(index, data.length, width, leftPad, rightPad)}
          y={height - 10}
          textAnchor="middle"
          style={axisLabelStyle}
        >
          {item.label}
        </text>
      ))}
    </svg>
  );
}

function BinaryStripChart({ data }) {
  return (
    <div style={binaryStripStyle}>
      {data.map((item) => (
        <div key={item.key} style={binaryCellWrapStyle}>
          <div
            title={`${item.label}: ${item.actual}g / ${item.target}g`}
            style={{
              ...binaryCellStyle,
              background: item.value ? macroColors.protein : 'color-mix(in srgb, var(--danger) 22%, var(--surface))',
              borderColor: item.value ? 'color-mix(in srgb, var(--macro-protein) 35%, transparent)' : 'var(--danger-border)',
            }}
          />
          <div style={axisTextStyle}>{item.label}</div>
        </div>
      ))}
    </div>
  );
}

function ScoreBarsChart({ data }) {
  return (
    <div style={scoreListStyle}>
      {data.map((item) => (
        <div key={item.key} style={scoreRowStyle}>
          <div style={scoreHeaderStyle}>
            <div style={scoreTitleStyle}>{item.label}</div>
            <div style={scoreValueStyle}>{item.value}%</div>
          </div>
          <div style={scoreTrackStyle}>
            <div style={{ ...scoreFillStyle, width: `${item.value}%` }} />
          </div>
          <div style={scoreSubRowStyle}>
            {Object.entries(item.subscores || {}).map(([key, value]) => (
              <span key={key} style={scoreSubPillStyle}>
                {key}: {value}%
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function WeekdayBarsChart({ data }) {
  const maxDelta = Math.max(...data.map((item) => Math.abs(normalizeNumber(item.value))), 1);
  return (
    <div style={weekdayWrapStyle}>
      {data.map((item) => {
        const ratio = Math.abs(normalizeNumber(item.value)) / maxDelta;
        return (
          <div key={item.key} style={weekdayRowStyle}>
            <div style={weekdayLabelStyle}>{item.label}</div>
            <div style={weekdayTrackStyle}>
              <div
                style={{
                  ...weekdayFillStyle,
                  width: `${Math.max(ratio * 100, item.days > 0 ? 6 : 0)}%`,
                  background: item.value >= 0 ? 'var(--danger)' : 'var(--success)',
                }}
              />
            </div>
            <div style={weekdayValueStyle}>{item.days > 0 ? `${item.value > 0 ? '+' : ''}${item.value} kcal` : '—'}</div>
          </div>
        );
      })}
    </div>
  );
}

function LineChart({ data }) {
  const width = 640;
  const height = CHART_HEIGHT;
  const leftPad = 12;
  const rightPad = 12;
  const topPad = 20;
  const bottomPad = 28;
  const { min, max } = getChartPointBounds(data, (item) => item.value);
  const points = data
    .map((item, index) => `${mapX(index, data.length, width, leftPad, rightPad)},${mapY(item.value, min, max, height, topPad, bottomPad)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Insight line chart" style={svgStyle}>
      <polyline fill="none" stroke="var(--premium)" strokeWidth="3" points={points} />
      {data.map((item, index) => (
        <g key={item.key}>
          <circle cx={mapX(index, data.length, width, leftPad, rightPad)} cy={mapY(item.value, min, max, height, topPad, bottomPad)} r="4" fill="var(--premium)" />
          <text x={mapX(index, data.length, width, leftPad, rightPad)} y={height - 10} textAnchor="middle" style={axisLabelStyle}>
            {item.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function MacroLineChart({ data }) {
  const width = 640;
  const height = CHART_HEIGHT;
  const leftPad = 12;
  const rightPad = 12;
  const topPad = 20;
  const bottomPad = 34;
  const allValues = data.flatMap((item) => [item.protein, item.carbs, item.fat]);
  const min = Math.min(...allValues, 0);
  const max = Math.max(...allValues, 1);

  const buildPoints = (selector) =>
    data
      .map(
        (item, index) =>
          `${mapX(index, data.length, width, leftPad, rightPad)},${mapY(selector(item), min, max, height, topPad, bottomPad)}`
      )
      .join(' ');

  const series = [
    { key: 'protein', label: 'Protein', color: macroColors.protein, points: buildPoints((item) => item.protein) },
    { key: 'carbs', label: 'Carbs', color: macroColors.carbs, points: buildPoints((item) => item.carbs) },
    { key: 'fat', label: 'Fat', color: macroColors.fat, points: buildPoints((item) => item.fat) },
  ];

  return (
    <div style={macroChartWrapStyle}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily macro trend chart" style={svgStyle}>
        {series.map((item) => (
          <polyline key={item.key} fill="none" stroke={item.color} strokeWidth="2.5" points={item.points} />
        ))}
        {data.map((item, index) => (
          <text key={item.key} x={mapX(index, data.length, width, leftPad, rightPad)} y={height - 10} textAnchor="middle" style={axisLabelStyle}>
            {item.label}
          </text>
        ))}
      </svg>
      <div style={macroLegendStyle}>
        {series.map((item) => (
          <span key={item.key} style={macroLegendPillStyle}>
            <span style={{ ...macroLegendDotStyle, background: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ScatterChart({ data }) {
  const width = 640;
  const height = CHART_HEIGHT;
  const leftPad = 34;
  const rightPad = 12;
  const topPad = 18;
  const bottomPad = 28;
  const maxX = Math.max(...data.map((item) => normalizeNumber(item.x)), 1);
  const maxY = Math.max(...data.map((item) => normalizeNumber(item.y)), 100);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Logging coverage versus adherence" style={svgStyle}>
      <line x1={leftPad} y1={height - bottomPad} x2={width - rightPad} y2={height - bottomPad} stroke="var(--divider)" />
      <line x1={leftPad} y1={topPad} x2={leftPad} y2={height - bottomPad} stroke="var(--divider)" />
      {data.map((item) => {
        const x = leftPad + ((width - leftPad - rightPad) * normalizeNumber(item.x)) / Math.max(maxX, 1);
        const y = topPad + ((height - topPad - bottomPad) * (maxY - normalizeNumber(item.y))) / Math.max(maxY, 1);
        return <circle key={item.key} cx={x} cy={y} r="7" fill="var(--premium)" opacity="0.72" />;
      })}
      <text x={leftPad} y={12} style={axisLabelStyle}>
        Day score
      </text>
      <text x={width - rightPad} y={height - 6} textAnchor="end" style={axisLabelStyle}>
        Entry count
      </text>
    </svg>
  );
}

function TransitionBarsChart({ data }) {
  const positives = data.filter((item) => item.value > 0).length;
  const negatives = data.filter((item) => item.value < 0).length;
  const neutrals = data.length - positives - negatives;

  const bars = [
    { key: 'recovered', label: 'Recovered', value: positives, color: 'var(--success)' },
    { key: 'flat', label: 'Neutral', value: neutrals, color: 'var(--accent)' },
    { key: 'missed', label: 'No bounce', value: negatives, color: 'var(--danger)' },
  ];

  return <DualBarsChart data={bars} />;
}

function DualBarsChart({ data }) {
  const max = Math.max(...data.map((item) => normalizeNumber(item.value)), 1);
  return (
    <div style={dualBarsWrapStyle}>
      {data.map((item) => (
        <div key={item.key} style={dualRowStyle}>
          <div style={dualLabelStyle}>{item.label}</div>
          <div style={dualTrackStyle}>
            <div
              style={{
                ...dualFillStyle,
                width: `${(normalizeNumber(item.value) / max) * 100}%`,
                background: item.color || 'var(--premium)',
              }}
            />
          </div>
          <div style={dualValueStyle}>{item.value}</div>
        </div>
      ))}
    </div>
  );
}

const panelStyle = {
  display: 'grid',
  gap: 'var(--space-4)',
  height: '100%',
  gridTemplateRows: 'auto auto auto auto auto',
};

const headerStyle = {
  display: 'flex',
  gap: 'var(--space-3)',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  flexWrap: 'wrap',
};

const copyStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 0,
  flex: 1,
};

const titleStyle = createTextStyle('cardTitle');
const subtitleStyle = createTextStyle('cardBody', { maxWidth: 720 });
const metricLabelStyle = createTextStyle('eyebrow');
const metricValueStyle = createTextStyle('metricSecondary', { color: 'var(--text-primary)' });
const detailLabelStyle = createTextStyle('eyebrow');
const detailBodyStyle = createTextStyle('helperSoft');
const chartWrapStyle = { minHeight: CHART_HEIGHT, width: '100%' };
const metricWrapStyle = { display: 'grid', gap: 4, justifyItems: 'end' };
const summaryStatsWrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
};
const summaryStatCardStyle = {
  display: 'grid',
  gap: 4,
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface-soft)',
};
const summaryStatLabelStyle = createTextStyle('eyebrow');
const summaryStatValueStyle = createTextStyle('bodyStrong');
const insightPanelStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  padding: '12px 14px',
  borderRadius: 'var(--radius-lg)',
  background: 'color-mix(in srgb, var(--premium) 5%, var(--surface))',
  border: '1px solid color-mix(in srgb, var(--premium) 16%, transparent)',
};
const insightRowStyle = { display: 'grid', gap: 3 };
const insightRowLabelStyle = createTextStyle('eyebrow', { color: 'var(--premium)' });
const insightRowValueStyle = createTextStyle('helperSoft');
const footerStyle = {
  display: 'flex',
  gap: 'var(--space-3)',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
};
const footerCopyStyle = { display: 'grid', gap: 4, minWidth: 0, flex: 1 };
const linkButtonStyle = {
  border: 'none',
  background: 'transparent',
  color: 'var(--premium)',
  padding: 0,
  cursor: 'pointer',
  flexShrink: 0,
  ...createTextStyle('buttonStrong'),
};
const svgStyle = { width: '100%', height: CHART_HEIGHT, overflow: 'visible' };
const axisLabelStyle = { fontSize: '11px', fill: 'var(--text-muted-ui)', fontWeight: 600 };
const axisTextStyle = { ...createTextStyle('helperSoft'), textAlign: 'center' };
const binaryStripStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(28px, 1fr))', gap: 'var(--space-2)' };
const binaryCellWrapStyle = { display: 'grid', gap: 6, justifyItems: 'center' };
const binaryCellStyle = { width: '100%', minWidth: 22, height: 54, borderRadius: '10px', border: '1px solid var(--divider)' };
const scoreListStyle = { display: 'grid', gap: 'var(--space-3)' };
const scoreRowStyle = { display: 'grid', gap: 8 };
const scoreHeaderStyle = { display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)' };
const scoreTitleStyle = createTextStyle('bodyStrong');
const scoreValueStyle = createTextStyle('bodyStrong');
const scoreTrackStyle = { width: '100%', height: 10, borderRadius: 999, background: 'var(--surface-soft)', overflow: 'hidden' };
const scoreFillStyle = { height: '100%', borderRadius: 999, background: 'var(--premium)' };
const scoreSubRowStyle = { display: 'flex', gap: 8, flexWrap: 'wrap' };
const scoreSubPillStyle = { ...createTextStyle('helperSoft'), padding: '4px 8px', borderRadius: 999, background: 'var(--surface-soft)' };
const weekdayWrapStyle = { display: 'grid', gap: 'var(--space-2)' };
const weekdayRowStyle = { display: 'grid', gridTemplateColumns: '44px 1fr auto', gap: 'var(--space-2)', alignItems: 'center' };
const weekdayLabelStyle = createTextStyle('bodyStrong');
const weekdayTrackStyle = { height: 12, borderRadius: 999, background: 'var(--surface-soft)', overflow: 'hidden' };
const weekdayFillStyle = { height: '100%', borderRadius: 999 };
const weekdayValueStyle = createTextStyle('helperSoft');
const macroChartWrapStyle = { display: 'grid', gap: 10 };
const macroLegendStyle = { display: 'flex', gap: 8, flexWrap: 'wrap' };
const macroLegendPillStyle = {
  ...createTextStyle('helperSoft'),
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '4px 8px',
  borderRadius: 999,
  background: 'var(--surface-soft)',
};
const macroLegendDotStyle = { width: 8, height: 8, borderRadius: 999, display: 'inline-block' };
const dualBarsWrapStyle = { display: 'grid', gap: 'var(--space-3)' };
const dualRowStyle = { display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: 'var(--space-2)', alignItems: 'center' };
const dualLabelStyle = createTextStyle('bodyStrong');
const dualTrackStyle = { height: 12, borderRadius: 999, background: 'var(--surface-soft)', overflow: 'hidden' };
const dualFillStyle = { height: '100%', borderRadius: 999 };
const dualValueStyle = createTextStyle('bodyStrong');
