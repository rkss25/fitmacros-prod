export const FIRESTORE_PATH_CONTRACTS = Object.freeze({
  user: 'users/{uid}',
  privateDocument: 'users/{uid}/private/{documentId}',
  brainMemory: 'users/{uid}/brain_memory/{memoryId}',
  onboardingRecord: 'users/{uid}/onboarding_records/{recordId}',
  target: 'users/{uid}/targets/{targetId}',
  programPhase: 'users/{uid}/program_phases/{phaseId}',
  weightLog: 'users/{uid}/weight_logs/{dayId}',
  template: 'users/{uid}/templates/{templateId}',
  dailyLog: 'users/{uid}/daily_logs/{dayId}',
  dailyLogEntry: 'users/{uid}/daily_logs/{dayId}/entries/{entryId}',
  autoLogSlot: 'users/{uid}/auto_log_slots/{slotKey}',
  entitlement: 'users/{uid}/entitlements/{entitlementId}',
  premiumEntitlement: 'users/{uid}/entitlements/premium',
  adminAuditLog: 'adminAuditLogs/{logId}',
  adminJobRun: 'adminJobRuns/{jobId}',
  trialIdentity: 'trialIdentities/{identityHash}',
} as const);

export type FirestorePathContractName = keyof typeof FIRESTORE_PATH_CONTRACTS;
