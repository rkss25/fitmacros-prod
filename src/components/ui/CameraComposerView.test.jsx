import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('./BottomComposer', () => ({
  default: ({ open, title, footer, children, bodyPadding }) => open ? (
    <section aria-label={title} data-body-padding={bodyPadding}>
      {children}
      {footer}
    </section>
  ) : null,
}));

vi.mock('./ComposerActionBar', () => ({
  default: () => <div data-testid="camera-footer" />,
}));

import CameraComposerView from './CameraComposerView';

describe('CameraComposerView', () => {
  it('centers the refresh fallback inside the camera surface and hides unusable capture controls', () => {
    render(
      <CameraComposerView
        open
        title="Meal Scanner"
        unavailable
        error="Camera unavailable."
        fallbackActionLabel="Refresh camera"
        onFallbackAction={vi.fn()}
        showZoomControls
        zoomPresets={[{ label: '1x', value: 1, active: true }]}
        showCaptureButton
        onCapture={vi.fn()}
      />
    );

    const refreshButton = screen.getByRole('button', { name: 'Refresh camera' });
    expect(refreshButton).toBeInTheDocument();
    expect(refreshButton.closest('[class*="fallbackOverlay"]')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Capture photo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '1x' })).not.toBeInTheDocument();
  });

  it('uses the composer body as the camera media section and supports tap focus feedback', async () => {
    const onFocusPoint = vi.fn().mockResolvedValue(true);
    render(
      <CameraComposerView
        open
        title="Meal Scanner"
        videoRef={React.createRef()}
        onFocusPoint={onFocusPoint}
      />
    );

    const dialog = screen.getByLabelText('Meal Scanner');
    expect(dialog).toHaveAttribute('data-body-padding', 'none');

    const cameraPreview = screen.getByLabelText('Meal Scanner camera preview');
    const cameraPanel = cameraPreview.parentElement;
    const cameraShell = cameraPanel.parentElement;
    vi.spyOn(cameraShell, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(cameraShell, {
      pointerType: 'touch',
      isPrimary: true,
      clientX: 50,
      clientY: 25,
    });

    await waitFor(() => {
      expect(onFocusPoint).toHaveBeenCalledWith({ x: 0.25, y: 0.25 });
    });
  });
});
