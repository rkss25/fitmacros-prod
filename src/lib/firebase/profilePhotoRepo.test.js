import { describe, expect, it } from 'vitest';

import {
  getProfilePhotoDownloadUrl,
  isEmbeddedProfilePhoto,
  isFirebaseStoragePath,
  profilePhotoBlobToDataUrl,
  uploadProfilePhoto,
} from './profilePhotoRepo';

describe('profilePhotoRepo', () => {
  it('does not attempt remote Storage lookups for legacy profile photo paths', async () => {
    expect(isFirebaseStoragePath('profile_photos/user_123/avatar.webp')).toBe(true);
    await expect(getProfilePhotoDownloadUrl('profile_photos/user_123/avatar.webp')).resolves.toBe('');
  });

  it('stores optimized profile photos as embedded data URLs', async () => {
    const photo = new Blob(['profile-photo'], { type: 'image/webp' });
    const photoReference = await uploadProfilePhoto('user_123', photo);

    expect(isEmbeddedProfilePhoto(photoReference)).toBe(true);
    await expect(getProfilePhotoDownloadUrl(photoReference)).resolves.toBe(photoReference);
  });

  it('converts profile photo blobs to data URLs', async () => {
    const photo = new Blob(['fm'], { type: 'image/webp' });
    await expect(profilePhotoBlobToDataUrl(photo)).resolves.toMatch(/^data:image\/webp;base64,/);
  });
});
