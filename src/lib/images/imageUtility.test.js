import { describe, expect, it } from 'vitest';

import { calculateCameraGuideCrop, getCameraGuideFrame } from './cameraGuideFrames';
import { calculateCenteredAspectCrop, calculateCenteredSourceCrop, getAutoPortraitCanvasDimensions, getFoodImageDisplayFrame } from './imageUtility';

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


describe('getAutoPortraitCanvasDimensions', () => {
  it('rotates landscape food camera captures into portrait output when requested', () => {
    expect(getAutoPortraitCanvasDimensions({
      sourceWidth: 1280,
      sourceHeight: 720,
      autoRotateLandscapeToPortrait: true,
    })).toEqual({
      width: 720,
      height: 1280,
      rotateClockwise: true,
    });
  });

  it('keeps portrait and opt-out captures in their original orientation', () => {
    expect(getAutoPortraitCanvasDimensions({
      sourceWidth: 720,
      sourceHeight: 1280,
      autoRotateLandscapeToPortrait: true,
    })).toEqual({
      width: 720,
      height: 1280,
      rotateClockwise: false,
    });

    expect(getAutoPortraitCanvasDimensions({
      sourceWidth: 1280,
      sourceHeight: 720,
      autoRotateLandscapeToPortrait: false,
    })).toEqual({
      width: 1280,
      height: 720,
      rotateClockwise: false,
    });
  });
});

describe('calculateCenteredAspectCrop', () => {
  it('takes a centered detail-hero crop matching the display frame', () => {
    expect(calculateCenteredAspectCrop({ sourceWidth: 1200, sourceHeight: 800, aspectRatio: 16 / 10 })).toEqual({
      sourceX: 0,
      sourceY: 25,
      sourceWidth: 1200,
      sourceHeight: 750,
      outputWidth: 1200,
      outputHeight: 750,
    });
  });

  it('takes a centered square crop from wide food photos for thumbnails', () => {
    expect(calculateCenteredAspectCrop({ sourceWidth: 1200, sourceHeight: 800, aspectRatio: 1 })).toEqual({
      sourceX: 200,
      sourceY: 0,
      sourceWidth: 800,
      sourceHeight: 800,
      outputWidth: 800,
      outputHeight: 800,
    });
  });

  it('takes a centered square crop from tall food photos for thumbnails', () => {
    expect(calculateCenteredAspectCrop({ sourceWidth: 800, sourceHeight: 1200, aspectRatio: 1 })).toEqual({
      sourceX: 0,
      sourceY: 200,
      sourceWidth: 800,
      sourceHeight: 800,
      outputWidth: 800,
      outputHeight: 800,
    });
  });
});


describe('getFoodImageDisplayFrame', () => {
  it('normalizes shared food image display variants around the camera guide center', () => {
    expect(getFoodImageDisplayFrame('thumbnail')).toEqual({
      aspectRatio: '1 / 1',
      objectPosition: '50% 50%',
    });
    expect(getFoodImageDisplayFrame('hero')).toEqual({
      aspectRatio: '16 / 10',
      objectPosition: '50% 50%',
    });
  });

  it('falls back to thumbnail framing for unknown variants', () => {
    expect(getFoodImageDisplayFrame('unknown')).toEqual(getFoodImageDisplayFrame('thumbnail'));
  });
});


describe('camera guide framing', () => {
  it('uses the same wide guide framing for meal scan and set meal image', () => {
    expect(getCameraGuideFrame('meal')).toMatchObject({
      cropAspectRatio: 16 / 10,
      cssAspectRatio: '16 / 10',
    });
    expect(getCameraGuideFrame('image')).toMatchObject({
      cropAspectRatio: 16 / 10,
      cssAspectRatio: '16 / 10',
    });
  });

  it('uses the meal guide crop as a real source crop, not only a visual decoration', () => {
    expect(calculateCameraGuideCrop({
      sourceWidth: 1200,
      sourceHeight: 800,
      guideVariant: 'meal',
    })).toEqual({
      sourceX: 0,
      sourceY: 25,
      sourceWidth: 1200,
      sourceHeight: 750,
      outputWidth: 1200,
      outputHeight: 750,
    });
  });

  it('uses a larger square profile guide crop', () => {
    expect(getCameraGuideFrame('profile')).toMatchObject({
      cropAspectRatio: 1,
      cssAspectRatio: '1 / 1',
    });
    expect(calculateCameraGuideCrop({
      sourceWidth: 1200,
      sourceHeight: 800,
      guideVariant: 'profile',
    })).toEqual({
      sourceX: 200,
      sourceY: 0,
      sourceWidth: 800,
      sourceHeight: 800,
      outputWidth: 800,
      outputHeight: 800,
    });
  });
});
