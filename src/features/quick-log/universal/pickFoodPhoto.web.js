import * as ImagePicker from 'expo-image-picker';
import { optimizeFoodImage, blobToObjectUrl } from '@/lib/images/imageUtility';

export async function pickFoodPhoto(camera = false) {
  const options = { mediaTypes: ['images'], allowsEditing: true, quality: 1 };
  const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets?.[0]?.uri) return null;
  const asset = result.assets[0];
  const blob = asset.file || await fetch(asset.uri).then(response => response.blob());
  const image = await optimizeFoodImage(blob);
  return { foodImage: { source: 'pending_upload', previewUrl: await blobToObjectUrl(image.blob), contentType: image.contentType, width: image.width, height: image.height, sizeBytes: image.sizeBytes }, pendingFoodImage: image };
}
