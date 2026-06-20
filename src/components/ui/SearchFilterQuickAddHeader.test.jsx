import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import SearchFilterQuickAddHeader from './SearchFilterQuickAddHeader';

function TestIcon() {
  return <svg aria-hidden="true" />;
}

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

  it('renders the compact Add menu when menu items are provided', async () => {
    const onManual = vi.fn();

    render(
      <SearchFilterQuickAddHeader
        searchPlaceholder="Search food"
        searchValue=""
        onSearchChange={vi.fn()}
        filterOptions={[{ key: 'all', label: 'All' }]}
        activeFilter="all"
        onFilterChange={vi.fn()}
        onQuickAdd={vi.fn()}
        quickAddMenuItems={[
          { key: 'manual', label: 'Manual', icon: TestIcon, onSelect: onManual },
          { key: 'barcode', label: 'Barcode', icon: TestIcon, onSelect: vi.fn() },
          { key: 'scan', label: 'Scan', icon: TestIcon, onSelect: vi.fn() },
        ]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add food' }));
    expect(screen.getByRole('menuitem', { name: /Manual/ })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Barcode/ })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Scan/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('menuitem', { name: /Manual/ }));
    expect(onManual).toHaveBeenCalledTimes(1);
  });
});
