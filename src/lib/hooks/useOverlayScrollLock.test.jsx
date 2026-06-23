import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import useOverlayScrollLock from './useOverlayScrollLock';

function ScrollLockHarness({ enabled = true }) {
  useOverlayScrollLock(enabled);
  return <div>scroll lock harness</div>;
}

describe('useOverlayScrollLock', () => {
  afterEach(() => {
    cleanup();
    document.body.style.overflow = '';
    document.body.style.touchAction = '';
    document.body.style.overscrollBehavior = '';
    document.documentElement.style.overscrollBehavior = '';
  });

  it('locks body scroll, touch, and overscroll while enabled', () => {
    const view = render(<ScrollLockHarness enabled />);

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

  it('keeps the shared lock active until every nested overlay releases it', () => {
    const first = render(<ScrollLockHarness enabled />);
    const second = render(<ScrollLockHarness enabled />);

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.touchAction).toBe('none');

    first.unmount();

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.touchAction).toBe('none');

    second.unmount();

    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.touchAction).toBe('');
  });
});
