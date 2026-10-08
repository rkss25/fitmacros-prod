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
  it('keeps all direct text inputs behind the canonical Preview focus-entry contract', () => {
    const owners = {
      'components/FormControl.tsx': 'onFocus={handleFocus}',
      'components/CameraCaptureShell.tsx': 'onFocus={handleBarcodeFocus}',
      'components/VoiceCaptureComposer.tsx': 'onFocus={handleTextFocus}',
    } as const;
    const directInputs = previewPresentationFiles(previewRoot)
      .flatMap((file) => {
        const source = read(file);
        const count = (source.match(/<TextInput\b/g) ?? []).length;
        return Array.from({ length: count }, () => file);
      }).sort();

    expect(directInputs).toEqual(Object.keys(owners).sort());
    for (const [file, handler] of Object.entries(owners)) {
      const source = read(file);
      expect(source).toContain('usePreviewInputFocus');
      expect(source).toContain(handler);
      expect(source).toContain('onBlur={');
    }
  });

  it('preserves shared non-scroll visibility and lifecycle clearing in Barcode and Voice', () => {
    const camera = read('components/CameraCaptureShell.tsx');
    const voice = read('components/VoiceCaptureComposer.tsx');
    expect(camera).toContain('active={barcodeInputFocused}');
    expect(camera).toContain('setBarcodeInputFocused(false)');
    expect(voice).toContain('PreviewFocusVisibilityLift active={textFocused}');
    expect(voice).toContain('setTextFocused(false)');
    expect(camera).not.toContain('previewViewport.keyboard.inset + previewSpacing.sm');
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
