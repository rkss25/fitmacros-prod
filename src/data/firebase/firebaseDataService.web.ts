import * as adminClaimsModule from '@/lib/firebase/adminClaims';
import * as autoLogModule from '@/lib/firebase/autoLogServerSync';
import * as billingModule from '@/lib/firebase/billingRepo';
import * as brainMemoryModule from '@/lib/firebase/brainMemoryRepo';
import * as dailyLogsModule from '@/lib/firebase/dailyLogRepo';
import * as foodImagesModule from '@/lib/firebase/foodImageRepo';
import * as onboardingModule from '@/lib/firebase/onboardingRepo';
import * as profileImagesModule from '@/lib/firebase/profilePhotoRepo';
import * as profileModule from '@/lib/firebase/profileRepo';
import * as programPhaseModule from '@/lib/firebase/programPhaseRepo';
import * as sessionWarmupModule from '@/lib/firebase/sessionWarmupRepo';
import * as targetsModule from '@/lib/firebase/targetRepo';
import * as templatesModule from '@/lib/firebase/templateRepo';
import * as usageQuotaModule from '@/lib/firebase/usageQuotaApi';
import * as weightLogsModule from '@/lib/firebase/weightLogRepo';
import * as welcomeEmailModule from '@/lib/firebase/welcomeEmail';
import * as publicSubmissionsModule from '@/features/public/lib/publicSubmissionApi';
import * as scannerModule from '@/features/assisted-entry/scannerApi';
import * as accountLifecycleModule from '@/features/account/lib/accountDeletionApi';
import * as adminApiModule from '@/features/admin/adminApi';
import { createPlatformServiceAdapter, createPlatformServiceStatus } from '@/platform/serviceAdapter';

import type { FirebaseDataRepositories, FirebaseDataService } from '../contracts/firebaseDataService';

const implementation = Object.freeze({
  profile: profileModule,
  onboarding: onboardingModule,
  dailyLogs: dailyLogsModule,
  history: Object.freeze({
    listDailySummariesPage: dailyLogsModule.listDailySummariesPage,
    listDailySummaries: dailyLogsModule.listDailySummaries,
    listDayEntries: dailyLogsModule.listDayEntries,
  }),
  targets: targetsModule,
  templates: templatesModule,
  billingEntitlements: billingModule,
  brainMemory: brainMemoryModule,
  weightLogs: weightLogsModule,
  profileImages: profileImagesModule,
  foodImages: foodImagesModule,
  programPhase: programPhaseModule,
  sessionWarmup: sessionWarmupModule,
  usageQuota: usageQuotaModule,
  autoLog: autoLogModule,
  adminClaims: adminClaimsModule,
  welcomeEmail: welcomeEmailModule,
  publicSubmissions: publicSubmissionsModule,
  scanner: scannerModule,
  accountLifecycle: accountLifecycleModule,
  adminApi: adminApiModule,
}) as unknown as FirebaseDataRepositories;

const firebaseDataService: FirebaseDataService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'firebase-data',
    provider: 'firebase-js-sdk',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default firebaseDataService;
