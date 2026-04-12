import { typography } from '../../styles/typography';
import CenteredLoader from './CenteredLoader';
import EmptyState from './EmptyState';

export function SectionLoadingState({ label = 'Loading...' }) {
  return (
    <div style={wrapStyle}>
      <CenteredLoader minHeight={72} />
      <div style={textStyle}>{label}</div>
    </div>
  );
}

export function SectionEmptyState({ title, description }) {
  return (
    <div style={wrapStyle}>
      <EmptyState title={title} description={description} compact />
    </div>
  );
}

const wrapStyle = {
  borderRadius: 'var(--radius-sm)',
  border: '1px dashed var(--border)',
  background: 'var(--surface)',
  padding: 'var(--space-4)',
};

const textStyle = {
  marginTop: 'var(--space-2)',
  ...typography.body,
  color: 'var(--type-color-helper)',
  textAlign: 'center',
};
