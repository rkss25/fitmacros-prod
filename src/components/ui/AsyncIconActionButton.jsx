import IconButton from './IconButton';
import Spinner from './Spinner';
import { appIcons } from './appIcons';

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
  variant = 'plain',
  size = 16,
  strokeWidth = 2.2,
  surface,
  highlight = 'hover',
  highlighted = false,
  highlightSurface = 'none',
  resultFeedback = 'default',
  loadingHighlight = false,
  style = {},
  className = '',
  ...buttonProps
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
        {...buttonProps}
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
      {...buttonProps}
    />
  );
}

function SpinnerIcon(props) {
  const { size = 16, width, height, strokeWidth = 2, style, ...rest } = props;
  const resolvedSize = width || height || size;

  return (
    <Spinner
      {...rest}
      size={resolvedSize}
      borderWidth={Math.max(1.5, Number(strokeWidth) || 2)}
      style={style}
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
  background: 'color-mix(in srgb, var(--success) 10%, var(--main-background))',
  '--icon-button-base-shadow':
    '0 0 0 1px color-mix(in srgb, var(--success) 9%, transparent) inset, var(--shadow-sm)',
};

const errorButtonStyle = {
  background: 'color-mix(in srgb, var(--color-feedback-error-neon) 10%, var(--main-background))',
  '--icon-button-base-shadow':
    '0 0 0 1px color-mix(in srgb, var(--color-feedback-error-neon) 12%, transparent) inset, var(--shadow-sm)',
};
