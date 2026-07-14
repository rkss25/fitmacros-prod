import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import MealScannerComposer from './MealScannerComposer';

const {
  captureFoodScanImageFileFromVideoMock,
  optimizeFoodImageMock,
  blobToObjectUrlMock,
  startScannerCameraStreamMock,
  getScannerCameraZoomCapabilitiesMock,
  applyScannerCameraZoomMock,
} = vi.hoisted(() => ({
  captureFoodScanImageFileFromVideoMock: vi.fn(),
  optimizeFoodImageMock: vi.fn(),
  blobToObjectUrlMock: vi.fn(),
  startScannerCameraStreamMock: vi.fn(),
  getScannerCameraZoomCapabilitiesMock: vi.fn(),
  applyScannerCameraZoomMock: vi.fn(),
}));

vi.mock('../../lib/images/imageUtility', () => ({
  blobToObjectUrl: blobToObjectUrlMock,
  captureFoodScanImageFileFromVideo: captureFoodScanImageFileFromVideoMock,
  optimizeFoodImage: optimizeFoodImageMock,
}));

vi.mock('./scannerCameraAccess', () => ({
  applyScannerCameraZoom: applyScannerCameraZoomMock,
  getScannerCameraZoomCapabilities: getScannerCameraZoomCapabilitiesMock,
  startScannerCameraStream: startScannerCameraStreamMock,
}));

vi.mock('../../components/ui/CameraComposerView', () => ({
  default: function MockCameraComposerView(props) {
    if (props.videoRef) {
      props.videoRef.current = {
        videoWidth: 1280,
        videoHeight: 960,
      };
    }

    return props.open ? (
      <section aria-label={props.ariaLabel || props.title}>
        <p>{props.status}</p>
        {props.error ? <p>{props.error}</p> : null}
        {props.showCaptureButton ? (
          <button type="button" onClick={props.onCapture} disabled={props.captureDisabled}>
            Capture
          </button>
        ) : null}
        {props.showRetakeButton ? (
          <button type="button" onClick={props.onRetake} disabled={props.retakeDisabled}>
            Retake
          </button>
        ) : null}
        {!props.interactionLocked ? (
          <button type="button" onClick={props.onCancel}>{props.cancelTitle || 'Cancel'}</button>
        ) : null}
        {!props.interactionLocked ? (
          <button type="button" onClick={props.onConfirm}>Use photo</button>
        ) : null}
      </section>
    ) : null;
  },
}));

const sourceFile = new File(['scan'], 'scan.jpg', { type: 'image/jpeg' });
const optimizedBlob = new Blob(['optimized'], { type: 'image/webp' });
const optimizedImage = {
  blob: optimizedBlob,
  contentType: 'image/webp',
  width: 900,
  height: 700,
  sizeBytes: 100000,
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.stubGlobal('URL', {
    ...URL,
    createObjectURL: vi.fn(() => 'blob:captured-meal-scan'),
    revokeObjectURL: vi.fn(),
  });
  captureFoodScanImageFileFromVideoMock.mockResolvedValue(sourceFile);
  optimizeFoodImageMock.mockResolvedValue(optimizedImage);
  blobToObjectUrlMock.mockResolvedValue('blob:meal-scan-photo');
  startScannerCameraStreamMock.mockResolvedValue({
    stream: {},
    stop: vi.fn(),
  });
  getScannerCameraZoomCapabilitiesMock.mockReturnValue({
    supported: false,
    min: 1,
    max: 4,
    step: 0.1,
    current: 1,
  });
  applyScannerCameraZoomMock.mockResolvedValue(false);
});

describe('MealScannerComposer', () => {
  it('uses an accessible scanner label while hiding the composer title row', async () => {
    render(<MealScannerComposer open onClose={vi.fn()} onCapture={vi.fn()} onResult={vi.fn()} />);

    expect(screen.getByRole('region', { name: 'Meal Scanner' })).toBeInTheDocument();
    await waitFor(() => {
      expect(startScannerCameraStreamMock).toHaveBeenCalledTimes(1);
    });
  });

  it('hides retake while a captured photo is still being estimated', async () => {
    const onCapture = vi.fn(() => new Promise(() => {}));

    render(
      <MealScannerComposer
        open
        onClose={vi.fn()}
        onCapture={onCapture}
        onResult={vi.fn()}
      />
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Capture' }));

    await waitFor(() => {
      expect(screen.getByText('Estimating meal…')).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: 'Retake' })).not.toBeInTheDocument();
  });

  it('restarts the camera immediately when retaking after a failed meal estimate', async () => {
    render(
      <MealScannerComposer
        open
        onClose={vi.fn()}
        onCapture={vi.fn(async () => ({
          ok: false,
          error: 'Unable to estimate this photo. Try again or use Manual.',
        }))}
        onResult={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(startScannerCameraStreamMock).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(await screen.findByRole('button', { name: 'Capture' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retake' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retake' }));

    await waitFor(() => {
      expect(startScannerCameraStreamMock).toHaveBeenCalledTimes(2);
    });
  });

  it('passes the captured Meal Scanner photo into the result for the composer photo section', async () => {
    const onResult = vi.fn();

    render(
      <MealScannerComposer
        open
        onClose={vi.fn()}
        onCapture={vi.fn(async () => ({
          ok: true,
          result: {
            type: 'food_photo',
            estimatedFoodName: 'Tea',
            totals: { calories: 2, protein: 0, carbs: 0, fat: 0 },
          },
        }))}
        onResult={onResult}
      />
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Capture' }));
    await waitFor(() => {
      expect(screen.getByText('Ready.')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Use photo' }));

    expect(onResult).toHaveBeenCalledWith(expect.objectContaining({
      foodImage: expect.objectContaining({
        source: 'pending_upload',
        previewUrl: 'blob:meal-scan-photo',
        contentType: 'image/webp',
      }),
      pendingFoodImage: optimizedImage,
    }));
  });

  it('locks close and confirm actions while a meal scan is estimating', async () => {
    const onClose = vi.fn();
    const onCapture = vi.fn(() => new Promise(() => {}));

    render(
      <MealScannerComposer
        open
        onClose={onClose}
        onCapture={onCapture}
        onResult={vi.fn()}
      />
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Capture' }));

    await waitFor(() => {
      expect(screen.getByText('Estimating meal…')).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: 'Close meal scanner' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Use photo' })).not.toBeInTheDocument();
    expect(screen.queryByText('Close meal scan?')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
