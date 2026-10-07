import type { StyleProp, ViewStyle } from 'react-native';

export type CameraCaptureMode = 'photo' | 'barcode';
export type CameraFacing = 'back' | 'front';

export type CameraPermissionSnapshot = Readonly<{
  granted: boolean;
  canAskAgain: boolean;
}> | null;

export type CameraLensOption = Readonly<{
  id: string;
  label: string;
}>;

export type CameraZoomOption = Readonly<{
  id: string;
  label: string;
  zoomValue: number;
}>;

export type CameraCaptureCapabilities = Readonly<{
  lensOptions: ReadonlyArray<CameraLensOption>;
  defaultLensId?: string;
  zoomOptions: ReadonlyArray<CameraZoomOption>;
  defaultZoomId?: string;
  photoFlashSupported: boolean;
}>;

export type CameraCapturePreviewHandle = Readonly<{
  capturePhoto: (quality?: number) => Promise<string>;
  captureBackdrop: (quality?: number) => Promise<string>;
  applyZoom: (value: number) => Promise<boolean>;
}>;

export type CameraCapturePreviewProps = Readonly<{
  mode: CameraCaptureMode;
  facing: CameraFacing;
  selectedLens?: string;
  flashEnabled: boolean;
  torchEnabled: boolean;
  scanEnabled: boolean;
  style?: StyleProp<ViewStyle>;
  onReady: () => void;
  onError: (message: string) => void;
  onCapabilities: (capabilities: CameraCaptureCapabilities) => void;
  onBarcodeScanned?: (value: string) => void;
}>;

export type CameraPermissionCapability = Readonly<{
  permission: CameraPermissionSnapshot;
  requestPermission: () => Promise<CameraPermissionSnapshot>;
}>;
