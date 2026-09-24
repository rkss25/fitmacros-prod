import * as ImagePicker from 'expo-image-picker';
import { prepareNativeFoodScanPhoto } from '@/features/assisted-entry/native/nativeFoodPhotoPreparation';

export async function pickFoodPhoto(camera = false) {
  const permission = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new Error(`Allow ${camera ? 'camera' : 'photo library'} access to add a food photo.`);
  const options = { mediaTypes: ['images'] as ImagePicker.MediaType[], allowsEditing: true, quality: 1 };
  const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets?.[0]?.uri) return null;
  const { display, thumbnail } = await prepareNativeFoodScanPhoto(result.assets[0].uri);
  return { foodImage: { source: 'pending_upload', previewUrl: display.uri, contentType: display.contentType, width: display.width, height: display.height, sizeBytes: display.sizeBytes }, pendingFoodImage: { ...display, thumbnailBase64: thumbnail.imageBase64, thumbnailContentType: thumbnail.contentType, thumbnailWidth: thumbnail.width, thumbnailHeight: thumbnail.height, thumbnailSizeBytes: thumbnail.sizeBytes } };
}
