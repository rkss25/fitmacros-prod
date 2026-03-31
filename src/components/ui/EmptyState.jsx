import { typography } from '../../styles/typography';

export default function EmptyState({
  title,
  description = '',
  compact = false,
  action = null,
  align = 'center',
}) {
  return (
    <div
      style={{
        ...wrapStyle,
        ...(compact ? compactWrapStyle : null),
        ...(align === 'left' ? leftAlignStyle : null),
      }}
    >
      <div style={titleStyle}>{title}</div>
      {description ? <div style={descriptionStyle}>{description}</div> : null}
      {action ? <div style={actionWrapStyle}>{action}</div> : null}
    </div>
  );
}

const wrapStyle = {
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-soft)',
  padding: '16px 14px',
  textAlign: 'center',
  display: 'grid',
  gap: 'var(--space-1)',
};

const compactWrapStyle = {
  padding: '12px',
};

const leftAlignStyle = {
  textAlign: 'left',
};

const titleStyle = {
  ...typography.bodyStrong,
};

const descriptionStyle = {
  ...typography.sectionDescription,
  maxWidth: 520,
  margin: '0 auto',
};

const actionWrapStyle = {
  marginTop: 'var(--space-2)',
  display: 'flex',
  justifyContent: 'center',
};

// FILE: /src/components/ui/EmptyState.jsx
