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

  it('rejects profile photos that could exceed the Firestore photoURL cap after base64 encoding', async () => {
    const oversizePhoto = new Blob([new Uint8Array((560 * 1024) + 1)], { type: 'image/webp' });
    await expect(uploadProfilePhoto('user_123', oversizePhoto)).rejects.toThrow('Choose a smaller profile photo.');
  });
});
