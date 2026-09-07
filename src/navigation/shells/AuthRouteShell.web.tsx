import type { PropsWithChildren } from 'react';

import PublicSiteChrome from '@/features/public/universal/PublicSiteChrome.web';
import '@/styles/globals.css';

export default function AuthRouteShell({ children }: PropsWithChildren) {
  return <PublicSiteChrome>{children}</PublicSiteChrome>;
}
