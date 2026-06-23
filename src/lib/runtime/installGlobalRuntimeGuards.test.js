import { beforeEach, describe, expect, it, vi } from 'vitest';

const reportError = vi.fn();
const recordRuntimeIssue = vi.fn();
const setBlockingRuntimeIssue = vi.fn();
const clearBlockingRuntimeIssue = vi.fn();

vi.mock('../observability/errorReporter', () => ({
  reportError,
}));

vi.mock('../../stores/runtimeStore', () => ({
  useRuntimeStore: {
    getState: () => ({
      recordRuntimeIssue,
      setBlockingRuntimeIssue,
      clearBlockingRuntimeIssue,
    }),
  },
}));

async function installFreshGuards() {
  vi.resetModules();
  const module = await import('./installGlobalRuntimeGuards');
  module.installGlobalRuntimeGuards();
}

function dispatchWindowError(error) {
  const event = new ErrorEvent('error', {
    error,
    message: error.message,
  });
  window.dispatchEvent(event);
}

function dispatchUnhandledRejection(reason) {
  const event = new PromiseRejectionEvent('unhandledrejection', {
    promise: Promise.reject(reason).catch(() => {}),
    reason,
  });
  window.dispatchEvent(event);
}

describe('global runtime guards', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    reportError.mockClear();
    recordRuntimeIssue.mockClear();
    setBlockingRuntimeIssue.mockClear();
    clearBlockingRuntimeIssue.mockClear();
    window.sessionStorage.clear();
    document.documentElement.removeAttribute('data-app-ready');
  });

  it('keeps startup errors blocking before the app reaches the stable boot milestone', async () => {
    await installFreshGuards();

    dispatchWindowError(new Error('Cannot read properties of undefined'));

    expect(setBlockingRuntimeIssue).toHaveBeenCalledTimes(1);
    expect(recordRuntimeIssue).toHaveBeenCalledTimes(1);
    expect(reportError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ action: 'window_error' })
    );
  });

  it('reports ordinary background errors after boot without replacing the app with recovery UI', async () => {
    document.documentElement.setAttribute('data-app-ready', 'true');
    await installFreshGuards();

    dispatchUnhandledRejection(new Error('Missing or insufficient permissions.'));

    expect(setBlockingRuntimeIssue).not.toHaveBeenCalled();
    expect(recordRuntimeIssue).not.toHaveBeenCalled();
    expect(reportError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        action: 'unhandled_rejection_after_boot',
        blocking: false,
      })
    );
  });

  it('does not auto-reload or publish recovery UI for update-like background errors after boot', async () => {
    const reload = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        pathname: '/today',
        search: '',
        reload,
      },
    });
    document.documentElement.setAttribute('data-app-ready', 'true');
    await installFreshGuards();

    dispatchUnhandledRejection(
      new Error('Failed to fetch dynamically imported module: /assets/History.123.js')
    );

    expect(reload).not.toHaveBeenCalled();
    expect(setBlockingRuntimeIssue).not.toHaveBeenCalled();
    expect(recordRuntimeIssue).not.toHaveBeenCalled();
    expect(reportError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        action: 'deployment_update_like_background_error',
        blocking: false,
      })
    );
  });
});
