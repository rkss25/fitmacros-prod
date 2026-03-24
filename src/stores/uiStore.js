import { create } from 'zustand';

function readStoredValue(key) {
  if (typeof window === 'undefined') return '';

  return window.localStorage.getItem(key) || '';
}

function writeStoredValue(key, value) {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(key, value);
}

function getInitialTheme() {
  const stored = readStoredValue('theme');
  return stored === 'light' ? 'light' : 'dark';
}

function getInitialDashboardLogExpanded() {
  const stored = readStoredValue('dashboard-log-expanded');

  if (stored === 'false') {
    return false;
  }

  return true;
}

const initialFeedbackState = {
  loading: {
    open: false,
    message: '',
  },
  toast: {
    open: false,
    variant: 'info',
    message: '',
    duration: 2400,
    id: 0,
  },
};

export const useUiStore = create((set) => ({
  activeTab: 'dashboard',
  moreContextScreen: null,
  publicScreen: null,
  theme: getInitialTheme(),
  dashboardLogExpanded: getInitialDashboardLogExpanded(),
  feedback: initialFeedbackState,

  setActiveTab: (tab) =>
    set({
      activeTab: tab,
      moreContextScreen: tab === 'more' ? null : null,
    }),

  openMoreContextScreen: (screenKey) =>
    set({
      activeTab: 'more',
      moreContextScreen: screenKey || null,
    }),

  setPublicScreen: (screenKey) => set({ publicScreen: screenKey || null }),

  resetMoreContextScreen: () => set({ moreContextScreen: null }),

  resetPublicScreen: () => set({ publicScreen: null }),

  setDashboardLogExpanded: (value) => {
    const nextValue = Boolean(value);
    writeStoredValue('dashboard-log-expanded', String(nextValue));

    set({ dashboardLogExpanded: nextValue });
  },

  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      writeStoredValue('theme', nextTheme);

      return { theme: nextTheme };
    }),

  showFeedbackLoader: (message = 'Saving changes...') =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        loading: {
          open: true,
          message,
        },
        toast: {
          ...state.feedback.toast,
          open: false,
          message: '',
        },
      },
    })),

  hideFeedbackLoader: () =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        loading: {
          open: false,
          message: '',
        },
      },
    })),

  showFeedbackToast: ({ variant = 'info', message = '', duration = 2400 }) =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        loading: {
          open: false,
          message: '',
        },
        toast: {
          open: Boolean(message),
          variant,
          message,
          duration,
          id: state.feedback.toast.id + 1,
        },
      },
    })),

  resolveFeedback: ({ variant = 'success', message = '', duration = 2400 }) =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        loading: {
          open: false,
          message: '',
        },
        toast: {
          open: Boolean(message),
          variant,
          message,
          duration,
          id: state.feedback.toast.id + 1,
        },
      },
    })),

  clearFeedbackToast: () =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        toast: {
          ...state.feedback.toast,
          open: false,
          message: '',
        },
      },
    })),

  clearFeedback: () =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        loading: {
          open: false,
          message: '',
        },
        toast: {
          ...state.feedback.toast,
          open: false,
          message: '',
        },
      },
    })),

  resetUi: () =>
    set({
      activeTab: 'dashboard',
      moreContextScreen: null,
      publicScreen: null,
      dashboardLogExpanded: getInitialDashboardLogExpanded(),
      feedback: initialFeedbackState,
    }),
}));