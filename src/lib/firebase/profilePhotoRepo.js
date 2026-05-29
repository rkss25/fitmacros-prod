import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './client';

export function getProfilePhotoStoragePath(uid) {
  return `profile_photos/${uid}/avatar.webp`;
}

export function isFirebaseStoragePath(value = '') {
  return String(value || '').startsWith('profile_photos/');
}

export async function getProfilePhotoDownloadUrl(photoReference = '') {
  const value = String(photoReference || '').trim();
  if (!value) {
    return '';
  }

  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) {
    return value;
  }

  if (!isFirebaseStoragePath(value)) {
    return '';
  }

  return getDownloadURL(ref(storage, value));
}

export async function uploadProfilePhoto(uid, optimizedImageBlob) {
  if (!uid) {
    throw new Error('Sign in before updating your profile photo.');
  }

  if (!optimizedImageBlob) {
    throw new Error('Select a valid profile photo.');
  }

  const storagePath = getProfilePhotoStoragePath(uid);
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, optimizedImageBlob, {
    contentType: optimizedImageBlob.type || 'image/webp',
    customMetadata: {
      ownerUid: uid,
      purpose: 'profile_photo',
    },
  });

  return storagePath;
}
