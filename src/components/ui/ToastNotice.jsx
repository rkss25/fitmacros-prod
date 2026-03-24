import { typography } from '../../styles/typography';
import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

export default function ToastNotice({
  open = false,
  variant = 'info',
  message = '',
  onClose,
  duration = 2200,
  placement = 'center',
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
      <CheckCircle2 size={18} strokeWidth={2.2} />
    ) : variant === 'error' ? (
      <XCircle size={18} strokeWidth={2.2} />
    ) : variant === 'warning' ? (
      <AlertCircle size={18} strokeWidth={2.2} />
    ) : (
      <Info size={18} strokeWidth={2.2} />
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
  top: 16,
  left: '50%',
  transform: 'translateX(-50%)',
  width: 'min(calc(100vw - 24px), 420px)',
  zIndex: 260,
  pointerEvents: 'none',
};

const toastStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  width: 'min(calc(100vw - 32px), 360px)',
  minHeight: 52,
  padding: '12px 14px',
  borderRadius: 18,
  border: '1px solid var(--border-strong)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
};

const infoToastStyle = {
  background: 'color-mix(in srgb, var(--surface-elevated) 94%, white 6%)',
  color: 'var(--text)',
};

const successToastStyle = {
  background:
    'color-mix(in srgb, var(--success-soft) 56%, var(--surface-elevated) 44%)',
  color: 'var(--text)',
  borderColor: 'var(--success-border)',
};

const errorToastStyle = {
  background:
    'color-mix(in srgb, var(--danger-soft) 58%, var(--surface-elevated) 42%)',
  color: 'var(--text)',
  borderColor: 'var(--danger-border)',
};

const warningToastStyle = {
  background:
    'color-mix(in srgb, var(--premium-soft) 54%, var(--surface-elevated) 46%)',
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
  ...typography.bodyStrong,
  minWidth: 0,
  color: 'inherit',
};
