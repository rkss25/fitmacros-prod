import { useEffect } from 'react';

import { registerFitmacrosServiceWorker } from '@/lib/pwa/registerServiceWorker';
import {
  configureWebPlatformIntegrations,
  initializeWebPlatformIntegrations,
} from '@/platform/web-integrations/webIntegrationRuntime.web';
import { useAccent, useTheme } from '@/stores/uiStore.selectors';

const SUPPORTED_ACCENTS = new Set([
  'green',
  'blue',
  'pink',
  'breakfast',
  'lunch',
  'dinner',
]);

function useAuthenticatedWebPresentationState() {
  const theme = useTheme();
  const accent = useAccent();

  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = (nextTheme: 'light' | 'dark') => {
      root.setAttribute('data-theme', nextTheme);
      root.setAttribute('data-theme-preference', theme);
    };

    if (theme !== 'system') {
      applyTheme(theme === 'light' ? 'light' : 'dark');
      return undefined;
    }

    if (typeof window.matchMedia !== 'function') {
      applyTheme('dark');
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const syncSystemTheme = () => applyTheme(mediaQuery.matches ? 'light' : 'dark');

    syncSystemTheme();
    mediaQuery.addEventListener?.('change', syncSystemTheme);
    mediaQuery.addListener?.(syncSystemTheme);

    return () => {
      mediaQuery.removeEventListener?.('change', syncSystemTheme);
      mediaQuery.removeListener?.(syncSystemTheme);
    };
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-accent',
      SUPPORTED_ACCENTS.has(accent) ? accent : 'green'
    );
  }, [accent]);
}

export default function WebPlatformBootstrap() {
  configureWebPlatformIntegrations();
  useAuthenticatedWebPresentationState();

  useEffect(() => {
    void initializeWebPlatformIntegrations();
    registerFitmacrosServiceWorker();
  }, []);

  return null;
}
