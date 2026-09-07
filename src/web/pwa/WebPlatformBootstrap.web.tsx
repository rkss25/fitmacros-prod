import { useEffect } from 'react';

import { registerFitmacrosServiceWorker } from '@/lib/pwa/registerServiceWorker';
import {
  configureWebPlatformIntegrations,
  initializeWebPlatformIntegrations,
} from '@/platform/web-integrations/webIntegrationRuntime.web';

export default function WebPlatformBootstrap() {
  configureWebPlatformIntegrations();

  useEffect(() => {
    void initializeWebPlatformIntegrations();
    registerFitmacrosServiceWorker();
  }, []);

  return null;
}
