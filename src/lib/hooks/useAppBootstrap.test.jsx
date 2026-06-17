import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import useAppBootstrap from './useAppBootstrap';

vi.mock('../react/asyncGuards', () => ({
  createAsyncGuard: () => ({
    isActive: () => true,
    run: (fn) => fn(),
    dispose: () => {},
  }),
}));

vi.mock('../observability/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('../observability/eventCatalog', () => ({ analyticsEvents: { appBootstrapped: 'appBootstrapped' } }));
vi.mock('../observability/errorReporter', () => ({ reportError: vi.fn() }));
vi.mock('../runtime/recovery', () => ({ buildRecoveryIssue: vi.fn((payload) => payload), markRecoveryResolved: vi.fn() }));
vi.mock('../runtime/recoveryReasonCodes', () => ({ recoveryReasonCodes: { recoveryRetryRequested: 'recoveryRetryRequested', bootstrapPayloadInvalid: 'bootstrapPayloadInvalid', unrecoverableStartupError: 'unrecoverableStartupError' } }));
vi.mock('../runtime/stateValidation', () => ({ validateBootstrapPayload: vi.fn(() => ({ valid: true })) }));
const { recoverAuthenticatedFirebaseSessionMock } = vi.hoisted(() => ({
  recoverAuthenticatedFirebaseSessionMock: vi.fn(() => Promise.resolve({ recovered: true })),
}));
vi.mock('../firebase/sessionWarmupRepo', () => ({ recoverAuthenticatedFirebaseSession: recoverAuthenticatedFirebaseSessionMock }));
vi.mock('../firebase/sessionController', () => ({
  markFirebaseAuthReady: vi.fn(),
  markFirebaseSessionDegraded: vi.fn(),
  markFirebaseSessionStarting: vi.fn(),
  startFirebaseSessionController: vi.fn(() => () => {}),
}));
const hydrateFromPreferencesMock = vi.fn();
vi.mock('../../stores/uiStore', () => ({ useUiStore: { getState: () => ({ hydrateFromPreferences: hydrateFromPreferencesMock }) } }));
const setBlockingRuntimeIssueMock = vi.fn();
vi.mock('../../stores/runtimeStore', () => ({ useRuntimeStore: { getState: () => ({ setBlockingRuntimeIssue: setBlockingRuntimeIssueMock }) } }));

const recurringTemplate = { id: 'tpl_1', name: 'Breakfast', category: 'breakfast', defaultServings: 1, proteinG: 20, carbsG: 30, fatG: 8, kcal: 272, recurringLog: { enabled: true, isInfinite: true, startDate: '2026-04-01', endDate: '', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] } };
function buildProps(overrides = {}) {
  return { authReady: true, userId: 'user_123', initAuth: vi.fn(() => () => {}), loadProfile: vi.fn().mockResolvedValue({ onboardingCompleted: true, preferences: null }), loadActiveTarget: vi.fn().mockResolvedValue({ targetId: 'target_1' }), loadTemplates: vi.fn().mockResolvedValue([recurringTemplate]), loadDaySummary: vi.fn().mockResolvedValue({ dayId: '2026-04-20', totals: {} }), loadDayEntries: vi.fn().mockResolvedValue([]), clearProfile: vi.fn(), clearTarget: vi.fn(), clearTemplates: vi.fn(), clearDailyLog: vi.fn(), resetUi: vi.fn(), resetBilling: vi.fn(), profile: { onboardingCompleted: true, autoLog: {} }, templates: [recurringTemplate], billingReady: true, autoLogEnabled: true, autoLogHistoryDaysLimit: 14, reconcileAutoLogs: vi.fn().mockResolvedValue({ createdEntries: [], skipped: true }), autoLogReconciling: false, bootstrapRetryToken: 0, canBootstrapUserState: true, isOnboardingComplete: true, ...overrides };
}

describe('useAppBootstrap', () => {
  beforeEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
    recoverAuthenticatedFirebaseSessionMock.mockResolvedValue({ recovered: true });
  });
  it('does not reconcile auto logs while onboarding is incomplete', async () => {
    const props = buildProps({ isOnboardingComplete: false, profile: { onboardingCompleted: false, autoLog: {} } });
    renderHook((nextProps) => useAppBootstrap(nextProps), { initialProps: props });
    await waitFor(() => { expect(props.loadProfile).toHaveBeenCalledTimes(1); });
    expect(props.reconcileAutoLogs).not.toHaveBeenCalled();
  });
  it('does not reconcile auto logs for completed free users', async () => {
    const props = buildProps({ autoLogEnabled: false });
    renderHook((nextProps) => useAppBootstrap(nextProps), { initialProps: props });
    await waitFor(() => { expect(props.loadProfile).toHaveBeenCalledTimes(1); });
    expect(props.reconcileAutoLogs).not.toHaveBeenCalled();
  });
  it('does not reconcile auto logs when there are no enabled recurring templates', async () => {
    const props = buildProps({ templates: [{ id: 'tpl_1', name: 'Breakfast' }] });
    renderHook((nextProps) => useAppBootstrap(nextProps), { initialProps: props });
    await waitFor(() => { expect(props.loadProfile).toHaveBeenCalledTimes(1); });
    expect(props.reconcileAutoLogs).not.toHaveBeenCalled();
  });
  it('retries auto-log reconciliation after templates changed during an active reconciliation', async () => {
    const props = buildProps(); const secondTemplate = { ...recurringTemplate, id: 'tpl_2', name: 'Dinner' }; const expandedTemplates = [recurringTemplate, secondTemplate];
    const { rerender } = renderHook((nextProps) => useAppBootstrap(nextProps), { initialProps: props });
    await waitFor(() => { expect(props.reconcileAutoLogs).toHaveBeenCalledTimes(1); });
    rerender({ ...props, templates: expandedTemplates, autoLogReconciling: true });
    await waitFor(() => { expect(props.reconcileAutoLogs).toHaveBeenCalledTimes(2); });
    rerender({ ...props, templates: expandedTemplates, autoLogReconciling: false });
    await waitFor(() => { expect(props.reconcileAutoLogs).toHaveBeenCalledTimes(3); });
    expect(props.reconcileAutoLogs.mock.calls[2][1]).toMatchObject({ templates: expandedTemplates, isPremium: true, effectiveHistoryDays: 14 });
  });

  it('quietly retries bootstrap data after a recoverable Firestore startup failure', async () => {
    const dataLayerError = Object.assign(new Error('client is offline'), { code: 'unavailable' });
    const loadProfile = vi.fn()
      .mockRejectedValueOnce(dataLayerError)
      .mockResolvedValue({ onboardingCompleted: true, preferences: null });
    const props = buildProps({ loadProfile });

    renderHook((nextProps) => useAppBootstrap(nextProps), { initialProps: props });

    await waitFor(() => { expect(loadProfile).toHaveBeenCalledTimes(1); });
    expect(setBlockingRuntimeIssueMock).not.toHaveBeenCalled();

    await waitFor(() => { expect(loadProfile).toHaveBeenCalledTimes(2); }, { timeout: 2500 });
    expect(recoverAuthenticatedFirebaseSessionMock).toHaveBeenCalledWith('user_123');
    expect(setBlockingRuntimeIssueMock).not.toHaveBeenCalled();
  });
  it('does not create a blocking runtime issue when bootstrap data throws a Firestore data-layer error', async () => {
    const dataLayerError = Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
    const props = buildProps({ loadProfile: vi.fn().mockRejectedValue(dataLayerError) });
    renderHook((nextProps) => useAppBootstrap(nextProps), { initialProps: props });
    await waitFor(() => { expect(props.loadProfile).toHaveBeenCalledTimes(1); });
    await waitFor(() => { expect(setBlockingRuntimeIssueMock).not.toHaveBeenCalled(); });
  });
});
