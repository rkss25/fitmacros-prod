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

import InitialScreenReadinessBoundary from './InitialScreenReadinessBoundary';
import { initialScreenReadinessConfig } from './initialScreenReadinessConfig';
import { getTodayKey } from '../../lib/utils/date';

function renderMealsBoundary() {
  return (
    <InitialScreenReadinessBoundary screen="templates" routeKey="/meals">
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
    const { rerender } = render(renderMealsBoundary());

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();
    expect(screen.getByTestId('meals-screen')).toBeInTheDocument();

    await settleMinimumDelay();

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();

    await act(async () => {
      mockedStores.templates.setState({ templatesLastFetchedAt: Date.now() });
      rerender(renderMealsBoundary());
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
  });

  it('does not bring the initial skeleton back for later section-level reloads', async () => {
    const { rerender } = render(renderMealsBoundary());

    await act(async () => {
      mockedStores.templates.setState({ templatesLastFetchedAt: Date.now() });
      rerender(renderMealsBoundary());
    });
    await settleMinimumDelay();

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();

    await act(async () => {
      mockedStores.templates.setState({ templatesLoading: true });
      rerender(renderMealsBoundary());
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
    expect(screen.getByTestId('meals-screen')).toBeInTheDocument();
  });

  it('keeps Today skeleton active until both current-day summary and entries settle', async () => {
    const todayKey = getTodayKey();
    const TodayBoundary = () => (
      <InitialScreenReadinessBoundary screen="dashboard" routeKey="/today">
        <div data-testid="today-screen">Today screen</div>
      </InitialScreenReadinessBoundary>
    );

    const { rerender } = render(<TodayBoundary />);

    await settleMinimumDelay();
    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();

    await act(async () => {
      mockedStores.daily.setState({
        todaySummary: { dayId: todayKey },
        daySummaryLastFetchedAtByDay: { [todayKey]: Date.now() },
      });
      rerender(<TodayBoundary />);
    });

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();

    await act(async () => {
      mockedStores.daily.setState({
        dayEntriesLastFetchedAtByDay: { [todayKey]: Date.now() },
      });
      rerender(<TodayBoundary />);
    });

    expect(screen.queryByRole('status', { name: 'Loading screen' })).not.toBeInTheDocument();
  });

  it('does not release Today skeleton for stale previous-day summary data', async () => {
    const todayKey = getTodayKey();
    const staleDayKey = todayKey === '2026-07-05' ? '2026-07-04' : '2026-07-05';
    const TodayBoundary = () => (
      <InitialScreenReadinessBoundary screen="dashboard" routeKey="/today">
        <div data-testid="today-screen">Today screen</div>
      </InitialScreenReadinessBoundary>
    );

    const { rerender } = render(<TodayBoundary />);

    await settleMinimumDelay();

    await act(async () => {
      mockedStores.daily.setState({
        todaySummary: { dayId: staleDayKey },
        daySummaryLastFetchedAtByDay: { [staleDayKey]: Date.now() },
        dayEntriesLastFetchedAtByDay: { [todayKey]: Date.now() },
      });
      rerender(<TodayBoundary />);
    });

    expect(screen.getByRole('status', { name: 'Loading screen' })).toBeInTheDocument();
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
