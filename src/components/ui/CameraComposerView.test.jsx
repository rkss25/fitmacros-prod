import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('./BottomComposer', () => ({
  default: ({ open, title, footer, children }) => open ? (
    <section aria-label={title}>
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
});
