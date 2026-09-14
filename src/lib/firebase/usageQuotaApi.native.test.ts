import { beforeEach, describe, expect, it, vi } from 'vitest';

const { postNativeAuthenticatedFunction } = vi.hoisted(() => ({
  postNativeAuthenticatedFunction: vi.fn(),
}));

vi.mock('./nativeHttp.native', () => ({
  postNativeAuthenticatedFunction,
}));

import {
  checkUsageQuota,
  reserveUsageQuota,
  usageQuotaNativeContract,
  usageQuotaTypes,
} from './usageQuotaApi.native';

describe('usageQuotaApi.native', () => {
  beforeEach(() => {
    postNativeAuthenticatedFunction.mockReset();
  });

  it('keeps quota authority on Firebase Functions without a native local blocked cache', async () => {
    postNativeAuthenticatedFunction.mockResolvedValueOnce({
      allowed: true,
      type: usageQuotaTypes.profilePhotoChange,
      remaining: 2,
    });

    const result = await checkUsageQuota(usageQuotaTypes.profilePhotoChange);

    expect(postNativeAuthenticatedFunction).toHaveBeenCalledWith('checkUsageQuota', {
      type: usageQuotaTypes.profilePhotoChange,
    });
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(2);
    expect(usageQuotaNativeContract.localBlockedCache).toBe(false);
    expect(usageQuotaNativeContract.authoritativeOwner).toBe('firebase-functions');
  });

  it('uses the same server reservation endpoint before a profile-photo mutation', async () => {
    postNativeAuthenticatedFunction.mockResolvedValueOnce({
      allowed: true,
      type: usageQuotaTypes.profilePhotoChange,
      remaining: 1,
    });

    const result = await reserveUsageQuota(usageQuotaTypes.profilePhotoChange);

    expect(postNativeAuthenticatedFunction).toHaveBeenCalledWith('reserveUsageQuota', {
      type: usageQuotaTypes.profilePhotoChange,
    });
    expect(result.allowed).toBe(true);
  });

  it('normalizes retryable native transport failures without granting quota', async () => {
    const error = Object.assign(new Error('An internet connection is required to complete this action.'), {
      code: 'native_function_network_required',
    });
    postNativeAuthenticatedFunction.mockRejectedValueOnce(error);

    const result = await reserveUsageQuota(usageQuotaTypes.profilePhotoChange);

    expect(result.allowed).toBe(false);
    expect(result.ok).toBe(false);
    expect(result.code).toBe('native_function_network_required');
  });
});
