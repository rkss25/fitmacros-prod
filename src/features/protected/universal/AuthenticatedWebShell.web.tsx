import { useEffect, type PropsWithChildren } from 'react';
import { router, usePathname } from 'expo-router';

import ContentFrame from '@/components/layout/ContentFrame';
import PremiumPromptProvider from '@/components/premium/PremiumPromptProvider';
import AuthenticatedTheme from '../design/AuthenticatedTheme';
import ExperienceFrame from './ExperienceFrame';
import ExperienceSettings from './ExperienceSettings';
import ScreenCrashBoundary from '@/components/system/ScreenCrashBoundary';
import ExpoProtectedNavigationProvider from '@/navigation/protected/ExpoProtectedNavigationProvider.web';

import styles from './AuthenticatedWebShell.module.css';
import './AuthenticatedMobileParity.web.css';

type AuthenticatedWebShellProps = PropsWithChildren;

export default function AuthenticatedWebShell({ children }: AuthenticatedWebShellProps) {
  const pathname = usePathname() || '/today';

  useEffect(() => {
    document.documentElement.setAttribute('data-app-shell-entered', 'true');
    return () => {
      document.documentElement.removeAttribute('data-app-shell-entered');
    };
  }, []);

  return (
    <AuthenticatedTheme><ExpoProtectedNavigationProvider>
      <PremiumPromptProvider>
        <div className={styles.shell} data-authenticated-runtime="expo-router" data-uiux-web-parity="true" data-shared-today={pathname === '/today' ? 'true' : undefined}>
          <a href="#main-content" className="fitmacros-skip-nav">
            Skip to main content
          </a>
          <ExperienceFrame pathname={pathname} navigate={path => router.navigate(path as never)} settings={<ExperienceSettings />}>
          <ContentFrame routeKey={pathname} keepTopNavVisible={pathname === '/wiki'}>
            <div data-authenticated-route-content="true">
              <ScreenCrashBoundary
                boundaryName={`expo_route_${pathname}`}
                resetKeys={[pathname]}
                title="This screen ran into a problem"
                description="Try again to reopen this screen. The rest of your app session is still protected."
              >
                {children}
              </ScreenCrashBoundary>
            </div>
          </ContentFrame>
          </ExperienceFrame>
        </div>
      </PremiumPromptProvider>
    </ExpoProtectedNavigationProvider></AuthenticatedTheme>
  );
}
