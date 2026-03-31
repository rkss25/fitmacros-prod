import { createTextStyle } from '../../styles/typography';

export default function PremiumBadge({ label = 'Premium' }) {
  return <span style={badgeStyle}>{label}</span>;
}

const badgeStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 24,
  padding: '0 10px',
  borderRadius: 999,
  background: 'var(--premium-soft)',
  color: 'var(--premium)',
  ...createTextStyle('badge'),
  whiteSpace: 'nowrap',
};
