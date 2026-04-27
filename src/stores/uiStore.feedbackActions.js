import {
  normalizeFeedbackMessage,
  normalizeResolvedMessage,
} from './uiStore.helpers';

export function createUiFeedbackActions(set) {
  return {
    showFeedbackLoader: (message = 'Saving changes...') =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          loading: { open: true, message: normalizeFeedbackMessage(message) },
          toast: { ...state.feedback.toast, open: false, message: '' },
        },
      })),

    hideFeedbackLoader: () =>
      set((state) => ({
        feedback: { ...state.feedback, loading: { open: false, message: '' } },
      })),

    showFeedbackToast: ({ variant = 'info', message = '', duration = 2200 }) =>
      set((state) => {
        const normalizedMessage = normalizeFeedbackMessage(message);

        return {
          feedback: {
            ...state.feedback,
            loading: { open: false, message: '' },
            toast: {
              open: Boolean(normalizedMessage),
              variant,
              message: normalizedMessage,
              duration,
              id: state.feedback.toast.id + 1,
            },
          },
        };
      }),

    resolveFeedback: ({ variant = 'success', message = '', duration = 2200 }) =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          loading: { open: false, message: '' },
          toast: {
            open: Boolean(message),
            variant,
            message: normalizeResolvedMessage(variant, message),
            duration,
            id: state.feedback.toast.id + 1,
          },
        },
      })),

    clearFeedbackToast: () =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          toast: { ...state.feedback.toast, open: false, message: '' },
        },
      })),

    clearFeedback: () =>
      set((state) => ({
        feedback: {
          ...state.feedback,
          loading: { open: false, message: '' },
          toast: { ...state.feedback.toast, open: false, message: '' },
        },
      })),
  };
}
