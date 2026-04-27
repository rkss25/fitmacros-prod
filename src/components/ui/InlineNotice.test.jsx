import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import InlineNotice from './InlineNotice';

describe('InlineNotice', () => {
  it('renders children and actions with the requested variant class', () => {
    render(
      <InlineNotice
        variant="error"
        actions={<button type="button">Dismiss</button>}
      >
        Unable to load history.
      </InlineNotice>
    );

    const notice = screen.getByText('Unable to load history.').closest('div.fm-inline-notice');
    expect(notice).toHaveClass('fm-inline-notice--error');
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it('renders title and description copy when provided', () => {
    render(
      <InlineNotice title="Saved" description="Your changes are ready." />
    );

    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByText('Your changes are ready.')).toBeInTheDocument();
  });
});
