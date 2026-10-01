import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const defaultActiveTarget = {
  kcal: 2200,
  proteinG: 160,
  carbsG: 220,
  fatG: 73,
  goal: 'maintain',
  currentWeightKg: 80,
  targetWeightKg: 78,
};

const mockStoreValues = {
  user: { uid: 'user_123' },
  activeTarget: { ...defaultActiveTarget },
  todayTotals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  todayEntries: [],
  todaySummaryLoading: false,
  todayEntriesLoading: false,
  todayError: '',
  historyDays: [],
  coachingHistoryDays: [],
  dashboardLogExpanded: true,
  heroWidgets: ['calories'],
  highlightWidgets: [],
  templates: [],
};

const refreshTodayLog = vi.fn(() => Promise.resolve());
const originalMatchMedia = window.matchMedia;

vi.mock('recharts', () => ({
  Cell: ({ fill, fillOpacity, ...props }) =>
    React.createElement('span', {
      'data-recharts-component': 'Cell',
      'data-ring-segment': props['data-ring-segment'],
      'data-fill': fill,
      'data-fill-opacity': String(fillOpacity ?? 1),
    }),
  Pie: ({ children, cornerRadius, data = [], innerRadius, outerRadius, ...props }) =>
    React.createElement(
      'div',
      {
        'data-recharts-component': 'Pie',
        'data-ring-layer': props['data-ring-layer'],
        'data-corner-radius': String(cornerRadius ?? ''),
        'data-inner-radius': String(innerRadius ?? ''),
        'data-outer-radius': String(outerRadius ?? ''),
        'data-chart-data': JSON.stringify(
          data.map((entry) => ({
            name: entry.name,
            value: entry.value,
            fill: entry.fill,
            opacity: entry.opacity,
          }))
        ),
      },
      children
    ),
  PieChart: ({ children, width, height }) =>
    React.createElement(
      'div',
      {
        'data-recharts-component': 'PieChart',
        'data-width': String(width ?? ''),
        'data-height': String(height ?? ''),
      },
      children
    ),
  ResponsiveContainer: ({ children, aspect, width }) =>
    React.createElement(
      'div',
      {
        'data-recharts-component': 'ResponsiveContainer',
        'data-aspect': String(aspect ?? ''),
        'data-width': String(width ?? ''),
      },
      children
    ),
  Sector: () => React.createElement('span', { 'data-recharts-component': 'Sector' }),
}));

function getRingByLabel(name) {
  return screen.getByRole('img', { name });
}

function getPieLayer(ring, layer) {
  return ring.querySelector(`[data-recharts-component="Pie"][data-ring-layer="${layer}"]`);
}

function getPieData(pie) {
  return JSON.parse(pie?.getAttribute('data-chart-data') || '[]');
}

function expectRechartsRing(ring) {
  const pieChart = ring.querySelector('[data-recharts-component="PieChart"]');

  expect(ring).toHaveAttribute('data-chart-engine', 'recharts');
  expect(ring.querySelector('[data-recharts-component="ResponsiveContainer"]')).not.toBeInTheDocument();
  expect(pieChart).toBeInTheDocument();
  expect(pieChart).toHaveAttribute('data-width', '120');
  expect(pieChart).toHaveAttribute('data-height', '120');
}

function expectStaticNeutralTrack(ring) {
  const trackPie = getPieLayer(ring, 'track');

  expect(trackPie).toBeInTheDocument();
  expect(trackPie).toHaveAttribute('data-corner-radius', '0');
  expect(getPieData(trackPie)).toEqual([
    {
      name: 'Track',
      value: 1,
      fill: 'var(--subtle-darker-background)',
      opacity: 1,
    },
  ]);
}

function expectRoundedArcLayer(ring, layer) {
  const pie = getPieLayer(ring, layer);

  expect(pie).toBeInTheDocument();
  expect(Number(pie.getAttribute('data-corner-radius'))).toBeGreaterThan(0);
}

function installDesktopHoverMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: query === '(hover: hover) and (pointer: fine)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockStoreValues.user,
}));

vi.mock('../../stores/templateStore.selectors', () => ({
  useTemplates: () => mockStoreValues.templates,
  useSetTemplateFavoriteAction: () => vi.fn(() => Promise.resolve(true)),
}));

vi.mock('../../stores/profileStore.selectors', () => ({
  useProfileRecord: () => ({
    onboardingCompleted: true,
    profile: {
      sex: 'male',
      goal: 'maintain',
      heightCm: 178,
      currentWeightKg: 80,
      targetWeightKg: 78,
      activityLevel: 'moderate',
      dateOfBirth: '1990-01-01',
    },
  }),
  useProfileLoading: () => false,
  useProfileLoadStatus: () => 'loaded',
}));

vi.mock('../../stores/targetStore.selectors', () => ({
  useEngineTargetState: () => ({ active: mockStoreValues.activeTarget }),
  useTargetLoading: () => mockStoreValues.targetLoading,
  useTargetLoadStatus: () => mockStoreValues.targetLoadStatus,
}));

vi.mock('../../stores/coreEngine.selectors', () => ({
  useCoreEngineOutput: () => ({ behavior: {}, progress: {}, adaptive: {}, recommendations: {} }),
}));

vi.mock('../../stores/dailyLogStore.selectors', () => ({
  useTodayTotals: () => mockStoreValues.todayTotals,
  useTodayEntries: () => mockStoreValues.todayEntries,
  useTodaySummaryLoading: () => mockStoreValues.todaySummaryLoading,
  useTodayEntriesLoading: () => mockStoreValues.todayEntriesLoading,
  useTodaySummarySettled: () => mockStoreValues.todaySummarySettled,
  useTodayEntriesSettled: () => mockStoreValues.todayEntriesSettled,
  useTodayError: () => mockStoreValues.todayError,
  useClearTodayErrorAction: () => vi.fn(),
  useRemoveDayEntryAction: () => vi.fn(() => Promise.resolve()),
  useHistoryDays: () => mockStoreValues.historyDays,
  useCoachingHistoryDaysForUser: () => mockStoreValues.coachingHistoryDays,
  useLoadHistoryDaysAction: () => vi.fn(() => Promise.resolve()),
  useRefreshTodayLogAction: () => refreshTodayLog,
}));

vi.mock('../../stores/uiStore.selectors', async (importActual) => {
  const actual = await importActual();

  return {
    ...actual,
    useDashboardHeroWidgets: () => mockStoreValues.heroWidgets,
    useDashboardHighlightWidgets: () => mockStoreValues.highlightWidgets,
    useSetDashboardHighlightWidgetsAction: () => vi.fn(),
    useToggleDashboardHeroWidgetAction: () => vi.fn(),
    useDashboardLogExpanded: () => mockStoreValues.dashboardLogExpanded,
    useSetDashboardLogExpandedAction: () => vi.fn(),
    useResolveFeedbackAction: () => vi.fn(),
    useShowFeedbackToastAction: () => vi.fn(),
    useSetActiveTabAction: () => vi.fn(),
  };
});

vi.mock('../../stores/billingStore.selectors', () => ({
  useFeatureAllowed: () => false,
  usePlanKey: () => 'free',
}));

vi.mock('../../components/ads/AdSlot', () => ({
  default: () => <div>ad-slot</div>,
}));

const { default: DashboardScreen } = await import('./DashboardScreen');

describe('DashboardScreen', () => {
  beforeEach(() => {
    installDesktopHoverMatchMedia();
    vi.clearAllMocks();
    mockStoreValues.activeTarget = { ...defaultActiveTarget };
    mockStoreValues.todayTotals = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
    mockStoreValues.todayEntries = [];
    mockStoreValues.todaySummarySettled = true;
    mockStoreValues.todayEntriesSettled = true;
    mockStoreValues.targetLoading = false;
    mockStoreValues.targetLoadStatus = 'loaded';
    mockStoreValues.historyDays = [];
    mockStoreValues.coachingHistoryDays = [];
    mockStoreValues.todayError = '';
    mockStoreValues.templates = [];
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: originalMatchMedia,
    });
  });

  it('renders meal-category logged foods when today logs exist', async () => {
    mockStoreValues.todayEntries = [
      { id: '1', name: 'Chicken', loggedAt: '2026-04-01T10:00:00Z', kcal: 120 },
      { id: '2', name: 'Rice', loggedAt: '2026-04-01T12:00:00Z', kcal: 260 },
    ];
    mockStoreValues.todayTotals = {
      kcal: 380,
      proteinG: 35,
      carbsG: 50,
      fatG: 6,
    };

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getByLabelText('Logged foods by meal')).toBeInTheDocument();
      expect(screen.queryByText('Logged foods')).not.toBeInTheDocument();
      expect(screen.getByText('Breakfast')).toBeInTheDocument();
      expect(screen.getByText('Lunch')).toBeInTheDocument();
      expect(screen.getByText('Dinner')).toBeInTheDocument();
      expect(screen.getByText('Snack')).toBeInTheDocument();
      const deleteButtons = screen.getAllByRole('button', { name: /delete entry/i });
      expect(deleteButtons[0]).toHaveAttribute('data-surface', 'always');
      expect(deleteButtons[0]).toHaveAttribute('data-highlight', 'hover');
      expect(deleteButtons[0]).toHaveAttribute('data-highlight-surface', 'none');
      expect(deleteButtons[0]).toHaveAttribute('data-highlighted', 'false');
      expect(deleteButtons[0]).not.toHaveAttribute('data-tone');
      expect(deleteButtons[0]).not.toHaveAttribute('data-show-border');
      expect(deleteButtons[0].style.getPropertyValue('--icon-button-border-color')).toBe('');

      fireEvent.mouseEnter(deleteButtons[0]);

      expect(deleteButtons[0]).toHaveAttribute('data-interactive', 'true');
      expect(deleteButtons[0]).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('renders the redesigned today hero without the old overview label', async () => {
    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getAllByText(/kcal left/i).length).toBeGreaterThan(0);
      expect(screen.getByText('Eaten')).toBeInTheDocument();
      expect(screen.getByText('Burned')).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /calories progress/i })).toHaveAttribute(
        'data-chart-engine',
        'recharts'
      );
      expect(screen.getByRole('img', { name: /protein progress/i })).toHaveAttribute(
        'data-chart-engine',
        'recharts'
      );
      expect(screen.queryByText('OVERVIEW')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /customize/i })).not.toBeInTheDocument();
    });
  });

  it('uses the local Today hero placeholder instead of broken chart UI while summary data is not settled', async () => {
    mockStoreValues.todaySummarySettled = false;
    mockStoreValues.todayEntriesSettled = false;

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.queryByRole('img', { name: /calories progress/i })).not.toBeInTheDocument();
      expect(screen.getByLabelText('Today summary loading')).toBeInTheDocument();
      expect(screen.getByLabelText(/logged foods by meal/i)).toHaveAttribute('aria-label', 'Logged foods by meal');
    });
  });

  it('keeps the Today hero placeholder active until a real target is available', async () => {
    mockStoreValues.activeTarget = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
    mockStoreValues.targetLoading = false;
    mockStoreValues.targetLoadStatus = 'missing';

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.queryByRole('img', { name: /calories progress/i })).not.toBeInTheDocument();
      expect(screen.getByLabelText(/logged foods by meal/i)).toBeInTheDocument();
    });
  });

  it('keeps the Today hero placeholder active until all macro targets are usable', async () => {
    mockStoreValues.activeTarget = { kcal: 2200, proteinG: 160, carbsG: 0, fatG: 73 };
    mockStoreValues.targetLoading = false;
    mockStoreValues.targetLoadStatus = 'loaded';

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.queryByRole('img', { name: /carbs progress/i })).not.toBeInTheDocument();
      expect(screen.getByLabelText('Today summary loading')).toBeInTheDocument();
    });
  });

  it('keeps Today hero calorie and macro rings on Recharts with static neutral tracks', async () => {
    mockStoreValues.todayTotals = {
      kcal: 1100,
      proteinG: 80,
      carbsG: 110,
      fatG: 36.5,
    };

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      const calorieRing = getRingByLabel(/calories progress/i);
      const proteinRing = getRingByLabel(/protein progress/i);
      const carbsRing = getRingByLabel(/carbs progress/i);
      const fatRing = getRingByLabel(/fats progress/i);

      [calorieRing, proteinRing, carbsRing, fatRing].forEach((ring) => {
        expectRechartsRing(ring);
        expectStaticNeutralTrack(ring);
        expectRoundedArcLayer(ring, 'progress');
      });
    });
  });

  it('renders under-target rings as rounded progress over a fixed neutral track', async () => {
    mockStoreValues.todayTotals = {
      kcal: 1100,
      proteinG: 80,
      carbsG: 110,
      fatG: 36.5,
    };

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      const proteinRing = getRingByLabel(/protein progress/i);
      const trackPie = getPieLayer(proteinRing, 'track');
      const progressPie = getPieLayer(proteinRing, 'progress');
      const progressData = getPieData(progressPie);

      expect(proteinRing).toHaveAttribute('data-ring-state', 'under-target');
      expect(trackPie).toHaveAttribute('data-corner-radius', '0');
      expect(progressData).toEqual([
        {
          name: 'Logged',
          value: 0.5,
          fill: 'var(--macro-protein)',
          opacity: 1,
        },
        {
          name: 'Hidden remainder',
          value: 0.5,
          fill: 'transparent',
          opacity: 0,
        },
      ]);
      expect(progressPie).toHaveAttribute('data-corner-radius', '5');
      expect(getPieData(trackPie)).toEqual([
        {
          name: 'Track',
          value: 1,
          fill: 'var(--subtle-darker-background)',
          opacity: 1,
        },
      ]);
    });
  });

  it('renders over-target rings as completed base plus soft overage overlay', async () => {
    mockStoreValues.todayTotals = {
      kcal: 2420,
      proteinG: 200,
      carbsG: 260,
      fatG: 90,
    };

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      const calorieRing = getRingByLabel(/calories progress/i);
      const proteinRing = getRingByLabel(/protein progress/i);
      const basePie = getPieLayer(proteinRing, 'completed-base');
      const overagePie = getPieLayer(proteinRing, 'overage-overlay');
      const baseData = getPieData(basePie);
      const overageData = getPieData(overagePie);

      expect(calorieRing).toHaveAttribute('data-ring-state', 'over-target');
      expect(screen.getByLabelText('220 kcal over')).toBeInTheDocument();
      expect(screen.getByText('kcal over')).toBeInTheDocument();
      expect(proteinRing).toHaveAttribute('data-ring-state', 'over-target');
      expectStaticNeutralTrack(proteinRing);
      expect(baseData).toEqual([
        {
          name: 'Completed',
          value: 1,
          fill: 'var(--macro-protein)',
          opacity: 1,
        },
      ]);
      expect(overageData).toEqual([
        {
          name: 'Overage',
          value: 0.25,
          fill: 'var(--dashboard-overage, #f87171)',
          opacity: 1,
        },
        {
          name: 'Overlay remainder',
          value: 0.75,
          fill: 'transparent',
          opacity: 0,
        },
      ]);
      expect(basePie).toHaveAttribute('data-corner-radius', '0');
      expect(overagePie).toHaveAttribute('data-corner-radius', '4');
      expect(overagePie).toHaveAttribute('data-inner-radius', '92%');
      expect(overagePie).toHaveAttribute('data-outer-radius', '99%');
      expect(overageData).not.toContainEqual(
        expect.objectContaining({
          name: 'Remaining',
          fill: 'var(--subtle-darker-background)',
        })
      );
    });
  });

  it('does not reintroduce custom SVG circle rings in the Today hero', () => {
    const source = readFileSync(
      'src/features/dashboard/components/TodaySummaryHeroCard.jsx',
      'utf8'
    );

    expect(source).toContain("from '../../../lib/charts/rechartsAdapter'");
    expect(source).not.toContain("from '../../../components/ui/Skeleton'");
    expect(source).not.toContain('SkeletonBlock');
    expect(source).not.toContain('ResponsiveContainer');
    expect(source).toContain('PieChart');
    expect(source).toContain('cornerRadius');
    expect(source).not.toMatch(/<svg|<circle|strokeDasharray|strokeDashoffset/);
  });

  it('renders the Today hero date as plain text with the year and no calendar selector icon', () => {
    const source = readFileSync(
      'src/features/dashboard/components/TodaySummaryHeroCard.jsx',
      'utf8'
    );

    expect(source).not.toContain('CalendarDays');
    expect(source).not.toContain('Today, {dateLabel}');
    expect(source).not.toContain('`Today, ${dateLabel}`');
    expect(source).toContain('aria-label={dateLabel}');
    expect(source).toContain("year: 'numeric'");
  });

  it('keeps logged-food add and remove motion row-scoped and gentle', () => {
    const source = readFileSync(
      'src/components/ui/FoodEntryList.module.css',
      'utf8'
    );
    const todaySource = readFileSync(
      'src/features/dashboard/components/MealCategoryLogCard.jsx',
      'utf8'
    );
    const quickLogSource = readFileSync(
      'src/features/quick-log/QuickLogScreen.jsx',
      'utf8'
    );

    expect(source).toContain('.entryShell');
    expect(source).toContain('.entryShellRemoving');
    expect(source).toContain('max-height 320ms');
    expect(source).toContain('opacity 220ms');
    expect(source).not.toContain('transition: all');
    expect(todaySource).toContain('logSectionFoodEntryListBodyClassName');
    expect(quickLogSource).toContain('logSectionFoodEntryListBodyClassName');
    expect(quickLogSource).toContain('LOG_SECTION_FOOD_ROW_ACTION_WIDTH');
  });

  it('keeps calorie over-state value neutral while the label matches the overage ring color', () => {
    const source = readFileSync(
      'src/features/dashboard/components/TodaySummaryHeroCard.module.css',
      'utf8'
    );

    expect(source).toContain(".calorieRingCenter[data-state='over'] .calorieLabel");
    expect(source).toContain('color: var(--dashboard-overage, #f87171);');
    expect(source).toContain('font-weight: var(--font-weight-semibold);');
    expect(source).not.toContain(".calorieRingCenter[data-state='over'] .calorieValue");
  });

  it('renders smarter goal-aware today guidance and refreshes on mount', async () => {
    mockStoreValues.activeTarget = {
      kcal: 2166,
      proteinG: 132,
      carbsG: 315,
      fatG: 42,
      goal: 'cut',
    };
    mockStoreValues.todayEntries = [
      { id: '1', name: 'Lunch', loggedAt: '2026-04-01T12:00:00Z', kcal: 620 },
    ];
    mockStoreValues.todayTotals = {
      kcal: 2153,
      proteinG: 260,
      carbsG: 132,
      fatG: 65,
    };
    mockStoreValues.templates = [
      { id: 't1', name: 'ohohoho', kcal: 125, proteinG: 10, carbsG: 10, fatG: 5 },
    ];

    render(React.createElement(DashboardScreen));

    const guidanceTitle = /No calorie room left.*313 kcal below TDEE/i;
    const guidanceDetail = /No calorie room is left, but intake is still about 313 kcal below TDEE/i;

    await waitFor(() => {
      const statusPill = screen.getByText('Done');
      expect(statusPill).toBeInTheDocument();
      expect(statusPill).toHaveAttribute('data-state', 'closed');
      expect(statusPill).toHaveAttribute('data-borderless', 'true');
      expect(screen.getByText('4 items')).toBeInTheDocument();
      expect(screen.getByText(guidanceTitle)).toBeInTheDocument();
      expect(screen.getAllByText(guidanceTitle)).toHaveLength(1);
      expect(screen.queryByText(guidanceDetail)).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /expand guidance/i })).toBeInTheDocument();
      expect(screen.queryByText(/ohohoho/)).not.toBeInTheDocument();
      expect(screen.queryByText('Today’s nudge')).not.toBeInTheDocument();
      expect(screen.queryByText('GUIDANCE')).not.toBeInTheDocument();
      expect(screen.queryByText('TODAY GUIDANCE')).not.toBeInTheDocument();
      expect(screen.queryByText('ENTRIES')).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /expand guidance/i }));

    await waitFor(() => {
      expect(screen.getByText(guidanceDetail)).toBeInTheDocument();
      const guidanceList = screen.getByRole('list', { name: /guidance details/i });
      expect(within(guidanceList).getAllByRole('listitem')).toHaveLength(4);
      expect(within(guidanceList).queryByText(guidanceTitle)).not.toBeInTheDocument();
      expect(screen.getAllByText(guidanceTitle)).toHaveLength(1);
    });
  });
});
