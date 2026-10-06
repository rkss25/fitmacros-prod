import * as ImagePicker from 'expo-image-picker';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { MediaPickerService, MediaPickerServiceImplementation } from './mediaPickerService.contract';

const implementation: MediaPickerServiceImplementation = Object.freeze({
  async pickImageFromLibrary() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      allowsMultipleSelection: false,
      quality: 1,
    });
    const asset = !result.canceled ? result.assets?.[0] : undefined;
    return asset?.uri ? Object.freeze({ uri: asset.uri }) : null;
  },
});

const mediaPickerService: MediaPickerService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'media-picker',
    provider: 'expo-image-picker',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default mediaPickerService;
