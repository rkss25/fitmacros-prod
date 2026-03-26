import { Check, LoaderCircle } from 'lucide-react';
import IconButton from './IconButton';

export default function AsyncIconActionButton({
  state = 'idle',
  onClick,
  disabled = false,
  idleIcon = Check,
  successIcon = Check,
  idleTitle = 'Confirm',
  loadingTitle = 'Working',
  successTitle = 'Done',
  variant = 'subtle',
  size = 16,
  strokeWidth = 2.2,
  style = {},
}) {
  const loading = state === 'loading';
  const success = state === 'success';
  const resolvedTitle = loading
    ? loadingTitle
    : success
      ? successTitle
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
        style={style}
      />
    );
  }

  return (
    <IconButton
      icon={success ? successIcon : idleIcon}
      onClick={onClick}
      disabled={disabled || success}
      title={resolvedTitle}
      variant={variant}
      size={size}
      strokeWidth={strokeWidth}
      style={success ? { ...style, ...successButtonStyle } : style}
    />
  );
}

function SpinnerIcon(props) {
  const { style, ...rest } = props;

  return (
    <LoaderCircle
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

const successButtonStyle = {
  color: 'var(--success)',
  borderColor: 'color-mix(in srgb, var(--success) 30%, var(--divider))',
  background: 'color-mix(in srgb, var(--success) 10%, var(--surface-elevated))',
  boxShadow:
    '0 0 0 1px color-mix(in srgb, var(--success) 9%, transparent) inset, var(--shadow-sm)',
};
