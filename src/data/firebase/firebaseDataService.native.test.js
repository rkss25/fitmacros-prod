import { describe, expect, it } from 'vitest';

import firebaseDataService from './firebaseDataService.native';
import { NATIVE_FIREBASE_MODULE_PLAN, NATIVE_FIREBASE_PHASE1D_SCOPE } from './nativeFirebasePlan';

describe('firebaseDataService.native', () => {
  it('imports without browser globals or native-provider initialization', () => {
    expect(firebaseDataService.status.provider).toBe('react-native-firebase');
    expect(firebaseDataService.status.mode).toBe('pending');
    expect(firebaseDataService.status.available).toBe(false);
    expect(firebaseDataService.implementation).toBeTruthy();
    expect(NATIVE_FIREBASE_MODULE_PLAN.firestore).toBe('@react-native-firebase/firestore');
    expect(NATIVE_FIREBASE_PHASE1D_SCOPE.compileContractAvailable).toBe(true);
    expect(NATIVE_FIREBASE_PHASE1D_SCOPE.liveProviderInstalled).toBe(false);
  });

  it('fails closed when a pending native repository operation is called', async () => {
    await expect(
      firebaseDataService.implementation.profile.getUserProfile('user-1')
    ).rejects.toMatchObject({ code: 'native_firebase_provider_pending' });
  });
});
