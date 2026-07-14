import { describe, expect, it } from 'vitest';

import {
  getPublicSubmissionProfileAlias,
  getSignedInPublicSubmissionName,
} from './publicSubmissionIdentity';

describe('publicSubmissionIdentity', () => {
  it('uses only preferredName as the signed-in public submission alias', () => {
    expect(getPublicSubmissionProfileAlias({ preferredName: 'rkss25', displayName: 'Google Real Name' })).toBe('rkss25');
    expect(getPublicSubmissionProfileAlias({ displayName: 'Google Real Name' })).toBe('');
  });

  it('falls back to signed-in email instead of displayName when alias is missing', () => {
    expect(getSignedInPublicSubmissionName({ alias: '', email: 'rkss25.dev@example.com' })).toBe('rkss25.dev@example.com');
    expect(getSignedInPublicSubmissionName({ alias: 'rkss25', email: 'rkss25.dev@example.com' })).toBe('rkss25');
  });
});
