import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type PickedImage = Readonly<{
  uri: string;
}>;

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to prepare the selected image.'));
    reader.onload = () => {
      const value = typeof reader.result === 'string' ? reader.result : '';
      if (!value) {
        reject(new Error('Unable to prepare the selected image.'));
        return;
      }
      resolve(value);
    };
    reader.readAsDataURL(blob);
  });
}

async function stabilizePickedImageUri(uri: string) {
  if (
    Platform.OS !== 'web'
    || !uri.startsWith('blob:')
    || typeof fetch !== 'function'
    || typeof FileReader === 'undefined'
  ) {
    return uri;
  }

  try {
    const blob = await fetch(uri).then((response) => response.blob());
    const stableUri = await readBlobAsDataUrl(blob);
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(uri);
    }
    return stableUri;
  } catch {
    return uri;
  }
}

async function pickImageFromLibrary(): Promise<PickedImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    allowsMultipleSelection: false,
    quality: 1,
  });
  const asset = !result.canceled ? result.assets?.[0] : undefined;
  if (!asset?.uri) return null;

  return Object.freeze({
    uri: await stabilizePickedImageUri(asset.uri),
  });
}

const mediaPickerService = Object.freeze({
  pickImageFromLibrary,
});

export default mediaPickerService;
