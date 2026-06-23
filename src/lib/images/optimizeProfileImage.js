import { optimizeImageForWeb } from './optimizeImageForWeb';

const PROFILE_IMAGE_MAX_DIMENSION = 900;
const PROFILE_IMAGE_TARGET_BYTES = 120 * 1024;
const PROFILE_IMAGE_HARD_MAX_BYTES = 250 * 1024;

export async function optimizeProfileImage(file, options = {}) {
  const optimized = await optimizeImageForWeb(file, {
    maxDimension: Number(options.maxDimension || options.maxSize || PROFILE_IMAGE_MAX_DIMENSION),
    targetBytes: Number(options.targetBytes || PROFILE_IMAGE_TARGET_BYTES),
    hardMaxBytes: Number(options.hardMaxBytes || PROFILE_IMAGE_HARD_MAX_BYTES),
    invalidMessage: 'Select a valid profile photo.',
    decodeMessage: 'Unable to read this profile photo.',
    optimizeMessage: 'Unable to optimize this profile photo.',
  });

  return optimized.blob;
}

export async function optimizeProfileImageForWeb(file, options = {}) {
  return optimizeProfileImage(file, options);
}
