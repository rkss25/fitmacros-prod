import { Check, LoaderCircle } from 'lucide-react';
import Button from './Button';

export default function AsyncSubmitButton({
  state = 'idle',
  idleLabel = 'Save',
  loadingLabel = 'Saving…',
  successLabel = 'Saved',
  onClick,
  disabled = false,
  title,
  style = {},
}) {
  const loading = state === 'loading';
  const success = state === 'success';

  const icon = loading ? (
    <LoaderCircle size={16} strokeWidth={2.1} style={spinnerStyle} />
  ) : success ? (
    <Check size={16} strokeWidth={2.2} />
  ) : null;

  const label = loading ? loadingLabel : success ? successLabel : idleLabel;

  return (
    <Button
      onClick={onClick}
      disabled={disabled || loading || success}
      title={title || label}
      style={style}
    >
      {icon}
      <span>{label}</span>
    </Button>
  );
}

const spinnerStyle = {
  animation: 'fitmacros-spinner-rotate 0.9s linear infinite',
};
