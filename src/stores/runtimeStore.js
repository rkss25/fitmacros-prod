import { create } from 'zustand';
import { getIsPwaContext } from '../lib/pwa/isPwaContext';
import { safeSetStoreState } from '../lib/stores/storeSafety';

const MAX_RUNTIME_ISSUES = 10;

function normalizeRuntimeIssue(issue = {}) {
  return {
    title: String(issue.title || 'We ran into a runtime problem.').trim(),
    description: String(
      issue.description ||
        'fitmacros recovered into a safe state so the app does not fail silently.'
    ).trim(),
    severity: issue.severity === 'blocking' ? 'blocking' : 'warning',
    source: String(issue.source || 'runtime').trim(),
    reasonCode: String(issue.reasonCode || 'unrecoverable_startup_error').trim(),
    recoveryAttempts: Math.max(Number(issue.recoveryAttempts || 0), 0),
    recoveryEscalated: Boolean(issue.recoveryEscalated),
    timestamp: issue.timestamp || new Date().toISOString(),
  };
}

export const useRuntimeStore = create((set) => ({
  blockingRuntimeIssue: null,
  runtimeIssues: [],
  bootstrapRetryToken: 0,
  isPwaContext: getIsPwaContext(),

  setBlockingRuntimeIssue: (issue) =>
    safeSetStoreState(
      set,
      {
        blockingRuntimeIssue: normalizeRuntimeIssue({
          ...issue,
          severity: 'blocking',
        }),
      },
      {
        storeName: 'runtimeStore',
        actionName: 'set_blocking_runtime_issue',
      }
    ),

  clearBlockingRuntimeIssue: () =>
    safeSetStoreState(
      set,
      {
        blockingRuntimeIssue: null,
      },
      {
        storeName: 'runtimeStore',
        actionName: 'clear_blocking_runtime_issue',
      }
    ),

  recordRuntimeIssue: (issue) =>
    safeSetStoreState(
      set,
      (state) => {
        const nextIssue = normalizeRuntimeIssue(issue);
        const nextIssues = [nextIssue, ...state.runtimeIssues].slice(
          0,
          MAX_RUNTIME_ISSUES
        );

        return {
          runtimeIssues: nextIssues,
        };
      },
      {
        storeName: 'runtimeStore',
        actionName: 'record_runtime_issue',
      }
    ),

  clearRuntimeIssues: () =>
    safeSetStoreState(
      set,
      {
        runtimeIssues: [],
      },
      {
        storeName: 'runtimeStore',
        actionName: 'clear_runtime_issues',
      }
    ),

  requestBootstrapRetry: () =>
    safeSetStoreState(
      set,
      (state) => ({
        bootstrapRetryToken: state.bootstrapRetryToken + 1,
      }),
      {
        storeName: 'runtimeStore',
        actionName: 'request_bootstrap_retry',
      }
    ),
}));

export function resetRuntimeStoreToSafeState() {
  const state = useRuntimeStore.getState();
  state.clearBlockingRuntimeIssue();
  state.clearRuntimeIssues();
}
