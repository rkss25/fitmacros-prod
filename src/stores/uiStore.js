import { create } from 'zustand';
import { safeReadStoredValue, safeWriteStoredValue } from '../lib/runtime/storageGuards';
import { isValidTheme } from '../lib/runtime/stateValidation';
import {
  DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS,
  sanitizeActiveHighlightWidgetIds,
} from '../features/dashboard/lib/highlightsWidgets';
import {
  DEFAULT_ACTIVE_HERO_WIDGET_IDS,
  HERO_STORAGE_KEY,
  sanitizeActiveHeroWidgetIds,
} from '../features/dashboard/lib/heroWidgets';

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

function getInitialDashboardHighlightWidgets() {
  const stored = readStoredValue('dashboard-highlight-widgets', {
    fallback: '[]',
  });

  try {
    const parsed = JSON.parse(stored || '[]');
    return sanitizeActiveHighlightWidgetIds(parsed);
  } catch (_error) {
    return [...DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS];
  }
}


async function persistUserPreferences(uid, preferences) {
  if (!uid) {
    return;
  }

  try {
    const { saveUserPreferences } = await import('../lib/firebase/profileRepo');
    await saveUserPreferences(uid, preferences);
  } catch {
    // Local state remains the source of truth on this device.
    // Firestore preference sync is best-effort only.
  }
}

async function getCurrentAuthUserId() {
  try {
    const { useAuthStore } = await import('./authStore');
    return useAuthStore.getState().user?.uid || null;
  } catch {
    return null;
  }
}

function syncUserPreferences(preferences) {
  void (async () => {
    const uid = await getCurrentAuthUserId();

    if (!uid) {
      return;
    }

    await persistUserPreferences(uid, preferences);
  })();
}

function getInitialDashboardHeroWidgets() {
  const stored = readStoredValue(HERO_STORAGE_KEY, {
    fallback: '[]',
  });

  try {
    const parsed = JSON.parse(stored || '[]');
    return sanitizeActiveHeroWidgetIds(parsed);
  } catch (_error) {
    return [...DEFAULT_ACTIVE_HERO_WIDGET_IDS];
  }
}

function normalizeFeedbackMessage(message) {
  if (message == null) return '';
  if (typeof message === 'string') return message.trim();
  if (typeof message === 'number' || typeof message === 'boolean') return String(message).trim();
  if (typeof message === 'object') {
    const candidate =
      message.message ??
      message.text ??
      message.label ??
      message.toString?.() ??
      '';
    return typeof candidate === 'string' ? candidate.trim() : '';
  }
  return '';
}

function normalizeResolvedMessage(variant, message) {
  const normalized = normalizeFeedbackMessage(message);
  const lower = normalized.toLowerCase();

  if (normalized) {
    if (variant === 'success') {
      if (
        lower.includes('meal saved') ||
        lower.includes('logged to today') ||
        (!lower.includes('unable to log') && lower.includes('logged'))
      ) {
        return 'Food logged';
      }

      if (
        lower.includes('adjustment updated') ||
        lower.includes('adjustment added')
      ) {
        return 'Adjustment saved';
      }

      if (lower.includes('adjustment removed')) {
        return 'Adjustment deleted';
      }

      if (
        lower.includes('food entry removed') ||
        lower.includes('entry removed')
      ) {
        return 'Entry deleted';
      }

      if (lower.includes('template removed')) {
        return 'Template deleted';
      }

      if (
        lower.includes('template updated and logged') ||
        lower.includes('template saved and logged')
      ) {
        return 'Template saved and logged';
      }

      if (
        lower.includes('template updated') ||
        lower.includes('template saved')
      ) {
        return 'Template saved';
      }

      if (
        lower.includes('recurring setup saved') ||
        lower.includes('recurring setup disabled')
      ) {
        return 'Auto-log updated';
      }

      if (
        lower.includes('profile') ||
        lower.includes('targets updated') ||
        lower.includes('setup right')
      ) {
        return 'Changes saved';
      }
    }

    if (variant === 'error') {
      if (lower.includes('remove') || lower.includes('delete')) {
        return 'Delete failed';
      }

      if (lower.includes('log')) {
        return 'Log failed';
      }

      if (lower.includes('recurring')) {
        return 'Auto-log update failed';
      }

      if (
        lower.includes('save') ||
        lower.includes('update') ||
        lower.includes('profile') ||
        lower.includes('target')
      ) {
        return 'Save failed';
      }

      return 'Action failed';
    }

    if (variant === 'info' && lower.includes('template saving is capped')) {
      return 'Upgrade to save templates';
    }

    return normalized;
  }

  if (variant === 'success') return 'Done';
  if (variant === 'error') return 'Something went wrong';
  return '';
}

const initialFeedbackState = {
  loading: { open: false, message: '' },
  toast: { open: false, variant: 'info', message: '', duration: 2200, id: 0 },
};

function resolveMoreContextForTab(tab, currentMoreContextScreen) {
  if (tab !== 'more') return null;
  return currentMoreContextScreen;
}

export const useUiStore = create((set) => ({
  activeTab: 'dashboard',
  moreContextScreen: null,
  publicScreen: null,
  theme: getInitialTheme(),
  dashboardLogExpanded: getInitialDashboardLogExpanded(),
  dashboardHighlightWidgets: getInitialDashboardHighlightWidgets(),
  dashboardHeroWidgets: getInitialDashboardHeroWidgets(),
  feedback: initialFeedbackState,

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

  setDashboardHighlightWidgets: (widgetIds) => {
    const nextWidgetIds = sanitizeActiveHighlightWidgetIds(widgetIds);
    writeStoredValue('dashboard-highlight-widgets', JSON.stringify(nextWidgetIds));

    set((state) => {
      const currentSerialized = JSON.stringify(state.dashboardHighlightWidgets);
      const nextSerialized = JSON.stringify(nextWidgetIds);

      if (currentSerialized === nextSerialized) {
        return state;
      }

      // Fire-and-forget Firestore sync for reorder changes
      syncUserPreferences({
        heroWidgets: state.dashboardHeroWidgets,
        highlightWidgets: nextWidgetIds,
      });

      return { dashboardHighlightWidgets: nextWidgetIds };
    });
  },

  toggleDashboardHighlightWidget: (widgetId) =>
    set((state) => {
      const currentIds = sanitizeActiveHighlightWidgetIds(
        state.dashboardHighlightWidgets
      );
      const nextIds = currentIds.includes(widgetId)
        ? currentIds.length <= 1
          ? currentIds
          : currentIds.filter((id) => id !== widgetId)
        : sanitizeActiveHighlightWidgetIds([...currentIds, widgetId]);

      writeStoredValue('dashboard-highlight-widgets', JSON.stringify(nextIds));

      if (JSON.stringify(currentIds) === JSON.stringify(nextIds)) {
        return state;
      }

      // Fire-and-forget Firestore sync
      syncUserPreferences({
        heroWidgets: state.dashboardHeroWidgets,
        highlightWidgets: nextIds,
      });

      return { dashboardHighlightWidgets: nextIds };
    }),

  // ─── Hero widgets ────────────────────────────────────────────────────────

  setDashboardHeroWidgets: (widgetIds) => {
    const nextWidgetIds = sanitizeActiveHeroWidgetIds(widgetIds);
    writeStoredValue(HERO_STORAGE_KEY, JSON.stringify(nextWidgetIds));

    set((state) => {
      const currentSerialized = JSON.stringify(state.dashboardHeroWidgets);
      const nextSerialized = JSON.stringify(nextWidgetIds);

      if (currentSerialized === nextSerialized) {
        return state;
      }

      return { dashboardHeroWidgets: nextWidgetIds };
    });
  },

  toggleDashboardHeroWidget: (widgetId) =>
    set((state) => {
      const currentIds = sanitizeActiveHeroWidgetIds(state.dashboardHeroWidgets);

      // Calories is pinned — cannot be toggled off
      if (widgetId === 'calories') return state;

      const nextIds = currentIds.includes(widgetId)
        ? currentIds.filter((id) => id !== widgetId)
        : sanitizeActiveHeroWidgetIds([...currentIds, widgetId]);

      writeStoredValue(HERO_STORAGE_KEY, JSON.stringify(nextIds));

      if (JSON.stringify(currentIds) === JSON.stringify(nextIds)) {
        return state;
      }

      // Fire-and-forget Firestore sync — keeps widgets in sync across devices
      const highlightIds = state.dashboardHighlightWidgets;
      syncUserPreferences({
        heroWidgets: nextIds,
        highlightWidgets: highlightIds,
      });

      return { dashboardHeroWidgets: nextIds };
    }),

  // ─── Hydrate from Firestore preferences (called once after bootstrap) ─────
  //
  // Only applied when Firestore has non-empty arrays saved — this means the user
  // has previously customised their widgets on another device. If Firestore returns
  // null (new user, or preferences never saved), localStorage values are kept as-is.

  hydrateFromPreferences: (preferences) => {
    if (!preferences) return;

    set((state) => {
      let next = {};

      const firestoreHeroWidgets = preferences.heroWidgets;
      if (Array.isArray(firestoreHeroWidgets) && firestoreHeroWidgets.length > 0) {
        const sanitized = sanitizeActiveHeroWidgetIds(firestoreHeroWidgets);
        const currentSerialized = JSON.stringify(state.dashboardHeroWidgets);
        if (JSON.stringify(sanitized) !== currentSerialized) {
          writeStoredValue(HERO_STORAGE_KEY, JSON.stringify(sanitized));
          next.dashboardHeroWidgets = sanitized;
        }
      }

      const firestoreHighlightWidgets = preferences.highlightWidgets;
      if (Array.isArray(firestoreHighlightWidgets) && firestoreHighlightWidgets.length > 0) {
        const sanitized = sanitizeActiveHighlightWidgetIds(firestoreHighlightWidgets);
        const currentSerialized = JSON.stringify(state.dashboardHighlightWidgets);
        if (JSON.stringify(sanitized) !== currentSerialized) {
          writeStoredValue('dashboard-highlight-widgets', JSON.stringify(sanitized));
          next.dashboardHighlightWidgets = sanitized;
        }
      }

      if (Object.keys(next).length === 0) return state;
      return next;
    });
  },

  // ─── Theme ───────────────────────────────────────────────────────────────

  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      writeStoredValue('theme', nextTheme);
      return { theme: nextTheme };
    }),

  // ─── Feedback ────────────────────────────────────────────────────────────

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
      const nextDashboardHighlightWidgets = getInitialDashboardHighlightWidgets();
      const nextDashboardHeroWidgets = getInitialDashboardHeroWidgets();

      if (
        state.activeTab === 'dashboard' &&
        state.moreContextScreen == null &&
        state.publicScreen == null &&
        state.dashboardLogExpanded === nextDashboardLogExpanded &&
        JSON.stringify(state.dashboardHighlightWidgets) === JSON.stringify(nextDashboardHighlightWidgets) &&
        JSON.stringify(state.dashboardHeroWidgets) === JSON.stringify(nextDashboardHeroWidgets) &&
        state.feedback.loading.open === false &&
        state.feedback.loading.message === '' &&
        state.feedback.toast.open === false &&
        state.feedback.toast.message === ''
      ) {
        return state;
      }

      return {
        activeTab: 'dashboard',
        moreContextScreen: null,
        publicScreen: null,
        dashboardLogExpanded: nextDashboardLogExpanded,
        dashboardHighlightWidgets: nextDashboardHighlightWidgets,
        dashboardHeroWidgets: nextDashboardHeroWidgets,
        feedback: initialFeedbackState,
      };
    }),
}));

export function resetUiStoreToSafeState() {
  useUiStore.getState().resetUi();
}
