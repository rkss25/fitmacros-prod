import {
  createContext,
  useContext,
  useMemo,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';

import { createFitmacrosTheme, type FitmacrosTheme } from './themeModel';
import type { AccentName, ThemeMode } from './tokens';

export type ThemePreference = ThemeMode | 'system';

const defaultTheme = createFitmacrosTheme('light', 'green');
const FitmacrosThemeContext = createContext<FitmacrosTheme>(defaultTheme);

export type FitmacrosThemeProviderProps = PropsWithChildren<{
  mode?: ThemePreference;
  accent?: AccentName;
}>;

export function FitmacrosThemeProvider({
  mode = 'system',
  accent = 'green',
  children,
}: FitmacrosThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const resolvedMode: ThemeMode =
    mode === 'system' ? (systemColorScheme === 'dark' ? 'dark' : 'light') : mode;
  const theme = useMemo(
    () => createFitmacrosTheme(resolvedMode, accent),
    [accent, resolvedMode]
  );

  return (
    <FitmacrosThemeContext.Provider value={theme}>
      {children}
    </FitmacrosThemeContext.Provider>
  );
}

export function useFitmacrosTheme(): FitmacrosTheme {
  return useContext(FitmacrosThemeContext);
}
