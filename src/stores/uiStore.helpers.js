import { safeReadStoredValue, safeWriteStoredValue } from '../lib/runtime/storageGuards';
import { isValidAccent, isValidTheme } from '../lib/runtime/stateValidation';


export const feedbackMessages = Object.freeze({
  mealDetailsRequired: 'Complete the required meal details.',
  mealDetailsInvalid: 'Check the meal details.',
  mealSaved: 'Meal saved.',
  mealSaveFailed: 'Couldn’t save meal.',
  mealLogFailed: 'Couldn’t log meal.',
  templateSaved: 'Template saved.',
  templateUpdated: 'Template updated.',
  templateDeleted: 'Template deleted.',
  templateSaveFailed: 'Couldn’t save template.',
  templateDeleteFailed: 'Couldn’t delete template.',
  favoriteUpdateFailed: 'Couldn’t update favorite.',
  recurringSetupSaveFailed: 'Couldn’t save auto-log setup.',
  connectionUnstable: 'The connection is unstable.',
});

const FEEDBACK_MESSAGE_ALIASES = new Map([
  ['complete the meal name, calories, protein, carbs, and fats before saving this template.', feedbackMessages.mealDetailsRequired],
  ['unable to save this template right now. please try again.', feedbackMessages.templateSaveFailed],
  ['unable to remove this template right now. please try again.', feedbackMessages.templateDeleteFailed],
  ['unable to update this favorite right now. please try again.', feedbackMessages.favoriteUpdateFailed],
  ['unable to save recurring setup right now. please try again.', feedbackMessages.recurringSetupSaveFailed],
  ['connection is unstable. we’ll keep trying.', feedbackMessages.connectionUnstable],
  ['connection is unstable. we will keep trying.', feedbackMessages.connectionUnstable],
  ['the connection is unstable.', feedbackMessages.connectionUnstable],
  ['you are offline. we’ll keep trying.', 'You are offline.'],
  ['you are offline. we will keep trying.', 'You are offline.'],
  ['unable to save this meal right now.', feedbackMessages.mealSaveFailed],
  ['unable to save this meal as a template right now.', feedbackMessages.templateSaveFailed],
]);

export function resolveFeedbackMessage(message, fallback = '') {
  const normalized = String(message ?? '').trim();
  if (!normalized) return fallback;
  return FEEDBACK_MESSAGE_ALIASES.get(normalized.toLowerCase()) || normalized;
}


const DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS = Object.freeze([
  'calories-progress',
  'protein-progress',
  'carbs-progress',
  'fat-progress',
  'macro-split',
]);
const DASHBOARD_HIGHLIGHT_WIDGET_LIMIT = 8;
const VALID_HIGHLIGHT_WIDGET_IDS = new Set(DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS);

const HERO_WIDGET_IDS = Object.freeze({
  CALORIES: 'calories',
  MACRO_ADHERENCE: 'macro_adherence',
  CALORIE_HISTORY: 'calorie_history',
  MACRO_TREND: 'macro_trend',
});
const DEFAULT_ACTIVE_HERO_WIDGET_IDS = Object.freeze([HERO_WIDGET_IDS.CALORIES]);
const HERO_STORAGE_KEY = 'dashboard-hero-widgets';
const MAX_HERO_WIDGETS = 4;
const VALID_HERO_WIDGET_IDS = new Set([
  HERO_WIDGET_IDS.CALORIES,
  HERO_WIDGET_IDS.MACRO_ADHERENCE,
  HERO_WIDGET_IDS.CALORIE_HISTORY,
  HERO_WIDGET_IDS.MACRO_TREND,
]);

export function sanitizeActiveHighlightWidgetIds(ids) {
  const rawIds = Array.isArray(ids) ? ids : DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS;
  const uniqueIds = [];

  for (const id of rawIds) {
    if (!VALID_HIGHLIGHT_WIDGET_IDS.has(id)) continue;
    if (uniqueIds.includes(id)) continue;
    uniqueIds.push(id);
    if (uniqueIds.length >= DASHBOARD_HIGHLIGHT_WIDGET_LIMIT) break;
  }

  return uniqueIds.length ? uniqueIds : [...DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS];
}

export function sanitizeActiveHeroWidgetIds(ids) {
  const rawIds = Array.isArray(ids) ? ids : [...DEFAULT_ACTIVE_HERO_WIDGET_IDS];
  const uniqueIds = [HERO_WIDGET_IDS.CALORIES];

  for (const id of rawIds) {
    if (id == HERO_WIDGET_IDS.CALORIES) continue;
    if (!VALID_HERO_WIDGET_IDS.has(id)) continue;
    if (uniqueIds.includes(id)) continue;
    uniqueIds.push(id);
    if (uniqueIds.length >= MAX_HERO_WIDGETS) break;
  }

  return uniqueIds;
}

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

export function getInitialTheme() {
  return readStoredValue('theme', {
    fallback: 'dark',
    validate: isValidTheme,
  });
}

export function getInitialAccent() {
  const storedAccent = readStoredValue('accent', {
    fallback: 'green',
    validate: (value) => isValidAccent(value) || value === 'violet' || value === 'coral',
  });

  return storedAccent === 'violet' || storedAccent === 'coral' ? 'pink' : storedAccent;
}

export function getInitialDashboardLogExpanded() {
  const stored = readStoredValue('dashboard-log-expanded');
  if (stored === 'false') return false;
  return true;
}

export function getInitialDashboardHighlightWidgets() {
  const stored = readStoredValue('dashboard-highlight-widgets', {
    fallback: '[]',
  });

  try {
    const parsed = JSON.parse(stored || '[]');
    return sanitizeActiveHighlightWidgetIds(parsed);
  } catch {
    return [...DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS];
  }
}

export function getInitialDashboardHeroWidgets() {
  const stored = readStoredValue(HERO_STORAGE_KEY, {
    fallback: '[]',
  });

  try {
    const parsed = JSON.parse(stored || '[]');
    return sanitizeActiveHeroWidgetIds(parsed);
  } catch {
    return [...DEFAULT_ACTIVE_HERO_WIDGET_IDS];
  }
}

export async function persistUserPreferences(uid, preferences) {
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

export async function getCurrentAuthUserId() {
  try {
    const { useAuthStore } = await import('./authStore');
    return useAuthStore.getState().user?.uid || null;
  } catch {
    return null;
  }
}

export function syncUserPreferences(preferences) {
  void (async () => {
    const uid = await getCurrentAuthUserId();

    if (!uid) {
      return;
    }

    await persistUserPreferences(uid, preferences);
  })();
}

export function normalizeFeedbackMessage(message) {
  if (message == null) return '';
  if (typeof message === 'string') return resolveFeedbackMessage(message);
  if (typeof message === 'number' || typeof message === 'boolean') return String(message).trim();
  if (typeof message === 'object') {
    const candidate =
      message.message ??
      message.text ??
      message.label ??
      message.toString?.() ??
      '';
    return typeof candidate === 'string' ? resolveFeedbackMessage(candidate) : '';
  }
  return '';
}

export function normalizeResolvedMessage(variant, message) {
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
      if (
        lower.includes('complete the required meal details') ||
        lower.includes('check the meal details')
      ) {
        return normalized;
      }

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

export const initialFeedbackState = {
  loading: { open: false, message: '' },
  toast: {
    open: false,
    variant: 'info',
    message: '',
    duration: 2200,
    id: 0,
    dismissible: false,
    persistent: false,
    actionLabel: '',
    actionAriaLabel: '',
    onAction: null,
    onDismiss: null,
  },
};

export function resolveMoreContextForTab(tab, currentMoreContextScreen) {
  if (tab !== 'more') return null;
  return currentMoreContextScreen;
}

export function buildInitialUiState() {
  return {
    activeTab: 'dashboard',
    moreContextScreen: null,
    moreReturnTab: null,
    moreOverlayOpen: false,
    publicScreen: null,
    theme: getInitialTheme(),
    accent: getInitialAccent(),
    dashboardLogExpanded: getInitialDashboardLogExpanded(),
    dashboardHighlightWidgets: getInitialDashboardHighlightWidgets(),
    dashboardHeroWidgets: getInitialDashboardHeroWidgets(),
    feedback: initialFeedbackState,
  };
}

export {
  HERO_STORAGE_KEY,
  writeStoredValue,
};
