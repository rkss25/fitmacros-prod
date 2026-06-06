import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import DialogOverlay from './DialogOverlay';

describe('DialogOverlay shared contract', () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    document.body.style.touchAction = '';
    document.body.style.overscrollBehavior = '';
    document.documentElement.style.overscrollBehavior = '';
    vi.restoreAllMocks();
  });

  it('uses the shared mobile-safe scroll lock when requested', () => {
    const view = render(
      <DialogOverlay open onClose={vi.fn()} lockBodyScroll ariaLabel="Shared dialog">
        <div>Dialog body</div>
      </DialogOverlay>
    );

    expect(screen.getByRole('dialog', { name: 'Shared dialog' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.touchAction).toBe('none');
    expect(document.body.style.overscrollBehavior).toBe('none');
    expect(document.documentElement.style.overscrollBehavior).toBe('none');

    view.unmount();

    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.touchAction).toBe('');
    expect(document.body.style.overscrollBehavior).toBe('');
    expect(document.documentElement.style.overscrollBehavior).toBe('');
  });
});
