import { describe, expect, it } from 'vitest';

import consentService from './consentService.native';

describe('consentService.native', () => {
  it('reports the already-active shared consent runtime instead of a stale pending adapter', () => {
    expect(consentService.status.provider).toBe('shared-consent-runtime-native-persistence');
    expect(consentService.status.mode).toBe('active');
    expect(consentService.status.available).toBe(true);
    expect(consentService.implementation?.runtime).toBeTruthy();
  });

  it('does not create a second native storage owner inside the platform service', () => {
    expect(consentService.implementation?.storage).toBeUndefined();
  });
});
