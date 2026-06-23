import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './client';

const PROFILE_PHOTO_STORAGE_FAILURE_COOLDOWN_MS = 5 * 60 * 1000;
const profilePhotoDownloadUrlCache = new Map();
let profilePhotoStorageUnavailableUntil = 0;

function getNow() {
  return Date.now();
}

function isProfilePhotoStorageCoolingDown() {
  return profilePhotoStorageUnavailableUntil > getNow();
}

function markProfilePhotoStorageUnavailable() {
  profilePhotoStorageUnavailableUntil = getNow() + PROFILE_PHOTO_STORAGE_FAILURE_COOLDOWN_MS;
}

function clearProfilePhotoDownloadState(photoReference = '') {
  const value = String(photoReference || '').trim();
  if (value) {
    profilePhotoDownloadUrlCache.delete(value);
  }
  profilePhotoStorageUnavailableUntil = 0;
}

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

  if (profilePhotoDownloadUrlCache.has(value)) {
    return profilePhotoDownloadUrlCache.get(value) || '';
  }

  if (isProfilePhotoStorageCoolingDown()) {
    return '';
  }

  try {
    const downloadUrl = await getDownloadURL(ref(storage, value));
    profilePhotoDownloadUrlCache.set(value, downloadUrl || '');
    profilePhotoStorageUnavailableUntil = 0;
    return downloadUrl || '';
  } catch {
    markProfilePhotoStorageUnavailable();
    return '';
  }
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

  clearProfilePhotoDownloadState(storagePath);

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
    clearProfilePhotoDownloadState(storagePath);
    return true;
  } catch (error) {
    if (error?.code === 'storage/object-not-found') {
      clearProfilePhotoDownloadState(storagePath);
      return true;
    }
    throw error;
  }
}
