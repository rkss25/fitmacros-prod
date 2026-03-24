import { Megaphone } from 'lucide-react';

export default function SmartAdPlaceholder({
  title = 'Sponsored space',
  description = 'Reserved placement for a future smart ad unit.',
  compact = false,
}) {
  return (
    <div style={{ ...wrapStyle, ...(compact ? compactWrapStyle : null) }}>
      <div style={pillStyle}>
        <Megaphone size={13} strokeWidth={2.1} />
        <span>Monetization-ready</span>
      </div>

      <div style={titleStyle}>{title}</div>
      <div style={descriptionStyle}>{description}</div>
    </div>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 8,
  padding: '14px 16px',
  borderRadius: 18,
  border: '1px dashed color-mix(in srgb, var(--accent) 22%, var(--border))',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--accent-soft) 24%, var(--surface)) 0%, color-mix(in srgb, var(--surface-strong) 94%, white 6%) 100%)',
  boxShadow: 'var(--shadow-sm)',
};

const compactWrapStyle = {
  padding: '12px 14px',
};

const pillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  width: 'fit-content',
  minHeight: 26,
  padding: '0 10px',
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--surface-elevated) 88%, transparent)',
  border: '1px solid color-mix(in srgb, var(--accent) 18%, transparent)',
  color: 'var(--accent)',
  fontSize: 'var(--text-xs)',
  fontWeight: 800,
};

const titleStyle = {
  fontSize: 'var(--text-sm)',
  fontWeight: 900,
  color: 'var(--text)',
  lineHeight: 1.35,
};

const descriptionStyle = {
  fontSize: 'var(--text-xs)',
  lineHeight: 1.55,
  color: 'var(--text-muted)',
};
