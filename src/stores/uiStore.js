import { create } from 'zustand';
import { safeReadStoredValue, safeWriteStoredValue } from '../lib/runtime/storageGuards';
import { isValidTheme } from '../lib/runtime/stateValidation';

function readStoredValue(key, options = {}) {
  return safeReadStoredValue(key, {
    fallback: '',
    context: {
      storeName: 'uiStore',
    },
    ...options,
  });
}

function writeStoredValue(key, value) {
  return safeWriteStoredValue(key, value, {
    context: {
      storeName: 'uiStore',
    },
  });
}

function getInitialTheme() {
  return readStoredValue('theme', {
    fallback: 'dark',
    validate: isValidTheme,
  }) === 'light'
    ? 'light'
    : 'dark';
}

function getInitialDashboardLogExpanded() {
  const stored = readStoredValue('dashboard-log-expanded');
  if (stored === 'false') return false;
  return true;
}

function normalizeFeedbackMessage(message) {
  if (message == null) return '';
  if (typeof message === 'string') return message.trim();
  if (typeof message === 'number' || typeof message === 'boolean') return String(message).trim();
  if (typeof message === 'object') {
    const candidate =
      typeof message.message === 'string'
        ? message.message
        : typeof message.label === 'string'
        ? message.label
        : typeof message.title === 'string'
        ? message.title
        : '';
    if (candidate) return candidate.trim();

    try {
      return JSON.stringify(message).trim();
    } catch (_error) {
      return '';
    }
  }

  return String(message).trim();
}

function normalizeResolvedMessage(variant, message) {
  const raw = normalizeFeedbackMessage(message);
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

function resolveMoreContextForTab(tab, currentMoreContextScreen) {
  return tab === 'more' ? currentMoreContextScreen : null;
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
  mobileComposerDepth: 0,

  setActiveTab: (tab) =>
    set((state) => {
      const nextTab = tab || 'dashboard';
      const nextMoreContextScreen = resolveMoreContextForTab(
        nextTab,
        state.moreContextScreen
      );

      if (
        state.activeTab === nextTab &&
        state.moreContextScreen === nextMoreContextScreen
      ) {
        return state;
      }

      return {
        activeTab: nextTab,
        moreContextScreen: nextMoreContextScreen,
      };
    }),

  openMoreContextScreen: (screenKey) =>
    set((state) => {
      const nextScreen = screenKey || null;

      if (
        state.activeTab === 'more' &&
        state.moreContextScreen === nextScreen
      ) {
        return state;
      }

      return {
        activeTab: 'more',
        moreContextScreen: nextScreen,
      };
    }),

  setPublicScreen: (screenKey) =>
    set((state) => {
      const nextScreen = screenKey || null;
      if (state.publicScreen === nextScreen) {
        return state;
      }

      return { publicScreen: nextScreen };
    }),

  resetMoreContextScreen: () =>
    set((state) => {
      if (state.moreContextScreen == null) {
        return state;
      }

      return { moreContextScreen: null };
    }),

  resetPublicScreen: () =>
    set((state) => {
      if (state.publicScreen == null) {
        return state;
      }

      return { publicScreen: null };
    }),

  beginMobileComposerSession: () =>
    set((state) => ({
      mobileComposerDepth: state.mobileComposerDepth + 1,
    })),

  endMobileComposerSession: () =>
    set((state) => ({
      mobileComposerDepth: Math.max(0, state.mobileComposerDepth - 1),
    })),

  setDashboardLogExpanded: (value) => {
    const nextValue = Boolean(value);
    writeStoredValue('dashboard-log-expanded', String(nextValue));
    set((state) => {
      if (state.dashboardLogExpanded === nextValue) {
        return state;
      }

      return { dashboardLogExpanded: nextValue };
    });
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
    set((state) => {
      const nextDashboardLogExpanded = getInitialDashboardLogExpanded();

      if (
        state.activeTab === 'dashboard' &&
        state.moreContextScreen == null &&
        state.publicScreen == null &&
        state.dashboardLogExpanded === nextDashboardLogExpanded &&
        state.feedback.loading.open === false &&
        state.feedback.loading.message === '' &&
        state.feedback.toast.open === false &&
        state.feedback.toast.message === '' &&
        state.mobileComposerDepth === 0
      ) {
        return state;
      }

      return {
        activeTab: 'dashboard',
        moreContextScreen: null,
        publicScreen: null,
        dashboardLogExpanded: nextDashboardLogExpanded,
        feedback: initialFeedbackState,
        mobileComposerDepth: 0,
      };
    }),
}));


export function resetUiStoreToSafeState() {
  useUiStore.getState().resetUi();
}
