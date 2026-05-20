import { useEffect, useMemo, useState } from 'react';

import LogSectionCard from '../../components/ui/LogSectionCard';
import AsyncIconActionButton from '../../components/ui/AsyncIconActionButton';
import AutoLogIndicator from '../../components/ui/AutoLogIndicator';
import FavoriteToggleButton from '../../components/ui/FavoriteToggleButton';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import FoodEntryListItem, {
  LOG_SECTION_FOOD_ROW_ACTION_INSET,
  LOG_SECTION_FOOD_ROW_ACTION_WIDTH,
  logSectionFoodEntryCardClassName,
  logSectionFoodEntryListBodyClassName,
} from '../../components/ui/FoodEntryList';
import AdSlot from '../../components/ads/AdSlot';
import { SectionLoadingState } from '../../components/ui/SectionState';
import SearchFilterQuickAddHeader from '../../components/ui/SearchFilterQuickAddHeader';
import { appIcons } from '../../components/ui/appIcons';
import { getLogSectionItemCountStatus } from '../../components/ui/logSectionStatus';
import styles from './QuickLogScreen.module.css';
import {
  areTemplateSnapshotsEqual,
  buildLoggedEntryFromTemplate,
  buildTemplateSnapshot,
  ENTRY_SOURCE_TYPES,
  isAutoLoggedEntry,
} from '../../domain/dailyLogs';
import { featureKeys } from '../../domain/features';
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
import { useResolveFeedbackAction } from '../../stores/uiStore.selectors';
import { getTodayKey } from '../../lib/utils/date';

const QUICK_LOG_HISTORY_LIMIT = 14;
const RECENT_ITEMS_LIMIT = 5;
const QUICK_LOG_RECENT_EXPANDED_STORAGE_KEY =
  'fitmacros.quickLog.recentExpanded';
const QUICK_LOG_TEMPLATES_EXPANDED_STORAGE_KEY =
  'fitmacros.quickLog.templatesExpanded';

const categoryOptions = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
  { key: 'all', label: 'All' },
];

export default function QuickLogScreen() {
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

  const templateUsage = useUsageState(
    featureKeys.unlimitedTemplates,
    templates.length
  );
  const templateLimit = templateUsage.limit;
  const atTemplateLimit = !templateUsage.hasCapacity;
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('quick_log');

  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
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
  const [quickAddOpen, setQuickAddOpen] = useState(false);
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
      visibleDays.map((day) => loadHistoryEntries(user.uid, day.dayId))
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
    if (!normalizedSearch && activeCategory === 'all') {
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

  function openQuickAdd() {
    setQuickAddOpen(true);
  }

  function closeQuickAdd() {
    setQuickAddOpen(false);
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
        message: 'Favorite update failed',
      });
      return;
    }

    resolveFeedback({
      variant: 'success',
      message: nextFavorite ? 'Added to Favorites' : 'Removed from Favorites',
    });
  }

  async function handleTemplateQuickLog(actionKey, template, servingsOverride = null) {
    if (!template?.id || !user?.uid) {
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
        message: 'Log failed',
      });
      return;
    }

    setInlineLogActionState('success');
    window.setTimeout(() => {
      setInlineLogActionKey('');
      setInlineLogActionState('idle');
      resolveFeedback({
        variant: 'success',
        message: 'Food logged',
      });
    }, 320);
  }

  const isBusy = entryLogging || templateSaving;
  const disableOtherInlineActions = Boolean(inlineLogActionKey);
  const disableSections = quickAddOpen;
  const recentLoading = (historyLoading || !historyLoadAttempted) && !recentEntries.length;
  const templatesLoadingState = (templatesLoading || !templatesLoadSettled) && !filteredTemplates.length;
  const favoritesLoadingState = (templatesLoading || !templatesLoadSettled) && !filteredFavoriteTemplates.length;
  const recentStatusText = getLogSectionItemCountStatus(recentEntries.length, {
    loading: recentLoading,
  });
  const favoritesStatusText = getLogSectionItemCountStatus(filteredFavoriteTemplates.length, {
    loading: favoritesLoadingState,
  });
  const templatesStatusText = getLogSectionItemCountStatus(filteredTemplates.length, {
    loading: templatesLoadingState,
  });

  return (
    <section className={styles.page}>
      <div className={styles.stickyStack}>
        <SearchFilterQuickAddHeader
          searchPlaceholder="Search food"
          searchValue={searchText}
          onSearchChange={setSearchText}
          filterOptions={categoryOptions}
          activeFilter={activeCategory}
          onFilterChange={setActiveCategory}
          onQuickAdd={openQuickAdd}
          quickAddDisabled={quickAddOpen}
        />
      </div>

      <AdSlot placementKey="quickLogAfterSticky" />

      <div className={styles.sections}>
        <LogSectionCard
          icon={appIcons.quickLog.recent}
          iconClassName={styles.recentIcon}
          title="Recent"
          statusText={recentStatusText}
          metaText={recentEntries.length ? 'Recently logged reusable foods' : recentLoading ? 'Loading meals…' : 'No matching recent meals'}
          expanded={recentExpanded}
          onToggle={() => setRecentExpanded((current) => !current)}
          disabled={disableSections}
          bodyClassName={logSectionFoodEntryListBodyClassName}
          emptyText={recentLoading ? '' : 'Only reusable recent foods appear here.'}
        >
          {recentLoading ? (
            <SectionLoadingState label="Loading recent meals..." />
          ) : recentEntries.length ? (
            recentEntries.map((entry) => {
              const template = templates.find(
                (item) => item.id === entry.templateId
              );

              return (
                <FoodEntryListItem key={entry.id}>
                  <FoodEntryRow
                    className={logSectionFoodEntryCardClassName}
                    titleText={entry.templateName}
                    name={entry.templateName}
                    category={entry.category}
                    foodIconId={entry.foodIconId || entry.templateSnapshot?.foodIconId || template?.foodIconId || ''}
                    showServings={false}
                    actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                    actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                    leadingIndicator={
                      isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                    }
                    trailingIndicator={
                      template?.favorite ? <FavoriteToggleButton active variant="indicator" title="Favorite" /> : null
                    }
                    detailAction={
                      template ? (
                        <FavoriteToggleButton
                          active={Boolean(template.favorite)}
                          onToggle={() => handleTemplateFavoriteToggle(template)}
                          title={template.favorite ? 'Unfavorite' : 'Favorite'}
                          disabled={Boolean(
                            favoriteActionTemplateId &&
                              favoriteActionTemplateId !== template.id
                          )}
                        />
                      ) : null
                    }
                    proteinG={entry.proteinG}
                    carbsG={entry.carbsG}
                    fatG={entry.fatG}
                    kcal={entry.kcal}
                    servings={entry.servings}
                    action={
                      <AsyncIconActionButton
                        state={
                          inlineLogActionKey === `recent-${entry.id}`
                            ? inlineLogActionState
                            : 'idle'
                        }
                        idleIcon={appIcons.actions.add}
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
                        idleTitle={`Log ${entry.templateName}`}
                        loadingTitle="Logging…"
                        successTitle="Logged"
                        size={18}
                        strokeWidth={2.2}
                        surface="always"
                        highlight="hover"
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

        <LogSectionCard
          icon={appIcons.quickLog.favorites}
          iconClassName={styles.favoriteIcon}
          title="Favorites"
          statusText={favoritesStatusText}
          metaText={filteredFavoriteTemplates.length ? 'Starred saved foods ready to log again' : favoritesLoadingState ? 'Loading favorites…' : 'No matching favorites'}
          expanded={favoritesExpanded}
          onToggle={() => setFavoritesExpanded((current) => !current)}
          disabled={disableSections}
          bodyClassName={logSectionFoodEntryListBodyClassName}
          emptyText={favoritesLoadingState ? '' : 'Favorite saved foods from Meals to keep them here.'}
        >
          {favoritesLoadingState ? (
            <SectionLoadingState label="Loading favorites..." />
          ) : filteredFavoriteTemplates.length ? (
            filteredFavoriteTemplates.map((template) => {
              return (
                <FoodEntryListItem key={template.id}>
                  <FoodEntryRow
                    className={logSectionFoodEntryCardClassName}
                    titleText={template.name}
                    name={template.name}
                    category={template.category}
                    foodIconId={template.foodIconId || ''}
                    showServings={false}
                    actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                    actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                    leadingIndicator={template?.recurringLog?.enabled ? <AutoLogIndicator /> : null}
                    trailingIndicator={<FavoriteToggleButton active variant="indicator" title="Favorite" />}
                    detailAction={
                      <FavoriteToggleButton
                        active={Boolean(template.favorite)}
                        onToggle={() => handleTemplateFavoriteToggle(template)}
                        title={template.favorite ? 'Unfavorite' : 'Favorite'}
                        disabled={Boolean(
                          favoriteActionTemplateId &&
                            favoriteActionTemplateId !== template.id
                        )}
                      />
                    }
                    proteinG={template.proteinG}
                    carbsG={template.carbsG}
                    fatG={template.fatG}
                    kcal={template.kcal}
                    servings={template.defaultServings}
                    action={
                      <AsyncIconActionButton
                        state={
                          inlineLogActionKey === `favorite-${template.id}`
                            ? inlineLogActionState
                            : 'idle'
                        }
                        idleIcon={appIcons.actions.add}
                        successIcon={appIcons.actions.check}
                        onClick={() =>
                          handleTemplateQuickLog(`favorite-${template.id}`, template)
                        }
                        idleTitle={`Log ${template.name}`}
                        loadingTitle="Logging…"
                        successTitle="Logged"
                        size={18}
                        strokeWidth={2.2}
                        surface="always"
                        highlight="hover"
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

        <LogSectionCard
          icon={appIcons.quickLog.system}
          iconClassName={styles.systemIcon}
          title="Curated"
          statusText="Coming soon"
          metaText="Curated fitmacros foods will appear here"
          expanded={systemExpanded}
          onToggle={() => setSystemExpanded((current) => !current)}
          disabled={disableSections}
          emptyText="Curated foods will be added after the default food library is prepared."
        />

        <LogSectionCard
          icon={appIcons.quickLog.templates}
          iconClassName={styles.templateIcon}
          title="Templates"
          statusText={templatesStatusText}
          metaText={filteredTemplates.length ? 'Saved foods ready to log again' : templatesLoadingState ? 'Loading templates…' : 'No matching templates'}
          expanded={templatesExpanded}
          onToggle={() => setTemplatesExpanded((current) => !current)}
          disabled={disableSections}
          bodyClassName={logSectionFoodEntryListBodyClassName}
          emptyText={templatesLoadingState ? '' : 'Save quick-add meals as templates to reuse them.'}
        >
          {templatesLoadingState ? (
            <SectionLoadingState label="Loading templates..." />
          ) : filteredTemplates.length ? (
            filteredTemplates.map((template) => {
              return (
                <FoodEntryListItem key={template.id}>
                  <FoodEntryRow
                    className={logSectionFoodEntryCardClassName}
                    titleText={template.name}
                    name={template.name}
                    category={template.category}
                    foodIconId={template.foodIconId || ''}
                    showServings={false}
                    actionInset={LOG_SECTION_FOOD_ROW_ACTION_INSET}
                    actionWidth={LOG_SECTION_FOOD_ROW_ACTION_WIDTH}
                    leadingIndicator={template?.recurringLog?.enabled ? <AutoLogIndicator /> : null}
                    trailingIndicator={template.favorite ? <FavoriteToggleButton active variant="indicator" title="Favorite" /> : null}
                    detailAction={
                      <FavoriteToggleButton
                        active={Boolean(template.favorite)}
                        onToggle={() => handleTemplateFavoriteToggle(template)}
                        title={template.favorite ? 'Unfavorite' : 'Favorite'}
                        disabled={Boolean(
                          favoriteActionTemplateId &&
                            favoriteActionTemplateId !== template.id
                        )}
                      />
                    }
                    proteinG={template.proteinG}
                    carbsG={template.carbsG}
                    fatG={template.fatG}
                    kcal={template.kcal}
                    servings={template.defaultServings}
                    action={
                      <AsyncIconActionButton
                        state={
                          inlineLogActionKey === `template-${template.id}`
                            ? inlineLogActionState
                            : 'idle'
                        }
                        idleIcon={appIcons.actions.add}
                        successIcon={appIcons.actions.check}
                        onClick={() =>
                          handleTemplateQuickLog(`template-${template.id}`, template)
                        }
                        idleTitle={`Log ${template.name}`}
                        loadingTitle="Logging…"
                        successTitle="Logged"
                        size={18}
                        strokeWidth={2.2}
                        surface="always"
                        highlight="hover"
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
      </div>

      {premiumPromptModal}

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

  if (activeCategory !== 'all' && normalizedCategory !== activeCategory) {
    return false;
  }

  if (!normalizedSearch) {
    return true;
  }

  return (
    normalizedName.includes(normalizedSearch) ||
    normalizedCategory.includes(normalizedSearch)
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
