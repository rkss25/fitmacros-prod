import type { FirebaseDataRepositories, UnknownRecord } from '../contracts/firebaseDataService';

export class NativeFirebaseProviderPendingError extends Error {
  readonly code = 'native_firebase_provider_pending';

  constructor(operation: string) {
    super(`Native Firebase operation is not active yet: ${operation}`);
    this.name = 'NativeFirebaseProviderPendingError';
  }
}

function pendingAsync(operation: string) {
  return async (..._args: unknown[]): Promise<never> => {
    throw new NativeFirebaseProviderPendingError(operation);
  };
}

function pendingString(operation: string) {
  return (..._args: unknown[]): string => {
    throw new NativeFirebaseProviderPendingError(operation);
  };
}

function pendingRecord(_value: UnknownRecord = {}): UnknownRecord {
  return Object.freeze({});
}

function pendingObserver(operation: string) {
  return (..._args: unknown[]): (() => void) => {
    throw new NativeFirebaseProviderPendingError(operation);
  };
}

export function createPendingNativeFirebaseRepositories(): FirebaseDataRepositories {
  return Object.freeze({
    profile: {
      getUserProfile: pendingAsync('profile.getUserProfile'),
      createUserProfile: pendingAsync('profile.createUserProfile'),
      ensureUserProfileBootstrap: pendingAsync('profile.ensureUserProfileBootstrap'),
      ensureUserProfile: pendingAsync('profile.ensureUserProfile'),
      touchUserActivity: pendingAsync('profile.touchUserActivity'),
      saveUserProfile: pendingAsync('profile.saveUserProfile'),
      updateUserPhotoURL: pendingAsync('profile.updateUserPhotoURL'),
      setUserOnboardingCompleted: pendingAsync('profile.setUserOnboardingCompleted'),
      saveUserPreferences: pendingAsync('profile.saveUserPreferences'),
    },
    onboarding: {
      getInitialOnboardingRecordResult: pendingAsync('onboarding.getInitialOnboardingRecordResult'),
      getInitialOnboardingRecord: pendingAsync('onboarding.getInitialOnboardingRecord'),
      saveInitialOnboardingRecord: pendingAsync('onboarding.saveInitialOnboardingRecord'),
      getOnboardingReport: pendingAsync('onboarding.getOnboardingReport'),
      getLatestOnboardingReport: pendingAsync('onboarding.getLatestOnboardingReport'),
    },
    dailyLogs: {
      getDaySummary: pendingAsync('dailyLogs.getDaySummary'),
      listDayEntries: pendingAsync('dailyLogs.listDayEntries'),
      listDailySummariesPage: pendingAsync('dailyLogs.listDailySummariesPage'),
      listDailySummaries: pendingAsync('dailyLogs.listDailySummaries'),
      hasLoggedAtLeastNFoodEntries: async () => { throw new NativeFirebaseProviderPendingError('dailyLogs.hasLoggedAtLeastNFoodEntries'); },
      logEntryFromTemplate: pendingAsync('dailyLogs.logEntryFromTemplate'),
      logCustomDayEntry: pendingAsync('dailyLogs.logCustomDayEntry'),
      upsertDayAdjustment: pendingAsync('dailyLogs.upsertDayAdjustment'),
      deleteDayEntry: pendingAsync('dailyLogs.deleteDayEntry'),
    },
    history: {
      listDailySummariesPage: pendingAsync('history.listDailySummariesPage'),
      listDailySummaries: pendingAsync('history.listDailySummaries'),
      listDayEntries: pendingAsync('history.listDayEntries'),
    },
    targets: {
      getActiveTarget: pendingAsync('targets.getActiveTarget'),
      saveMacroTarget: pendingAsync('targets.saveMacroTarget'),
    },
    templates: {
      listTemplates: pendingAsync('templates.listTemplates'),
      createTemplate: pendingAsync('templates.createTemplate'),
      updateTemplate: pendingAsync('templates.updateTemplate'),
      deleteTemplate: pendingAsync('templates.deleteTemplate'),
    },
    billingEntitlements: {
      getPremiumEntitlement: pendingAsync('billingEntitlements.getPremiumEntitlement'),
      observePremiumEntitlement: pendingObserver('billingEntitlements.observePremiumEntitlement'),
    },
    brainMemory: {
      loadPersistedBrainMemory: pendingAsync('brainMemory.loadPersistedBrainMemory'),
      savePersistedBrainMemory: pendingAsync('brainMemory.savePersistedBrainMemory'),
    },
    weightLogs: {
      saveWeightLog: pendingAsync('weightLogs.saveWeightLog'),
      listWeightLogs: pendingAsync('weightLogs.listWeightLogs'),
    },
    profileImages: {
      getProfilePhotoStoragePath: pendingString('profileImages.getProfilePhotoStoragePath'),
      getProfilePhotoDownloadUrl: pendingAsync('profileImages.getProfilePhotoDownloadUrl'),
      uploadProfilePhoto: pendingAsync('profileImages.uploadProfilePhoto'),
      deleteProfilePhoto: pendingAsync('profileImages.deleteProfilePhoto'),
    },
    foodImages: {
      getFoodImageStoragePath: pendingString('foodImages.getFoodImageStoragePath'),
      resolveFoodImageForSave: pendingAsync('foodImages.resolveFoodImageForSave'),
      uploadFoodImage: pendingAsync('foodImages.uploadFoodImage'),
      getFoodImageDownloadUrl: pendingAsync('foodImages.getFoodImageDownloadUrl'),
      deleteFoodImage: pendingAsync('foodImages.deleteFoodImage'),
    },
    programPhase: {
      saveProgramPhase: pendingAsync('programPhase.saveProgramPhase'),
      saveProgramPhaseFromTarget: pendingAsync('programPhase.saveProgramPhaseFromTarget'),
      listProgramPhases: pendingAsync('programPhase.listProgramPhases'),
    },
    sessionWarmup: {
      warmAuthenticatedFirebaseSession: pendingAsync('sessionWarmup.warmAuthenticatedFirebaseSession'),
      recoverAuthenticatedFirebaseSession: pendingAsync('sessionWarmup.recoverAuthenticatedFirebaseSession'),
    },
    usageQuota: {
      checkUsageQuota: pendingAsync('usageQuota.checkUsageQuota'),
      reserveUsageQuota: pendingAsync('usageQuota.reserveUsageQuota'),
    },
    autoLog: {
      syncMyAutoLogNow: pendingAsync('autoLog.syncMyAutoLogNow'),
    },
    adminClaims: {
      normalizeAdminClaims: pendingRecord,
      resolveAdminClaimsForUser: pendingAsync('adminClaims.resolveAdminClaimsForUser'),
    },
    welcomeEmail: {
      requestWelcomeEmailAfterOnboarding: pendingAsync('welcomeEmail.requestWelcomeEmailAfterOnboarding'),
    },
    publicSubmissions: {
      submitContactInquiry: pendingAsync('publicSubmissions.submitContactInquiry'),
      submitFeedback: pendingAsync('publicSubmissions.submitFeedback'),
    },
    scanner: {
      lookupBarcodeProduct: pendingAsync('scanner.lookupBarcodeProduct'),
      estimateFoodPhoto: pendingAsync('scanner.estimateFoodPhoto'),
    },
    accountLifecycle: {
      getAccountDeletionStatus: pendingAsync('accountLifecycle.getAccountDeletionStatus'),
      requestAccountDeletion: pendingAsync('accountLifecycle.requestAccountDeletion'),
      restoreAccountDeletion: pendingAsync('accountLifecycle.restoreAccountDeletion'),
    },
    adminApi: {
      adminGetOverview: pendingAsync('adminApi.adminGetOverview'),
      adminGetOverviewSummary: pendingAsync('adminApi.adminGetOverviewSummary'),
      adminGetDailyUserMovement: pendingAsync('adminApi.adminGetDailyUserMovement'),
      adminGetAutoBackfillOverview: pendingAsync('adminApi.adminGetAutoBackfillOverview'),
      adminGetServerJobsOverview: pendingAsync('adminApi.adminGetServerJobsOverview'),
      adminRebuildMetricsAggregates: pendingAsync('adminApi.adminRebuildMetricsAggregates'),
      adminGetAuditLogs: pendingAsync('adminApi.adminGetAuditLogs'),
      adminGetJobRuns: pendingAsync('adminApi.adminGetJobRuns'),
      adminPreviewServerJob: pendingAsync('adminApi.adminPreviewServerJob'),
      adminRunServerJob: pendingAsync('adminApi.adminRunServerJob'),
      adminPreviewAutoBackfill: pendingAsync('adminApi.adminPreviewAutoBackfill'),
      adminRunAutoBackfill: pendingAsync('adminApi.adminRunAutoBackfill'),
    },
  }) as FirebaseDataRepositories;
}
