import { describe, expect, it, vi } from 'vitest';

import {
  buildDeploymentUpdateIssue,
  getDeploymentUpdateRetryCount,
  getDeploymentUpdateRetryStorageKey,
  handleDeploymentUpdateError,
  isDeploymentUpdateError,
  resetDeploymentUpdateRetryTracking,
} from './deploymentUpdateRecovery';
import {
  getRecoveryAttemptCount,
  registerRecoveryFailure,
  resetRecoveryTracking,
} from './recovery';
import { recoveryReasonCodes } from './recoveryReasonCodes';

function createMockStorage() {
  const store = new Map();

  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

function createReloadEnvironment() {
  return {
    window: {
      location: {
        href: 'https://fitmacros.app/today',
        pathname: '/today',
        search: '',
        replace: vi.fn(),
        assign: vi.fn(),
        reload: vi.fn(),
      },
    },
  };
}

describe('deployment update recovery', () => {
  it('classifies stale module, chunk, and MIME errors as deployment updates', () => {
    expect(
      isDeploymentUpdateError(
        new Error('Failed to fetch dynamically imported module: /assets/History.abcd.js')
      )
    ).toBe(true);

    expect(isDeploymentUpdateError(new Error('ChunkLoadError: Loading chunk 42 failed'))).toBe(true);

    expect(
      isDeploymentUpdateError(
        new Error(
          'Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html".'
        )
      )
    ).toBe(true);
  });

  it('does not classify ordinary app exceptions as deployment updates', () => {
    expect(isDeploymentUpdateError(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(isDeploymentUpdateError(new Error('Missing or insufficient permissions.'))).toBe(false);
  });

  it('shows a manual update recovery issue for update-like errors without auto-reloading', () => {
    const storage = createMockStorage();
    const environment = createReloadEnvironment();
    const event = { preventDefault: vi.fn() };

    const result = handleDeploymentUpdateError(
      new Error('Failed to fetch dynamically imported module: /assets/Dashboard.123.js'),
      {
        event,
        source: 'unhandled_rejection',
        storage,
        environment,
      }
    );

    expect(result.handled).toBe(true);
    expect(result.reloading).toBe(false);
    expect(result.issue).toMatchObject({
      title: 'fitmacros was updated',
      reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
    });
    expect(result.attempts).toBe(0);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(environment.window.location.reload).not.toHaveBeenCalled();
    expect(getDeploymentUpdateRetryCount({ storage })).toBe(0);
    expect(
      getRecoveryAttemptCount(recoveryReasonCodes.runtimeGuardTriggered, { storage })
    ).toBe(0);
  });

  it('keeps showing a calm manual update issue for repeated deployment errors', () => {
    const storage = createMockStorage();
    const environment = createReloadEnvironment();

    handleDeploymentUpdateError(new Error('Loading chunk profile failed'), {
      source: 'window_error',
      storage,
      environment,
    });

    const result = handleDeploymentUpdateError(new Error('Loading chunk profile failed'), {
      source: 'window_error',
      storage,
      environment,
    });

    expect(result.handled).toBe(true);
    expect(result.reloading).toBe(false);
    expect(result.issue).toMatchObject({
      title: 'fitmacros was updated',
      reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
      recoveryAttempts: 0,
      recoveryEscalated: false,
    });
    expect(environment.window.location.reload).not.toHaveBeenCalled();
    expect(
      getRecoveryAttemptCount(recoveryReasonCodes.runtimeGuardTriggered, { storage })
    ).toBe(0);
  });

  it('resets deployment update retry tracking with successful recovery tracking reset', () => {
    const storage = createMockStorage();
    const environment = createReloadEnvironment();

    handleDeploymentUpdateError(new Error('Importing a module script failed.'), {
      storage,
      environment,
    });
    registerRecoveryFailure(recoveryReasonCodes.unrecoverableStartupError, { storage });

    expect(storage.getItem(getDeploymentUpdateRetryStorageKey())).toBeNull();
    expect(getDeploymentUpdateRetryCount({ storage })).toBe(0);
    expect(
      getRecoveryAttemptCount(recoveryReasonCodes.unrecoverableStartupError, { storage })
    ).toBe(1);

    resetRecoveryTracking({ storage });

    expect(getDeploymentUpdateRetryCount({ storage })).toBe(0);
    expect(
      getRecoveryAttemptCount(recoveryReasonCodes.unrecoverableStartupError, { storage })
    ).toBe(0);
  });

  it('can build update prompt issues without registering fatal recovery failures', () => {
    const issue = buildDeploymentUpdateIssue({
      source: 'startup_import_failure',
      attempts: 1,
    });

    expect(issue).toEqual(
      expect.objectContaining({
        source: 'startup_import_failure',
        reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
        recoveryAttempts: 0,
        updateAttempts: 1,
      })
    );
  });

  it('can reset only deployment update retry tracking', async () => {
    const storage = createMockStorage();
    const environment = createReloadEnvironment();

    const { requestDeploymentUpdateReload } = await import('./deploymentUpdateRecovery');

    requestDeploymentUpdateReload({ ...environment, navigator: { onLine: true } });

    expect(environment.window.location.replace).toHaveBeenCalledTimes(1);
    expect(environment.window.location.replace.mock.calls[0][0]).toContain('fitmacros_recovery_reload=');
    expect(getDeploymentUpdateRetryCount({ storage })).toBe(0);

    resetDeploymentUpdateRetryTracking({ storage });

    expect(getDeploymentUpdateRetryCount({ storage })).toBe(0);
  });
});
