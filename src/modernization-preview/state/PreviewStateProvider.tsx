import { createContext, useContext, useMemo, useReducer, type PropsWithChildren } from 'react';

import { createInitialPreviewState } from './fixtures';
import { previewReducer, type PreviewAction } from './previewReducer';
import type { PreviewPhase, PreviewState } from './types';

type PreviewStateContextValue = {
  state: PreviewState;
  dispatch: (action: PreviewAction) => void;
};

const PreviewStateContext = createContext<PreviewStateContextValue | null>(null);

function createInitialStateForPhase(phase: PreviewPhase) {
  const initial = createInitialPreviewState();
  if (phase === 'login') return initial;
  return {
    ...initial,
    phase,
    route: 'home' as const,
    routeHistory: [],
  };
}

export function PreviewStateProvider({ children, initialPhase = 'login' }: PropsWithChildren<{ initialPhase?: PreviewPhase }>) {
  const [state, dispatch] = useReducer(previewReducer, initialPhase, createInitialStateForPhase);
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
