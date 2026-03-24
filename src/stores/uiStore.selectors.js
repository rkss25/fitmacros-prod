import { useUiStore } from './uiStore';

export function selectActiveTab() {
  return useUiStore.getState().activeTab;
}

export function useActiveTab() {
  return useUiStore((state) => state.activeTab);
}

export function useSetActiveTabAction() {
  return useUiStore((state) => state.setActiveTab);
}

export function useDashboardLogExpanded() {
  return useUiStore((state) => state.dashboardLogExpanded);
}

export function useSetDashboardLogExpandedAction() {
  return useUiStore((state) => state.setDashboardLogExpanded);
}

export function useToggleThemeAction() {
  return useUiStore((state) => state.toggleTheme);
}

export function useShowFeedbackLoaderAction() {
  return useUiStore((state) => state.showFeedbackLoader);
}

export function useShowFeedbackToastAction() {
  return useUiStore((state) => state.showFeedbackToast);
}

export function useResolveFeedbackAction() {
  return useUiStore((state) => state.resolveFeedback);
}

export function useClearFeedbackAction() {
  return useUiStore((state) => state.clearFeedback);
}

export const useMoreContextScreen = () =>
  useUiStore((state) => state.moreContextScreen);
