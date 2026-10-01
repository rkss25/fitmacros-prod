import { createContext, useContext } from 'react';

const ProtectedNavigationContext = createContext(null);
const testNavigationFallback = Object.freeze({
  activeTab: 'dashboard',
  navigateToTab() {},
  navigateToMoreScreen() {},
});

export function ProtectedNavigationProvider({ children, value }) {
  return (
    <ProtectedNavigationContext.Provider value={value || null}>
      {children}
    </ProtectedNavigationContext.Provider>
  );
}

export function useProtectedNavigation() {
  const navigation = useContext(ProtectedNavigationContext);

  if (!navigation) {
    if (import.meta.env.MODE === 'test') {
      return testNavigationFallback;
    }
    throw new Error('useProtectedNavigation must be used inside the Expo protected navigation provider.');
  }

  return navigation;
}
