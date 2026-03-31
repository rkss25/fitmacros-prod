import { typography } from '../../styles/typography';

export default function MiniStatCard({ icon: Icon, label, value, style = {} }) {
  return (
    <div style={{ ...cardStyle, ...style }}>
      <div style={labelRowStyle}>
        {Icon ? (
          <span style={iconWrapStyle}>
            <Icon size={12} strokeWidth={2.1} />
          </span>
        ) : null}
        <span style={labelStyle}>{label}</span>
      </div>

      <div style={valueStyle}>{value}</div>
    </div>
  );
}

const cardStyle = {
  display: 'grid',
  gap: 3,
  padding: '8px 9px',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 96%, transparent)',
  minWidth: 0,
};

const labelRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  minWidth: 0,
};

const iconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--type-color-eyebrow)',
  flexShrink: 0,
};

const labelStyle = {
  ...typography.miniCardLabel,
  minWidth: 0,
};

const valueStyle = {
  ...typography.miniCardBody,
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

// FILE: /src/components/ui/MiniStatCard.jsx
