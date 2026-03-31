import Text from '../ui/Text';
import { getDateRangeSummary } from '../../lib/utils/dateRange';

export default function ScreenDateRangeHeader({
  title,
  startDate,
  endDate,
  eyebrow = 'Range',
}) {
  const rangeSummary = getDateRangeSummary(startDate, endDate);

  return (
    <div style={wrapStyle}>
      <Text as="div" variant="pageEyebrow" style={eyebrowStyle}>
        {eyebrow}
      </Text>
      <div style={titleRowStyle}>
        <Text as="span" variant="statLabel" style={titleStyle}>
          {title}
        </Text>
        <span style={separatorStyle} aria-hidden="true">
          •
        </span>
        <Text as="span" variant="helper" style={rangeStyle}>
          {rangeSummary}
        </Text>
      </div>
    </div>
  );
}

const wrapStyle = {
  minWidth: 0,
  display: 'grid',
  gap: 2,
  padding: '2px 2px 0',
};

const eyebrowStyle = {
  color: 'var(--text-muted)',
};

const titleRowStyle = {
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  flexWrap: 'wrap',
};

const titleStyle = {
  color: 'var(--text)',
  letterSpacing: 'var(--tracking-normal)',
  textTransform: 'none',
};

const separatorStyle = {
  fontSize: 'var(--font-caption)',
  lineHeight: 'var(--line-height-tight)',
  color: 'var(--text-muted)',
  flexShrink: 0,
};

const rangeStyle = {
  minWidth: 0,
  color: 'var(--text-muted)',
};

// FILE: /src/components/layout/ScreenDateRangeHeader.jsx
