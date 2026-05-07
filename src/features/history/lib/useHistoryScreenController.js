import { useEffect, useMemo, useState } from 'react';

import { featureKeys } from '../../../domain/features';
import {
  computeAdjustmentDeltaTotals,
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
import {
  HISTORY_EXPANDED_DAY_STORAGE_KEY,
  HISTORY_MORE_RANGE_OPTIONS,
  HISTORY_PRIMARY_RANGE_OPTIONS,
  HISTORY_RESULTS_EXPANDED_STORAGE_KEY,
  formatAverageMacros,
  getHistoryResultsExpandedEntriesMaxHeight,
  getHistoryResultsScrollClassName,
} from './historyScreen.utils';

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
      setAdjustmentDraft(buildEmptyHistoryAdjustmentDraft());
      setAdjustmentSubmitting(false);
    }
  }, [adjustmentEditorDayId, expandedDayId]);

  const historyInsights = useMemo(() => {
    return buildHistoryInsightsModel({
      historyDays: visibleHistoryDays,
      activeTarget: targetState.active,
    });
  }, [targetState.active, visibleHistoryDays]);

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

  function openAdjustmentEditor(dayId, featureKey) {
    if (dayId === todayKey) {
      return;
    }

    if (!hasAdjustmentAccess) {
      openPremiumPrompt(featureKey);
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
    const recommendedCalories = getHistoryRecommendedCalories(nextDraft);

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
    setAdjustmentDraft(buildEmptyHistoryAdjustmentDraft());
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
        nextDraft.kcal = String(getHistoryRecommendedCalories(nextDraft));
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
        normalizeHistoryAdjustmentDraft(adjustmentDraft),
        adjustmentEditorDayId
      );

      if (savedEntry) {
        setAdjustmentSubmitState('success');
        window.setTimeout(() => {
          setAdjustmentEditorDayId('');
          setAdjustmentDraft(buildEmptyHistoryAdjustmentDraft());
          setAdjustmentCaloriesManuallyEdited(false);
          setAdjustmentSubmitState('idle');
          resolveFeedback({
            variant: 'success',
            message: isEditingAdjustment
              ? 'Adjustment updated.'
              : 'Adjustment added.',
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
    () => getHistoryRecommendedCalories(adjustmentDraft),
    [adjustmentDraft]
  );

  const adjustmentPreviewTotals = useMemo(() => {
    return computeAdjustmentDeltaTotals(
      normalizeHistoryAdjustmentDraft(adjustmentDraft),
      expandedBaseTotals
    );
  }, [adjustmentDraft, expandedBaseTotals]);

  return {
    todayKey,
    selectedRange,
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
    visibleHistoryDays,
    historyInsights,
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
    handleSortToggle,
    openAdjustmentEditor,
    closeAdjustmentEditor,
    handleAdjustmentFieldChange,
    handleAdjustmentSave,
    handleAdjustmentDelete,
    handleMealDelete,
    recommendedAdjustmentCalories,
    adjustmentPreviewTotals,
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
