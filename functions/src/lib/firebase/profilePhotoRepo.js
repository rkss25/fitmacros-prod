import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './client';

export function getProfilePhotoStoragePath(uid) {
  return `profile_photos/${uid}/avatar.webp`;
}

export function isFirebaseStoragePath(value = '') {
  return String(value || '').startsWith('profile_photos/');
}

export function isEmbeddedProfilePhoto(value = '') {
  return String(value || '').startsWith('data:image/');
}

export async function getProfilePhotoDownloadUrl(photoReference = '') {
  const value = String(photoReference || '').trim();
  if (!value) {
    return '';
  }

  if (isSelfHostedProfileAvatar(value) || isEmbeddedProfilePhoto(value)) {
    return value;
  }

  if (!isFirebaseStoragePath(value)) {
    return '';
  }

  return getDownloadURL(ref(storage, value));
}

export function isSelfHostedProfileAvatar(value = '') {
  return String(value || '').startsWith('/avatars/');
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

export async function deleteProfilePhoto(uid) {
  if (!uid) {
    return false;
  }

  const storagePath = getProfilePhotoStoragePath(uid);

  try {
    await deleteObject(ref(storage, storagePath));
    return true;
  } catch (error) {
    if (error?.code === 'storage/object-not-found') {
      return true;
    }
    throw error;
  }
}

export async function profilePhotoBlobToDataUrl(blob) {
  if (!blob) {
    throw new Error('Select a valid profile photo.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result || '')));
    reader.addEventListener('error', () => reject(new Error('Unable to prepare this profile photo.')));
    reader.readAsDataURL(blob);
  });
}
