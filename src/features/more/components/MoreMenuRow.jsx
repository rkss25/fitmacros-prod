import { ChevronRight } from 'lucide-react';
import { createTextStyle } from '../../../styles/typography';

export default function MoreMenuRow({
  icon,
  label,
  onClick,
  danger = false,
  hideDivider = false,
  premium = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-no-press="true"
      style={{
        ...rowStyle,
        ...(danger ? dangerRowStyle : null),
        ...(hideDivider ? rowNoDivider : null),
      }}
    >
      <span style={iconWrapStyle}>{icon}</span>
      <span style={labelWrapStyle}>
        <span style={labelStyle}>{label}</span>
        {premium ? <span style={premiumTagStyle}>Premium</span> : null}
      </span>
      <ChevronRight size={15} strokeWidth={2.1} />
    </button>
  );
}

const rowStyle = {
  minHeight: 42,
  border: 'none',
  borderBottom: '1px solid var(--divider)',
  background: 'transparent',
  color: 'var(--text)',
  display: 'grid',
  gridTemplateColumns: '18px 1fr 16px',
  alignItems: 'center',
  gap: '10px',
  textAlign: 'left',
  padding: '0 2px',
  cursor: 'pointer',
};

const rowNoDivider = { borderBottom: 'none' };
const dangerRowStyle = { color: 'var(--danger)' };
const iconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const labelWrapStyle = { display: 'grid', gap: 1 };
const labelStyle = createTextStyle('body', {
  color: 'inherit',
  lineHeight: 'var(--line-height-snug)',
});
const premiumTagStyle = createTextStyle('badge', { color: 'var(--premium)' });
