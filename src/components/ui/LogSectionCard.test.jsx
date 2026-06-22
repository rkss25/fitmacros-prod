import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import LogSectionCard from './LogSectionCard';

function TestIcon() {
  return <svg aria-hidden="true" />;
}

const categoryOptions = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
];

describe('LogSectionCard', () => {
  it('keeps the section header compact and exposes selected category clearing inside the filter menu', () => {
    const onFilterClear = vi.fn();

    render(
      <LogSectionCard
        icon={TestIcon}
        title="Recent"
        statusText="10 items"
        filterTitle="Filter recent category"
        filterOptions={categoryOptions}
        activeFilterKey="breakfast"
        activeFilterLabel="Breakfast"
        onFilterSelect={vi.fn()}
        onFilterClear={onFilterClear}
      />
    );

    expect(screen.getByText('10 items')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear Breakfast filter' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Filter recent category' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear Breakfast filter' }));

    expect(onFilterClear).toHaveBeenCalledTimes(1);
  });

  it('opens the section category filter menu with text-only category items', () => {
    const onFilterSelect = vi.fn();

    render(
      <LogSectionCard
        icon={TestIcon}
        title="Templates"
        statusText="4 items"
        filterTitle="Filter template category"
        filterOptions={categoryOptions}
        onFilterSelect={onFilterSelect}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Filter template category' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Lunch' }));

    expect(onFilterSelect).toHaveBeenCalledWith('lunch');
  });
});
