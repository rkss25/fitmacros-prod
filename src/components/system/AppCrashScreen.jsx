import { typography } from '../../styles/typography';

export default function AppCrashScreen({
  title = 'Something went wrong',
  description = 'fitmacros hit an unexpected problem. You can try again without losing the whole session, or reload the page if the issue keeps happening.',
  scope = 'app',
  onRetry,
  primaryActionLabel = 'Try again',
  onSecondaryAction,
  secondaryActionLabel = '',
  onTertiaryAction,
  tertiaryActionLabel = '',
  supportingText = '',
}) {
  return (
    <div style={shellStyle} role="alert" aria-live="assertive">
      <div
        style={{
          ...cardStyle,
          ...(scope === 'screen' ? screenCardStyle : null),
        }}
      >
        <div style={eyebrowStyle}>
          {scope === 'screen' ? 'Screen recovery' : 'App recovery'}
        </div>

        <div style={titleStyle}>{title}</div>

        <div style={descriptionStyle}>{description}</div>

        {supportingText ? <div style={supportingTextStyle}>{supportingText}</div> : null}

        <div style={actionsStyle}>
          {typeof onRetry === 'function' ? (
            <button type="button" onClick={onRetry} style={primaryButtonStyle}>
              {primaryActionLabel}
            </button>
          ) : null}

          {typeof onSecondaryAction === 'function' && secondaryActionLabel ? (
            <button
              type="button"
              onClick={onSecondaryAction}
              style={secondaryButtonStyle}
            >
              {secondaryActionLabel}
            </button>
          ) : null}

          {typeof onTertiaryAction === 'function' && tertiaryActionLabel ? (
            <button
              type="button"
              onClick={onTertiaryAction}
              style={secondaryButtonStyle}
            >
              {tertiaryActionLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const shellStyle = {
  minHeight: '100%',
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px 16px',
  boxSizing: 'border-box',
  background: 'var(--bg)',
};

const cardStyle = {
  width: 'min(100%, 520px)',
  display: 'grid',
  gap: 12,
  padding: '24px 22px',
  borderRadius: 24,
  border: '1px solid var(--border-strong)',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 96%, white 4%) 0%, color-mix(in srgb, var(--surface) 96%, white 4%) 100%)',
  boxShadow: '0 22px 48px rgba(15, 23, 42, 0.16)',
};

const screenCardStyle = {
  width: 'min(100%, 460px)',
};

const eyebrowStyle = {
  ...typography.eyebrow,
  fontWeight: 'var(--font-weight-extrabold)',
  letterSpacing: 'var(--tracking-xwide)',
  color: 'var(--text-accent)',
};

const titleStyle = {
  ...typography.pageTitle,
  fontWeight: 'var(--font-weight-extrabold)',
  fontSize: 'var(--type-size-title-lg)',
  color: 'var(--text)',
};

const descriptionStyle = {
  ...typography.bodyLongForm,
  color: 'var(--text-muted)',
};

const supportingTextStyle = {
  ...typography.bodySmall,
  color: 'var(--text-soft)',
};

const actionsStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 10,
  marginTop: 4,
};

const baseButtonStyle = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 999,
  border: '1px solid transparent',
  cursor: 'pointer',
  ...typography.buttonStrong,
  transition: 'transform 140ms ease, box-shadow 140ms ease',
};

const primaryButtonStyle = {
  ...baseButtonStyle,
  background: 'var(--accent)',
  color: 'var(--text-on-accent)',
  WebkitTextFillColor: 'var(--text-on-accent)',
  boxShadow: '0 10px 24px color-mix(in srgb, var(--accent) 28%, transparent)',
};

const secondaryButtonStyle = {
  ...baseButtonStyle,
  background: 'var(--surface-strong)',
  color: 'var(--text)',
  WebkitTextFillColor: 'var(--text)',
  border: '1px solid var(--divider)',
};
