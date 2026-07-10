import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import SearchFilterQuickAddHeader from './SearchFilterQuickAddHeader';

function TestIcon() {
  return <svg aria-hidden="true" />;
}

afterEach(() => {
  cleanup();
});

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

    const trigger = screen.getByRole('button', { name: 'Add food' });
    expect(trigger).toHaveAttribute('data-variant', 'primary');
    fireEvent.click(trigger);
    expect(screen.getByRole('menuitem', { name: /Manual/ })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Barcode/ })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Scan/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('menuitem', { name: /Manual/ }));
    expect(onManual).toHaveBeenCalledTimes(1);
  });

  it('renders source-style filter options without category-only defaults when provided', () => {
    const onFilterChange = vi.fn();

    render(
      <SearchFilterQuickAddHeader
        searchPlaceholder="Search food"
        searchValue=""
        onSearchChange={vi.fn()}
        filterOptions={[
          { key: 'templates', label: 'Templates' },
          { key: 'recent', label: 'Recent' },
          { key: 'favorites', label: 'Favorites' },
          { key: 'curated', label: 'Curated' },
        ]}
        activeFilter="templates"
        onFilterChange={onFilterChange}
        onQuickAdd={vi.fn()}
      />
    );

    const templatesButton = screen.getByRole('button', { name: 'Templates' });
    expect(templatesButton).toBeInTheDocument();
    expect(templatesButton).toHaveAttribute('data-tap-feedback', 'false');
    expect(templatesButton).toHaveAttribute('data-no-press', 'true');
    expect(templatesButton).toHaveAttribute('data-filter-label', 'Templates');
    expect(screen.getByRole('button', { name: 'Recent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Favorites' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Curated' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Breakfast' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'All' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Recent' }));
    expect(onFilterChange).toHaveBeenCalledWith('recent');
  });

  it('keeps inline filter active styling bold, compact, and free of blocking tap feedback', () => {
    const sourceCss = readFileSync('src/components/ui/SearchFilterQuickAddHeader.module.css', 'utf8');
    expect(sourceCss).toContain('.filterButtonActive');
    expect(sourceCss).toContain('color: var(--color-brand-accent);');
    expect(sourceCss).toContain('font-weight: var(--font-weight-semibold);');
    expect(sourceCss).toContain('justify-content: flex-start;');
    expect(sourceCss).toContain('.filterButton::after');
    expect(sourceCss).toContain('content: attr(data-filter-label);');
    expect(sourceCss).toContain('visibility: hidden;');
    expect(sourceCss).toContain('pointer-events: none;');
    expect(sourceCss).not.toContain('font-weight var(--motion-duration-filter-selection');
    expect(sourceCss).not.toContain('transform var(--motion-duration-tap-feedback');
    expect(sourceCss).toContain('touch-action: manipulation;');
    expect(sourceCss).toContain('gap: clamp(5px, 1.7vw, 9px);');
    expect(sourceCss).toContain('overflow: hidden;');
    expect(sourceCss).not.toContain('overflow-x: auto;');
    expect(sourceCss).not.toContain('scrollbar-width: none;');
    expect(sourceCss).not.toContain('.selectionIndicator');
  });

});
