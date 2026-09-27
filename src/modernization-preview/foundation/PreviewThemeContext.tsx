import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { createPreviewTheme, type PreviewTheme } from './theme';
import type { PreviewAccentName, PreviewThemeMode } from './tokens';

const PreviewThemeContext = createContext<PreviewTheme | null>(null);

export function PreviewThemeProvider({
  mode,
  accent,
  children,
}: PropsWithChildren<{ mode: PreviewThemeMode; accent: PreviewAccentName }>) {
  const systemScheme = useColorScheme();
  const resolvedMode = mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;
  const theme = useMemo(() => createPreviewTheme(resolvedMode, accent), [accent, resolvedMode]);

  return (
    <PreviewThemeContext.Provider value={theme}>
      {children}
    </PreviewThemeContext.Provider>
  );
}

export function usePreviewTheme() {
  const value = useContext(PreviewThemeContext);
  if (!value) {
    throw new Error('usePreviewTheme must be used inside PreviewThemeProvider.');
  }
  return value;
}
