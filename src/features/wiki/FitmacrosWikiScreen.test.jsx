import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

let mockAdminClaims = { admin: true };
let mockAdminClaimsStatus = 'loaded';
const mockRefreshAdminClaims = vi.fn(async () => undefined);
const mockSetActiveTab = vi.fn();

function MockIcon(props) {
  return <svg aria-hidden="true" {...props} />;
}

vi.mock('../../components/ui/appIcons', () => ({
  appIcons: {
    controls: {
      collapse: MockIcon,
      expand: MockIcon,
    },
    layout: {
      menu: MockIcon,
    },
    more: {
      wiki: MockIcon,
    },
    actions: {
      search: MockIcon,
      clear: MockIcon,
      close: MockIcon,
    },
  },
}));

vi.mock('../../stores/authStore.selectors', () => ({
  useAdminClaims: () => mockAdminClaims,
  useAdminClaimsStatus: () => mockAdminClaimsStatus,
  useRefreshAdminClaimsAction: () => mockRefreshAdminClaims,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useSetActiveTabAction: () => mockSetActiveTab,
}));

import FitmacrosWikiScreen from './FitmacrosWikiScreen';

beforeEach(() => {
  vi.clearAllMocks();
  mockAdminClaims = { admin: true };
  mockAdminClaimsStatus = 'loaded';
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  window.requestAnimationFrame = (callback) => callback();
  window.history.replaceState({}, '', '/wiki');
});

afterEach(() => {
  cleanup();
});

describe('FitmacrosWikiScreen', () => {
  it('renders an access-check state while admin claims are loading', () => {
    mockAdminClaimsStatus = 'loading';

    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Checking wiki access' })).toBeInTheDocument();
    expect(screen.queryByRole('searchbox', { name: 'Search wiki' })).not.toBeInTheDocument();
  });

  it('blocks direct wiki content for non-admin users', () => {
    mockAdminClaims = { admin: false };

    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByText('Wiki is limited to admin accounts with server-issued custom claims.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Product overview' })).not.toBeInTheDocument();
  });

  it('renders the wiki as content-first documentation without repeated page intro actions', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('searchbox', { name: 'Search wiki' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show wiki navigation' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Product overview', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Wiki purpose', level: 3 })).toBeInTheDocument();
    expect(screen.queryByText('How to use this page')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /copy link/i })).not.toBeInTheDocument();
  });

  it('opens and closes the push navigation panel from the sticky menu button', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.queryByLabelText('Wiki navigation')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show wiki navigation' }));

    expect(screen.getByLabelText('Wiki navigation')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hide wiki navigation' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hide wiki navigation' }));

    expect(screen.queryByLabelText('Wiki navigation')).not.toBeInTheDocument();
  });

  it('expands and collapses navigation groups', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Show wiki navigation' }));
    const nav = screen.getByLabelText('Wiki sections');

    expect(within(nav).queryByRole('button', { name: /BMR formula/i })).not.toBeInTheDocument();

    fireEvent.click(within(nav).getByRole('button', { name: /Calculations/i }));
    expect(within(nav).getByRole('button', { name: /BMR formula/i })).toBeInTheDocument();

    fireEvent.click(within(nav).getByRole('button', { name: /Calculations/i }));
    expect(within(nav).queryByRole('button', { name: /BMR formula/i })).not.toBeInTheDocument();
  });

  it('searches local wiki titles, summaries, keywords, formulas, and body text', async () => {
    render(<FitmacrosWikiScreen />);

    const searchInput = screen.getByRole('searchbox', { name: 'Search wiki' });
    fireEvent.change(searchInput, { target: { value: 'RevenueCat' } });

    await waitFor(() => expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument());
    const nav = screen.getByLabelText('Wiki sections');

    expect(within(nav).getByText('Billing')).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /RevenueCat config/i })).toBeInTheDocument();
    expect(within(nav).queryByText('Product overview')).not.toBeInTheDocument();
  });

  it('shows a no-results state for unmatched local search', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'not-a-real-wiki-topic' },
    });

    expect(screen.getAllByText('No wiki sections match that search yet.').length).toBeGreaterThan(0);
  });

  it('scrolls to sections from the navigation pane and updates the hash', async () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'BMR formula' },
    });

    await waitFor(() => expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /BMR formula/i }));

    expect(window.location.hash).toBe('#bmr-formula');
    expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();
  });
});
