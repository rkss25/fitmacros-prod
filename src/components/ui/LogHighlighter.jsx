import { typography } from '../../styles/typography';

export default function LogHighlighter({
  title,
  categoryMeta = '',
  nutritionLine = '',
  id,
}) {
  return (
    <div id={id} style={panelStyle}>
      <div style={titleStyle}>{title}</div>
      {categoryMeta ? <div style={metaStyle}>{categoryMeta}</div> : null}
      {nutritionLine ? <div style={nutritionStyle}>{nutritionLine}</div> : null}
    </div>
  );
}

const panelStyle = {
  marginTop: 'var(--space-2)',
  padding: 'var(--space-2)',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border-highlight-subtle)',
  background: 'var(--surface-highlight-subtle)',
  boxShadow: 'var(--shadow-sm)',
  display: 'grid',
  gap: 2,
};

const titleStyle = {
  ...typography.rowTitle,
  fontWeight: 'var(--font-weight-medium)',
};

const metaStyle = {
  ...typography.rowMeta,
};

const nutritionStyle = {
  ...typography.rowMeta,
  color: 'var(--type-color-list-primary)',
};
