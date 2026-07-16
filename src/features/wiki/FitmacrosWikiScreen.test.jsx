import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

let mockAdminClaims = { admin: true };
let mockAdminClaimsStatus = 'loaded';
const mockRefreshAdminClaims = vi.fn(async () => undefined);
const mockSetActiveTab = vi.fn();

const mockWikiArticles = vi.hoisted(() => [
  {
    id: 'product-overview',
    category: 'Product',
    title: 'Product Overview',
    summary: 'The product-facing operating model for fitmacros.',
    keywords: ['core flow', 'overview'],
    sections: [
      {
        id: 'wiki-purpose',
        title: 'Wiki Purpose',
        body: [
          {
            type: 'flow',
            title: 'fitmacros core flow chart',
            steps: [
              { label: '01', title: 'Track', text: 'Users log meals.' },
              { label: '02', title: 'Coach', text: 'The Brain explains what changed.' },
            ],
          },
        ],
      },
      {
        id: 'bmr-formula',
        title: 'BMR Formula',
        body: [
          {
            type: 'formula',
            label: 'BMR Formula',
            formula: 'BMR = 10w + 6.25h - 5a + s',
            explanation: 'Displayed to protect calculation documentation.',
          },
        ],
      },
    ],
  },
  {
    id: 'billing',
    category: 'Billing',
    title: 'Billing',
    summary: 'Paddle web billing and RevenueCat Config for native billing.',
    keywords: ['Paddle', 'RevenueCat Config'],
    sections: [
      {
        id: 'provider-split',
        title: 'Provider Split',
        body: [{ type: 'paragraph', text: 'Paddle owns web billing while native purchases stay separate.' }],
      },
      {
        id: 'revenuecat-config',
        title: 'RevenueCat Config',
        body: [{ type: 'paragraph', text: 'Public SDK keys are runtime configuration only.' }],
      },
    ],
  },
]);

function MockIcon(props) {
  return <svg aria-hidden="true" {...props} />;
}

vi.mock('./wikiContent', () => ({
  wikiArticles: mockWikiArticles,
}));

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

function renderWiki() {
  return render(<FitmacrosWikiScreen />);
}

function openWikiNavigation() {
  const rail = screen.getByRole('button', { name: 'Open wiki navigation' });
  fireEvent.click(rail);
  return screen.getByLabelText('Wiki sections');
}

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
  it('renders the admin access states without exposing wiki content too early', () => {
    mockAdminClaimsStatus = 'loading';
    const { rerender } = renderWiki();

    expect(screen.getByRole('heading', { name: 'Checking wiki access' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open wiki navigation' })).not.toBeInTheDocument();

    mockAdminClaimsStatus = 'loaded';
    mockAdminClaims = { admin: false };
    rerender(<FitmacrosWikiScreen />);

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByText('Wiki is limited to admin accounts with server-issued custom claims.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Product Overview' })).not.toBeInTheDocument();
  });

  it('renders documentation content with the collapsed rail contract', () => {
    renderWiki();

    const rail = screen.getByRole('button', { name: 'Open wiki navigation' });
    expect(screen.getByLabelText('Wiki navigation region')).toBeInTheDocument();
    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();
    expect(screen.queryByRole('searchbox', { name: 'Search wiki' })).not.toBeInTheDocument();
    expect(within(rail).getByText('01')).toBeInTheDocument();
    expect(within(rail).getByText('02')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Product Overview', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Wiki Purpose', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('fitmacros core flow chart')).toBeInTheDocument();
    expect(screen.queryByText('Admin documentation')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /copy link/i })).not.toBeInTheDocument();
  });

  it('opens navigation only from the rail and keeps navigation controls off tap-scale feedback', () => {
    renderWiki();

    const rail = screen.getByRole('button', { name: 'Open wiki navigation' });
    fireEvent.mouseEnter(rail);
    fireEvent.focus(rail);
    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();
    expect(rail).toHaveAttribute('data-no-press', 'true');

    const nav = openWikiNavigation();
    expect(screen.getByRole('searchbox', { name: 'Search wiki' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Hide wiki navigation' })).not.toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /Product Overview/i })).toHaveAttribute('data-no-press', 'true');
    expect(within(nav).getByRole('button', { name: /Start of section/i })).toHaveAttribute('data-no-press', 'true');
  });

  it('filters local wiki content and shows the empty state for unmatched searches', async () => {
    renderWiki();
    openWikiNavigation();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'RevenueCat Config' },
    });

    await waitFor(() => expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument());
    const nav = screen.getByLabelText('Wiki sections');
    expect(within(nav).getByText('Billing')).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /Provider Split/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /RevenueCat Config/i })).toHaveAttribute('aria-current', 'location');
    expect(within(nav).queryByText('Product Overview')).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'not-a-real-wiki-topic' },
    });

    expect(screen.getAllByText('No wiki sections match that search yet.').length).toBeGreaterThan(0);
  });

  it('scrolls to sections from navigation, updates the hash, and collapses the panel', async () => {
    renderWiki();
    openWikiNavigation();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search wiki' }), {
      target: { value: 'BMR formula' },
    });

    await waitFor(() => expect(screen.getByRole('button', { name: /BMR Formula/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /BMR Formula/i }));

    expect(window.location.hash).toBe('#bmr-formula');
    expect(window.HTMLElement.prototype.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));
    expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open wiki navigation' })).toBeInTheDocument();
  });

  it('keeps navigation open while its own results scroll and closes on vertical content scroll intent', async () => {
    renderWiki();
    const nav = openWikiNavigation();

    fireEvent.wheel(nav, { deltaX: 0, deltaY: 32 });
    expect(screen.getByLabelText('Wiki sections')).toBeInTheDocument();

    fireEvent.wheel(screen.getByLabelText('Wiki content'), { deltaX: 0, deltaY: 24 });
    await waitFor(() => expect(screen.queryByLabelText('Wiki sections')).not.toBeInTheDocument());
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
