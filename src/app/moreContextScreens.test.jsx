import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../components/layout/PublicBackButton', () => ({
  default: () => <button type="button">Back</button>,
}));

vi.mock('../features/public/InfoPageScreen', () => ({
  default: ({ page }) => <main>{page.title}</main>,
}));

vi.mock('../features/more/PwaInstallHelpScreen', () => ({
  default: () => <main>Install App</main>,
}));

vi.mock('../features/account/DeleteAccountScreen', () => ({
  default: () => <main>Delete Account</main>,
}));

vi.mock('../features/legal/PrivacyScreen', () => ({
  default: () => <main>Privacy Policy</main>,
}));

vi.mock('../features/legal/TermsScreen', () => ({
  default: () => <main>Terms of Service</main>,
}));

vi.mock('../features/public/publicContentRuntime', () => ({
  getPublicInfoPage: (pageKey) => ({ title: `Info page: ${pageKey}` }),
}));

import { renderMoreContextScreen } from './moreContextScreens';

afterEach(() => {
  cleanup();
});

describe('renderMoreContextScreen', () => {
  function renderScreen(moreContextScreen) {
    return render(
      <>
        {renderMoreContextScreen({
          moreContextScreen,
          openMoreContextScreen: vi.fn(),
          resetMoreContextScreen: vi.fn(),
          setActiveTab: vi.fn(),
        })}
      </>
    );
  }

  it.each([
    'home',
    'about',
    'features',
    'pricing',
    'articles',
    'roadmap',
    'careers',
    'article:some-slug',
  ])('returns null for blocked marketing screen %s', (screenKey) => {
    const { container } = renderScreen(screenKey);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders contact as an allowed More context screen', () => {
    renderScreen('contact');

    expect(screen.getByText('Info page: contact')).toBeInTheDocument();
  });

  it('renders terms as an allowed More context screen', () => {
    renderScreen('terms');

    expect(screen.getByText('Terms of Service')).toBeInTheDocument();
  });

  it('renders delete-account as an allowed More context screen', () => {
    renderScreen('delete-account');

    expect(screen.getByText('Delete Account')).toBeInTheDocument();
  });

  it('renders install-app as an allowed More context screen', () => {
    renderScreen('install-app');

    expect(screen.getByText('Install App')).toBeInTheDocument();
  });
});
