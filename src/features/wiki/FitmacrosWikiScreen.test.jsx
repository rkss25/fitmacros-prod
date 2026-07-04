import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let mockAdminClaims = { admin: true };
let mockAdminClaimsStatus = 'loaded';
const mockRefreshAdminClaims = vi.fn(async () => undefined);
const mockSetActiveTab = vi.fn();
const mockClipboardWriteText = vi.fn(async () => undefined);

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
  window.requestAnimationFrame = (callback) => callback();
  Object.defineProperty(window.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: mockClipboardWriteText,
    },
  });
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
    expect(screen.queryByRole('heading', { name: 'Wiki' })).not.toBeInTheDocument();
  });

  it('blocks direct wiki content for non-admin users', () => {
    mockAdminClaims = { admin: false };

    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByText('Wiki is limited to admin accounts with server-issued custom claims.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Product overview' })).not.toBeInTheDocument();
  });

  it('renders the continuous wiki document for admins', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Wiki', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Product overview', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What fitmacros is', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('How to use this page')).toBeInTheDocument();
  });

  it('can hide and show the wiki navigation pane', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.getByLabelText('Wiki navigation')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hide wiki navigation' }));

    expect(screen.queryByLabelText('Wiki navigation')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show contents' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show contents' }));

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

    expect(screen.getAllByText('No wiki sections match that search yet.').length).toBeGreaterThan(0);
  });

  it('scrolls to sections from the navigation pane and updates the hash', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: /BMR and TDEE/i }));

    expect(window.location.hash).toBe('#bmr-and-tdee');
    expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('copies deep links from section headings', async () => {
    render(<FitmacrosWikiScreen />);

    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: 'Copy link' })[0]);
    });

    expect(mockClipboardWriteText).toHaveBeenCalledWith('http://localhost:3000/wiki#what-fitmacros-is');
  });
});
