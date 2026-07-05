import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const tokenCss = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
const tapFeedbackCss = readFileSync(resolve(process.cwd(), 'src/components/ui/tapFeedback.module.css'), 'utf8');
const tapFeedbackHook = readFileSync(resolve(process.cwd(), 'src/lib/hooks/useTapFeedback.js'), 'utf8');
const tapFeedbackButtonSource = readFileSync(resolve(process.cwd(), 'src/components/ui/TapFeedbackButton.jsx'), 'utf8');
const iconButtonCss = readFileSync(resolve(process.cwd(), 'src/components/ui/IconButton.module.css'), 'utf8');
const bottomNavCss = readFileSync(resolve(process.cwd(), 'src/components/layout/BottomNav.module.css'), 'utf8');
const rangeQuickFilterCss = readFileSync(resolve(process.cwd(), 'src/components/ui/RangeQuickFilterBar.module.css'), 'utf8');
const searchFilterCss = readFileSync(resolve(process.cwd(), 'src/components/ui/SearchFilterQuickAddHeader.module.css'), 'utf8');
const validationScript = readFileSync(resolve(process.cwd(), 'scripts/validate-button-contract.mjs'), 'utf8');

describe('shared tap feedback motion contract', () => {
  it('keeps tap feedback token-driven, short, and press-like instead of bouncy', () => {
    expect(tokenCss).toContain('--motion-duration-tap-feedback: var(--motion-duration-deliberate);');
    expect(tokenCss).toContain('--motion-scale-tap-feedback: 0.985;');
    expect(tokenCss).toContain('--motion-scale-icon-tap-feedback: 0.94;');
    expect(tapFeedbackCss).toContain('fmTapFeedbackPress');
    expect(tapFeedbackCss).toContain('var(--motion-duration-tap-feedback, 220ms)');
    expect(tapFeedbackCss).toContain('var(--motion-scale-tap-feedback, 0.985)');
    expect(tapFeedbackCss).toContain('var(--motion-easing-standard, ease-out)');
    expect(tapFeedbackCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(tapFeedbackCss).toContain('animation: none;');
    expect(tapFeedbackCss).not.toMatch(/fmTapBounce|rebound|settle|overshoot|spring/i);
    expect(tapFeedbackCss).not.toContain('--tap-feedback-scale-expand');
  });

  it('keeps shared tap timing aligned across the hook and approved opt-in controls', () => {
    expect(tapFeedbackHook).toContain('DEFAULT_TAP_FEEDBACK_MS = 220');
    expect(iconButtonCss).toContain('--tap-feedback-duration: var(--motion-duration-tap-feedback, 220ms);');
    expect(iconButtonCss).toContain('--tap-feedback-scale-press: var(--motion-scale-icon-tap-feedback, 0.94);');
    expect(bottomNavCss).toContain('--tap-feedback-duration: var(--motion-duration-tap-feedback, 220ms);');
    expect(bottomNavCss).toContain('--tap-feedback-scale-press: 0.965;');
    expect(rangeQuickFilterCss).toContain('--tap-feedback-scale-press: 0.955;');
    expect(searchFilterCss).toContain('--tap-feedback-scale-press: 0.955;');
  });


  it('starts shared press feedback on pointerdown so mobile taps feel immediate', () => {
    expect(tapFeedbackButtonSource).toContain('onPointerDown={handlePointerDown}');
    expect(tapFeedbackButtonSource).toContain('event.detail === 0');
  });

  it('updates validation language away from the old bounce contract', () => {
    expect(validationScript).toContain('shared tap feedback owns button press motion');
    expect(validationScript).toContain('fmTapFeedbackPress');
    expect(validationScript).not.toContain('fmTapBounce');
    expect(validationScript).not.toContain('scale-expand');
  });
});
