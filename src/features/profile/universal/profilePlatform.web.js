import * as ImagePicker from 'expo-image-picker';
import { FIREBASE_SESSION_STATUS, subscribeFirebaseSession } from '@/lib/firebase/sessionController';
export { optimizeProfileImage } from '@/lib/images/imageUtility';
export const getProfilePhotoPreview = file => URL.createObjectURL(file);
export const revokeProfilePhotoPreview = url => URL.revokeObjectURL(url);
export function subscribeProfileSessionRecovery(uid, callback) {
  return subscribeFirebaseSession(state => { if (state.uid === uid && state.status === FIREBASE_SESSION_STATUS.firestoreReady) callback(); });
}
export async function chooseProfilePhoto(camera = false) {
  const options = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 };
  const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? null : result.assets?.[0];
  return asset ? asset.file || await fetch(asset.uri).then(response => response.blob()) : null;
}
export const profileImageUri = uri => uri;
