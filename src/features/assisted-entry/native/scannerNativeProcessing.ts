import firebaseDataService from '@/data/firebase/firebaseDataService.native';

import {
  buildScannerResultPayload,
  getScannerErrorMessage,
  normalizeScannerBarcode,
} from '../scannerProcessingContract';

export type NativeScannerResult = Record<string, unknown> & { type: 'barcode' | 'food_photo' };

export async function lookupNativeBarcodeValue(rawBarcode: string) {
  const barcode = normalizeScannerBarcode(rawBarcode);
  if (!barcode || barcode.length < 6) {
    return { ok: false as const, code: 'barcode_invalid', error: 'Enter a valid barcode.' };
  }

  const response = await firebaseDataService.implementation?.scanner.lookupBarcodeProduct(barcode) as any;
  if (!response?.ok) {
    const fallbackResult = response?.result
      ? { ...response.result, barcode, type: 'barcode' as const }
      : null;
    return {
      ok: Boolean(fallbackResult),
      result: fallbackResult,
      code: String(response?.code || 'barcode_lookup_failed'),
      error: getScannerErrorMessage(response || {}, 'barcode'),
    };
  }

  const result = buildScannerResultPayload(response.payload, 'barcode');
  if (!result) {
    return { ok: false as const, code: 'barcode_not_found', error: 'Product was not found. Try again or use Manual.' };
  }

  return { ok: true as const, result: { ...result, barcode, type: 'barcode' as const } };
}

export async function estimateNativeFoodPhoto(payload: {
  imageBase64: string;
  contentType: string;
  width: number;
  height: number;
  sizeBytes: number;
}) {
  const response = await firebaseDataService.implementation?.scanner.estimateFoodPhoto(payload) as any;
  if (!response?.ok) {
    return {
      ok: false as const,
      code: String(response?.code || 'food_scan_unavailable'),
      error: getScannerErrorMessage(response || {}, 'food_photo'),
    };
  }

  const result = buildScannerResultPayload(response.payload, 'food_photo');
  if (!result) {
    return {
      ok: false as const,
      code: 'food_scan_no_estimate',
      error: getScannerErrorMessage({ code: 'food_scan_no_estimate' }, 'food_photo'),
    };
  }

  return { ok: true as const, result: { ...result, type: 'food_photo' as const } };
}
