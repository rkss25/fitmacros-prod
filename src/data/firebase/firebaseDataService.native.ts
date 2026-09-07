import { createPlatformServiceAdapter, createPlatformServiceStatus } from '@/platform/serviceAdapter';

import type { FirebaseDataService } from '../contracts/firebaseDataService';
import { createPendingNativeFirebaseRepositories } from './nativeFirebasePending';
import { NATIVE_FIREBASE_PROVIDER } from './nativeFirebasePlan';

const firebaseDataService: FirebaseDataService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'firebase-data',
    provider: NATIVE_FIREBASE_PROVIDER,
    mode: 'pending',
    available: false,
    reason: 'Phase 1D provides the native compile contract without initializing Firebase JS/browser providers. React Native Firebase package/provider activation is deferred until a native consumer/build milestone requires it; Phase 2 completes provider flows.',
  }),
  implementation: createPendingNativeFirebaseRepositories(),
});

export default firebaseDataService;
