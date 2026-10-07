import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

describe('Modernization-local platform ownership', () => {
  it('keeps Camera, Media, and Voice callers on Preview-local capability modules while viewport ownership sits in interaction/viewport', () => {
    const cameraShell = read('src/modernization-preview/components/CameraCaptureShell.tsx');
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');

    for (const token of [
      "from '../platform/camera/CameraCapturePreview'",
      "from '../platform/camera/cameraCapture.contract'",
      "from '../platform/media/mediaPickerService'",
      "from '../interaction/viewport/PreviewViewportProvider'",
    ]) expect(cameraShell).toContain(token);

    for (const token of [
      "from '../platform/audio/useVoiceCapture'",
      "from '../interaction/viewport/PreviewViewportProvider'",
    ]) expect(voice).toContain(token);

    expect(cameraShell).not.toContain('../../platform/');
    expect(overlays).not.toContain('CameraCapturePreview');
    expect(overlays).not.toContain('mediaPickerService');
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
      'readCameraFileAsDataUrl',
    ]) expect(combined).toContain(required);

    expect(combined).not.toContain('URL.createObjectURL');
  });

  it('owns Media and Voice provider mechanics directly inside Modernization', () => {
    const media = read('src/modernization-preview/platform/media/mediaPickerService.ts');
    const voiceProvider = read('src/modernization-preview/platform/audio/voiceCaptureProvider.ts');

    expect(media).toContain("from 'expo-image-picker'");
    expect(media).toContain('launchImageLibraryAsync');
    expect(media).toContain('URL.revokeObjectURL(uri)');
    expect(media).toContain('stabilizePickedImageUri');
    expect(voiceProvider).toContain("from 'expo-audio'");
    expect(voiceProvider).toContain('AudioModule.requestRecordingPermissionsAsync');
    expect(voiceProvider).toContain('deactivateRecordingMode');
  });

  it('keeps raw viewport signals platform-local and viewport semantics interaction-owned', () => {
    const webSignals = read('src/modernization-preview/platform/keyboard/usePreviewViewportSignals.web.ts');
    const nativeSignals = read('src/modernization-preview/platform/keyboard/usePreviewViewportSignals.native.ts');
    const provider = read('src/modernization-preview/interaction/viewport/PreviewViewportProvider.tsx');

    expect(webSignals).toContain('window.visualViewport');
    expect(webSignals).toContain("document?.addEventListener?.('focusin'");
    expect(nativeSignals).toContain("Keyboard.addListener('keyboardDidShow'");
    expect(nativeSignals).toContain("Keyboard.addListener('keyboardDidHide'");
    expect(provider).toContain("from '../../platform/keyboard/usePreviewViewportSignals'");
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
