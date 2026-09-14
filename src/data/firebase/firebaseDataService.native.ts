import * as billingModule from '@/lib/firebase/billingRepo.native';
import * as dailyLogsModule from '@/lib/firebase/dailyLogRepo.native';
import * as foodImagesModule from '@/lib/firebase/foodImageRepo.native';
import * as profileImagesModule from '@/lib/firebase/profilePhotoRepo.native';
import * as usageQuotaModule from '@/lib/firebase/usageQuotaApi.native';
import * as accountLifecycleModule from '@/features/account/lib/accountDeletionApi.native';
import * as onboardingModule from '@/lib/firebase/onboardingRepo.native';
import * as profileModule from '@/lib/firebase/profileRepo.native';
import * as programPhaseModule from '@/lib/firebase/programPhaseRepo.native';
import * as targetsModule from '@/lib/firebase/targetRepo.native';
import * as templatesModule from '@/lib/firebase/templateRepo.native';
import * as weightLogsModule from '@/lib/firebase/weightLogRepo.native';
import * as autoLogModule from '@/lib/firebase/autoLogServerSync.native';
import * as publicSubmissionsModule from '@/lib/firebase/publicSubmissionsRepo.native';
import * as scannerModule from '@/lib/firebase/scannerRepo.native';
import * as welcomeEmailModule from '@/lib/firebase/welcomeEmail.native';
import { createPlatformServiceAdapter, createPlatformServiceStatus } from '@/platform/serviceAdapter';

import type { FirebaseDataRepositories, FirebaseDataService } from '../contracts/firebaseDataService';
import { createPendingNativeFirebaseRepositories } from './nativeFirebasePending';
import { NATIVE_FIREBASE_PROVIDER } from './nativeFirebasePlan';

const pending = createPendingNativeFirebaseRepositories();

const implementation = Object.freeze({
  ...pending,
  profile: profileModule,
  onboarding: onboardingModule,
  dailyLogs: dailyLogsModule,
  foodImages: foodImagesModule,
  history: Object.freeze({
    listDailySummariesPage: dailyLogsModule.listDailySummariesPage,
    listDailySummaries: dailyLogsModule.listDailySummaries,
    listDayEntries: dailyLogsModule.listDayEntries,
  }),
  targets: targetsModule,
  templates: templatesModule,
  billingEntitlements: billingModule,
  weightLogs: weightLogsModule,
  profileImages: profileImagesModule,
  programPhase: programPhaseModule,
  usageQuota: usageQuotaModule,
  autoLog: autoLogModule,
  publicSubmissions: publicSubmissionsModule,
  scanner: scannerModule,
  accountLifecycle: accountLifecycleModule,
  welcomeEmail: welcomeEmailModule,
}) as unknown as FirebaseDataRepositories;

const firebaseDataService: FirebaseDataService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'firebase-data',
    provider: NATIVE_FIREBASE_PROVIDER,
    mode: 'active',
    available: true,
    reason: 'Core RNFirebase repositories plus native profile-image, usage-quota, account-lifecycle, scanner and other authenticated server-owned Function contracts are active. Brain-memory/session-warmup/admin capabilities remain explicit pending adapters until verified native consumers require them.',
  }),
  implementation,
});

export default firebaseDataService;
