import { describe, expect, it } from 'vitest';

import { resolvePreviewModalViewportGeometry } from './modalGeometry';

describe('Modernization Preview modal viewport geometry', () => {
  it('keeps desktop modal height inside the shared ratio', () => {
    expect(resolvePreviewModalViewportGeometry(900, 560)).toEqual({
      availableHeight: 860,
      maxHeight: 756,
      minHeight: 560,
    });
  });

  it('keeps portrait mobile Voice geometry at its requested height when space allows', () => {
    expect(resolvePreviewModalViewportGeometry(844, 560)).toEqual({
      availableHeight: 804,
      maxHeight: 709,
      minHeight: 560,
    });
  });

  it('clamps mobile landscape Voice geometry to the actual modal height', () => {
    expect(resolvePreviewModalViewportGeometry(390, 440)).toEqual({
      availableHeight: 350,
      maxHeight: 328,
      minHeight: 328,
    });
  });

  it('never lets the shared minimum force a modal beyond a very short viewport', () => {
    expect(resolvePreviewModalViewportGeometry(180, 440)).toEqual({
      availableHeight: 140,
      maxHeight: 140,
      minHeight: 140,
    });
  });

  it('normalizes invalid viewport input without producing negative geometry', () => {
    expect(resolvePreviewModalViewportGeometry(Number.NaN, 440)).toEqual({
      availableHeight: 0,
      maxHeight: 0,
      minHeight: 0,
    });
  });
});
