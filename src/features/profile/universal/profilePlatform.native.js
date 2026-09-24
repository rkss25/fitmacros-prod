import * as ImagePicker from 'expo-image-picker';
import { AppState } from 'react-native';
import { prepareNativeProfilePhoto } from '../native/nativeProfilePhoto';
export const optimizeProfileImage = uri => prepareNativeProfilePhoto(uri);
export const getProfilePhotoPreview = uri => uri;
export const revokeProfilePhotoPreview = () => {};
export function subscribeProfileSessionRecovery(_uid, callback) {
  const subscription = AppState.addEventListener('change', state => { if (state === 'active') callback(); });
  return () => subscription.remove();
}
export async function chooseProfilePhoto(camera = false) {
  const permission = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new Error(`Allow ${camera ? 'camera' : 'photo library'} access to choose your profile photo.`);
  const options = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 };
  const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  return result.canceled ? null : result.assets?.[0]?.uri || null;
}
export const profileImageUri = uri => uri?.startsWith('/') ? `https://fitmacros.app${uri}` : uri;
