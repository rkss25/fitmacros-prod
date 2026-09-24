import { getDevicePreferenceStorage } from '../platform/storage/devicePreferences';
import { safeReadStoredValue, safeWriteStoredValue } from '../lib/runtime/storageGuards';
import { isValidAccent, isValidTheme } from '../lib/runtime/stateValidation';


function createFeedbackToastMasterEntry(message, options = {}) {
  return Object.freeze({
    variant: 'info',
    message,
    duration: 2200,
    dismissible: false,
    persistent: false,
    actionLabel: '',
    actionAriaLabel: '',
    ...options,
  });
}

export const feedbackToastMaster = Object.freeze({
  mealDetailsRequired: createFeedbackToastMasterEntry('Complete the required meal details.', { variant: 'error' }),
  mealDetailsInvalid: createFeedbackToastMasterEntry('Check the meal details.', { variant: 'error' }),
  foodLogged: createFeedbackToastMasterEntry('Food logged.', { variant: 'success' }),
  mealSaved: createFeedbackToastMasterEntry('Meal saved.', { variant: 'success' }),
  mealSavedAndLogged: createFeedbackToastMasterEntry('Meal saved and logged.', { variant: 'success' }),
  mealSaveFailed: createFeedbackToastMasterEntry('Couldn’t save meal.', { variant: 'error' }),
  mealLogFailed: createFeedbackToastMasterEntry('Couldn’t log meal.', { variant: 'error' }),
  templateSaved: createFeedbackToastMasterEntry('Template saved.', { variant: 'success' }),
  templateUpdated: createFeedbackToastMasterEntry('Template updated.', { variant: 'success' }),
  templateDeleted: createFeedbackToastMasterEntry('Template deleted.', { variant: 'success' }),
  templateSavedAndLogged: createFeedbackToastMasterEntry('Template saved and logged.', { variant: 'success' }),
  templateSaveFailed: createFeedbackToastMasterEntry('Couldn’t save template.', { variant: 'error' }),
  templateDeleteFailed: createFeedbackToastMasterEntry('Couldn’t delete template.', { variant: 'error' }),
  favoriteAdded: createFeedbackToastMasterEntry('Added to favorites.', { variant: 'success' }),
  favoriteRemoved: createFeedbackToastMasterEntry('Removed from favorites.', { variant: 'success' }),
  favoriteUpdateFailed: createFeedbackToastMasterEntry('Couldn’t update favorite.', { variant: 'error' }),
  recurringSetupSaved: createFeedbackToastMasterEntry('Auto-log updated.', { variant: 'success' }),
  recurringSetupDisabled: createFeedbackToastMasterEntry('Auto-log disabled.', { variant: 'success' }),
  recurringSetupSaveFailed: createFeedbackToastMasterEntry('Couldn’t save auto-log setup.', { variant: 'error' }),
  connectionUnstable: createFeedbackToastMasterEntry('The connection is unstable.', { variant: 'warning' }),
  offline: createFeedbackToastMasterEntry('You are currently offline.', { variant: 'warning', persistent: true, dismissible: true }),
  updateAvailable: createFeedbackToastMasterEntry('A newer version is available.', { variant: 'warning', persistent: true, dismissible: true, actionLabel: 'Reload', actionAriaLabel: 'Reload fitmacros to use the latest version' }),
  deleteFailed: createFeedbackToastMasterEntry('Delete failed.', { variant: 'error' }),
  logFailed: createFeedbackToastMasterEntry('Log failed.', { variant: 'error' }),
  saveFailed: createFeedbackToastMasterEntry('Save failed.', { variant: 'error' }),
  actionFailed: createFeedbackToastMasterEntry('Action failed.', { variant: 'error' }),
  unexpectedError: createFeedbackToastMasterEntry('Something went wrong.', { variant: 'error' }),
  done: createFeedbackToastMasterEntry('Done.', { variant: 'success' }),
  upgradeToSaveTemplates: createFeedbackToastMasterEntry('Upgrade to save templates.', { variant: 'info' }),
  checkoutFailed: createFeedbackToastMasterEntry('Couldn’t open checkout.', { variant: 'error' }),
  checkoutCancelled: createFeedbackToastMasterEntry('Checkout cancelled.'),
  premiumUpgradeSyncing: createFeedbackToastMasterEntry('Activating Premium…'),
  premiumUpgradeActivated: createFeedbackToastMasterEntry('Premium activated.', { variant: 'success' }),
  premiumUpgradeDelayed: createFeedbackToastMasterEntry('Premium is still syncing.', { variant: 'warning' }),
  premiumUpgradeVerifyFailed: createFeedbackToastMasterEntry('Couldn’t verify Premium.', { variant: 'error' }),
  subscriptionSettingsFailed: createFeedbackToastMasterEntry('Couldn’t open subscription settings.', { variant: 'error' }),
  profilePhotoSaveFailed: createFeedbackToastMasterEntry('Couldn’t save profile photo.', { variant: 'error' }),
  profilePhotoRemoveFailed: createFeedbackToastMasterEntry('Couldn’t remove profile photo.', { variant: 'error' }),
  profileSaveFailed: createFeedbackToastMasterEntry('Couldn’t save profile.', { variant: 'error' }),
  profileAlreadyUpdated: createFeedbackToastMasterEntry('Profile already up to date.'),
  profileReady: createFeedbackToastMasterEntry('Profile setup complete.', { variant: 'success' }),
  profileSaved: createFeedbackToastMasterEntry('Profile saved.', { variant: 'success' }),
  targetSaveFailed: createFeedbackToastMasterEntry('Couldn’t save daily targets.', { variant: 'error' }),
  onboardingSaveFailed: createFeedbackToastMasterEntry('Couldn’t save onboarding.', { variant: 'error' }),
  onboardingFinishFailed: createFeedbackToastMasterEntry('Couldn’t finish onboarding.', { variant: 'error' }),
  onboardingReady: createFeedbackToastMasterEntry('Your starting system is ready.', { variant: 'success' }),
  adjustmentLoading: createFeedbackToastMasterEntry('Still loading this day.', { variant: 'warning' }),
  adjustmentSaved: createFeedbackToastMasterEntry('Adjustment saved.', { variant: 'success' }),
  adjustmentDeleted: createFeedbackToastMasterEntry('Adjustment deleted.', { variant: 'success' }),
  adjustmentDeleteFailed: createFeedbackToastMasterEntry('Couldn’t delete adjustment.', { variant: 'error' }),
  entryDeleted: createFeedbackToastMasterEntry('Entry deleted.', { variant: 'success' }),
  entryDeleteFailed: createFeedbackToastMasterEntry('Couldn’t delete entry.', { variant: 'error' }),
});


const FEEDBACK_MESSAGE_ALIASES = new Map([
  ['complete the meal name, calories, protein, carbs, and fats before saving this template.', feedbackToastMaster.mealDetailsRequired.message],
  ['unable to save this template right now. please try again.', feedbackToastMaster.templateSaveFailed.message],
  ['unable to remove this template right now. please try again.', feedbackToastMaster.templateDeleteFailed.message],
  ['unable to update this favorite right now. please try again.', feedbackToastMaster.favoriteUpdateFailed.message],
  ['unable to save recurring setup right now. please try again.', feedbackToastMaster.recurringSetupSaveFailed.message],
  ['connection is unstable. we’ll keep trying.', feedbackToastMaster.connectionUnstable.message],
  ['connection is unstable. we will keep trying.', feedbackToastMaster.connectionUnstable.message],
  ['the connection is unstable.', feedbackToastMaster.connectionUnstable.message],
  ['you are offline. we’ll keep trying.', feedbackToastMaster.offline.message],
  ['you are offline. we will keep trying.', feedbackToastMaster.offline.message],
  ['you are offline. your action will continue when the connection returns.', feedbackToastMaster.offline.message],
  ['you are offline. live changes need connection.', feedbackToastMaster.offline.message],
  ['you’re offline. live changes need connection.', feedbackToastMaster.offline.message],
  ['you are offline.', feedbackToastMaster.offline.message],
  ['a newer version is available.', feedbackToastMaster.updateAvailable.message],
  ['favorite update failed.', feedbackToastMaster.favoriteUpdateFailed.message],
  ['added to favorites', feedbackToastMaster.favoriteAdded.message],
  ['added to favorites.', feedbackToastMaster.favoriteAdded.message],
  ['removed from favorites', feedbackToastMaster.favoriteRemoved.message],
  ['removed from favorites.', feedbackToastMaster.favoriteRemoved.message],
  ['template saving is capped on the free plan.', feedbackToastMaster.upgradeToSaveTemplates.message],
  ['recurring setup saved. fitmacros will include this meal in auto-log whenever the saved schedule is due.', feedbackToastMaster.recurringSetupSaved.message],
  ['recurring setup disabled for this template.', feedbackToastMaster.recurringSetupDisabled.message],
  ['unable to save this meal right now.', feedbackToastMaster.mealSaveFailed.message],
  ['unable to save this meal as a template right now.', feedbackToastMaster.templateSaveFailed.message],
  ['unable to save your meal changes right now. please try again.', feedbackToastMaster.templateSaveFailed.message],
  ['unable to remove this meal right now. please try again.', feedbackToastMaster.templateDeleteFailed.message],
  ['your setup reference could not be saved. please try again.', feedbackToastMaster.onboardingSaveFailed.message],
  ['profile could not be saved.', feedbackToastMaster.profileSaveFailed.message],
  ['macro target could not be saved.', feedbackToastMaster.targetSaveFailed.message],
  ['onboarding could not be completed.', feedbackToastMaster.onboardingFinishFailed.message],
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
    storage: getDevicePreferenceStorage(),
    fallback: '',
    context: {
      storeName: 'uiStore',
    },
    ...options,
  });
}

function writeStoredValue(key, value) {
  return safeWriteStoredValue(key, value, {
    storage: getDevicePreferenceStorage(),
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
        return feedbackToastMaster.foodLogged.message;
      }

      if (
        lower.includes('adjustment updated') ||
        lower.includes('adjustment added')
      ) {
        return feedbackToastMaster.adjustmentSaved.message;
      }

      if (lower.includes('adjustment removed')) {
        return feedbackToastMaster.adjustmentDeleted.message;
      }

      if (
        lower.includes('food entry removed') ||
        lower.includes('entry removed')
      ) {
        return feedbackToastMaster.entryDeleted.message;
      }

      if (lower.includes('template removed')) {
        return feedbackToastMaster.templateDeleted.message;
      }

      if (
        lower.includes('template updated and logged') ||
        lower.includes('template saved and logged')
      ) {
        return feedbackToastMaster.templateSavedAndLogged.message;
      }

      if (
        lower.includes('template updated') ||
        lower.includes('template saved')
      ) {
        return feedbackToastMaster.templateSaved.message;
      }

      if (
        lower.includes('recurring setup saved') ||
        lower.includes('recurring setup disabled')
      ) {
        return feedbackToastMaster.recurringSetupSaved.message;
      }

      if (
        lower.includes('profile') ||
        lower.includes('targets updated') ||
        lower.includes('setup right')
      ) {
        return feedbackToastMaster.profileSaved.message;
      }
    }

    if (variant === 'error') {
      if (
        lower.includes('complete the required meal details') ||
        lower.includes('check the meal details')
      ) {
        return normalized;
      }

      if (lower.includes('checkout') || lower.includes('subscription settings')) {
        return normalized;
      }

      if (lower.includes('food photo') || lower.includes('photo')) {
        return normalized;
      }

      if (lower.includes('remove') || lower.includes('delete')) {
        return feedbackToastMaster.deleteFailed.message;
      }

      if (lower.includes('log')) {
        return feedbackToastMaster.logFailed.message;
      }

      if (lower.includes('recurring')) {
        return feedbackToastMaster.recurringSetupSaveFailed.message;
      }

      if (
        lower.includes('save') ||
        lower.includes('update') ||
        lower.includes('profile') ||
        lower.includes('target')
      ) {
        return feedbackToastMaster.saveFailed.message;
      }

      return feedbackToastMaster.actionFailed.message;
    }

    if (variant === 'info' && lower.includes('template saving is capped')) {
      return feedbackToastMaster.upgradeToSaveTemplates.message;
    }

    return normalized;
  }

  if (variant === 'success') return feedbackToastMaster.done.message;
  if (variant === 'error') return feedbackToastMaster.unexpectedError.message;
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
    activeTabTransitionDirection: 'neutral',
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
