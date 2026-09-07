export const CLIENT_FUNCTION_ENDPOINTS = Object.freeze({
  observability: ['ingestObservabilityRecord'],
  paddle: [
    'createPaddlePortalSession',
    'createPremiumCheckoutIntent',
    'createPaddleCustomerProfile',
    'syncPaddleBillingState',
  ],
  mealImagesAndScanner: [
    'uploadMealImage',
    'getMealImageDataUrl',
    'deleteMealImage',
    'lookupBarcodeProduct',
    'estimateFoodPhoto',
  ],
  dailyLogs: [
    'getDailyLogDaySummary',
    'listDailyLogDayEntries',
    'listDailyLogSummariesPage',
    'logDailyEntryFromTemplate',
    'logCustomDailyEntry',
    'upsertDailyAdjustment',
    'deleteDailyEntry',
  ],
  templates: ['createTemplate', 'updateTemplate', 'deleteTemplate'],
  quotas: ['checkUsageQuota', 'reserveUsageQuota'],
  autoLog: ['syncMyAutoLogNow'],
  accountLifecycle: [
    'getAccountDeletionStatus',
    'requestAccountDeletion',
    'restoreAccountDeletion',
  ],
  admin: [
    'adminPreviewAutoBackfill',
    'adminRunAutoBackfill',
    'adminGetOverview',
    'adminGetOverviewSummary',
    'adminGetDailyUserMovement',
    'adminGetAutoBackfillOverview',
    'adminGetServerJobsOverview',
    'adminPreviewServerJob',
    'adminRunServerJob',
    'adminRebuildMetricsAggregates',
    'adminGetAuditLogs',
    'adminGetJobRuns',
  ],
  authAndSubmissions: [
    'requestEmailSignInLink',
    'sendWelcomeEmail',
    'submitContactInquiry',
    'submitFeedback',
  ],
} as const);

export const SERVER_OWNED_FUNCTIONS = Object.freeze([
  ...Object.values(CLIENT_FUNCTION_ENDPOINTS).flat(),
  'paddleWebhook',
  'revenueCatWebhook',
  'syncAutoLogScheduleOnTemplateWrite',
  'syncAutoLogSchedulesOnUserProfileWrite',
  'syncAutoLogSchedulesOnPremiumEntitlementWrite',
  'scheduledAutoLogBackfill',
  'scheduledPremiumBillingReconciliation',
  'scheduledTemplateAccessReconciliation',
  'scheduledServerRetentionCleanup',
  'scheduledAccountDeletionSweep',
  'syncAdminMetricsOnUserWrite',
  'syncAdminMetricsOnPremiumEntitlementWrite',
  'syncPremiumBillingQueueOnPremiumEntitlementWrite',
  'syncTemplateAccessQueueOnPremiumEntitlementWrite',
] as const);

export const ALL_CLIENT_FUNCTION_ENDPOINTS = Object.freeze(
  Object.values(CLIENT_FUNCTION_ENDPOINTS).flat()
);
