import { describe, expect, it } from 'vitest';

import firebaseDataService from './firebaseDataService.web';

describe('firebaseDataService.web', () => {
  it('imports the current web/reference repository set without native provider initialization', () => {
    expect(firebaseDataService.status.provider).toBe('firebase-js-sdk');
    expect(firebaseDataService.status.mode).toBe('active');
    expect(firebaseDataService.status.available).toBe(true);
    expect(firebaseDataService.implementation).toBeTruthy();
    expect(typeof firebaseDataService.implementation.profile.getUserProfile).toBe('function');
    expect(typeof firebaseDataService.implementation.history.listDailySummariesPage).toBe('function');
    expect(typeof firebaseDataService.implementation.publicSubmissions.submitFeedback).toBe('function');
    expect(typeof firebaseDataService.implementation.accountLifecycle.requestAccountDeletion).toBe('function');
  });
});
