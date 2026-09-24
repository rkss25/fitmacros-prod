import { getDevicePreferenceStorage } from '@/platform/storage/devicePreferences';
import { useEffect, useMemo, useRef, useState } from 'react';

import { featureKeys } from '../../../domain/features';
import {
  computeAdjustmentDeltaTotals,
  getDayEntryCount,
  isAdjustmentEntry,
  normalizeDayEntry,
  sortDaySummaries,
} from '../../../domain/dailyLogs';
import useScrollReveal from '../../../lib/hooks/useScrollReveal';
import { LIST_SCROLL_CONFIG } from '../../../lib/ui/scrollBehavior';
import { getTodayKey } from '../../../lib/utils/date';
import { getPresetDateRange, normalizeDateRange } from '../../../lib/utils/dateRange';
import useDeferredRemovalAction from '../../../lib/hooks/useDeferredRemovalAction';
import {
  buildEmptyHistoryAdjustmentDraft,
  buildHistoryExpandedBaseTotals,
  buildHistoryInsightsModel,
  getHistoryRecommendedCalories,
  normalizeHistoryAdjustmentDraft,
} from './historyViewModel';
import { feedbackToastMaster } from '../../../stores/uiStore.helpers';
import {
  HISTORY_EXPANDED_DAY_STORAGE_KEY,
  HISTORY_MORE_RANGE_OPTIONS,
  HISTORY_PRIMARY_RANGE_OPTIONS,
  HISTORY_RESULTS_EXPANDED_STORAGE_KEY,
  formatAverageMacros,
  getHistoryResultsExpandedEntriesMaxHeight,
  getHistoryResultsScrollClassName,
} from './historyScreen.utils';

const HISTORY_ENTRY_PREFETCH_LIMIT = 14;

export function useHistoryScreenController({
  user,
  targetState,
  historyAccess,
  hasAdjustmentAccess,
  historyDays,
  historyLoading,
  historyError,
  historyEntriesByDay,
  historyEntriesLoadingByDay,
  clearHistoryError,
  loadHistoryDays,
  loadHistoryEntries,
  removeDayEntry,
  saveDayAdjustment,
  resolveFeedback,
  openPremiumPrompt,
}) {
  const todayKey = getTodayKey();
  const hasUnlimitedHistory = historyAccess.allowed;
  const freeHistoryLimit = Number.isFinite(historyAccess.limit)
    ? historyAccess.limit
    : 30;

  const [selectedRange, setSelectedRange] = useState('7');
  const [selectedDayId, setSelectedDayId] = useState('all');
  const [adjustmentEditorDayId, setAdjustmentEditorDayId] = useState('');
  const [adjustmentDraft, setAdjustmentDraft] = useState(
    buildEmptyHistoryAdjustmentDraft()
  );
  const [adjustmentSubmitting, setAdjustmentSubmitting] = useState(false);
  const [adjustmentSubmitState, setAdjustmentSubmitState] = useState('idle');
  const [adjustmentCaloriesManuallyEdited, setAdjustmentCaloriesManuallyEdited] =
    useState(false);
  const [activeAdjustmentMenuDayId, setActiveAdjustmentMenuDayId] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [sortOrder, setSortOrder] = useState('desc');
  const [expandedDayId, setExpandedDayId] = useState(() => {

    return getDevicePreferenceStorage()?.getItem(HISTORY_EXPANDED_DAY_STORAGE_KEY);
  });
  const [resultsExpanded, setResultsExpanded] = useState(() => {

    return (
      getDevicePreferenceStorage()?.getItem(HISTORY_RESULTS_EXPANDED_STORAGE_KEY) !==
      'false'
    );
  });
  const [historyLoadAttempted, setHistoryLoadAttempted] = useState(false);
  const adjustmentDraftHydrationKeyRef = useRef('');
  const historyEntriesPrefetchingRef = useRef(new Set());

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

    getDevicePreferenceStorage()?.setItem(
      HISTORY_RESULTS_EXPANDED_STORAGE_KEY,
      String(resultsExpanded)
    );
  }, [resultsExpanded]);

  useEffect(() => {

    if (expandedDayId) {
      getDevicePreferenceStorage()?.setItem(
        HISTORY_EXPANDED_DAY_STORAGE_KEY,
        expandedDayId
      );
      return;
    }

    getDevicePreferenceStorage()?.removeItem(HISTORY_EXPANDED_DAY_STORAGE_KEY);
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

  const historyRangeDays = useMemo(() => {
    return rangeFilteredHistoryDays
      .slice()
      .sort((left, right) => String(left?.dayId || '').localeCompare(String(right?.dayId || '')));
  }, [rangeFilteredHistoryDays]);

  const visibleHistoryDays = useMemo(() => {
    const sortedDays = sortDaySummaries(rangeFilteredHistoryDays, sortOrder);

    if (selectedDayId === 'all') {
      return sortedDays;
    }

    return sortedDays.filter((day) => day.dayId === selectedDayId);
  }, [rangeFilteredHistoryDays, selectedDayId, sortOrder]);

  useEffect(() => {
    if (selectedDayId === 'all') {
      return;
    }

    const stillVisible = rangeFilteredHistoryDays.some(
      (day) => day.dayId === selectedDayId
    );

    if (!stillVisible) {
      setSelectedDayId('all');
    }
  }, [rangeFilteredHistoryDays, selectedDayId]);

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
    if (
      !user?.uid ||
      historyLoading ||
      !historyLoadAttempted ||
      !visibleHistoryDays.length
    ) {
      return undefined;
    }

    const dayIdsToPrefetch = visibleHistoryDays
      .filter((day) => getDayEntryCount(day) > 0)
      .slice(0, HISTORY_ENTRY_PREFETCH_LIMIT)
      .map((day) => day.dayId)
      .filter((dayId) => {
        return (
          dayId &&
          !Object.prototype.hasOwnProperty.call(historyEntriesByDay, dayId) &&
          !historyEntriesLoadingByDay[dayId] &&
          !historyEntriesPrefetchingRef.current.has(dayId)
        );
      });

    if (!dayIdsToPrefetch.length) {
      return undefined;
    }

    let cancelled = false;
    const runPrefetch = () => {
      if (cancelled) {
        return;
      }

      dayIdsToPrefetch.forEach((dayId) => {
        historyEntriesPrefetchingRef.current.add(dayId);
        Promise.resolve(loadHistoryEntries(user.uid, dayId, { prefetch: true })).finally(() => {
          historyEntriesPrefetchingRef.current.delete(dayId);
        });
      });
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(runPrefetch, { timeout: 600 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback?.(idleId);
      };
    }

    const timeoutId = setTimeout(runPrefetch, 120);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [
    historyEntriesByDay,
    historyEntriesLoadingByDay,
    historyLoadAttempted,
    historyLoading,
    loadHistoryEntries,
    user?.uid,
    visibleHistoryDays,
  ]);

  useEffect(() => {
    setActiveAdjustmentMenuDayId('');
  }, [expandedDayId]);

  const historyInsights = useMemo(() => {
    return buildHistoryInsightsModel({
      historyDays: visibleHistoryDays,
      activeTarget: targetState.active,
      range: normalizedDateRange,
    });
  }, [normalizedDateRange, targetState.active, visibleHistoryDays]);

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
    return buildHistoryExpandedBaseTotals(expandedMealEntries);
  }, [expandedMealEntries]);

  const adjustmentEditorEntries = useMemo(() => {
    if (!adjustmentEditorDayId) {
      return [];
    }

    return (historyEntriesByDay[adjustmentEditorDayId] || []).map((entry) =>
      normalizeDayEntry(entry)
    );
  }, [adjustmentEditorDayId, historyEntriesByDay]);

  const adjustmentEditorAdjustmentEntry = useMemo(() => {
    return adjustmentEditorEntries.find((entry) => isAdjustmentEntry(entry)) || null;
  }, [adjustmentEditorEntries]);

  const adjustmentEditorMealEntries = useMemo(() => {
    return adjustmentEditorEntries.filter((entry) => !isAdjustmentEntry(entry));
  }, [adjustmentEditorEntries]);

  const adjustmentEditorBaseTotals = useMemo(() => {
    return buildHistoryExpandedBaseTotals(adjustmentEditorMealEntries);
  }, [adjustmentEditorMealEntries]);

  const adjustmentEditorDaySummary = useMemo(() => {
    if (!adjustmentEditorDayId) {
      return null;
    }

    return historyDays.find((day) => day.dayId === adjustmentEditorDayId) || null;
  }, [adjustmentEditorDayId, historyDays]);

  const adjustmentEditorEntriesLoading = adjustmentEditorDayId
    ? Boolean(historyEntriesLoadingByDay[adjustmentEditorDayId])
    : false;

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

  useEffect(() => {
    if (!user?.uid || !adjustmentEditorDayId) {
      return;
    }

    loadHistoryEntries(user.uid, adjustmentEditorDayId);
  }, [adjustmentEditorDayId, loadHistoryEntries, user?.uid]);

  useEffect(() => {
    if (!adjustmentEditorDayId) {
      adjustmentDraftHydrationKeyRef.current = '';
      return;
    }

    if (adjustmentEditorEntriesLoading) {
      return;
    }

    const hydrationKey = [
      adjustmentEditorDayId,
      adjustmentEditorAdjustmentEntry?.id || 'new',
      adjustmentEditorEntries.length,
    ].join(':');

    if (adjustmentDraftHydrationKeyRef.current === hydrationKey) {
      return;
    }

    const summaryTotals = adjustmentEditorDaySummary?.totals || {};
    const targetTotals =
      adjustmentEditorAdjustmentEntry?.adjustmentMeta?.targetTotals ||
      (adjustmentEditorEntries.length ? adjustmentEditorBaseTotals : summaryTotals);
    const nextDraft = {
      proteinG: String(targetTotals?.proteinG ?? 0),
      carbsG: String(targetTotals?.carbsG ?? 0),
      fatG: String(targetTotals?.fatG ?? 0),
      kcal: String(targetTotals?.kcal ?? 0),
    };

    adjustmentDraftHydrationKeyRef.current = hydrationKey;
    setAdjustmentDraft(nextDraft);
    setAdjustmentCaloriesManuallyEdited(
      Number(nextDraft.kcal || 0) !== getHistoryRecommendedCalories(nextDraft)
    );
  }, [
    adjustmentEditorAdjustmentEntry,
    adjustmentEditorBaseTotals,
    adjustmentEditorDayId,
    adjustmentEditorDaySummary,
    adjustmentEditorEntries.length,
    adjustmentEditorEntriesLoading,
  ]);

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
        'Free users can review 1W. Go Premium to unlock longer history ranges.',
    });
  }

  function handleRangeSelect(value) {
    const option = primaryRangeOptions.find(item => item.value === value);
    if (option?.locked) { handleLockedRangeSelect(option); return; }
    clearHistoryError();
    setSelectedRange(value);
    setSelectedDayId('all');

    if (value !== 'custom') {
      setDateRange(getPresetDateRange(value, historyDays));
    }
  }

  function handleCustomRangeApply(nextRange) {
    if (!hasUnlimitedHistory) { handleLockedRangeSelect({ label: 'Custom' }); return; }
    clearHistoryError();
    setSelectedRange('custom');
    setSelectedDayId('all');
    setDateRange(nextRange);
  }

  function handleDaySelect(dayId) {
    setSelectedDayId(dayId || 'all');
    setExpandedDayId(null);
  }

  function handleSortToggle() {
    setSortOrder((current) => (current === 'desc' ? 'asc' : 'desc'));
  }

  function getDefaultAdjustmentDayId() {
    if (selectedDayId !== 'all' && selectedDayId !== todayKey) {
      return selectedDayId;
    }

    const latestPastDay = historyRangeDays
      .slice()
      .reverse()
      .find((day) => day.dayId && day.dayId !== todayKey);

    return latestPastDay?.dayId || '';
  }

  function openAdjustmentEditor(dayId = '', featureKey = featureKeys.historyAdjustment) {
    const resolvedDayId = dayId || getDefaultAdjustmentDayId();

    if (!resolvedDayId || resolvedDayId === todayKey) {
      return;
    }

    if (!hasAdjustmentAccess) {
      openPremiumPrompt(featureKey);
      return;
    }

    adjustmentDraftHydrationKeyRef.current = '';
    setAdjustmentEditorDayId(resolvedDayId);
    setAdjustmentDraft(buildEmptyHistoryAdjustmentDraft());
    setAdjustmentCaloriesManuallyEdited(false);
    setActiveAdjustmentMenuDayId('');
  }

  function handleAdjustmentDateSelect(dayId) {
    if (!dayId || dayId === todayKey || dayId === adjustmentEditorDayId) {
      return;
    }

    adjustmentDraftHydrationKeyRef.current = '';
    setAdjustmentEditorDayId(dayId);
    setAdjustmentDraft(buildEmptyHistoryAdjustmentDraft());
    setAdjustmentCaloriesManuallyEdited(false);
  }

  function closeAdjustmentEditor() {
    if (adjustmentSubmitting) {
      return;
    }

    setAdjustmentEditorDayId('');
    setAdjustmentDraft(buildEmptyHistoryAdjustmentDraft());
    setAdjustmentCaloriesManuallyEdited(false);
    adjustmentDraftHydrationKeyRef.current = '';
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
        nextDraft.kcal = String(getHistoryRecommendedCalories(nextDraft));
      }

      return nextDraft;
    });
  }

  async function handleAdjustmentSave() {
    if (!hasAdjustmentAccess) { openPremiumPrompt(featureKeys.historyAdjustment); return; }
    if (!user?.uid || !adjustmentEditorDayId || adjustmentSubmitting) {
      return;
    }

    const isEditingAdjustment = Boolean(adjustmentEditorAdjustmentEntry?.id);

    if (adjustmentEditorEntriesLoading) {
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.adjustmentLoading.message,
      });
      return;
    }

    setAdjustmentSubmitting(true);
    setAdjustmentSubmitState('loading');

    try {
      const savedEntry = await saveDayAdjustment(
        user.uid,
        normalizeHistoryAdjustmentDraft(adjustmentDraft),
        adjustmentEditorDayId
      );

      if (savedEntry) {
        setAdjustmentSubmitState('success');
        setTimeout(() => {
          setAdjustmentEditorDayId('');
          setAdjustmentDraft(buildEmptyHistoryAdjustmentDraft());
          setAdjustmentCaloriesManuallyEdited(false);
          adjustmentDraftHydrationKeyRef.current = '';
          setAdjustmentSubmitState('idle');
          resolveFeedback({
            variant: 'success',
            message: feedbackToastMaster.adjustmentSaved.message,
          });
        }, 340);
        return;
      }

      setAdjustmentSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.saveFailed.message,
      });
    } finally {
      setAdjustmentSubmitting(false);
    }
  }

  async function handleAdjustmentDelete(dayId) {
    if (!hasAdjustmentAccess) { openPremiumPrompt(featureKeys.historyAdjustment); return; }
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
          message: feedbackToastMaster.adjustmentDeleted.message,
        });
      });
      return;
    }

    adjustmentDeleteAction.fail();
    resolveFeedback({
      variant: 'error',
      message: feedbackToastMaster.adjustmentDeleteFailed.message,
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
          message: feedbackToastMaster.entryDeleted.message,
        });
      });
      return;
    }

    mealDeleteAction.fail();
    resolveFeedback({
      variant: 'error',
      message: feedbackToastMaster.entryDeleteFailed.message,
    });
  }

  const adjustmentDayOptions = useMemo(() => {
    return historyRangeDays
      .filter((day) => day.dayId && day.dayId !== todayKey)
      .map((day) => ({
        value: day.dayId,
        label: day.dayId,
      }));
  }, [historyRangeDays, todayKey]);

  const recommendedAdjustmentCalories = useMemo(
    () => getHistoryRecommendedCalories(adjustmentDraft),
    [adjustmentDraft]
  );

  const adjustmentPreviewTotals = useMemo(() => {
    return computeAdjustmentDeltaTotals(
      normalizeHistoryAdjustmentDraft(adjustmentDraft),
      adjustmentEditorBaseTotals
    );
  }, [adjustmentDraft, adjustmentEditorBaseTotals]);

  return {
    todayKey,
    selectedRange,
    selectedDayId,
    adjustmentEditorDayId,
    adjustmentDraft,
    adjustmentSubmitting,
    adjustmentSubmitState,
    activeAdjustmentMenuDayId,
    sortOrder,
    expandedDayId,
    resultsExpanded,
    historyLoadAttempted,
    primaryRangeOptions,
    moreRangeOptions,
    normalizedDateRange,
    historyRangeDays,
    visibleHistoryDays,
    historyInsights,
    activeTarget: targetState.active,
    expandedEntries,
    expandedDayIsToday,
    expandedAdjustmentEntry,
    expandedEntriesLoading,
    shouldScrollResults,
    handleResultsScroll,
    getResultsScrollClassName,
    shouldScrollExpandedEntries,
    handleExpandedEntriesScroll,
    getExpandedEntriesScrollClassName,
    handleToggleDay,
    handleLockedRangeSelect,
    handleRangeSelect,
    handleCustomRangeApply,
    handleDaySelect,
    handleSortToggle,
    openAdjustmentEditor,
    handleAdjustmentDateSelect,
    closeAdjustmentEditor,
    handleAdjustmentFieldChange,
    handleAdjustmentSave,
    handleAdjustmentDelete,
    handleMealDelete,
    recommendedAdjustmentCalories,
    adjustmentPreviewTotals,
    adjustmentEditorEntriesLoading,
    adjustmentDayOptions,
    adjustmentDeleteAction,
    mealDeleteAction,
    setResultsExpanded,
    setActiveAdjustmentMenuDayId,
    expandedBaseTotals,
    formatAverageMacros: () => formatAverageMacros(historyInsights),
    getHistoryResultsScrollClassName,
    getHistoryResultsExpandedEntriesMaxHeight,
    historyError,
    historyLoading,
    clearHistoryError,
    hasAdjustmentAccess,
  };
}
