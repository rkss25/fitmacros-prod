import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import SearchFilterQuickAddHeader from './SearchFilterQuickAddHeader';

describe('SearchFilterQuickAddHeader', () => {
  it('renders the shared Add button beside the search field', () => {
    render(
      <SearchFilterQuickAddHeader
        searchPlaceholder="Search food"
        searchValue=""
        onSearchChange={vi.fn()}
        filterOptions={[{ key: 'all', label: 'All' }]}
        activeFilter="all"
        onFilterChange={vi.fn()}
        onQuickAdd={vi.fn()}
      />
    );

    expect(screen.getByRole('searchbox', { name: 'Search food' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });
});
