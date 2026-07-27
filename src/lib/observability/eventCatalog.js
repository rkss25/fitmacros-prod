export const analyticsEvents = {
  appOpened: 'app_opened',
  appBootstrapped: 'app_bootstrapped',
  pageViewed: 'page_view',
  landingViewed: 'landing_view',
  featuresViewed: 'features_viewed',
  pricingViewed: 'pricing_viewed',
  publicCtaClicked: 'public_cta_clicked',
  pricingCtaClicked: 'pricing_cta_clicked',
  signupEntryClicked: 'signup_entry_clicked',
  loginViewed: 'login_viewed',
  dashboardViewed: 'dashboard_viewed',
  quickLogOpened: 'quick_log_opened',
  moreOpened: 'more_opened',
  templatesViewed: 'templates_viewed',
  profileViewed: 'profile_viewed',
  notificationsViewed: 'notifications_viewed',
  projectionSimulatorOpened: 'projection_simulator_opened',
  authInitialized: 'auth_initialized',
  loginStarted: 'login_started',
  loginSucceeded: 'login_succeeded',
  loginFailed: 'login_failed',
  signupCompleted: 'signup_completed',
  logoutStarted: 'logout_started',
  logoutSucceeded: 'logout_succeeded',
  logoutFailed: 'logout_failed',
  profileLoaded: 'profile_loaded',
  profileSaved: 'profile_saved',
  profileSaveFailed: 'profile_save_failed',
  onboardingCompleted: 'onboarding_completed',
  onboardingCompletionFailed: 'onboarding_completion_failed',
  targetLoaded: 'target_loaded',
  targetSaved: 'target_saved',
  targetSaveFailed: 'target_save_failed',
  templatesLoaded: 'templates_loaded',
  templateCreated: 'template_created',
  templateCreateFailed: 'template_create_failed',
  templateUpdated: 'template_updated',
  templateUpdateFailed: 'template_update_failed',
  templateDeleted: 'template_deleted',
  templateDeleteFailed: 'template_delete_failed',
  templateUsed: 'template_used',
  firstMacroLogged: 'first_macro_logged',
  quickAddUsed: 'quick_add_used',
  dailyLogCompleted: 'daily_log_completed',
  streakProgressed: 'streak_progressed',
  foodLogCreated: 'food_log_created',
  foodLogCreateFailed: 'food_log_create_failed',
  foodLogDeleted: 'food_log_deleted',
  foodLogDeleteFailed: 'food_log_delete_failed',
  historyViewed: 'history_viewed',
  historyLoaded: 'history_loaded',
  historyLoadFailed: 'history_load_failed',
  insightsOpened: 'insights_opened',
  premiumViewed: 'premium_viewed',
  premiumStateChanged: 'premium_state_changed',
  premiumGateViewed: 'paywall_opened',
  premiumUpgradeClicked: 'premium_upgrade_clicked',
  checkoutStarted: 'checkout_started',
  purchaseCompleted: 'purchase_completed',
  billingPortalOpened: 'billing_portal_opened',
  releaseHealthSnapshotCaptured: 'release_health_snapshot_captured',
  startupSmokeChecklistCaptured: 'startup_smoke_checklist_captured',
  startupDiagnosticsCaptured: 'startup_diagnostics_captured',
  operationalReadinessCaptured: 'operational_readiness_captured',
  performanceMetricCaptured: 'performance_metric_captured',
  brainStrategyLifecycleChanged: 'brain_strategy_lifecycle_changed',
  brainMemoryLoadOutcome: 'brain_memory_load_outcome',
  brainMemoryWriteOutcome: 'brain_memory_write_outcome',
  brainObservedTdeeEvaluated: 'brain_observed_tdee_evaluated',
  brainSurfaceGuidanceSuppressed: 'brain_surface_guidance_suppressed',
  appError: 'app_error',
};

const analyticsDestinations = Object.freeze({
  observability: 'observability',
  ga4: 'ga4',
});

function createEventDefinition(name, { owner, category, destinations }) {
  return Object.freeze({
    name,
    owner,
    category,
    destinations: Object.freeze([...destinations]),
  });
}

const observabilityAndGa4 = [
  analyticsDestinations.observability,
  analyticsDestinations.ga4,
];
const observabilityOnly = [analyticsDestinations.observability];

export const analyticsEventDefinitions = Object.freeze({
  [analyticsEvents.appOpened]: createEventDefinition(analyticsEvents.appOpened, {
    owner: 'app shell',
    category: 'lifecycle',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.appBootstrapped]: createEventDefinition(
    analyticsEvents.appBootstrapped,
    {
      owner: 'app bootstrap',
      category: 'lifecycle',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.pageViewed]: createEventDefinition(analyticsEvents.pageViewed, {
    owner: 'app shell',
    category: 'acquisition',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.landingViewed]: createEventDefinition(
    analyticsEvents.landingViewed,
    {
      owner: 'public web',
      category: 'acquisition',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.featuresViewed]: createEventDefinition(analyticsEvents.featuresViewed, {
    owner: 'public web',
    category: 'acquisition',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.pricingViewed]: createEventDefinition(analyticsEvents.pricingViewed, {
    owner: 'public web',
    category: 'conversion',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.publicCtaClicked]: createEventDefinition(analyticsEvents.publicCtaClicked, {
    owner: 'public web',
    category: 'conversion',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.pricingCtaClicked]: createEventDefinition(analyticsEvents.pricingCtaClicked, {
    owner: 'public web',
    category: 'conversion',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.signupEntryClicked]: createEventDefinition(analyticsEvents.signupEntryClicked, {
    owner: 'public web',
    category: 'conversion',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.loginViewed]: createEventDefinition(analyticsEvents.loginViewed, {
    owner: 'auth',
    category: 'acquisition',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.dashboardViewed]: createEventDefinition(
    analyticsEvents.dashboardViewed,
    {
      owner: 'dashboard',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.quickLogOpened]: createEventDefinition(
    analyticsEvents.quickLogOpened,
    {
      owner: 'quick log',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.moreOpened]: createEventDefinition(analyticsEvents.moreOpened, {
    owner: 'more',
    category: 'engagement',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.templatesViewed]: createEventDefinition(
    analyticsEvents.templatesViewed,
    {
      owner: 'templates',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.profileViewed]: createEventDefinition(
    analyticsEvents.profileViewed,
    {
      owner: 'profile',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.notificationsViewed]: createEventDefinition(
    analyticsEvents.notificationsViewed,
    {
      owner: 'notifications',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.projectionSimulatorOpened]: createEventDefinition(
    analyticsEvents.projectionSimulatorOpened,
    {
      owner: 'projection simulator',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.authInitialized]: createEventDefinition(
    analyticsEvents.authInitialized,
    {
      owner: 'auth',
      category: 'lifecycle',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.loginStarted]: createEventDefinition(analyticsEvents.loginStarted, {
    owner: 'auth',
    category: 'acquisition',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.loginSucceeded]: createEventDefinition(
    analyticsEvents.loginSucceeded,
    {
      owner: 'auth',
      category: 'acquisition',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.loginFailed]: createEventDefinition(analyticsEvents.loginFailed, {
    owner: 'auth',
    category: 'acquisition',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.signupCompleted]: createEventDefinition(
    analyticsEvents.signupCompleted,
    {
      owner: 'auth/profile',
      category: 'activation',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.logoutStarted]: createEventDefinition(
    analyticsEvents.logoutStarted,
    {
      owner: 'auth',
      category: 'lifecycle',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.logoutSucceeded]: createEventDefinition(
    analyticsEvents.logoutSucceeded,
    {
      owner: 'auth',
      category: 'lifecycle',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.logoutFailed]: createEventDefinition(analyticsEvents.logoutFailed, {
    owner: 'auth',
    category: 'lifecycle',
    destinations: observabilityOnly,
  }),
  [analyticsEvents.profileLoaded]: createEventDefinition(analyticsEvents.profileLoaded, {
    owner: 'profile',
    category: 'product_state',
    destinations: observabilityOnly,
  }),
  [analyticsEvents.profileSaved]: createEventDefinition(analyticsEvents.profileSaved, {
    owner: 'profile',
    category: 'product_state',
    destinations: observabilityOnly,
  }),
  [analyticsEvents.profileSaveFailed]: createEventDefinition(
    analyticsEvents.profileSaveFailed,
    {
      owner: 'profile',
      category: 'product_state',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.onboardingCompleted]: createEventDefinition(
    analyticsEvents.onboardingCompleted,
    {
      owner: 'profile/onboarding',
      category: 'activation',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.onboardingCompletionFailed]: createEventDefinition(
    analyticsEvents.onboardingCompletionFailed,
    {
      owner: 'profile/onboarding',
      category: 'activation',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.targetLoaded]: createEventDefinition(analyticsEvents.targetLoaded, {
    owner: 'targets',
    category: 'product_state',
    destinations: observabilityOnly,
  }),
  [analyticsEvents.targetSaved]: createEventDefinition(analyticsEvents.targetSaved, {
    owner: 'targets',
    category: 'product_state',
    destinations: observabilityOnly,
  }),
  [analyticsEvents.targetSaveFailed]: createEventDefinition(
    analyticsEvents.targetSaveFailed,
    {
      owner: 'targets',
      category: 'product_state',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.templatesLoaded]: createEventDefinition(
    analyticsEvents.templatesLoaded,
    {
      owner: 'templates',
      category: 'product_state',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.templateCreated]: createEventDefinition(
    analyticsEvents.templateCreated,
    {
      owner: 'templates',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.templateCreateFailed]: createEventDefinition(
    analyticsEvents.templateCreateFailed,
    {
      owner: 'templates',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.templateUpdated]: createEventDefinition(
    analyticsEvents.templateUpdated,
    {
      owner: 'templates',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.templateUpdateFailed]: createEventDefinition(
    analyticsEvents.templateUpdateFailed,
    {
      owner: 'templates',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.templateDeleted]: createEventDefinition(
    analyticsEvents.templateDeleted,
    {
      owner: 'templates',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.templateDeleteFailed]: createEventDefinition(
    analyticsEvents.templateDeleteFailed,
    {
      owner: 'templates',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.templateUsed]: createEventDefinition(analyticsEvents.templateUsed, {
    owner: 'templates/daily log',
    category: 'engagement',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.firstMacroLogged]: createEventDefinition(
    analyticsEvents.firstMacroLogged,
    {
      owner: 'daily log',
      category: 'activation',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.quickAddUsed]: createEventDefinition(analyticsEvents.quickAddUsed, {
    owner: 'daily log',
    category: 'engagement',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.dailyLogCompleted]: createEventDefinition(
    analyticsEvents.dailyLogCompleted,
    {
      owner: 'daily log',
      category: 'retention',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.streakProgressed]: createEventDefinition(
    analyticsEvents.streakProgressed,
    {
      owner: 'daily log',
      category: 'retention',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.foodLogCreated]: createEventDefinition(
    analyticsEvents.foodLogCreated,
    {
      owner: 'daily log',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.foodLogCreateFailed]: createEventDefinition(
    analyticsEvents.foodLogCreateFailed,
    {
      owner: 'daily log',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.foodLogDeleted]: createEventDefinition(
    analyticsEvents.foodLogDeleted,
    {
      owner: 'daily log',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.foodLogDeleteFailed]: createEventDefinition(
    analyticsEvents.foodLogDeleteFailed,
    {
      owner: 'daily log',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.historyViewed]: createEventDefinition(analyticsEvents.historyViewed, {
    owner: 'history',
    category: 'engagement',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.historyLoaded]: createEventDefinition(analyticsEvents.historyLoaded, {
    owner: 'history',
    category: 'engagement',
    destinations: observabilityOnly,
  }),
  [analyticsEvents.historyLoadFailed]: createEventDefinition(
    analyticsEvents.historyLoadFailed,
    {
      owner: 'history',
      category: 'engagement',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.insightsOpened]: createEventDefinition(
    analyticsEvents.insightsOpened,
    {
      owner: 'insights',
      category: 'engagement',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.premiumViewed]: createEventDefinition(analyticsEvents.premiumViewed, {
    owner: 'premium',
    category: 'monetization',
    destinations: observabilityAndGa4,
  }),
  [analyticsEvents.premiumStateChanged]: createEventDefinition(
    analyticsEvents.premiumStateChanged,
    {
      owner: 'billing',
      category: 'monetization',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.premiumGateViewed]: createEventDefinition(
    analyticsEvents.premiumGateViewed,
    {
      owner: 'billing/gating',
      category: 'monetization',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.premiumUpgradeClicked]: createEventDefinition(
    analyticsEvents.premiumUpgradeClicked,
    {
      owner: 'billing/gating',
      category: 'monetization',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.checkoutStarted]: createEventDefinition(
    analyticsEvents.checkoutStarted,
    {
      owner: 'billing',
      category: 'monetization',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.purchaseCompleted]: createEventDefinition(
    analyticsEvents.purchaseCompleted,
    {
      owner: 'billing',
      category: 'monetization',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.billingPortalOpened]: createEventDefinition(
    analyticsEvents.billingPortalOpened,
    {
      owner: 'billing',
      category: 'monetization',
      destinations: observabilityAndGa4,
    }
  ),
  [analyticsEvents.releaseHealthSnapshotCaptured]: createEventDefinition(
    analyticsEvents.releaseHealthSnapshotCaptured,
    {
      owner: 'observability',
      category: 'operational_readiness',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.startupSmokeChecklistCaptured]: createEventDefinition(
    analyticsEvents.startupSmokeChecklistCaptured,
    {
      owner: 'observability',
      category: 'operational_readiness',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.startupDiagnosticsCaptured]: createEventDefinition(
    analyticsEvents.startupDiagnosticsCaptured,
    {
      owner: 'observability',
      category: 'operational_readiness',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.operationalReadinessCaptured]: createEventDefinition(
    analyticsEvents.operationalReadinessCaptured,
    {
      owner: 'observability',
      category: 'operational_readiness',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.performanceMetricCaptured]: createEventDefinition(
    analyticsEvents.performanceMetricCaptured,
    {
      owner: 'observability',
      category: 'performance',
      destinations: observabilityOnly,
    }
  ),
  [analyticsEvents.brainStrategyLifecycleChanged]: createEventDefinition(
    analyticsEvents.brainStrategyLifecycleChanged,
    { owner: 'brain strategy', category: 'brain_health', destinations: observabilityOnly }
  ),
  [analyticsEvents.brainMemoryLoadOutcome]: createEventDefinition(
    analyticsEvents.brainMemoryLoadOutcome,
    { owner: 'brain memory', category: 'brain_health', destinations: observabilityOnly }
  ),
  [analyticsEvents.brainMemoryWriteOutcome]: createEventDefinition(
    analyticsEvents.brainMemoryWriteOutcome,
    { owner: 'brain memory', category: 'brain_health', destinations: observabilityOnly }
  ),
  [analyticsEvents.brainObservedTdeeEvaluated]: createEventDefinition(
    analyticsEvents.brainObservedTdeeEvaluated,
    { owner: 'brain metabolism', category: 'brain_health', destinations: observabilityOnly }
  ),
  [analyticsEvents.brainSurfaceGuidanceSuppressed]: createEventDefinition(
    analyticsEvents.brainSurfaceGuidanceSuppressed,
    { owner: 'brain presentation', category: 'brain_health', destinations: observabilityOnly }
  ),
  [analyticsEvents.appError]: createEventDefinition(analyticsEvents.appError, {
    owner: 'observability',
    category: 'runtime_error',
    destinations: observabilityOnly,
  }),
});

export function buildBaseEventPayload(payload = {}) {
  return {
    ...payload,
    occurredAt: new Date().toISOString(),
  };
}

export function getAnalyticsEventDefinition(name) {
  return analyticsEventDefinitions[name] || null;
}

export function shouldPublishEventToGa(name) {
  return Boolean(
    getAnalyticsEventDefinition(name)?.destinations.includes(
      analyticsDestinations.ga4
    )
  );
}

// FILE: /src/lib/observability/eventCatalog.js
