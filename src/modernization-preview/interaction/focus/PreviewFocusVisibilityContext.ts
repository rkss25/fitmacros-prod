import { createContext, useContext } from 'react';

export type PreviewFocusScrollOwnerRegistration = Readonly<{
  registerScrollOwner: (id: string, element: unknown) => () => void;
  requestFocusedControlReveal: () => void;
  registerFocusSurface?: (reveal: () => void) => () => void;
}>;

export const PreviewFocusVisibilityContext = createContext<PreviewFocusScrollOwnerRegistration>({
  registerScrollOwner: () => () => undefined,
  requestFocusedControlReveal: () => undefined,
});

export function usePreviewFocusVisibilityRegistration() {
  return useContext(PreviewFocusVisibilityContext);
}
