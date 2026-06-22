import { optimizeFoodScanImage } from '../../lib/images/optimizeFoodScanImage';
import { decodeBarcodeFromImageFile } from './barcodeImageDecoder';
import { blobToBase64, estimateFoodPhoto, lookupBarcodeProduct } from './scannerApi';

const FOOD_PHOTO_ERROR_MESSAGES = Object.freeze({
  food_scan_rate_limited: 'Meal scan is rate-limited right now. Try again later or use Manual.',
  rate_limit_exceeded: 'Meal scan is cooling down. Try again soon or use Manual.',
  food_scan_not_configured: 'Meal scan is not configured yet. Use Manual for now.',
  food_scan_no_estimate: 'We couldn’t estimate this photo. Retake with the food clearly visible or use Manual.',
  food_scan_parse_failed: 'Meal scan returned an unreadable estimate. Try again or use Manual.',
  food_scan_unavailable: 'Meal scan is temporarily unavailable. Try again later or use Manual.',
  scanner_transport_failed: 'Meal scan needs connection. Try again or use Manual.',
  scanner_auth_required: 'Sign in to use Meal Scanner.',
});

const BARCODE_ERROR_MESSAGES = Object.freeze({
  rate_limit_exceeded: 'Barcode scan is cooling down. Try again soon or use Manual.',
  scanner_transport_failed: 'Barcode scanner needs connection. Try again or use Manual.',
  scanner_auth_required: 'Sign in to use Barcode Scanner.',
});

export function getScannerProcessingMessage(mode) {
  return mode === 'food_photo' ? 'Estimating meal…' : 'Reading barcode…';
}

export function getScannerErrorMessage(response = {}, mode = 'barcode') {
  const code = String(response?.code || '').trim();
  if (code === 'rate_limit_exceeded') {
    const retryText = formatRetryAfter(response?.retryAfterSeconds || response?.retryAfterMs / 1000);
    if (retryText) {
      return mode === 'food_photo'
        ? `Meal scan is cooling down. Try again in ${retryText} or use Manual.`
        : `Barcode scan is cooling down. Try again in ${retryText} or use Manual.`;
    }
  }
  const fallback = mode === 'food_photo'
    ? 'Unable to estimate this meal photo. Try again or use Manual.'
    : 'Scanner could not read this item. Try again or use Manual.';
  const messageMap = mode === 'food_photo' ? FOOD_PHOTO_ERROR_MESSAGES : BARCODE_ERROR_MESSAGES;

  return messageMap[code] || response?.error || fallback;
}

function formatRetryAfter(rawSeconds = 0) {
  const seconds = Math.max(0, Math.ceil(Number(rawSeconds || 0)));
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  if (seconds < 60) return `${seconds} second${seconds === 1 ? '' : 's'}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
}

export function normalizeScannerBarcode(value) {
  return String(value || '').replace(/[^0-9]/g, '').slice(0, 32);
}

function buildResultPayload(payload, type) {
  const result = payload?.result || payload?.product || payload?.estimate || null;
  return result ? { ...result, type } : null;
}

export async function processBarcodeCapture(file) {
  const barcode = normalizeScannerBarcode(await decodeBarcodeFromImageFile(file));

  if (!barcode) {
    return {
      ok: false,
      code: 'barcode_unreadable',
      error: 'Barcode was not readable. Try again or use Manual.',
    };
  }

  return lookupBarcodeValue(barcode);
}

export async function lookupBarcodeValue(rawBarcode) {
  const barcode = normalizeScannerBarcode(rawBarcode);

  if (!barcode || barcode.length < 6) {
    return {
      ok: false,
      code: 'barcode_invalid',
      error: 'Enter a valid barcode.',
    };
  }

  const response = await lookupBarcodeProduct(barcode);

  if (!response.ok) {
    const fallbackResult = response.result
      ? { ...response.result, barcode, type: 'barcode' }
      : null;

    return {
      ok: Boolean(fallbackResult),
      result: fallbackResult,
      code: response.code || 'barcode_lookup_failed',
      error: getScannerErrorMessage(response, 'barcode') || 'Product was not found. Try again or use Manual.',
    };
  }

  const result = buildResultPayload(response.payload, 'barcode');

  if (!result) {
    return {
      ok: false,
      code: 'barcode_not_found',
      error: 'Product was not found. Try again or use Manual.',
    };
  }

  return {
    ok: true,
    result: { ...result, barcode, type: 'barcode' },
  };
}

export async function processFoodPhotoCapture(file) {
  const optimizedImage = await optimizeFoodScanImage(file);
  const imageBase64 = await blobToBase64(optimizedImage.blob);
  const response = await estimateFoodPhoto({
    imageBase64,
    contentType: optimizedImage.contentType,
    width: optimizedImage.width,
    height: optimizedImage.height,
    sizeBytes: optimizedImage.sizeBytes,
  });

  if (!response.ok) {
    return {
      ok: false,
      code: response.code || 'food_scan_unavailable',
      error: getScannerErrorMessage(response, 'food_photo'),
    };
  }

  const result = buildResultPayload(response.payload, 'food_photo');

  if (!result) {
    return {
      ok: false,
      code: 'food_scan_no_estimate',
      error: getScannerErrorMessage({ code: 'food_scan_no_estimate' }, 'food_photo'),
    };
  }

  return {
    ok: true,
    result: { ...result, type: 'food_photo' },
  };
}

export async function processScannerCapture(mode, file) {
  return mode === 'barcode'
    ? processBarcodeCapture(file)
    : processFoodPhotoCapture(file);
}
