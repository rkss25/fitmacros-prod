import { describe, expect, it } from 'vitest';

import { PREVIEW_PRIMARY_ROUTES, PREVIEW_SEARCH_INDEX, findPreviewRoute } from '../navigation/routes';
import { createInitialPreviewState } from './fixtures';
import { previewReducer } from './previewReducer';

describe('Modernization Preview critical journey', () => {
  it('moves from Preview login through onboarding into freely navigable authenticated Preview state', () => {
    let state = createInitialPreviewState('login');

    state = previewReducer(state, { type: 'START_ONBOARDING', method: 'magic-email' });
    expect(state.phase).toBe('onboarding');
    expect(state.loginMethod).toBe('magic-email');

    state = previewReducer(state, { type: 'SET_ONBOARDING_FIELD', key: 'name', value: 'Preview Reviewer' });
    state = previewReducer(state, { type: 'SET_ONBOARDING_FIELD', key: 'currentWeightKg', value: '81.2' });
    state = previewReducer(state, { type: 'SET_ONBOARDING_FIELD', key: 'targetWeightKg', value: '74.5' });
    state = previewReducer(state, { type: 'COMPLETE_ONBOARDING' });

    expect(state).toMatchObject({
      phase: 'authenticated',
      route: 'home',
      routeHistory: [],
    });
    expect(state.profile).toMatchObject({
      name: 'Preview Reviewer',
      currentWeightKg: 81.2,
      targetWeightKg: 74.5,
    });

    for (const route of ['history', 'food', 'insights', 'more'] as const) {
      state = previewReducer(state, { type: 'NAVIGATE', route });
      expect(state.route).toBe(route);
      expect(state.phase).toBe('authenticated');
    }

    state = previewReducer(state, { type: 'NAVIGATE', route: 'support' });
    expect(state.route).toBe('support');
    state = previewReducer(state, { type: 'BACK' });
    expect(state.route).toBe('more');
  });

  it('keeps Preview mutations local and restores deterministic fixture data on reset', () => {
    const initial = createInitialPreviewState('main');
    const initialLogCount = initial.foodLogs.length;
    const initialWeightCount = initial.weightCheckIns.length;

    let state = previewReducer(initial, {
      type: 'LOG_FOOD',
      templateId: 'food-chicken',
      category: 'Dinner',
    });
    state = previewReducer(state, { type: 'ADD_WEIGHT_CHECKIN', weightKg: 77.9, photoAttached: true });

    expect(state.foodLogs).toHaveLength(initialLogCount + 1);
    expect(state.weightCheckIns).toHaveLength(initialWeightCount + 1);
    expect(initial.foodLogs).toHaveLength(initialLogCount);
    expect(initial.weightCheckIns).toHaveLength(initialWeightCount);

    state = previewReducer(state, { type: 'RESET_PREVIEW' });
    expect(state.phase).toBe('login');
    expect(state.route).toBe('home');
    expect(state.foodLogs).toHaveLength(initialLogCount);
    expect(state.weightCheckIns).toHaveLength(initialWeightCount);
  });

  it('keeps the searchable Preview route inventory complete and unique', () => {
    expect(PREVIEW_PRIMARY_ROUTES.map((item) => item.route)).toEqual([
      'home',
      'history',
      'food',
      'insights',
      'more',
    ]);

    const routes = PREVIEW_SEARCH_INDEX.map((item) => item.route);
    expect(new Set(routes).size).toBe(routes.length);
    for (const route of routes) {
      expect(findPreviewRoute(route)).toMatchObject({ route });
    }
  });

  it('returns to Preview login without touching fixture-backed review data when signing out', () => {
    let state = createInitialPreviewState('main');
    state = previewReducer(state, { type: 'SET_THEME', mode: 'dark' });
    state = previewReducer(state, { type: 'SET_ACCENT', accent: 'indigo' });
    state = previewReducer(state, { type: 'NAVIGATE', route: 'profile' });
    state = previewReducer(state, { type: 'SIGN_OUT_PREVIEW' });

    expect(state.phase).toBe('login');
    expect(state.route).toBe('home');
    expect(state.routeHistory).toEqual([]);
    expect(state.themeMode).toBe('dark');
    expect(state.accent).toBe('indigo');
  });
});
