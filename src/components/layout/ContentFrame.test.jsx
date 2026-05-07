import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import ContentFrame from './ContentFrame';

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
  });
});
