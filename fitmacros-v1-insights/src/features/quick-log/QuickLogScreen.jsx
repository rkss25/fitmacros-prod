import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Check, Plus } from 'lucide-react';

import Card from '../../components/ui/Card';
import DropdownSectionHeader from '../../components/ui/DropdownSectionHeader';
import HelperTooltip from '../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../components/ui/helperTooltipConfig';
import AsyncIconActionButton from '../../components/ui/AsyncIconActionButton';
import EmptyState from '../../components/ui/EmptyState';
import AutoLogIndicator from '../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import AdSlot from '../../components/ads/AdSlot';
import { SectionLoadingState } from '../../components/ui/SectionState';
import SearchFilterQuickAddHeader from '../../components/ui/SearchFilterQuickAddHeader';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
  stickyStackLayoutStyle,
} from '../../components/layout/screenLayout';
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
  useTemplateSaving,
  useTemplates,
  useTemplatesLoading,
} from '../../stores/templateStore.selectors';
import { useResolveFeedbackAction } from '../../stores/uiStore.selectors';
import {
  formatDisplayDate,
  formatEntryTime,
  getTodayKey,
} from '../../lib/utils/date';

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
  const [recentSortOrder, setRecentSortOrder] = useState('desc');
  const [templatesExpanded, setTemplatesExpanded] = useState(() => {
    if (typeof window === 'undefined') {
      return true;
    }

    return (
      window.localStorage.getItem(QUICK_LOG_TEMPLATES_EXPANDED_STORAGE_KEY) !==
      'false'
    );
  });
  const [templateSortOrder, setTemplateSortOrder] = useState('desc');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [inlineLogActionKey, setInlineLogActionKey] = useState('');
  const [inlineLogActionState, setInlineLogActionState] = useState('idle');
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
    setTemplatesExpanded(true);
  }, [activeCategory, normalizedSearch]);

  const filteredTemplates = useMemo(() => {
    return sortTemplates(templates, templateSortOrder).filter((template) => {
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
  }, [activeCategory, normalizedSearch, templateSortOrder, templates]);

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
    return [...eligibleRecentEntries]
      .filter((entry) =>
        matchesQuickLogFilters(entry, normalizedSearch, activeCategory, {
          nameKey: 'templateName',
          categoryKey: 'category',
        })
      )
      .sort((left, right) => {
        const leftTime = getEntryTime(left?.loggedAt);
        const rightTime = getEntryTime(right?.loggedAt);

        if (recentSortOrder === 'asc') {
          return leftTime - rightTime;
        }

        return rightTime - leftTime;
      });
  }, [
    activeCategory,
    eligibleRecentEntries,
    normalizedSearch,
    recentSortOrder,
  ]);

  function openQuickAdd() {
    setQuickAddOpen(true);
  }

  function closeQuickAdd() {
    setQuickAddOpen(false);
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

  const recentSortIcon = ArrowUpDown;
  const templateSortIcon = ArrowUpDown;

  return (
    <section style={pageLayoutStyle}>
      <div style={stickyStackLayoutStyle}>
        <SearchFilterQuickAddHeader
          searchPlaceholder="Search food"
          searchValue={searchText}
          onSearchChange={setSearchText}
          filterOptions={categoryOptions}
          activeFilter={activeCategory}
          onFilterChange={setActiveCategory}
          onQuickAdd={openQuickAdd}
          quickAddDisabled={quickAddOpen}
          cardStyle={sectionBlockLayoutStyle}
        />
      </div>

      <AdSlot placementKey="quickLogAfterSticky" />

      <div style={sectionsLayoutStyle}>
        <Card
          variant="subtle"
          padding="0"
          style={quickAddOpen ? disabledSectionCardStyle : sectionCardStyle}
        >
          <DropdownSectionHeader
            count={recentEntries.length}
            expanded={recentExpanded}
            onToggle={
              quickAddOpen
                ? null
                : () => setRecentExpanded((current) => !current)
            }
            children={<RecentHeaderTitle count={recentEntries.length} />}
            actions={[
              {
                key: 'sort-recent',
                icon: recentSortIcon,
                onClick: () =>
                  setRecentSortOrder((current) =>
                    current === 'desc' ? 'asc' : 'desc'
                  ),
                title:
                  recentSortOrder === 'desc'
                    ? 'Sort oldest first'
                    : 'Sort newest first',
                disabled: quickAddOpen,
              },
            ]}
          />

          {recentExpanded ? <div style={sectionDividerStyle} /> : null}

          {recentExpanded ? (
            <div style={sectionBodyStyle}>
              {((historyLoading || !historyLoadAttempted) && !recentEntries.length) ? (
                <SectionLoadingState label="Loading recent meals..." />
              ) : recentEntries.length === 0 ? (
                <EmptyState
                  title="No recent meals"
                  description="Only template-backed foods that still match the current template can appear here."
                />
              ) : (
                <div style={entriesListStyle}>
                  {recentEntries.map((entry) => {
                    const template = templates.find(
                      (item) => item.id === entry.templateId
                    );
                    const loggedMeta = getEntryDateTimeMeta(entry.loggedAt);

                    return (
                      <FoodEntryRow
                        key={entry.id}
                        compact
                        truncate
                        titleText={entry.templateName}
                        name={entry.templateName}
                        category={entry.category}
                        leadingIndicator={
                          isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                        }
                        trailingDate={loggedMeta.date}
                        trailingDateAriaLabel={
                          loggedMeta.date
                            ? `Logged date ${loggedMeta.date}`
                            : undefined
                        }
                        trailingTime={loggedMeta.time}
                        trailingTimeAriaLabel={
                          loggedMeta.time
                            ? `Logged time ${loggedMeta.time}`
                            : undefined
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
                            idleIcon={Plus}
                            successIcon={Check}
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
                            size={14}
                            strokeWidth={2.2}
                            disabled={
                              !template ||
                              quickAddOpen ||
                              (disableOtherInlineActions &&
                                inlineLogActionKey !== `recent-${entry.id}`)
                            }
                          />
                        }
                        style={quickAddOpen ? disabledRowStyle : undefined}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </Card>

        <Card
          variant="subtle"
          padding="0"
          style={quickAddOpen ? disabledSectionCardStyle : sectionCardStyle}
        >
          <DropdownSectionHeader
            title="Templates"
            count={filteredTemplates.length}
            expanded={templatesExpanded}
            onToggle={
              quickAddOpen
                ? null
                : () => setTemplatesExpanded((current) => !current)
            }
            actions={[
              {
                key: 'sort-templates',
                icon: templateSortIcon,
                onClick: () =>
                  setTemplateSortOrder((current) =>
                    current === 'desc' ? 'asc' : 'desc'
                  ),
                title:
                  templateSortOrder === 'desc'
                    ? 'Sort oldest first'
                    : 'Sort newest first',
                disabled: quickAddOpen,
              },
            ]}
          />

          {templatesExpanded ? <div style={sectionDividerStyle} /> : null}

          {templatesExpanded ? (
            <div style={sectionBodyStyle}>
              {((templatesLoading || !templatesLoadSettled) && !filteredTemplates.length) ? (
                <SectionLoadingState label="Loading templates..." />
              ) : filteredTemplates.length === 0 ? (
                <EmptyState
                  title="No templates saved"
                  description="Save quick-add meals as templates to reuse them."
                />
              ) : (
                <div style={entriesListStyle}>
                  {filteredTemplates.map((template) => {
                    const createdMeta = getEntryDateTimeMeta(
                      template.createdAt
                    );

                    return (
                      <FoodEntryRow
                        key={template.id}
                        compact
                        truncate
                        titleText={template.name}
                        name={template.name}
                        category={template.category}
                        trailingDate={createdMeta.date}
                        trailingDateAriaLabel={
                          createdMeta.date
                            ? `Created date ${createdMeta.date}`
                            : undefined
                        }
                        trailingTime={createdMeta.time}
                        trailingTimeAriaLabel={
                          createdMeta.time
                            ? `Created time ${createdMeta.time}`
                            : undefined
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
                            idleIcon={Plus}
                            successIcon={Check}
                            onClick={() =>
                              handleTemplateQuickLog(`template-${template.id}`, template)
                            }
                            idleTitle={`Log ${template.name}`}
                            loadingTitle="Logging…"
                            successTitle="Logged"
                            size={14}
                            strokeWidth={2.2}
                            disabled={
                              quickAddOpen ||
                              (disableOtherInlineActions &&
                                inlineLogActionKey !== `template-${template.id}`)
                            }
                          />
                        }
                        style={quickAddOpen ? disabledRowStyle : undefined}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </Card>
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

function RecentHeaderTitle({ count }) {
  return (
    <div style={recentHeaderCopyStyle}>
      <div style={recentHeaderTitleRowStyle}>
        <span style={recentHeaderTitleStyle}>Recent</span>
        <HelperTooltip
          text="Shows 5 most recent foods."
          ariaLabel="Recent foods information"
          {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
        />
      </div>
      <div style={recentHeaderMetaStyle}>
        {count} {count === 1 ? 'item' : 'items'}
      </div>
    </div>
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

function sortTemplates(templates, order) {
  return [...templates].sort((left, right) => {
    const leftTime = getEntryTime(left.createdAt);
    const rightTime = getEntryTime(right.createdAt);

    if (order === 'asc') {
      return leftTime - rightTime;
    }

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

function getEntryDateTimeMeta(value) {
  const time = getEntryTime(value);

  if (!time) {
    return {
      date: '',
      time: '',
    };
  }

  const resolvedDate = new Date(time);

  return {
    date: formatDisplayDate(resolvedDate),
    time: formatEntryTime(resolvedDate),
  };
}

const recentHeaderCopyStyle = {
  minWidth: 0,
  display: 'grid',
  gap: 2,
};

const recentHeaderTitleRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  minWidth: 0,
};

const recentHeaderTitleStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--type-weight-eyebrow)',
  lineHeight: 'var(--line-height-tight)',
  letterSpacing: 'var(--tracking-wide)',
  textTransform: 'uppercase',
  color: 'var(--type-color-eyebrow)',
};

const recentHeaderMetaStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--type-weight-helper)',
  lineHeight: 'var(--line-height-tight)',
  color: 'var(--text-soft-ui)',
};

const disabledSectionCardStyle = {
  opacity: 0.52,
  pointerEvents: 'none',
  userSelect: 'none',
};

const sectionCardStyle = {
  overflow: 'hidden',
};

const sectionDividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const sectionBodyStyle = {
  padding: '10px 12px 12px',
};

const entriesListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const disabledRowStyle = {
  opacity: 0.55,
};


// FILE: /src/features/quick-log/QuickLogScreen.jsx
