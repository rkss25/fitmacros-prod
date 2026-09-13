import { optimizeFoodScanImage } from '../../lib/images/imageUtility';
import { decodeBarcodeFromImageFile } from './barcodeImageDecoder';
import { blobToBase64, estimateFoodPhoto, lookupBarcodeProduct } from './scannerApi';

import {
  buildScannerResultPayload,
  getScannerErrorMessage,
  getScannerProcessingMessage,
  normalizeScannerBarcode,
} from './scannerProcessingContract';

export {
  getScannerErrorMessage,
  getScannerProcessingMessage,
  normalizeScannerBarcode,
} from './scannerProcessingContract';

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

  const result = buildScannerResultPayload(response.payload, 'barcode');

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

  const result = buildScannerResultPayload(response.payload, 'food_photo');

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
