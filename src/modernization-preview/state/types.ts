import type { PreviewAccentName, PreviewThemeMode } from '../foundation/tokens';

export type PreviewPhase = 'login' | 'onboarding' | 'authenticated';
export type PreviewEntryPoint = 'login' | 'onboarding' | 'main';
export type PreviewPrimaryRoute = 'home' | 'history' | 'food' | 'insights' | 'more';
export type PreviewDeepRoute =
  | 'profile'
  | 'premium'
  | 'subscription'
  | 'notifications'
  | 'cookies'
  | 'support'
  | 'troubleshooting'
  | 'faq'
  | 'status'
  | 'contact'
  | 'feedback'
  | 'terms'
  | 'privacy'
  | 'delete-account'
  | 'preview-controls';
export type PreviewRoute = PreviewPrimaryRoute | PreviewDeepRoute;
export type PreviewFoodMode = 'quick-log' | 'auto-log' | 'manage';
export type PreviewFoodDetailsContext = 'logged' | 'library' | 'top-picks' | 'auto-log' | 'manage';
export type PreviewInsightsMode = 'insights' | 'simulator';
export type PreviewHistoryMode = 'history' | 'adjustment';
export type PreviewQuickRange = '1W' | '1M' | '3M' | '6M' | '1Y';
export type PreviewRangeSelection = PreviewQuickRange | 'custom';
export type PreviewScenarioKey =
  | 'baseline-free'
  | 'premium-trial'
  | 'empty-new-user'
  | 'rich-history'
  | 'sparse-weight'
  | 'auto-log-configured'
  | 'async-error-quota'
  | 'theme-accent-review'
  | 'destructive-review';

export type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export type PreviewFoodPhotoKind = 'captured' | 'barcode';

export type PreviewFoodTemplate = {
  id: string;
  name: string;
  description: string;
  details?: string;
  photoAttached?: boolean;
  photoUri?: string;
  photoKind?: PreviewFoodPhotoKind;
  serving: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  favorite: boolean;
  source: 'template' | 'system' | 'recent';
  enabled: boolean;
  createdAt: string;
  loggedCount: number;
  autoLogEnabled: boolean;
  autoLogStartDate?: string;
  autoLogEndDate?: string;
  autoLogDays?: string[];
  autoLogOccurrences: PreviewAutoLogOccurrence[];
};

export type PreviewFoodLog = {
  id: string;
  templateId: string;
  name: string;
  description?: string;
  details?: string;
  photoAttached?: boolean;
  photoUri?: string;
  photoKind?: PreviewFoodPhotoKind;
  serving?: string;
  servings?: number;
  category: MealCategory;
  timestamp: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type PreviewWeightCheckIn = {
  id: string;
  timestamp: string;
  weightKg: number;
  photoAttached?: boolean;
};

export type PreviewAutoLogOccurrence = {
  id: string;
  category: MealCategory;
  time: string;
  servings: number;
};

export type PreviewOnboardingDraft = {
  name: string;
  gender: 'male' | 'female';
  dateOfBirth: string;
  heightCm: string;
  currentWeightKg: string;
  targetWeightKg: string;
  goal: 'cut' | 'maintain' | 'gain';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
};

export type PreviewProfile = {
  name: string;
  gender: 'male' | 'female';
  dateOfBirth: string;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activityLevel: string;
  goal: string;
  bmr: number;
  tdee: number;
  nutritionTargets: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
};

export type PreviewSimulatorState = {
  horizonWeeks: number;
  currentWeightKg: number;
  targetWeightKg: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  activityLevel: string;
  execution: number;
  calorieBias: number;
  activityBias: number;
  proteinBias: number;
  recoveryQuality: number;
};

export type PreviewAssistedFoodDraft = {
  name: string;
  description: string;
  details?: string;
  serving: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  photoAttached: boolean;
  photoUri?: string;
  photoKind?: PreviewFoodPhotoKind;
  barcode?: string;
};

export type PreviewOverlay =
  | null
  | { type: 'search' }
  | { type: 'log-food'; templateId: string; date?: string; actionKey?: string }
  | { type: 'food-details'; context: PreviewFoodDetailsContext; logId?: string; templateId?: string }
  | { type: 'history-day'; date: string }
  | { type: 'adjustment-add-food'; date: string }
  | { type: 'weight-checkin' }
  | { type: 'manual-food'; source: 'manual' | 'photo' | 'barcode' | 'voice'; templateId?: string; draft?: PreviewAssistedFoodDraft }
  | { type: 'camera'; mode: 'photo' | 'barcode' }
  | { type: 'voice' }
  | { type: 'edit-scenario' }
  | { type: 'auto-log'; templateId: string }
  | { type: 'manage-menu'; templateId: string }
  | { type: 'confirm'; subject: string; action: 'delete-template' | 'delete-account' | 'delete-food-log' | 'delete-weight-checkin'; templateId?: string; logId?: string; checkInId?: string };

export type PreviewQuickLogActionState = null | {
  templateId: string;
  actionKey: string;
  status: 'loading' | 'success';
};

export type PreviewAssistedEntryKind = 'photo' | 'barcode' | 'voice';

export type PreviewPreferences = {
  notifications: {
    dailyReminder: boolean;
    reminderTime: string;
    weeklyInsights: boolean;
    accountAlerts: boolean;
  };
  cookies: {
    analytics: boolean;
    personalization: boolean;
    marketing: boolean;
  };
};

export type PreviewToast = null | {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
};

export type PreviewState = {
  phase: PreviewPhase;
  loginMethod: '' | 'google' | 'facebook' | 'magic-email';
  onboardingStep: number;
  onboarding: PreviewOnboardingDraft;
  route: PreviewRoute;
  routeHistory: PreviewRoute[];
  foodMode: PreviewFoodMode;
  insightsMode: PreviewInsightsMode;
  historyMode: PreviewHistoryMode;
  adjustmentDate: string;
  homeDate: string;
  historyRange: PreviewRangeSelection;
  historyCustomRange: { start: string; end: string };
  insightsRange: PreviewRangeSelection;
  insightsCustomRange: { start: string; end: string };
  themeMode: PreviewThemeMode;
  accent: PreviewAccentName;
  scenario: PreviewScenarioKey;
  premium: boolean;
  profile: PreviewProfile;
  foodTemplates: PreviewFoodTemplate[];
  foodLogs: PreviewFoodLog[];
  weightCheckIns: PreviewWeightCheckIn[];
  simulator: PreviewSimulatorState;
  preferences: PreviewPreferences;
  assistedUsage: Record<PreviewAssistedEntryKind, number>;
  quickLogAction: PreviewQuickLogActionState;
  overlay: PreviewOverlay;
  toast: PreviewToast;
  nextId: number;
};
