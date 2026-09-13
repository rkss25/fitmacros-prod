#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const passes = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const check = (condition, message) => (condition ? passes.push(message) : failures.push(message));

function includesAll(relativePath, tokens, label = relativePath) {
  check(exists(relativePath), `${relativePath} exists`);
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(source.includes(token), `${label} includes ${token}`);
}

function excludesAll(relativePath, tokens, label = relativePath) {
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(!source.includes(token), `${label} excludes ${token}`);
}

console.log('Phase 2H native camera/barcode/assisted-entry source audit');

const packageJson = JSON.parse(read('package.json'));
check(packageJson.dependencies?.['expo-camera'] === '~57.0.5', 'Expo Camera is declared at the current Expo SDK 57-compatible patch version');
check(packageJson.dependencies?.['expo-image-manipulator'] === '~57.0.16', 'Expo ImageManipulator is declared at the Expo SDK 57-compatible version');
check(Boolean(packageJson.scripts?.['migration:phase2h:source:validate']), 'Phase 2H source validation script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2h:test']), 'Phase 2H focused test script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2h:validate']), 'Phase 2H dependency-backed validation script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2a2h:source:validate']), 'Phase 2A-2H source composite is registered');

includesAll('app.config.ts', [
  "'expo-camera'",
  "cameraPermission: 'Allow fitmacros to use your camera for barcode and meal scanning.'",
  'microphonePermission: false',
  'recordAudioAndroid: false',
  'barcodeScannerEnabled: true',
], 'Expo CNG camera configuration');

includesAll('src/platform/camera/cameraService.native.ts', [
  "from 'expo-camera'",
  "provider: 'expo-camera'",
  "mode: 'active'",
  'getNativeCameraPermissionState',
  'requestNativeCameraPermission',
], 'native camera platform service');
includesAll('src/platform/camera/cameraService.web.ts', [
  "provider: 'browser-media-zxing'",
  'startScannerCameraDecode',
  'startScannerCameraStream',
], 'web camera platform service');
excludesAll('src/platform/camera/cameraService.web.ts', ['expo-camera'], 'web camera platform service');

includesAll('src/features/assisted-entry/native/useNativeCameraLifecycle.ts', [
  'useCameraPermissions()',
  'AppState.addEventListener',
  "permission?.status === 'undetermined'",
  'requestPermission()',
  'refreshPermission()',
  'Linking.openSettings',
  'canUseCamera',
], 'native camera permission/lifecycle owner');

includesAll('src/features/assisted-entry/native/BarcodeScannerNativeComposer.tsx', [
  'CameraView',
  'barcodeScannerSettings',
  'onBarcodeScanned',
  'enableTorch={torch}',
  'lastScannedRef',
  'requestIdRef',
  'Open settings',
  'Scan again',
  'Use result',
  'normalizeScannerBarcode',
], 'native barcode scanner');
excludesAll('src/features/assisted-entry/native/BarcodeScannerNativeComposer.tsx', [
  '@zxing/browser',
  'navigator.mediaDevices',
  'document.',
  'window.',
], 'native barcode scanner');

includesAll('src/features/assisted-entry/native/MealScannerNativeComposer.tsx', [
  'CameraView',
  'takePictureAsync',
  'prepareNativeFoodScanPhoto',
  'estimateNativeFoodPhoto',
  'enableTorch={torch && facing === \'back\'}',
  'zoom={zoom}',
  "setFacing((value) => value === 'back' ? 'front' : 'back')",
  'requestIdRef',
  'Retake',
  'Use estimate',
  'pendingFoodImage',
  'prepared.scan.imageBase64',
  'prepared.display.imageBase64',
  'prepared.thumbnail.imageBase64',
], 'native meal-photo scanner');
excludesAll('src/features/assisted-entry/native/MealScannerNativeComposer.tsx', [
  'navigator.mediaDevices',
  '@zxing/browser',
  'document.',
  'window.',
], 'native meal-photo scanner');

includesAll('src/features/assisted-entry/native/nativeFoodPhotoPreparation.ts', [
  'ImageManipulator.manipulate(uri)',
  'context.resize',
  'renderAsync()',
  'saveAsync({',
  'SaveFormat.JPEG',
  'MAX_SERVER_IMAGE_BYTES',
  'MAX_DISPLAY_IMAGE_BYTES',
  'MAX_THUMBNAIL_IMAGE_BYTES',
  'SCAN_ATTEMPTS',
  'DISPLAY_ATTEMPTS',
  'THUMBNAIL_ATTEMPTS',
], 'native meal-photo preparation');
excludesAll('src/features/assisted-entry/native/nativeFoodPhotoPreparation.ts', ['manipulateAsync'], 'native meal-photo preparation');

includesAll('src/features/assisted-entry/scannerProcessingContract.js', [
  'getScannerProcessingMessage',
  'getScannerErrorMessage',
  'normalizeScannerBarcode',
  'buildScannerResultPayload',
], 'shared scanner processing contract');
includesAll('src/features/assisted-entry/scannerCaptureProcessors.js', [
  "from './scannerProcessingContract'",
  'buildScannerResultPayload',
], 'web scanner processor shared-contract integration');
includesAll('src/features/assisted-entry/native/scannerNativeProcessing.ts', [
  'firebaseDataService',
  'buildScannerResultPayload',
  'getScannerErrorMessage',
  'lookupNativeBarcodeValue',
  'estimateNativeFoodPhoto',
], 'native scanner processor shared-contract integration');

includesAll('src/lib/firebase/scannerRepo.native.ts', [
  'postNativeAuthenticatedFunction',
  "lookupBarcodeProduct",
  "estimateFoodPhoto",
], 'native scanner repository');
includesAll('src/lib/firebase/foodImageRepo.native.ts', [
  'sanitizeFoodImageForWrite',
  "postNativeAuthenticatedFunction('uploadMealImage'",
  "postNativeAuthenticatedFunction('getMealImageDataUrl'",
  "postNativeAuthenticatedFunction('deleteMealImage'",
  'resolveFoodImageForSave',
  'thumbnailBase64',
  'getFoodImageThumbnailStoragePath',
  "variant !== 'thumbnail'",
  'export async function deleteFoodImage(foodImage:',
], 'native food-image repository');
includesAll('src/data/firebase/firebaseDataService.native.ts', [
  "import * as scannerModule from '@/lib/firebase/scannerRepo.native'",
  "import * as foodImagesModule from '@/lib/firebase/foodImageRepo.native'",
  'scanner: scannerModule',
  'foodImages: foodImagesModule',
  "mode: 'active'",
], 'native Firebase scanner/image activation');

for (const file of [
  'src/features/quick-log/native/QuickLogNativeScreen.tsx',
  'src/features/templates/native/FoodLibraryNativeScreen.tsx',
]) {
  includesAll(file, [
    'BarcodeScannerNativeComposer',
    'MealScannerNativeComposer',
    'buildMealFormFromScannerResult',
    'resolveFoodImageForSave',
    'uploadedFoodImageForThisSave',
    'deleteFoodImage(persistedFoodImage)',
  ], `${file} real assisted-entry integration`);
}

includesAll('src/lib/firebase/nativeHttp.native.ts', [
  'Platform.OS',
  'Authorization:',
  'getIdToken()',
], 'native authenticated Functions transport');

const functionsSource = read('functions/index.js');
for (const functionName of [
  'uploadMealImage',
  'getMealImageDataUrl',
  'deleteMealImage',
  'lookupBarcodeProduct',
  'estimateFoodPhoto',
]) {
  const start = functionsSource.indexOf(`exports.${functionName} = onRequest`);
  const nextExport = functionsSource.indexOf('\nexports.', start + 1);
  const block = start >= 0 ? functionsSource.slice(start, nextExport >= 0 ? nextExport : undefined) : '';
  check(start >= 0, `${functionName} Function exists`);
  check(block.includes('allowMissingOrigin: isNativeAppRequest(req)'), `${functionName} explicitly allows only identified originless native transport`);
  check(block.includes('authenticateHttpRequest(req)'), `${functionName} still requires Firebase bearer authentication`);
}

const nativeAssistedEntryFiles = [
  'src/features/assisted-entry/native/BarcodeScannerNativeComposer.tsx',
  'src/features/assisted-entry/native/MealScannerNativeComposer.tsx',
  'src/features/assisted-entry/native/scannerNativeProcessing.ts',
  'src/features/assisted-entry/native/nativeFoodPhotoPreparation.ts',
  'src/features/assisted-entry/native/useNativeCameraLifecycle.ts',
  'src/lib/firebase/scannerRepo.native.ts',
  'src/lib/firebase/foodImageRepo.native.ts',
];
for (const file of nativeAssistedEntryFiles) {
  excludesAll(file, ['@capacitor/', '@zxing/browser', 'navigator.mediaDevices', 'visualViewport'], `${file} native-only boundary`);
}

check(!exists('ios'), 'generated root ios/ is absent');
check(!exists('android'), 'generated root android/ is absent');

for (const message of passes) console.log(`PASS ${message}`);
if (failures.length) {
  console.error(`\nPhase 2H native camera/barcode/assisted-entry source audit failed (${failures.length}):`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}

console.log('\nPhase 2H native camera/barcode/assisted-entry source audit passed.');
console.log('Verified: Expo Camera/CNG ownership, contextual native permission/lifecycle behavior, native barcode and meal-photo capture, shared scanner processing/backend contracts, real Quick Log/Meals integration, persisted food-image transport, and browser/native provider isolation.');
console.log('Dependency/lock reconciliation, strict TypeScript/focused tests, clean CNG/native builds, Firebase deployment, and real-device camera/permission/rotation/torch/zoom/background/performance/accessibility QA remain deferred evidence.');
