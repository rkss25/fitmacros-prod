import { describe, expect, it } from 'vitest';

import { calculateCenteredSourceCrop } from './optimizeFoodScanImage';

describe('calculateCenteredSourceCrop', () => {
  it('keeps the full source when zoom is 1x', () => {
    expect(calculateCenteredSourceCrop({ sourceWidth: 1200, sourceHeight: 800, zoomScale: 1 })).toEqual({
      sourceX: 0,
      sourceY: 0,
      sourceWidth: 1200,
      sourceHeight: 800,
      outputWidth: 1200,
      outputHeight: 800,
    });
  });

  it('crops from the center when visual zoom is applied', () => {
    expect(calculateCenteredSourceCrop({ sourceWidth: 1200, sourceHeight: 800, zoomScale: 2 })).toEqual({
      sourceX: 300,
      sourceY: 200,
      sourceWidth: 600,
      sourceHeight: 400,
      outputWidth: 1200,
      outputHeight: 800,
    });
  });

  it('normalizes zoom values below 1x to the full source crop', () => {
    expect(calculateCenteredSourceCrop({ sourceWidth: 1200, sourceHeight: 800, zoomScale: 0.5 })).toEqual({
      sourceX: 0,
      sourceY: 0,
      sourceWidth: 1200,
      sourceHeight: 800,
      outputWidth: 1200,
      outputHeight: 800,
    });
  });
});
