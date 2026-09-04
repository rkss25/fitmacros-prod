import type { PlatformServiceAdapter } from '@/platform/serviceAdapter';

export type FirebaseDataRepositories = Readonly<{
  profile: typeof import('@/lib/firebase/profileRepo');
  onboarding: typeof import('@/lib/firebase/onboardingRepo');
  dailyLogs: typeof import('@/lib/firebase/dailyLogRepo');
  targets: typeof import('@/lib/firebase/targetRepo');
  templates: typeof import('@/lib/firebase/templateRepo');
  billing: typeof import('@/lib/firebase/billingRepo');
  brainMemory: typeof import('@/lib/firebase/brainMemoryRepo');
  weightLogs: typeof import('@/lib/firebase/weightLogRepo');
  profilePhotos: typeof import('@/lib/firebase/profilePhotoRepo');
  foodImages: typeof import('@/lib/firebase/foodImageRepo');
  programPhase: typeof import('@/lib/firebase/programPhaseRepo');
  sessionWarmup: typeof import('@/lib/firebase/sessionWarmupRepo');
  usageQuota: typeof import('@/lib/firebase/usageQuotaApi');
  autoLogServerSync: typeof import('@/lib/firebase/autoLogServerSync');
  adminClaims: typeof import('@/lib/firebase/adminClaims');
  welcomeEmail: typeof import('@/lib/firebase/welcomeEmail');
}>;

export type FirebaseDataService = PlatformServiceAdapter<FirebaseDataRepositories>;
