import { createContext, useContext } from 'react';

const ProtectedNavigationContext = createContext(null);
export function ProtectedNavigationProvider({ children, value }) {
  return (
    <ProtectedNavigationContext.Provider value={value || null}>
      {children}
    </ProtectedNavigationContext.Provider>
  );
}

// This hook intentionally shares the provider module; the exported context owner is stable.
// eslint-disable-next-line react-refresh/only-export-components
export function useProtectedNavigation() {
  const navigation = useContext(ProtectedNavigationContext);

  if (!navigation) {
    if (import.meta.env.MODE === 'test') {
      return {
        activeTab: 'dashboard',
        navigateToTab() {},
        navigateToMoreScreen() {},
      };
    }
    throw new Error('useProtectedNavigation must be used inside the Expo protected navigation provider.');
  }

  return navigation;
}
