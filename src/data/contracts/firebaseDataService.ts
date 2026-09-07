import type { PlatformServiceAdapter } from '@/platform/serviceAdapter';

export type AsyncUnknown = Promise<unknown>;
export type Unsubscribe = () => void;
export type UnknownRecord = Record<string, unknown>;

export type ProfileRepository = Readonly<{
  getUserProfile(uid: string): AsyncUnknown;
  createUserProfile(user: UnknownRecord): AsyncUnknown;
  ensureUserProfileBootstrap(user: UnknownRecord): AsyncUnknown;
  ensureUserProfile(user: UnknownRecord): AsyncUnknown;
  touchUserActivity(uid: string, options?: UnknownRecord): AsyncUnknown;
  saveUserProfile(uid: string, profileInput: UnknownRecord, existingProfile?: unknown): AsyncUnknown;
  updateUserPhotoURL(uid: string, photoURL?: string, profilePhotoFocus?: unknown): AsyncUnknown;
  setUserOnboardingCompleted(uid: string, completed: boolean, metadata?: UnknownRecord): AsyncUnknown;
  saveUserPreferences(uid: string, preferences?: UnknownRecord): AsyncUnknown;
}>;

export type OnboardingRepository = Readonly<{
  getInitialOnboardingRecordResult(uid: string): AsyncUnknown;
  getInitialOnboardingRecord(uid: string): AsyncUnknown;
  saveInitialOnboardingRecord(uid: string, recordInput: UnknownRecord): AsyncUnknown;
  getOnboardingReport(uid: string, reportId?: string): AsyncUnknown;
  getLatestOnboardingReport(uid: string): AsyncUnknown;
}>;

export type DailyLogsRepository = Readonly<{
  getDaySummary(uid: string, dayId?: string): AsyncUnknown;
  listDayEntries(uid: string, dayId?: string): AsyncUnknown;
  listDailySummariesPage(uid: string, options?: UnknownRecord): AsyncUnknown;
  listDailySummaries(uid: string, limitDays?: number): AsyncUnknown;
  hasLoggedAtLeastNFoodEntries(uid: string, minimumEntries?: number): Promise<boolean>;
  logEntryFromTemplate(uid: string, template: UnknownRecord, servings?: number, dayId?: string, options?: UnknownRecord): AsyncUnknown;
  logCustomDayEntry(uid: string, entryInput: UnknownRecord, dayId?: string, options?: UnknownRecord): AsyncUnknown;
  upsertDayAdjustment(uid: string, targetTotals: UnknownRecord, dayId?: string, options?: UnknownRecord): AsyncUnknown;
  deleteDayEntry(uid: string, entry: UnknownRecord, dayId?: string): AsyncUnknown;
}>;

export type HistoryRepository = Readonly<{
  listDailySummariesPage(uid: string, options?: UnknownRecord): AsyncUnknown;
  listDailySummaries(uid: string, limitDays?: number): AsyncUnknown;
  listDayEntries(uid: string, dayId?: string): AsyncUnknown;
}>;

export type TargetsRepository = Readonly<{
  getActiveTarget(uid: string): AsyncUnknown;
  saveMacroTarget(uid: string, targetInput: UnknownRecord): AsyncUnknown;
}>;

export type TemplatesRepository = Readonly<{
  listTemplates(uid: string): AsyncUnknown;
  createTemplate(uid: string, templateInput: UnknownRecord, options?: UnknownRecord): AsyncUnknown;
  updateTemplate(uid: string, templateId: string, templateInput: UnknownRecord): AsyncUnknown;
  deleteTemplate(uid: string, templateId: string): AsyncUnknown;
}>;

export type BillingEntitlementsRepository = Readonly<{
  getPremiumEntitlement(uid: string): AsyncUnknown;
  observePremiumEntitlement(uid: string, onValue: (value: unknown) => void, onError?: (error: unknown) => void, options?: UnknownRecord): Unsubscribe;
}>;

export type BrainMemoryRepository = Readonly<{
  loadPersistedBrainMemory(uid: string, options?: UnknownRecord): AsyncUnknown;
  savePersistedBrainMemory(uid: string, snapshotInput?: UnknownRecord): AsyncUnknown;
}>;

export type WeightLogsRepository = Readonly<{
  saveWeightLog(uid: string, logInput?: UnknownRecord): AsyncUnknown;
  listWeightLogs(uid: string, options?: UnknownRecord): AsyncUnknown;
}>;

export type ProfileImagesRepository = Readonly<{
  getProfilePhotoStoragePath(uid: string): string;
  getProfilePhotoDownloadUrl(photoReference?: string): AsyncUnknown;
  uploadProfilePhoto(uid: string, optimizedImageBlob: unknown): AsyncUnknown;
  deleteProfilePhoto(uid: string): AsyncUnknown;
}>;

export type FoodImagesRepository = Readonly<{
  getFoodImageStoragePath(uid: string, imageId?: string, contentType?: string): string;
  resolveFoodImageForSave(input: UnknownRecord): AsyncUnknown;
  uploadFoodImage(uid: string, optimizedImage: unknown, options?: UnknownRecord): AsyncUnknown;
  getFoodImageDownloadUrl(foodImage?: unknown, options?: UnknownRecord): AsyncUnknown;
  deleteFoodImage(foodImage?: unknown): AsyncUnknown;
}>;

export type ProgramPhaseRepository = Readonly<{
  saveProgramPhase(uid: string, phaseInput?: UnknownRecord): AsyncUnknown;
  saveProgramPhaseFromTarget(uid: string, target?: UnknownRecord, options?: UnknownRecord): AsyncUnknown;
  listProgramPhases(uid: string, options?: UnknownRecord): AsyncUnknown;
}>;

export type SessionWarmupRepository = Readonly<{
  warmAuthenticatedFirebaseSession(uid: string, options?: UnknownRecord): AsyncUnknown;
  recoverAuthenticatedFirebaseSession(uid: string): AsyncUnknown;
}>;

export type UsageQuotaRepository = Readonly<{
  checkUsageQuota(type: string): AsyncUnknown;
  reserveUsageQuota(type: string): AsyncUnknown;
}>;

export type AutoLogRepository = Readonly<{
  syncMyAutoLogNow(options?: { templateId?: string }): AsyncUnknown;
}>;

export type AdminClaimsRepository = Readonly<{
  normalizeAdminClaims(claims?: UnknownRecord): UnknownRecord;
  resolveAdminClaimsForUser(user: unknown, options?: UnknownRecord): AsyncUnknown;
}>;

export type WelcomeEmailRepository = Readonly<{
  requestWelcomeEmailAfterOnboarding(): AsyncUnknown;
}>;

export type PublicSubmissionsRepository = Readonly<{
  submitContactInquiry(payload: UnknownRecord): AsyncUnknown;
  submitFeedback(payload: UnknownRecord): AsyncUnknown;
}>;

export type ScannerRepository = Readonly<{
  lookupBarcodeProduct(barcode: string): AsyncUnknown;
  estimateFoodPhoto(payload: UnknownRecord): AsyncUnknown;
}>;

export type AccountLifecycleRepository = Readonly<{
  getAccountDeletionStatus(): AsyncUnknown;
  requestAccountDeletion(mode: string): AsyncUnknown;
  restoreAccountDeletion(): AsyncUnknown;
}>;

export type AdminApiRepository = Readonly<{
  adminGetOverview(options?: UnknownRecord): AsyncUnknown;
  adminGetOverviewSummary(): AsyncUnknown;
  adminGetDailyUserMovement(options?: UnknownRecord): AsyncUnknown;
  adminGetAutoBackfillOverview(): AsyncUnknown;
  adminGetServerJobsOverview(): AsyncUnknown;
  adminRebuildMetricsAggregates(): AsyncUnknown;
  adminGetAuditLogs(limit?: number): AsyncUnknown;
  adminGetJobRuns(options?: number | UnknownRecord): AsyncUnknown;
  adminPreviewServerJob(jobKey: string): AsyncUnknown;
  adminRunServerJob(jobKey: string): AsyncUnknown;
  adminPreviewAutoBackfill(): AsyncUnknown;
  adminRunAutoBackfill(): AsyncUnknown;
}>;

export type FirebaseDataRepositories = Readonly<{
  profile: ProfileRepository;
  onboarding: OnboardingRepository;
  dailyLogs: DailyLogsRepository;
  history: HistoryRepository;
  targets: TargetsRepository;
  templates: TemplatesRepository;
  billingEntitlements: BillingEntitlementsRepository;
  brainMemory: BrainMemoryRepository;
  weightLogs: WeightLogsRepository;
  profileImages: ProfileImagesRepository;
  foodImages: FoodImagesRepository;
  programPhase: ProgramPhaseRepository;
  sessionWarmup: SessionWarmupRepository;
  usageQuota: UsageQuotaRepository;
  autoLog: AutoLogRepository;
  adminClaims: AdminClaimsRepository;
  welcomeEmail: WelcomeEmailRepository;
  publicSubmissions: PublicSubmissionsRepository;
  scanner: ScannerRepository;
  accountLifecycle: AccountLifecycleRepository;
  adminApi: AdminApiRepository;
}>;

export type FirebaseDataService = PlatformServiceAdapter<FirebaseDataRepositories>;
