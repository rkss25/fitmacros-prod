import { beforeEach, describe, expect, it, vi } from 'vitest';

const { postNativeAuthenticatedFunction } = vi.hoisted(() => ({
  postNativeAuthenticatedFunction: vi.fn(),
}));

vi.mock('@/lib/firebase/nativeHttp.native', () => ({
  postNativeAuthenticatedFunction,
}));

import {
  getAccountDeletionStatus,
  nativeAccountLifecycleContract,
  requestAccountDeletion,
  restoreAccountDeletion,
} from './accountDeletionApi.native';

describe('accountDeletionApi.native', () => {
  beforeEach(() => {
    postNativeAuthenticatedFunction.mockReset();
  });

  it('uses the existing status, request, and restore Function contracts', async () => {
    postNativeAuthenticatedFunction
      .mockResolvedValueOnce({ status: 'none' })
      .mockResolvedValueOnce({ status: 'pending', mode: 'grace' })
      .mockResolvedValueOnce({ status: 'none' });

    await expect(getAccountDeletionStatus()).resolves.toMatchObject({ ok: true, status: 'none' });
    await expect(requestAccountDeletion('grace')).resolves.toMatchObject({ ok: true, status: 'pending' });
    await expect(restoreAccountDeletion()).resolves.toMatchObject({ ok: true, status: 'none' });

    expect(postNativeAuthenticatedFunction).toHaveBeenNthCalledWith(1, 'getAccountDeletionStatus', {});
    expect(postNativeAuthenticatedFunction).toHaveBeenNthCalledWith(2, 'requestAccountDeletion', { mode: 'grace' });
    expect(postNativeAuthenticatedFunction).toHaveBeenNthCalledWith(3, 'restoreAccountDeletion', {});
    expect(nativeAccountLifecycleContract.modes).toEqual(['grace', 'immediate']);
  });

  it('keeps lifecycle mutations fail-closed when the authenticated Function call fails', async () => {
    const error = Object.assign(new Error('An internet connection is required to complete this action.'), {
      code: 'native_function_network_required',
    });
    postNativeAuthenticatedFunction.mockRejectedValueOnce(error);

    const result = await requestAccountDeletion('immediate');

    expect(result.ok).toBe(false);
    expect(result.code).toBe('native_function_network_required');
    expect(result.error).toContain('internet connection');
  });
});
