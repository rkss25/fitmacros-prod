import { useEffect, useMemo, useRef, useState } from 'react';

import AdSlot from '../../components/ads/AdSlot';
import BottomComposer from '../../components/ui/BottomComposer';
import ComposerActionBar from '../../components/ui/ComposerActionBar';
import MealComposerForm from '../../components/ui/MealComposerForm';
import SearchFilterQuickAddHeader from '../../components/ui/SearchFilterQuickAddHeader';
import BarcodeScannerComposer from '../assisted-entry/BarcodeScannerComposer';
import NativeScannerCaptureInputs from '../assisted-entry/NativeScannerCaptureInputs';
import MealScannerComposer from '../assisted-entry/MealScannerComposer';
import {
  buildMealFormFromScannerResult,
  getMealComposerTitleFromScannerResult,
} from '../assisted-entry/scannerResultMapping';
import { sharedFoodAddMenuItemConfig } from '../assisted-entry/sharedFoodAddMenuItems';
import {
  getScannerProcessingMessage,
  processScannerCapture,
} from '../assisted-entry/scannerCaptureProcessors';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import useDeferredRemovalAction from '../../lib/hooks/useDeferredRemovalAction';
import { ENTRY_SOURCE_TYPES } from '../../domain/dailyLogs';
import { sanitizeFoodImageForWrite } from '../../domain/foodImages';
import { feedbackToastMaster } from '../../stores/uiStore.helpers';
import {
  buildTemplateMutationInput,
  getTemplatePremiumLockPromptCopy,
  isTemplatePremiumLocked,
} from '../../domain/templates';
import { hasRequiredMealComposerDetails } from '../../lib/forms/mealComposerValidation';
import {
  createTemplateMealDraft,
  hasAuthoritativeMealComposerCalories,
  mealComposerDraftSources,
  shouldAutofillMealComposerCalories,
} from '../../lib/forms/mealComposerDraft';
import { deleteFoodImage, uploadFoodImage } from '../../lib/firebase/foodImageRepo';
import { featureKeys } from '../../domain/features';
import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useFeatureAccess,
  useFeatureAllowed,
  useUsageState,
} from '../../stores/billingStore.selectors';
import {
  useEntryLogging,
  useLogFromTemplateAction,
} from '../../stores/dailyLogStore.selectors';
import {
  selectTemplateError,
  useAddTemplateAction,
  useClearTemplateErrorAction,
  useRemoveTemplateAction,
  useSetTemplateFavoriteAction,
  useTemplateDeleting,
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
import { FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT } from '../../domain/features';
import {
  getTemplateLibraryLimitPromptCopy,
  getTemplateManagementLimitPromptCopy,
  getTemplateManagementUsageState,
} from '../../domain/templateUsageLimits';
import RecurringTemplateSettingsCard from './components/RecurringTemplateSettingsCard';
import TemplateLibraryOverviewCard from './components/TemplateLibraryOverviewCard';
import TemplateLibrarySection from './components/TemplateLibrarySection';
import {
  buildRecurringFormFromTemplate,
  buildRecurringPayloadFromForm,
  createInitialRecurringForm,
  getRecurringValidationError,
  updateRecurringFormState,
} from './lib/recurringTemplateConfig';
import {
  buildTemplateFormFromTemplate,
  buildTemplateOverview,
  calculateTemplateFormCalories,
  filterOptions,
  getTemplateCreatedAtTime,
  getTemplateSaveSuccessMessage,
  initialTemplateForm,
  templateCategoryOptions,
} from './lib/templateLibraryScreen';

export default function FoodLibraryScreen() {
  const user = useAuthUser();
  const templateAccess = useFeatureAccess(featureKeys.unlimitedTemplates);
  const templates = useTemplates();
  const templatesLoading = useTemplatesLoading();
  const addTemplate = useAddTemplateAction();
  const updateTemplate = useUpdateTemplateAction();
  const removeTemplate = useRemoveTemplateAction();
  const setTemplateFavorite = useSetTemplateFavoriteAction();
  const logFromTemplate = useLogFromTemplateAction();
  const entryLogging = useEntryLogging();
  const templateSaving = useTemplateSaving();
  const templateDeleting = useTemplateDeleting();
  const clearTemplateError = useClearTemplateErrorAction();

  const resolveFeedback = useResolveFeedbackAction();
  const showFeedbackToast = useShowFeedbackToastAction();
  const clearFeedback = useClearFeedbackAction();

  const foodPhotoCaptureInputRef = useRef(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderTitleOverride, setBuilderTitleOverride] = useState('');
  const [builderSubmitState, setBuilderSubmitState] = useState('idle');
  const [recurringSubmitState, setRecurringSubmitState] = useState('idle');
  const [menuActionTemplateId, setMenuActionTemplateId] = useState('');
  const [menuActionState, setMenuActionState] = useState('idle');
  const [menuActionKind, setMenuActionKind] = useState('idle');
  const [editingTemplateId, setEditingTemplateId] = useState('');
  const [overviewExpanded, setOverviewExpanded] = useState(true);
  const [templatesExpanded, setTemplatesExpanded] = useState(true);
  const [activeMenuTemplateId, setActiveMenuTemplateId] = useState('');
  const [recurringTemplateId, setRecurringTemplateId] = useState('');
  const [form, setForm] = useState(initialTemplateForm);
  const [caloriesManuallyEdited, setCaloriesManuallyEdited] = useState(false);
  const [builderDraftSource, setBuilderDraftSource] = useState(mealComposerDraftSources.manual);
  const [logNowChecked, setLogNowChecked] = useState(false);
  const [recurringForm, setRecurringForm] = useState(() =>
    createInitialRecurringForm()
  );
  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [scannerProcessingMode, setScannerProcessingMode] = useState('');
  const [barcodeScannerOpen, setBarcodeScannerOpen] = useState(false);
  const [mealScannerOpen, setMealScannerOpen] = useState(false);

  const normalizedSearch = searchText.trim().toLowerCase();
  const hasUnlimitedTemplates = templateAccess.allowed;
  const hasAutoLogAccess = useFeatureAllowed(featureKeys.autoLog);
  const hasFoodPhotoScanAccess = useFeatureAllowed(featureKeys.foodPhotoScan);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('templates');

  function openLockedTemplatePrompt(template) {
    openPremiumPrompt(
      featureKeys.unlimitedTemplates,
      getTemplatePremiumLockPromptCopy(template)
    );
  }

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
        return rightTime - leftTime;
      }

      return String(left?.name || '').localeCompare(String(right?.name || ''));
    });
  }, [templates]);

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

  const computedBuilderCalories = useMemo(
    () => calculateTemplateFormCalories(form),
    [form]
  );

  useEffect(() => {
    if (!shouldAutofillMealComposerCalories({
      open: builderOpen,
      caloriesManuallyEdited,
      draftSource: builderDraftSource,
    })) {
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
  }, [builderDraftSource, builderOpen, caloriesManuallyEdited, computedBuilderCalories]);


  const overview = useMemo(
    () => buildTemplateOverview(allSortedTemplates),
    [allSortedTemplates]
  );


  const quickAddMenuItems = [
    {
      ...sharedFoodAddMenuItemConfig.manual,
      onSelect: () => openBuilderForCreate(),
    },
    {
      ...sharedFoodAddMenuItemConfig.barcode,
      onSelect: () => openScanner('barcode'),
    },
    {
      ...sharedFoodAddMenuItemConfig.mealScan,
      premiumLocked: !hasFoodPhotoScanAccess,
      onSelect: () => openScanner('food_photo'),
    },
  ];

  const isBuilderBusy = templateSaving || templateDeleting || entryLogging;
  const backgroundDisabled = builderOpen || Boolean(scannerProcessingMode) || barcodeScannerOpen || mealScannerOpen;

  function showError(text) {
    showFeedbackToast({ variant: 'error', message: text });
  }

  function resetMenuActionState() {
    setMenuActionTemplateId('');
    setMenuActionKind('idle');
    setMenuActionState('idle');
  }

  function finishMenuAction({ state, variant, message, delay = 320, afterReset }) {
    setMenuActionState(state);
    window.setTimeout(() => {
      afterReset?.();
      resetMenuActionState();
      resolveFeedback({ variant, message });
    }, delay);
  }

  function revokeTemplatePreviewUrl(templateForm = form) {
    const previewUrl = templateForm?.foodImage?.previewUrl;
    if (previewUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(previewUrl);
    }
  }

  function updateField(key, value) {
    if (key === 'kcal') {
      setCaloriesManuallyEdited(true);
    }

    setForm((previous) => {
      if (key === 'foodImage' && previous.foodImage?.previewUrl && previous.foodImage.previewUrl !== value?.previewUrl) {
        revokeTemplatePreviewUrl(previous);
      }

      return { ...previous, [key]: value };
    });
  }

  function updateRecurringField(key, value) {
    setRecurringForm((previous) =>
      updateRecurringFormState(previous, key, value)
    );
  }

  function resetBuilder() {
    revokeTemplatePreviewUrl();
    setForm(initialTemplateForm);
    setCaloriesManuallyEdited(false);
    setBuilderDraftSource(mealComposerDraftSources.manual);
    setBuilderTitleOverride('');
    setEditingTemplateId('');
    setLogNowChecked(false);
  }

  function closeRecurringSettings() {
    setRecurringTemplateId('');
    setRecurringForm(createInitialRecurringForm());
    setRecurringSubmitState('idle');
  }

  function openBuilderForCreate(initialForm = null, options = {}) {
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
    if (initialForm) {
      setForm(createTemplateMealDraft(initialForm));
      setBuilderTitleOverride(options.title || '');
      setBuilderDraftSource(mealComposerDraftSources.scanner);
      setCaloriesManuallyEdited(hasAuthoritativeMealComposerCalories(initialForm));
    }
    setBuilderOpen(true);
  }

  function triggerMealScanCapture() {
    const input = foodPhotoCaptureInputRef.current;

    if (input) {
      input.value = '';
      input.click?.();
    }
  }

  function openScanner(nextMode) {
    if (atTemplateLimit) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      return;
    }

    if (nextMode === 'barcode') {
      setBarcodeScannerOpen(true);
      return;
    }

    if (nextMode === 'food_photo' && !hasFoodPhotoScanAccess) {
      openPremiumPrompt(featureKeys.foodPhotoScan);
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
    const scannerForm = buildMealFormFromScannerResult(result, 'template');
    openBuilderForCreate(scannerForm, {
      title: getMealComposerTitleFromScannerResult(result),
    });
  }

  async function handleNativeScannerCapture(nextMode, file) {
    if (!file) {
      return;
    }

    setScannerProcessingMode(nextMode);
    showFeedbackToast({
      variant: 'info',
      message: getScannerProcessingMessage(nextMode),
      persistent: true,
    });

    try {
      const response = await processScannerCapture(nextMode, file);

      if (!response.ok || !response.result) {
        showFeedbackToast({
          variant: 'error',
          message: response.error || 'Scanner could not read this item. Try again or use Manual.',
        });
        return;
      }

      const scannerForm = buildMealFormFromScannerResult(response.result, 'template');
      clearFeedback();
      openBuilderForCreate(scannerForm, {
        title: getMealComposerTitleFromScannerResult(response.result),
      });
    } catch {
      showFeedbackToast({
        variant: 'error',
        message: 'Scanner could not process this item. Try again or use Manual.',
      });
    } finally {
      setScannerProcessingMode('');
    }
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
    setBuilderDraftSource(mealComposerDraftSources.template);
    setCaloriesManuallyEdited(true);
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

  async function resolveTemplateFoodImagePayload() {
    if (form.pendingFoodImage?.blob) {
      return uploadFoodImage(user?.uid, form.pendingFoodImage, {
        purpose: 'meal_image',
        source: 'template_library',
      });
    }

    return sanitizeFoodImageForWrite(form.foodImage);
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

    if (!hasRequiredMealComposerDetails(form)) {
      showError(feedbackToastMaster.mealDetailsRequired.message);
      return;
    }

    setBuilderSubmitState('loading');

    let foodImage = null;
    const uploadedFoodImageForThisSave = Boolean(form.pendingFoodImage?.blob);

    try {
      foodImage = await resolveTemplateFoodImagePayload();
    } catch (error) {
      setBuilderSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message: error?.message || 'Unable to save this food photo.',
      });
      return;
    }

    const payload = buildTemplateMutationInput(editingTemplate || {}, {
      name: form.name.trim(),
      category: form.category,
      foodIconId: foodImage ? '' : form.foodIconId || '',
      foodImage,
      description: form.description || '',
      defaultServings: Number(form.defaultServings || 1),
      proteinG: Number(form.proteinG || 0),
      carbsG: Number(form.carbsG || 0),
      fatG: Number(form.fatG || 0),
      kcal: Number(form.kcal || 0),
      recurringLog: editingTemplate?.recurringLog || undefined,
    });

    const isEditing = Boolean(editingTemplateId);

    const saved = isEditing
      ? await updateTemplate(user?.uid, editingTemplateId, payload)
      : await addTemplate(user?.uid, payload);

    if (!saved) {
      if (uploadedFoodImageForThisSave && foodImage) {
        deleteFoodImage(foodImage).catch(() => {});
      }
      setBuilderSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message:
          selectTemplateError() ||
          feedbackToastMaster.templateSaveFailed.message,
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
          message: feedbackToastMaster.mealLogFailed.message,
        });
        return;
      }
    }

    if (isEditing && !hasUnlimitedTemplates) {
      setTemplateManagementUsage(getTemplateManagementUsageState());
    }

    setBuilderSubmitState('success');
    window.setTimeout(() => {
      resetBuilder();
      setBuilderOpen(false);
      setBuilderSubmitState('idle');
      resolveFeedback({
        variant: 'success',
        message: getTemplateSaveSuccessMessage({ isEditing, logNowChecked }),
      });
    }, 340);
  }

  async function handleTemplateLog(template) {
    if (!template?.id) {
      return;
    }

    if (isTemplatePremiumLocked(template)) {
      setActiveMenuTemplateId('');
      openLockedTemplatePrompt(template);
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
      finishMenuAction({
        state: 'success',
        variant: 'success',
        message: feedbackToastMaster.foodLogged.message,
      });
      return;
    }

    finishMenuAction({
      state: 'error',
      variant: 'error',
      message: feedbackToastMaster.mealLogFailed.message,
    });
  }

  const deleteAction = useDeferredRemovalAction({
    items: filteredTemplates,
    getKey: (item) => item?.id,
  });

  async function handleFavoriteToggle(template, options = {}) {
    clearFeedback();
    setActiveMenuTemplateId('');

    if (!template?.id) {
      return;
    }

    const { animateMenu = true } = options;
    const nextFavorite = template.favorite !== true;

    if (animateMenu) {
      setMenuActionTemplateId(template.id);
      setMenuActionKind('favorite');
      setMenuActionState('loading');
    }

    const updated = await setTemplateFavorite(
      user?.uid,
      template.id,
      nextFavorite
    );

    if (!updated) {
      const message =
        selectTemplateError() ||
        feedbackToastMaster.favoriteUpdateFailed.message;

      if (animateMenu) {
        finishMenuAction({
          state: 'error',
          variant: 'error',
          message,
        });
        return;
      }

      resolveFeedback({ variant: 'error', message });
      return;
    }

    if (animateMenu) {
      finishMenuAction({
        state: 'success',
        variant: 'success',
        message: nextFavorite ? feedbackToastMaster.favoriteAdded.message : feedbackToastMaster.favoriteRemoved.message,
        delay: 260,
      });
      return;
    }

    resolveFeedback({
      variant: 'success',
      message: nextFavorite ? feedbackToastMaster.favoriteAdded.message : feedbackToastMaster.favoriteRemoved.message,
    });
  }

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
      finishMenuAction({
        state: 'error',
        variant: 'error',
        message:
          selectTemplateError() ||
          feedbackToastMaster.templateDeleteFailed.message,
        afterReset: deleteAction.fail,
      });
      return;
    }

    if (!hasUnlimitedTemplates) {
      setTemplateManagementUsage(getTemplateManagementUsageState());
    }


    setMenuActionState('success');
    deleteAction.succeed(() => {
      resetMenuActionState();
      resolveFeedback({
        variant: 'success',
        message: feedbackToastMaster.templateDeleted.message,
      });
    });
  }

  function openRecurringSettings(template) {
    setActiveMenuTemplateId('');

    if (!template) {
      return;
    }

    if (isTemplatePremiumLocked(template)) {
      openLockedTemplatePrompt(template);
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

    const updated = await updateTemplate(
      user?.uid,
      template.id,
      buildTemplateMutationInput(template, { recurringLog })
    );

    if (!updated) {
      setRecurringSubmitState('idle');
      resolveFeedback({
        variant: 'error',
        message:
          selectTemplateError() ||
          feedbackToastMaster.recurringSetupSaveFailed.message,
      });
      return;
    }

    setRecurringSubmitState('success');
    window.setTimeout(() => {
      closeRecurringSettings();
      resolveFeedback({
        variant: 'success',
        message: recurringLog.enabled
          ? feedbackToastMaster.recurringSetupSaved.message
          : feedbackToastMaster.recurringSetupDisabled.message,
      });
    }, 340);
  }

  return (
    <section className={screenStyles.page}>
      <div className={screenStyles.stickyStack}>
        <SearchFilterQuickAddHeader
          searchPlaceholder="Search templates"
          searchValue={searchText}
          onSearchChange={setSearchText}
          filterOptions={filterOptions}
          activeFilter={activeCategory}
          onFilterChange={setActiveCategory}
          onQuickAdd={() => openBuilderForCreate()}
          quickAddDisabled={builderOpen || Boolean(scannerProcessingMode) || barcodeScannerOpen || mealScannerOpen}
          quickAddMenuItems={quickAddMenuItems}
          quickAddTriggerTitle="Add template"
        />
      </div>

      <div className={screenStyles.sections}>
        <TemplateLibraryOverviewCard
          templateCount={allSortedTemplates.length}
          templateLimit={templateLimit}
          hasUnlimitedTemplates={hasUnlimitedTemplates}
          templateManagementUsage={templateManagementUsage}
          overview={overview}
          expanded={overviewExpanded}
          onToggle={() => setOverviewExpanded((current) => !current)}
        />

        <AdSlot placementKey="templatesMain" />

        <TemplateLibrarySection
          templates={deleteAction.visibleItems}
          templatesExpanded={templatesExpanded}
          onToggleExpanded={() => setTemplatesExpanded((current) => !current)}
          disabled={backgroundDisabled}
          loading={templatesLoading && !filteredTemplates.length}
          recurringTemplateId={recurringTemplateId}
          activeMenuTemplateId={activeMenuTemplateId}
          onMenuTemplateChange={setActiveMenuTemplateId}
          hasAutoLogAccess={hasAutoLogAccess}
          menuActionTemplateId={menuActionTemplateId}
          menuActionState={menuActionState}
          menuActionKind={menuActionKind}
          onLog={handleTemplateLog}
          onFavorite={handleFavoriteToggle}
          onEdit={openBuilderForEdit}
          onSettings={openRecurringSettings}
          onDelete={handleDelete}
        />
      </div>

      {premiumPromptModal}

      <NativeScannerCaptureInputs
        foodPhotoInputRef={foodPhotoCaptureInputRef}
        onCapture={handleNativeScannerCapture}
      />



      <MealScannerComposer
        open={mealScannerOpen}
        onClose={() => setMealScannerOpen(false)}
        onCapture={handleMealScannerCapture}
        onResult={handleMealScannerResult}
        onNativeFallback={triggerMealScanCapture}
      />

      <BarcodeScannerComposer
        open={barcodeScannerOpen}
        onClose={() => setBarcodeScannerOpen(false)}
        onResult={(result) => {
          setBarcodeScannerOpen(false);
          const scannerForm = buildMealFormFromScannerResult(result, 'template');
          openBuilderForCreate(scannerForm, {
            title: getMealComposerTitleFromScannerResult(result),
          });
        }}
      />

      {recurringTemplateId ? (
        <BottomComposer
          open={Boolean(recurringTemplateId)}
          onClose={closeRecurringSettings}
          title="Auto-log"
          subtitle="Store a recurring schedule for this template."
          width="460px"
          variant="config"
          surface="card"
          showCloseButton={false}
          initialFocusTarget="container"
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
          title={editingTemplateId ? 'Edit template' : builderTitleOverride || 'Quick add'}
          subtitle={editingTemplateId ? 'Update this reusable template.' : 'Quick add creates a reusable template. Turn on Log this now to add it today too.'}
          width="460px"
          surface="card"
          showCloseButton={false}
          closeOnBackdrop={false}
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

// FILE: /src/features/templates/FoodLibraryScreen.jsx
