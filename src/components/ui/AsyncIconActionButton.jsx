import { appIcons } from './appIcons';
import IconButton from './IconButton';

export default function AsyncIconActionButton({
  state = 'idle',
  onClick,
  disabled = false,
  idleIcon = appIcons.actions.check,
  successIcon = appIcons.actions.check,
  errorIcon = appIcons.actions.close,
  idleTitle = 'Confirm',
  loadingTitle = 'Working',
  successTitle = 'Done',
  errorTitle = 'Failed',
  variant = 'subtle',
  size = 16,
  strokeWidth = 2.2,
  surface = 'hover',
  highlight = 'none',
  highlighted = false,
  highlightSurface = 'none',
  resultFeedback = 'default',
  loadingHighlight = false,
  style = {},
  className = '',
}) {
  const loading = state === 'loading';
  const success = state === 'success';
  const error = state === 'error';
  const solidResultFeedback = resultFeedback === 'solid';
  const resolvedTitle = loading
    ? loadingTitle
    : success
      ? successTitle
      : error
        ? errorTitle
        : idleTitle;

  if (loading) {
    return (
      <IconButton
        icon={SpinnerIcon}
        onClick={onClick}
        disabled
        title={resolvedTitle}
        variant={variant}
        size={size}
        strokeWidth={strokeWidth}
        surface={surface}
        highlight={loadingHighlight ? 'always' : highlight}
        highlighted={loadingHighlight || highlighted}
        allowDisabledHighlight={loadingHighlight}
        preserveDisabledVisual={loadingHighlight}
        highlightSurface={highlightSurface}
        style={style}
        className={className}
      />
    );
  }

  const resultStatus = success ? 'success' : error ? 'error' : '';
  const resultStyle = getResultStyle({ resultStatus, solidResultFeedback, style });

  return (
    <IconButton
      icon={success ? successIcon : error ? errorIcon : idleIcon}
      onClick={onClick}
      disabled={disabled || success || error}
      title={resolvedTitle}
      variant={variant}
      size={size}
      strokeWidth={strokeWidth}
      surface={surface}
      highlight={solidResultFeedback && resultStatus ? 'always' : highlight}
      highlighted={solidResultFeedback && resultStatus ? true : highlighted}
      highlightSurface={
        solidResultFeedback && success
          ? 'accent'
          : solidResultFeedback && error
            ? 'danger'
            : highlightSurface
      }
      allowDisabledHighlight={solidResultFeedback && Boolean(resultStatus)}
      preserveDisabledVisual={solidResultFeedback && Boolean(resultStatus)}
      style={resultStyle}
      className={className}
    />
  );
}

function SpinnerIcon(props) {
  const { style, ...rest } = props;

  return (
    <appIcons.actions.loading
      {...rest}
      style={{
        display: 'block',
        margin: '0 auto',
        transformOrigin: 'center',
        animation: 'fitmacros-spinner-rotate 0.9s linear infinite',
        ...(style || {}),
      }}
    />
  );
}

function getResultStyle({ resultStatus, solidResultFeedback, style }) {
  if (!resultStatus) {
    return style;
  }

  if (solidResultFeedback) {
    return style;
  }

  if (resultStatus === 'success') {
    return { ...style, ...successButtonStyle };
  }

  return { ...style, ...errorButtonStyle };
}

const successButtonStyle = {
  background: 'color-mix(in srgb, var(--success) 10%, var(--surface-elevated))',
  '--icon-button-base-shadow':
    '0 0 0 1px color-mix(in srgb, var(--success) 9%, transparent) inset, var(--shadow-sm)',
};

const errorButtonStyle = {
  background: 'color-mix(in srgb, var(--color-feedback-error-neon) 10%, var(--surface-elevated))',
  '--icon-button-base-shadow':
    '0 0 0 1px color-mix(in srgb, var(--color-feedback-error-neon) 12%, transparent) inset, var(--shadow-sm)',
};
