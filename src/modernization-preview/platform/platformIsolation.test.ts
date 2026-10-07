import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

describe('MP-IH1 Modernization-local platform ownership', () => {
  it('migrates Camera, Media, Voice, and keyboard callers onto Preview-local capability modules', () => {
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');

    for (const token of [
      "from '../platform/camera/CameraCapturePreview'",
      "from '../platform/camera/cameraCapture.contract'",
      "from '../platform/keyboard/useKeyboardViewport'",
      "from '../platform/media/mediaPickerService'",
    ]) expect(overlays).toContain(token);

    for (const token of [
      "from '../platform/audio/useVoiceCapture'",
      "from '../platform/keyboard/useKeyboardViewport'",
    ]) expect(voice).toContain(token);

    expect(overlays).not.toContain('../../platform/');
    expect(voice).not.toContain('../../platform/');
  });

  it('keeps the Preview Camera web implementation free of production Camera/Assisted Entry/UI/image helpers', () => {
    const camera = read('src/modernization-preview/platform/camera/CameraCapturePreview.web.tsx');
    const support = read('src/modernization-preview/platform/camera/cameraWebSupport.ts');
    const combined = camera + support;

    for (const forbidden of [
      '@/components/',
      '@/features/',
      '@/lib/',
      '@/platform/',
      'src/components/',
      'src/features/',
      'src/lib/',
      'src/platform/',
      'cameraService',
      'scannerCameraAccess',
    ]) expect(combined).not.toContain(forbidden);

    for (const required of [
      "from 'expo-camera'",
      "createElement('video'",
      'startCameraStream',
      'runCameraCaptureFlash',
      'captureFoodScanImageFileFromVideo',
      'applyCameraZoom',
    ]) expect(combined).toContain(required);
  });

  it('owns Media and Voice provider mechanics directly inside Modernization', () => {
    const media = read('src/modernization-preview/platform/media/mediaPickerService.ts');
    const voiceProvider = read('src/modernization-preview/platform/audio/voiceCaptureProvider.ts');

    expect(media).toContain("from 'expo-image-picker'");
    expect(media).toContain('launchImageLibraryAsync');
    expect(voiceProvider).toContain("from 'expo-audio'");
    expect(voiceProvider).toContain('AudioModule.requestRecordingPermissionsAsync');
    expect(voiceProvider).toContain('deactivateRecordingMode');
  });

  it('removes all src/platform temporary debt while preserving the two legal-content debt edges for a later content-localization step', () => {
    const boundary = read('scripts/validate-modernization-preview-boundary.mjs');
    const debtBlock = boundary.slice(
      boundary.indexOf('const TEMPORARY_DEBT'),
      boundary.indexOf('const SHARED_STATIC_ASSET_MANIFEST'),
    );

    expect(debtBlock).not.toContain('src/platform/');
    expect(debtBlock.match(/-> src\/features\/public\/modern\/(?:terms|privacy)\.json/g)).toHaveLength(2);
  });
});
