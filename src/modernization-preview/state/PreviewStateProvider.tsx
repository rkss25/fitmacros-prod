import { createContext, useContext, useMemo, useReducer, type PropsWithChildren } from 'react';

import { createInitialPreviewState } from './fixtures';
import { previewReducer, type PreviewAction } from './previewReducer';
import type { PreviewEntryPoint, PreviewState } from './types';

type PreviewStateContextValue = {
  state: PreviewState;
  dispatch: (action: PreviewAction) => void;
};

const PreviewStateContext = createContext<PreviewStateContextValue | null>(null);

export function PreviewStateProvider({ children, entry = 'login' }: PropsWithChildren<{ entry?: PreviewEntryPoint }>) {
  const [state, dispatch] = useReducer(previewReducer, entry, createInitialPreviewState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return (
    <PreviewStateContext.Provider value={value}>
      {children}
    </PreviewStateContext.Provider>
  );
}

export function usePreviewState() {
  const value = useContext(PreviewStateContext);
  if (!value) {
    throw new Error('usePreviewState must be used inside PreviewStateProvider.');
  }
  return value;
}
