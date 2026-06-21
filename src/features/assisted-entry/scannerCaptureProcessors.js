import { optimizeFoodScanImage } from '../../lib/images/optimizeFoodScanImage';
import { decodeBarcodeFromImageFile } from './barcodeImageDecoder';
import { blobToBase64, estimateFoodPhoto, lookupBarcodeProduct } from './scannerApi';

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
      error: response.error || 'Product was not found. Try again or use Manual.',
    };
  }

  const result = buildResultPayload(response.payload, 'barcode');

  if (!result) {
    return {
      ok: false,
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
      error: response.error || 'Unable to estimate this meal photo. Try again or use Manual.',
    };
  }

  const result = buildResultPayload(response.payload, 'food_photo');

  if (!result) {
    return {
      ok: false,
      error: 'Unable to estimate this meal photo. Try again or use Manual.',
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
