import { describe, expect, it } from 'vitest';

import { resolvePreviewCaptureHostGeometry, resolvePreviewModalTextViewportHeights, resolvePreviewModalViewportGeometry } from './modalGeometry';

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

describe('Preview modal text viewport geometry', () => {
  it('fits short content without reserving the five-line region', () => {
    expect(resolvePreviewModalTextViewportHeights(38, 19, 95, 152)).toEqual({
      collapsedHeight: 38,
      expandedHeight: 38,
    });
    expect(resolvePreviewModalTextViewportHeights(19, 19, 95, 152)).toEqual({
      collapsedHeight: 19,
      expandedHeight: 19,
    });
  });

  it('keeps longer text scrollable with the existing collapsed/expanded limits', () => {
    expect(resolvePreviewModalTextViewportHeights(114, 19, 95, 152)).toEqual({
      collapsedHeight: 95,
      expandedHeight: 114,
    });
    expect(resolvePreviewModalTextViewportHeights(420, 19, 95, 152)).toEqual({
      collapsedHeight: 95,
      expandedHeight: 152,
    });
  });

  it('handles unmeasured and fractional sizes consistently on all platforms', () => {
    expect(resolvePreviewModalTextViewportHeights(0, 19, 95, 152).collapsedHeight).toBe(19);
    expect(resolvePreviewModalTextViewportHeights(Number.NaN, 19, 95, 152).collapsedHeight).toBe(19);
    expect(resolvePreviewModalTextViewportHeights(40.4, 19, 95, 152).collapsedHeight).toBe(41);
  });
});

describe('Preview capture workspace geometry', () => {
  it('centers a desktop camera within the approved workable width and viewport height', () => {
    expect(resolvePreviewCaptureHostGeometry(1440, 1440, 900, true)).toEqual({
      contained: true,
      width: 640,
      height: 820,
    });
    expect(resolvePreviewCaptureHostGeometry(1000, 1000, 600, true)).toEqual({
      contained: true,
      width: 640,
      height: 552,
    });
  });

  it('respects both viewport gutters and the authenticated workspace width', () => {
    expect(resolvePreviewCaptureHostGeometry(768, 768, 500, true)).toEqual({
      contained: true,
      width: 640,
      height: 452,
    });
    expect(resolvePreviewCaptureHostGeometry(780, 900, 600, true)).toEqual({
      contained: true,
      width: 640,
      height: 552,
    });
  });

  it('keeps mobile browser and landscape phone capture immersive', () => {
    expect(resolvePreviewCaptureHostGeometry(390, 390, 844, true)).toEqual({
      contained: false,
      width: 390,
      height: 844,
    });
    expect(resolvePreviewCaptureHostGeometry(844, 844, 390, true)).toEqual({
      contained: false,
      width: 844,
      height: 390,
    });
  });

  it('keeps iOS and Android native capture immersive even on tablets', () => {
    expect(resolvePreviewCaptureHostGeometry(1024, 1024, 1366, false)).toEqual({
      contained: false,
      width: 1024,
      height: 1366,
    });
    expect(resolvePreviewCaptureHostGeometry(390, 390, 844, false)).toEqual({
      contained: false,
      width: 390,
      height: 844,
    });
  });

  it('never produces invalid frame dimensions from unavailable measurements', () => {
    expect(resolvePreviewCaptureHostGeometry(Number.NaN, 1024, 800, true)).toEqual({
      contained: true,
      width: 0,
      height: 752,
    });
  });
});
