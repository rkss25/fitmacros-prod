import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import useAppBootstrap from './useAppBootstrap';

vi.mock('../react/asyncGuards', () => ({
  createAsyncGuard: () => ({
    isActive: () => true,
    run: (fn) => fn(),
    dispose: () => {},
  }),
}));

vi.mock('../observability/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('../observability/eventCatalog', () => ({
  analyticsEvents: {
    appBootstrapped: 'appBootstrapped',
  },
}));

vi.mock('../observability/errorReporter', () => ({
  reportError: vi.fn(),
}));

vi.mock('../runtime/recovery', () => ({
  buildRecoveryIssue: vi.fn((payload) => payload),
  markRecoveryResolved: vi.fn(),
}));

vi.mock('../runtime/recoveryReasonCodes', () => ({
  recoveryReasonCodes: {
    recoveryRetryRequested: 'recoveryRetryRequested',
    bootstrapPayloadInvalid: 'bootstrapPayloadInvalid',
    unrecoverableStartupError: 'unrecoverableStartupError',
  },
}));

vi.mock('../runtime/stateValidation', () => ({
  validateBootstrapPayload: vi.fn(() => ({ valid: true })),
}));

const hydrateFromPreferencesMock = vi.fn();
vi.mock('../../stores/uiStore', () => ({
  useUiStore: {
    getState: () => ({
      hydrateFromPreferences: hydrateFromPreferencesMock,
    }),
  },
}));

const setBlockingRuntimeIssueMock = vi.fn();
vi.mock('../../stores/runtimeStore', () => ({
  useRuntimeStore: {
    getState: () => ({
      setBlockingRuntimeIssue: setBlockingRuntimeIssueMock,
    }),
  },
}));

function buildProps(overrides = {}) {
  return {
    authReady: true,
    userId: 'user_123',
    initAuth: vi.fn(() => () => {}),
    loadProfile: vi.fn().mockResolvedValue({ onboardingCompleted: true, preferences: null }),
    loadActiveTarget: vi.fn().mockResolvedValue({ targetId: 'target_1' }),
    loadTemplates: vi.fn().mockResolvedValue([{ id: 'tpl_1' }]),
    loadDaySummary: vi.fn().mockResolvedValue({ dayId: '2026-04-20', totals: {} }),
    loadDayEntries: vi.fn().mockResolvedValue([]),
    clearProfile: vi.fn(),
    clearTarget: vi.fn(),
    clearTemplates: vi.fn(),
    clearDailyLog: vi.fn(),
    resetUi: vi.fn(),
    resetBilling: vi.fn(),
    profile: { onboardingCompleted: true, autoLog: {} },
    templates: [{ id: 'tpl_1' }],
    billingReady: true,
    autoLogEnabled: true,
    autoLogHistoryDaysLimit: 14,
    reconcileAutoLogs: vi.fn().mockResolvedValue({ createdEntries: [], skipped: true }),
    autoLogReconciling: false,
    bootstrapRetryToken: 0,
    canBootstrapUserState: true,
    ...overrides,
  };
}

describe('useAppBootstrap', () => {
  it('retries auto-log reconciliation after templates changed during an active reconciliation', async () => {
    const props = buildProps();
    const { rerender } = renderHook((nextProps) => useAppBootstrap(nextProps), {
      initialProps: props,
    });

    await waitFor(() => {
      expect(props.reconcileAutoLogs).toHaveBeenCalledTimes(1);
    });

    rerender({
      ...props,
      templates: [{ id: 'tpl_1' }, { id: 'tpl_2' }],
      autoLogReconciling: true,
    });

    await waitFor(() => {
      expect(props.reconcileAutoLogs).toHaveBeenCalledTimes(2);
    });

    rerender({
      ...props,
      templates: [{ id: 'tpl_1' }, { id: 'tpl_2' }],
      autoLogReconciling: false,
    });

    await waitFor(() => {
      expect(props.reconcileAutoLogs).toHaveBeenCalledTimes(3);
    });

    expect(props.reconcileAutoLogs.mock.calls[2][1]).toMatchObject({
      templates: [{ id: 'tpl_1' }, { id: 'tpl_2' }],
      isPremium: true,
      effectiveHistoryDays: 14,
    });
  });
});
