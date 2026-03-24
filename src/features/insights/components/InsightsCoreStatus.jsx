import Card from '../../../components/ui/Card';
import { createTextStyle } from '../../../styles/typography';

const toneMap = {
  good: {
    bg: 'color-mix(in srgb, var(--success) 14%, var(--surface-elevated))',
    border: 'color-mix(in srgb, var(--success) 24%, var(--border))',
    color: 'var(--success)',
  },
  warn: {
    bg: 'color-mix(in srgb, var(--warning, #f59e0b) 14%, var(--surface-elevated))',
    border: 'color-mix(in srgb, var(--warning, #f59e0b) 24%, var(--border))',
    color: 'var(--warning, #f59e0b)',
  },
  cool: {
    bg: 'color-mix(in srgb, var(--accent) 12%, var(--surface-elevated))',
    border: 'color-mix(in srgb, var(--accent) 22%, var(--border))',
    color: 'var(--accent)',
  },
  neutral: {
    bg: 'var(--surface-elevated)',
    border: 'var(--border)',
    color: 'var(--text-secondary)',
  },
};

export default function InsightsCoreStatus({ items = [] }) {
  return (
    <div style={gridStyle}>
      {items.map((item) => {
        const tone = toneMap[item.status?.tone] || toneMap.neutral;
        return (
          <Card key={item.key} style={cardStyle}>
            <div style={topRowStyle}>
              <div style={createTextStyle('helper', { color: 'var(--text-soft-ui)' })}>{item.label}</div>
              <div style={{ ...pillStyle, background: tone.bg, borderColor: tone.border, color: tone.color }}>{item.status?.label}</div>
            </div>
            <div style={createTextStyle('metricPrimary', valueStyle)}>{item.value}</div>
            <div style={createTextStyle('helper', { color: 'var(--text-secondary)' })}>{item.target}</div>
            <div style={createTextStyle('body', microStyle)}>{item.micro}</div>
          </Card>
        );
      })}
    </div>
  );
}

const gridStyle = {
  display: 'grid',
  gap: 10,
  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
};

const cardStyle = {
  display: 'grid',
  gap: 8,
  padding: 14,
};

const topRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};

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

const valueStyle = {
  fontSize: 'clamp(1.15rem, 3vw, 1.45rem)',
};

const microStyle = {
  color: 'var(--text-primary)',
  fontSize: '0.9rem',
};
