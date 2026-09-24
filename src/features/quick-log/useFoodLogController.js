import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { areTemplateSnapshotsEqual, buildLoggedEntryFromTemplate, buildTemplateSnapshot, ENTRY_SOURCE_TYPES } from '../../domain/dailyLogs';
import { featureKeys } from '../../domain/features';
import { buildMealFormFromScannerResult, getMealComposerTitleFromScannerResult } from '../assisted-entry/scannerResultMapping';
import { getTemplatePremiumLockPromptCopy, isTemplatePremiumLocked } from '../../domain/templates';
import { CURATED_FOODS, buildCuratedFoodLogPayload } from '../../domain/curatedFoods';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useUsageState } from '../../stores/billingStore.selectors';
import usePremiumPrompt from '../protected/universal/useExperiencePremiumPrompt';
import { useHistoryDays, useHistoryEntriesByDay, useHistoryLoading, useLoadHistoryDaysAction, useLoadHistoryEntriesAction, useEntryLogging, useLogCustomEntryAction, useLogFromTemplateAction } from '../../stores/dailyLogStore.selectors';
import { useAddTemplateAction, useSetTemplateFavoriteAction, useTemplateSaving, useTemplates, useTemplatesLoading } from '../../stores/templateStore.selectors';
import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import { getTodayKey } from '../../lib/utils/date';
const QUICK_LOG_HISTORY_LIMIT = 14;
const RECENT_ITEMS_LIMIT = 10;
const QUICK_LOG_RECENT_EXPANDED_STORAGE_KEY = 'fitmacros.quickLog.recentExpanded';
const QUICK_LOG_TEMPLATES_EXPANDED_STORAGE_KEY = 'fitmacros.quickLog.templatesExpanded';
const categoryOptions = ['breakfast', 'lunch', 'dinner', 'snack'].map(key => ({ key, label: key }));
const getLogSectionItemCountStatus = count => String(count);
export default function useFoodLogController() {
  const user = useAuthUser();
  const templates = useTemplates();
  const templatesLoading = useTemplatesLoading();
  const templateSaving = useTemplateSaving();
  const addTemplate = useAddTemplateAction();
  const setTemplateFavorite = useSetTemplateFavoriteAction();
  const logFromTemplate = useLogFromTemplateAction();
  const logCustomEntry = useLogCustomEntryAction();
  const entryLogging = useEntryLogging();

  const historyDays = useHistoryDays();
  const historyEntriesByDay = useHistoryEntriesByDay();
  const historyLoading = useHistoryLoading();
  const loadHistoryDays = useLoadHistoryDaysAction();
  const loadHistoryEntries = useLoadHistoryEntriesAction();

  const [feedback, setFeedback] = useState(null);
  const resolveFeedback = useCallback((next) => setFeedback(next), []);
  const clearFeedback = useCallback(() => setFeedback(null), []);

  const templateUsage = useUsageState(
    featureKeys.unlimitedTemplates,
    templates.length
  );
  const templateLimit = templateUsage.limit;
  const atTemplateLimit = !templateUsage.hasCapacity;
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('quick_log');

  function openLockedTemplatePrompt(template) {
    openPremiumPrompt(
      featureKeys.unlimitedTemplates,
      getTemplatePremiumLockPromptCopy(template)
    );
  }

  const [searchText, setSearchText] = useState('');
  const [activeSource, setActiveSource] = useState('templates');

  const [activeCategory, setActiveCategory] = useState('');
  const [recentExpanded, setRecentExpanded] = useState(() => {
    if (typeof window === 'undefined') {
      return true;
    }

    return (
      window.localStorage.getItem(QUICK_LOG_RECENT_EXPANDED_STORAGE_KEY) !==
      'false'
    );
  });
  const [favoritesExpanded, setFavoritesExpanded] = useState(true);
  const [systemExpanded, setSystemExpanded] = useState(true);
  const [templatesExpanded, setTemplatesExpanded] = useState(() => {
    if (typeof window === 'undefined') {
      return true;
    }

    return (
      window.localStorage.getItem(QUICK_LOG_TEMPLATES_EXPANDED_STORAGE_KEY) !==
      'false'
    );
  });
  const quickAddInitialFormVersionRef = useRef(0);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddInitialForm, setQuickAddInitialForm] = useState(null);
  const [quickAddInitialFormKey, setQuickAddInitialFormKey] = useState('');
  const [quickAddComposerTitle, setQuickAddComposerTitle] = useState('Quick add');
  const scannerProcessingMode = '';
  const [barcodeScannerOpen, setBarcodeScannerOpen] = useState(false);
  const [mealScannerOpen, setMealScannerOpen] = useState(false);
  const [voiceLogOpen, setVoiceLogOpen] = useState(false);
  const [inlineLogActionKey, setInlineLogActionKey] = useState('');
  const [inlineLogActionState, setInlineLogActionState] = useState('idle');
  const [favoriteActionTemplateId, setFavoriteActionTemplateId] = useState('');
  const [historyLoadAttempted, setHistoryLoadAttempted] = useState(false);
  const [templatesLoadSettled, setTemplatesLoadSettled] = useState(false);

  useEffect(() => {
    if (!user?.uid) {
      setHistoryLoadAttempted(false);
      return;
    }

    let cancelled = false;
    setHistoryLoadAttempted(false);

    Promise.resolve(loadHistoryDays(user.uid, QUICK_LOG_HISTORY_LIMIT)).finally(() => {
      if (!cancelled) {
        setHistoryLoadAttempted(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [loadHistoryDays, user?.uid]);

  useEffect(() => {
    if (!user?.uid || !historyDays.length) {
      return;
    }

    const visibleDays = historyDays.slice(0, QUICK_LOG_HISTORY_LIMIT);
    Promise.all(
      visibleDays.map((day) => loadHistoryEntries(user.uid, day.dayId, { prefetch: true }))
    ).catch(() => {});
  }, [historyDays, loadHistoryEntries, user?.uid]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      QUICK_LOG_RECENT_EXPANDED_STORAGE_KEY,
      String(recentExpanded)
    );
  }, [recentExpanded]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      QUICK_LOG_TEMPLATES_EXPANDED_STORAGE_KEY,
      String(templatesExpanded)
    );
  }, [templatesExpanded]);

  useEffect(() => {
    if (!user?.uid) {
      setTemplatesLoadSettled(false);
      return;
    }

    if (templatesLoading) {
      return;
    }

    setTemplatesLoadSettled(true);
  }, [templatesLoading, user?.uid]);

  const normalizedSearch = searchText.trim().toLowerCase();

  useEffect(() => {
    if (!normalizedSearch && !activeCategory) {
      return;
    }

    setRecentExpanded(true);
    setFavoritesExpanded(true);
    setTemplatesExpanded(true);
  }, [activeCategory, normalizedSearch]);

  const filteredTemplates = useMemo(() => {
    return sortTemplates(templates).filter((template) => {
      return matchesQuickLogFilters(
        template,
        normalizedSearch,
        activeCategory,
        {
          nameKey: 'name',
          categoryKey: 'category',
        }
      );
    });
  }, [activeCategory, normalizedSearch, templates]);

  const filteredFavoriteTemplates = useMemo(() => {
    return filteredTemplates.filter((template) => Boolean(template.favorite));
  }, [filteredTemplates]);

  const filteredCuratedFoods = useMemo(() => {
    return CURATED_FOODS.filter((food) =>
      matchesQuickLogFilters(food, normalizedSearch, activeCategory, {
        nameKey: 'name',
        categoryKey: 'category',
      })
    );
  }, [activeCategory, normalizedSearch]);

  const templatesById = useMemo(() => {
    return templates.reduce((accumulator, template) => {
      if (template?.id) {
        accumulator[template.id] = template;
      }

      return accumulator;
    }, {});
  }, [templates]);

  const eligibleRecentEntries = useMemo(() => {
    const mergedEntries = [];

    historyDays.slice(0, QUICK_LOG_HISTORY_LIMIT).forEach((day) => {
      const entries = historyEntriesByDay[day.dayId] || [];

      entries.forEach((entry) => {
        if (!entry?.templateId || !entry?.templateSnapshot) {
          return;
        }

        const template = templatesById[entry.templateId];

        if (!isEligibleRecentEntry(entry, template)) {
          return;
        }

        mergedEntries.push(entry);
      });
    });

    return mergedEntries
      .sort(
        (left, right) =>
          getEntryTime(right?.loggedAt) - getEntryTime(left?.loggedAt)
      )
      .slice(0, RECENT_ITEMS_LIMIT);
  }, [historyDays, historyEntriesByDay, templatesById]);

  const recentEntries = useMemo(() => {
    return eligibleRecentEntries.filter((entry) =>
      matchesQuickLogFilters(entry, normalizedSearch, activeCategory, {
        nameKey: 'templateName',
        categoryKey: 'category',
      })
    );
  }, [activeCategory, eligibleRecentEntries, normalizedSearch]);

  function openQuickAdd(initialForm = null, options = {}) {
    setQuickAddInitialForm(initialForm);
    setQuickAddComposerTitle(options.title || 'Quick add');
    if (initialForm) {
      quickAddInitialFormVersionRef.current += 1;
    }
    setQuickAddInitialFormKey(initialForm ? String(quickAddInitialFormVersionRef.current) : '');
    setQuickAddOpen(true);
  }

  function closeQuickAdd() {
    setQuickAddOpen(false);
  }


  function openScanner(nextMode) {
    if (nextMode === 'barcode') {
      setBarcodeScannerOpen(true);
      return;
    }


    setMealScannerOpen(true);
  }

  function handleMealScannerResult(result) {
    setMealScannerOpen(false);
    const scannerForm = buildMealFormFromScannerResult(result, 'quick_log');
    clearFeedback();
    openQuickAdd(scannerForm, {
      title: getMealComposerTitleFromScannerResult(result),
    });
  }


  async function handleTemplateFavoriteToggle(template) {
    if (!template?.id || !user?.uid) {
      return;
    }

    const nextFavorite = template.favorite !== true;
    setFavoriteActionTemplateId(template.id);

    const updated = await setTemplateFavorite(user.uid, template.id, nextFavorite);

    setFavoriteActionTemplateId('');

    if (!updated) {
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.favoriteUpdateFailed.message,
      });
      return;
    }

    resolveFeedback({
      variant: 'success',
      message: nextFavorite ? feedbackToastMaster.favoriteAdded.message : feedbackToastMaster.favoriteRemoved.message,
    });
  }

  async function handleCuratedQuickLog(actionKey, food, servingsOverride = null) {
    if (!food?.id || !user?.uid) {
      return;
    }

    const servings = Number(servingsOverride ?? food.defaultServings ?? 1);

    setInlineLogActionKey(actionKey);
    setInlineLogActionState('loading');

    const entryId = await logCustomEntry(
      user.uid,
      buildCuratedFoodLogPayload(food, servings, ENTRY_SOURCE_TYPES.QUICK_LOG),
      getTodayKey()
    );

    if (!entryId) {
      setInlineLogActionKey('');
      setInlineLogActionState('idle');
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.logFailed.message,
      });
      return;
    }

    setInlineLogActionState('success');
    setTimeout(() => {
      setInlineLogActionKey('');
      setInlineLogActionState('idle');
      resolveFeedback({
        variant: 'success',
        message: feedbackToastMaster.foodLogged.message,
      });
    }, 320);
  }

  async function handleTemplateQuickLog(actionKey, template, servingsOverride = null) {
    if (!template?.id || !user?.uid) {
      return;
    }

    if (isTemplatePremiumLocked(template)) {
      openLockedTemplatePrompt(template);
      return;
    }

    const servings = Number(servingsOverride ?? template.defaultServings ?? 1);

    setInlineLogActionKey(actionKey);
    setInlineLogActionState('loading');

    const entryId = await logFromTemplate(
      user.uid,
      template,
      servings,
      getTodayKey(),
      {
        source: ENTRY_SOURCE_TYPES.QUICK_LOG,
      }
    );

    if (!entryId) {
      setInlineLogActionKey('');
      setInlineLogActionState('idle');
      resolveFeedback({
        variant: 'error',
        message: feedbackToastMaster.logFailed.message,
      });
      return;
    }

    setInlineLogActionState('success');
    setTimeout(() => {
      setInlineLogActionKey('');
      setInlineLogActionState('idle');
      resolveFeedback({
        variant: 'success',
        message: feedbackToastMaster.foodLogged.message,
      });
    }, 320);
  }


  const isBusy = entryLogging || templateSaving;
  const disableOtherInlineActions = Boolean(inlineLogActionKey);
  const disableSections = quickAddOpen || Boolean(scannerProcessingMode) || barcodeScannerOpen || mealScannerOpen || voiceLogOpen;
  const recentLoading = (historyLoading || !historyLoadAttempted) && !recentEntries.length;
  const templatesLoadingState = (templatesLoading || !templatesLoadSettled) && !filteredTemplates.length;
  const favoritesLoadingState = (templatesLoading || !templatesLoadSettled) && !filteredFavoriteTemplates.length;
  const recentStatusText = getLogSectionItemCountStatus(recentEntries.length, {
    loading: recentLoading,
  });
  const favoritesStatusText = getLogSectionItemCountStatus(filteredFavoriteTemplates.length, {
    loading: favoritesLoadingState,
  });
  const curatedStatusText = getLogSectionItemCountStatus(filteredCuratedFoods.length);
  const templatesStatusText = getLogSectionItemCountStatus(filteredTemplates.length, {
    loading: templatesLoadingState,
  });
  const activeCategoryLabel = categoryOptions.find((option) => option.key === activeCategory)?.label || '';
  const sharedSectionFilterProps = {
    filterOptions: categoryOptions,
    activeFilterKey: activeCategory,
    activeFilterLabel: activeCategoryLabel,
    onFilterSelect: setActiveCategory,
    onFilterClear: () => setActiveCategory(''),
  };

  return { user, searchText, setSearchText, activeSource, setActiveSource, activeCategory, setActiveCategory, filteredTemplates, filteredFavoriteTemplates, filteredCuratedFoods, recentEntries, templatesById, recentLoading, templatesLoadingState, favoritesLoadingState, inlineLogActionKey, inlineLogActionState, favoriteActionTemplateId, handleTemplateFavoriteToggle, handleCuratedQuickLog, handleTemplateQuickLog, openQuickAdd, closeQuickAdd, quickAddOpen, quickAddInitialForm, quickAddInitialFormKey, quickAddComposerTitle, barcodeScannerOpen, setBarcodeScannerOpen, mealScannerOpen, setMealScannerOpen, voiceLogOpen, setVoiceLogOpen, openScanner, handleMealScannerResult, isBusy, disableSections, templates, templateLimit, atTemplateLimit, addTemplate, logFromTemplate, logCustomEntry, resolveFeedback, openPremiumPrompt, premiumPromptModal, feedback };
}

function isEligibleRecentEntry(entry, template) {
  if (!entry?.templateId || !template?.id || template.id !== entry.templateId) {
    return false;
  }

  if (!entry?.templateSnapshot) {
    return false;
  }

  if (
    !areTemplateSnapshotsEqual(
      entry.templateSnapshot,
      buildTemplateSnapshot(template)
    )
  ) {
    return false;
  }

  const replayedEntry = buildLoggedEntryFromTemplate(
    template,
    Number(entry.servings || 1)
  );

  return (
    String(replayedEntry.templateName || '').trim() ===
      String(entry.templateName || '').trim() &&
    String(replayedEntry.category || '').trim() ===
      String(entry.category || '').trim() &&
    Number(replayedEntry.servings || 0) === Number(entry.servings || 0) &&
    Number(replayedEntry.proteinG || 0) === Number(entry.proteinG || 0) &&
    Number(replayedEntry.carbsG || 0) === Number(entry.carbsG || 0) &&
    Number(replayedEntry.fatG || 0) === Number(entry.fatG || 0) &&
    Number(replayedEntry.kcal || 0) === Number(entry.kcal || 0)
  );
}

function sortTemplates(templates) {
  return [...templates].sort((left, right) => {
    const leftTime = getEntryTime(left.createdAt);
    const rightTime = getEntryTime(right.createdAt);
    return rightTime - leftTime;
  });
}

function matchesQuickLogFilters(item, normalizedSearch, activeCategory, keys) {
  const normalizedName = String(item?.[keys.nameKey] || '').toLowerCase();
  const normalizedCategory = String(
    item?.[keys.categoryKey] || ''
  ).toLowerCase();
  const normalizedKeywords = Array.isArray(item?.keywords)
    ? item.keywords.join(' ').toLowerCase()
    : '';

  if (activeCategory && normalizedCategory !== activeCategory) {
    return false;
  }

  if (!normalizedSearch) {
    return true;
  }

  return (
    normalizedName.includes(normalizedSearch) ||
    normalizedCategory.includes(normalizedSearch) ||
    normalizedKeywords.includes(normalizedSearch)
  );
}

function getEntryTime(value) {
  if (!value) {
    return 0;
  }

  if (typeof value?.toDate === 'function') {
    return value.toDate().getTime();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const seconds = value.seconds * 1000;
    const nanos = Math.floor((value.nanoseconds || 0) / 1000000);
    return seconds + nanos;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
  }

  return 0;
}
