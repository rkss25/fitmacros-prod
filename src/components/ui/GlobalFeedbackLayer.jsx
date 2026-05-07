import CenteredLoader from './CenteredLoader';
import ToastNotice from './ToastNotice';
import { useUiStore } from '../../stores/uiStore';

import styles from './GlobalFeedbackLayer.module.css';

export default function GlobalFeedbackLayer({ suppressLoading = false } = {}) {
  const feedback = useUiStore((state) => state.feedback);
  const clearFeedbackToast = useUiStore((state) => state.clearFeedbackToast);

  return (
    <>
      {!suppressLoading && feedback.loading.open ? (
        <div className={styles.loaderViewport} aria-live="polite" aria-atomic="true">
          <div className={styles.loaderCard}>
            <CenteredLoader minHeight={40} />
            {feedback.loading.message ? (
              <div className={styles.loaderMessage}>{feedback.loading.message}</div>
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
        placement="top"
      />
    </>
  );
}
