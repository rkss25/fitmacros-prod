import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
      back: MockIcon,
      collapse: MockIcon,
      expand: MockIcon,
      forward: MockIcon,
    },
    layout: {
      back: MockIcon,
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
  window.HTMLElement.prototype.scrollTo = vi.fn();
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
    expect(screen.queryByRole('button', { name: 'Open wiki navigation' })).not.toBeInTheDocument();
  });

  it('blocks direct wiki content for non-admin users', () => {
    mockAdminClaims = { admin: false };

    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByText('Wiki is limited to admin accounts with server-issued custom claims.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Product Overview' })).not.toBeInTheDocument();
  });

  it('renders content-first documentation inside the wiki card without page intro or copy actions', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.getByRole('button', { name: 'Open wiki navigation' })).toBeInTheDocument();
    expect(screen.queryByRole('searchbox', { name: 'Search wiki' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Product Overview', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Wiki Purpose', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('fitmacros core flow chart')).toBeInTheDocument();
    expect(screen.queryByText('Admin documentation')).not.toBeInTheDocument();
    expect(screen.queryByText('How to use this page')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /copy link/i })).not.toBeInTheDocument();
  });

  it('opens the push navigation panel from the rail itself and keeps a single active rail cue', () => {
    render(<FitmacrosWikiScreen />);

    expect(screen.getByLabelText('Wiki navigation region')).toBeInTheDocument();
    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));

    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search wiki' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Hide wiki navigation' })).not.toBeInTheDocument();
  });

  it('keeps collapsed rail progress markers visible while the full navigation panel is hidden', () => {
    render(<FitmacrosWikiScreen />);

    const rail = screen.getByRole('button', { name: 'Open wiki navigation' });
    expect(within(rail).getByText('01')).toBeInTheDocument();
    expect(within(rail).getByText('10')).toBeInTheDocument();
  });

  it('keeps wiki navigation closed on hover or focus until the rail is clicked', () => {
    render(<FitmacrosWikiScreen />);

    const rail = screen.getByRole('button', { name: 'Open wiki navigation' });
    fireEvent.mouseEnter(rail);
    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();

    fireEvent.focus(rail);
    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();

    fireEvent.click(rail);
    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();
  });


  it('keeps wiki navigation controls free of tap-scale press feedback', () => {
    render(<FitmacrosWikiScreen />);

    const rail = screen.getByRole('button', { name: 'Open wiki navigation' });
    expect(rail).toHaveAttribute('data-no-press', 'true');

    fireEvent.click(rail);
    const nav = screen.getByLabelText('Wiki sections');

    expect(within(nav).getByRole('button', { name: /Product Overview/i })).toHaveAttribute('data-no-press', 'true');
    expect(within(nav).getByRole('button', { name: /Start of section/i })).toHaveAttribute('data-no-press', 'true');
  });

  it('keeps the expanded navigation open when scrolling the navigation results list', async () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    const nav = screen.getByLabelText('Wiki sections');
    expect(nav).toBeInTheDocument();

    fireEvent.wheel(nav, { deltaX: 0, deltaY: 32 });

    await waitFor(() => expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument());
  });

  it('closes the expanded navigation when tapping non-interactive navigation panel space', async () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByText('Contents'));

    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();
  });

  it('closes the expanded navigation when tapping outside the navigation panel', async () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByLabelText('Wiki content'));

    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();
  });

  it('keeps the expanded navigation open when tapping inside the navigation panel', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    const nav = screen.getByLabelText('Wiki sections');

    fireEvent.pointerDown(within(nav).getByRole('button', { name: /Product Overview/i }));

    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();
  });

  it('expands and collapses navigation groups inside the expanded panel', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    const nav = screen.getByLabelText('Wiki sections');

    expect(within(nav).queryByRole('button', { name: /BMR Formula/i })).not.toBeInTheDocument();

    fireEvent.click(within(nav).getByRole('button', { name: /Calculations/i }));
    expect(within(nav).getByRole('button', { name: /BMR Formula/i })).toBeInTheDocument();

    fireEvent.click(within(nav).getByRole('button', { name: /Calculations/i }));
    expect(within(nav).queryByRole('button', { name: /BMR Formula/i })).not.toBeInTheDocument();
  });

  it('searches local wiki titles, summaries, keywords, formulas, and body text without trimming sibling navigation sections', async () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    const searchInput = screen.getByRole('searchbox', { name: 'Search wiki' });
    fireEvent.change(searchInput, { target: { value: 'RevenueCat Config' } });

    await waitFor(() => expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument());
    const nav = screen.getByLabelText('Wiki sections');

    expect(within(nav).getByText('Billing')).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /Provider Split/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /Runtime Policy/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /RevenueCat Config/i })).toHaveAttribute('aria-current', 'location');
    expect(within(nav).getByRole('button', { name: /Entitlement Read Path/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /Premium Gating & Free Limits/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /Scanner Usage Limits/i })).toBeInTheDocument();
    expect(within(nav).queryByText('Product Overview')).not.toBeInTheDocument();
  });

  it('shows a no-results state for unmatched local search', () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'not-a-real-wiki-topic' },
    });

    expect(screen.getAllByText('No wiki sections match that search yet.').length).toBeGreaterThan(0);
  });

  it('scrolls to sections from the navigation pane, updates the hash, and collapses the panel', async () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'BMR formula' },
    });

    await waitFor(() => expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /BMR Formula/i }));

    expect(window.location.hash).toBe('#bmr-formula');
    expect(window.HTMLElement.prototype.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));
    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open wiki navigation' })).toBeInTheDocument();
  });

  it('collapses expanded navigation on vertical wiki content scroll only', async () => {
    render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();

    const contentPanel = screen.getByLabelText('Wiki content');
    contentPanel.scrollLeft = 120;
    fireEvent.wheel(contentPanel, { deltaX: 120, deltaY: 0 });
    fireEvent.scroll(contentPanel);

    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();

    fireEvent.wheel(contentPanel, { deltaX: 0, deltaY: 24 });

    await waitFor(() => expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument());
  });

  it('collapses expanded navigation on vertical scroll intent from wiki surface gaps', async () => {
    const { container } = render(<FitmacrosWikiScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();

    const surface = container.querySelector('[data-nav-open="true"]');
    expect(surface).toBeInTheDocument();

    fireEvent.wheel(surface, { deltaX: 0, deltaY: 36 });

    await waitFor(() => expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument());
  });


  it('does not immediately close navigation when opened after content was already scrolled', () => {
    render(<FitmacrosWikiScreen />);

    const contentPanel = screen.getByLabelText('Wiki content');
    contentPanel.scrollTop = 240;

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));
    fireEvent.scroll(contentPanel);

    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Hide wiki navigation' })).not.toBeInTheDocument();
  });

  it('keeps the navigation rail available after wiki content has been scrolled', () => {
    render(<FitmacrosWikiScreen />);

    const contentPanel = screen.getByLabelText('Wiki content');
    contentPanel.scrollTop = 180;
    fireEvent.scroll(contentPanel);

    fireEvent.click(screen.getByRole('button', { name: 'Open wiki navigation' }));

    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Hide wiki navigation' })).not.toBeInTheDocument();
  });

  it('bounds the wiki workspace to the usable app frame instead of passing under bottom nav', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/features/wiki/FitmacrosWikiScreen.module.css'),
      'utf8'
    );

    expect(css).toContain('--wiki-screen-height: max(');
    expect(css).toContain('- var(--content-frame-top-inset, 0px)');
    expect(css).toContain('- var(--header-height, 60px)');
    expect(css).toContain('- var(--bottom-nav-effective-height, var(--bottom-nav-total-height, 96px))');
    expect(css).toContain('height: var(--wiki-screen-height);');
    expect(css).toContain('height: 100%;');
    expect(css).toContain('overscroll-behavior: none;');
  });

});
