import type { PlatformServiceAdapter } from '../serviceAdapter';

export type PickedImage = Readonly<{
  uri: string;
}>;

export type MediaPickerServiceImplementation = Readonly<{
  pickImageFromLibrary: () => Promise<PickedImage | null>;
}>;

export type MediaPickerService = PlatformServiceAdapter<MediaPickerServiceImplementation>;
