import { beforeEach, describe, expect, it, vi } from 'vitest';

const optimizeFoodScanImageMock = vi.fn();
const blobToBase64Mock = vi.fn();
const estimateFoodPhotoMock = vi.fn();
const lookupBarcodeProductMock = vi.fn();
const decodeBarcodeFromImageFileMock = vi.fn();

vi.mock('../../lib/images/optimizeFoodScanImage', () => ({
  optimizeFoodScanImage: optimizeFoodScanImageMock,
}));

vi.mock('./barcodeImageDecoder', () => ({
  decodeBarcodeFromImageFile: decodeBarcodeFromImageFileMock,
}));

vi.mock('./scannerApi', () => ({
  blobToBase64: blobToBase64Mock,
  estimateFoodPhoto: estimateFoodPhotoMock,
  lookupBarcodeProduct: lookupBarcodeProductMock,
}));

const {
  getScannerErrorMessage,
  getScannerProcessingMessage,
  processFoodPhotoCapture,
} = await import('./scannerCaptureProcessors');

describe('scannerCaptureProcessors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns scanner-specific processing copy', () => {
    expect(getScannerProcessingMessage('food_photo')).toBe('Estimating meal…');
    expect(getScannerProcessingMessage('barcode')).toBe('Reading barcode…');
  });

  it('maps provider rate limits to Meal Scanner copy', () => {
    expect(getScannerErrorMessage({ code: 'food_scan_rate_limited' }, 'food_photo'))
      .toBe('Meal scan is rate-limited right now. Try again later or use Manual.');
  });



  it('keeps scanner cooldown copy calm when a wait time is available', () => {
    expect(getScannerErrorMessage({
      code: 'rate_limit_exceeded',
      retryAfterSeconds: 17,
    }, 'food_photo')).toBe('Give Meal Scanner a moment, then try again or use Manual.');
  });

  it('maps daily scan limits to quota guidance', () => {
    expect(getScannerErrorMessage({ code: 'food_scan_daily_limit_reached' }, 'food_photo'))
      .toBe('Meal Scan daily limit reached. Use Manual or try again tomorrow.');
    expect(getScannerErrorMessage({ code: 'barcode_daily_limit_reached' }, 'barcode'))
      .toBe('Barcode Scan daily limit reached. Use Manual or try again tomorrow.');
  });

  it('maps empty food-photo estimates to retake guidance', () => {
    expect(getScannerErrorMessage({ code: 'food_scan_no_estimate' }, 'food_photo'))
      .toBe('We couldn’t estimate this photo. Retake with the food clearly visible or use Manual.');
  });

  it('preserves food-photo error codes from the scanner API response', async () => {
    const sourceFile = new File(['fake'], 'meal.jpg', { type: 'image/jpeg' });
    const optimizedBlob = new Blob(['compressed'], { type: 'image/jpeg' });
    optimizeFoodScanImageMock.mockResolvedValue({
      blob: optimizedBlob,
      contentType: 'image/jpeg',
      width: 900,
      height: 700,
      sizeBytes: 12345,
    });
    blobToBase64Mock.mockResolvedValue('base64-image');
    estimateFoodPhotoMock.mockResolvedValue({
      ok: false,
      code: 'food_scan_rate_limited',
      error: 'provider rate limited',
    });

    const result = await processFoodPhotoCapture(sourceFile);

    expect(result).toMatchObject({
      ok: false,
      code: 'food_scan_rate_limited',
      error: 'Meal scan is rate-limited right now. Try again later or use Manual.',
    });
    expect(estimateFoodPhotoMock).toHaveBeenCalledWith({
      imageBase64: 'base64-image',
      contentType: 'image/jpeg',
      width: 900,
      height: 700,
      sizeBytes: 12345,
    });
  });
});
