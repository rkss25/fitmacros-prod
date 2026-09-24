import { useEffect, type PropsWithChildren } from 'react';
import { usePathname } from 'expo-router';

import BottomNav from '@/components/layout/BottomNav';
import ContentFrame from '@/components/layout/ContentFrame';
import TopNav from '@/components/layout/TopNav';
import PremiumPromptProvider from '@/components/premium/PremiumPromptProvider';
import MoreOverlay from '@/features/more/MoreOverlay';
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
    <ExpoProtectedNavigationProvider>
      <PremiumPromptProvider>
        <div className={styles.shell} data-authenticated-runtime="expo-router" data-uiux-web-parity="true">
          <a href="#main-content" className="fitmacros-skip-nav">
            Skip to main content
          </a>
          <ContentFrame routeKey={pathname} keepTopNavVisible={pathname === '/wiki'}>
            <TopNav />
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
          <MoreOverlay />
          <BottomNav />
        </div>
      </PremiumPromptProvider>
    </ExpoProtectedNavigationProvider>
  );
}
