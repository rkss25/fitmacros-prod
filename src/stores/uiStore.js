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
  if (stored === 'false') return false;
  return true;
}

function normalizeResolvedMessage(variant, message) {
  const raw = String(message || '').trim();
  const lower = raw.toLowerCase();
  if (!raw) return raw;

  if (variant === 'success') {
    if (lower.includes('meal saved') || lower.includes('logged to today') || (!lower.includes('unable to log') && lower.includes('logged'))) return 'Food logged';
    if (lower.includes('adjustment updated') || lower.includes('adjustment added')) return 'Adjustment saved';
    if (lower.includes('adjustment removed')) return 'Adjustment deleted';
    if (lower.includes('food entry removed') || lower.includes('entry removed')) return 'Entry deleted';
    if (lower.includes('template removed')) return 'Template deleted';
    if (lower.includes('template updated and logged') || lower.includes('template saved and logged')) return 'Template saved and logged';
    if (lower.includes('template updated') || lower.includes('template saved')) return 'Template saved';
    if (lower.includes('recurring setup saved') || lower.includes('recurring setup disabled')) return 'Auto-log updated';
    if (lower.includes('profile') || lower.includes('targets updated') || lower.includes('setup right')) return 'Changes saved';
  }

  if (variant === 'error') {
    if (lower.includes('remove') || lower.includes('delete')) return 'Delete failed';
    if (lower.includes('log')) return 'Log failed';
    if (lower.includes('recurring')) return 'Auto-log update failed';
    if (lower.includes('save') || lower.includes('update') || lower.includes('profile') || lower.includes('target')) return 'Save failed';
    return 'Action failed';
  }

  if (variant === 'info') {
    if (lower.includes('template saving is capped')) return 'Upgrade to save templates';
  }

  return raw;
}

const initialFeedbackState = {
  loading: { open: false, message: '' },
  toast: { open: false, variant: 'info', message: '', duration: 2200, id: 0 },
};

export const useUiStore = create((set) => ({
  activeTab: 'dashboard',
  moreContextScreen: null,
  publicScreen: null,
  theme: getInitialTheme(),
  dashboardLogExpanded: getInitialDashboardLogExpanded(),
  feedback: initialFeedbackState,

  setActiveTab: (tab) => set({ activeTab: tab, moreContextScreen: tab === 'more' ? null : null }),
  openMoreContextScreen: (screenKey) => set({ activeTab: 'more', moreContextScreen: screenKey || null }),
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
        loading: { open: true, message },
        toast: { ...state.feedback.toast, open: false, message: '' },
      },
    })),

  hideFeedbackLoader: () =>
    set((state) => ({
      feedback: { ...state.feedback, loading: { open: false, message: '' } },
    })),

  showFeedbackToast: ({ variant = 'info', message = '', duration = 2200 }) =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        loading: { open: false, message: '' },
        toast: { open: Boolean(message), variant, message, duration, id: state.feedback.toast.id + 1 },
      },
    })),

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
      feedback: { ...state.feedback, toast: { ...state.feedback.toast, open: false, message: '' } },
    })),

  clearFeedback: () =>
    set((state) => ({
      feedback: {
        ...state.feedback,
        loading: { open: false, message: '' },
        toast: { ...state.feedback.toast, open: false, message: '' },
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
