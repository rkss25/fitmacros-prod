import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

describe('MP-IH6 modal and accessibility hardening', () => {
  it('makes ModalComposerShell consume the shared modal accessibility scope', () => {
    const overlays = read('src/modernization-preview/components/Overlays.tsx');

    for (const token of [
      'usePreviewModalAccessibilityScope',
      'PreviewModalInitialFocusPolicy',
      'initialFocusTargetId?: string',
      'accessibilityLabel?: string',
      'nativeID={modalScopeId}',
      'accessibilityViewIsModal',
      'usePreviewOverlayDismiss',
      'motion.reducedMotion',
    ]) expect(overlays).toContain(token);
  });

  it('owns web focus containment, background isolation and trigger restoration in one modal hook', () => {
    const hook = read('src/modernization-preview/interaction/modal/usePreviewModalAccessibilityScope.web.ts');

    for (const token of [
      "scope.setAttribute('role', 'dialog')",
      "scope.setAttribute('aria-modal', 'true')",
      'collectPreviewModalFocusableElements',
      'resolvePreviewModalTabTarget',
      'isolatePreviewModalBackground',
      "document.addEventListener('focusin'",
      "document.addEventListener('keydown'",
      "event.key !== 'Tab'",
      'trigger?.isConnected',
      'MODAL_SCOPE_SELECTOR',
    ]) expect(hook).toContain(token);
  });

  it('routes Search initial focus through ModalComposerShell instead of local autoFocus', () => {
    const search = read('src/modernization-preview/components/PreviewSearchOverlay.tsx');

    expect(search).toContain("const searchInputId = 'fitmacros-preview-search-input'");
    expect(search).toContain('initialFocusTargetId={searchInputId}');
    expect(search).toContain('nativeID={searchInputId}');
    expect(search).not.toContain('autoFocus');
  });

  it('connects FormControl errors to inputs and exposes a live error announcement', () => {
    const form = read('src/modernization-preview/components/FormControl.tsx');

    for (const token of [
      "'aria-invalid'",
      "'aria-describedby'",
      "'aria-errormessage'",
      'nativeID={errorId}',
      'accessibilityRole="alert"',
      'accessibilityLiveRegion="polite"',
      'nativeAccessibilityHint',
    ]) expect(form).toContain(token);
  });

  it('owns roving tab keyboard semantics in the shared control layer', () => {
    const controls = read('src/modernization-preview/components/Controls.tsx');
    const model = read('src/modernization-preview/interaction/controls/rovingTabs.ts');

    for (const token of [
      'usePreviewRovingTabList',
      'resolvePreviewRovingTabIndex',
      'resolvePreviewRovingTabTarget',
      'ArrowRight',
      'ArrowLeft',
      'ArrowDown',
      'ArrowUp',
      'Home',
      'End',
      'tabIndex',
      'onKeyDown',
    ]) expect(controls).toContain(token);

    for (const token of [
      'resolvePreviewRovingTabIndex',
      'resolvePreviewRovingTabTarget',
      "key === 'Home'",
      "key === 'End'",
    ]) expect(model).toContain(token);
  });

  it('announces shared application error states without changing their presentation', () => {
    const feedback = read('src/modernization-preview/components/Feedback.tsx');
    expect(feedback).toContain("accessibilityRole={state === 'error' ? 'alert' : undefined}");
    expect(feedback).toContain("accessibilityLiveRegion={state === 'error' ? 'polite' : 'none'}");
  });
});
