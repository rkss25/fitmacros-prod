import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

describe('MP-IH5 specialized Camera/Barcode/Voice hardening', () => {
  it('moves Camera and Barcode presentation out of the shared modal owner', () => {
    const overlays = read('src/modernization-preview/components/Overlays.tsx');
    const camera = read('src/modernization-preview/components/CameraCaptureShell.tsx');
    const host = read('src/modernization-preview/components/PreviewOverlayHost.tsx');

    expect(overlays).not.toContain('CameraCaptureShell');
    expect(overlays).not.toContain('CameraCapturePreview');
    expect(overlays).not.toContain('mediaPickerService');
    expect(camera).toContain('export function CameraCaptureShell');
    expect(host).toContain("from './CameraCaptureShell'");
  });

  it('guards Camera and Barcode async completion against close, unmount and background interruption', () => {
    const camera = read('src/modernization-preview/components/CameraCaptureShell.tsx');

    for (const token of [
      'usePreviewOperationGuard',
      'beginOperation',
      'invalidateOperations',
      'isOperationCurrent',
      'usePreviewAppActivity',
      'if (!isOperationCurrent(operationId)) return',
      'Capture paused while fitmacros was in the background',
      'Boolean(appActive && permission?.granted',
    ]) expect(camera).toContain(token);
  });

  it('stabilizes web capture URIs without leaving generated object URLs alive', () => {
    const cameraWeb = read('src/modernization-preview/platform/camera/CameraCapturePreview.web.tsx');
    const cameraSupport = read('src/modernization-preview/platform/camera/cameraWebSupport.ts');
    const media = read('src/modernization-preview/platform/media/mediaPickerService.ts');

    expect(cameraWeb).toContain('readCameraFileAsDataUrl(file)');
    expect(cameraSupport).toContain('reader.readAsDataURL(file)');
    expect(cameraWeb).not.toContain('URL.createObjectURL');
    expect(cameraSupport).not.toContain('URL.createObjectURL');

    expect(media).toContain('stabilizePickedImageUri');
    expect(media).toContain("uri.startsWith('blob:')");
    expect(media).toContain('URL.revokeObjectURL(uri)');
  });

  it('guards native async Camera capability discovery after unmount or a superseding request', () => {
    const cameraNative = read('src/modernization-preview/platform/camera/CameraCapturePreview.native.tsx');

    for (const token of [
      'mountedRef',
      'capabilityGenerationRef',
      'capabilityGenerationRef.current += 1',
      'capabilityGenerationRef.current !== generation',
    ]) expect(cameraNative).toContain(token);
  });

  it('removes Voice custom keyboard translation and delegates visibility to its modal scroll owner', () => {
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
    const overlays = read('src/modernization-preview/components/Overlays.tsx');

    expect(voice).toContain('contentScrollEnabled');
    expect(voice).toContain('onFocus={() => setTextFocused(true)}');
    expect(voice).toContain('<FormControl');
    expect(voice).not.toContain('PreviewFocusVisibilityLift');
    expect(voice).not.toContain('keyboardComposerLift');
    expect(voice).not.toContain('fixedTop=');
    expect(voice).not.toContain('viewportHeightOverride=');
    expect(overlays).toContain('const naturalViewportHeight = viewportHeightOverride');
    expect(overlays).toContain('PreviewFocusScrollView');
    expect(overlays).toContain('scrollEnabled={contentScrollEnabled}');
    expect(overlays).not.toContain('keyboardFrame.height');
  });

  it('guards Voice start, transcription and assisted processing against stale completion and background interruption', () => {
    const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');

    for (const token of [
      'usePreviewOperationGuard',
      'beginOperation',
      'invalidateOperations',
      'isOperationCurrent',
      'usePreviewAppActivity',
      'if (!isOperationCurrent(operationId))',
      'Voice capture paused while fitmacros was in the background',
      'cleanupVoiceCapture',
    ]) expect(voice).toContain(token);
  });

  it('owns cross-platform foreground signals inside Preview interaction lifecycle', () => {
    const web = read('src/modernization-preview/interaction/lifecycle/usePreviewAppActivity.web.ts');
    const native = read('src/modernization-preview/interaction/lifecycle/usePreviewAppActivity.native.ts');
    const guard = read('src/modernization-preview/interaction/lifecycle/usePreviewOperationGuard.ts');

    expect(web).toContain("document.addEventListener('visibilitychange'");
    expect(web).toContain("window.addEventListener('pagehide'");
    expect(native).toContain("AppState.addEventListener('change'");
    expect(guard).toContain('generationRef.current += 1');
    expect(guard).toContain('mountedRef.current && generationRef.current === operationId');
  });
});
