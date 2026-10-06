import { describe, expect, it } from 'vitest';

import { buildCameraZoomPresets, normalizeCameraZoomValue } from './cameraHardwareControls';

describe('cameraHardwareControls zoom presets', () => {
  it('uses only canonical 0.5x / 1x / 2x presets supported by the local camera range', () => {
    expect(buildCameraZoomPresets({ supported: true, min: 0.5, max: 10, current: 1 }, 1)).toEqual([
      { label: '0.5x', value: 0.5, active: false },
      { label: '1x', value: 1, active: true },
      { label: '2x', value: 2, active: false },
    ]);
  });

  it('never exposes the raw digital maximum as a user-facing preset', () => {
    const labels = buildCameraZoomPresets({ supported: true, min: 0.5, max: 10, current: 1 }, 1).map((preset) => preset.label);
    expect(labels).toEqual(['0.5x', '1x', '2x']);
    expect(labels).not.toContain('10x');
  });

  it('prefers runtime-reported quick zoom factors when the camera platform provides them', () => {
    const labels = buildCameraZoomPresets({
      supported: true,
      min: 0.5,
      max: 8,
      current: 1,
      quickZoomFactors: [0.5, 1, 3, 5],
    }, 1).map((preset) => preset.label);

    expect(labels).toEqual(['0.5x', '1x', '3x', '5x']);
  });

  it('removes presets that fall outside the active camera range', () => {
    expect(buildCameraZoomPresets({ supported: true, min: 1, max: 1.5, current: 1 }, 1)).toEqual([
      { label: '1x', value: 1, active: true },
    ]);
  });

  it('clamps arbitrary zoom values to the active camera range', () => {
    const capabilities = { supported: true, min: 0.5, max: 2, current: 1 };
    expect(normalizeCameraZoomValue(0.1, capabilities)).toBe(0.5);
    expect(normalizeCameraZoomValue(3, capabilities)).toBe(2);
  });
});
