import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import BarcodeScannerComposer from './BarcodeScannerComposer';

const {
  startScannerCameraDecodeMock,
  lookupBarcodeValueMock,
  optimizeFoodImageMock,
  blobToObjectUrlMock,
  decodeCallbacks,
} = vi.hoisted(() => ({
  startScannerCameraDecodeMock: vi.fn(),
  lookupBarcodeValueMock: vi.fn(),
  optimizeFoodImageMock: vi.fn(),
  blobToObjectUrlMock: vi.fn(),
  decodeCallbacks: [],
}));

vi.mock('../../lib/images/imageUtility', () => ({
  blobToObjectUrl: blobToObjectUrlMock,
  optimizeFoodImage: optimizeFoodImageMock,
}));

vi.mock('@zxing/browser', () => ({
  BrowserMultiFormatReader: vi.fn(function MockBrowserMultiFormatReader() {
    return { reset: vi.fn() };
  }),
}));

vi.mock('./scannerCameraAccess', () => ({
  getScannerCameraErrorMessage: (error) => error?.message || 'Camera unavailable. Enter barcode below.',
  startScannerCameraDecode: startScannerCameraDecodeMock,
}));

vi.mock('./scannerCaptureProcessors', () => ({
  lookupBarcodeValue: lookupBarcodeValueMock,
  normalizeScannerBarcode: (value) => String(value || '').replace(/[^0-9]/g, '').slice(0, 32),
}));



beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', { configurable: true, get: () => 1280 });
  Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', { configurable: true, get: () => 960 });
  decodeCallbacks.length = 0;
  startScannerCameraDecodeMock.mockImplementation(async ({ onDecode }) => {
    decodeCallbacks.push(onDecode);
    return { controls: { stop: vi.fn() } };
  });
  optimizeFoodImageMock.mockResolvedValue({
    blob: new Blob(['optimized'], { type: 'image/webp' }),
    contentType: 'image/webp',
    width: 900,
    height: 700,
    sizeBytes: 100000,
  });
  blobToObjectUrlMock.mockResolvedValue('blob:barcode-scan-photo');
  lookupBarcodeValueMock.mockResolvedValue({
    ok: false,
    error: 'Product not found. Enter barcode manually or add food yourself.',
  });

  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage: vi.fn(),
  });
  vi.spyOn(window.HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,c2Nhbg==');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('BarcodeScannerComposer', () => {
  it('restarts the scanner immediately when retaking after a failed barcode lookup', async () => {
    render(<BarcodeScannerComposer open onClose={vi.fn()} onResult={vi.fn()} />);

    await waitFor(() => {
      expect(startScannerCameraDecodeMock).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      decodeCallbacks[0]?.({ getText: () => '1234567890123' });
      await Promise.resolve();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Scan again' })).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Scan again' }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(startScannerCameraDecodeMock).toHaveBeenCalledTimes(2);
    });
  });

  it('uses the shared accessible scanner heading', async () => {
    render(<BarcodeScannerComposer open onClose={vi.fn()} onResult={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Scan a barcode' })).toBeInTheDocument();
    await waitFor(() => {
      expect(startScannerCameraDecodeMock).toHaveBeenCalledTimes(1);
    });
  });
});
