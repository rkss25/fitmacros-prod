import { suppressChartAnimationsFor } from '../lib/charts/chartAnimationRuntime';
import { armMobileInteractionGuard } from '../lib/ui/mobileInteractionGuard';
import { resolveMoreContextForTab } from './uiStore.helpers';

function getMoreReturnTab(state) {
  return state.activeTab && state.activeTab !== 'more' ? state.activeTab : state.moreReturnTab || 'dashboard';
}

export function createUiNavigationActions(set) {
  return {
    setActiveTab: (tab) =>
      set((state) => {
        const nextTab = tab || 'dashboard';
        const nextMoreContextScreen = resolveMoreContextForTab(
          nextTab,
          state.moreContextScreen
        );

        if (
          state.activeTab === nextTab &&
          state.moreContextScreen === nextMoreContextScreen
        ) {
          return state;
        }

        suppressChartAnimationsFor();
        armMobileInteractionGuard({ durationMs: 520, blurActiveElement: true });

        return {
          activeTab: nextTab,
          moreContextScreen: nextMoreContextScreen,
          moreReturnTab: nextTab === 'more' ? state.moreReturnTab : null,
          moreOverlayOpen: false,
        };
      }),

    openMoreOverlay: () =>
      set((state) => {
        if (state.moreOverlayOpen) {
          return state;
        }

        return { moreOverlayOpen: true };
      }),

    closeMoreOverlay: () =>
      set((state) => {
        if (!state.moreOverlayOpen) {
          return state;
        }

        return { moreOverlayOpen: false };
      }),

    toggleMoreOverlay: () =>
      set((state) => ({ moreOverlayOpen: !state.moreOverlayOpen })),

    openMoreContextScreen: (screenKey) =>
      set((state) => {
        const nextScreen = screenKey || null;
        const nextReturnTab = getMoreReturnTab(state);

        if (
          state.activeTab === 'more' &&
          state.moreContextScreen === nextScreen &&
          state.moreReturnTab === nextReturnTab &&
          !state.moreOverlayOpen
        ) {
          return state;
        }

        suppressChartAnimationsFor();
        armMobileInteractionGuard({ durationMs: 520, blurActiveElement: true });

        return {
          activeTab: 'more',
          moreContextScreen: nextScreen,
          moreReturnTab: nextReturnTab,
          moreOverlayOpen: false,
        };
      }),

    setPublicScreen: (screenKey) =>
      set((state) => {
        const nextScreen = screenKey || null;
        if (state.publicScreen === nextScreen) {
          return state;
        }

        return { publicScreen: nextScreen };
      }),

    resetMoreContextScreen: () =>
      set((state) => {
        if (state.moreContextScreen == null && state.activeTab !== 'more') {
          return state;
        }

        const returnTab = state.moreReturnTab || 'dashboard';

        suppressChartAnimationsFor();
        armMobileInteractionGuard({ durationMs: 520, blurActiveElement: true });

        return {
          activeTab: returnTab,
          moreContextScreen: null,
          moreReturnTab: null,
          moreOverlayOpen: false,
        };
      }),

    resetPublicScreen: () =>
      set((state) => {
        if (state.publicScreen == null) {
          return state;
        }

        return { publicScreen: null };
      }),
  };
}
