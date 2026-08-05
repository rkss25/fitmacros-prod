import { buildStorageKey } from '../../features/profile/onboarding/utils';
import { publishObservabilityRecord } from '../observability/transport';
import { resetRuntimeStoreToSafeState } from '../../stores/runtimeStore';
import {
  normalizeRecoveryReasonCode,
  recoveryReasonCodes,
} from './recoveryReasonCodes';
import { resetDeploymentUpdateRetryTracking } from './deploymentUpdateRecovery';

const RECOVERY_SESSION_STORAGE_KEY = 'fitmacros.runtimeRecoveryState';
const MAX_RECOVERY_ATTEMPTS_BEFORE_ESCALATION = 3;

const SAFE_LOCAL_STORAGE_KEYS = Object.freeze([
  'theme',
  'dashboard-log-expanded',
  'fitmacros-onboarding-draft-v1',
  'fitmacros.quickLog.recentExpanded',
  'fitmacros.quickLog.templatesExpanded',
  'fitmacros.history.resultsExpanded',
  'fitmacros.history.expandedDayId',
  'fitmacros.templateManagementUsage',
]);

function canUseStorage(storage) {
  return Boolean(storage && typeof storage.getItem === 'function');
}

function getSessionStorage(storage = typeof window !== 'undefined' ? window.sessionStorage : null) {
  return canUseStorage(storage) ? storage : null;
}

function getLocalStorage(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  return canUseStorage(storage) ? storage : null;
}

function readRecoveryState(storage = getSessionStorage()) {
  if (!storage) {
    return {
      attemptsByReason: {},
      lastReasonCode: '',
      updatedAt: '',
    };
  }

  try {
    const raw = storage.getItem(RECOVERY_SESSION_STORAGE_KEY);

    if (!raw) {
      return {
        attemptsByReason: {},
        lastReasonCode: '',
        updatedAt: '',
      };
    }

    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        attemptsByReason: {},
        lastReasonCode: '',
        updatedAt: '',
      };
    }

    return {
      attemptsByReason:
        parsed.attemptsByReason && typeof parsed.attemptsByReason === 'object'
          ? parsed.attemptsByReason
          : {},
      lastReasonCode: String(parsed.lastReasonCode || ''),
      updatedAt: String(parsed.updatedAt || ''),
    };
  } catch {
    return {
      attemptsByReason: {},
      lastReasonCode: '',
      updatedAt: '',
    };
  }
}

function writeRecoveryState(nextState, storage = getSessionStorage()) {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(RECOVERY_SESSION_STORAGE_KEY, JSON.stringify(nextState));
    return true;
  } catch {
    return false;
  }
}

function removeRecoveryState(storage = getSessionStorage()) {
  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(RECOVERY_SESSION_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}


export function getRecoveryAttemptCount(reasonCode, options = {}) {
  const normalizedReasonCode = normalizeRecoveryReasonCode(reasonCode);
  const state = readRecoveryState(options.storage);
  const count = Number(state.attemptsByReason?.[normalizedReasonCode] || 0);
  return Number.isFinite(count) && count > 0 ? count : 0;
}

export function registerRecoveryFailure(reasonCode, options = {}) {
  const normalizedReasonCode = normalizeRecoveryReasonCode(reasonCode);
  const state = readRecoveryState(options.storage);
  const nextCount = getRecoveryAttemptCount(normalizedReasonCode, options) + 1;
  const nextState = {
    attemptsByReason: {
      ...state.attemptsByReason,
      [normalizedReasonCode]: nextCount,
    },
    lastReasonCode: normalizedReasonCode,
    updatedAt: new Date().toISOString(),
  };

  writeRecoveryState(nextState, options.storage);
  return nextCount;
}

export function resetRecoveryTracking(options = {}) {
  removeRecoveryState(options.storage);
  resetDeploymentUpdateRetryTracking({ storage: options.storage });
}

export function getRecoveryEscalationMeta(reasonCode, options = {}) {
  const attempts = getRecoveryAttemptCount(reasonCode, options);
  return {
    attempts,
    escalated: attempts >= MAX_RECOVERY_ATTEMPTS_BEFORE_ESCALATION,
  };
}

export function logRecoveryEvent(action, details = {}) {
  return publishObservabilityRecord(
    'runtime_recovery',
    {
      action: String(action || 'unknown').trim() || 'unknown',
      ...details,
      occurredAt: new Date().toISOString(),
    },
    {
      area: 'runtime_recovery',
      action: String(action || 'unknown').trim() || 'unknown',
      reasonCode: normalizeRecoveryReasonCode(details.reasonCode),
    }
  );
}

export function buildRecoveryIssue({
  title,
  description,
  source,
  reasonCode,
  options = {},
}) {
  const normalizedReasonCode = normalizeRecoveryReasonCode(reasonCode);
  const attempts = registerRecoveryFailure(normalizedReasonCode, options);
  const escalated = attempts >= MAX_RECOVERY_ATTEMPTS_BEFORE_ESCALATION;

  logRecoveryEvent('blocking_issue_registered', {
    reasonCode: normalizedReasonCode,
    source: String(source || 'runtime').trim() || 'runtime',
    attempts,
    escalated,
  });

  return {
    title,
    description: escalated
      ? `${String(description || '').trim()} Safe recovery options are shown below because the app has already failed multiple times in this tab.`
      : description,
    source,
    reasonCode: normalizedReasonCode,
    recoveryAttempts: attempts,
    recoveryEscalated: escalated,
  };
}

export function getSafeRecoveryStorageKeys({ userId = '' } = {}) {
  const keys = [...SAFE_LOCAL_STORAGE_KEYS];

  if (userId) {
    keys.push(buildStorageKey(userId));
  }

  return keys;
}

export function clearApprovedPersistedState({ userId = '', storage } = {}) {
  const targetStorage = getLocalStorage(storage);
  const clearedKeys = [];

  if (!targetStorage) {
    return {
      clearedKeys,
    };
  }

  getSafeRecoveryStorageKeys({ userId }).forEach((key) => {
    try {
      targetStorage.removeItem(key);
      clearedKeys.push(key);
    } catch {
      // Ignore per-key cleanup failure so one bad key does not block the rest.
    }
  });

  return {
    clearedKeys,
  };
}

async function loadRecoveryResetters() {
  const [
    { resetUiStoreToSafeState },
    { resetOnboardingStoreToSafeState },
    { useBrainMemoryStore },
    { useBrainStrategyLifecycleStore },
    { useBrainStrategyProgressStore },
  ] = await Promise.all([
    import('../../stores/uiStore'),
    import('../../stores/onboardingStore'),
    import('../../stores/brainMemoryStore'),
    import('../../stores/brainStrategyLifecycleStore'),
    import('../../stores/brainStrategyProgressStore'),
  ]);

  return {
    resetUiStoreToSafeState,
    resetOnboardingStoreToSafeState,
    clearBrainMemory: useBrainMemoryStore.getState().clearBrainMemory,
    clearBrainStrategyLifecycle: useBrainStrategyLifecycleStore
      .getState()
      .clearBrainStrategyLifecycle,
    clearBrainStrategyProgress: useBrainStrategyProgressStore
      .getState()
      .clearBrainStrategyProgress,
  };
}

export async function executeSafeLocalRecoveryReset({ userId = '' } = {}) {
  const { clearedKeys } = clearApprovedPersistedState({ userId });
  const {
    resetUiStoreToSafeState,
    resetOnboardingStoreToSafeState,
    clearBrainMemory,
    clearBrainStrategyLifecycle,
    clearBrainStrategyProgress,
  } = await loadRecoveryResetters();

  resetUiStoreToSafeState();
  resetOnboardingStoreToSafeState();
  clearBrainMemory();
  clearBrainStrategyLifecycle();
  clearBrainStrategyProgress();
  resetRuntimeStoreToSafeState();
  resetRecoveryTracking();

  logRecoveryEvent('recovery_reset_executed', {
    reasonCode: recoveryReasonCodes.recoveryResetExecuted,
    userId: userId || null,
    clearedKeys,
  });

  return {
    clearedKeys,
  };
}

export function markRecoveryRetryRequested(reasonCode) {
  logRecoveryEvent('recovery_retry_requested', {
    reasonCode: normalizeRecoveryReasonCode(reasonCode),
    attempts: getRecoveryAttemptCount(reasonCode),
  });
}

export function markRecoveryReloadRequested(reasonCode) {
  logRecoveryEvent('recovery_reload_requested', {
    reasonCode: normalizeRecoveryReasonCode(reasonCode),
    attempts: getRecoveryAttemptCount(reasonCode),
  });
}

export function markRecoveryResolved(details = {}) {
  resetRecoveryTracking();
  logRecoveryEvent('recovery_resolved', details);
}

export function getRecoverySessionStorageKey() {
  return RECOVERY_SESSION_STORAGE_KEY;
}
