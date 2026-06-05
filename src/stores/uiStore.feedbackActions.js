import {
  normalizeFeedbackMessage,
  normalizeResolvedMessage,
} from './uiStore.helpers';

function buildClosedToast(toast) {
  return {
    ...toast,
    open: false,
    message: '',
    dismissible: false,
    persistent: false,
    actionLabel: '',
    actionAriaLabel: '',
    onAction: null,
    onDismiss: null,
  };
}

function buildToastState({
  currentToast,
  variant,
  message,
  duration,
  dismissible = false,
  persistent = false,
  actionLabel = '',
  actionAriaLabel = '',
  onAction = null,
  onDismiss = null,
}) {
  const normalizedMessage = normalizeFeedbackMessage(message);

  return {
    open: Boolean(normalizedMessage),
    variant,
    message: normalizedMessage,
    duration: persistent ? 0 : duration,
    id: currentToast.id + 1,
    dismissible: Boolean(dismissible),
    persistent: Boolean(persistent),
    actionLabel: actionLabel || '',
    actionAriaLabel: actionAriaLabel || '',
    onAction: typeof onAction === 'function' ? onAction : null,
    onDismiss: typeof onDismiss === 'function' ? onDismiss : null,
  };
}

export function createUiFeedbackActions(set) {
  return {
    showFeedbackLoader: (message = 'Saving changes...') =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          loading: { open: true, message: normalizeFeedbackMessage(message) },
          toast: buildClosedToast(state.feedback.toast),
        },
      })),

    hideFeedbackLoader: () =>
      set((state) => ({
        feedback: { ...state.feedback, loading: { open: false, message: '' } },
      })),

    showFeedbackToast: ({
      variant = 'info',
      message = '',
      duration = 2200,
      dismissible = false,
      persistent = false,
      actionLabel = '',
      actionAriaLabel = '',
      onAction = null,
      onDismiss = null,
    }) =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          loading: { open: false, message: '' },
          toast: buildToastState({
            currentToast: state.feedback.toast,
            variant,
            message,
            duration,
            dismissible,
            persistent,
            actionLabel,
            actionAriaLabel,
            onAction,
            onDismiss,
          }),
        },
      })),

    resolveFeedback: ({ variant = 'success', message = '', duration = 2200 }) =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          loading: { open: false, message: '' },
          toast: buildToastState({
            currentToast: state.feedback.toast,
            variant,
            message: normalizeResolvedMessage(variant, message),
            duration,
          }),
        },
      })),

    clearFeedbackToast: () =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          toast: buildClosedToast(state.feedback.toast),
        },
      })),

    clearFeedback: () =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          loading: { open: false, message: '' },
          toast: buildClosedToast(state.feedback.toast),
        },
      })),
  };
}
