import { reportError } from '../observability/errorReporter';
import { logRecoveryEvent } from './recovery';
import { recoveryReasonCodes } from './recoveryReasonCodes';

function canUseStorage(storage) {
  return Boolean(storage && typeof storage.getItem === 'function');
}

function buildStorageContext(action, key, context = {}, reasonCode) {
  return {
    area: 'runtime_storage',
    action,
    storageKey: key,
    reasonCode,
    ...context,
  };
}

export function safeReadStoredValue(key, options = {}) {
  const {
    storage = typeof window !== 'undefined' ? window.localStorage : null,
    fallback = '',
    validate,
    clearOnInvalid = true,
    context = {},
  } = options;

  if (!canUseStorage(storage)) {
    return fallback;
  }

  try {
    const raw = storage.getItem(key);

    if (raw == null || raw === '') {
      return fallback;
    }

    if (typeof validate === 'function' && !validate(raw)) {
      if (clearOnInvalid) {
        storage.removeItem(key);
      }

      const reasonCode = recoveryReasonCodes.storageSchemaInvalid;
      reportError(
        new Error(`Invalid persisted storage value for ${key}.`),
        buildStorageContext('read_invalid_value', key, context, reasonCode)
      );
      logRecoveryEvent('storage_guard_triggered', {
        reasonCode,
        storageKey: key,
        cleared: Boolean(clearOnInvalid),
      });
      return fallback;
    }

    return raw;
  } catch (error) {
    const reasonCode = recoveryReasonCodes.storageParseFailure;
    reportError(error, buildStorageContext('read_failure', key, context, reasonCode));
    logRecoveryEvent('storage_guard_triggered', {
      reasonCode,
      storageKey: key,
      cleared: false,
    });
    return fallback;
  }
}

export function safeReadStoredJson(key, options = {}) {
  const {
    storage = typeof window !== 'undefined' ? window.localStorage : null,
    fallback = null,
    sanitize,
    validate,
    clearOnInvalid = true,
    context = {},
  } = options;

  if (!canUseStorage(storage)) {
    return fallback;
  }

  try {
    const raw = storage.getItem(key);

    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw);
    const sanitized = typeof sanitize === 'function' ? sanitize(parsed) : parsed;
    const isValid = typeof validate === 'function' ? validate(sanitized) : true;

    if (!isValid) {
      if (clearOnInvalid) {
        storage.removeItem(key);
      }

      const reasonCode = recoveryReasonCodes.storageSchemaInvalid;
      reportError(
        new Error(`Invalid persisted JSON payload for ${key}.`),
        buildStorageContext('read_invalid_json', key, context, reasonCode)
      );
      logRecoveryEvent('storage_guard_triggered', {
        reasonCode,
        storageKey: key,
        cleared: Boolean(clearOnInvalid),
      });
      return fallback;
    }

    return sanitized;
  } catch (error) {
    if (clearOnInvalid) {
      try {
        storage.removeItem(key);
      } catch {
        // Ignore secondary storage cleanup failures.
      }
    }

    const reasonCode = recoveryReasonCodes.storageParseFailure;
    reportError(error, buildStorageContext('read_json_failure', key, context, reasonCode));
    logRecoveryEvent('storage_guard_triggered', {
      reasonCode,
      storageKey: key,
      cleared: Boolean(clearOnInvalid),
    });
    return fallback;
  }
}

export function safeWriteStoredValue(key, value, options = {}) {
  const {
    storage = typeof window !== 'undefined' ? window.localStorage : null,
    context = {},
  } = options;

  if (!canUseStorage(storage)) {
    return false;
  }

  try {
    storage.setItem(key, String(value ?? ''));
    return true;
  } catch (error) {
    reportError(
      error,
      buildStorageContext(
        'write_failure',
        key,
        context,
        recoveryReasonCodes.storageParseFailure
      )
    );
    return false;
  }
}

export function safeWriteStoredJson(key, value, options = {}) {
  const {
    storage = typeof window !== 'undefined' ? window.localStorage : null,
    context = {},
  } = options;

  if (!canUseStorage(storage)) {
    return false;
  }

  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    reportError(
      error,
      buildStorageContext(
        'write_json_failure',
        key,
        context,
        recoveryReasonCodes.storageParseFailure
      )
    );
    return false;
  }
}

export function safeRemoveStoredValue(key, options = {}) {
  const {
    storage = typeof window !== 'undefined' ? window.localStorage : null,
    context = {},
  } = options;

  if (!canUseStorage(storage)) {
    return false;
  }

  try {
    storage.removeItem(key);
    return true;
  } catch (error) {
    reportError(
      error,
      buildStorageContext(
        'remove_failure',
        key,
        context,
        recoveryReasonCodes.storageParseFailure
      )
    );
    return false;
  }
}
