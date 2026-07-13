import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const bottomComposerProps = [];

vi.mock('./BottomComposer', () => ({
  default: ({ open, title, footer, children, ...props }) => {
    bottomComposerProps.push({ open, title, footer, ...props });

    return open ? (
      <section aria-label={props.ariaLabel || title}>
        {children}
        {footer ? <footer data-testid="camera-composer-footer">{footer}</footer> : null}
      </section>
    ) : null;
  },
}));

import CameraComposerView from './CameraComposerView';

describe('CameraComposerView', () => {
  beforeEach(() => {
    cleanup();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    cleanup();
    bottomComposerProps.length = 0;
    vi.useRealTimers();
  });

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


  it('renders shared flash and switch camera controls without moving the capture center slot', () => {
    const onToggleFlash = vi.fn();
    const onSwitchCamera = vi.fn();
    const onCapture = vi.fn();

    render(
      <CameraComposerView
        open
        title="Set meal image"
        showZoomControls
        zoomPresets={[{ label: '1x', value: 1, active: true }]}
        showCaptureButton
        onCapture={onCapture}
        showFlashToggle
        flashSupported
        onToggleFlash={onToggleFlash}
        showCameraSwitch
        cameraSwitchSupported
        onSwitchCamera={onSwitchCamera}
      />
    );

    const flashButton = screen.getByRole('button', { name: 'Turn capture flash on' });
    const switchButton = screen.getByRole('button', { name: 'Switch camera' });
    const captureButton = screen.getByRole('button', { name: 'Capture photo' });

    fireEvent.click(flashButton);
    fireEvent.click(switchButton);
    fireEvent.click(captureButton);

    const zoomSurface = screen.getByLabelText('Camera zoom controls');

    expect(flashButton.closest('[class*="utilityControlRow"]')).toBeTruthy();
    expect(flashButton.closest('[class*="utilitySlotStart"]')).toBeTruthy();
    expect(screen.getByRole('button', { name: '1x' }).closest('[class*="utilitySlotCenter"]')).toBeTruthy();
    expect(zoomSurface.className).toContain('cameraControlSurfaceFaded');
    expect(zoomSurface.querySelector('[class*="zoomSelectionIndicator"]')).toBeTruthy();
    expect(zoomSurface.style.getPropertyValue('--camera-zoom-active-index')).toBe('0');
    expect(captureButton.closest('[class*="captureControlCenter"]')).toBeTruthy();
    expect(captureButton.closest('[class*="bottomControlRow"]')).toBeTruthy();
    expect(switchButton.closest('[class*="utilitySlotEnd"]')).toBeTruthy();
    expect(flashButton.className).toContain('cameraControlSurface');
    expect(switchButton.className).toContain('cameraControlSurface');
    expect(onToggleFlash).toHaveBeenCalledTimes(1);
    expect(onSwitchCamera).toHaveBeenCalledTimes(1);
    expect(onCapture).toHaveBeenCalledTimes(1);
    expect(bottomComposerProps.at(-1)).toMatchObject({
      surface: 'camera',
      showHeader: false,
      footer: null,
    });
  });

  it('keeps cancel and confirm in the lower decision row with matched availability behavior', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <CameraComposerView
        open
        title="Set meal image"
        onCancel={onCancel}
        onConfirm={onConfirm}
        confirmTitle="Use photo"
      />
    );

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    const confirmButton = screen.getByRole('button', { name: 'Use photo' });

    expect(cancelButton.closest('[class*="bottomControlRow"]')).toBeTruthy();
    expect(confirmButton.closest('[class*="bottomControlRow"]')).toBeTruthy();
    expect(cancelButton.closest('[class*="decisionSlotStart"]')).toBeTruthy();
    expect(confirmButton.closest('[class*="decisionSlotEnd"]')).toBeTruthy();
    expect(cancelButton).toHaveAttribute('data-surface', 'always');
    expect(cancelButton.className).toContain('cameraControlSurface');

    fireEvent.click(cancelButton);
    fireEvent.click(confirmButton);

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });


  it('keeps barcode/no-capture decision controls aligned to the shared capture row height', () => {
    const css = readFileSync('src/components/ui/CameraComposerView.module.css', 'utf8');

    expect(css).toContain('.bottomControlRow');
    expect(css).toContain('min-height: 58px;');
    expect(css).toContain('grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);');
  });


  it('uses one delayed visibility behavior for flash, zoom, and switch without sharing active state', () => {
    vi.useFakeTimers();

    function CameraControlsHarness() {
      const [flashEnabled, setFlashEnabled] = React.useState(false);

      return (
        <CameraComposerView
          open
          title="Set meal image"
          showZoomControls
          zoomControlsActive={false}
          zoomPresets={[{ label: '1x', value: 1, active: true }]}
          onZoomPreset={vi.fn()}
          showFlashToggle
          flashEnabled={flashEnabled}
          flashSupported
          onToggleFlash={() => setFlashEnabled((current) => !current)}
          showCameraSwitch
          cameraSwitchSupported
          onSwitchCamera={vi.fn()}
        />
      );
    }

    render(<CameraControlsHarness />);

    const zoomSurface = screen.getByLabelText('Camera zoom controls');
    const zoomButton = screen.getByRole('button', { name: '1x' });
    const flashButton = screen.getByRole('button', { name: 'Turn capture flash on' });
    const switchButton = screen.getByRole('button', { name: 'Switch camera' });

    expect(zoomSurface.className).toContain('cameraControlSurfaceFaded');
    expect(flashButton.className).toContain('cameraControlSurfaceFaded');
    expect(switchButton.className).toContain('cameraControlSurfaceFaded');

    fireEvent.click(zoomButton);

    expect(zoomSurface.className).not.toContain('cameraControlSurfaceFaded');
    expect(flashButton.className).toContain('cameraControlSurfaceFaded');
    expect(switchButton.className).toContain('cameraControlSurfaceFaded');

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(zoomSurface.className).toContain('cameraControlSurfaceFaded');

    fireEvent.click(flashButton);

    const enabledFlashButton = screen.getByRole('button', { name: 'Turn capture flash off' });
    expect(enabledFlashButton.className).not.toContain('cameraControlSurfaceFaded');
    expect(zoomSurface.className).toContain('cameraControlSurfaceFaded');
    expect(switchButton.className).toContain('cameraControlSurfaceFaded');

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(enabledFlashButton.className).toContain('cameraControlSurfaceFaded');

    fireEvent.focus(enabledFlashButton);

    expect(enabledFlashButton.className).not.toContain('cameraControlSurfaceFaded');

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(enabledFlashButton.className).toContain('cameraControlSurfaceFaded');

    fireEvent.click(switchButton);

    expect(switchButton.className).not.toContain('cameraControlSurfaceFaded');
    expect(zoomSurface.className).toContain('cameraControlSurfaceFaded');
    expect(enabledFlashButton.className).toContain('cameraControlSurfaceFaded');

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(switchButton.className).toContain('cameraControlSurfaceFaded');
  });

  it('shows the tap focus guide only after real focus succeeds', async () => {
    const onTapFocus = vi.fn().mockResolvedValue(true);

    render(
      <CameraComposerView
        open
        title="Set meal image"
        variant="mealImage"
        onTapFocus={onTapFocus}
      />
    );

    const video = screen.getByLabelText('Meal image camera preview');
    video.parentElement.getBoundingClientRect = () => ({
      left: 10,
      top: 20,
      width: 200,
      height: 100,
      right: 210,
      bottom: 120,
      x: 10,
      y: 20,
      toJSON: () => {},
    });

    fireEvent.pointerDown(video, { clientX: 60, clientY: 45 });

    expect(onTapFocus).toHaveBeenCalledWith(expect.objectContaining({
      x: 0.25,
      y: 0.25,
      xPercent: 25,
      yPercent: 25,
    }));
    expect(document.querySelector('[class*="tapFocusIndicator"]')).toBeFalsy();

    await waitFor(() => {
      expect(document.querySelector('[class*="tapFocusIndicator"]')).toBeTruthy();
    });
  });

  it('does not show a fake tap focus guide when hardware focus is unsupported', async () => {
    const onTapFocus = vi.fn().mockResolvedValue(false);

    render(
      <CameraComposerView
        open
        title="Set meal image"
        variant="mealImage"
        onTapFocus={onTapFocus}
      />
    );

    const video = screen.getByLabelText('Meal image camera preview');
    video.parentElement.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    fireEvent.pointerDown(video, { clientX: 50, clientY: 50 });

    expect(onTapFocus).toHaveBeenCalledTimes(1);

    await act(async () => {
      await Promise.resolve();
    });

    expect(document.querySelector('[class*="tapFocusIndicator"]')).toBeFalsy();
  });


  it('can hide the composer title row while preserving an accessible dialog label', () => {
    bottomComposerProps.length = 0;

    render(
      <CameraComposerView
        open
        title=""
        ariaLabel="Meal Scanner"
        showHeader={false}
        variant="mealScan"
      />
    );

    expect(bottomComposerProps).toHaveLength(1);
    expect(bottomComposerProps[0]).toMatchObject({
      title: '',
      ariaLabel: 'Meal Scanner',
      showHeader: false,
    });
  });

  it('keeps the shared camera composer body flush without the normal composer footer', () => {
    bottomComposerProps.length = 0;

    render(
      <CameraComposerView
        open
        title="Set meal image"
        variant="mealImage"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(bottomComposerProps).toHaveLength(1);
    expect(bottomComposerProps[0]).toMatchObject({
      bodyPadding: 'none',
      heightMode: 'fixed',
      surface: 'camera',
      footer: null,
    });
    expect(bottomComposerProps[0]).not.toHaveProperty('heightRatio');
    expect(bottomComposerProps[0]).not.toHaveProperty('minHeightRatio');
    expect(screen.queryByTestId('camera-composer-footer')).not.toBeInTheDocument();
  });
});
