import React from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockCloseMoreOverlay = vi.fn();
const mockSetActiveTab = vi.fn();
const mockOpenMoreContextScreen = vi.fn();
const mockSetAccent = vi.fn();
const mockSetTheme = vi.fn();
const mockOpenPremiumPrompt = vi.fn();
const mockRecordPwaInstallSurfaceShown = vi.fn();

let mockFeatureAllowed = false;
let mockIsAdmin = false;
let mockMoreOverlayOpen = true;

function MockIcon(props) {
  return <svg aria-hidden="true" {...props} />;
}

vi.mock('../../components/ui/appIcons', () => ({
  appIcons: {
    more: {
      premium: MockIcon,
      admin: MockIcon,
      wiki: MockIcon,
      simulator: MockIcon,
      home: MockIcon,
      about: MockIcon,
      features: MockIcon,
      pricing: MockIcon,
      articles: MockIcon,
      roadmap: MockIcon,
      careers: MockIcon,
      install: MockIcon,
      support: MockIcon,
      troubleshooting: MockIcon,
      faq: MockIcon,
      status: MockIcon,
      contact: MockIcon,
      feedback: MockIcon,
      terms: MockIcon,
      privacy: MockIcon,
      cookies: MockIcon,
      accountDelete: MockIcon,
      deleteAccount: MockIcon,
      theme: MockIcon,
      accent: MockIcon,
      signOut: MockIcon,
      themeSystem: MockIcon,
      themeDark: MockIcon,
      themeLight: MockIcon,
    },
  },
}));

vi.mock('../../components/consent/ConsentPreferencesSheet', () => ({
  default: () => null,
}));

vi.mock('../../components/ui/overlays/DialogOverlay', () => ({
  default: ({ open, children, className, rootStyle, panelClassName, panelStyle, panelRef }) => (open ? (
    <div data-testid="more-overlay" className={className} style={rootStyle}>
      <aside data-testid="more-panel" ref={panelRef} className={panelClassName} style={panelStyle}>
        {children}
      </aside>
    </div>
  ) : null),
}));

vi.mock('../../components/ui/ScrollDownIndicator', () => ({
  default: () => null,
}));

vi.mock('../../components/ui/UserAvatar', () => ({
  default: () => <div data-testid="user-avatar" />,
}));

vi.mock('../../components/premium/PremiumLockBadge', () => ({
  default: () => <span>Locked</span>,
}));

vi.mock('../../components/premium/usePremiumPrompt', () => ({
  default: () => ({ openPremiumPrompt: mockOpenPremiumPrompt }),
}));

vi.mock('../../lib/hooks/usePwaInstallPrompt', () => ({
  default: () => ({ recordSurfaceShown: mockRecordPwaInstallSurfaceShown }),
}));

vi.mock('../../lib/firebase/onboardingRepo', () => ({
  getInitialOnboardingRecord: vi.fn(async () => null),
}));

vi.mock('../../lib/firebase/profilePhotoRepo', () => ({
  getProfilePhotoDownloadUrl: vi.fn(async () => ''),
}));

vi.mock('../../lib/observability/errorReporter', () => ({
  reportError: vi.fn(),
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: (selector) => selector({
    user: { uid: 'user-1', email: 'user@example.com' },
    logout: vi.fn(async () => undefined),
  }),
}));

vi.mock('../../stores/authStore.selectors', () => ({
  useIsAdmin: () => mockIsAdmin,
}));

vi.mock('../../stores/billingStore.selectors', () => ({
  useFeatureAllowed: () => mockFeatureAllowed,
}));

vi.mock('../../stores/profileStore.selectors', () => ({
  useProfileRecord: () => ({ profile: { displayName: 'Ronel' } }),
  useSavedProfile: () => ({ displayName: 'Ronel', sex: 'male' }),
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useAccent: () => 'green',
  useCloseMoreOverlayAction: () => mockCloseMoreOverlay,
  useMoreOverlayOpen: () => mockMoreOverlayOpen,
  useOpenMoreContextScreenAction: () => mockOpenMoreContextScreen,
  useSetAccentAction: () => mockSetAccent,
  useSetActiveTabAction: () => mockSetActiveTab,
  useSetThemeAction: () => mockSetTheme,
  useTheme: () => 'dark',
}));

import MoreOverlay from './MoreOverlay';

beforeEach(() => {
  vi.clearAllMocks();
  mockFeatureAllowed = false;
  mockIsAdmin = false;
  mockMoreOverlayOpen = true;

  window.requestAnimationFrame = vi.fn((callback) => {
    callback();
    return 1;
  });
  window.cancelAnimationFrame = vi.fn();
  Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true, writable: true });
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true, writable: true });
  window.getComputedStyle = vi.fn(() => ({
    getPropertyValue: () => '28',
    columnGap: '8px',
    gap: '8px',
  }));
  Element.prototype.scrollTo = vi.fn();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

describe('MoreOverlay premium visibility', () => {
  it('keeps Go Premium visible when Premium features are locked', () => {
    mockFeatureAllowed = false;

    render(<MoreOverlay />);

    const appSection = screen.getByLabelText('APP');

    expect(within(appSection).getByText('Simulator')).toBeInTheDocument();
    expect(within(appSection).getByText('Go Premium')).toBeInTheDocument();
    expect(screen.queryByText('View Plans')).not.toBeInTheDocument();
    expect(screen.getByText('Locked')).toBeInTheDocument();
  });

  it('keeps Go Premium visible when Premium features are unlocked', () => {
    mockFeatureAllowed = true;

    render(<MoreOverlay />);

    const appSection = screen.getByLabelText('APP');

    expect(within(appSection).getByText('Go Premium')).toBeInTheDocument();
    expect(screen.queryByText('View Plans')).not.toBeInTheDocument();
    expect(screen.queryByText('Locked')).not.toBeInTheDocument();
  });

  it('routes Go Premium to the Premium tab instead of hiding it behind simulator state', () => {
    mockFeatureAllowed = true;

    render(<MoreOverlay />);

    fireEvent.click(screen.getByText('Go Premium'));

    expect(mockCloseMoreOverlay).toHaveBeenCalled();
    expect(mockSetActiveTab).toHaveBeenCalledWith('premium');
  });
});

describe('MoreOverlay layout behavior', () => {
  it('keeps the panel hidden from motion until the More trigger has measured layout', () => {
    render(<MoreOverlay />);

    const panel = screen.getByTestId('more-panel');
    expect(panel.className).toContain('panelMeasuring');
    expect(panel.className).not.toContain('fm-menu-panel-entering');
  });

  it('positions the panel from the measured More trigger and keeps it above the bottom nav', () => {
    const trigger = document.createElement('button');
    trigger.setAttribute('data-more-overlay-trigger', 'true');
    trigger.getBoundingClientRect = vi.fn(() => ({
      top: 12,
      right: 52,
      bottom: 50,
      left: 14,
      width: 38,
      height: 38,
      x: 14,
      y: 12,
      toJSON: () => {},
    }));
    document.body.appendChild(trigger);

    const bottomNav = document.createElement('nav');
    bottomNav.setAttribute('aria-label', 'Main navigation');
    bottomNav.getBoundingClientRect = vi.fn(() => ({
      top: 720,
      right: 390,
      bottom: 800,
      left: 0,
      width: 390,
      height: 80,
      x: 0,
      y: 720,
      toJSON: () => {},
    }));
    document.body.appendChild(bottomNav);

    render(<MoreOverlay />);

    const overlay = screen.getByTestId('more-overlay');
    const panel = screen.getByTestId('more-panel');

    expect(overlay.style.getPropertyValue('--more-overlay-top')).toBe('62px');
    expect(overlay.style.getPropertyValue('--more-overlay-left')).toBe('14px');
    expect(overlay.style.getPropertyValue('--more-overlay-max-height')).toBe('646px');
    expect(overlay.style.getPropertyValue('--more-overlay-origin-x')).toBe('19px');
    expect(panel.className).not.toContain('panelMeasuring');
    expect(panel.className).toContain('fm-menu-panel-entering');
    expect(panel.className).toContain('fm-menu-panel-plain');
    expect(panel.style.getPropertyValue('--fm-menu-panel-enter-y')).toBe('0px');
    expect(panel.style.getPropertyValue('--fm-menu-panel-exit-y')).toBe('0px');
    expect(Element.prototype.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
  });

  it('starts drag-close exit motion from the released menu position', () => {
    const trigger = document.createElement('button');
    trigger.setAttribute('data-more-overlay-trigger', 'true');
    trigger.getBoundingClientRect = vi.fn(() => ({
      top: 12,
      right: 52,
      bottom: 50,
      left: 14,
      width: 38,
      height: 38,
      x: 14,
      y: 12,
      toJSON: () => {},
    }));
    document.body.appendChild(trigger);

    const { rerender } = render(<MoreOverlay />);

    const handle = screen.getByLabelText('Drag left to close more menu');
    fireEvent.pointerDown(handle, { pointerId: 1, pointerType: 'touch', clientX: 200, clientY: 80 });
    fireEvent.pointerMove(handle, { pointerId: 1, pointerType: 'touch', clientX: 70, clientY: 80 });
    fireEvent.pointerUp(handle, { pointerId: 1, pointerType: 'touch', clientX: 70, clientY: 80 });

    mockMoreOverlayOpen = false;
    rerender(<MoreOverlay />);

    const panel = screen.getByTestId('more-panel');
    expect(panel.className).toContain('fm-menu-panel-exiting');
    expect(panel.className).toContain('fm-menu-panel-plain');
    expect(panel.style.getPropertyValue('--fm-menu-panel-transform-prefix')).toBe('translateX(-130px)');
  });

});

describe('MoreOverlay authenticated access sections', () => {
  it('does not render the authenticated COMPANY section or marketing rows', () => {
    render(<MoreOverlay />);

    expect(screen.queryByText('COMPANY')).not.toBeInTheDocument();
    expect(screen.queryByText('Home')).not.toBeInTheDocument();
    expect(screen.queryByText('About')).not.toBeInTheDocument();
    expect(screen.queryByText('Features')).not.toBeInTheDocument();
    expect(screen.queryByText('Pricing')).not.toBeInTheDocument();
    expect(screen.queryByText('Articles')).not.toBeInTheDocument();
    expect(screen.queryByText('Roadmap')).not.toBeInTheDocument();
    expect(screen.queryByText('Careers')).not.toBeInTheDocument();
  });

  it('hides admin-only app rows for non-admin users', () => {
    mockIsAdmin = false;

    render(<MoreOverlay />);

    expect(screen.queryByText('Admin')).not.toBeInTheDocument();
    expect(screen.queryByText('Wiki')).not.toBeInTheDocument();
  });

  it('shows the admin and wiki app rows for admin users', () => {
    mockIsAdmin = true;

    render(<MoreOverlay />);

    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('Wiki')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Wiki'));

    expect(mockCloseMoreOverlay).toHaveBeenCalled();
    expect(mockSetActiveTab).toHaveBeenCalledWith('wiki');
  });

  it('keeps app, support, contact, legal, account, and settings rows available', () => {
    render(<MoreOverlay />);

    expect(screen.getByText('APP')).toBeInTheDocument();
    expect(screen.getByText('Simulator')).toBeInTheDocument();
    expect(screen.getByText('HELP & SUPPORT')).toBeInTheDocument();
    expect(screen.getByText('Install App')).toBeInTheDocument();
    expect(screen.getByText('Support Center')).toBeInTheDocument();
    expect(screen.getByText('Troubleshooting')).toBeInTheDocument();
    expect(screen.getByText('FAQ')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('CONTACT')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
    expect(screen.getByText('Feedback')).toBeInTheDocument();
    expect(screen.getByText('LEGAL & ACCOUNT')).toBeInTheDocument();
    expect(screen.getByText('Terms of Service')).toBeInTheDocument();
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Cookie Preferences')).toBeInTheDocument();
    expect(screen.getByText('Delete Account')).toBeInTheDocument();
    expect(screen.getByText('SETTINGS')).toBeInTheDocument();
    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(screen.getByText('Accent')).toBeInTheDocument();
    expect(screen.getByText('Sign out')).toBeInTheDocument();
  });
});
