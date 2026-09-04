import * as adminClaims from '@/lib/firebase/adminClaims';
import * as autoLogServerSync from '@/lib/firebase/autoLogServerSync';
import * as billing from '@/lib/firebase/billingRepo';
import * as brainMemory from '@/lib/firebase/brainMemoryRepo';
import * as dailyLogs from '@/lib/firebase/dailyLogRepo';
import * as foodImages from '@/lib/firebase/foodImageRepo';
import * as onboarding from '@/lib/firebase/onboardingRepo';
import * as profilePhotos from '@/lib/firebase/profilePhotoRepo';
import * as profile from '@/lib/firebase/profileRepo';
import * as programPhase from '@/lib/firebase/programPhaseRepo';
import * as sessionWarmup from '@/lib/firebase/sessionWarmupRepo';
import * as targets from '@/lib/firebase/targetRepo';
import * as templates from '@/lib/firebase/templateRepo';
import * as usageQuota from '@/lib/firebase/usageQuotaApi';
import * as weightLogs from '@/lib/firebase/weightLogRepo';
import * as welcomeEmail from '@/lib/firebase/welcomeEmail';
import { createPlatformServiceAdapter, createPlatformServiceStatus } from '@/platform/serviceAdapter';

import type { FirebaseDataRepositories, FirebaseDataService } from '../contracts/firebaseDataService';

const implementation: FirebaseDataRepositories = Object.freeze({
  profile,
  onboarding,
  dailyLogs,
  targets,
  templates,
  billing,
  brainMemory,
  weightLogs,
  profilePhotos,
  foodImages,
  programPhase,
  sessionWarmup,
  usageQuota,
  autoLogServerSync,
  adminClaims,
  welcomeEmail,
});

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
