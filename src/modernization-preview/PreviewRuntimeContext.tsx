import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';

type PreviewRuntimeContextValue = {
  exitPreview: () => void;
};

const PreviewRuntimeContext = createContext<PreviewRuntimeContextValue | null>(null);

export function PreviewRuntimeProvider({ children, onExit }: PropsWithChildren<{ onExit: () => void }>) {
  const value = useMemo(() => ({ exitPreview: onExit }), [onExit]);
  return <PreviewRuntimeContext.Provider value={value}>{children}</PreviewRuntimeContext.Provider>;
}

export function usePreviewRuntime() {
  const value = useContext(PreviewRuntimeContext);
  if (!value) throw new Error('usePreviewRuntime must be used inside PreviewRuntimeProvider.');
  return value;
}
