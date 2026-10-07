import { useMemo, type ReactNode } from 'react';

import { PreviewFocusVisibilityContext } from './PreviewFocusVisibilityContext';

export function PreviewFocusVisibilityProvider({ children }: { children: ReactNode }) {
  const value = useMemo(() => ({
    registerScrollOwner: () => () => undefined,
    requestFocusedControlReveal: () => undefined,
  }), []);

  return (
    <PreviewFocusVisibilityContext.Provider value={value}>
      {children}
    </PreviewFocusVisibilityContext.Provider>
  );
}
