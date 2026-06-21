import { BrowserMultiFormatReader } from '@zxing/browser';

function loadImageFromObjectUrl(objectUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('barcode_image_decode_failed'));
    image.src = objectUrl;
  });
}

export async function decodeBarcodeFromImageFile(file) {
  if (!file || !(file instanceof Blob) || !String(file.type || '').startsWith('image/')) {
    throw new Error('Capture a valid barcode photo.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await loadImageFromObjectUrl(objectUrl);
    const reader = new BrowserMultiFormatReader();
    const result = await reader.decodeFromImageElement(image);
    return String(result?.getText?.() || '').trim();
  } catch {
    return '';
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
