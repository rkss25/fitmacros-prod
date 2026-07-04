import { appTabs } from '../app/navigation';
import { suppressChartAnimationsFor } from '../lib/charts/chartAnimationRuntime';
import { armMobileInteractionGuard } from '../lib/ui/mobileInteractionGuard';
import { resolveMoreContextForTab } from './uiStore.helpers';


const TAB_TRANSITION_ORDER = appTabs.map((tab) => tab.key);

function resolveActiveTabTransitionDirection(previousTab, nextTab) {
  if (!previousTab || !nextTab || previousTab === nextTab) {
    return 'neutral';
  }

  const previousIndex = TAB_TRANSITION_ORDER.indexOf(previousTab);
  const nextIndex = TAB_TRANSITION_ORDER.indexOf(nextTab);

  if (previousIndex === -1 || nextIndex === -1) {
    return 'neutral';
  }

  return nextIndex > previousIndex ? 'forward' : 'back';
}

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
          activeTabTransitionDirection: resolveActiveTabTransitionDirection(state.activeTab, nextTab),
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
          activeTabTransitionDirection: 'neutral',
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
          activeTabTransitionDirection: 'neutral',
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
