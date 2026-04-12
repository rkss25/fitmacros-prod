import { typography } from '../../styles/typography';
import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

export default function ToastNotice({
  open = false,
  variant = 'info',
  message = '',
  onClose,
  duration = 2000,
  placement = 'top',
}) {
  useEffect(() => {
    if (!open || !message) return undefined;

    const timer = window.setTimeout(() => {
      onClose?.();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [open, message, onClose, duration]);

  if (!open || !message) return null;

  const icon =
    variant === 'success' ? (
      <CheckCircle2 size={15} strokeWidth={2.2} />
    ) : variant === 'error' ? (
      <XCircle size={15} strokeWidth={2.2} />
    ) : variant === 'warning' ? (
      <AlertCircle size={15} strokeWidth={2.2} />
    ) : (
      <Info size={15} strokeWidth={2.2} />
    );

  return (
    <div
      style={placement === 'center' ? centeredViewportStyle : topViewportStyle}
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        role="status"
        style={{
          ...toastStyle,
          ...(variant === 'success'
            ? successToastStyle
            : variant === 'error'
            ? errorToastStyle
            : variant === 'warning'
            ? warningToastStyle
            : infoToastStyle),
        }}
      >
        <span style={iconWrapStyle}>{icon}</span>
        <span style={messageStyle}>{message}</span>
      </div>
    </div>
  );
}

const centeredViewportStyle = {
  position: 'fixed',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  padding: 20,
  zIndex: 260,
  pointerEvents: 'none',
};

const topViewportStyle = {
  position: 'fixed',
  top: 'calc(var(--header-offset-height) + 8px)',
  left: '50%',
  transform: 'translateX(-50%)',
  maxWidth: 'calc(100vw - 24px)',
  paddingInline: 12,
  zIndex: 260,
  pointerEvents: 'none',
};

const toastStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  width: 'fit-content',
  maxWidth: 'min(calc(100vw - 24px), 360px)',
  minHeight: 40,
  padding: '10px 12px',
  borderRadius: 14,
  border: '1px solid var(--border-strong)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  boxShadow: '0 10px 24px rgba(15, 23, 42, 0.14)',
};

const infoToastStyle = {
  background: 'color-mix(in srgb, var(--surface-elevated) 95%, white 5%)',
  color: 'var(--text)',
};

const successToastStyle = {
  background:
    'color-mix(in srgb, var(--success-soft) 42%, var(--surface-elevated) 58%)',
  color: 'var(--text)',
  borderColor: 'var(--success-border)',
};

const errorToastStyle = {
  background:
    'color-mix(in srgb, var(--danger-soft) 44%, var(--surface-elevated) 56%)',
  color: 'var(--text)',
  borderColor: 'var(--danger-border)',
};

const warningToastStyle = {
  background:
    'color-mix(in srgb, var(--premium-soft) 42%, var(--surface-elevated) 58%)',
  color: 'var(--text)',
  borderColor: 'color-mix(in srgb, var(--premium) 28%, var(--border-strong))',
};

const iconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const messageStyle = {
  ...typography.helper,
  minWidth: 0,
  color: 'inherit',
  fontWeight: 'var(--font-weight-medium)',
  fontSize: '12px',
  whiteSpace: 'nowrap',
};
