import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Text from '../../../components/ui/Text';

export default function OnboardingStepFrame({
  eyebrow = '',
  title = '',
  description = '',
  children,
  primaryAction,
  secondaryAction = null,
  tertiaryAction = null,
  centerContent = false,
  narrow = false,
}) {
  return (
    <Card variant="hero" padding="clamp(16px, 3vw, 24px)" style={frameStyle}>
      <div style={headerStyle}>
        {eyebrow ? (
          <Text as="div" variant="eyebrow">
            {eyebrow}
          </Text>
        ) : null}
        {title ? (
          <Text as="div" variant={centerContent ? 'pageTitle' : 'sectionTitle'} style={centerContent ? centeredTitleStyle : null}>
            {title}
          </Text>
        ) : null}
        {description ? (
          <Text as="div" variant="pageDescription" style={centerContent ? centeredDescriptionStyle : null}>
            {description}
          </Text>
        ) : null}
      </div>

      <div
        style={{
          ...contentStyle,
          justifyItems: centerContent ? 'center' : 'stretch',
          alignContent: centerContent ? 'center' : 'start',
          maxWidth: narrow ? 560 : 720,
          margin: centerContent ? '0 auto' : 0,
          width: '100%',
        }}
      >
        {children}
      </div>

      <div style={actionRailStyle}>
        <div style={secondaryRailStyle}>
          {secondaryAction ? (
            <Button
              variant={secondaryAction.variant || 'ghost'}
              onClick={secondaryAction.onClick}
              disabled={secondaryAction.disabled}
            >
              {secondaryAction.label}
            </Button>
          ) : null}
          {tertiaryAction ? (
            <Button
              variant={tertiaryAction.variant || 'secondary'}
              onClick={tertiaryAction.onClick}
              disabled={tertiaryAction.disabled}
            >
              {tertiaryAction.label}
            </Button>
          ) : null}
        </div>

        {primaryAction ? (
          <Button
            fullWidth
            onClick={primaryAction.onClick}
            disabled={primaryAction.disabled}
            variant={primaryAction.variant || 'primary'}
            style={primaryButtonStyle}
          >
            {primaryAction.label}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}

const frameStyle = {
  minHeight: 'min(760px, calc(var(--app-height) - 64px))',
  display: 'grid',
  gridTemplateRows: 'auto minmax(0, 1fr) auto',
  gap: 'clamp(14px, 3vw, 22px)',
};

const headerStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const centeredTitleStyle = {
  textAlign: 'center',
  maxWidth: 640,
};

const centeredDescriptionStyle = {
  textAlign: 'center',
  maxWidth: 620,
};

const contentStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  minWidth: 0,
};

const actionRailStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  position: 'sticky',
  bottom: 0,
  paddingTop: 'var(--space-2)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface) 20%, transparent) 0%, color-mix(in srgb, var(--surface) 95%, transparent) 22%, var(--surface) 100%)',
};

const secondaryRailStyle = {
  display: 'flex',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};

const primaryButtonStyle = {
  minHeight: 42,
};
