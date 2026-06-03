import ToastNotice from './ToastNotice';
import { useUiStore } from '../../stores/uiStore';

export default function GlobalFeedbackLayer() {
  const feedback = useUiStore((state) => state.feedback);
  const clearFeedbackToast = useUiStore((state) => state.clearFeedbackToast);

  return (
    <ToastNotice
      open={feedback.toast.open}
      variant={feedback.toast.variant}
      message={feedback.toast.message}
      duration={feedback.toast.duration}
      onClose={clearFeedbackToast}
      placement="top"
    />
  );
}
