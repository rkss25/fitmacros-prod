import { safeReadStoredValue, safeWriteStoredValue } from '../lib/runtime/storageGuards';
import { isValidAccent, isValidTheme } from '../lib/runtime/stateValidation';


export const feedbackMessages = Object.freeze({
  mealDetailsRequired: 'Complete the required meal details.',
  mealDetailsInvalid: 'Check the meal details.',
  foodLogged: 'Food logged.',
  mealSaved: 'Meal saved.',
  mealSavedAndLogged: 'Meal saved and logged.',
  mealSaveFailed: 'Couldn’t save meal.',
  mealLogFailed: 'Couldn’t log meal.',
  templateSaved: 'Template saved.',
  templateUpdated: 'Template updated.',
  templateDeleted: 'Template deleted.',
  templateSavedAndLogged: 'Template saved and logged.',
  templateSaveFailed: 'Couldn’t save template.',
  templateDeleteFailed: 'Couldn’t delete template.',
  favoriteAdded: 'Added to favorites.',
  favoriteRemoved: 'Removed from favorites.',
  favoriteUpdateFailed: 'Couldn’t update favorite.',
  recurringSetupSaved: 'Auto-log updated.',
  recurringSetupDisabled: 'Auto-log disabled.',
  recurringSetupSaveFailed: 'Couldn’t save auto-log setup.',
  connectionUnstable: 'The connection is unstable.',
  offline: 'You are offline.',
  updateAvailable: 'A newer version is available.',
  deleteFailed: 'Delete failed.',
  logFailed: 'Log failed.',
  saveFailed: 'Save failed.',
  actionFailed: 'Action failed.',
  unexpectedError: 'Something went wrong.',
  done: 'Done.',
  upgradeToSaveTemplates: 'Upgrade to save templates.',
  checkoutFailed: 'Couldn’t open checkout.',
  subscriptionSettingsFailed: 'Couldn’t open subscription settings.',
  profilePhotoSaveFailed: 'Couldn’t save profile photo.',
  profilePhotoRemoveFailed: 'Couldn’t remove profile photo.',
  profileSaveFailed: 'Couldn’t save profile.',
  profileAlreadyUpdated: 'Profile already up to date.',
  profileReady: 'Profile setup complete.',
  profileSaved: 'Profile saved.',
  targetSaveFailed: 'Couldn’t save daily targets.',
  onboardingSaveFailed: 'Couldn’t save onboarding.',
  onboardingFinishFailed: 'Couldn’t finish onboarding.',
  onboardingReady: 'Your starting system is ready.',
  adjustmentLoading: 'Still loading this day.',
  adjustmentSaved: 'Adjustment saved.',
  adjustmentDeleted: 'Adjustment deleted.',
  adjustmentDeleteFailed: 'Couldn’t delete adjustment.',
  entryDeleted: 'Entry deleted.',
  entryDeleteFailed: 'Couldn’t delete entry.',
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
  ['you are offline. we’ll keep trying.', feedbackMessages.offline],
  ['you are offline. we will keep trying.', feedbackMessages.offline],
  ['you are offline.', feedbackMessages.offline],
  ['a newer version is available.', feedbackMessages.updateAvailable],
  ['favorite update failed.', feedbackMessages.favoriteUpdateFailed],
  ['added to favorites', feedbackMessages.favoriteAdded],
  ['added to favorites.', feedbackMessages.favoriteAdded],
  ['removed from favorites', feedbackMessages.favoriteRemoved],
  ['removed from favorites.', feedbackMessages.favoriteRemoved],
  ['template saving is capped on the free plan.', feedbackMessages.upgradeToSaveTemplates],
  ['recurring setup saved. fitmacros will include this meal in auto-log whenever the saved schedule is due.', feedbackMessages.recurringSetupSaved],
  ['recurring setup disabled for this template.', feedbackMessages.recurringSetupDisabled],
  ['unable to save this meal right now.', feedbackMessages.mealSaveFailed],
  ['unable to save this meal as a template right now.', feedbackMessages.templateSaveFailed],
  ['unable to save your meal changes right now. please try again.', feedbackMessages.templateSaveFailed],
  ['unable to remove this meal right now. please try again.', feedbackMessages.templateDeleteFailed],
  ['your setup reference could not be saved. please try again.', feedbackMessages.onboardingSaveFailed],
  ['profile could not be saved.', feedbackMessages.profileSaveFailed],
  ['macro target could not be saved.', feedbackMessages.targetSaveFailed],
  ['onboarding could not be completed.', feedbackMessages.onboardingFinishFailed],
  ['sign in again before saving onboarding.', 'Sign in again.'],
]);

function formatFeedbackSentence(message) {
  const normalized = String(message ?? '').trim();
  if (!normalized) return '';
  if (/[.!?…]$/.test(normalized)) return normalized;
  return `${normalized}.`;
}

export function resolveFeedbackMessage(message, fallback = '') {
  const normalized = String(message ?? '').trim();
  if (!normalized) return formatFeedbackSentence(fallback);
  const aliasedMessage = FEEDBACK_MESSAGE_ALIASES.get(normalized.toLowerCase()) || normalized;
  return formatFeedbackSentence(aliasedMessage);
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
        return feedbackMessages.foodLogged;
      }

      if (
        lower.includes('adjustment updated') ||
        lower.includes('adjustment added')
      ) {
        return feedbackMessages.adjustmentSaved;
      }

      if (lower.includes('adjustment removed')) {
        return feedbackMessages.adjustmentDeleted;
      }

      if (
        lower.includes('food entry removed') ||
        lower.includes('entry removed')
      ) {
        return feedbackMessages.entryDeleted;
      }

      if (lower.includes('template removed')) {
        return feedbackMessages.templateDeleted;
      }

      if (
        lower.includes('template updated and logged') ||
        lower.includes('template saved and logged')
      ) {
        return feedbackMessages.templateSavedAndLogged;
      }

      if (
        lower.includes('template updated') ||
        lower.includes('template saved')
      ) {
        return feedbackMessages.templateSaved;
      }

      if (
        lower.includes('recurring setup saved') ||
        lower.includes('recurring setup disabled')
      ) {
        return feedbackMessages.recurringSetupSaved;
      }

      if (
        lower.includes('profile') ||
        lower.includes('targets updated') ||
        lower.includes('setup right')
      ) {
        return feedbackMessages.profileSaved;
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
        return feedbackMessages.deleteFailed;
      }

      if (lower.includes('log')) {
        return feedbackMessages.logFailed;
      }

      if (lower.includes('recurring')) {
        return feedbackMessages.recurringSetupSaveFailed;
      }

      if (
        lower.includes('save') ||
        lower.includes('update') ||
        lower.includes('profile') ||
        lower.includes('target')
      ) {
        return feedbackMessages.saveFailed;
      }

      return feedbackMessages.actionFailed;
    }

    if (variant === 'info' && lower.includes('template saving is capped')) {
      return feedbackMessages.upgradeToSaveTemplates;
    }

    return normalized;
  }

  if (variant === 'success') return feedbackMessages.done;
  if (variant === 'error') return feedbackMessages.unexpectedError;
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
