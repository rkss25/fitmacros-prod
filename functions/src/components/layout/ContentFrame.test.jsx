import React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ContentFrame from './ContentFrame';

afterEach(() => {
  vi.useRealTimers();
});

describe('ContentFrame', () => {
  it('resets the app content scroll position when the route key changes', () => {
    const { rerender } = render(
      React.createElement(ContentFrame, { routeKey: '/today' }, React.createElement('div', null, 'Today'))
    );

    const frame = document.getElementById('main-content');
    expect(frame).toBeTruthy();

    frame.scrollTop = 240;

    rerender(
      React.createElement(ContentFrame, { routeKey: '/history' }, React.createElement('div', null, 'History'))
    );

    expect(frame.scrollTop).toBe(0);
    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
  });

  it('hides the top nav on deliberate downward scroll and reveals it after idle', () => {
    vi.useFakeTimers();

    render(
      React.createElement(ContentFrame, { routeKey: '/today' }, React.createElement('div', null, 'Today'))
    );

    const frame = document.getElementById('main-content');
    frame.scrollTop = 120;
    fireEvent.scroll(frame);

    expect(frame).toHaveAttribute('data-top-nav-visible', 'false');

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
  });

  it('reveals the top nav when the user scrolls upward', () => {
    render(
      React.createElement(ContentFrame, { routeKey: '/today' }, React.createElement('div', null, 'Today'))
    );

    const frame = document.getElementById('main-content');
    frame.scrollTop = 140;
    fireEvent.scroll(frame);
    expect(frame).toHaveAttribute('data-top-nav-visible', 'false');

    frame.scrollTop = 116;
    fireEvent.scroll(frame);
    expect(frame).toHaveAttribute('data-top-nav-visible', 'true');
  });
});
