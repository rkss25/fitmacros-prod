import { reportError } from '../observability/errorReporter';
import { useRuntimeStore } from '../../stores/runtimeStore';
import { buildRecoveryIssue } from './recovery';
import { recoveryReasonCodes } from './recoveryReasonCodes';

let installed = false;
const CHUNK_RECOVERY_STORAGE_KEY = 'fitmacros.runtime.chunk-reload';
const TRANSIENT_IMPORT_FAILURE_PATTERNS = [
  'failed to fetch dynamically imported module',
  'importing a module script failed',
  'failed to load module script',
  'loading chunk',
  'chunkloaderror',
  'dynamically imported module',
];

function publishRuntimeIssue(issue) {
  const runtimeStore = useRuntimeStore.getState();
  runtimeStore.recordRuntimeIssue(issue);
  runtimeStore.setBlockingRuntimeIssue(issue);
}

function isChunkLikeImportFailure(error) {
  const message = String(error?.message || error || '').toLowerCase();
  return TRANSIENT_IMPORT_FAILURE_PATTERNS.some((pattern) => message.includes(pattern));
}

function buildChunkRecoveryKey() {
  if (typeof window === 'undefined') {
    return CHUNK_RECOVERY_STORAGE_KEY;
  }

  return `${CHUNK_RECOVERY_STORAGE_KEY}:${window.location.pathname}`;
}

function shouldAttemptChunkReloadRecovery() {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') {
    return false;
  }

  const recoveryKey = buildChunkRecoveryKey();
  return window.sessionStorage.getItem(recoveryKey) !== '1';
}

function markChunkReloadRecoveryAttempt() {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') {
    return;
  }

  window.sessionStorage.setItem(buildChunkRecoveryKey(), '1');
}

function clearChunkReloadRecoveryAttempt() {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') {
    return;
  }

  window.sessionStorage.removeItem(buildChunkRecoveryKey());
}

function handleChunkImportFailure(runtimeError, event) {
  reportError(runtimeError, {
    area: 'runtime',
    action: 'chunk_import_failure',
    reasonCode: recoveryReasonCodes.runtimeGuardTriggered,
  });

  if (import.meta.env.DEV) {
    event?.preventDefault?.();
    return true;
  }

  if (shouldAttemptChunkReloadRecovery()) {
    markChunkReloadRecoveryAttempt();
    event?.preventDefault?.();
    window.location.reload();
    return true;
  }

  clearChunkReloadRecoveryAttempt();
  return false;
}

export function installGlobalRuntimeGuards() {
  if (installed || typeof window === 'undefined') {
    return;
  }

  window.addEventListener('error', (event) => {
    const runtimeError = event?.error || new Error(event?.message || 'Unhandled runtime error');

    if (isChunkLikeImportFailure(runtimeError) && handleChunkImportFailure(runtimeError, event)) {
      return;
    }

    reportError(runtimeError, {
      area: 'runtime',
      action: 'window_error',
      filename: event?.filename || '',
      lineno: event?.lineno || 0,
      colno: event?.colno || 0,
      reasonCode: recoveryReasonCodes.runtimeGuardTriggered,
    });

    publishRuntimeIssue(
      buildRecoveryIssue({
        title: 'fitmacros hit an unexpected runtime error',
        description:
          'A runtime safeguard intercepted an unexpected browser error. Retry startup to reload safe app state, or clear unstable local state if the issue keeps returning.',
        source: 'window_error',
        reasonCode: recoveryReasonCodes.runtimeGuardTriggered,
      })
    );
  });

  window.addEventListener('unhandledrejection', (event) => {
    const rejectionReason = event?.reason;
    const runtimeError =
      rejectionReason instanceof Error
        ? rejectionReason
        : new Error(String(rejectionReason || 'Unhandled promise rejection'));

    if (isChunkLikeImportFailure(runtimeError) && handleChunkImportFailure(runtimeError, event)) {
      return;
    }

    reportError(runtimeError, {
      area: 'runtime',
      action: 'unhandled_rejection',
      reasonCode: recoveryReasonCodes.runtimeGuardTriggered,
    });

    publishRuntimeIssue(
      buildRecoveryIssue({
        title: 'fitmacros stopped a background failure',
        description:
          'An unexpected async failure was caught before it could leave the app in a broken state. Retry startup, or clear unstable local state if the failure repeats.',
        source: 'unhandled_rejection',
        reasonCode: recoveryReasonCodes.runtimeGuardTriggered,
      })
    );
  });

  installed = true;
}
