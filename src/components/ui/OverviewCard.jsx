import { typography } from '../../styles/typography';
import Card from './Card';

export default function OverviewCard({
  label = 'OVERVIEW',
  children,
  style = {},
  contentStyle = {},
  minItemWidth = 140,
}) {
  return (
    <Card variant="subtle" padding="12px" style={{ ...cardStyle, ...style }}>
      <div style={labelStyle}>{label}</div>
      <div
        style={{
          ...contentWrapStyle,
          gridTemplateColumns: `repeat(auto-fit, minmax(${minItemWidth}px, 1fr))`,
          ...contentStyle,
        }}
      >
        {children}
      </div>
    </Card>
  );
}

const cardStyle = {
  overflow: 'hidden',
};

const labelStyle = {
  ...typography.eyebrow,
  marginBottom: 8,
};

const contentWrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

// FILE: /src/components/ui/OverviewCard.jsx
