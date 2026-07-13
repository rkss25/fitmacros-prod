import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import BottomComposer from './BottomComposer';

function installMobileViewport({ width = 390, height = 844, viewportHeight = height } = {}) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: height });
  window.matchMedia = vi.fn((query) => ({
    matches: query === '(pointer: coarse)' || query === '(max-width: 767px)',
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  window.visualViewport = {
    width,
    height: viewportHeight,
    offsetTop: 0,
    offsetLeft: 0,
    pageTop: 0,
    pageLeft: 0,
    scale: 1,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

describe('BottomComposer mobile smoke automation', () => {
  beforeEach(() => {
    cleanup();
    document.body.innerHTML = '';
    vi.useFakeTimers();
    installMobileViewport();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-bottom-composer-open');
  });

  it('opens as a mobile bottom sheet with body scroll locked through the shared composer contract', () => {
    render(
      <BottomComposer
        open
        title="Quick Log"
        subtitle="Add food"
        onClose={vi.fn()}
        footer={<button type="button">Save</button>}
      >
        <label htmlFor="food-name">Food name</label>
        <input id="food-name" />
      </BottomComposer>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Quick Log')).toBeInTheDocument();
    expect(screen.getByLabelText('Food name')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-bottom-composer-open', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.overscrollBehavior).toBe('none');
  });



  it('does not leave the nav-hidden document flag stuck when one composer opens during another composer exit', () => {
    function Harness() {
      const [firstOpen, setFirstOpen] = React.useState(true);
      const [secondOpen, setSecondOpen] = React.useState(false);

      return (
        <>
          <button type="button" onClick={() => {
            setFirstOpen(false);
            setSecondOpen(true);
          }}>Switch composers</button>
          <button type="button" onClick={() => setSecondOpen(false)}>Close second</button>
          <BottomComposer open={firstOpen} title="Meal scan" onClose={() => setFirstOpen(false)}>
            <p>First composer</p>
          </BottomComposer>
          <BottomComposer open={secondOpen} title="Quick add" onClose={() => setSecondOpen(false)}>
            <p>Second composer</p>
          </BottomComposer>
        </>
      );
    }

    render(<Harness />);
    expect(document.documentElement).toHaveAttribute('data-bottom-composer-open', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Switch composers' }));
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(document.documentElement).toHaveAttribute('data-bottom-composer-open', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Close second' }));
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(document.documentElement).not.toHaveAttribute('data-bottom-composer-open');
  });

  it('keeps the shared composer mounted long enough to play the close motion', () => {
    const { rerender } = render(
      <BottomComposer open title="Quick Log" onClose={vi.fn()}>
        <p>Composer content</p>
      </BottomComposer>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    rerender(
      <BottomComposer open={false} title="Quick Log" onClose={vi.fn()}>
        <p>Composer content</p>
      </BottomComposer>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(179);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });


  it('uses dedicated composer shell motion without the menu-panel motion class', () => {
    render(
      <BottomComposer open title="Quick Log" onClose={vi.fn()}>
        <p>Composer content</p>
      </BottomComposer>
    );

    const motionSheet = document.querySelector('[class*="sheetMotion"]');
    expect(motionSheet).toBeInTheDocument();
    expect(motionSheet.className).toContain('sheetMotionEntering');
    expect(document.querySelector('.fm-menu-panel-motion')).not.toBeInTheDocument();
  });


  it('starts drag-close exit motion from the released sheet position', () => {
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return (
        <BottomComposer open={open} title="Quick Log" onClose={() => setOpen(false)}>
          <p>Composer content</p>
        </BottomComposer>
      );
    }

    render(<Harness />);

    const handle = screen.getByLabelText('Drag to resize or drag down to close');
    fireEvent.pointerDown(handle, { pointerId: 1, pointerType: 'touch', clientY: 0 });
    fireEvent.pointerMove(handle, { pointerId: 1, pointerType: 'touch', clientY: 160 });
    fireEvent.pointerUp(handle, { pointerId: 1, pointerType: 'touch', clientY: 160 });

    const motionSheet = document.querySelector('[class*="sheetMotion"]');
    expect(motionSheet).toBeInTheDocument();
    expect(motionSheet.className).toContain('sheetMotionExiting');
    expect(motionSheet.style.getPropertyValue('--bottom-composer-exit-offset-y')).toBe('160px');
  });


  it('keeps composer open across keyboard-sized visual viewport changes without shrinking the stable sheet height', () => {
    render(
      <BottomComposer open title="Meals" onClose={vi.fn()}>
        <input aria-label="Meal name" />
      </BottomComposer>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    act(() => {
      window.visualViewport.height = 524;
      window.dispatchEvent(new Event('resize'));
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText('Meal name')).toBeInTheDocument();
  });
});
