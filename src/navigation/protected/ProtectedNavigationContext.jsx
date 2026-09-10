import { createContext, useCallback, useContext, useMemo } from 'react';

import {
  useOpenMoreContextScreenAction,
  useSetActiveTabAction,
} from '../../stores/uiStore.selectors';

const ProtectedNavigationContext = createContext(null);

export function ProtectedNavigationProvider({ children, value }) {
  return (
    <ProtectedNavigationContext.Provider value={value || null}>
      {children}
    </ProtectedNavigationContext.Provider>
  );
}

export function useProtectedNavigation() {
  const bridge = useContext(ProtectedNavigationContext);
  const setActiveTab = useSetActiveTabAction();
  const openMoreContextScreen = useOpenMoreContextScreenAction();

  const navigateToTab = useCallback((tabKey) => {
    if (typeof bridge?.navigateToTab === 'function') {
      bridge.navigateToTab(tabKey);
      return;
    }

    setActiveTab(tabKey);
  }, [bridge, setActiveTab]);

  const navigateToMoreScreen = useCallback((screenKey) => {
    if (typeof bridge?.navigateToMoreScreen === 'function') {
      bridge.navigateToMoreScreen(screenKey);
      return;
    }

    openMoreContextScreen(screenKey);
  }, [bridge, openMoreContextScreen]);

  return useMemo(() => Object.freeze({
    navigateToTab,
    navigateToMoreScreen,
  }), [navigateToMoreScreen, navigateToTab]);
}
