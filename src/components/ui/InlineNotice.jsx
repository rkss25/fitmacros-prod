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
  borderRadius: 'var(--radius-md)',
  border: '1px dashed var(--border)',
  background: 'var(--surface-alt)',
  padding: '18px 16px',
  textAlign: 'center',
  display: 'grid',
  gap: 'var(--space-1)',
};

const compactWrapStyle = {
  padding: '14px 12px',
};

const leftAlignStyle = {
  textAlign: 'left',
};

const titleStyle = {
  ...typography.bodyStrong,
};

const descriptionStyle = {
  ...typography.body,
};

const actionWrapStyle = {
  marginTop: 'var(--space-2)',
  display: 'flex',
  justifyContent: 'center',
};
