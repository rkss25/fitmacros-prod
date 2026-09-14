import { describe, expect, it } from 'vitest';

import {
  NATIVE_FIREBASE_MODULE_PLAN,
  NATIVE_FIREBASE_RUNTIME_SCOPE,
} from './nativeFirebasePlan';

describe('native Firebase runtime plan', () => {
  it('records the active RNFirebase modules used by current native consumers', () => {
    expect(NATIVE_FIREBASE_MODULE_PLAN.app).toMatchObject({ provider: '@react-native-firebase/app', installed: true });
    expect(NATIVE_FIREBASE_MODULE_PLAN.auth).toMatchObject({ provider: '@react-native-firebase/auth', installed: true });
    expect(NATIVE_FIREBASE_MODULE_PLAN.firestore).toMatchObject({ provider: '@react-native-firebase/firestore', installed: true });
    expect(NATIVE_FIREBASE_RUNTIME_SCOPE.liveProviderInstalled).toBe(true);
    expect(NATIVE_FIREBASE_RUNTIME_SCOPE.phase2ProviderFlowsActive).toBe(true);
  });

  it('keeps server-owned Function transport online-only instead of inventing an offline queue', () => {
    expect(NATIVE_FIREBASE_MODULE_PLAN.functions).toMatchObject({ provider: 'authenticated-https-functions', installed: false });
    expect(NATIVE_FIREBASE_RUNTIME_SCOPE.functionsTransportRequiresNetwork).toBe(true);
    expect(NATIVE_FIREBASE_RUNTIME_SCOPE.functionsDurableOfflineQueueEnabled).toBe(false);
  });
});
