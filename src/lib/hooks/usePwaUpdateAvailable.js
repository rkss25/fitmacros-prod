import { useEffect, useState } from 'react';

import {
  applyPwaUpdate,
  getWaitingPwaRegistration,
  subscribePwaUpdateAvailable,
} from '../pwa/pwaUpdateEvents';

export default function usePwaUpdateAvailable() {
  const [registration, setRegistration] = useState(() => getWaitingPwaRegistration());

  useEffect(() => subscribePwaUpdateAvailable(setRegistration), []);

  return {
    available: Boolean(registration),
    applyUpdate: () => applyPwaUpdate(registration),
  };
}
