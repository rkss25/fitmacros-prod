import { createContext, useContext } from 'react';

export type PreviewFocusScrollOwnerRegistration = Readonly<{
  registerScrollOwner: (id: string, element: unknown) => () => void;
}>;

export const PreviewFocusVisibilityContext = createContext<PreviewFocusScrollOwnerRegistration>({
  registerScrollOwner: () => () => undefined,
});

export function usePreviewFocusVisibilityRegistration() {
  return useContext(PreviewFocusVisibilityContext);
}
