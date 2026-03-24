import CenteredLoader from './CenteredLoader';
import ToastNotice from './ToastNotice';
import { useUiStore } from '../../stores/uiStore';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';

export default function GlobalFeedbackLayer() {
  const feedback = useUiStore((state) => state.feedback);
  const clearFeedbackToast = useUiStore((state) => state.clearFeedbackToast);
  const { offline } = useNetworkStatus();

  return (
    <>
      {feedback.loading.open ? (
        <div style={loaderViewportStyle} aria-live="polite" aria-atomic="true">
          <CenteredLoader minHeight={40} />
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
  zIndex: 250,
};
