import MiniStatCard from './MiniStatCard';
import { typography } from '../../styles/typography';
import { formatMacroSplitValue, getMacroSplitMetrics } from '../../lib/ui/macroSplit';

export default function MacroSplitPreview({ form = {}, title = 'Macro split', subtitle = '' }) {
  const metricsWithPercentages = getMacroSplitMetrics(form).map((item) => ({
    ...item,
    width: `${item.widthPercent}%`,
  }));

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={titleStyle}>{title}</div>
        {subtitle ? <div style={subtitleStyle}>{subtitle}</div> : null}
      </div>

      <div style={barTrackStyle} aria-hidden="true">
        {metricsWithPercentages.map((metric) => (
          <div
            key={metric.key}
            style={{
              ...barSegmentStyle,
              width: metric.width,
              background: metric.color,
            }}
          />
        ))}
      </div>

      <div style={cardsGridStyle}>
        {metricsWithPercentages.map((metric) => (
          <MiniStatCard
            key={metric.key}
            label={<MacroCardLabel color={metric.color} text={metric.label} />}
            value={`${formatMacroSplitValue(metric.grams)}g • ${metric.percentage}%`}
            style={macroCardStyle}
          />
        ))}
      </div>
    </div>
  );
}

function MacroCardLabel({ color, text }) {
  return (
    <span style={macroCardLabelWrapStyle}>
      <span style={{ ...macroCardDotStyle, background: color }} />
      <span style={{ color }}>{text}</span>
    </span>
  );
}


const containerStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  padding: '9px 10px',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface-alt) 88%, transparent)',
};

const headerStyle = {
  display: 'grid',
  gap: 2,
};

const titleStyle = {
  ...typography.miniCardLabel,
};

const subtitleStyle = {
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
};

const barTrackStyle = {
  width: '100%',
  height: 8,
  display: 'flex',
  overflow: 'hidden',
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--text-soft) 18%, var(--surface-elevated))',
};

const barSegmentStyle = {
  height: '100%',
  transition: 'width 180ms ease',
};

const cardsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const macroCardStyle = {
  minWidth: 0,
};

const macroCardLabelWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  minWidth: 0,
};

const macroCardDotStyle = {
  width: 7,
  height: 7,
  borderRadius: 999,
  flexShrink: 0,
};
