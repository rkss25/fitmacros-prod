import { useRuntimeStore } from './runtimeStore';

export function useBlockingRuntimeIssue() {
  return useRuntimeStore((state) => state.blockingRuntimeIssue);
}

export function useClearBlockingRuntimeIssueAction() {
  return useRuntimeStore((state) => state.clearBlockingRuntimeIssue);
}

export function useRecordRuntimeIssueAction() {
  return useRuntimeStore((state) => state.recordRuntimeIssue);
}

export function useBootstrapRetryToken() {
  return useRuntimeStore((state) => state.bootstrapRetryToken);
}

export function useIsPwaContext() {
  return useRuntimeStore((state) => state.isPwaContext);
}

export function useRequestBootstrapRetryAction() {
  return useRuntimeStore((state) => state.requestBootstrapRetry);
}
