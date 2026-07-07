import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const tapFeedbackCss = readFileSync(resolve(process.cwd(), 'src/components/ui/tapFeedback.module.css'), 'utf8');
const tapFeedbackHook = readFileSync(resolve(process.cwd(), 'src/lib/hooks/useTapFeedback.js'), 'utf8');
const tapFeedbackButtonSource = readFileSync(resolve(process.cwd(), 'src/components/ui/TapFeedbackButton.jsx'), 'utf8');
const buttonSource = readFileSync(resolve(process.cwd(), 'src/components/ui/Button.jsx'), 'utf8');
const iconButtonSource = readFileSync(resolve(process.cwd(), 'src/components/ui/IconButton.jsx'), 'utf8');
const iconButtonCss = readFileSync(resolve(process.cwd(), 'src/components/ui/IconButton.module.css'), 'utf8');
const bottomNavCss = readFileSync(resolve(process.cwd(), 'src/components/layout/BottomNav.module.css'), 'utf8');
const rangeQuickFilterCss = readFileSync(resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.module.css'), 'utf8');
const searchFilterCss = readFileSync(resolve(process.cwd(), 'src/components/ui/SearchFilterQuickAddHeader.module.css'), 'utf8');
const validationScript = readFileSync(resolve(process.cwd(), 'scripts/validate-button-contract.mjs'), 'utf8');

describe('shared tap feedback motion contract', () => {
  it('keeps tap feedback token-driven, smooth, and expansion-based while reserving phase-one motion tokens', () => {
    expect(tokenCss).toContain('--motion-duration-control-reaction: var(--motion-duration-deliberate);');
    expect(tokenCss).toContain('--motion-duration-disclosure-enter: var(--motion-duration-deliberate);');
    expect(tokenCss).toContain('--motion-duration-connected-menu-enter: 240ms;');
    expect(tokenCss).toContain('--motion-duration-filter-selection: 220ms;');
    expect(tokenCss).toContain('--motion-duration-bottom-nav-selection: 240ms;');
    expect(tokenCss).toContain('--motion-duration-tap-feedback: 320ms;');
    expect(tokenCss).toContain('--motion-scale-tap-feedback: 1.06;');
    expect(tokenCss).toContain('--motion-scale-tap-feedback-release: 1;');
    expect(tokenCss).toContain('--motion-scale-control-press: var(--motion-scale-tap-feedback);');
    expect(tokenCss).toContain('--motion-scale-icon-tap-feedback: 1.14;');
    expect(tokenCss).toContain('--motion-scale-connected-menu-start: 0.92;');
    expect(tokenCss).toContain('--motion-scale-connected-menu-overshoot: 1.018;');
    expect(tokenCss).toContain('--motion-scale-connected-trigger: 1.035;');
    expect(tokenCss).toContain('--motion-scale-disclosure-content: 0.99;');
    expect(tokenCss).toContain('--motion-scale-filter-selection: 0.985;');
    expect(tokenCss).toContain('--motion-scale-bottom-nav-active: 1.035;');
    expect(tokenCss).toContain('--motion-easing-control: var(--motion-easing-soft);');
    expect(tokenCss).toContain('--motion-easing-disclosure: var(--motion-easing-soft);');
    expect(tokenCss).toContain('--motion-easing-filter-selection: var(--motion-easing-soft);');
    expect(tokenCss).toContain('--motion-easing-bottom-nav-selection: var(--motion-easing-spring-soft);');
    expect(tokenCss).toContain('--motion-easing-spring-soft: cubic-bezier(0.34, 1.56, 0.64, 1);');
    expect(tapFeedbackCss).not.toContain('fmTapFeedbackPress');
    expect(tapFeedbackCss).toContain('var(--motion-duration-tap-feedback, 320ms)');
    expect(tapFeedbackCss).toContain('var(--motion-scale-control-press, var(--motion-scale-tap-feedback, 1.06))');
    expect(tapFeedbackCss).toContain('var(--motion-easing-control, cubic-bezier(0.16, 1, 0.3, 1))');
    expect(tapFeedbackCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(tapFeedbackCss).toContain('--tap-feedback-scale-release');
    expect(tapFeedbackCss).toContain("[data-pressed='true']:not([data-no-press='true'])");
  });

  it('keeps shared tap timing aligned across the hook and shared row/control surfaces', () => {
    expect(tapFeedbackHook).toContain('DEFAULT_TAP_FEEDBACK_MS = 320');
    expect(iconButtonCss).toContain('--tap-feedback-duration: var(--motion-duration-tap-feedback, 320ms);');
    expect(iconButtonCss).toContain('--tap-feedback-scale-press: var(--motion-scale-icon-tap-feedback, 1.14);');
    expect(bottomNavCss).toContain('--tap-feedback-duration: var(--motion-duration-tap-feedback, 320ms);');
    expect(bottomNavCss).toContain('--tap-feedback-scale-press: var(--motion-scale-tap-feedback, 1.06);');
    expect(rangeQuickFilterCss).not.toContain('--tap-feedback-scale-press');
    expect(searchFilterCss).not.toContain('--tap-feedback-scale-press');
  });


  it('starts shared press feedback on pointerdown so mobile taps feel immediate', () => {
    expect(tapFeedbackButtonSource).toContain('const feedbackHandlers = feedbackEnabled');
    expect(tapFeedbackButtonSource).toContain('onPointerDown: handlePointerDown');
    expect(tapFeedbackButtonSource).toContain('data-pressed={feedbackEnabled && pressed ?');
    expect(tapFeedbackButtonSource).toContain('onPointerUp: handlePointerUp');
    expect(buttonSource).toContain('onPointerDown: handlePointerDown');
    expect(buttonSource).toContain('isPrimaryPointerPress(event)');
    expect(buttonSource).toContain('isKeyboardPress(event)');
    expect(buttonSource).not.toMatch(/handleClick[\s\S]*triggerTapFeedback/);
    expect(iconButtonSource).toContain('onPointerDown: handlePointerDown');
    expect(iconButtonSource).toContain('isPrimaryPointerPress(event)');
    expect(iconButtonSource).toContain('isKeyboardPress(event)');
    expect(iconButtonSource).toContain('showPressedState = !disabled && !noPressEffect && pressed');
    expect(iconButtonSource).not.toMatch(/handleClick[\s\S]*triggerTapFeedback/);
  });



  it('keeps noPressEffect controls free of internal pointer feedback handlers', () => {
    expect(tapFeedbackButtonSource).toContain('const feedbackHandlers = feedbackEnabled');
    expect(tapFeedbackButtonSource).toContain('onPointerDown,');
    expect(tapFeedbackButtonSource).toContain('onKeyDown,');
    expect(tapFeedbackButtonSource).toContain('data-tap-feedback={feedbackEnabled ?');
    expect(rangeQuickFilterCss).toContain('pointer-events: none;');
  });

  it('updates validation language away from the old bounce contract', () => {
    expect(validationScript).toContain('shared tap feedback owns button press motion');
    expect(validationScript).toContain('tap feedback holds scale while active');
    expect(validationScript).not.toContain('fmTapBounce');
    expect(validationScript).not.toContain('scale-expand');
  });
});
