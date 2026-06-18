import { useWeightLogStore } from './weightLogStore';

export function useWeightLogs() {
  return useWeightLogStore((state) => state.weightLogs);
}

export function useWeightLogsLoading() {
  return useWeightLogStore((state) => state.weightLogsLoading);
}

export function useWeightLogSaving() {
  return useWeightLogStore((state) => state.weightLogSaving);
}

export function useWeightLogError() {
  return useWeightLogStore((state) => state.weightLogError);
}

export function useLoadWeightLogsAction() {
  return useWeightLogStore((state) => state.loadWeightLogs);
}

export function useSaveWeightLogAction() {
  return useWeightLogStore((state) => state.saveWeightLog);
}

export function useClearWeightLogErrorAction() {
  return useWeightLogStore((state) => state.clearWeightLogError);
}
