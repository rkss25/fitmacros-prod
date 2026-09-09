import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';

const mockSession = {
  user: { uid: 'user_123', displayName: 'Fit User' },
  profile: null,
};

const getUserProfileMock = vi.fn(() => Promise.resolve(mockSession.profile));
const observePremiumEntitlementMock = vi.fn((_uid, onNext) => {
  onNext(null);
  return () => {};
});
const observeAuthStateMock = vi.fn((callback) => {
  callback(mockSession.user);
  return () => {};
});

vi.mock('../lib/firebase/auth', () => ({
  isCurrentEmailSignInLink: vi.fn(() => false),
  getPendingEmailLinkEmail: vi.fn(() => ''),
  sendEmailSignInLink: vi.fn(() => Promise.resolve()),
  completeEmailLinkSignIn: vi.fn(() => Promise.resolve(null)),
  completePendingEmailLinkSignIn: vi.fn(() => Promise.resolve(null)),
  getPreferredGoogleSignInMethod: vi.fn(() => 'popup'),
  observeAuthState: observeAuthStateMock,
  resolveGoogleRedirectSignInResult: vi.fn(() => Promise.resolve(null)),
  signInWithGoogle: vi.fn(),
  signInWithFacebook: vi.fn(),
  signOutUser: vi.fn(),
}));

vi.mock('../lib/firebase/profileRepo', () => ({
  ensureUserProfile: vi.fn(() => Promise.resolve()),
  ensureUserProfileBootstrap: vi.fn(() => Promise.resolve({ wasCreated: false })),
  getUserProfile: getUserProfileMock,
  saveUserProfile: vi.fn(),
  setUserOnboardingCompleted: vi.fn(),
}));

vi.mock('../lib/firebase/billingRepo', () => ({
  getPremiumEntitlement: vi.fn(() => Promise.resolve(null)),
  observePremiumEntitlement: observePremiumEntitlementMock,
}));

vi.mock('../lib/firebase/targetRepo', () => ({
  getActiveTarget: vi.fn(() => Promise.resolve(null)),
  saveMacroTarget: vi.fn(),
}));

vi.mock('../lib/firebase/templateRepo', () => ({
  listTemplates: vi.fn(() => Promise.resolve([])),
  createTemplate: vi.fn(),
  updateTemplate: vi.fn(),
  deleteTemplate: vi.fn(),
}));

vi.mock('../lib/firebase/dailyLogRepo', () => ({
  getDaySummary: vi.fn(() => Promise.resolve(null)),
  listDayEntries: vi.fn(() => Promise.resolve([])),
  logEntryFromTemplate: vi.fn(),
  logCustomDayEntry: vi.fn(),
  deleteDayEntry: vi.fn(),
  listDailySummaries: vi.fn(() => Promise.resolve([])),
  listDailySummariesPage: vi.fn(() => Promise.resolve({
    days: [],
    hasMore: false,
    nextCursor: null,
    pageSize: 14,
  })),
  upsertDayAdjustment: vi.fn(),
}));

vi.mock('../lib/network/networkErrors', () => ({
  getUserFacingNetworkMessage: vi.fn((_error, fallback) => fallback),
}));


vi.mock('../lib/firebase/sessionController', () => ({
  FIREBASE_SESSION_STATUS: {
    starting: 'starting',
    authReady: 'auth-ready',
    firestoreReady: 'firestore-ready',
    degraded: 'degraded',
    recovering: 'recovering',
    offline: 'offline',
  },
  ensureFirebaseSession: vi.fn(() => Promise.resolve({ status: 'firestore-ready', reasonCode: 'session_ready' })),
  getFirebaseSessionState: vi.fn(() => ({ status: 'firestore-ready', uid: 'user_123', reasonCode: 'session_ready' })),
  markFirebaseAuthReady: vi.fn(),
  markFirebaseSessionDegraded: vi.fn(),
  markFirebaseSessionStarting: vi.fn(),
  requestFirebaseSessionRecovery: vi.fn(() => Promise.resolve({ status: 'firestore-ready', reasonCode: 'session_ready' })),
  resetFirebaseSessionControllerForTests: vi.fn(),
  startFirebaseSessionController: vi.fn(() => () => {}),
  stopFirebaseSessionController: vi.fn(),
  subscribeFirebaseSession: vi.fn((listener) => {
    if (typeof listener === 'function') {
      listener({ status: 'firestore-ready', uid: 'user_123', reasonCode: 'session_ready' });
    }
    return () => {};
  }),
  firebaseSessionControllerConfig: {},
}));

vi.mock('../lib/observability/analytics', () => ({
  clearAnalyticsUserContext: vi.fn(),
  setAnalyticsUserContext: vi.fn(),
  trackEvent: vi.fn(),
}));

vi.mock('../lib/observability/errorReporter', () => ({
  reportError: vi.fn(),
}));

vi.mock('../lib/observability/eventCatalog', () => ({
  analyticsEvents: new Proxy({}, { get: (_target, key) => String(key) }),
}));

vi.mock('../lib/observability/operationalReadiness', () => ({
  captureOperationalReadiness: vi.fn(),
}));

vi.mock('../lib/observability/releaseReadiness', () => ({
  captureReleaseReadinessSnapshot: vi.fn(),
}));

vi.mock('../lib/observability/startupDiagnostics', () => ({
  captureStartupDiagnostics: vi.fn(),
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, updater) => set(updater),
}));

vi.mock('../components/layout/AppShell', () => ({
  default: () => React.createElement('div', null, 'App shell ready'),
}));

vi.mock('../features/profile/OnboardingFlowScreen', () => ({
  default: () => React.createElement('div', null, 'Onboarding flow ready'),
}));

vi.mock('../components/ui/CenteredLoader', () => ({
  default: () => React.createElement('div', null, 'Loading app'),
}));

vi.mock('../components/ui/GlobalFeedbackLayer', () => ({
  default: () => null,
}));

vi.mock('../components/consent/ConsentBanner', () => ({
  default: () => null,
}));

vi.mock('../components/system/NetworkStatusBanner', () => ({
  default: () => null,
}));

vi.mock('../components/layout/PublicChrome', () => ({
  default: ({ children }) => React.createElement('div', null, children),
}));

vi.mock('../features/auth/LoginScreen', () => ({
  default: () => React.createElement('div', null, 'Login screen ready'),
}));

vi.mock('../features/legal/TermsScreen', () => ({
  default: () => React.createElement('div', null, 'Terms screen'),
}));

vi.mock('../features/legal/PrivacyScreen', () => ({
  default: () => React.createElement('div', null, 'Privacy screen'),
}));

vi.mock('../features/public/InfoPageScreen', () => ({
  default: () => React.createElement('div', null, 'Public info screen'),
}));

const { default: App } = await import('../legacy-app/App.jsx');
const { useAuthStore } = await import('./authStore');
const { useProfileStore } = await import('./profileStore');
const { useTargetStore } = await import('./targetStore');
const { useTemplateStore } = await import('./templateStore');
const { useDailyLogStore } = await import('./dailyLogStore');
const { useBillingStore } = await import('./billingStore');
const { useUiStore } = await import('./uiStore');
const { useBrainMemoryStore } = await import('./brainMemoryStore');

function resetAllStores() {
  useAuthStore.setState({ user: null, authLoading: true, authReady: false, authError: '' });
  useProfileStore.setState({ profile: null, profileLoading: false, profileSaving: false, profileError: '' });
  useTargetStore.setState({ activeTarget: null, targetLoading: false, targetSaving: false, targetError: '' });
  useTemplateStore.setState({ templates: [], templatesLoading: false, templateSaving: false, templateDeleting: false, templateError: '' });
  useDailyLogStore.getState().clearDailyLog();
  useBillingStore.getState().resetBilling();
  useBrainMemoryStore.getState().clearBrainMemory();
  useUiStore.getState().resetUi();
}

describe('onboardingGate.integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
    localStorage.clear();
    resetAllStores();
    window.history.replaceState({}, '', '/today');
  });

  afterEach(() => {
    cleanup();
  });

  it('shows onboarding instead of the app shell when the signed-in user has not completed setup', async () => {
    mockSession.profile = {
      onboardingCompleted: false,
      profile: { displayName: 'Fit User' },
      autoLog: {},
    };

    render(React.createElement(App));

    expect(await screen.findByText('Onboarding flow ready')).toBeInTheDocument();
    expect(screen.queryByText('App shell ready')).not.toBeInTheDocument();
  });

  it('prevents deep-link bypass before onboarding completion, then allows access after completion', async () => {
    window.history.replaceState({}, '', '/history');

    mockSession.profile = {
      onboardingCompleted: false,
      profile: { displayName: 'Fit User' },
      autoLog: {},
    };

    const view = render(React.createElement(App));

    expect(await screen.findByText('Onboarding flow ready')).toBeInTheDocument();
    expect(screen.queryByText('App shell ready')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/onboarding');

    mockSession.profile = {
      onboardingCompleted: true,
      profile: { displayName: 'Fit User' },
      autoLog: {},
    };

    await act(async () => {
      useProfileStore.getState().setProfileLocal(mockSession.profile);
    });

    view.rerender(React.createElement(App));

    await waitFor(
      () => {
        expect(screen.getByText('App shell ready')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
    expect(screen.queryByText('Onboarding flow ready')).not.toBeInTheDocument();
  }, 15000);
});
