import Button from '../ui/Button';
import PremiumBadge from './PremiumBadge';
import { createTextStyle } from '../../styles/typography';

export default function UpgradeInlinePrompt({
  featureKey,
  access,
  title,
  description,
  buttonLabel = 'Upgrade',
  onUpgrade,
}) {
  const resolvedTitle = title || access?.title || 'Unlock premium';
  const resolvedDescription =
    description || access?.description || 'Upgrade to unlock this feature.';
  const supportText =
    access?.requiredPlan === 'premium' ? 'Available with Premium.' : '';

  return (
    <div
      style={wrapStyle}
      data-feature-key={featureKey || access?.featureKey || ''}
    >
      <div style={contentStyle}>
        <PremiumBadge />
        <div style={titleStyle}>{resolvedTitle}</div>
        <div style={descriptionStyle}>{resolvedDescription}</div>
        {supportText ? <div style={supportTextStyle}>{supportText}</div> : null}
      </div>

      <div style={actionStyle}>
        <Button variant="premium" onClick={onUpgrade} noPressEffect>
          {buttonLabel}
        </Button>
      </div>
    </div>
  );
}

const wrapStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--space-4)',
  flexWrap: 'wrap',
  padding: '16px',
  borderRadius: 'var(--radius-md)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--premium-soft) 88%, var(--surface-strong)) 0%, var(--surface) 100%)',
  border: '1px solid color-mix(in srgb, var(--premium) 16%, transparent)',
};

const contentStyle = {
  minWidth: 0,
  flex: 1,
  display: 'grid',
  gap: 'var(--space-2)',
};

const titleStyle = createTextStyle('cardTitle', {
  color: 'var(--text)',
});

const descriptionStyle = createTextStyle('body', {
  color: 'var(--text-muted)',
  lineHeight: 'var(--line-height-relaxed)',
});

const supportTextStyle = createTextStyle('helper', {
  color: 'var(--text-soft)',
});

const actionStyle = {
  marginLeft: 'auto',
};
