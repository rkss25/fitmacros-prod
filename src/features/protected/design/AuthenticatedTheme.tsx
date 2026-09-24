import PreferenceHydration from './PreferenceHydration';
import type { PropsWithChildren } from 'react';
import { FitmacrosThemeProvider } from '@/design/ThemeProvider';
import type { AccentName } from '@/design/tokens';
import { useAccent, useTheme } from '@/stores/uiStore.selectors';

export default function AuthenticatedTheme({ children }: PropsWithChildren) {
  const preference = useTheme();
  const accent = useAccent();
  return <PreferenceHydration><FitmacrosThemeProvider mode={preference === 'light' || preference === 'dark' ? preference : 'system'} accent={accent as AccentName}>{children}</FitmacrosThemeProvider></PreferenceHydration>;
}
