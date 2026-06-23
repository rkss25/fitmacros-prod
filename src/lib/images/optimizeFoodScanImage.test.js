import { describe, expect, it } from 'vitest';

import { calculateCenteredSourceCrop } from './optimizeFoodScanImage';

describe('calculateCenteredSourceCrop', () => {
  it('keeps the full source frame for camera captures', () => {
    expect(calculateCenteredSourceCrop({ sourceWidth: 1200, sourceHeight: 800, zoomScale: 1 })).toEqual({
      sourceX: 0,
      sourceY: 0,
      sourceWidth: 1200,
      sourceHeight: 800,
      outputWidth: 1200,
      outputHeight: 800,
    });
  });

  it('does not crop the saved frame when visual zoom is applied', () => {
    expect(calculateCenteredSourceCrop({ sourceWidth: 1200, sourceHeight: 800, zoomScale: 2 })).toEqual({
      sourceX: 0,
      sourceY: 0,
      sourceWidth: 1200,
      sourceHeight: 800,
      outputWidth: 1200,
      outputHeight: 800,
    });
  });

  it('normalizes invalid source dimensions to a safe full-frame capture', () => {
    expect(calculateCenteredSourceCrop({ sourceWidth: 0, sourceHeight: 0, zoomScale: 0.5 })).toEqual({
      sourceX: 0,
      sourceY: 0,
      sourceWidth: 1,
      sourceHeight: 1,
      outputWidth: 1,
      outputHeight: 1,
    });
  });
});
