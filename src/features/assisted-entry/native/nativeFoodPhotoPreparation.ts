import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_SERVER_IMAGE_BYTES = 250 * 1024;
const MAX_DISPLAY_IMAGE_BYTES = 88 * 1024;
const MAX_THUMBNAIL_IMAGE_BYTES = 28 * 1024;

const SCAN_ATTEMPTS = [
  { width: 1024, compress: 0.58 },
  { width: 860, compress: 0.5 },
  { width: 720, compress: 0.42 },
  { width: 640, compress: 0.34 },
] as const;

const DISPLAY_ATTEMPTS = [
  { width: 560, compress: 0.62 },
  { width: 500, compress: 0.54 },
  { width: 440, compress: 0.46 },
  { width: 380, compress: 0.38 },
] as const;

const THUMBNAIL_ATTEMPTS = [
  { width: 160, compress: 0.58 },
  { width: 144, compress: 0.5 },
  { width: 128, compress: 0.42 },
] as const;

type PreparedNativeImageVariant = {
  uri: string;
  imageBase64: string;
  contentType: 'image/jpeg';
  width: number;
  height: number;
  sizeBytes: number;
};

function estimateBase64Bytes(base64: string) {
  const normalized = String(base64 || '').replace(/\s/g, '');
  const padding = normalized.endsWith('==') ? 2 : normalized.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((normalized.length * 3) / 4) - padding);
}

async function prepareVariant(
  uri: string,
  attempts: ReadonlyArray<{ width: number; compress: number }>,
  hardMaxBytes: number,
  errorMessage: string,
): Promise<PreparedNativeImageVariant> {
  let lastBase64 = '';

  for (const attempt of attempts) {
    const context = ImageManipulator.manipulate(uri);
    context.resize({ width: attempt.width, height: null });
    const rendered = await context.renderAsync();
    const result = await rendered.saveAsync({
      compress: attempt.compress,
      format: SaveFormat.JPEG,
      base64: true,
    });
    const imageBase64 = String(result.base64 || '').replace(/\s/g, '');
    lastBase64 = imageBase64;
    const sizeBytes = estimateBase64Bytes(imageBase64);
    if (imageBase64 && sizeBytes > 0 && sizeBytes <= hardMaxBytes) {
      return {
        uri: result.uri,
        imageBase64,
        contentType: 'image/jpeg',
        width: result.width,
        height: result.height,
        sizeBytes,
      };
    }
  }

  const error = new Error(errorMessage) as Error & { code?: string };
  error.code = lastBase64 ? 'food_scan_image_too_large' : 'food_scan_image_prepare_failed';
  throw error;
}

export async function prepareNativeFoodScanPhoto(uri: string) {
  const scan = await prepareVariant(
    uri,
    SCAN_ATTEMPTS,
    MAX_SERVER_IMAGE_BYTES,
    'This photo is still too large to scan. Move closer to the meal and try again.',
  );
  const display = await prepareVariant(
    uri,
    DISPLAY_ATTEMPTS,
    MAX_DISPLAY_IMAGE_BYTES,
    'Unable to prepare this meal photo for saving.',
  );
  const thumbnail = await prepareVariant(
    uri,
    THUMBNAIL_ATTEMPTS,
    MAX_THUMBNAIL_IMAGE_BYTES,
    'Unable to prepare this meal photo thumbnail.',
  );

  return { scan, display, thumbnail };
}

export const nativeFoodPhotoPreparationInternals = Object.freeze({
  estimateBase64Bytes,
  maxServerImageBytes: MAX_SERVER_IMAGE_BYTES,
  maxDisplayImageBytes: MAX_DISPLAY_IMAGE_BYTES,
  maxThumbnailImageBytes: MAX_THUMBNAIL_IMAGE_BYTES,
});
