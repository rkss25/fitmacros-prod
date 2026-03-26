import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Check, Plus } from 'lucide-react';

import Card from '../../components/ui/Card';
import DropdownSectionHeader from '../../components/ui/DropdownSectionHeader';
import HelperTooltip, {
  PRODUCT_INLINE_HELPER_TOOLTIP_PROPS,
} from '../../components/ui/HelperTooltip';
import AsyncIconActionButton from '../../components/ui/AsyncIconActionButton';
import EmptyState from '../../components/ui/EmptyState';
import AutoLogIndicator from '../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import MealComposerForm from '../../components/ui/MealComposerForm';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import AdSlot from '../../components/ads/AdSlot';
import { SectionLoadingState } from '../../components/ui/SectionState';
import SearchFilterQuickAddHeader from '../../components/ui/SearchFilterQuickAddHeader';
import BottomComposer from '../../components/ui/BottomComposer';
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
import { useAuthUser } from '../../stores/authStore.selectors';
import { useUsageState } from '../../stores/billingStore.selectors';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import {
  useEntryLogging,
  useHistoryDays,
  useHistoryEntriesByDay,
  useHistoryLoading,
  useLoadHistoryDaysAction,
  useLoadHistoryEntriesAction,
  useLogCustomEntryAction,
  useLogFromTemplateAction,
} from '../../stores/dailyLogStore.selectors';
import {
  useAddTemplateAction,
  useTemplateSaving,
  useTemplates,
  useTemplatesLoading,
} from '../../stores/templateStore.selectors';
import {
  useResolveFeedbackAction,
} from '../../stores/uiStore.selectors';
import {
  formatDisplayDate,
  formatEntryTime,
  getTodayKey,
} from '../../lib/utils/date';
import {
  getTemplateLibraryLimitPromptCopy,
  getTemplateLibraryUsageHelperText,
} from '../../domain/templateUsageLimits';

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

const quickAddCategoryOptions = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const initialQuickAddForm = {
  category: 'breakfast',
  name: '',
  servings: '1',
  proteinG: '',
  carbsG: '',
  fatG: '',
  kcal: '',
  saveAsTemplate: false,
};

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
  const [quickAddSubmitState, setQuickAddSubmitState] = useState('idle');
  const [quickAddForm, setQuickAddForm] = useState(initialQuickAddForm);
  const [inlineLogActionKey, setInlineLogActionKey] = useState('');
  const [inlineLogActionState, setInlineLogActionState] = useState('idle');

  useEffect(() => {
    if (!user?.uid) {
      return;
    }

    loadHistoryDays(user.uid, QUICK_LOG_HISTORY_LIMIT);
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

  const quickAddSuggestedCalories = useMemo(() => {
    const protein = Number(quickAddForm.proteinG || 0);
    const carbs = Number(quickAddForm.carbsG || 0);
    const fat = Number(quickAddForm.fatG || 0);
    return protein * 4 + carbs * 4 + fat * 9;
  }, [quickAddForm.carbsG, quickAddForm.fatG, quickAddForm.proteinG]);

  useEffect(() => {
    if (!quickAddOpen) {
      return;
    }

    const nextCalories = String(quickAddSuggestedCalories);

    setQuickAddForm((previous) => {
      if (previous.kcal === nextCalories) {
        return previous;
      }

      return {
        ...previous,
        kcal: nextCalories,
      };
    });
  }, [quickAddOpen, quickAddSuggestedCalories]);

  function updateQuickAddField(key, value) {
    setQuickAddForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function resetQuickAddForm() {
    setQuickAddForm(initialQuickAddForm);
  }

  function openQuickAdd() {
    setQuickAddOpen(true);
  }

  function handleSaveAsTemplateToggle(checked) {
    if (checked && atTemplateLimit) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      return;
    }

    updateQuickAddField('saveAsTemplate', checked);
  }

  function closeQuickAdd() {
    resetQuickAddForm();
    setQuickAddSubmitState('idle');
    setQuickAddOpen(false);
  }

  function validateQuickAddForm() {
    if (!quickAddForm.name.trim()) {
      return 'Add a meal name.';
    }

    if (!quickAddForm.category) {
      return 'Choose a category.';
    }

    return '';
  }

  async function maybeSaveTemplateFromQuickAdd() {
    if (!quickAddForm.saveAsTemplate || atTemplateLimit || !user?.uid) {
      return null;
    }

    const templatePayload = {
      name: quickAddForm.name.trim(),
      category: quickAddForm.category,
      defaultServings: quickAddForm.servings || '1',
      proteinG: quickAddForm.proteinG || '0',
      carbsG: quickAddForm.carbsG || '0',
      fatG: quickAddForm.fatG || '0',
      kcal: String(quickAddSuggestedCalories),
    };

    const createdTemplate = await addTemplate(user.uid, templatePayload);

    if (!createdTemplate?.id) {
      return null;
    }

    return createdTemplate;
  }

  async function handleQuickAddSave() {
    const validationMessage = validateQuickAddForm();

    if (validationMessage) {
      resolveFeedback({
        variant: 'error',
        message: validationMessage,
      });
      return;
    }

    const todayKey = getTodayKey();
    const servings = Number(quickAddForm.servings || '1');
    setQuickAddSubmitState('loading');

    if (quickAddForm.saveAsTemplate && atTemplateLimit) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      setQuickAddSubmitState('idle');
      resolveFeedback({
        variant: 'info',
        message: 'Template saving is capped on the free plan.',
      });
      return;
    }

    if (quickAddForm.saveAsTemplate && !atTemplateLimit) {
      const createdTemplate = await maybeSaveTemplateFromQuickAdd();

      if (!createdTemplate?.id) {
        setQuickAddSubmitState('idle');
        resolveFeedback({
          variant: 'error',
          message: 'Unable to save this meal as a template right now.',
        });
        return;
      }

      const createdEntry = await logFromTemplate(
        user?.uid,
        createdTemplate,
        servings,
        todayKey,
        {
          source: ENTRY_SOURCE_TYPES.QUICK_ADD,
        }
      );

      if (!createdEntry) {
        setQuickAddSubmitState('idle');
        resolveFeedback({
          variant: 'error',
          message: 'Unable to save this meal right now.',
        });
        return;
      }

      setQuickAddSubmitState('success');
      window.setTimeout(() => {
        resolveFeedback({ variant: 'success', message: 'Meal saved and added to templates.' });
        closeQuickAdd();
      }, 340);
      return;
    }

    const payload = {
      category: quickAddForm.category,
      templateName: quickAddForm.name.trim(),
      servings,
      proteinG: quickAddForm.proteinG || '0',
      carbsG: quickAddForm.carbsG || '0',
      fatG: quickAddForm.fatG || '0',
      kcal: String(quickAddSuggestedCalories),
      source: ENTRY_SOURCE_TYPES.QUICK_ADD,
    };

    const createdEntry = await logCustomEntry(user?.uid, payload, todayKey);

    if (!createdEntry) {
      setQuickAddSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message: 'Unable to save this meal right now.',
      });
      return;
    }

    setQuickAddSubmitState('success');
    window.setTimeout(() => {
      resolveFeedback({ variant: 'success', message: 'Meal saved.' });
      closeQuickAdd();
    }, 340);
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
              {historyLoading && !recentEntries.length ? (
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
              {templatesLoading && !filteredTemplates.length ? (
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

      {quickAddOpen ? (
        <BottomComposer
          open={quickAddOpen}
          onClose={closeQuickAdd}
          title="Quick add"
          subtitle="Quick add a one-off meal now. Turn on Save as template to reuse it later."
          width="460px"
          footer={
            <ComposerActionBar
              onCancel={closeQuickAdd}
              onConfirm={handleQuickAddSave}
              cancelTitle="Cancel"
              confirmTitle="Log food"
              loadingTitle="Logging…"
              successTitle="Logged"
              disabled={isBusy}
              confirmState={quickAddSubmitState}
            />
          }
        >
          <MealComposerForm
            form={quickAddForm}
            onFieldChange={updateQuickAddField}
            categoryOptions={quickAddCategoryOptions}
            onCancel={closeQuickAdd}
            onSave={handleQuickAddSave}
            disabled={isBusy}
            submitState={quickAddSubmitState}
            saveTitle="Log food"
            savingTitle="Logging…"
            successTitle="Logged"
            recommendedCalories={quickAddSuggestedCalories}
            showSaveAsTemplate
            saveAsTemplateChecked={
              quickAddForm.saveAsTemplate && !atTemplateLimit
            }
            onToggleSaveAsTemplate={handleSaveAsTemplateToggle}
            saveAsTemplateDisabled={isBusy}
            saveAsTemplateInfoText={getTemplateLibraryUsageHelperText(templates.length, templateLimit)}
            description=""
            showActionBar={false}
          />
        </BottomComposer>
      ) : null}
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
