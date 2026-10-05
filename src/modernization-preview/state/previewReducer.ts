import {
  previewFoodLogs,
  previewFoodTemplates,
  previewProfile,
  previewSimulator,
  previewWeightCheckIns,
  createPreviewOnboardingDraft,
} from './fixtures';
import type {
  MealCategory,
  PreviewFoodMode,
  PreviewInsightsMode,
  PreviewHistoryMode,
  PreviewOverlay,
  PreviewRoute,
  PreviewScenarioKey,
  PreviewState,
  PreviewAutoLogOccurrence,
  PreviewAssistedEntryKind,
} from './types';
import type { PreviewAccentName, PreviewThemeMode } from '../foundation/tokens';

export type PreviewAction =
  | { type: 'START_ONBOARDING'; method: 'google' | 'facebook' | 'magic-email' }
  | { type: 'SET_ONBOARDING_FIELD'; key: keyof PreviewState['onboarding']; value: string }
  | { type: 'SET_ONBOARDING_STEP'; step: number }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'NAVIGATE'; route: PreviewRoute; replace?: boolean }
  | { type: 'BACK' }
  | { type: 'SET_THEME'; mode: PreviewThemeMode }
  | { type: 'SET_ACCENT'; accent: PreviewAccentName }
  | { type: 'SET_FOOD_MODE'; mode: PreviewFoodMode }
  | { type: 'SET_INSIGHTS_MODE'; mode: PreviewInsightsMode }
  | { type: 'SET_HISTORY_MODE'; mode: PreviewHistoryMode }
  | { type: 'SET_ADJUSTMENT_DATE'; date: string }
  | { type: 'SET_HOME_DATE'; date: string }
  | { type: 'SET_HISTORY_RANGE'; range: PreviewState['historyRange']; customRange?: { start: string; end: string } }
  | { type: 'SET_INSIGHTS_RANGE'; range: PreviewState['insightsRange']; customRange?: { start: string; end: string } }
  | { type: 'SET_OVERLAY'; overlay: PreviewOverlay }
  | { type: 'LOG_FOOD'; templateId: string; category: MealCategory; servings?: number; actionKey?: string }
  | { type: 'LOG_FOOD_ON_DATE'; templateId: string; category: MealCategory; date: string; servings?: number }
  | { type: 'DELETE_FOOD_LOG'; logId: string }
  | { type: 'ADD_WEIGHT_CHECKIN'; weightKg: number; photoAttached?: boolean }
  | { type: 'DELETE_WEIGHT_CHECKIN'; checkInId: string }
  | { type: 'TOGGLE_TEMPLATE'; templateId: string }
  | { type: 'DELETE_TEMPLATE'; templateId: string }
  | { type: 'TOGGLE_AUTO_LOG'; templateId: string }
  | { type: 'SAVE_AUTO_LOG'; templateId: string; enabled: boolean; occurrences?: PreviewAutoLogOccurrence[]; startDate?: string; endDate?: string; days?: string[] }
  | { type: 'SAVE_MANUAL_FOOD'; templateId?: string; name: string; description: string; details?: string; photoAttached?: boolean; photoUri?: string; photoKind?: PreviewState['foodTemplates'][number]['photoKind']; serving: string; calories: number; proteinG: number; carbsG: number; fatG: number; category: MealCategory; saveAsTemplate: boolean }
  | { type: 'UPDATE_TEMPLATE'; templateId: string; patch: Partial<Pick<PreviewState['foodTemplates'][number], 'name' | 'description' | 'details' | 'photoAttached' | 'photoUri' | 'photoKind' | 'serving' | 'calories' | 'proteinG' | 'carbsG' | 'fatG'>> }
  | { type: 'UPDATE_PROFILE'; key: Exclude<keyof PreviewState['profile'], 'nutritionTargets'>; value: string | number }
  | { type: 'UPDATE_NUTRITION_TARGETS'; targets: PreviewState['profile']['nutritionTargets'] }
  | { type: 'UPDATE_SIMULATOR'; key: keyof PreviewState['simulator']; value: string | number }
  | { type: 'SET_SCENARIO'; scenario: PreviewScenarioKey }
  | { type: 'SET_QUICK_LOG_ACTION'; templateId: string; actionKey: string; status: 'loading' | 'success' }
  | { type: 'CLEAR_QUICK_LOG_ACTION' }
  | { type: 'UPDATE_NOTIFICATION_PREFERENCES'; patch: Partial<PreviewState['preferences']['notifications']> }
  | { type: 'UPDATE_COOKIE_PREFERENCES'; patch: Partial<PreviewState['preferences']['cookies']> }
  | { type: 'INCREMENT_ASSISTED_USAGE'; kind: PreviewAssistedEntryKind }
  | { type: 'SET_TOAST'; message: string; tone?: 'success' | 'info' | 'error' }
  | { type: 'CLEAR_TOAST' }
  | { type: 'SIGN_OUT_PREVIEW' }
  | { type: 'RESET_PREVIEW' };

function cloneTemplates() {
  return previewFoodTemplates.map((item) => ({
    ...item,
    autoLogDays: item.autoLogDays ? [...item.autoLogDays] : undefined,
    autoLogOccurrences: item.autoLogOccurrences.map((occurrence) => ({ ...occurrence })),
  }));
}

function cloneLogs() {
  return previewFoodLogs.map((item) => ({ ...item }));
}

function cloneWeights() {
  return previewWeightCheckIns.map((item) => ({ ...item }));
}

function cloneProfile() {
  return {
    ...previewProfile,
    nutritionTargets: { ...previewProfile.nutritionTargets },
  };
}

function cloneSimulator() {
  return { ...previewSimulator };
}

function previewTimestamp(sequence: number) {
  const base = Date.UTC(2026, 8, 27, 12, 0, 0);
  return new Date(base + sequence * 60_000).toISOString();
}

function normalizeServings(value?: number) {
  if (!Number.isFinite(value) || !value) return 1;
  return Math.max(0.25, Math.min(12, Math.round(value * 4) / 4));
}

function scaleNutrition(value: number, servings: number) {
  const scaled = value * servings;
  return Number.isInteger(scaled) ? scaled : Math.round(scaled * 10) / 10;
}

function loggedServingLabel(baseServing: string, servings: number) {
  if (servings === 1) return baseServing;
  const amount = Number.isInteger(servings) ? servings.toFixed(0) : servings.toFixed(2).replace(/0$/, '');
  return `${amount} servings · ${baseServing} each`;
}

function withToast(state: PreviewState, message: string, tone: 'success' | 'info' | 'error' = 'success') {
  return {
    ...state,
    toast: { id: state.nextId, message, tone },
    nextId: state.nextId + 1,
  };
}

function applyScenario(state: PreviewState, scenario: PreviewScenarioKey): PreviewState {
  const base: PreviewState = {
    ...state,
    scenario,
    overlay: null,
    foodTemplates: cloneTemplates(),
    foodLogs: cloneLogs(),
    weightCheckIns: cloneWeights(),
    profile: cloneProfile(),
    simulator: cloneSimulator(),
    preferences: {
      notifications: { ...state.preferences.notifications },
      cookies: { ...state.preferences.cookies },
    },
    assistedUsage: { ...state.assistedUsage },
    quickLogAction: null,
  };

  switch (scenario) {
    case 'premium-trial':
      return { ...base, premium: true };
    case 'empty-new-user':
      return {
        ...base,
        premium: false,
        foodLogs: [],
        weightCheckIns: [],
        foodTemplates: base.foodTemplates.slice(0, 2).map((item) => ({ ...item, loggedCount: 0 })),
      };
    case 'rich-history':
      return {
        ...base,
        premium: true,
        foodLogs: [
          ...base.foodLogs,
          ...Array.from({ length: 12 }, (_, index) => ({
            id: `rich-${index}`,
            templateId: index % 2 === 0 ? 'food-chicken' : 'food-oats',
            name: index % 2 === 0 ? 'Chicken Breast' : 'Oats',
            category: index % 3 === 0 ? 'Dinner' as const : index % 2 === 0 ? 'Lunch' as const : 'Breakfast' as const,
            timestamp: new Date(Date.UTC(2026, 8, Math.max(10, 26 - index), 12, 30)).toISOString(),
            calories: index % 2 === 0 ? 165 : 150,
            proteinG: index % 2 === 0 ? 31 : 5,
            carbsG: index % 2 === 0 ? 0 : 27,
            fatG: index % 2 === 0 ? 4 : 3,
          })),
        ],
      };
    case 'sparse-weight':
      return {
        ...base,
        premium: false,
        weightCheckIns: cloneWeights().slice(0, 2),
      };
    case 'auto-log-configured':
      return {
        ...base,
        premium: true,
        foodMode: 'auto-log',
      };
    case 'async-error-quota':
      return withToast({ ...base, premium: false, assistedUsage: { photo: 3, barcode: 5, voice: 3 } }, 'Preview quota reached. Retry or change the review scenario.', 'error');
    case 'theme-accent-review':
      return {
        ...base,
        premium: true,
        route: 'preview-controls',
        routeHistory: ['more'],
      };
    case 'destructive-review':
      return {
        ...base,
        premium: false,
        route: 'delete-account',
        routeHistory: ['more'],
      };
    case 'baseline-free':
    default:
      return { ...base, premium: false };
  }
}

export function previewReducer(state: PreviewState, action: PreviewAction): PreviewState {
  switch (action.type) {
    case 'START_ONBOARDING':
      return {
        ...state,
        phase: 'onboarding',
        loginMethod: action.method,
        onboardingStep: 0,
        overlay: null,
      };
    case 'SET_ONBOARDING_FIELD':
      return {
        ...state,
        onboarding: { ...state.onboarding, [action.key]: action.value } as PreviewState['onboarding'],
      };
    case 'SET_ONBOARDING_STEP':
      return { ...state, onboardingStep: Math.max(0, Math.min(action.step, 11)) };
    case 'COMPLETE_ONBOARDING': {
      const currentWeight = Number(state.onboarding.currentWeightKg) || state.profile.currentWeightKg;
      const targetWeight = Number(state.onboarding.targetWeightKg) || state.profile.targetWeightKg;
      const height = Number(state.onboarding.heightCm) || state.profile.heightCm;
      return {
        ...state,
        phase: 'authenticated',
        route: 'home',
        routeHistory: [],
        overlay: null,
        profile: {
          ...state.profile,
          name: state.onboarding.name || state.profile.name,
          gender: state.onboarding.gender,
          dateOfBirth: state.onboarding.dateOfBirth,
          heightCm: height,
          currentWeightKg: currentWeight,
          targetWeightKg: targetWeight,
          activityLevel: state.onboarding.activityLevel,
          goal: state.onboarding.goal,
        },
        simulator: {
          ...state.simulator,
          currentWeightKg: currentWeight,
          targetWeightKg: targetWeight,
        },
      };
    }
    case 'NAVIGATE': {
      if (action.route === state.route) return { ...state, overlay: null };
      const routeHistory = action.replace ? state.routeHistory : [...state.routeHistory, state.route].slice(-20);
      return { ...state, phase: 'authenticated', route: action.route, routeHistory, overlay: null };
    }
    case 'BACK': {
      const history = [...state.routeHistory];
      const previous = history.pop();
      return {
        ...state,
        route: previous || 'more',
        routeHistory: history,
        overlay: null,
      };
    }
    case 'SET_THEME':
      return { ...state, themeMode: action.mode };
    case 'SET_ACCENT':
      return { ...state, accent: action.accent };
    case 'SET_FOOD_MODE':
      return { ...state, foodMode: action.mode, overlay: null };
    case 'SET_INSIGHTS_MODE':
      return { ...state, insightsMode: action.mode, overlay: null };
    case 'SET_HISTORY_MODE':
      return { ...state, historyMode: action.mode, overlay: null };
    case 'SET_ADJUSTMENT_DATE':
      return { ...state, adjustmentDate: action.date };
    case 'SET_HOME_DATE':
      return { ...state, homeDate: action.date };
    case 'SET_HISTORY_RANGE':
      return { ...state, historyRange: action.range, historyCustomRange: action.customRange ? { ...action.customRange } : state.historyCustomRange };
    case 'SET_INSIGHTS_RANGE':
      return { ...state, insightsRange: action.range, insightsCustomRange: action.customRange ? { ...action.customRange } : state.insightsCustomRange };
    case 'SET_OVERLAY':
      return { ...state, overlay: action.overlay };
    case 'LOG_FOOD': {
      const template = state.foodTemplates.find((item) => item.id === action.templateId);
      if (!template) return state;
      const servings = normalizeServings(action.servings);
      const nextId = state.nextId + 1;
      const nextState: PreviewState = {
        ...state,
        nextId,
        overlay: null,
        quickLogAction: action.actionKey ? { templateId: template.id, actionKey: action.actionKey, status: 'success' } : null,
        foodLogs: [
          {
            id: `preview-log-${state.nextId}`,
            templateId: template.id,
            name: template.name,
            description: template.description,
            details: template.details,
            serving: loggedServingLabel(template.serving, servings),
            servings,
            photoAttached: template.photoAttached,
            category: action.category,
            timestamp: previewTimestamp(state.nextId),
            calories: scaleNutrition(template.calories, servings),
            proteinG: scaleNutrition(template.proteinG, servings),
            carbsG: scaleNutrition(template.carbsG, servings),
            fatG: scaleNutrition(template.fatG, servings),
          },
          ...state.foodLogs,
        ],
        foodTemplates: state.foodTemplates.map((item) => item.id === template.id
          ? { ...item, loggedCount: item.loggedCount + 1 }
          : item),
      };
      return withToast(nextState, `${template.name} logged as ${action.category}.`);
    }
    case 'LOG_FOOD_ON_DATE': {
      const template = state.foodTemplates.find((item) => item.id === action.templateId);
      if (!template) return state;
      const servings = normalizeServings(action.servings);
      const timestamp = `${action.date}T12:${String(state.nextId % 60).padStart(2, '0')}:00.000Z`;
      const nextState: PreviewState = {
        ...state,
        nextId: state.nextId + 1,
        overlay: null,
        foodLogs: [
          {
            id: `preview-history-log-${state.nextId}`,
            templateId: template.id,
            name: template.name,
            description: template.description,
            details: template.details,
            serving: loggedServingLabel(template.serving, servings),
            servings,
            photoAttached: template.photoAttached,
            category: action.category,
            timestamp,
            calories: scaleNutrition(template.calories, servings),
            proteinG: scaleNutrition(template.proteinG, servings),
            carbsG: scaleNutrition(template.carbsG, servings),
            fatG: scaleNutrition(template.fatG, servings),
          },
          ...state.foodLogs,
        ],
        foodTemplates: state.foodTemplates.map((item) => item.id === template.id ? { ...item, loggedCount: item.loggedCount + 1 } : item),
      };
      return withToast(nextState, `${template.name} added to ${action.date}.`);
    }
    case 'DELETE_FOOD_LOG':
      return withToast(
        { ...state, overlay: null, foodLogs: state.foodLogs.filter((item) => item.id !== action.logId) },
        'Food entry removed from Preview state.',
        'info',
      );
    case 'ADD_WEIGHT_CHECKIN': {
      if (!Number.isFinite(action.weightKg) || action.weightKg <= 0) return state;
      return withToast({
        ...state,
        weightCheckIns: [
          { id: `preview-weight-${state.nextId}`, timestamp: previewTimestamp(state.nextId), weightKg: action.weightKg, photoAttached: action.photoAttached },
          ...state.weightCheckIns,
        ],
        profile: { ...state.profile, currentWeightKg: action.weightKg },
        nextId: state.nextId + 1,
      }, 'Weight check-in added to Preview state.');
    }
    case 'DELETE_WEIGHT_CHECKIN':
      return withToast({
        ...state,
        overlay: null,
        weightCheckIns: state.weightCheckIns.filter((item) => item.id !== action.checkInId),
      }, 'Weight check-in removed from Preview state.', 'info');
    case 'TOGGLE_TEMPLATE':
      return {
        ...state,
        foodTemplates: state.foodTemplates.map((item) => item.id === action.templateId
          ? { ...item, enabled: !item.enabled }
          : item),
        overlay: null,
      };
    case 'DELETE_TEMPLATE':
      return withToast({
        ...state,
        foodTemplates: state.foodTemplates.filter((item) => item.id !== action.templateId),
        overlay: null,
      }, 'Template deleted from Preview state.', 'info');
    case 'TOGGLE_AUTO_LOG':
      return {
        ...state,
        foodTemplates: state.foodTemplates.map((item) => item.id === action.templateId
          ? { ...item, autoLogEnabled: !item.autoLogEnabled }
          : item),
      };
    case 'SAVE_AUTO_LOG':
      return withToast({
        ...state,
        foodTemplates: state.foodTemplates.map((item) => item.id === action.templateId
          ? {
              ...item,
              autoLogEnabled: action.enabled,
              autoLogStartDate: action.startDate ?? item.autoLogStartDate,
              autoLogEndDate: action.endDate ?? item.autoLogEndDate,
              autoLogDays: action.days ? [...action.days] : item.autoLogDays,
              autoLogOccurrences: action.occurrences ? action.occurrences.map((occurrence) => ({ ...occurrence })) : item.autoLogOccurrences,
            }
          : item),
        overlay: null,
      }, 'Auto-Log configuration saved in Preview state.');
    case 'SAVE_MANUAL_FOOD': {
      const templateId = action.templateId || `preview-template-${state.nextId}`;
      const existing = state.foodTemplates.find((item) => item.id === templateId);
      const template = {
        id: templateId,
        name: action.name || 'Preview Food',
        description: action.description,
        details: action.details,
        photoAttached: action.photoAttached,
        photoUri: action.photoUri,
        photoKind: action.photoKind,
        serving: action.serving || '1 serving',
        calories: Math.max(0, action.calories),
        proteinG: Math.max(0, action.proteinG),
        carbsG: Math.max(0, action.carbsG),
        fatG: Math.max(0, action.fatG),
        favorite: existing?.favorite || false,
        source: 'template' as const,
        enabled: true,
        createdAt: existing?.createdAt || previewTimestamp(state.nextId),
        loggedCount: (existing?.loggedCount || 0) + 1,
        autoLogEnabled: existing?.autoLogEnabled || false,
        autoLogOccurrences: existing?.autoLogOccurrences.map((occurrence) => ({ ...occurrence })) || [],
      };
      const nextTemplates = action.saveAsTemplate || existing
        ? existing
          ? state.foodTemplates.map((item) => item.id === templateId ? template : item)
          : [template, ...state.foodTemplates]
        : state.foodTemplates;
      return withToast({
        ...state,
        nextId: state.nextId + 1,
        overlay: null,
        foodTemplates: nextTemplates,
        foodLogs: [{
          id: `preview-log-${state.nextId}`,
          templateId,
          name: template.name,
          description: template.description,
          details: template.details,
          photoAttached: template.photoAttached,
          photoUri: template.photoUri,
          photoKind: template.photoKind,
          serving: template.serving,
          category: action.category,
          timestamp: previewTimestamp(state.nextId),
          calories: template.calories,
          proteinG: template.proteinG,
          carbsG: template.carbsG,
          fatG: template.fatG,
        }, ...state.foodLogs],
      }, `${template.name} logged${action.saveAsTemplate ? ' and saved as a Preview template' : ''}.`);
    }
    case 'UPDATE_TEMPLATE':
      return withToast({
        ...state,
        foodTemplates: state.foodTemplates.map((item) => item.id === action.templateId ? { ...item, ...action.patch } : item),
        overlay: null,
      }, 'Template updated in Preview state.');
    case 'UPDATE_PROFILE':
      return {
        ...state,
        profile: { ...state.profile, [action.key]: action.value },
      };
    case 'UPDATE_NUTRITION_TARGETS':
      return {
        ...state,
        profile: { ...state.profile, nutritionTargets: { ...action.targets } },
      };
    case 'UPDATE_SIMULATOR':
      return {
        ...state,
        simulator: { ...state.simulator, [action.key]: action.value },
      };
    case 'SET_SCENARIO':
      return applyScenario(state, action.scenario);
    case 'SET_QUICK_LOG_ACTION':
      return { ...state, quickLogAction: { templateId: action.templateId, actionKey: action.actionKey, status: action.status } };
    case 'CLEAR_QUICK_LOG_ACTION':
      return { ...state, quickLogAction: null };
    case 'UPDATE_NOTIFICATION_PREFERENCES':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          notifications: { ...state.preferences.notifications, ...action.patch },
        },
      };
    case 'UPDATE_COOKIE_PREFERENCES':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          cookies: { ...state.preferences.cookies, ...action.patch },
        },
      };
    case 'INCREMENT_ASSISTED_USAGE':
      return { ...state, assistedUsage: { ...state.assistedUsage, [action.kind]: state.assistedUsage[action.kind] + 1 } };
    case 'SET_TOAST':
      return withToast(state, action.message, action.tone || 'info');
    case 'CLEAR_TOAST':
      return { ...state, toast: null };
    case 'SIGN_OUT_PREVIEW':
      return {
        ...state,
        phase: 'login',
        loginMethod: '',
        onboardingStep: 0,
        route: 'home',
        routeHistory: [],
        overlay: null,
        toast: null,
        quickLogAction: null,
      };
    case 'RESET_PREVIEW':
      return {
        ...state,
        phase: 'login',
        loginMethod: '',
        onboardingStep: 0,
        onboarding: createPreviewOnboardingDraft(),
        route: 'home',
        routeHistory: [],
        foodMode: 'quick-log',
        insightsMode: 'insights',
        historyMode: 'history',
        adjustmentDate: '2026-09-26',
        homeDate: '2026-09-27',
        historyRange: '1M',
        historyCustomRange: { start: '2026-09-01', end: '2026-09-27' },
        insightsRange: '1M',
        insightsCustomRange: { start: '2026-09-01', end: '2026-09-27' },
        scenario: 'baseline-free',
        premium: false,
        profile: cloneProfile(),
        foodTemplates: cloneTemplates(),
        foodLogs: cloneLogs(),
        weightCheckIns: cloneWeights(),
        simulator: cloneSimulator(),
        preferences: {
          notifications: { dailyReminder: true, reminderTime: '20:00', weeklyInsights: false, accountAlerts: true },
          cookies: { analytics: true, personalization: true, marketing: false },
        },
        assistedUsage: { photo: 1, barcode: 2, voice: 1 },
        quickLogAction: null,
        overlay: null,
        toast: null,
        nextId: state.nextId + 1,
      };
    default:
      return state;
  }
}