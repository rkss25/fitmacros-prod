import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_EMBEDDED_PROFILE_PHOTO_BYTES = 560 * 1024;
const ATTEMPTS = [
  { width: 640, compress: 0.72 },
  { width: 560, compress: 0.62 },
  { width: 480, compress: 0.54 },
  { width: 400, compress: 0.46 },
  { width: 340, compress: 0.38 },
] as const;

function estimateBase64Bytes(base64: string) {
  const normalized = String(base64 || '').replace(/\s/g, '');
  const padding = normalized.endsWith('==') ? 2 : normalized.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((normalized.length * 3) / 4) - padding);
}

export async function prepareNativeProfilePhoto(uri: string) {
  const sourceUri = String(uri || '').trim();
  if (!sourceUri) {
    throw new Error('Select a valid profile photo.');
  }

  for (const attempt of ATTEMPTS) {
    const context = ImageManipulator.manipulate(sourceUri);
    context.resize({ width: attempt.width, height: attempt.width });
    const rendered = await context.renderAsync();
    const result = await rendered.saveAsync({
      compress: attempt.compress,
      format: SaveFormat.JPEG,
      base64: true,
    });
    const base64 = String(result.base64 || '').replace(/\s/g, '');
    const sizeBytes = estimateBase64Bytes(base64);
    if (base64 && sizeBytes > 0 && sizeBytes <= MAX_EMBEDDED_PROFILE_PHOTO_BYTES) {
      return {
        uri: result.uri,
        base64,
        contentType: 'image/jpeg',
        width: result.width,
        height: result.height,
        sizeBytes,
      };
    }
  }

  throw new Error('Choose a smaller profile photo.');
}

export const nativeProfilePhotoPreparationInternals = Object.freeze({
  maxEmbeddedProfilePhotoBytes: MAX_EMBEDDED_PROFILE_PHOTO_BYTES,
  estimateBase64Bytes,
  attempts: ATTEMPTS,
});
