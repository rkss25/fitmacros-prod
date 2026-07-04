import React from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ContentFrame from './ContentFrame';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderFrame(routeKey = '/today') {
  return render(
    React.createElement(
      ContentFrame,
      { routeKey },
      React.createElement(
        'header',
        { className: 'fitmacros-top-nav', 'aria-label': 'App header' },
        React.createElement('button', { type: 'button' }, 'Open more')
      ),
      React.createElement('div', null, 'Screen content')
    )
  );
}

function setScrollTop(frame, value) {
  frame.scrollTop = value;
  fireEvent.scroll(frame);
}

describe('ContentFrame', () => {
  it('resets the app content scroll position when the route key changes', () => {
    const { rerender } = renderFrame('/today');

    const frame = document.getElementById('main-content');
    expect(frame).toBeTruthy();

    frame.scrollTop = 240;

    rerender(
      React.createElement(
        ContentFrame,
        { routeKey: '/history' },
        React.createElement('div', null, 'History')
      )
    );

    expect(frame.scrollTop).toBe(0);
    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'visible');
  });

  it('hides the top nav on deliberate downward scroll and does not reveal it from idle time', () => {
    vi.useFakeTimers();
    renderFrame('/today');

    const frame = document.getElementById('main-content');
    setScrollTop(frame, 120);

    expect(frame).toHaveAttribute('data-top-nav-visible', 'false');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'hidden');

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(frame).toHaveAttribute('data-top-nav-visible', 'false');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'hidden');
  });

  it('ignores small upward scrolls and peeks only after meaningful upward intent', () => {
    vi.useFakeTimers();
    renderFrame('/today');

    const frame = document.getElementById('main-content');
    setScrollTop(frame, 140);
    expect(frame).toHaveAttribute('data-top-nav-mode', 'hidden');

    setScrollTop(frame, 100);
    expect(frame).toHaveAttribute('data-top-nav-mode', 'hidden');

    setScrollTop(frame, 58);
    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'peek');
  });

  it('auto-hides a peeked top nav when the user does not use it', () => {
    vi.useFakeTimers();
    renderFrame('/today');

    const frame = document.getElementById('main-content');
    setScrollTop(frame, 160);
    setScrollTop(frame, 78);

    expect(frame).toHaveAttribute('data-top-nav-mode', 'peek');

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(frame).toHaveAttribute('data-top-nav-visible', 'false');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'hidden');
  });

  it('keeps a peeked top nav visible when the user interacts with the top nav', () => {
    vi.useFakeTimers();
    renderFrame('/today');

    const frame = document.getElementById('main-content');
    setScrollTop(frame, 160);
    setScrollTop(frame, 78);

    expect(frame).toHaveAttribute('data-top-nav-mode', 'peek');

    fireEvent.click(document.querySelector('.fitmacros-top-nav button'));

    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'visible');

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'visible');
  });


  it('keeps the top nav visible for route-level screens that opt out of scroll hiding', () => {
    vi.useFakeTimers();
    render(
      React.createElement(
        ContentFrame,
        { routeKey: '/wiki', keepTopNavVisible: true },
        React.createElement(
          'header',
          { className: 'fitmacros-top-nav', 'aria-label': 'App header' },
          React.createElement('button', { type: 'button' }, 'Open more')
        ),
        React.createElement('div', null, 'Wiki content')
      )
    );

    const frame = document.getElementById('main-content');
    setScrollTop(frame, 180);
    setScrollTop(frame, 360);

    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'visible');
    expect(frame).toHaveAttribute('data-keep-top-nav-visible', 'true');
  });

  it('shows the top nav normally when the user reaches the top of the page', () => {
    vi.useFakeTimers();
    renderFrame('/today');

    const frame = document.getElementById('main-content');
    setScrollTop(frame, 160);
    setScrollTop(frame, 8);

    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'visible');

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
    expect(frame).toHaveAttribute('data-top-nav-mode', 'visible');
  });
});
