import { describe, expect, it } from 'vitest';

import { createInitialPreviewState } from './fixtures';
import { previewReducer } from './previewReducer';

describe('Modernization Preview reducer', () => {
  it('keeps login/onboarding/authenticated transitions entirely local', () => {
    let state = createInitialPreviewState();
    state = previewReducer(state, { type: 'START_ONBOARDING', method: 'google' });
    expect(state.phase).toBe('onboarding');

    state = previewReducer(state, { type: 'SET_ONBOARDING_FIELD', key: 'name', value: 'Preview User' });
    state = previewReducer(state, { type: 'COMPLETE_ONBOARDING' });
    expect(state.phase).toBe('authenticated');
    expect(state.route).toBe('home');
    expect(state.profile.name).toBe('Preview User');
  });

  it('mutates preview logs without touching fixture constants', () => {
    const initial = createInitialPreviewState();
    const next = previewReducer(initial, { type: 'LOG_FOOD', templateId: 'food-chicken', category: 'Dinner' });
    expect(next.foodLogs).toHaveLength(initial.foodLogs.length + 1);
    expect(next.foodLogs[0]?.category).toBe('Dinner');
    expect(initial.foodLogs).toHaveLength(createInitialPreviewState().foodLogs.length);
  });


  it('preserves manual photo and details through logging without a saved template', () => {
    const initial = createInitialPreviewState();
    const next = previewReducer(initial, {
      type: 'SAVE_MANUAL_FOOD', name: 'Lunch bowl', description: 'Rice and vegetables',
      details: 'Estimated for the weighed cooked portion.', serving: '250 g', photoAttached: true,
      calories: 400, proteinG: 20, carbsG: 50, fatG: 12, category: 'Lunch', saveAsTemplate: false,
    });
    expect(next.foodTemplates).toEqual(initial.foodTemplates);
    expect(next.foodLogs[0]).toMatchObject({ name: 'Lunch bowl', serving: '250 g', photoAttached: true, details: 'Estimated for the weighed cooked portion.' });
    expect(initial.foodLogs).toHaveLength(next.foodLogs.length - 1);
  });

  it('keeps a record until confirmation and preserves it when confirmation closes', () => {
    const initial = createInitialPreviewState();
    const log = initial.foodLogs[0];
    const opened = previewReducer(initial, { type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: log.name, action: 'delete-food-log', logId: log.id } });
    expect(opened.foodLogs).toEqual(initial.foodLogs);
    const cancelled = previewReducer(opened, { type: 'SET_OVERLAY', overlay: null });
    expect(cancelled.foodLogs).toEqual(initial.foodLogs);
  });

  it('keeps More and its deep routes navigable through the shared preview router', () => {
    let state = createInitialPreviewState();
    state = previewReducer(state, { type: 'NAVIGATE', route: 'more' });
    expect(state.phase).toBe('authenticated');
    expect(state.route).toBe('more');

    state = previewReducer(state, { type: 'NAVIGATE', route: 'support' });
    expect(state.route).toBe('support');
    expect(state.routeHistory.at(-1)).toBe('more');

    state = previewReducer(state, { type: 'BACK' });
    expect(state.route).toBe('more');
  });

  it('preserves Home mode and Weight range as Preview-local structural state', () => {
    let state = createInitialPreviewState();
    state = previewReducer(state, { type: 'SET_HOME_MODE', mode: 'weight' });
    state = previewReducer(state, { type: 'SET_HOME_WEIGHT_RANGE', range: '3M' });
    expect(state.homeMode).toBe('weight');
    expect(state.homeWeightRange).toBe('3M');

    state = previewReducer(state, { type: 'SET_HOME_MODE', mode: 'nutrients' });
    state = previewReducer(state, { type: 'SET_HOME_DATE', date: '2026-09-26' });
    expect(state.homeMode).toBe('nutrients');
    expect(state.homeDate).toBe('2026-09-26');
  });

  it('supports independent theme/accent and scenario review state', () => {
    let state = createInitialPreviewState();
    state = previewReducer(state, { type: 'SET_THEME', mode: 'dark' });
    state = previewReducer(state, { type: 'SET_ACCENT', accent: 'burgundy' });
    state = previewReducer(state, { type: 'SET_SCENARIO', scenario: 'premium-trial' });
    expect(state.themeMode).toBe('dark');
    expect(state.accent).toBe('burgundy');
    expect(state.premium).toBe(true);
  });
});

describe('Modernization Preview deterministic fixtures', () => {
  it('preserves appearance preference while reset restores temporary onboarding data', () => {
    let state = createInitialPreviewState();
    state = previewReducer(state, { type: 'SET_THEME', mode: 'dark' });
    state = previewReducer(state, { type: 'SET_ACCENT', accent: 'indigo' });
    state = previewReducer(state, { type: 'SET_ONBOARDING_FIELD', key: 'name', value: 'Changed Preview User' });
    state = previewReducer(state, { type: 'RESET_PREVIEW' });

    expect(state.phase).toBe('login');
    expect(state.onboarding.name).toBe('Alex');
    expect(state.themeMode).toBe('dark');
    expect(state.accent).toBe('indigo');
  });

  it('supports multiple temporary Auto-Log occurrences for one template', () => {
    const initial = createInitialPreviewState();
    const next = previewReducer(initial, {
      type: 'SAVE_AUTO_LOG',
      templateId: 'food-chicken',
      enabled: true,
      startDate: '2026-10-01',
      endDate: '2026-12-31',
      days: ['Mon', 'Wed', 'Fri'],
      occurrences: [
        { id: 'preview-breakfast', category: 'Breakfast', time: '08:00', servings: 1 },
        { id: 'preview-dinner', category: 'Dinner', time: '19:00', servings: 1.5 },
      ],
    });
    const template = next.foodTemplates.find((item) => item.id === 'food-chicken');
    expect(template?.autoLogOccurrences).toHaveLength(2);
    expect(template?.autoLogOccurrences[1]?.category).toBe('Dinner');
    expect(template?.autoLogStartDate).toBe('2026-10-01');
    expect(template?.autoLogEndDate).toBe('2026-12-31');
    expect(template?.autoLogDays).toEqual(['Mon', 'Wed', 'Fri']);
  });


  it('tracks assisted-entry usage only in temporary Preview state', () => {
    const initial = createInitialPreviewState();
    const next = previewReducer(initial, { type: 'INCREMENT_ASSISTED_USAGE', kind: 'voice' });
    expect(next.assistedUsage.voice).toBe(initial.assistedUsage.voice + 1);
    expect(initial.assistedUsage.voice).toBe(1);
  });

  it('routes the destructive review fixture into the shared confirmation path', () => {
    const initial = createInitialPreviewState();
    const next = previewReducer(initial, { type: 'SET_SCENARIO', scenario: 'destructive-review' });
    expect(next.route).toBe('delete-account');
    expect(next.routeHistory).toEqual(['more']);
  });
});