import { resolveMoreContextForTab } from './uiStore.helpers';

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

        return {
          activeTab: nextTab,
          moreContextScreen: nextMoreContextScreen,
        };
      }),

    openMoreContextScreen: (screenKey) =>
      set((state) => {
        const nextScreen = screenKey || null;

        if (
          state.activeTab === 'more' &&
          state.moreContextScreen === nextScreen
        ) {
          return state;
        }

        return {
          activeTab: 'more',
          moreContextScreen: nextScreen,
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
        if (state.moreContextScreen == null) {
          return state;
        }

        return { moreContextScreen: null };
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
