import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

describe('MP-IH4 shared form/modal/page focus-owner migration', () => {
  it('routes FormControl focus through the shared reveal contract', () => {
    const source = read('src/modernization-preview/components/FormControl.tsx');
    expect(source).toContain('PreviewTextInput');
    expect(source).toContain('onFocusChange={setFocused}');
    const primitive = read('src/modernization-preview/components/PreviewTextInput.tsx');
    expect(primitive).toContain('usePreviewInputFocus');
    const hook = read('src/modernization-preview/interaction/focus/usePreviewInputFocus.ts');
    expect(hook).toContain('usePreviewFocusVisibilityRegistration');
    expect(hook).toContain('requestFocusedControlReveal();');
  });

  it('makes shared Login, authenticated and deep-page shells canonical focus scroll owners', () => {
    const source = read('src/modernization-preview/components/Shells.tsx');

    for (const token of [
      "from '../interaction/focus/PreviewFocusScrollView'",
      "from '../interaction/focus/PreviewFocusScrollView.types'",
      'focusOwnerId="auth-login"',
      'focusOwnerId={`authenticated:${activeRoute}`}',
      'focusOwnerId={`deep-page:${title}`}',
      'useRef<PreviewFocusScrollViewRef>(null)',
    ]) expect(source).toContain(token);

    expect(source).not.toContain('<ScrollView');
    expect(source).not.toContain('useRef<ScrollView>');
  });

  it('makes ModalComposerShell the focus-aware owner for ordinary modal content', () => {
    const source = read('src/modernization-preview/components/Overlays.tsx');
    expect(source).toContain('const modalFocusOwnerId = useId();');
    expect(source).toContain('focusOwnerId={`modal:${modalFocusOwnerId}`}');
    expect(source).toContain('<PreviewFocusScrollView');
    expect(source).not.toContain('<ScrollView');
  });

  it('makes OnboardingFrame own one focus-aware scroll surface for every step', () => {
    const source = read('src/modernization-preview/components/Onboarding.tsx');
    expect(source).toContain('PreviewFocusScrollView');
    expect(source).toContain('focusOwnerId={`onboarding:${currentStep}`}');
    expect(source).not.toContain('<ScrollView');
  });

  it('keeps existing consumers on the shared owners instead of adding screen-local focus code', () => {
    const auth = read('src/modernization-preview/components/Auth.tsx');
    const deep = read('src/modernization-preview/screens/PreviewDeepPageScreen.tsx');
    const search = read('src/modernization-preview/components/PreviewSearchOverlay.tsx');

    expect(auth).toContain('<FormControl');
    expect(deep).toContain('<DeepPageShell');
    expect(deep).toContain('<FormControl');
    expect(search).toContain('<ModalComposerShell');
    expect(search).toContain('<SearchField');

    for (const source of [auth, deep, search]) {
      expect(source).not.toContain('KeyboardAwareScrollView');
      expect(source).not.toContain('usePreviewFocusVisibilityRegistration');
      expect(source).not.toContain('keyboardInset');
    }
  });

  it('keeps a single cross-platform scroll ref contract for existing shared-shell scroll APIs', () => {
    const types = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.types.ts');
    const native = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.native.tsx');
    const web = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.web.tsx');

    expect(types).toContain("import type { ScrollView } from 'react-native'");
    expect(types).toContain('PreviewFocusScrollViewRef = ScrollView');
    expect(native).toContain('registerScrollOwner');
    expect(native).toContain('ScrollView');
    expect(native).not.toContain('KeyboardAwareScrollView');
    expect(web).toContain('PreviewFocusScrollViewRef');
  });
});
