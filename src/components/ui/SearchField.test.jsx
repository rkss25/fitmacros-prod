import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import SearchField from './SearchField';

describe('SearchField', () => {
  it('normalizes visible placeholder helper text to lowercase', () => {
    render(
      <SearchField
        value=""
        onChange={vi.fn()}
        placeholder="Search Food"
        ariaLabel="Search food"
      />
    );

    expect(screen.getByRole('searchbox', { name: 'Search food' })).toHaveAttribute(
      'placeholder',
      'search food'
    );
  });
});
