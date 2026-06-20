import { optimizeImageForWeb, optimizedImageDefaults } from './optimizeImageForWeb';

export const FOOD_SCAN_IMAGE_OPTIMIZATION = {
  ...optimizedImageDefaults,
  targetBytes: 140 * 1024,
  hardMaxBytes: 250 * 1024,
  maxDimension: 1080,
  minDimension: 640,
};

export function optimizeFoodScanImage(file) {
  return optimizeImageForWeb(file, {
    ...FOOD_SCAN_IMAGE_OPTIMIZATION,
    invalidMessage: 'Capture a valid food photo.',
    decodeMessage: 'Unable to read this food photo.',
    optimizeMessage: 'Unable to optimize this food photo.',
  });
}
