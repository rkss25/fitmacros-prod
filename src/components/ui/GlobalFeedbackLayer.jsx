import CenteredLoader from './CenteredLoader';
import ToastNotice from './ToastNotice';
import { useUiStore } from '../../stores/uiStore';

export default function GlobalFeedbackLayer() {
  const feedback = useUiStore((state) => state.feedback);
  const clearFeedbackToast = useUiStore((state) => state.clearFeedbackToast);

  return (
    <>
      {feedback.loading.open ? (
        <div style={loaderViewportStyle} aria-live="polite" aria-atomic="true">
          <div style={loaderCardStyle}>
            <CenteredLoader minHeight={40} />
            {feedback.loading.message ? (
              <div style={loaderMessageStyle}>{feedback.loading.message}</div>
            ) : null}
          </div>
        </div>
      ) : null}

      <ToastNotice
        open={feedback.toast.open}
        variant={feedback.toast.variant}
        message={feedback.toast.message}
        duration={feedback.toast.duration}
        onClose={clearFeedbackToast}
        placement="center"
      />
    </>
  );
}

const loaderViewportStyle = {
  position: 'fixed',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  padding: 20,
  background: 'color-mix(in srgb, var(--bg) 76%, rgba(15, 23, 42, 0.10))',
  zIndex: 1600,
};

const loaderCardStyle = {
  display: 'grid',
  justifyItems: 'center',
  gap: 10,
  minWidth: 160,
  padding: '14px 16px',
  borderRadius: 'var(--radius-lg)',
  background: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
  border: '1px solid var(--border)',
  boxShadow: 'var(--shadow-md)',
};

const loaderMessageStyle = {
  fontSize: 'var(--type-size-helper)',
  lineHeight: 'var(--line-height-body)',
  color: 'var(--text-soft)',
  textAlign: 'center',
};
