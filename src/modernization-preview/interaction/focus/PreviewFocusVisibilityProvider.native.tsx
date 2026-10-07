import { type ReactNode } from 'react';

import { PreviewFocusVisibilityContext } from './PreviewFocusVisibilityContext';

const nativeRegistration = {
  registerScrollOwner: () => () => undefined,
} as const;

export function PreviewFocusVisibilityProvider({ children }: { children: ReactNode }) {
  return (
    <PreviewFocusVisibilityContext.Provider value={nativeRegistration}>
      {children}
    </PreviewFocusVisibilityContext.Provider>
  );
}
