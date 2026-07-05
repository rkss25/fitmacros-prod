import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockedStores = vi.hoisted(() => {
  const initialState = {
    daily: {
      todaySummary: null,
      todayEntries: [],
      todaySummaryLoading: false,
      todayEntriesLoading: false,
      todayError: '',
      historyDays: [],
      historyLoading: false,
      historyError: '',
      daySummaryLastFetchedAtByDay: {},
      dayEntriesLastFetchedAtByDay: {},
      historyLastFetchedAt: 0,
    },
    templates: {
      templates: [],
      templatesLoading: false,
      templateError: '',
      templatesLastFetchedAt: 0,
    },
    weightLogs: {
      weightLogsLoading: false,
    },
    programPhases: {
      programPhasesLoading: false,
    },
    billing: {
      billingLoading: false,
    },
    auth: {
      adminClaimsStatus: 'idle',
    },
    profile: {
      profile: {
        onboardingCompleted: true,
        profile: {
          sex: 'male',
          goal: 'maintain',
          dateOfBirth: '1990-01-01',
          heightCm: 178,
          currentWeightKg: 80,
          targetWeightKg: 80,
          activityLevel: 'moderate',
        },
      },
      profileLoading: false,
      profileLoadStatus: 'loaded',
    },
    target: {
      activeTarget: {
        goal: 'maintain',
        kcal: 2200,
        proteinG: 160,
        carbsG: 220,
        fatG: 73,
      },
      targetLoading: false,
      targetLoadStatus: 'loaded',
    },
  };

  const states = JSON.parse(JSON.stringify(initialState));

  const createHook = (storeKey) => {
    const hook = (selector = (state) => state) => selector(states[storeKey]);
    hook.setState = (patch) => {
      const nextPatch = typeof patch === 'function' ? patch(states[storeKey]) : patch;
      Object.assign(states[storeKey], nextPatch);
    };
    hook.getState = () => states[storeKey];
    return hook;
  };

  return {
    states,
    reset: () => {
      for (const key of Object.keys(initialState)) {
        states[key] = JSON.parse(JSON.stringify(initialState[key]));
      }
    },
    daily: createHook('daily'),
    templates: createHook('templates'),
    weightLogs: createHook('weightLogs'),
    programPhases: createHook('programPhases'),
    billing: createHook('billing'),
    auth: createHook('auth'),
    profile: createHook('profile'),
    target: createHook('target'),
  };
});

vi.mock('../../stores/dailyLogStore', () => ({
  useDailyLogStore: mockedStores.daily,
}));

vi.mock('../../stores/templateStore', () => ({
  useTemplateStore: mockedStores.templates,
}));

vi.mock('../../stores/weightLogStore', () => ({
  useWeightLogStore: mockedStores.weightLogs,
}));

vi.mock('../../stores/programPhaseStore', () => ({
  useProgramPhaseStore: mockedStores.programPhases,
}));

vi.mock('../../stores/billingStore', () => ({
  useBillingStore: mockedStores.billing,
}));

vi.mock('../../stores/authStore', () => ({
  useAuthStore: mockedStores.auth,
}));

vi.mock('../../stores/profileStore', () => ({
  useProfileStore: mockedStores.profile,
}));

vi.mock('../../stores/targetStore', () => ({
  useTargetStore: mockedStores.target,
}));

import InitialScreenReadinessBoundary from './InitialScreenReadinessBoundary';
import { getTodayKey } from '../../lib/utils/date';
import { initialScreenReadinessConfig } from './initialScreenReadinessConfig';

function renderMealsBoundary(routeKey = '/meals') {
  return (
    <InitialScreenReadinessBoundary screen="templates" routeKey={routeKey}>
      <div data-testid="meals-screen">Meals screen</div>
    </InitialScreenReadinessBoundary>
  );
}

async function settleMinimumDelay() {
  await act(async () => {
    vi.advanceTimersByTime(initialScreenReadinessConfig.initialScreenSettleMs + 1);
  });
}

describe('InitialScreenReadinessBoundary', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockedStores.reset();
  });

  afterEach(() => {
    cleanup();
    mockedStores.reset();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('keeps a code-shaped initial skeleton until the first screen data has settled', async () => {
    const { rerender } = render(renderMealsBoundary('/meals-initial'));

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();
    expect(screen.getByTestId('meals-screen')).toBeInTheDocument();

    await settleMinimumDelay();

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();

    await act(async () => {
      mockedStores.templates.setState({ templatesLastFetchedAt: Date.now() });
      rerender(renderMealsBoundary('/meals-initial'));
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
  });

  it('does not bring the initial skeleton back for later section-level reloads', async () => {
    const { rerender } = render(renderMealsBoundary('/meals-reload'));

    await act(async () => {
      mockedStores.templates.setState({ templatesLastFetchedAt: Date.now() });
      rerender(renderMealsBoundary('/meals-reload'));
    });
    await settleMinimumDelay();

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();

    await act(async () => {
      mockedStores.templates.setState({ templatesLoading: true });
      rerender(renderMealsBoundary('/meals-reload'));
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
    expect(screen.getByTestId('meals-screen')).toBeInTheDocument();
  });


  it('remembers a released screen key across remounts during the same app session', async () => {
    const { rerender, unmount } = render(renderMealsBoundary('/meals-session-release'));

    await settleMinimumDelay();

    await act(async () => {
      mockedStores.templates.setState({ templatesLastFetchedAt: Date.now() });
      rerender(renderMealsBoundary('/meals-session-release'));
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();

    unmount();

    render(renderMealsBoundary('/meals-session-release'));

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
    expect(screen.getByTestId('meals-screen')).toBeInTheDocument();
  });

  it('applies one full-screen readiness skeleton to Today until current-day data has settled', async () => {
    const todayKey = getTodayKey();
    const { rerender } = render(
      <InitialScreenReadinessBoundary screen="dashboard" routeKey="/today">
        <div data-testid="today-screen">Today screen</div>
      </InitialScreenReadinessBoundary>
    );

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();
    expect(screen.getByTestId('today-screen')).toBeInTheDocument();

    await settleMinimumDelay();

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();

    await act(async () => {
      mockedStores.daily.setState({
        daySummaryLastFetchedAtByDay: { [todayKey]: Date.now() },
        dayEntriesLastFetchedAtByDay: { [todayKey]: Date.now() },
        todaySummary: {
          dayId: todayKey,
          totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        },
      });
      rerender(
        <InitialScreenReadinessBoundary screen="dashboard" routeKey="/today">
          <div data-testid="today-screen">Today screen</div>
        </InitialScreenReadinessBoundary>
      );
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
    expect(screen.getByTestId('today-screen')).toBeInTheDocument();
    expect(initialScreenReadinessConfig.readinessScreens).toContain('dashboard');
  });

  it('keeps the first screen skeleton visible while the active lazy module is still loading', async () => {
    const todayKey = getTodayKey();
    const { rerender } = render(
      <InitialScreenReadinessBoundary screen="dashboard" routeKey="/today-module" externalLoading>
        <div data-testid="today-screen">Today screen</div>
      </InitialScreenReadinessBoundary>
    );

    await settleMinimumDelay();

    await act(async () => {
      mockedStores.daily.setState({
        daySummaryLastFetchedAtByDay: { [todayKey]: Date.now() },
        dayEntriesLastFetchedAtByDay: { [todayKey]: Date.now() },
        todaySummary: {
          dayId: todayKey,
          totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        },
      });
      rerender(
        <InitialScreenReadinessBoundary screen="dashboard" routeKey="/today-module" externalLoading>
          <div data-testid="today-screen">Today screen</div>
        </InitialScreenReadinessBoundary>
      );
    });

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();

    await act(async () => {
      rerender(
        <InitialScreenReadinessBoundary screen="dashboard" routeKey="/today-module" externalLoading={false}>
          <div data-testid="today-screen">Today screen</div>
        </InitialScreenReadinessBoundary>
      );
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
  });

  it('does not apply the readiness hold to lower-priority generic screens', () => {
    render(
      <InitialScreenReadinessBoundary screen="notifications" routeKey="/notifications">
        <div data-testid="generic-screen">Generic screen</div>
      </InitialScreenReadinessBoundary>
    );

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
    expect(screen.getByTestId('generic-screen')).toBeInTheDocument();
  });
});
