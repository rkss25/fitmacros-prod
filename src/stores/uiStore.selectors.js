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

export function useActiveTabTransitionDirection() {
  return useUiStore((state) => state.activeTabTransitionDirection || 'neutral');
}

export function useDashboardLogExpanded() {
  return useUiStore((state) => state.dashboardLogExpanded);
}

export function useSetDashboardLogExpandedAction() {
  return useUiStore((state) => state.setDashboardLogExpanded);
}

export function useDashboardHighlightWidgets() {
  return useUiStore((state) => state.dashboardHighlightWidgets);
}

export function useSetDashboardHighlightWidgetsAction() {
  return useUiStore((state) => state.setDashboardHighlightWidgets);
}

export function useToggleDashboardHighlightWidgetAction() {
  return useUiStore((state) => state.toggleDashboardHighlightWidget);
}

// ─── Hero widget selectors ────────────────────────────────────────────────────

export function useDashboardHeroWidgets() {
  return useUiStore((state) => state.dashboardHeroWidgets);
}

export function useSetDashboardHeroWidgetsAction() {
  return useUiStore((state) => state.setDashboardHeroWidgets);
}

export function useToggleDashboardHeroWidgetAction() {
  return useUiStore((state) => state.toggleDashboardHeroWidget);
}

export function useHydrateFromPreferencesAction() {
  return useUiStore((state) => state.hydrateFromPreferences);
}

// ─── Shared ───────────────────────────────────────────────────────────────────

export function useSetThemeAction() {
  return useUiStore((state) => state.setTheme);
}

export function useToggleThemeAction() {
  return useUiStore((state) => state.toggleTheme);
}

export function useSetAccentAction() {
  return useUiStore((state) => state.setAccent);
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

export function useTheme() {
  return useUiStore((state) => state.theme);
}

export function useAccent() {
  return useUiStore((state) => state.accent);
}

export function useMoreOverlayOpen() {
  return useUiStore((state) => Boolean(state.moreOverlayOpen));
}

export function useOpenMoreOverlayAction() {
  return useUiStore((state) => state.openMoreOverlay);
}

export function useCloseMoreOverlayAction() {
  return useUiStore((state) => state.closeMoreOverlay);
}

export function useToggleMoreOverlayAction() {
  return useUiStore((state) => state.toggleMoreOverlay);
}

export function useOpenMoreContextScreenAction() {
  return useUiStore((state) => state.openMoreContextScreen);
}

export function useResetMoreContextScreenAction() {
  return useUiStore((state) => state.resetMoreContextScreen);
}

export function useSetPublicScreenAction() {
  return useUiStore((state) => state.setPublicScreen);
}

export function useResetPublicScreenAction() {
  return useUiStore((state) => state.resetPublicScreen);
}

export function useResetUiAction() {
  return useUiStore((state) => state.resetUi);
}

