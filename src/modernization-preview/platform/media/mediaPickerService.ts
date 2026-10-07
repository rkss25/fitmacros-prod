import * as ImagePicker from 'expo-image-picker';

export type PickedImage = Readonly<{
  uri: string;
}>;

async function pickImageFromLibrary(): Promise<PickedImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    allowsMultipleSelection: false,
    quality: 1,
  });
  const asset = !result.canceled ? result.assets?.[0] : undefined;
  return asset?.uri ? Object.freeze({ uri: asset.uri }) : null;
}

const mediaPickerService = Object.freeze({
  pickImageFromLibrary,
});

export default mediaPickerService;
