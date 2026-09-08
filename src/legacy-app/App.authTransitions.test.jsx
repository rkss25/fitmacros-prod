import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const loginUser = { uid: 'user_123', displayName: 'Fit User' };
const mockSession = {
  user: null,
  profile: null,
};
let authStateCallback = null;

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((nextResolve, nextReject) => {
    resolve = nextResolve;
    reject = nextReject;
  });
  return { promise, resolve, reject };
}

const signInWithGoogleMock = vi.fn();
const ensureUserProfileBootstrapMock = vi.fn(() => Promise.resolve({
  profile: mockSession.profile,
  wasCreated: false,
}));
const getUserProfileMock = vi.fn(() => Promise.resolve(mockSession.profile));
const observePremiumEntitlementMock = vi.fn((_uid, onNext) => {
  onNext(null);
  return () => {};
});
const observeAuthStateMock = vi.fn((callback) => {
  authStateCallback = callback;
  callback(mockSession.user);
  return () => {};
});

vi.mock('../lib/firebase/auth', () => ({
  completeEmailLinkSignIn: vi.fn(),
  completePendingEmailLinkSignIn: vi.fn(() => Promise.resolve(null)),
  getPendingEmailLinkEmail: vi.fn(() => ''),
  getPreferredGoogleSignInMethod: vi.fn(() => 'popup'),
  isCurrentEmailSignInLink: vi.fn(() => false),
  observeAuthState: observeAuthStateMock,
  resolveGoogleRedirectSignInResult: vi.fn(() => Promise.resolve(null)),
  sendEmailSignInLink: vi.fn(),
  signInWithFacebook: vi.fn(),
  signInWithGoogle: signInWithGoogleMock,
  signOutUser: vi.fn(),
}));

vi.mock('../lib/firebase/profileRepo', () => ({
  ensureUserProfile: vi.fn(() => Promise.resolve()),
  ensureUserProfileBootstrap: ensureUserProfileBootstrapMock,
  getUserProfile: getUserProfileMock,
  saveUserProfile: vi.fn(),
  setUserOnboardingCompleted: vi.fn(),
}));

vi.mock('../features/account/lib/accountDeletionApi', () => ({
  getAccountDeletionStatus: vi.fn(() => Promise.resolve({ ok: true, status: 'none' })),
  restoreAccountDeletion: vi.fn(() => Promise.resolve({ ok: true })),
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

vi.mock('../lib/firebase/brainMemoryRepo', () => ({
  loadPersistedBrainMemory: vi.fn(() => Promise.resolve(null)),
  savePersistedBrainMemory: vi.fn((_uid, snapshot) => Promise.resolve(snapshot)),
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

vi.mock('../features/admin/AdminScreen', () => ({
  default: () => React.createElement('div', null, 'Admin screen ready'),
}));

vi.mock('../components/ui/CenteredLoader', () => ({
  default: ({ message, messages }) => React.createElement(
    'div',
    { role: 'status', 'data-testid': 'centered-loader' },
    message || messages?.[0] || ''
  ),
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
  default: ({ loading, onLogin }) => React.createElement(
    'button',
    { type: 'button', disabled: loading, onClick: onLogin },
    loading ? 'Connecting…' : 'Continue with Google'
  ),
}));

vi.mock('../features/public/LandingScreen', () => ({
  default: ({ onNavigateToLogin }) => React.createElement(
    'button',
    { type: 'button', onClick: onNavigateToLogin },
    'Go to login'
  ),
}));

vi.mock('../features/legal/TermsScreen', () => ({
  default: () => React.createElement('div', null, 'Terms screen'),
}));

vi.mock('../features/legal/PrivacyScreen', () => ({
  default: () => React.createElement('div', null, 'Privacy screen'),
}));

vi.mock('../features/public/FeaturesScreen', () => ({
  default: () => React.createElement('div', null, 'Features screen'),
}));

vi.mock('../features/public/PricingScreen', () => ({
  default: () => React.createElement('div', null, 'Pricing screen'),
}));

vi.mock('../features/public/ArticlesScreen', () => ({
  default: () => React.createElement('div', null, 'Articles screen'),
}));

vi.mock('../features/public/ArticleDetailScreen', () => ({
  default: () => React.createElement('div', null, 'Article detail screen'),
}));

vi.mock('../features/public/RoadmapScreen', () => ({
  default: () => React.createElement('div', null, 'Roadmap screen'),
}));

vi.mock('../features/public/AboutScreen', () => ({
  default: () => React.createElement('div', null, 'About screen'),
}));

vi.mock('../features/public/InfoPageScreen', () => ({
  default: () => React.createElement('div', null, 'Public info screen'),
}));

vi.mock('../features/public/publicContentRuntime', () => ({
  getPublicInfoPage: vi.fn(() => null),
}));

const { default: App } = await import('./App.jsx');
const { useAuthStore } = await import('../stores/authStore');
const { useProfileStore } = await import('../stores/profileStore');
const { useTargetStore } = await import('../stores/targetStore');
const { useTemplateStore } = await import('../stores/templateStore');
const { useDailyLogStore } = await import('../stores/dailyLogStore');
const { useBillingStore } = await import('../stores/billingStore');
const { useUiStore } = await import('../stores/uiStore');
const { useBrainMemoryStore } = await import('../stores/brainMemoryStore');

function resetAllStores() {
  useAuthStore.setState({
    user: null,
    authLoading: true,
    authReady: false,
    authError: '',
    googleLoginInProgress: false,
    facebookLoginInProgress: false,
    emailLinkStatus: 'idle',
    emailLinkEmail: '',
    emailLinkRetryAfterSeconds: 0,
    authProviderInProgress: '',
    authLastProvider: '',
    authLoginHandoffActive: false,
    adminClaims: { admin: false, adminRole: '', adminScopes: {} },
    adminClaimsStatus: 'idle',
    authBootstrapProfile: null,
    authBootstrapWasCreated: false,
    authBootstrapStatus: 'idle',
  });
  useProfileStore.setState({
    profile: null,
    profileLoading: false,
    profileSaving: false,
    profileError: '',
    profileLoadStatus: 'idle',
  });
  useTargetStore.setState({ activeTarget: null, targetLoading: false, targetSaving: false, targetError: '', targetLoadStatus: 'idle' });
  useTemplateStore.setState({ templates: [], templatesLoading: false, templateSaving: false, templateDeleting: false, templateError: '' });
  useDailyLogStore.getState().clearDailyLog();
  useBillingStore.getState().resetBilling();
  useBrainMemoryStore.getState().clearBrainMemory();
  useUiStore.getState().resetUi();
}

describe('App auth loading and onboarding routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
    window.localStorage.clear();
    mockSession.user = null;
    mockSession.profile = null;
    authStateCallback = null;
    resetAllStores();
    window.history.replaceState({}, '', '/login');
    ensureUserProfileBootstrapMock.mockImplementation(() => Promise.resolve({
      profile: mockSession.profile,
      wasCreated: false,
    }));
    getUserProfileMock.mockImplementation(() => Promise.resolve(mockSession.profile));
    signInWithGoogleMock.mockImplementation(() => Promise.resolve(null));
  });

  afterEach(() => {
    cleanup();
  });

  it('renders onboarding directly when refreshing after an incomplete profile is confirmed', async () => {
    const incompleteProfile = {
      uid: loginUser.uid,
      onboardingCompleted: false,
      profile: { displayName: 'Fit User' },
      autoLog: {},
    };

    window.history.replaceState({}, '', '/onboarding');
    mockSession.user = loginUser;
    mockSession.profile = incompleteProfile;

    render(React.createElement(App));

    expect(await screen.findByText('Onboarding flow ready')).toBeInTheDocument();
    expect(screen.queryByText('Preparing onboarding...')).not.toBeInTheDocument();
  });

  it('renders the app shell for onboarded users while app data refreshes', async () => {
    const completeProfile = {
      uid: loginUser.uid,
      onboardingCompleted: true,
      profile: { displayName: 'Fit User' },
      autoLog: {},
    };
    const profileReadDeferred = createDeferred();

    window.history.replaceState({}, '', '/today');
    mockSession.user = loginUser;
    mockSession.profile = completeProfile;
    getUserProfileMock.mockImplementation(() => profileReadDeferred.promise);

    render(React.createElement(App));

    expect(await screen.findByText('App shell ready')).toBeInTheDocument();
    expect(screen.queryByText('Preparing fitmacros...')).not.toBeInTheDocument();
    expect(screen.queryByText('Preparing onboarding...')).not.toBeInTheDocument();
    expect(screen.queryByText('Onboarding flow ready')).not.toBeInTheDocument();

    await act(async () => {
      profileReadDeferred.resolve(completeProfile);
      await Promise.resolve();
    });

    expect(screen.getByText('App shell ready')).toBeInTheDocument();
  });

  it('does not infer onboarding from an unknown profile during completed-user startup', async () => {
    const completeProfile = {
      uid: loginUser.uid,
      onboardingCompleted: true,
      profile: { displayName: 'Fit User' },
      autoLog: {},
    };
    const profileReadDeferred = createDeferred();

    window.history.replaceState({}, '', '/today');
    mockSession.user = loginUser;
    mockSession.profile = completeProfile;
    getUserProfileMock.mockImplementation(() => profileReadDeferred.promise);

    render(React.createElement(App));

    await waitFor(() => {
      expect(screen.queryByText('Onboarding flow ready')).not.toBeInTheDocument();
    });

    await act(async () => {
      profileReadDeferred.resolve(completeProfile);
      await Promise.resolve();
    });

    expect(await screen.findByText('App shell ready')).toBeInTheDocument();
  });



  it('renders the authenticated shell instead of staying on the startup loader when profile reads fail after auth', async () => {
    const readError = Object.assign(new Error('Missing or insufficient permissions.'), {
      code: 'permission-denied',
    });

    window.history.replaceState({}, '', '/today');
    mockSession.user = loginUser;
    mockSession.profile = null;
    ensureUserProfileBootstrapMock.mockRejectedValue(readError);
    getUserProfileMock.mockRejectedValue(readError);

    render(React.createElement(App));

    expect(await screen.findByText('App shell ready')).toBeInTheDocument();
    expect(screen.queryByTestId('centered-loader')).not.toBeInTheDocument();
    expect(screen.queryByText('Onboarding flow ready')).not.toBeInTheDocument();
  });

  it('uses the branded text-free loader during the real Google popup handoff', async () => {
    const googleDeferred = createDeferred();
    const bootstrapDeferred = createDeferred();
    const completeProfile = {
      uid: loginUser.uid,
      onboardingCompleted: true,
      profile: { displayName: 'Fit User' },
      autoLog: {},
    };

    signInWithGoogleMock.mockImplementation(() => googleDeferred.promise);
    ensureUserProfileBootstrapMock.mockImplementation(() => bootstrapDeferred.promise);

    render(React.createElement(App));
    fireEvent.click(await screen.findByText('Continue with Google'));

    await act(async () => {
      mockSession.user = loginUser;
      authStateCallback?.(loginUser);
      googleDeferred.resolve({ mode: 'popup', user: loginUser });
      await Promise.resolve();
    });

    expect(await screen.findByTestId('centered-loader')).toBeInTheDocument();
    expect(screen.queryByText('Signing you in...')).not.toBeInTheDocument();

    await act(async () => {
      bootstrapDeferred.resolve({ profile: completeProfile, wasCreated: false });
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.queryByText('Signing you in...')).not.toBeInTheDocument();
    });
  });
});
