import { useEffect, useMemo, useRef, useState } from 'react';

import LogSectionCard from '../../components/ui/LogSectionCard';
import AsyncIconActionButton from '../../components/ui/AsyncIconActionButton';
import AutoLogIndicator from '../../components/ui/AutoLogIndicator';
import PremiumLockBadge from '../../components/premium/PremiumLockBadge';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import FoodEntryListItem from '../../components/ui/FoodEntryList';
import {
  LOG_SECTION_FOOD_ROW_ACTION_INSET,
  LOG_SECTION_FOOD_ROW_ACTION_WIDTH,
  logSectionFoodEntryCardClassName,
  logSectionFoodEntryListBodyClassName,
} from '../../components/ui/FoodEntryList.constants';
import AdPlacement from '../../components/ads/AdPlacement.web';
import { SectionLoadingState } from '../../components/ui/SectionState';
import SearchFilterQuickAddHeader from '../../components/ui/SearchFilterQuickAddHeader';
import { appIcons } from '../../components/ui/appIcons';
import { getLogSectionItemCountStatus } from '../../components/ui/logSectionStatus';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import styles from './QuickLogScreen.module.css';
import {
  areTemplateSnapshotsEqual,
  buildLoggedEntryFromTemplate,
  buildTemplateSnapshot,
  ENTRY_SOURCE_TYPES,
  isAutoLoggedEntry,
} from '../../domain/dailyLogs';
import { featureKeys } from '../../domain/features';
import BarcodeScannerComposer from '../assisted-entry/BarcodeScannerComposer';
import MealScannerComposer from '../assisted-entry/MealScannerComposer';
import VoiceLogPlaceholderComposer from '../assisted-entry/VoiceLogPlaceholderComposer';
import {
  buildMealFormFromScannerResult,
  getMealComposerTitleFromScannerResult,
} from '../assisted-entry/scannerResultMapping';
import { sharedFoodAddMenuItemConfig } from '../assisted-entry/sharedFoodAddMenuItems';
import {
  processScannerCapture,
} from '../assisted-entry/scannerCaptureProcessors';
import { getTemplatePremiumLockPromptCopy, isTemplatePremiumLocked } from '../../domain/templates';
import { CURATED_FOODS, buildCuratedFoodLogPayload } from '../../domain/curatedFoods';
import QuickAddComposer from './components/QuickAddComposer';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useUsageState } from '../../stores/billingStore.selectors';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import {
  useHistoryDays,
  useHistoryEntriesByDay,
  useHistoryLoading,
  useLoadHistoryDaysAction,
  useLoadHistoryEntriesAction,
} from '../../stores/dailyLogStore.selectors';
import {
  useEntryLogging,
  useLogCustomEntryAction,
  useLogFromTemplateAction,
} from '../../stores/dailyLogStore.selectors';
import {
  useAddTemplateAction,
  useSetTemplateFavoriteAction,
  useTemplateSaving,
  useTemplates,
  useTemplatesLoading,
} from '../../stores/templateStore.selectors';
import {
  useClearFeedbackAction,
  useResolveFeedbackAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import { getTodayKey } from '../../lib/utils/date';

const QUICK_LOG_HISTORY_LIMIT = 14;
const RECENT_ITEMS_LIMIT = 10;
const QUICK_LOG_RECENT_EXPANDED_STORAGE_KEY =
  'fitmacros.quickLog.recentExpanded';
const QUICK_LOG_TEMPLATES_EXPANDED_STORAGE_KEY =
  'fitmacros.quickLog.templatesExpanded';

const sourceFilterOptions = [
  { key: 'templates', label: 'Saved meals' },
  { key: 'recent', label: 'Recent' },
  { key: 'favorites', label: 'Favorites' },
  { key: 'curated', label: 'Foods' },
];

const categoryOptions = [
  { key: 'breakfast', label: 'Breakfast', icon: appIcons.meals.breakfast },
  { key: 'lunch', label: 'Lunch', icon: appIcons.meals.lunch },
  { key: 'dinner', label: 'Dinner', icon: appIcons.meals.dinner },
  { key: 'snack', label: 'Snack', icon: appIcons.meals.snack },
];

export default function QuickLogScreen({ onOpenMeals } = {}) {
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

  const resolveFeedback = useResolveFeedbackAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const clearFeedback = useClearFeedbackAction();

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

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(max-width: 767px)').matches) {
      setActiveSource('recent');
    }
  }, []);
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
  const [scannerProcessingMode, setScannerProcessingMode] = useState('');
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

  async function handleMealScannerCapture(file) {
    if (!file) {
      return {
        ok: false,
        code: 'food_scan_no_photo',
        error: 'Capture a photo first.',
      };
    }

    return processScannerCapture('food_photo', file);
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
    window.setTimeout(() => {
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
    window.setTimeout(() => {
      setInlineLogActionKey('');
      setInlineLogActionState('idle');
      resolveFeedback({
        variant: 'success',
        message: feedbackToastMaster.foodLogged.message,
      });
    }, 320);
  }


  const quickAddMenuItems = [
    {
      ...sharedFoodAddMenuItemConfig.quickLog,
      onSelect: () => openQuickAdd(),
    },
    {
      ...sharedFoodAddMenuItemConfig.voiceLog,
      onSelect: () => setVoiceLogOpen(true),
    },
    {
      ...sharedFoodAddMenuItemConfig.mealScan,
      onSelect: () => openScanner('food_photo'),
    },
    {
      ...sharedFoodAddMenuItemConfig.barcodeScan,
      onSelect: () => openScanner('barcode'),
    },
  ];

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

  return (
    <section className={screenStyles.page}>
      <div className={styles.mobileActions} aria-label="Quick logging actions">
        <button type="button" onClick={() => openScanner('barcode')} disabled={disableSections}>
          <appIcons.quickLog.barcode size={21} strokeWidth={2} aria-hidden="true" />
          <span>Barcode</span>
        </button>
        <button type="button" onClick={() => openScanner('food_photo')} disabled={disableSections}>
          <appIcons.quickLog.scan size={21} strokeWidth={2} aria-hidden="true" />
          <span>Meal photo</span>
        </button>
        <button type="button" onClick={() => openQuickAdd()} disabled={disableSections}>
          <appIcons.actions.add size={21} strokeWidth={2} aria-hidden="true" />
          <span>Manual</span>
        </button>
        {onOpenMeals ? (
          <button type="button" onClick={onOpenMeals} disabled={disableSections}>
            <appIcons.navigation.templates size={21} strokeWidth={2} aria-hidden="true" />
            <span>Meals</span>
          </button>
        ) : null}
      </div>
      <div className={screenStyles.stickyStack}>
        <SearchFilterQuickAddHeader
          searchPlaceholder="Search foods"
          searchValue={searchText}
          onSearchChange={setSearchText}
          filterOptions={sourceFilterOptions}
          activeFilter={activeSource}
          onFilterChange={setActiveSource}
          onQuickAdd={() => openQuickAdd()}
          quickAddDisabled={quickAddOpen || Boolean(scannerProcessingMode) || barcodeScannerOpen || mealScannerOpen || voiceLogOpen}
          quickAddMenuItems={quickAddMenuItems}
          quickAddTriggerTitle="Add food"
        />
      </div>

      <div className={screenStyles.sections}>
        {activeSource === 'recent' ? (
          <LogSectionCard
          icon={appIcons.quickLog.recent}
          iconClassName={styles.recentIcon}
          title="Recent"
          statusText={recentStatusText}
          metaText={recentEntries.length || recentLoading ? 'Recently logged foods.' : 'No recent matches.'}
          expanded={recentExpanded}
          onToggle={() => setRecentExpanded((current) => !current)}
          disabled={disableSections}
          bodyClassName={logSectionFoodEntryListBodyClassName}
          emptyText={recentLoading ? '' : 'No recent matches.'}
          filterTitle="Filter recent category"
          {...sharedSectionFilterProps}
        >
          {recentLoading ? (
            <SectionLoadingState />
          ) : recentEntries.length ? (
            recentEntries.map((entry) => {
              const template = templates.find(
                (item) => item.id === entry.templateId
              );
              const templateLocked = isTemplatePremiumLocked(template);

              return (
                <FoodEntryListItem key={entry.id}>
                  <FoodEntryRow
                    className={logSectionFoodEntryCardClassName}
                    titleText={entry.templateName}
                    name={entry.templateName}
                    category={entry.category}
                    description={entry.description || entry.templateSnapshot?.description || template?.description || ''}
                    foodIconId={entry.foodIconId || entry.templateSnapshot?.foodIconId || template?.foodIconId || ''}
                    foodImage={entry.foodImage || entry.templateSnapshot?.foodImage || template?.foodImage || null}
                    showServings={false}
                    actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                    actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                    leadingIndicator={
                      isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                    }
                    trailingIndicator={
                      templateLocked ? <PremiumLockBadge title="Premium locked saved meal" /> : null
                    }
                    favoriteActive={Boolean(template?.favorite)}
                    onFavoriteToggle={
                      template ? () => handleTemplateFavoriteToggle(template) : undefined
                    }
                    favoriteToggleTitle={template?.favorite ? 'Unfavorite' : 'Favorite'}
                    favoriteToggleDisabled={Boolean(
                      template &&
                        favoriteActionTemplateId &&
                        favoriteActionTemplateId !== template.id
                    )}
                    proteinG={entry.proteinG}
                    carbsG={entry.carbsG}
                    fatG={entry.fatG}
                    kcal={entry.kcal}
                    servings={entry.servings}
                    loggedAt={entry.loggedAt}
                    createdAt={entry.createdAt}
                    action={
                      <AsyncIconActionButton
                        state={
                          inlineLogActionKey === `recent-${entry.id}`
                            ? inlineLogActionState
                            : 'idle'
                        }
                        idleIcon={templateLocked ? appIcons.premium.lock : appIcons.actions.add}
                        successIcon={appIcons.actions.check}
                        onClick={() =>
                          template
                            ? handleTemplateQuickLog(
                                `recent-${entry.id}`,
                                template,
                                Number(entry.servings || 1)
                              )
                            : undefined
                        }
                        idleTitle={templateLocked ? `Unlock ${entry.templateName}` : `Log ${entry.templateName}`}
                        loadingTitle="Logging…"
                        successTitle="Logged"
                        size={18}
                        strokeWidth={2.2}
                        variant="bordered"
                        loadingHighlight
                        resultFeedback="solid"
                        disabled={
                          !template ||
                          quickAddOpen ||
                          (disableOtherInlineActions &&
                            inlineLogActionKey !== `recent-${entry.id}`)
                        }
                      />
                    }
                  />
                </FoodEntryListItem>
              );
            })
          ) : null}
        </LogSectionCard>
        ) : null}

        {activeSource === 'favorites' ? (
          <LogSectionCard
          icon={appIcons.quickLog.favorites}
          iconClassName={styles.favoriteIcon}
          title="Favorites"
          statusText={favoritesStatusText}
          metaText={filteredFavoriteTemplates.length || favoritesLoadingState ? 'Starred foods.' : 'No favorites match.'}
          expanded={favoritesExpanded}
          onToggle={() => setFavoritesExpanded((current) => !current)}
          disabled={disableSections}
          bodyClassName={logSectionFoodEntryListBodyClassName}
          emptyText={favoritesLoadingState ? '' : 'No favorites match.'}
          filterTitle="Filter favorite category"
          {...sharedSectionFilterProps}
        >
          {favoritesLoadingState ? (
            <SectionLoadingState />
          ) : filteredFavoriteTemplates.length ? (
            filteredFavoriteTemplates.map((template) => {
              const templateLocked = isTemplatePremiumLocked(template);

              return (
                <FoodEntryListItem key={template.id}>
                  <FoodEntryRow
                    className={logSectionFoodEntryCardClassName}
                    titleText={template.name}
                    name={template.name}
                    category={template.category}
                    description={template.description || ''}
                    foodIconId={template.foodIconId || ''}
                    foodImage={template.foodImage || null}
                    showServings={false}
                    actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                    actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                    leadingIndicator={template?.recurringLog?.enabled ? <AutoLogIndicator /> : null}
                    trailingIndicator={
                      templateLocked ? <PremiumLockBadge title="Premium locked saved meal" /> : null
                    }
                    favoriteActive={Boolean(template.favorite)}
                    onFavoriteToggle={() => handleTemplateFavoriteToggle(template)}
                    favoriteToggleTitle={template.favorite ? 'Unfavorite' : 'Favorite'}
                    favoriteToggleDisabled={Boolean(
                      favoriteActionTemplateId &&
                        favoriteActionTemplateId !== template.id
                    )}
                    proteinG={template.proteinG}
                    carbsG={template.carbsG}
                    fatG={template.fatG}
                    kcal={template.kcal}
                    servings={template.defaultServings}
                    createdAt={template.createdAt}
                    action={
                      <AsyncIconActionButton
                        state={
                          inlineLogActionKey === `favorite-${template.id}`
                            ? inlineLogActionState
                            : 'idle'
                        }
                        idleIcon={templateLocked ? appIcons.premium.lock : appIcons.actions.add}
                        successIcon={appIcons.actions.check}
                        onClick={() =>
                          handleTemplateQuickLog(`favorite-${template.id}`, template)
                        }
                        idleTitle={templateLocked ? `Unlock ${template.name}` : `Log ${template.name}`}
                        loadingTitle="Logging…"
                        successTitle="Logged"
                        size={18}
                        strokeWidth={2.2}
                        variant="bordered"
                        loadingHighlight
                        resultFeedback="solid"
                        disabled={
                          quickAddOpen ||
                          (disableOtherInlineActions &&
                            inlineLogActionKey !== `favorite-${template.id}`)
                        }
                      />
                    }
                  />
                </FoodEntryListItem>
              );
            })
          ) : null}
        </LogSectionCard>
        ) : null}

        {activeSource === 'curated' ? (
          <LogSectionCard
          icon={appIcons.quickLog.system}
          iconClassName={styles.systemIcon}
          title="Curated"
          statusText={curatedStatusText}
          metaText={filteredCuratedFoods.length ? 'Curated meals.' : 'No curated matches.'}
          expanded={systemExpanded}
          onToggle={() => setSystemExpanded((current) => !current)}
          disabled={disableSections}
          bodyClassName={logSectionFoodEntryListBodyClassName}
          emptyText="No curated matches."
          filterTitle="Filter curated category"
          {...sharedSectionFilterProps}
        >
          {filteredCuratedFoods.length ? (
            filteredCuratedFoods.map((food) => (
              <FoodEntryListItem key={food.id}>
                <FoodEntryRow
                  className={logSectionFoodEntryCardClassName}
                  titleText={food.name}
                  name={food.name}
                  category={food.category}
                  description={food.description || ''}
                  foodIconId={food.foodIconId || ''}
                  foodImage={food.foodImage || null}
                  showServings={false}
                  actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                  actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                  proteinG={food.proteinG}
                  carbsG={food.carbsG}
                  fatG={food.fatG}
                  kcal={food.kcal}
                  servings={food.defaultServings}
                  createdAt={food.createdAt}
                  action={
                    <AsyncIconActionButton
                      state={
                        inlineLogActionKey === `curated-${food.id}`
                          ? inlineLogActionState
                          : 'idle'
                      }
                      idleIcon={appIcons.actions.add}
                      successIcon={appIcons.actions.check}
                      onClick={() =>
                        handleCuratedQuickLog(`curated-${food.id}`, food)
                      }
                      idleTitle={`Log ${food.name}`}
                      loadingTitle="Logging…"
                      successTitle="Logged"
                      size={18}
                      strokeWidth={2.2}
                      variant="bordered"
                      loadingHighlight
                      resultFeedback="solid"
                      disabled={
                        quickAddOpen ||
                        (disableOtherInlineActions &&
                          inlineLogActionKey !== `curated-${food.id}`)
                      }
                    />
                  }
                />
              </FoodEntryListItem>
            ))
          ) : null}
        </LogSectionCard>
        ) : null}

        {activeSource === 'templates' ? (
          <LogSectionCard
          icon={appIcons.quickLog.templates}
          iconClassName={styles.templateIcon}
          title="Templates"
          statusText={templatesStatusText}
          metaText={filteredTemplates.length || templatesLoadingState ? 'Saved templates.' : 'No templates match.'}
          expanded={templatesExpanded}
          onToggle={() => setTemplatesExpanded((current) => !current)}
          disabled={disableSections}
          bodyClassName={logSectionFoodEntryListBodyClassName}
          emptyText={templatesLoadingState ? '' : 'No templates match.'}
          filterTitle="Filter template category"
          {...sharedSectionFilterProps}
        >
          {templatesLoadingState ? (
            <SectionLoadingState />
          ) : filteredTemplates.length ? (
            filteredTemplates.map((template) => {
              const templateLocked = isTemplatePremiumLocked(template);

              return (
                <FoodEntryListItem key={template.id}>
                  <FoodEntryRow
                    className={logSectionFoodEntryCardClassName}
                    titleText={template.name}
                    name={template.name}
                    category={template.category}
                    description={template.description || ''}
                    foodIconId={template.foodIconId || ''}
                    foodImage={template.foodImage || null}
                    showServings={false}
                    actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                    actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                    leadingIndicator={template?.recurringLog?.enabled ? <AutoLogIndicator /> : null}
                    trailingIndicator={
                      templateLocked ? <PremiumLockBadge title="Premium locked saved meal" /> : null
                    }
                    favoriteActive={Boolean(template.favorite)}
                    onFavoriteToggle={() => handleTemplateFavoriteToggle(template)}
                    favoriteToggleTitle={template.favorite ? 'Unfavorite' : 'Favorite'}
                    favoriteToggleDisabled={Boolean(
                      favoriteActionTemplateId &&
                        favoriteActionTemplateId !== template.id
                    )}
                    proteinG={template.proteinG}
                    carbsG={template.carbsG}
                    fatG={template.fatG}
                    kcal={template.kcal}
                    servings={template.defaultServings}
                    createdAt={template.createdAt}
                    action={
                      <AsyncIconActionButton
                        state={
                          inlineLogActionKey === `template-${template.id}`
                            ? inlineLogActionState
                            : 'idle'
                        }
                        idleIcon={templateLocked ? appIcons.premium.lock : appIcons.actions.add}
                        successIcon={appIcons.actions.check}
                        onClick={() =>
                          handleTemplateQuickLog(`template-${template.id}`, template)
                        }
                        idleTitle={templateLocked ? `Unlock ${template.name}` : `Log ${template.name}`}
                        loadingTitle="Logging…"
                        successTitle="Logged"
                        size={18}
                        strokeWidth={2.2}
                        variant="bordered"
                        loadingHighlight
                        resultFeedback="solid"
                        disabled={
                          quickAddOpen ||
                          (disableOtherInlineActions &&
                            inlineLogActionKey !== `template-${template.id}`)
                        }
                      />
                    }
                  />
                </FoodEntryListItem>
              );
            })
          ) : null}
        </LogSectionCard>
        ) : null}
      </div>

      <AdPlacement placementKey="quickLogAfterSticky" />
      {premiumPromptModal}


      <MealScannerComposer
        open={mealScannerOpen}
        onClose={() => setMealScannerOpen(false)}
        onCapture={handleMealScannerCapture}
        onResult={handleMealScannerResult}
      />

      <BarcodeScannerComposer
        open={barcodeScannerOpen}
        onClose={() => setBarcodeScannerOpen(false)}
        onResult={(result) => {
          setBarcodeScannerOpen(false);
          const scannerForm = buildMealFormFromScannerResult(result, 'quick_log');
          openQuickAdd(scannerForm, {
            title: getMealComposerTitleFromScannerResult(result),
          });
        }}
      />

      <VoiceLogPlaceholderComposer
        open={voiceLogOpen}
        onClose={() => setVoiceLogOpen(false)}
      />

      <QuickAddComposer
        open={quickAddOpen}
        onClose={closeQuickAdd}
        userId={user?.uid}
        isBusy={isBusy}
        templatesCount={templates.length}
        templateLimit={templateLimit}
        atTemplateLimit={atTemplateLimit}
        addTemplate={addTemplate}
        logFromTemplate={logFromTemplate}
        logCustomEntry={logCustomEntry}
        resolveFeedback={resolveFeedback}
        openPremiumPrompt={openPremiumPrompt}
        initialForm={quickAddInitialForm}
        initialFormKey={quickAddInitialFormKey}
        composerTitle={quickAddComposerTitle}
      />
    </section>
  );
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
