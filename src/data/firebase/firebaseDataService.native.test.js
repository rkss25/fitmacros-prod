import { describe, expect, it } from 'vitest';

import firebaseDataService from './firebaseDataService.native';
import { NATIVE_FIREBASE_MODULE_PLAN, NATIVE_FIREBASE_PHASE1D_SCOPE } from './nativeFirebasePlan';

describe('firebaseDataService.native', () => {
  it('exposes the active native provider without browser globals', () => {
    expect(firebaseDataService.status.provider).toBe('react-native-firebase');
    expect(firebaseDataService.status.mode).toBe('active');
    expect(firebaseDataService.status.available).toBe(true);
    expect(firebaseDataService.implementation).toBeTruthy();
    expect(NATIVE_FIREBASE_MODULE_PLAN.firestore).toBe('@react-native-firebase/firestore');
    expect(NATIVE_FIREBASE_PHASE1D_SCOPE.compileContractAvailable).toBe(true);
  });

  it('exposes active scanner and food-image repositories for native assisted entry', () => {
    expect(typeof firebaseDataService.implementation.scanner.lookupBarcodeProduct).toBe('function');
    expect(typeof firebaseDataService.implementation.scanner.estimateFoodPhoto).toBe('function');
    expect(typeof firebaseDataService.implementation.foodImages.resolveFoodImageForSave).toBe('function');
    expect(typeof firebaseDataService.implementation.foodImages.getFoodImageDownloadUrl).toBe('function');
  });
});
