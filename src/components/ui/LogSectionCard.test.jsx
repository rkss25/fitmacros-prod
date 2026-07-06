import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import LogSectionCard from './LogSectionCard';

function TestIcon() {
  return <svg aria-hidden="true" />;
}

function BreakfastIcon(props) {
  return <svg data-testid="breakfast-menu-icon" aria-hidden="true" {...props} />;
}

const categoryOptions = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
];

afterEach(() => {
  cleanup();
});

describe('LogSectionCard', () => {
  it('toggles the selected category off by clicking the selected menu row', () => {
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
    fireEvent.click(screen.getByRole('menuitem', { name: 'Breakfast' }));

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

  it('shows category icons in the filter menu when a category option provides one', () => {
    render(
      <LogSectionCard
        icon={TestIcon}
        title="Recent"
        statusText="10 items"
        filterTitle="Filter recent category"
        filterOptions={[
          { key: 'breakfast', label: 'Breakfast', icon: BreakfastIcon },
          { key: 'lunch', label: 'Lunch' },
        ]}
        onFilterSelect={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Filter recent category' }));

    expect(screen.getByTestId('breakfast-menu-icon')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Breakfast' })).toBeInTheDocument();
  });


  it('uses the whole header as the expand target and keeps header action icons surfaced', () => {
    const onToggle = vi.fn();

    render(
      <LogSectionCard
        icon={TestIcon}
        title="Templates"
        statusText="5 items"
        filterTitle="Filter templates"
        filterOptions={categoryOptions}
        onFilterSelect={vi.fn()}
        expanded={false}
        onToggle={onToggle}
      />
    );

    const headerToggle = screen.getByRole('button', { name: 'Expand templates' });
    const filterButton = screen.getByRole('button', { name: 'Filter templates' });

    expect(filterButton).toHaveAttribute('data-surface', 'always');
    expect(filterButton).toHaveAttribute('data-no-press', 'false');
    expect(filterButton).toHaveAttribute('data-active-icon', 'false');
    expect(headerToggle.tagName).toBe('DIV');

    fireEvent.click(headerToggle);
    expect(onToggle).toHaveBeenCalledTimes(1);

    fireEvent.click(filterButton);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

});
