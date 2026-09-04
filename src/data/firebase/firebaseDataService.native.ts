import { createPlatformServiceAdapter, createPlatformServiceStatus } from '@/platform/serviceAdapter';

import type { FirebaseDataService } from '../contracts/firebaseDataService';

const firebaseDataService: FirebaseDataService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'firebase-data',
    provider: 'react-native-firebase',
    mode: 'pending',
    available: false,
    reason: 'React Native Firebase repository implementations are intentionally deferred; existing Firebase JS repositories remain the web/reference provider only.',
  }),
  implementation: null,
});

export default firebaseDataService;
