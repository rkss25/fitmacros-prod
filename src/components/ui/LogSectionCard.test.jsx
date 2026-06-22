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
  it('renders active filter pill beside the count and clears it from the pill x', () => {
    const onFilterClear = vi.fn();

    render(
      <LogSectionCard
        icon={TestIcon}
        title="Recent"
        statusText="10 items"
        activeFilterLabel="Breakfast"
        onFilterClear={onFilterClear}
      />
    );

    expect(screen.getByText('10 items')).toBeInTheDocument();
    const clearButton = screen.getByRole('button', { name: 'Clear Breakfast filter' });
    expect(clearButton).toHaveTextContent('Breakfast');

    fireEvent.click(clearButton);
    expect(onFilterClear).toHaveBeenCalledTimes(1);
  });

  it('opens the section category filter menu with the shared funnel action', () => {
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
    fireEvent.click(screen.getByRole('menuitem', { name: /Lunch/ }));

    expect(onFilterSelect).toHaveBeenCalledWith('lunch');
  });
});
