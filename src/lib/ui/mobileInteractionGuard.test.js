import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { armMobileInteractionGuard, blurActiveElementSafely, initializeMobileInteractionGuard } from './mobileInteractionGuard';

const guardSource = readFileSync(resolve(process.cwd(), 'src/lib/ui/mobileInteractionGuard.js'), 'utf8');

describe('mobile interaction guard cleanup', () => {
  it('does not install a global click suppression window', () => {
    expect(guardSource).not.toContain('DEFAULT_SUPPRESS_MS');
    expect(guardSource).not.toContain('suppressUntil');
    expect(guardSource).not.toContain('preventDefault');
    expect(guardSource).not.toContain('stopImmediatePropagation');
    expect(guardSource).toContain('export function initializeMobileInteractionGuard()');
    expect(guardSource).toContain('return () => {};');
  });

  it('keeps only safe active-element blur behavior for callers that still request it', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    const blurSpy = vi.spyOn(input, 'blur');

    armMobileInteractionGuard({ blurActiveElement: true });

    expect(blurSpy).toHaveBeenCalled();
    document.body.removeChild(input);
  });

  it('returns a cleanup function without registering capture listeners', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const cleanup = initializeMobileInteractionGuard();

    expect(typeof cleanup).toBe('function');
    expect(addSpy).not.toHaveBeenCalled();
    cleanup();
    addSpy.mockRestore();
  });

  it('exposes direct blur without coupling it to an interaction delay', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    const blurSpy = vi.spyOn(input, 'blur');

    blurActiveElementSafely();

    expect(blurSpy).toHaveBeenCalled();
    document.body.removeChild(input);
  });
});
