import { reportError } from '../observability/errorReporter';
import { useRuntimeStore } from '../../stores/runtimeStore';
import { buildRecoveryIssue } from './recovery';
import { recoveryReasonCodes } from './recoveryReasonCodes';

let installed = false;

function publishRuntimeIssue(issue) {
  const runtimeStore = useRuntimeStore.getState();
  runtimeStore.recordRuntimeIssue(issue);
  runtimeStore.setBlockingRuntimeIssue(issue);
}

export function installGlobalRuntimeGuards() {
  if (installed || typeof window === 'undefined') {
    return;
  }

  window.addEventListener('error', (event) => {
    const runtimeError = event?.error || new Error(event?.message || 'Unhandled runtime error');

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
