import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mockSelectors = vi.hoisted(() => ({
  moreOverlayOpen: true,
  setActiveTab: vi.fn(),
  toggleMoreOverlay: vi.fn(),
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useMoreOverlayOpen: () => mockSelectors.moreOverlayOpen,
  useSetActiveTabAction: () => mockSelectors.setActiveTab,
  useToggleMoreOverlayAction: () => mockSelectors.toggleMoreOverlay,
}));

import TopNav from './TopNav';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mockSelectors.moreOverlayOpen = true;
});

describe('TopNav More trigger', () => {
  it('keeps the open More trigger on the shared plain IconButton active state', () => {
    render(<TopNav />);

    const moreButton = screen.getByRole('button', { name: /close more/i });
    expect(moreButton).toHaveAttribute('data-more-overlay-trigger', 'true');
    expect(moreButton).toHaveAttribute('data-variant', 'plain');
    expect(moreButton).toHaveAttribute('data-active', 'true');
  });

  it('keeps the closed More trigger on the same shared IconButton contract', () => {
    mockSelectors.moreOverlayOpen = false;

    render(<TopNav />);

    const moreButton = screen.getByRole('button', { name: /open more/i });
    expect(moreButton).toHaveAttribute('data-more-overlay-trigger', 'true');
    expect(moreButton).toHaveAttribute('data-variant', 'plain');
    expect(moreButton).toHaveAttribute('data-active', 'false');
  });
});
