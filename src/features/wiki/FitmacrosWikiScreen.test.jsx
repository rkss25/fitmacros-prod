import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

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
});

afterEach(() => {
  cleanup();
});

describe('FitmacrosWikiScreen', () => {
  it('renders an access-check state while admin claims are loading', () => {
    mockAdminClaimsStatus = 'loading';

    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Checking wiki access' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'fitmacros Wiki' })).not.toBeInTheDocument();
  });

  it('blocks direct wiki content for non-admin users', () => {
    mockAdminClaims = { admin: false };

    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByText('fitmacros Wiki is limited to admin accounts with server-issued custom claims.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Product overview' })).not.toBeInTheDocument();
  });

  it('renders starter wiki content for admins', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'fitmacros Wiki', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Product overview', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What fitmacros is', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('Admin documentation')).toBeInTheDocument();
  });

  it('can hide and show the wiki navigation pane', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.getByLabelText('Wiki navigation')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hide wiki navigation' }));

    expect(screen.queryByLabelText('Wiki navigation')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show navigation' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show navigation' }));

    expect(screen.getByLabelText('Wiki navigation')).toBeInTheDocument();
  });

  it('searches local wiki titles, summaries, keywords, and body text', () => {
    render(<FitmacrosWikiScreen />);

    const searchInput = screen.getByRole('searchbox', { name: 'Search wiki' });
    fireEvent.change(searchInput, { target: { value: 'RevenueCat' } });

    const nav = screen.getByLabelText('Wiki sections');
    expect(within(nav).getByText('Billing boundaries')).toBeInTheDocument();
    expect(within(nav).getAllByText('Billing').length).toBeGreaterThan(0);
    expect(within(nav).queryByText('Product overview')).not.toBeInTheDocument();
  });

  it('shows a no-results state for unmatched local search', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'not-a-real-wiki-topic' },
    });

    expect(screen.getByText('No wiki sections match that search yet.')).toBeInTheDocument();
  });

  it('selects matching article sections from the navigation pane', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: /Admin access model/i }));

    expect(screen.getByRole('heading', { name: 'Admin notes', level: 2 })).toBeInTheDocument();
    expect(screen.getByText(/Admin-only screens should rely on server-issued custom claims/i)).toBeInTheDocument();
  });
});
