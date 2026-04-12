import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Flame,
  Infinity as InfinityIcon,
  NotebookPen,
  PieChart,
  Repeat,
  SquarePen,
} from 'lucide-react';

import Card from '../../components/ui/Card';
import FoodEntryRow from '../../components/ui/FoodEntryRow';
import EmptyState from '../../components/ui/EmptyState';
import DropdownSectionHeader from '../../components/ui/DropdownSectionHeader';
import HelperTooltip from '../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../components/ui/helperTooltipConfig';
import MealComposerForm from '../../components/ui/MealComposerForm';
import MiniStatCard from '../../components/ui/MiniStatCard';
import OverviewCard from '../../components/ui/OverviewCard';
import AdSlot from '../../components/ads/AdSlot';
import { SectionLoadingState } from '../../components/ui/SectionState';
import SearchFilterQuickAddHeader from '../../components/ui/SearchFilterQuickAddHeader';
import BottomComposer from '../../components/ui/BottomComposer';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import {
  pageLayoutStyle,
  sectionBlockLayoutStyle,
  sectionsLayoutStyle,
  stickyStackLayoutStyle,
} from '../../components/layout/screenLayout';
import { formatDisplayDate, formatEntryTime } from '../../lib/utils/date';
import { formatMacroSummary } from '../../lib/utils/format';
import useDeferredRemovalAction from '../../lib/hooks/useDeferredRemovalAction';
import { ENTRY_SOURCE_TYPES } from '../../domain/dailyLogs';
import { calculateCaloriesFromMacros } from '../../domain/macros';
import { featureKeys } from '../../domain/features';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useFeatureAccess,
  useFeatureAllowed,
  useUsageState,
} from '../../stores/billingStore.selectors';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import {
  useEntryLogging,
  useLogFromTemplateAction,
} from '../../stores/dailyLogStore.selectors';
import {
  selectTemplateError,
  useAddTemplateAction,
  useClearTemplateErrorAction,
  useRemoveTemplateAction,
  useTemplateDeleting,
  useTemplateError,
  useTemplateSaving,
  useTemplates,
  useTemplatesLoading,
  useUpdateTemplateAction,
} from '../../stores/templateStore.selectors';
import {
  useClearFeedbackAction,
  useResolveFeedbackAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import {
  FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT,
} from '../../domain/features';
import {
  consumeTemplateManagementUsage,
  getTemplateLibraryLimitPromptCopy,
  getTemplateManagementLimitPromptCopy,
  getTemplateManagementUsageState,
} from '../../domain/templateUsageLimits';
import RecurringTemplateSettingsCard from './components/RecurringTemplateSettingsCard';
import TemplateActionMenu from './components/TemplateActionMenu';
import {
  buildRecurringFormFromTemplate,
  buildRecurringPayloadFromForm,
  createInitialRecurringForm,
  getRecurringValidationError,
  updateRecurringFormState,
} from './lib/recurringTemplateConfig';

const initialTemplateForm = {
  name: '',
  category: 'breakfast',
  defaultServings: '1',
  proteinG: '',
  carbsG: '',
  fatG: '',
  kcal: '0',
};

const templateCategoryOptions = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const filterOptions = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
  { key: 'all', label: 'All' },
];

export default function FoodLibraryScreen() {
  const user = useAuthUser();
  const templateAccess = useFeatureAccess(featureKeys.unlimitedTemplates);
  const templates = useTemplates();
  const templatesLoading = useTemplatesLoading();
  const addTemplate = useAddTemplateAction();
  const updateTemplate = useUpdateTemplateAction();
  const removeTemplate = useRemoveTemplateAction();
  const logFromTemplate = useLogFromTemplateAction();
  const entryLogging = useEntryLogging();
  const templateSaving = useTemplateSaving();
  const templateDeleting = useTemplateDeleting();
  const templateError = useTemplateError();
  const clearTemplateError = useClearTemplateErrorAction();

  const resolveFeedback = useResolveFeedbackAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const clearFeedback = useClearFeedbackAction();

  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderSubmitState, setBuilderSubmitState] = useState('idle');
  const [recurringSubmitState, setRecurringSubmitState] = useState('idle');
  const [menuActionTemplateId, setMenuActionTemplateId] = useState('');
  const [menuActionState, setMenuActionState] = useState('idle');
  const [menuActionKind, setMenuActionKind] = useState('idle');
  const [editingTemplateId, setEditingTemplateId] = useState('');
  const [templatesExpanded, setTemplatesExpanded] = useState(true);
  const [sortOrder, setSortOrder] = useState('desc');
  const [activeMenuTemplateId, setActiveMenuTemplateId] = useState('');
  const [recurringTemplateId, setRecurringTemplateId] = useState('');
  const [form, setForm] = useState(initialTemplateForm);
  const [logNowChecked, setLogNowChecked] = useState(false);
  const [recurringForm, setRecurringForm] = useState(() =>
    createInitialRecurringForm()
  );
  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const normalizedSearch = searchText.trim().toLowerCase();
  const hasUnlimitedTemplates = templateAccess.allowed;
  const hasAutoLogAccess = useFeatureAllowed(featureKeys.autoLog);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('templates');
  const [templateManagementUsage, setTemplateManagementUsage] = useState(() =>
    getTemplateManagementUsageState()
  );

  const templateUsage = useUsageState(
    featureKeys.unlimitedTemplates,
    templates.length
  );
  const templateLimit = templateUsage.limit;
  const atTemplateLimit = !templateUsage.hasCapacity;
  const hasTemplateManagementCapacity = hasUnlimitedTemplates || templateManagementUsage.hasCapacity;

  const allSortedTemplates = useMemo(() => {
    return [...templates].sort((left, right) => {
      const leftTime = getTemplateCreatedAtTime(left?.createdAt);
      const rightTime = getTemplateCreatedAtTime(right?.createdAt);

      if (leftTime !== rightTime) {
        return sortOrder === 'desc'
          ? rightTime - leftTime
          : leftTime - rightTime;
      }

      return String(left?.name || '').localeCompare(String(right?.name || ''));
    });
  }, [templates, sortOrder]);

  const filteredTemplates = useMemo(() => {
    return allSortedTemplates.filter((template) => {
      const normalizedName = String(template?.name || '').toLowerCase();
      const normalizedCategory = String(template?.category || '').toLowerCase();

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
    });
  }, [activeCategory, allSortedTemplates, normalizedSearch]);

  const editingTemplate = useMemo(
    () =>
      editingTemplateId
        ? templates.find((template) => template.id === editingTemplateId) ||
          null
        : null,
    [editingTemplateId, templates]
  );

  const computedBuilderCalories = useMemo(() => {
    return calculateCaloriesFromMacros({
      proteinG: form.proteinG,
      carbsG: form.carbsG,
      fatG: form.fatG,
    });
  }, [form.carbsG, form.fatG, form.proteinG]);

  useEffect(() => {
    if (!builderOpen) {
      return;
    }

    const nextCalories = String(computedBuilderCalories);

    setForm((previous) => {
      if (previous.kcal === nextCalories) {
        return previous;
      }

      return {
        ...previous,
        kcal: nextCalories,
      };
    });
  }, [builderOpen, computedBuilderCalories]);

  const overview = useMemo(() => {
    if (!allSortedTemplates.length) {
      return {
        averageCalories: 0,
        averageProtein: 0,
        averageCarbs: 0,
        averageFat: 0,
      };
    }

    const totals = allSortedTemplates.reduce(
      (accumulator, template) => {
        accumulator.kcal += Number(template.kcal || 0);
        accumulator.protein += Number(template.proteinG || 0);
        accumulator.carbs += Number(template.carbsG || 0);
        accumulator.fat += Number(template.fatG || 0);
        return accumulator;
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );

    return {
      averageCalories: Math.round(totals.kcal / allSortedTemplates.length),
      averageProtein: Math.round(totals.protein / allSortedTemplates.length),
      averageCarbs: Math.round(totals.carbs / allSortedTemplates.length),
      averageFat: Math.round(totals.fat / allSortedTemplates.length),
    };
  }, [allSortedTemplates]);

  const isBuilderBusy = templateSaving || templateDeleting || entryLogging;
  const SortIcon = ArrowUpDown;
  const backgroundDisabled = builderOpen;

  function showError(text) {
    showFeedbackToast({ variant: 'error', message: text });
  }

  function updateField(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function updateRecurringField(key, value) {
    setRecurringForm((previous) =>
      updateRecurringFormState(previous, key, value)
    );
  }

  function resetBuilder() {
    setForm(initialTemplateForm);
    setEditingTemplateId('');
    setLogNowChecked(false);
  }

  function closeRecurringSettings() {
    setRecurringTemplateId('');
    setRecurringForm(createInitialRecurringForm());
    setRecurringSubmitState('idle');
  }

  function normalizeTemplateCategory(value) {
    const normalizedValue = String(value || '').toLowerCase();
    return templateCategoryOptions.some(
      (option) => option.value === normalizedValue
    )
      ? normalizedValue
      : 'breakfast';
  }

  function buildTemplateFormFromTemplate(template) {
    return {
      name: template?.name || '',
      category: normalizeTemplateCategory(template?.category),
      defaultServings: String(Number(template?.defaultServings || 1)),
      proteinG: String(template?.proteinG ?? ''),
      carbsG: String(template?.carbsG ?? ''),
      fatG: String(template?.fatG ?? ''),
      kcal: String(template?.kcal ?? 0),
    };
  }

  function openBuilderForCreate() {
    if (atTemplateLimit) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      return;
    }

    resetBuilder();
    closeRecurringSettings();
    setActiveMenuTemplateId('');
    clearFeedback();
    clearTemplateError();
    setBuilderOpen(true);
  }

  function openBuilderForEdit(template) {
    if (!template) {
      return;
    }

    if (!hasTemplateManagementCapacity) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateManagementLimitPromptCopy(
          FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT
        )
      );
      return;
    }

    setForm(buildTemplateFormFromTemplate(template));
    setEditingTemplateId(template.id);
    closeRecurringSettings();
    setActiveMenuTemplateId('');
    clearFeedback();
    clearTemplateError();
    setBuilderOpen(true);
  }

  function closeBuilder() {
    resetBuilder();
    clearFeedback();
    setBuilderSubmitState('idle');
    setBuilderOpen(false);
  }

  async function handleCreateOrUpdate() {
    clearFeedback();

    if (!editingTemplateId && atTemplateLimit) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      return;
    }

    if (
      !form.name.trim() ||
      form.proteinG === '' ||
      form.carbsG === '' ||
      form.fatG === ''
    ) {
      showError(
        'Complete the meal name plus protein, carbs, and fats before saving this template.'
      );
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      defaultServings: Number(form.defaultServings || 1),
      proteinG: Number(form.proteinG || 0),
      carbsG: Number(form.carbsG || 0),
      fatG: Number(form.fatG || 0),
      kcal: Number(form.kcal || 0),
      recurringLog: editingTemplate?.recurringLog || undefined,
    };

    const isEditing = Boolean(editingTemplateId);

    setBuilderSubmitState('loading');

    const saved = isEditing
      ? await updateTemplate(user?.uid, editingTemplateId, payload)
      : await addTemplate(user?.uid, payload);

    if (!saved) {
      setBuilderSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message:
          selectTemplateError() ||
          'Unable to save this template right now. Please try again.',
      });
      return;
    }

    if (logNowChecked) {
      const createdEntry = await logFromTemplate(
        user?.uid,
        saved,
        Number(saved.defaultServings || 1),
        undefined,
        {
          source: ENTRY_SOURCE_TYPES.MANUAL,
        }
      );

      if (!createdEntry) {
        setBuilderSubmitState('idle');
        resolveFeedback({
          variant: 'error',
          message: isEditing
            ? 'Template saved, but logging it now failed.'
            : 'Template created, but logging it now failed.',
        });
        return;
      }
    }

    if (isEditing && !hasUnlimitedTemplates) {
      setTemplateManagementUsage(consumeTemplateManagementUsage());
    }

    setBuilderSubmitState('success');
    window.setTimeout(() => {
      resetBuilder();
      setBuilderOpen(false);
      setBuilderSubmitState('idle');
      setSortOrder('desc');
      resolveFeedback({
      variant: 'success',
      message: logNowChecked
        ? isEditing
          ? 'Template updated and logged successfully.'
          : 'Template saved and logged successfully.'
        : isEditing
        ? 'Template updated successfully.'
        : 'Template saved successfully.',
      });
    }, 340);
  }

  async function handleTemplateLog(template) {
    if (!template?.id) {
      return;
    }

    setActiveMenuTemplateId('');
    setMenuActionTemplateId(template.id);
    setMenuActionKind('log');
    setMenuActionState('loading');

    const created = await logFromTemplate(
      user?.uid,
      template,
      Number(template.defaultServings || 1),
      undefined,
      {
        source: ENTRY_SOURCE_TYPES.MANUAL,
      }
    );

    if (created) {
      setMenuActionState('success');
      window.setTimeout(() => {
        setMenuActionTemplateId('');
        setMenuActionKind('idle');
        setMenuActionState('idle');
        resolveFeedback({
          variant: 'success',
          message: 'Food logged',
        });
      }, 320);
      return;
    }

    setMenuActionTemplateId('');
    setMenuActionKind('idle');
    setMenuActionState('idle');
    resolveFeedback({
      variant: 'error',
      message: 'Log failed',
    });
  }

  const deleteAction = useDeferredRemovalAction({
    items: filteredTemplates,
    getKey: (item) => item?.id,
  });

  async function handleDelete(templateId, index) {
    clearFeedback();
    setActiveMenuTemplateId('');

    if (recurringTemplateId === templateId) {
      closeRecurringSettings();
    }

    if (editingTemplateId === templateId) {
      closeBuilder();
    }

    if (!hasTemplateManagementCapacity) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateManagementLimitPromptCopy(
          FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT
        )
      );
      return;
    }

    const template = filteredTemplates[index];
    const started = deleteAction.begin(template, index);
    if (!started) {
      return;
    }

    setMenuActionTemplateId(templateId);
    setMenuActionKind('delete');
    setMenuActionState('loading');

    const removed = await removeTemplate(user?.uid, templateId);

    if (!removed) {
      deleteAction.fail();
      setMenuActionTemplateId('');
      setMenuActionKind('idle');
      setMenuActionState('idle');
      resolveFeedback({
        variant: 'error',
        message:
          selectTemplateError() ||
          'Unable to remove this template right now. Please try again.',
      });
      return;
    }

    if (!hasUnlimitedTemplates) {
      setTemplateManagementUsage(consumeTemplateManagementUsage());
    }

    setMenuActionState('success');
    deleteAction.succeed(() => {
      setMenuActionTemplateId('');
      setMenuActionKind('idle');
      setMenuActionState('idle');
      resolveFeedback({
        variant: 'success',
        message: 'Template deleted',
      });
    });
  }

  function openRecurringSettings(template) {
    setActiveMenuTemplateId('');

    if (!template) {
      return;
    }

    if (!hasAutoLogAccess) {
      openPremiumPrompt(featureKeys.autoLog);
      return;
    }

    setRecurringTemplateId(template.id);
    setRecurringForm(buildRecurringFormFromTemplate(template));
  }

  async function handleRecurringSave(template) {
    if (!template) {
      return;
    }

    clearFeedback();

    const validationMessage = getRecurringValidationError(recurringForm);

    if (validationMessage) {
      showError(validationMessage);
      return;
    }

    const recurringLog = buildRecurringPayloadFromForm(recurringForm);

    setRecurringSubmitState('loading');

    const updated = await updateTemplate(user?.uid, template.id, {
      name: template.name,
      category: template.category,
      defaultServings: Number(template.defaultServings || 1),
      proteinG: Number(template.proteinG || 0),
      carbsG: Number(template.carbsG || 0),
      fatG: Number(template.fatG || 0),
      kcal: Number(template.kcal || 0),
      recurringLog,
    });

    if (!updated) {
      setRecurringSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message:
          selectTemplateError() ||
          'Unable to save recurring setup right now. Please try again.',
      });
      return;
    }

    setRecurringSubmitState('success');
    window.setTimeout(() => {
      closeRecurringSettings();
      resolveFeedback({
      variant: 'success',
      message: recurringLog.enabled
        ? 'Recurring setup saved. The schedule is now stored, but the auto-log engine itself is still pending implementation.'
        : 'Recurring setup disabled for this template.',
      });
    }, 340);
  }

  function getLibrarySizeNode() {
    if (Number.isFinite(templateLimit) && !hasUnlimitedTemplates) {
      return `${allSortedTemplates.length}/${templateLimit}`;
    }

    return (
      <span style={librarySizeUnlimitedStyle}>
        <span>{allSortedTemplates.length}</span>
        <InfinityIcon size={14} strokeWidth={2.1} />
      </span>
    );
  }

  return (
    <section style={pageLayoutStyle}>
      <div style={stickyStackLayoutStyle}>
        <SearchFilterQuickAddHeader
          searchPlaceholder="Search templates"
          searchValue={searchText}
          onSearchChange={setSearchText}
          filterOptions={filterOptions}
          activeFilter={activeCategory}
          onFilterChange={setActiveCategory}
          onQuickAdd={openBuilderForCreate}
          quickAddDisabled={builderOpen || isBuilderBusy}
          cardStyle={sectionBlockLayoutStyle}
        />
      </div>

      <div style={sectionsLayoutStyle}>
        <OverviewCard>
          <MiniStatCard
            icon={NotebookPen}
            label="Library Size"
            value={getLibrarySizeNode()}
          />
          <MiniStatCard
            icon={SquarePen}
            label="Weekly edits"
            value={
              hasUnlimitedTemplates ? (
                <InfinityIcon size={14} strokeWidth={2.1} />
              ) : `${templateManagementUsage.count}/${FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT}`
            }
          />
          <MiniStatCard
            icon={Flame}
            label="Avg Kcal"
            value={`${overview.averageCalories}kcal`}
          />
          <MiniStatCard
            icon={PieChart}
            label="Avg Macros"
            value={formatAverageMacros(overview)}
          />
        </OverviewCard>

        <AdSlot placementKey="templatesMain" />

        <Card
          variant="subtle"
          padding="0"
          style={
            backgroundDisabled ? disabledSectionCardStyle : templatesCardStyle
          }
        >
          <DropdownSectionHeader
            title={
              <span style={templatesTitleWrapStyle}>
                <span>Templates</span>
                <HelperTooltip
                  text="Repeat icon before the meal name shows recurring status. Green means enabled. Neutral means not enabled."
                  ariaLabel="Templates recurring indicator information"
                  {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
                />
              </span>
            }
            count={filteredTemplates.length}
            expanded={templatesExpanded}
            onToggle={() => setTemplatesExpanded((current) => !current)}
            actions={[
              {
                key: 'sort-templates',
                icon: SortIcon,
                onClick: () =>
                  setSortOrder((current) =>
                    current === 'desc' ? 'asc' : 'desc'
                  ),
                title:
                  sortOrder === 'desc'
                    ? 'Sort oldest first'
                    : 'Sort newest first',
              },
            ]}
            countLabelSingular="item"
            countLabelPlural="items"
          />

          {templatesExpanded ? <div style={sectionDividerStyle} /> : null}

          {templatesExpanded ? (
            <div style={templatesBodyStyle}>
              {templatesLoading && !filteredTemplates.length ? (
                <SectionLoadingState label="Loading meals..." />
              ) : filteredTemplates.length === 0 ? (
                <EmptyState
                  title="No meals yet"
                  description="Create templates here and reuse them anywhere in the app."
                />
              ) : (
                <div style={templateListStyle}>
                  {deleteAction.visibleItems.map((template, index) => {
                    const recurringOpen = recurringTemplateId === template.id;
                    const menuOpen = activeMenuTemplateId === template.id;
                    const disableOtherRows =
                      recurringTemplateId &&
                      recurringTemplateId !== template.id;
                    const createdMeta = getTemplateCreatedMeta(
                      template.createdAt
                    );

                    return (
                      <div
                        key={template.id}
                        style={{
                          ...templateItemStackStyle,
                          ...(recurringOpen
                            ? templateItemStackOpenStyle
                            : null),
                          ...(disableOtherRows
                            ? disabledOtherTemplateStyle
                            : null),
                        }}
                      >
                        <FoodEntryRow
                          compact
                          truncate
                          titleText={template.name}
                          name={template.name}
                          category={template.category}
                          leadingIndicator={getRecurringIndicator(template)}
                          proteinG={template.proteinG}
                          carbsG={template.carbsG}
                          fatG={template.fatG}
                          kcal={template.kcal}
                          servings={template.defaultServings}
                          trailingDate={createdMeta.date}
                          trailingDateAriaLabel="Created date"
                          trailingTime={createdMeta.time}
                          trailingTimeAriaLabel="Created time"
                          style={templateRowStyle}
                          action={
                            <TemplateActionMenu
                              template={template}
                              open={menuOpen}
                              onOpenChange={(nextOpen) =>
                                setActiveMenuTemplateId(
                                  nextOpen ? template.id : ''
                                )
                              }
                              hasAutoLogAccess={hasAutoLogAccess}
                              triggerState={menuActionTemplateId === template.id ? menuActionState : 'idle'}
                              triggerLoadingTitle={menuActionKind === 'delete' ? 'Deleting…' : 'Logging…'}
                              triggerSuccessTitle={menuActionKind === 'delete' ? 'Deleted' : 'Logged'}
                              disabled={Boolean(menuActionTemplateId && menuActionTemplateId !== template.id)}
                              onLog={() => handleTemplateLog(template)}
                              onEdit={() => openBuilderForEdit(template)}
                              onSettings={() => openRecurringSettings(template)}
                              onDelete={() => handleDelete(template.id, index)}
                            />
                          }
                        />

                        {recurringOpen ? null : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </Card>
      </div>

      {premiumPromptModal}

      {recurringTemplateId ? (
        <BottomComposer
          open={Boolean(recurringTemplateId)}
          onClose={closeRecurringSettings}
          title="Auto-log"
          subtitle="Store a recurring schedule for this template."
          width="480px"
          variant="config"
          footer={
            <ComposerActionBar
              onCancel={closeRecurringSettings}
              onConfirm={() => handleRecurringSave(templates.find((template) => template.id === recurringTemplateId))}
              cancelTitle="Cancel"
              confirmTitle="Save setup"
              loadingTitle="Saving…"
              successTitle="Saved"
              disabled={templateSaving}
              confirmState={recurringSubmitState}
            />
          }
        >
          <RecurringTemplateSettingsCard
            template={templates.find((template) => template.id === recurringTemplateId) || { name: 'template' }}
            form={recurringForm}
            onFieldChange={updateRecurringField}
            disabled={templateSaving}
          />
        </BottomComposer>
      ) : null}

      {builderOpen ? (
        <BottomComposer
          open={builderOpen}
          onClose={closeBuilder}
          title={editingTemplateId ? 'Edit template' : 'Quick add'}
          subtitle={editingTemplateId ? 'Update this reusable template.' : 'Quick add creates a reusable template. Turn on Log this now to add it today too.'}
          width="460px"
          footer={
            <ComposerActionBar
              onCancel={closeBuilder}
              onConfirm={handleCreateOrUpdate}
              cancelTitle="Cancel"
              confirmTitle={editingTemplateId ? 'Save changes' : 'Save template'}
              loadingTitle="Saving…"
              successTitle="Saved"
              disabled={isBuilderBusy}
              confirmState={builderSubmitState}
            />
          }
        >
          {templateError ? (
            <div style={inlineErrorStyle}>{templateError}</div>
          ) : null}

          <MealComposerForm
            form={form}
            onFieldChange={updateField}
            categoryOptions={templateCategoryOptions}
            onCancel={closeBuilder}
            onSave={handleCreateOrUpdate}
            disabled={isBuilderBusy}
            submitState={builderSubmitState}
            saveTitle={editingTemplateId ? 'Save changes' : 'Save template'}
            savingTitle={editingTemplateId ? 'Saving…' : 'Saving…'}
            successTitle="Saved"
            recommendedCalories={computedBuilderCalories}
            showLogNow
            logNowChecked={logNowChecked}
            onToggleLogNow={setLogNowChecked}
            logNowInfoText="Enable this to log this meal now."
            description=""
            showActionBar={false}
          />
        </BottomComposer>
      ) : null}
    </section>
  );
}

function formatAverageMacros(overview) {
  return formatMacroSummary({
    proteinG: overview.averageProtein,
    carbsG: overview.averageCarbs,
    fatG: overview.averageFat,
  });
}

function getRecurringIndicator(template) {
  const recurringEnabled = Boolean(template?.recurringLog?.enabled);

  return (
    <span
      aria-label={
        recurringEnabled ? 'Recurring log enabled' : 'Recurring log not enabled'
      }
      title={
        recurringEnabled ? 'Recurring log enabled' : 'Recurring log not enabled'
      }
      style={{
        ...recurringIndicatorStyle,
        color: recurringEnabled ? '#16A34A' : 'var(--text-muted)',
      }}
    >
      <Repeat size={12} strokeWidth={2.1} />
    </span>
  );
}

function getTemplateCreatedMeta(value) {
  const normalizedDate = normalizeTemplateDate(value);

  if (!normalizedDate) {
    return {
      date: '',
      time: '',
    };
  }

  return {
    date: formatDisplayDate(normalizedDate),
    time: formatEntryTime(normalizedDate),
  };
}

function getTemplateCreatedAtTime(value) {
  const normalizedDate = normalizeTemplateDate(value);
  return normalizedDate ? normalizedDate.getTime() : 0;
}

function normalizeTemplateDate(value) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value?.toDate === 'function') {
    const converted = value.toDate();
    return converted instanceof Date && !Number.isNaN(converted.getTime())
      ? converted
      : null;
  }

  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const milliseconds =
      value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1000000);
    const converted = new Date(milliseconds);
    return Number.isNaN(converted.getTime()) ? null : converted;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const converted = new Date(value);
    return Number.isNaN(converted.getTime()) ? null : converted;
  }

  return null;
}

const disabledSectionCardStyle = {
  opacity: 0.52,
  pointerEvents: 'none',
  userSelect: 'none',
};

const librarySizeUnlimitedStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};

const inlineErrorStyle = {
  marginBottom: 10,
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--danger) 14%, var(--surface-elevated))',
  border: '1px solid color-mix(in srgb, var(--danger) 22%, transparent)',
  color: 'var(--text)',
  fontSize: 'var(--font-caption)',
  lineHeight: 1.45,
};

const templatesCardStyle = {
  overflow: 'hidden',
};

const templatesTitleWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};

const recurringIndicatorStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 1,
};

const sectionDividerStyle = {
  height: 1,
  background: 'var(--divider)',
};

const templatesBodyStyle = {
  padding: '10px 12px 12px',
  display: 'grid',
  gap: 10,
};

const templateListStyle = {
  display: 'grid',
  gap: 10,
};

const templateItemStackStyle = {
  display: 'grid',
  gap: 0,
  transition: 'opacity 160ms ease',
};

const templateItemStackOpenStyle = {
  gap: 8,
};

const disabledOtherTemplateStyle = {
  opacity: 0.46,
};

const templateRowStyle = {
  paddingRight: 56,
};


// FILE: /src/features/templates/FoodLibraryScreen.jsx
