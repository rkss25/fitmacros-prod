#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const requiredFiles = [
  'src/modernization-preview/PreviewRoot.tsx',
  'src/modernization-preview/components/Shells.tsx',
  'src/modernization-preview/components/Overlays.tsx',
  'src/modernization-preview/components/VoiceCaptureComposer.tsx',
  'src/modernization-preview/components/Onboarding.tsx',
  'src/modernization-preview/components/Controls.tsx',
  'src/modernization-preview/components/Records.tsx',
  'src/modernization-preview/components/Feedback.tsx',
  'src/modernization-preview/foundation/tokens.ts',
  'src/modernization-preview/foundation/modalGeometry.ts',
  'src/modernization-preview/foundation/modalGeometry.test.ts',
  'src/modernization-preview/foundation/crossPlatformLayout.ts',
  'src/modernization-preview/foundation/crossPlatformLayout.test.ts',
  'src/platform/camera/CameraCapturePreview.web.tsx',
  'src/platform/camera/CameraCapturePreview.native.tsx',
  'src/platform/keyboard/useKeyboardViewport.web.ts',
  'src/platform/keyboard/useKeyboardViewport.native.ts',
  'src/platform/audio/voiceCaptureProvider.ts',
  'src/platform/audio/useVoiceCapture.web.ts',
  'src/platform/audio/useVoiceCapture.native.ts',
  'src/platform/media/mediaPickerService.web.ts',
  'src/platform/media/mediaPickerService.native.ts',
  'docs/architecture/modernization-cross-platform-hardening.md',
];

for (const file of requiredFiles) {
  assert(exists(file), `Missing M6 cross-platform hardening file: ${file}`);
}

if (!failures.length) {
  const rootSource = read('src/modernization-preview/PreviewRoot.tsx');
  const shells = read('src/modernization-preview/components/Shells.tsx');
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
  const onboarding = read('src/modernization-preview/components/Onboarding.tsx');
  const controls = read('src/modernization-preview/components/Controls.tsx');
  const records = read('src/modernization-preview/components/Records.tsx');
  const feedback = read('src/modernization-preview/components/Feedback.tsx');
  const tokens = read('src/modernization-preview/foundation/tokens.ts');
  const modalGeometry = read('src/modernization-preview/foundation/modalGeometry.ts');
  const modalGeometryTest = read('src/modernization-preview/foundation/modalGeometry.test.ts');
  const crossPlatformLayout = read('src/modernization-preview/foundation/crossPlatformLayout.ts');
  const crossPlatformLayoutTest = read('src/modernization-preview/foundation/crossPlatformLayout.test.ts');
  const cameraWeb = read('src/platform/camera/CameraCapturePreview.web.tsx');
  const cameraNative = read('src/platform/camera/CameraCapturePreview.native.tsx');
  const keyboardWeb = read('src/platform/keyboard/useKeyboardViewport.web.ts');
  const keyboardNative = read('src/platform/keyboard/useKeyboardViewport.native.ts');
  const voiceProvider = read('src/platform/audio/voiceCaptureProvider.ts');
  const voiceWeb = read('src/platform/audio/useVoiceCapture.web.ts');
  const voiceNative = read('src/platform/audio/useVoiceCapture.native.ts');
  const mediaWeb = read('src/platform/media/mediaPickerService.web.ts');
  const mediaNative = read('src/platform/media/mediaPickerService.native.ts');
  const matrixDoc = read('docs/architecture/modernization-cross-platform-hardening.md');

  // Shared responsive and accessibility foundations.
  for (const token of [
    "minHeight: '100%'",
    "overflow: 'hidden'",
  ]) assert(rootSource.includes(token), `Preview root responsive contract missing: ${token}`);

  for (const token of [
    'useSafeAreaInsets',
    'useWindowDimensions',
    'previewLayout.authenticatedMaxWidth',
    'authenticatedHorizontalInset(width)',
    'resolvePreviewBottomNavOffset(insets.bottom)',
    "window.matchMedia?.('(display-mode: standalone)')",
    "Platform.OS === 'web' && !standaloneWeb",
    'hardwareBackPress',
    'keyboardShouldPersistTaps="handled"',
    'accessibilityRole="tab"',
    'accessibilityState={{ selected: active }}',
  ]) assert(shells.includes(token), `Shared shell cross-platform contract missing: ${token}`);

  assert((shells.match(/resolvePreviewBottomNavOffset\(insets\.bottom\)/g) || []).length >= 2,
    'Bottom Nav offset helper must drive both nav placement and authenticated content clearance.');

  for (const token of [
    'minimumTouch: 44',
    'authenticatedGutterBreakpoint: 720',
    'authenticatedMaxWidth: 960',
    'bottomNavMaxWidth: 620',
  ]) assert(tokens.includes(token), `Shared responsive/touch token missing: ${token}`);

  for (const token of [
    'useSafeAreaInsets',
    'paddingTop: Math.max(insets.top, 8)',
    'paddingBottom: Math.max(insets.bottom, 12)',
    'accessibilityRole="radiogroup"',
  ]) assert(onboarding.includes(token), `Onboarding cross-platform contract missing: ${token}`);

  for (const token of [
    'accessibilityRole="tablist"',
    'accessibilityRole="switch"',
    'accessibilityState={{ checked: value }}',
  ]) assert(controls.includes(token), `Shared control accessibility contract missing: ${token}`);

  for (const token of [
    'accessibilityState={selected ? { selected: true } : undefined}',
    "showMore ? 'Show more records' : 'Show fewer records'",
  ]) assert(records.includes(token), `Shared record accessibility contract missing: ${token}`);

  for (const token of [
    'accessibilityLiveRegion="polite"',
    'useSafeAreaInsets',
  ]) assert(feedback.includes(token), `Shared feedback accessibility/safe-area contract missing: ${token}`);

  // Shared modal geometry must use the same clamped viewport model as Voice.
  for (const token of [
    'resolvePreviewModalViewportGeometry',
    'availableHeight',
    'previewModalGeometry.minimumHeight',
    'previewModalGeometry.normalMaxHeightRatio',
    'Math.min(availableHeight, preferredMaxHeight)',
  ]) assert(modalGeometry.includes(token), `Modal viewport geometry owner missing: ${token}`);

  for (const token of [
    'resolvePreviewModalViewportGeometry(effectiveViewportHeight, minHeight)',
    'const resolvedMinHeight = modalViewportGeometry.minHeight',
    'maxHeight: normalMaxHeight',
    'minHeight: resolvedMinHeight',
    'onRequestClose={onClose}',
    "event.key === 'Escape'",
    'hardwareBackPress',
    'accessibilityViewIsModal',
    'accessibilityHint="Drag down to close this modal"',
  ]) assert(overlays.includes(token), `Modal cross-platform/dismissal contract missing: ${token}`);

  for (const token of [
    'resolvePreviewModalViewportGeometry(stableViewportHeight, requestedVoiceModalMinHeight)',
    'const voiceModalMinHeight = voiceModalGeometry.minHeight ?? 0',
    'const spaceBelowModal = Math.max(0, stableViewportHeight - (voiceModalTop + voiceModalMinHeight))',
    "from '../../platform/audio/useVoiceCapture'",
    "from '../../platform/keyboard/useKeyboardViewport'",
    'keyboardViewport.keyboardInset',
    'keyboardViewport.viewportOffsetTop',
    'accessibilityLabel="Start voice recording"',
    'accessibilityLabel="Cancel recording"',
    'accessibilityLabel="Stop recording"',
    'accessibilityLabel="Send recording"',
  ]) assert(voice.includes(token), `Voice cross-platform contract missing: ${token}`);

  // Representative viewport regression cases.
  for (const token of [
    'resolvePreviewModalViewportGeometry(900, 560)',
    'resolvePreviewModalViewportGeometry(844, 560)',
    'resolvePreviewModalViewportGeometry(390, 440)',
    'resolvePreviewModalViewportGeometry(180, 440)',
  ]) assert(modalGeometryTest.includes(token), `Modal matrix regression case missing: ${token}`);

  for (const token of [
    'resolvePreviewBottomNavOffset(0)',
    'resolvePreviewBottomNavOffset(12)',
    'resolvePreviewBottomNavOffset(34)',
  ]) assert(crossPlatformLayoutTest.includes(token), `Bottom-nav safe-area regression case missing: ${token}`);

  for (const token of [
    'previewLayout.bottomNavBottomGap',
    'normalizedInset + 2',
  ]) assert(crossPlatformLayout.includes(token), `Bottom-nav cross-platform layout owner missing: ${token}`);

  // Desktop web + mobile web/PWA.
  for (const token of [
    "from 'expo-camera'",
    "createElement('video'",
    'cameraService.implementation?.startScannerCameraStream',
    'runCameraCaptureFlash',
    'captureFoodScanImageFileFromVideo',
    'callbacksRef',
    '}, [facing, mode]);',
  ]) assert(cameraWeb.includes(token), `Web/PWA camera contract missing: ${token}`);

  for (const token of [
    'window.visualViewport',
    "visualViewport.addEventListener('resize'",
    "visualViewport.addEventListener('scroll'",
    'viewportOffsetTop',
    'keyboardInset',
  ]) assert(keyboardWeb.includes(token), `Web/PWA keyboard viewport contract missing: ${token}`);

  for (const token of [
    "from 'expo-image-picker'",
    'launchImageLibraryAsync',
  ]) assert(mediaWeb.includes(token), `Web/PWA media picker contract missing: ${token}`);

  // iOS + Android shared native ownership.
  for (const token of [
    "from 'expo-camera'",
    'useCameraPermissions',
    '<CameraView',
    'takePictureAsync',
    "Platform.OS === 'ios'",
    'getAvailableLensesAsync',
    "selectedLens={Platform.OS === 'ios' ? selectedLens : undefined}",
  ]) assert(cameraNative.includes(token), `Native camera contract missing: ${token}`);

  for (const forbidden of ['window.', 'document.', 'navigator.', "createElement('video'"]) {
    assert(!cameraNative.includes(forbidden), `Native camera implementation must stay browser-free: ${forbidden}`);
    assert(!keyboardNative.includes(forbidden), `Native keyboard implementation must stay browser-free: ${forbidden}`);
  }

  for (const token of [
    'stableViewportHeight',
    'keyboardInset',
    'keyboardVisible: keyboardInset > 120',
  ]) assert(keyboardNative.includes(token), `Native keyboard viewport contract missing: ${token}`);

  for (const token of [
    "from 'expo-image-picker'",
    'launchImageLibraryAsync',
  ]) assert(mediaNative.includes(token), `Native media picker contract missing: ${token}`);

  for (const token of [
    "from 'expo-audio'",
    'AudioModule.requestRecordingPermissionsAsync',
    'useAudioRecorder',
    'useAudioRecorderState',
    'setAudioModeAsync',
    'deactivateRecordingMode',
  ]) assert(voiceProvider.includes(token), `Voice provider lifecycle contract missing: ${token}`);

  assert(voiceWeb.includes("useVoiceCaptureProvider as useVoiceCapture"),
    'Web Voice adapter must resolve through the shared provider capability.');
  assert(voiceNative.includes("useVoiceCaptureProvider as useVoiceCapture"),
    'Native Voice adapter must resolve through the shared provider capability.');

  // Matrix documentation must distinguish source hardening from runtime/device evidence.
  for (const token of [
    'Desktop web',
    'Mobile web / installed PWA',
    'iOS',
    'Android',
    'Source hardening',
    'Runtime evidence',
    'Pending',
    'Source validation does not establish runtime/device acceptance',
  ]) assert(matrixDoc.includes(token), `M6 hardening matrix documentation missing: ${token}`);
}

if (failures.length) {
  console.error('Modernization cross-platform hardening validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('Modernization cross-platform source hardening matrix passed.');
console.log('Covered source targets: desktop web, mobile web/installed PWA, iOS, Android.');
console.log('Runtime/browser/device evidence remains a separate acceptance gate.');
