// FILE: /src/components/ui/DateRangeHeader.jsx

import { formatRange } from '../../lib/utils/date';
import Text from './Text';

export default function DateRangeHeader({
  from,
  to,
  label = 'Range',
}) {
  const range = formatRange(from, to);

  return (
    <div style={containerStyle}>
      <Text as="span" variant="badgeCompact" style={labelStyle}>
        {label}
      </Text>
      <Text as="span" variant="helper" style={valueStyle}>
        {range || '—'}
      </Text>
    </div>
  );
}

const containerStyle = {
  display: 'flex',
  gap: 6,
  alignItems: 'center',
  flexWrap: 'wrap',
};

const labelStyle = {
  color: '#94A3B8',
};

const valueStyle = {
  color: 'var(--text)',
};
