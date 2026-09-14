import { describe, expect, it } from 'vitest';

import {
  getProfilePhotoDownloadUrl,
  isEmbeddedProfilePhoto,
  isSelfHostedProfileAvatar,
  nativeProfilePhotoRepoInternals,
  uploadProfilePhoto,
} from './profilePhotoRepo.native';

describe('profilePhotoRepo.native', () => {
  it('preserves self-hosted avatar references while resolving a native display URL', async () => {
    expect(isSelfHostedProfileAvatar('/avatars/avatar-1.svg')).toBe(true);
    await expect(getProfilePhotoDownloadUrl('/avatars/avatar-1.svg'))
      .resolves.toBe('https://fitmacros.app/avatars/avatar-1.svg');
  });

  it('preserves bounded embedded profile photos used by the existing profile document contract', async () => {
    const base64 = 'aGVsbG8=';
    const reference = await uploadProfilePhoto('user-1', { base64, contentType: 'image/jpeg' });

    expect(reference).toBe(`data:image/jpeg;base64,${base64}`);
    expect(isEmbeddedProfilePhoto(reference)).toBe(true);
    expect(nativeProfilePhotoRepoInternals.maxEmbeddedProfilePhotoBytes).toBe(560 * 1024);
  });

  it('rejects embedded images above the existing size limit', async () => {
    const oversizedBytes = nativeProfilePhotoRepoInternals.maxEmbeddedProfilePhotoBytes + 1;
    const oversizedBase64 = 'A'.repeat(Math.ceil((oversizedBytes * 4) / 3) + 4);

    await expect(uploadProfilePhoto('user-1', { base64: oversizedBase64, contentType: 'image/jpeg' }))
      .rejects.toThrow('Choose a smaller profile photo.');
  });
});
