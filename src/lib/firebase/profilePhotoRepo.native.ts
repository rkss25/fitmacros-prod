const MAX_EMBEDDED_PROFILE_PHOTO_BYTES = 560 * 1024;
const CANONICAL_APP_ORIGIN = 'https://fitmacros.app';

export function getProfilePhotoStoragePath(uid: string) {
  return `profile_photos/${String(uid || '').trim()}/avatar.webp`;
}

export function isFirebaseStoragePath(value = '') {
  return String(value || '').startsWith('profile_photos/');
}

export function isEmbeddedProfilePhoto(value = '') {
  return String(value || '').startsWith('data:image/');
}

export function isSelfHostedProfileAvatar(value = '') {
  return String(value || '').startsWith('/avatars/');
}

export function resolveNativeProfilePhotoDisplayReference(photoReference = '') {
  const value = String(photoReference || '').trim();
  if (!value) return '';
  if (isSelfHostedProfileAvatar(value)) return `${CANONICAL_APP_ORIGIN}${value}`;
  if (isEmbeddedProfilePhoto(value)) return value;
  return '';
}

export async function getProfilePhotoDownloadUrl(photoReference = '') {
  return resolveNativeProfilePhotoDisplayReference(photoReference);
}

function estimateBase64Bytes(base64 = '') {
  const normalized = String(base64 || '').replace(/\s/g, '');
  const padding = normalized.endsWith('==') ? 2 : normalized.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((normalized.length * 3) / 4) - padding);
}

function normalizeEmbeddedPhoto(input: unknown) {
  if (typeof input === 'string') {
    const value = input.trim();
    if (!isEmbeddedProfilePhoto(value)) return '';
    return value;
  }

  if (!input || typeof input !== 'object') return '';
  const record = input as Record<string, unknown>;
  const base64 = String(record.base64 || record.imageBase64 || '').replace(/\s/g, '');
  if (!base64) return '';
  const contentType = String(record.contentType || record.mimeType || 'image/jpeg').trim() || 'image/jpeg';
  return `data:${contentType};base64,${base64}`;
}

export async function uploadProfilePhoto(uid: string, optimizedImage: unknown) {
  if (!String(uid || '').trim()) {
    throw new Error('Sign in before updating your profile photo.');
  }

  const dataUri = normalizeEmbeddedPhoto(optimizedImage);
  if (!dataUri) {
    throw new Error('Select a valid profile photo.');
  }

  const base64 = dataUri.split(',', 2)[1] || '';
  if (!base64 || estimateBase64Bytes(base64) > MAX_EMBEDDED_PROFILE_PHOTO_BYTES) {
    throw new Error('Choose a smaller profile photo.');
  }

  return dataUri;
}

export async function deleteProfilePhoto(uid: string) {
  return Boolean(String(uid || '').trim());
}

export const nativeProfilePhotoRepoInternals = Object.freeze({
  maxEmbeddedProfilePhotoBytes: MAX_EMBEDDED_PROFILE_PHOTO_BYTES,
  estimateBase64Bytes,
  normalizeEmbeddedPhoto,
});
