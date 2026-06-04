import { reportError } from '../observability/errorReporter';
import { useRuntimeStore } from '../../stores/runtimeStore';
import { buildRecoveryIssue } from './recovery';
import { recoveryReasonCodes } from './recoveryReasonCodes';
import { handleDeploymentUpdateError } from './deploymentUpdateRecovery';

let installed = false;

function publishRuntimeIssue(issue) {
  const runtimeStore = useRuntimeStore.getState();
  runtimeStore.recordRuntimeIssue(issue);
  runtimeStore.setBlockingRuntimeIssue(issue);
}

function handleRuntimeDeploymentUpdate(runtimeError, event, source) {
  const result = handleDeploymentUpdateError(runtimeError, {
    event,
    source,
  });

  if (!result.handled) {
    return false;
  }

  reportError(runtimeError, {
    area: 'runtime',
    action: result.reloading
      ? 'deployment_update_safe_reload'
      : 'deployment_update_reload_prompt',
    reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
    attempts: result.attempts,
  });

  if (result.issue) {
    publishRuntimeIssue(result.issue);
  }

  return true;
}

export function installGlobalRuntimeGuards() {
  if (installed || typeof window === 'undefined') {
    return;
  }

  window.addEventListener('error', (event) => {
    const runtimeError = event?.error || new Error(event?.message || 'Unhandled runtime error');

    if (handleRuntimeDeploymentUpdate(runtimeError, event, 'window_error')) {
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

    if (handleRuntimeDeploymentUpdate(runtimeError, event, 'unhandled_rejection')) {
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
