const MAX_EMBEDDED_PROFILE_PHOTO_BYTES = 850 * 1024;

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

  return '';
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

  if (optimizedImageBlob.size > MAX_EMBEDDED_PROFILE_PHOTO_BYTES) {
    throw new Error('Choose a smaller profile photo.');
  }

  return profilePhotoBlobToDataUrl(optimizedImageBlob);
}

export async function deleteProfilePhoto(uid) {
  return Boolean(uid);
}

export async function profilePhotoBlobToDataUrl(blob) {
  if (!blob || typeof blob.arrayBuffer !== 'function') {
    throw new Error('Select a valid profile photo.');
  }

  const mimeType = blob.type || 'image/webp';
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const base64 = encodeBase64(bytes);
  return `data:${mimeType};base64,${base64}`;
}

function encodeBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }

  if (typeof btoa === 'function') {
    return btoa(binary);
  }

  const bufferConstructor = globalThis.Buffer;
  if (bufferConstructor && typeof bufferConstructor.from === 'function') {
    return bufferConstructor.from(bytes).toString('base64');
  }

  throw new Error('Profile photo encoding is unavailable.');
}
