import { useEffect, useMemo, useState } from 'react';

import { analyticsEvents } from '../../lib/observability/eventCatalog';
import useScreenViewEvent from '../../lib/hooks/useScreenViewEvent';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  Menu,
  Minus,
  Trash2,
  PieChart,
  Scale,
  SquarePen,
  Target,
  TrendingUp,
} from 'lucide-react';

import {
  inlineNoticeInsetStyle,
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
  stickyPanelLayoutStyle,
  stickyRegionLayoutStyle,
} from '../../components/layout/screenLayout';
import AsyncIconActionButton from '../../components/ui/AsyncIconActionButton';
import Button from '../../components/ui/Button';
import BottomComposer from '../../components/ui/BottomComposer';
import IconButton from '../../components/ui/IconButton';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import Card from '../../components/ui/Card';
import DateRangeControls from '../../components/ui/DateRangeControls';
import DropdownSectionHeader from '../../components/ui/DropdownSectionHeader';
import EmptyState from '../../components/ui/EmptyState';
import AutoLogIndicator from '../../components/ui/AutoLogIndicator';
import ActionMenu from '../../components/ui/ActionMenu';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import InlineNotice from '../../components/ui/InlineNotice';
import MiniStatCard from '../../components/ui/MiniStatCard';
import MacroSplitPreview from '../../components/ui/MacroSplitPreview';
import OverviewCard from '../../components/ui/OverviewCard';
import AdSlot from '../../components/ads/AdSlot';
import {
  SectionEmptyState,
  SectionLoadingState,
} from '../../components/ui/SectionState';
import {
  formFieldBlockStyle,
  formFieldLabelStyle,
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../components/ui/sharedFieldStyles';
import { typography } from '../../styles/typography';
import { compactSecondaryButtonStyle } from '../../components/ui/sharedButtonStyles';
import { featureKeys } from '../../domain/features';
import {
  computeAdjustmentDeltaTotals,
  getDayEntryCount,
  isAdjustmentEntry,
  isAutoLoggedEntry,
  normalizeDayEntry,
  normalizeDayTotals,
  sortDaySummaries,
} from '../../domain/dailyLogs';
import useScrollReveal from '../../lib/hooks/useScrollReveal';
import {
  getScrollableListMaxHeight,
  LIST_SCROLL_CONFIG,
  VERTICAL_SCROLL_REVEAL_CLASS,
} from '../../lib/ui/scrollBehavior';
import {
  formatDisplayDate,
  formatEntryTime,
  getTodayKey,
} from '../../lib/utils/date';
import {
  getPresetDateRange,
  normalizeDateRange,
} from '../../lib/utils/dateRange';
import { formatValueWithUnit } from '../../lib/utils/format';
import useDeferredRemovalAction from '../../lib/hooks/useDeferredRemovalAction';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useFeatureAccess,
  useFeatureAllowed,
} from '../../stores/billingStore.selectors';
import {
  useResolveFeedbackAction,
} from '../../stores/uiStore.selectors';
import {
  useClearHistoryErrorAction,
  useHistoryDays,
  useHistoryEntriesByDay,
  useHistoryEntriesLoadingByDay,
  useHistoryError,
  useHistoryLoading,
  useLoadHistoryDaysAction,
  useLoadHistoryEntriesAction,
  useRemoveDayEntryAction,
  useSaveDayAdjustmentAction,
} from '../../stores/dailyLogStore.selectors';
import { useActiveTarget } from '../../stores/targetStore.selectors';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';

const HISTORY_RESULTS_MAX_HEIGHT = getScrollableListMaxHeight(
  LIST_SCROLL_CONFIG.historyDayBlocks
);
const EXPANDED_ENTRIES_MAX_HEIGHT = getScrollableListMaxHeight(
  LIST_SCROLL_CONFIG.historyDetail
);

const HISTORY_RESULTS_EXPANDED_STORAGE_KEY =
  'fitmacros.history.resultsExpanded';
const HISTORY_EXPANDED_DAY_STORAGE_KEY = 'fitmacros.history.expandedDayId';

const HISTORY_VIEW_PAYLOAD = Object.freeze({ pathname: '/history' });

const HISTORY_PRIMARY_RANGE_OPTIONS = [
  { value: '7', label: '7D' },
  { value: '14', label: '14D' },
  {
    value: '30',
    label: '30D',
    locked: true,
  },
  {
    value: '90',
    label: '90D',
    locked: true,
  },
];

const HISTORY_MORE_RANGE_OPTIONS = [
  {
    value: '6m',
    label: '6M',
    locked: true,
  },
  {
    value: '1y',
    label: '1Y',
    locked: true,
  },
  {
    value: 'custom',
    label: 'Custom',
    locked: true,
  },
];

export default function HistoryScreen() {
  useScreenViewEvent({
    eventName: analyticsEvents.historyViewed,
    payload: HISTORY_VIEW_PAYLOAD,
    dedupeKey: '/history',
  });

  const user = useAuthUser();
  const activeTarget = useActiveTarget();
  const historyAccess = useFeatureAccess(featureKeys.unlimitedHistory);
  const hasUnlimitedHistory = historyAccess.allowed;
  const hasAdjustmentAccess = useFeatureAllowed(featureKeys.historyAdjustment);
  const todayKey = getTodayKey();
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('history');

  const historyDays = useHistoryDays();
  const historyLoading = useHistoryLoading();
  const historyError = useHistoryError();
  const historyEntriesByDay = useHistoryEntriesByDay();
  const historyEntriesLoadingByDay = useHistoryEntriesLoadingByDay();

  const clearHistoryError = useClearHistoryErrorAction();
  const loadHistoryDays = useLoadHistoryDaysAction();
  const loadHistoryEntries = useLoadHistoryEntriesAction();
  const removeDayEntry = useRemoveDayEntryAction();
  const saveDayAdjustment = useSaveDayAdjustmentAction();
  const resolveFeedback = useResolveFeedbackAction();

  const [selectedRange, setSelectedRange] = useState('14');
  const [adjustmentEditorDayId, setAdjustmentEditorDayId] = useState('');
  const [adjustmentDraft, setAdjustmentDraft] = useState(
    buildAdjustmentDraft()
  );
  const [adjustmentSubmitting, setAdjustmentSubmitting] = useState(false);
  const [adjustmentSubmitState, setAdjustmentSubmitState] = useState('idle');
  const [
    adjustmentCaloriesManuallyEdited,
    setAdjustmentCaloriesManuallyEdited,
  ] = useState(false);
  const [activeAdjustmentMenuDayId, setActiveAdjustmentMenuDayId] =
    useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [sortOrder, setSortOrder] = useState('desc');
  const [expandedDayId, setExpandedDayId] = useState(() => {
    if (typeof window === 'undefined') {
      return null;
    }

    return window.localStorage.getItem(HISTORY_EXPANDED_DAY_STORAGE_KEY);
  });
  const [resultsExpanded, setResultsExpanded] = useState(() => {
    if (typeof window === 'undefined') {
      return true;
    }

    return (
      window.localStorage.getItem(HISTORY_RESULTS_EXPANDED_STORAGE_KEY) !==
      'false'
    );
  });
  const [historyLoadAttempted, setHistoryLoadAttempted] = useState(false);

  const freeHistoryLimit = Number.isFinite(historyAccess.limit)
    ? historyAccess.limit
    : 30;

  const primaryRangeOptions = useMemo(() => {
    return HISTORY_PRIMARY_RANGE_OPTIONS.map((option) => {
      if (!option.locked) {
        return option;
      }

      return {
        ...option,
        locked: !hasUnlimitedHistory,
      };
    });
  }, [hasUnlimitedHistory]);

  const moreRangeOptions = useMemo(() => {
    return HISTORY_MORE_RANGE_OPTIONS.map((option) => ({
      ...option,
      locked: !hasUnlimitedHistory,
    }));
  }, [hasUnlimitedHistory]);

  useEffect(() => {
    if (!user?.uid) {
      setHistoryLoadAttempted(false);
      return;
    }

    let cancelled = false;
    setHistoryLoadAttempted(false);

    Promise.resolve(
      loadHistoryDays(
        user.uid,
        hasUnlimitedHistory ? undefined : freeHistoryLimit
      )
    ).finally(() => {
      if (!cancelled) {
        setHistoryLoadAttempted(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [freeHistoryLimit, hasUnlimitedHistory, loadHistoryDays, user?.uid]);

  useEffect(() => {
    if (!historyDays.length || selectedRange === 'custom') {
      return;
    }

    setDateRange(getPresetDateRange(selectedRange, historyDays));
  }, [historyDays, selectedRange]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      HISTORY_RESULTS_EXPANDED_STORAGE_KEY,
      String(resultsExpanded)
    );
  }, [resultsExpanded]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (expandedDayId) {
      window.localStorage.setItem(
        HISTORY_EXPANDED_DAY_STORAGE_KEY,
        expandedDayId
      );
      return;
    }

    window.localStorage.removeItem(HISTORY_EXPANDED_DAY_STORAGE_KEY);
  }, [expandedDayId]);

  const normalizedDateRange = useMemo(() => {
    return normalizeDateRange(
      dateRange.startDate,
      dateRange.endDate,
      historyDays
    );
  }, [dateRange.endDate, dateRange.startDate, historyDays]);

  const rangeFilteredHistoryDays = useMemo(() => {
    const { startDate, endDate } = normalizedDateRange;

    if (!startDate || !endDate) {
      return historyDays;
    }

    return historyDays.filter((day) => {
      const dayId = String(day?.dayId || '');
      return dayId >= startDate && dayId <= endDate;
    });
  }, [historyDays, normalizedDateRange]);

  const visibleHistoryDays = useMemo(() => {
    return sortDaySummaries(rangeFilteredHistoryDays, sortOrder);
  }, [rangeFilteredHistoryDays, sortOrder]);

  useEffect(() => {
    if (!expandedDayId) {
      return;
    }

    const stillVisible = visibleHistoryDays.some(
      (day) => day.dayId === expandedDayId
    );

    if (!stillVisible) {
      setExpandedDayId(null);
    }
  }, [expandedDayId, visibleHistoryDays]);

  useEffect(() => {
    setActiveAdjustmentMenuDayId('');

    if (adjustmentEditorDayId && adjustmentEditorDayId !== expandedDayId) {
      setAdjustmentEditorDayId('');
      setAdjustmentDraft(buildAdjustmentDraft());
      setAdjustmentSubmitting(false);
    }
  }, [adjustmentEditorDayId, expandedDayId]);

  const historyInsights = useMemo(() => {
    const totals = visibleHistoryDays.reduce(
      (accumulator, day) => {
        const normalizedTotals = normalizeDayTotals(day.totals || {});

        return {
          kcal: accumulator.kcal + Number(normalizedTotals.kcal || 0),
          proteinG:
            accumulator.proteinG + Number(normalizedTotals.proteinG || 0),
          carbsG: accumulator.carbsG + Number(normalizedTotals.carbsG || 0),
          fatG: accumulator.fatG + Number(normalizedTotals.fatG || 0),
        };
      },
      { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );

    const dayCount = visibleHistoryDays.length;
    const averageCalories =
      dayCount > 0 ? Math.round(totals.kcal / dayCount) : 0;
    const averageProtein =
      dayCount > 0 ? Math.round(totals.proteinG / dayCount) : 0;
    const averageCarbs =
      dayCount > 0 ? Math.round(totals.carbsG / dayCount) : 0;
    const averageFat = dayCount > 0 ? Math.round(totals.fatG / dayCount) : 0;

    const adherenceInputs = [
      { current: averageCalories, target: Number(activeTarget?.kcal || 0) },
      { current: averageProtein, target: Number(activeTarget?.proteinG || 0) },
      { current: averageCarbs, target: Number(activeTarget?.carbsG || 0) },
      { current: averageFat, target: Number(activeTarget?.fatG || 0) },
    ]
      .map(({ current, target }) => getAdherenceScore(current, target))
      .filter((score) => score !== null);

    const adherence = adherenceInputs.length
      ? Math.round(
          adherenceInputs.reduce((sum, score) => sum + score, 0) /
            adherenceInputs.length
        )
      : 0;

    return {
      totalCalories: totals.kcal,
      averageCalories,
      averageProtein,
      averageCarbs,
      averageFat,
      adherence,
    };
  }, [
    activeTarget?.carbsG,
    activeTarget?.fatG,
    activeTarget?.kcal,
    activeTarget?.proteinG,
    visibleHistoryDays,
  ]);

  const expandedEntries = useMemo(() => {
    if (!expandedDayId) {
      return [];
    }

    return (historyEntriesByDay[expandedDayId] || []).map((entry) =>
      normalizeDayEntry(entry)
    );
  }, [expandedDayId, historyEntriesByDay]);

  const expandedDayIsToday = expandedDayId === todayKey;

  const expandedAdjustmentEntry = useMemo(() => {
    return expandedEntries.find((entry) => isAdjustmentEntry(entry)) || null;
  }, [expandedEntries]);

  const expandedMealEntries = useMemo(() => {
    return expandedEntries.filter((entry) => !isAdjustmentEntry(entry));
  }, [expandedEntries]);

  const adjustmentDeleteAction = useDeferredRemovalAction({
    items: expandedAdjustmentEntry ? [expandedAdjustmentEntry] : [],
  });
  const mealDeleteAction = useDeferredRemovalAction({
    items: expandedMealEntries,
  });

  const expandedBaseTotals = useMemo(() => {
    return expandedMealEntries.reduce(
      (accumulator, entry) => ({
        kcal: accumulator.kcal + Number(entry?.kcal || 0),
        proteinG: accumulator.proteinG + Number(entry?.proteinG || 0),
        carbsG: accumulator.carbsG + Number(entry?.carbsG || 0),
        fatG: accumulator.fatG + Number(entry?.fatG || 0),
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );
  }, [expandedMealEntries]);

  const expandedEntriesLoading = expandedDayId
    ? Boolean(historyEntriesLoadingByDay[expandedDayId])
    : false;

  const shouldScrollResults =
    visibleHistoryDays.length > LIST_SCROLL_CONFIG.historyDayBlocks;

  const {
    handleScroll: handleResultsScroll,
    getScrollRevealClassName: getResultsScrollClassName,
  } = useScrollReveal({ enabled: shouldScrollResults && resultsExpanded });

  const shouldScrollExpandedEntries =
    expandedMealEntries.length + (expandedAdjustmentEntry ? 1 : 0) >
    LIST_SCROLL_CONFIG.historyDetail;

  const {
    handleScroll: handleExpandedEntriesScroll,
    getScrollRevealClassName: getExpandedEntriesScrollClassName,
  } = useScrollReveal({ enabled: shouldScrollExpandedEntries });

  async function handleToggleDay(dayId) {
    if (expandedDayId === dayId) {
      setExpandedDayId(null);
      return;
    }

    setExpandedDayId(dayId);
    await loadHistoryEntries(user?.uid, dayId);
  }

  function handleLockedRangeSelect(option) {
    openPremiumPrompt(featureKeys.unlimitedHistory, {
      title: `${option.label} history`,
      description:
        'Free users can review 7D and 14D only. Go Premium to unlock the full history range.',
    });
  }

  function handleRangeSelect(value) {
    clearHistoryError();
    setSelectedRange(value);

    if (value !== 'custom') {
      setDateRange(getPresetDateRange(value, historyDays));
    }
  }

  function handleCustomRangeApply(nextRange) {
    clearHistoryError();
    setSelectedRange('custom');
    setDateRange(nextRange);
  }

  function handleSortToggle() {
    setSortOrder((current) => (current === 'desc' ? 'asc' : 'desc'));
  }

  function openAdjustmentEditor(dayId) {
    if (dayId === todayKey) {
      return;
    }

    if (!hasAdjustmentAccess) {
      openPremiumPrompt(featureKeys.historyAdjustment);
      return;
    }

    const adjustmentTargetTotals =
      expandedAdjustmentEntry?.adjustmentMeta?.targetTotals;
    const nextDraft = {
      proteinG: String(
        adjustmentTargetTotals?.proteinG ?? expandedBaseTotals.proteinG ?? 0
      ),
      carbsG: String(
        adjustmentTargetTotals?.carbsG ?? expandedBaseTotals.carbsG ?? 0
      ),
      fatG: String(
        adjustmentTargetTotals?.fatG ?? expandedBaseTotals.fatG ?? 0
      ),
      kcal: String(
        adjustmentTargetTotals?.kcal ?? expandedBaseTotals.kcal ?? 0
      ),
    };
    const recommendedCalories = computeRecommendedCalories(nextDraft);

    setAdjustmentEditorDayId(dayId);
    setAdjustmentDraft(nextDraft);
    setAdjustmentCaloriesManuallyEdited(
      Number(nextDraft.kcal || 0) !== recommendedCalories
    );
    setActiveAdjustmentMenuDayId('');
  }

  function closeAdjustmentEditor() {
    if (adjustmentSubmitting) {
      return;
    }

    setAdjustmentEditorDayId('');
    setAdjustmentDraft(buildAdjustmentDraft());
    setAdjustmentCaloriesManuallyEdited(false);
  }

  function handleAdjustmentFieldChange(field, value) {
    if (!Object.prototype.hasOwnProperty.call(adjustmentDraft, field)) {
      return;
    }

    const normalizedValue = String(value || '').replace(/[^0-9.]/g, '');
    const segments = normalizedValue.split('.');
    const safeValue =
      segments.length > 2
        ? `${segments[0]}.${segments.slice(1).join('')}`
        : normalizedValue;

    if (field === 'kcal') {
      setAdjustmentCaloriesManuallyEdited(true);
      setAdjustmentDraft((current) => ({
        ...current,
        kcal: safeValue,
      }));
      return;
    }

    setAdjustmentDraft((current) => {
      const nextDraft = {
        ...current,
        [field]: safeValue,
      };

      if (!adjustmentCaloriesManuallyEdited) {
        nextDraft.kcal = String(computeRecommendedCalories(nextDraft));
      }

      return nextDraft;
    });
  }

  async function handleAdjustmentSave() {
    if (!user?.uid || !adjustmentEditorDayId || adjustmentSubmitting) {
      return;
    }

    const isEditingAdjustment = Boolean(
      expandedAdjustmentEntry?.id && adjustmentEditorDayId === expandedDayId
    );

    setAdjustmentSubmitting(true);
    setAdjustmentSubmitState('loading');

    try {
      const savedEntry = await saveDayAdjustment(
        user.uid,
        normalizeAdjustmentDraft(adjustmentDraft),
        adjustmentEditorDayId
      );

      if (savedEntry) {
        setAdjustmentSubmitState('success');
        window.setTimeout(() => {
          setAdjustmentEditorDayId('');
          setAdjustmentDraft(buildAdjustmentDraft());
          setAdjustmentCaloriesManuallyEdited(false);
          setAdjustmentSubmitState('idle');
          resolveFeedback({
            variant: 'success',
            message: isEditingAdjustment ? 'Adjustment updated.' : 'Adjustment added.',
          });
        }, 340);
        return;
      }

      setAdjustmentSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message: isEditingAdjustment
          ? 'Unable to update this adjustment right now. Please try again.'
          : 'Unable to save this adjustment right now. Please try again.',
      });
    } finally {
      setAdjustmentSubmitting(false);
    }
  }

  async function handleAdjustmentDelete(dayId) {
    if (!user?.uid || !expandedAdjustmentEntry?.id) {
      return;
    }

    const started = adjustmentDeleteAction.begin(expandedAdjustmentEntry, 0);
    if (!started) {
      return;
    }

    setActiveAdjustmentMenuDayId('');

    const removedEntryId = await removeDayEntry(
      user.uid,
      expandedAdjustmentEntry,
      dayId
    );

    if (removedEntryId) {
      adjustmentDeleteAction.succeed(() => {
        resolveFeedback({
          variant: 'success',
          message: 'Adjustment removed.',
        });
      });
      return;
    }

    adjustmentDeleteAction.fail();
    resolveFeedback({
      variant: 'error',
      message: 'Unable to remove this adjustment right now. Please try again.',
    });
  }

  async function handleMealDelete(entry, index) {
    if (!user?.uid || !entry?.id || !expandedDayId) {
      return;
    }

    const started = mealDeleteAction.begin(entry, index);
    if (!started) {
      return;
    }

    const removedEntryId = await removeDayEntry(user.uid, entry, expandedDayId);

    if (removedEntryId) {
      mealDeleteAction.succeed(() => {
        resolveFeedback({
          variant: 'success',
          message: 'Entry deleted',
        });
      });
      return;
    }

    mealDeleteAction.fail();
    resolveFeedback({
      variant: 'error',
      message: 'Unable to remove this entry right now. Please try again.',
    });
  }

  const recommendedAdjustmentCalories = useMemo(
    () => computeRecommendedCalories(adjustmentDraft),
    [adjustmentDraft]
  );

  const adjustmentPreviewTotals = useMemo(() => {
    return computeAdjustmentDeltaTotals(
      normalizeAdjustmentDraft(adjustmentDraft),
      expandedBaseTotals
    );
  }, [adjustmentDraft, expandedBaseTotals]);

  const SortIcon = ArrowUpDown;

  return (
    <section style={pageLayoutStyle}>
      {historyError ? (
        <InlineNotice
          variant="error"
          style={inlineNoticeInsetStyle}
          actions={
            <button
              type="button"
              onClick={clearHistoryError}
              data-no-press="true"
              style={dismissButtonStyle}
            >
              Dismiss
            </button>
          }
        >
          {historyError}
        </InlineNotice>
      ) : null}

      <div style={stickyRegionLayoutStyle}>
        <div style={stickyPanelLayoutStyle}>
          <div style={sectionBlockLayoutStyle}>
            <DateRangeControls
              primaryOptions={primaryRangeOptions}
              moreOptions={moreRangeOptions}
              selectedValue={selectedRange}
              startDate={normalizedDateRange.startDate}
              endDate={normalizedDateRange.endDate}
              onSelect={handleRangeSelect}
              onApplyCustomRange={handleCustomRangeApply}
              lockedSummary="is available on Premium"
              onLockedOptionClick={handleLockedRangeSelect}
            />
          </div>
        </div>
      </div>

      <div style={sectionsLayoutStyle}>
        <OverviewCard>
          <MiniStatCard
            icon={Flame}
            label="Total Kcal"
            value={formatValueWithUnit(historyInsights.totalCalories, 'kcal')}
          />
          <MiniStatCard
            icon={TrendingUp}
            label="Avg Kcal"
            value={formatValueWithUnit(historyInsights.averageCalories, 'kcal')}
          />
          <MiniStatCard
            icon={PieChart}
            label="Avg Macros"
            value={formatAverageMacros(historyInsights)}
          />
          <MiniStatCard
            icon={Target}
            label="Adherence"
            value={`${historyInsights.adherence}%`}
          />
        </OverviewCard>

        <AdSlot placementKey="historyMain" />

        <Card variant="subtle" padding="0" style={resultsCardStyle}>
          <DropdownSectionHeader
            title="Results"
            count={visibleHistoryDays.length}
            expanded={resultsExpanded}
            onToggle={() => setResultsExpanded((current) => !current)}
            actions={[
              {
                key: 'sort-results',
                icon: SortIcon,
                onClick: handleSortToggle,
                title:
                  sortOrder === 'desc'
                    ? 'Sort oldest first'
                    : 'Sort newest first',
                style: historySortButtonStyle,
              },
            ]}
            countLabelSingular="day"
            countLabelPlural="days"
          />

          {resultsExpanded ? <div style={resultsDividerStyle} /> : null}

          {resultsExpanded ? (
            <div style={resultsBodyStyle}>
              {historyLoading || !historyLoadAttempted ? (
                <SectionLoadingState label="Loading history..." />
              ) : visibleHistoryDays.length === 0 ? (
                <EmptyState
                  title="No history yet"
                  description="Your logged days will appear here."
                />
              ) : (
                <div
                  className={getResultsScrollClassName(
                    shouldScrollResults ? VERTICAL_SCROLL_REVEAL_CLASS : ''
                  )}
                  onScroll={handleResultsScroll}
                  style={{
                    ...resultsListWrapStyle,
                    ...(shouldScrollResults ? scrollResultsStyle : null),
                  }}
                >
                  <div style={resultsListStyle}>
                    {visibleHistoryDays.map((day) => {
                      const totals = normalizeDayTotals(day.totals || {});
                      const dayId = day.dayId;
                      const entryCount = getDayEntryCount(day);
                      const isExpanded = expandedDayId === dayId;

                      return (
                        <div key={dayId} style={dayBlockStyle}>
                          <button
                            type="button"
                            data-no-press="true"
                            onClick={() => handleToggleDay(dayId)}
                            style={dayHeaderButtonStyle}
                            aria-expanded={isExpanded}
                          >
                            <div style={dayHeaderContentStyle}>
                              <div style={dayTopLineStyle}>
                                <span style={dayDateStyle}>
                                  {formatHistoryDayHeaderDate(dayId)}
                                </span>
                                <span style={dayCountStyle}>
                                  {entryCount} item{entryCount === 1 ? '' : 's'}
                                </span>
                              </div>

                              <HistoryDayMacroScroller totals={totals} />
                            </div>

                            <span style={dayExpandIconWrapStyle}>
                              {isExpanded ? (
                                <ChevronUp size={14} strokeWidth={2.2} />
                              ) : (
                                <ChevronDown size={14} strokeWidth={2.2} />
                              )}
                            </span>
                          </button>

                          {isExpanded ? (
                            <div style={expandedWrapStyle}>
                              <div style={expandedHeaderActionsRowStyle}>
                                <div style={expandedHeaderInstructionStyle}>
                                  {expandedDayIsToday
                                    ? 'Adjustment is only available for past days. For today, continue logging or editing entries normally.'
                                    : expandedAdjustmentEntry
                                    ? hasAdjustmentAccess
                                      ? 'This day already has an adjustment entry. Edit or remove the adjustment entry to make changes. Individual food entries are locked while the day is adjusted.'
                                      : 'History Adjustment is a Premium feature. Upgrade to manage adjustment entries.'
                                    : hasAdjustmentAccess
                                    ? 'Enter what you actually had for this day. We will add one adjustment for the difference.'
                                    : 'History Adjustment is available on Premium for past days.'}
                                </div>

                                <Button
                                  variant="secondary"
                                  compact
                                  data-no-press="true"
                                  onClick={() =>
                                    hasAdjustmentAccess
                                      ? openAdjustmentEditor(dayId)
                                      : openPremiumPrompt(featureKeys.historyAdjustment)
                                  }
                                  disabled={expandedDayIsToday || Boolean(expandedAdjustmentEntry)}
                                  style={adjustmentButtonStyle}
                                >
                                  {hasAdjustmentAccess ? (
                                    <Scale size={14} strokeWidth={2.15} />
                                  ) : (
                                    <Crown size={12} strokeWidth={2.2} />
                                  )}
                                  <span>Adjust</span>
                                </Button>
                              </div>

                              {expandedEntriesLoading ? (
                                <SectionLoadingState label="Loading entries..." />
                              ) : expandedEntries.length === 0 ? (
                                <SectionEmptyState
                                  title="No visible entries"
                                  description="The day total exists, but no item rows were returned."
                                />
                              ) : (
                                <div
                                  className={getExpandedEntriesScrollClassName(
                                    shouldScrollExpandedEntries
                                      ? VERTICAL_SCROLL_REVEAL_CLASS
                                      : ''
                                  )}
                                  onScroll={handleExpandedEntriesScroll}
                                  style={{
                                    ...expandedEntriesContainerStyle,
                                    ...(shouldScrollExpandedEntries
                                      ? expandedEntriesScrollableStyle
                                      : null),
                                  }}
                                >
                                  <div style={expandedEntriesListStyle}>
                                    {adjustmentDeleteAction.visibleItems[0] ? (
                                      <AdjustmentEntryRow
                                        entry={adjustmentDeleteAction.visibleItems[0]}
                                        menuOpen={activeAdjustmentMenuDayId === dayId}
                                        onMenuOpenChange={(open) =>
                                          setActiveAdjustmentMenuDayId(open ? dayId : '')
                                        }
                                        onEdit={() => openAdjustmentEditor(dayId)}
                                        onDelete={() => handleAdjustmentDelete(dayId)}
                                        deleteState={adjustmentDeleteAction.state}
                                      />
                                    ) : null}

                                    {mealDeleteAction.visibleItems.map((entry, index) => (
                                      <FoodEntryRow
                                        key={entry.id}
                                        compact
                                        truncate
                                        titleText={entry.templateName}
                                        name={entry.templateName}
                                        category={entry.category}
                                        loggedAt={entry.loggedAt}
                                        leadingIndicator={
                                          isAutoLoggedEntry(entry) ? (
                                            <AutoLogIndicator />
                                          ) : null
                                        }
                                        proteinG={entry.proteinG}
                                        carbsG={entry.carbsG}
                                        fatG={entry.fatG}
                                        kcal={entry.kcal}
                                        servings={entry.servings}
                                        swipeAction={() => handleMealDelete(entry, index)}
                                        swipeActionLabel="Delete"
                                        swipeActionAriaLabel="Delete entry"
                                        action={
                                          <AsyncIconActionButton
                                            state={
                                              mealDeleteAction.activeKey === entry.id
                                                ? mealDeleteAction.state
                                                : 'idle'
                                            }
                                            idleIcon={Minus}
                                            onClick={() => handleMealDelete(entry, index)}
                                            idleTitle={
                                              expandedAdjustmentEntry
                                                ? 'Delete is unavailable while this day has an adjustment entry'
                                                : 'Delete entry'
                                            }
                                            loadingTitle="Deleting…"
                                            successTitle="Deleted"
                                            size={14}
                                            strokeWidth={2.2}
                                            disabled={
                                              Boolean(expandedAdjustmentEntry) ||
                                              (mealDeleteAction.activeKey !== '' &&
                                                mealDeleteAction.activeKey !== entry.id)
                                            }
                                          />
                                        }
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </Card>
      </div>

      {premiumPromptModal}

      {adjustmentEditorDayId ? (
        <AdjustmentEditorOverlay
          dayId={adjustmentEditorDayId}
          form={adjustmentDraft}
          previewTotals={adjustmentPreviewTotals}
          recommendedCalories={recommendedAdjustmentCalories}
          disabled={adjustmentSubmitting}
          onFieldChange={handleAdjustmentFieldChange}
          onCancel={closeAdjustmentEditor}
          onSave={handleAdjustmentSave}
          submitState={adjustmentSubmitState}
        />
      ) : null}
    </section>
  );
}

function formatAverageMacros(historyInsights) {
  return `${formatValueWithUnit(
    historyInsights.averageProtein,
    'g'
  )} P · ${formatValueWithUnit(
    historyInsights.averageCarbs,
    'g'
  )} C · ${formatValueWithUnit(historyInsights.averageFat, 'g')} F`;
}

function getAdherenceScore(current, target) {
  const normalizedTarget = Number(target || 0);

  if (normalizedTarget <= 0) {
    return null;
  }

  const normalizedCurrent = Number(current || 0);
  const varianceRatio =
    Math.abs(normalizedCurrent - normalizedTarget) / normalizedTarget;

  return Math.max(0, Math.round(100 - varianceRatio * 100));
}

function formatHistoryDayHeaderDate(value) {
  return formatDisplayDate(value).replace(/ /g, '-');
}

function buildAdjustmentDraft() {
  return {
    proteinG: '',
    carbsG: '',
    fatG: '',
    kcal: '',
  };
}

function computeRecommendedCalories(form = {}) {
  const protein = Number(form.proteinG || 0);
  const carbs = Number(form.carbsG || 0);
  const fat = Number(form.fatG || 0);
  return protein * 4 + carbs * 4 + fat * 9;
}

function normalizeAdjustmentDraft(form = {}) {
  return {
    kcal: Number(form.kcal || 0),
    proteinG: Number(form.proteinG || 0),
    carbsG: Number(form.carbsG || 0),
    fatG: Number(form.fatG || 0),
  };
}

function formatSignedMacroDelta(value, unitSuffix = 'g') {
  const numericValue = Number(value || 0);
  const sign = numericValue > 0 ? '+' : numericValue < 0 ? '-' : '±';
  const absoluteValue = formatValueWithUnit(Math.abs(numericValue), unitSuffix);
  return `${sign}${absoluteValue}`;
}

function formatAdjustmentSummary(totals = {}) {
  return [
    `${formatSignedMacroDelta(totals.proteinG)} P`,
    `${formatSignedMacroDelta(totals.carbsG)} C`,
    `${formatSignedMacroDelta(totals.fatG)} F`,
    `${formatSignedMacroDelta(totals.kcal, 'kcal')}`,
  ].join(' ');
}

function AdjustmentEntryRow({
  entry,
  menuOpen = false,
  onMenuOpenChange,
  onEdit,
  onDelete,
  deleteState = 'idle',
}) {
  return (
    <FoodEntryRow
      compact
      truncate
      titleText="Adjustment"
      name="Adjustment"
      loggedAt={entry?.loggedAt}
      proteinG={entry?.proteinG}
      carbsG={entry?.carbsG}
      fatG={entry?.fatG}
      kcal={entry?.kcal}
      servings={1}
      action={
        deleteState === 'idle' ? (
          <ActionMenu
            open={menuOpen}
            onOpenChange={onMenuOpenChange}
            triggerTitle="Open adjustment actions"
            renderTrigger={({ open, toggle, title }) => (
              <IconButton
                icon={Menu}
                onClick={toggle}
                active={open}
                title={title}
                size={14}
                strokeWidth={2.15}
                style={adjustmentRowMenuTriggerStyle}
              />
            )}
            items={[
              {
                key: 'edit-adjustment',
                icon: SquarePen,
                label: 'Edit',
                description: 'Update this day adjustment.',
                onSelect: onEdit,
              },
              {
                key: 'delete-adjustment',
                icon: Trash2,
                label: 'Delete',
                description: 'Remove this day adjustment.',
                tone: 'danger',
                onSelect: onDelete,
              },
            ]}
          />
        ) : (
          <AsyncIconActionButton
            state={deleteState}
            idleIcon={Minus}
            onClick={onDelete}
            idleTitle="Delete adjustment"
            loadingTitle="Deleting…"
            successTitle="Deleted"
            size={14}
            strokeWidth={2.2}
            disabled
          />
        )
      }
    />
  );
}

function AdjustmentEditorOverlay({
  dayId,
  form,
  previewTotals,
  recommendedCalories,
  disabled = false,
  onFieldChange,
  onCancel,
  onSave,
  submitState = 'idle',
}) {
  const formattedDate = dayId ? formatHistoryDayHeaderDate(dayId) : '';

  return (
    <BottomComposer
      open={Boolean(dayId)}
      onClose={onCancel}
      title={formattedDate ? `Adjustment (${formattedDate})` : 'Adjustment'}
      subtitle="Enter what you actually had for this day. We'll add one adjustment for the difference."
      width="460px"
      footer={
        <ComposerActionBar
          onCancel={onCancel}
          onConfirm={onSave}
          cancelTitle="Cancel"
          confirmTitle="Apply adjustment"
          loadingTitle="Saving…"
          successTitle="Saved"
          disabled={disabled}
          confirmState={submitState}
        />
      }
    >
      <div style={adjustmentComposerFieldsStyle}>
        <div style={adjustmentFormGridStyle}>
          <AdjustmentField
            label="Protein"
            value={form.proteinG}
            onChange={(value) => onFieldChange('proteinG', value)}
            disabled={disabled}
          />
          <AdjustmentField
            label="Carbs"
            value={form.carbsG}
            onChange={(value) => onFieldChange('carbsG', value)}
            disabled={disabled}
          />
          <AdjustmentField
            label="Fat"
            value={form.fatG}
            onChange={(value) => onFieldChange('fatG', value)}
            disabled={disabled}
          />
          <AdjustmentField
            label="Calories"
            value={form.kcal}
            onChange={(value) => onFieldChange('kcal', value)}
            disabled={disabled}
          />
        </div>

        <MacroSplitPreview
          form={form}
          title="Macro split"
          subtitle="Based on entered macros"
        />

        <div style={adjustmentPreviewCardStyle}>
          <div style={adjustmentPreviewLabelStyle}>Entry to add</div>
          <div style={adjustmentPreviewValueStyle}>{formatAdjustmentSummary(previewTotals)}</div>
        </div>

        <div style={adjustmentMetaRowStyle}>
          <span style={adjustmentRecommendedTextStyle}>Recommended: {recommendedCalories}kcal</span>
        </div>
      </div>
    </BottomComposer>
  );
}

function AdjustmentField({
  label,
  value,
  onChange,
  disabled,
  helperText = '',
}) {
  return (
    <div style={formFieldBlockStyle}>
      <label style={formFieldLabelStyle}>{label}</label>
      <input
        className={sharedTextEntryControlClassName}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={adjustmentFieldControlStyle}
        disabled={disabled}
        placeholder="0"
      />
      {helperText ? (
        <div style={adjustmentFieldHelperTextStyle}>{helperText}</div>
      ) : null}
    </div>
  );
}

function HistoryDayMacroScroller({ totals }) {
  const macroItems = [
    `${formatValueWithUnit(totals.kcal, 'kcal')}`,
    `${formatValueWithUnit(totals.proteinG, 'g')} P`,
    `${formatValueWithUnit(totals.carbsG, 'g')} C`,
    `${formatValueWithUnit(totals.fatG, 'g')} F`,
  ];

  return (
    <div style={dayMacroScrollerStyle}>
      {macroItems.map((item) => (
        <span key={item} style={dayMacroItemStyle}>
          {item}
        </span>
      ))}
    </div>
  );
}

const expandedHeaderActionsRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  padding: '0 0 10px',
};

const expandedHeaderInstructionStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-snug)',
  color: 'var(--text-muted)',
  minWidth: 0,
  flex: 1,
  paddingRight: 6,
};

const adjustmentButtonStyle = {
  ...compactSecondaryButtonStyle,
  flexShrink: 0,
};

const adjustmentButtonMenuActiveStyle = {
  background: 'var(--surface-highlight-subtle)',
  borderColor: 'var(--border-highlight-subtle)',
  boxShadow: 'var(--shadow-highlight-subtle), var(--shadow-sm)',
};

const adjustmentRowStyle = {
  position: 'relative',
  display: 'block',
  padding: '7px 10px',
  minHeight: 0,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border-highlight-subtle)',
  background: 'var(--surface-highlight-subtle)',
  boxShadow: 'var(--shadow-highlight-subtle), var(--shadow-sm)',
};

const adjustmentTrailingMetaStyle = {
  position: 'absolute',
  top: 6,
  right: 10,
  maxWidth: 82,
  display: 'grid',
  justifyItems: 'end',
  gap: 0,
};

const adjustmentTrailingDateStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-heading)',
  color: 'var(--text-muted)',
};

const adjustmentTrailingTimeStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-heading)',
  color: 'var(--text-muted)',
};

const adjustmentRowContentStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  minWidth: 0,
  paddingRight: '86px',
};


const adjustmentRowMainStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
  flex: 1,
};

const adjustmentRowTitleLineStyle = {
  ...typography.rowTitle,
};

const adjustmentRowStatsLineStyle = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
  minWidth: 0,
};

const adjustmentInlineStatStyle = {
  ...typography.rowMeta,
  whiteSpace: 'nowrap',
};

const adjustmentOverlayWrapStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 1200,
};

const adjustmentOverlayBackdropStyle = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.42)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
};

const adjustmentOverlayPanelWrapStyle = {
  position: 'relative',
  zIndex: 1,
  minHeight: '100%',
  display: 'grid',
  placeItems: 'center',
  padding: '18px 14px',
};

const adjustmentOverlayCardStyle = {
  width: 'min(100%, 380px)',
  display: 'grid',
  gap: 12,
};

const adjustmentOverlayDescriptionStyle = {
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
  minWidth: 0,
  flex: 1,
};

const adjustmentFormGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const adjustmentFieldControlStyle = {
  ...standardFormControlStyle,
};

const adjustmentFieldHelperTextStyle = {
  ...typography.helperSoft,
  marginTop: 4,
  lineHeight: 'var(--line-height-snug)',
};

const adjustmentComposerFieldsStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const adjustmentMetaRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  minHeight: 18,
};

const adjustmentRecommendedTextStyle = {
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
};

const adjustmentPreviewCardStyle = {
  padding: '9px 10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-alt)',
  display: 'grid',
  gap: 4,
};

const adjustmentPreviewLabelStyle = {
  ...typography.miniCardLabel,
};

const adjustmentPreviewValueStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-body)',
  color: 'var(--text)',
};

const adjustmentOverlayFooterStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
};

const dismissButtonStyle = {
  ...typography.control,
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  fontWeight: 'var(--font-weight-medium)',
  padding: 0,
};

const resultsCardStyle = {
  overflow: 'hidden',
};

const resultsDividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const resultsBodyStyle = {
  padding: '12px',
  display: 'grid',
  gap: 'var(--space-2)',
};

const historySortButtonStyle = {};

const adjustmentRowMenuTriggerStyle = {
  minWidth: 32,
  width: 32,
  height: 32,
  padding: 0,
  borderRadius: 999,
};

const resultsListWrapStyle = {
  minHeight: 0,
  overflow: 'hidden',
};

const scrollResultsStyle = {
  maxHeight: `${HISTORY_RESULTS_MAX_HEIGHT}px`,
  overflowY: 'auto',
  overflowX: 'hidden',
  paddingRight: 4,
  WebkitOverflowScrolling: 'touch',
  overscrollBehavior: 'contain',
  touchAction: 'pan-y',
};

const resultsListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const dayBlockStyle = {
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-strong)',
  overflow: 'hidden',
};

const dayHeaderButtonStyle = {
  width: '100%',
  border: 'none',
  background: 'transparent',
  color: 'var(--text)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--space-3)',
  textAlign: 'left',
  padding: '9px 10px',
  cursor: 'pointer',
};

const dayHeaderContentStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 0,
  flex: 1,
};

const dayTopLineStyle = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 10,
};

const dayDateStyle = {
  ...typography.rowTitle,
};

const dayCountStyle = {
  ...typography.rowMeta,
  flexShrink: 0,
};

const dayMacroScrollerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  overflowX: 'auto',
  overflowY: 'hidden',
  whiteSpace: 'nowrap',
  scrollbarWidth: 'none',
  WebkitOverflowScrolling: 'touch',
};

const dayMacroItemStyle = {
  ...typography.rowMeta,
  flexShrink: 0,
};

const dayExpandIconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text)',
  flexShrink: 0,
};

const expandedWrapStyle = {
  padding: '10px',
  borderTop: '1px solid var(--divider)',
  background:
    'color-mix(in srgb, var(--surface-strong) 82%, var(--surface) 18%)',
};

const expandedEntriesContainerStyle = {
  minHeight: 0,
  overflow: 'hidden',
};

const expandedEntriesScrollableStyle = {
  maxHeight: `${EXPANDED_ENTRIES_MAX_HEIGHT}px`,
  overflowY: 'auto',
  overflowX: 'hidden',
  paddingRight: 4,
  WebkitOverflowScrolling: 'touch',
  overscrollBehavior: 'contain',
  touchAction: 'pan-y',
};

const expandedEntriesListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

// FILE: /src/features/history/HistoryScreen.jsx
