import { describe, expect, it } from 'vitest';

import firebaseDataService from './firebaseDataService.native';
import { NATIVE_FIREBASE_MODULE_PLAN, NATIVE_FIREBASE_RUNTIME_SCOPE } from './nativeFirebasePlan';

describe('firebaseDataService.native', () => {
  it('exposes the active native provider without browser globals', () => {
    expect(firebaseDataService.status.provider).toBe('react-native-firebase');
    expect(firebaseDataService.status.mode).toBe('active');
    expect(firebaseDataService.status.available).toBe(true);
    expect(firebaseDataService.implementation).toBeTruthy();
    expect(NATIVE_FIREBASE_MODULE_PLAN.firestore.provider).toBe('@react-native-firebase/firestore');
    expect(NATIVE_FIREBASE_MODULE_PLAN.firestore.installed).toBe(true);
    expect(NATIVE_FIREBASE_RUNTIME_SCOPE.compileContractAvailable).toBe(true);
    expect(NATIVE_FIREBASE_RUNTIME_SCOPE.liveProviderInstalled).toBe(true);
  });

  it('exposes active scanner and food-image repositories for native assisted entry', () => {
    expect(typeof firebaseDataService.implementation.scanner.lookupBarcodeProduct).toBe('function');
    expect(typeof firebaseDataService.implementation.scanner.estimateFoodPhoto).toBe('function');
    expect(typeof firebaseDataService.implementation.foodImages.resolveFoodImageForSave).toBe('function');
    expect(typeof firebaseDataService.implementation.foodImages.getFoodImageDownloadUrl).toBe('function');
  });

  it('activates verified first-release profile image, quota, and account lifecycle repositories', () => {
    expect(typeof firebaseDataService.implementation.profileImages.uploadProfilePhoto).toBe('function');
    expect(typeof firebaseDataService.implementation.profileImages.getProfilePhotoDownloadUrl).toBe('function');
    expect(typeof firebaseDataService.implementation.usageQuota.checkUsageQuota).toBe('function');
    expect(typeof firebaseDataService.implementation.usageQuota.reserveUsageQuota).toBe('function');
    expect(typeof firebaseDataService.implementation.accountLifecycle.getAccountDeletionStatus).toBe('function');
    expect(typeof firebaseDataService.implementation.accountLifecycle.requestAccountDeletion).toBe('function');
    expect(typeof firebaseDataService.implementation.accountLifecycle.restoreAccountDeletion).toBe('function');
  });

});
