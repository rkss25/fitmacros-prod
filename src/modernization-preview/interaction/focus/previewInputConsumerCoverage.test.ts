import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const previewRoot = resolve(process.cwd(), 'src/modernization-preview');
const read = (path: string) => readFileSync(join(previewRoot, path), 'utf8');

function previewPresentationFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return previewPresentationFiles(path);
    return entry.isFile() && path.endsWith('.tsx') && !path.endsWith('.test.tsx')
      ? [relative(previewRoot, path).replaceAll('\\', '/')]
      : [];
  });
}

describe('Modernization Preview shared focused-input consumer coverage', () => {
  it('requires all Preview text entry to use a single React Native input primitive', () => {
    const files = previewPresentationFiles(previewRoot);
    const nativeInputOwners = files.flatMap((file) => (
      Array.from({ length: (read(file).match(/<TextInput\b/g) ?? []).length }, () => file)
    )).sort();
    const primitiveConsumers = files.flatMap((file) => (
      Array.from({ length: (read(file).match(/<PreviewTextInput\b/g) ?? []).length }, () => file)
    )).sort();

    expect(nativeInputOwners).toEqual(['components/PreviewTextInput.tsx']);
    expect(primitiveConsumers).toEqual([
      'components/CameraCaptureShell.tsx',
      'components/FormControl.tsx',
      'components/VoiceCaptureComposer.tsx',
    ]);
  });

  it('centralizes focus/reveal, native refs, callback forwarding and web input ergonomics', () => {
    const primitive = read('components/PreviewTextInput.tsx');
    for (const token of [
      'forwardRef<TextInput, PreviewTextInputProps>',
      'usePreviewInputFocus',
      'onFocusChange?.(true)',
      'onFocusChange?.(false)',
      'onFocus?.(event)',
      'onBlur?.(event)',
      'ref={ref}',
      'placeholderTextColor={placeholderTextColor ?? theme.colors.textSoft}',
      "Platform.OS === 'web' && styles.webInput",
      'fontSize: 16',
    ]) expect(primitive).toContain(token);

    const form = read('components/FormControl.tsx');
    const camera = read('components/CameraCaptureShell.tsx');
    const voice = read('components/VoiceCaptureComposer.tsx');
    for (const [source, changeHandler] of [
      [form, 'onFocusChange={setFocused}'],
      [camera, 'onFocusChange={setBarcodeInputFocused}'],
      [voice, 'onFocus={() => setTextFocused(true)}'],
    ]) {
      expect(source).toContain(changeHandler);
      expect(source).not.toContain('usePreviewInputFocus');
    }
  });

  it('uses the shared reveal strategies for non-scroll Barcode and scrollable Voice', () => {
    const camera = read('components/CameraCaptureShell.tsx');
    const voice = read('components/VoiceCaptureComposer.tsx');
    expect(camera).toContain('PreviewFocusRevealSurface');
    expect(camera).toContain('active={barcodeInputFocused}');
    expect(camera).toContain('targetRef={barcodeInputRef}');
    expect(camera).toContain('ref={barcodeInputRef}');
    expect(camera).toContain('setBarcodeInputFocused(false)');
    expect(camera).not.toContain('keyboardBottomInset');
    expect(camera).not.toContain('barcodeInputFocused ? { top:');
    expect(voice).toContain('contentScrollEnabled');
    expect(voice).toContain('<FormControl');
    expect(voice).toContain('centerEmptyLabel');
    expect(voice).toContain('onBlur={() => setTextFocused(false)}');
    expect(voice).toContain('setTextFocused(false)');
    expect(voice).not.toContain('PreviewFocusVisibilityLift');
    expect(voice).not.toContain('keyboardComposerLift');
  });

  it('retains the canonical scrollable input owners for ordinary forms', () => {
    for (const [file, marker] of [
      ['components/Onboarding.tsx', 'focusOwnerId={`onboarding:${currentStep}`}'],
      ['components/Shells.tsx', 'focusOwnerId={`authenticated:${activeRoute}`}'],
      ['components/Overlays.tsx', 'focusOwnerId={`modal:${modalFocusOwnerId}`}'],
    ]) expect(read(file)).toContain(marker);

    const search = read('components/Controls.tsx');
    const food = read('components/PreviewFoodOverlays.tsx');
    const deep = read('screens/PreviewDeepPageScreen.tsx');
    expect(search).toContain('<FormControl');
    expect(food).toContain('<FormControl');
    expect(deep).toContain('<FormControl');
  });
});
