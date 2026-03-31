import Button from '../ui/Button';
import PremiumBadge from './PremiumBadge';
import { createTextStyle } from '../../styles/typography';

export default function PremiumPaywallPlaceholder({
  title = 'Premium access placeholder',
  description = 'This screen is ready for a future billing flow. For now, keep this placeholder visible so upgrade actions do not fall back to browser alerts.',
  points = [],
  primaryLabel = 'Got it',
  secondaryLabel = 'Maybe later',
  onPrimary,
  onSecondary,
}) {
  return (
    <div style={wrapStyle}>
      <div style={headerStyle}>
        <PremiumBadge label="Premium preview" />
      </div>

      <div style={contentStyle}>
        <div style={titleStyle}>{title}</div>
        <div style={descriptionStyle}>{description}</div>

        {points.length ? (
          <div style={pointsStyle}>
            {points.map((point) => (
              <div key={point} style={pointStyle}>
                {point}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div style={actionsStyle}>
        <Button variant="secondary" onClick={onSecondary} noPressEffect>
          {secondaryLabel}
        </Button>
        <Button variant="premium" onClick={onPrimary} noPressEffect>
          {primaryLabel}
        </Button>
      </div>
    </div>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 'var(--space-4)',
  padding: '18px',
  borderRadius: 'var(--radius-md)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--premium-soft) 78%, var(--surface-strong)) 0%, var(--surface) 100%)',
  border: '1px solid color-mix(in srgb, var(--premium) 20%, transparent)',
  boxShadow: 'var(--shadow-sm)',
};

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
};

const contentStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const titleStyle = createTextStyle('sectionTitle', {
  color: 'var(--text)',
  letterSpacing: 'var(--tracking-tight)',
});

const descriptionStyle = createTextStyle('body', {
  color: 'var(--text-muted)',
  lineHeight: 'var(--line-height-relaxed)',
});

const pointsStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  marginTop: 'var(--space-1)',
};

const pointStyle = createTextStyle('body', {
  color: 'var(--text)',
});

const actionsStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--space-2)',
  justifyContent: 'flex-end',
};

// src/components/premium/PremiumPaywallPlaceholder.jsx
