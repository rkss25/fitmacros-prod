import { useEffect } from 'react';

import { registerFitmacrosServiceWorker } from '@/lib/pwa/registerServiceWorker';

export default function WebPlatformBootstrap() {
  useEffect(() => {
    registerFitmacrosServiceWorker();
  }, []);

  return null;
}
