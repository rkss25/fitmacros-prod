import { Slot } from 'expo-router';

import PublicSiteChrome from '@/features/public/universal/PublicSiteChrome.web';
import '@/styles/globals.css';

export default function PublicWebLayout() {
  return (
    <PublicSiteChrome>
      <Slot />
    </PublicSiteChrome>
  );
}
