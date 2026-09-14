import type { FirebaseDataRepositories, UnknownRecord } from '../contracts/firebaseDataService';

export type NativePendingFirebaseRepositories = Pick<
  FirebaseDataRepositories,
  'brainMemory' | 'sessionWarmup' | 'adminClaims' | 'adminApi'
>;

export const NATIVE_PENDING_FIREBASE_CAPABILITIES = Object.freeze([
  'brainMemory',
  'sessionWarmup',
  'adminClaims',
  'adminApi',
] as const);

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

function pendingRecord(_value: UnknownRecord = {}): UnknownRecord {
  return Object.freeze({});
}

export function createPendingNativeFirebaseRepositories(): NativePendingFirebaseRepositories {
  return Object.freeze({
    brainMemory: {
      loadPersistedBrainMemory: pendingAsync('brainMemory.loadPersistedBrainMemory'),
      savePersistedBrainMemory: pendingAsync('brainMemory.savePersistedBrainMemory'),
    },
    sessionWarmup: {
      warmAuthenticatedFirebaseSession: pendingAsync('sessionWarmup.warmAuthenticatedFirebaseSession'),
      recoverAuthenticatedFirebaseSession: pendingAsync('sessionWarmup.recoverAuthenticatedFirebaseSession'),
    },
    adminClaims: {
      normalizeAdminClaims: pendingRecord,
      resolveAdminClaimsForUser: pendingAsync('adminClaims.resolveAdminClaimsForUser'),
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
  });
}
