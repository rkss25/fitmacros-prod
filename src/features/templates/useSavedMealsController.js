import { getDevicePreferenceStorage } from '@/platform/storage/devicePreferences';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import usePremiumPrompt from '../protected/universal/useExperiencePremiumPrompt';









import {
  buildMealFormFromScannerResult,
  getMealComposerTitleFromScannerResult,
} from '../assisted-entry/scannerResultMapping';




import useDeferredRemovalAction from '../../lib/hooks/useDeferredRemovalAction';
import { ENTRY_SOURCE_TYPES } from '../../domain/dailyLogs';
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
import {
  createFoodImagePersistenceError,
  deleteFoodImage,
  hasFoodImageUploadBlob,
  recordHasPersistedFoodImage,
  resolveFoodImageForSave,
} from '../../lib/firebase/foodImageRepo';
import { checkUsageQuota, reserveUsageQuota, usageQuotaTypes } from '../../lib/firebase/usageQuotaApi';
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
import {
  consumeTemplateManagementUsage,
  getTemplateLibraryLimitPromptCopy,
  getTemplateManagementLimitPromptCopy,
  getTemplateManagementUsageState,
} from '../../domain/templateUsageLimits';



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
  shouldAllowTemplateLogNow,
  shouldLogTemplateAfterSave,
  initialTemplateForm,
  templateCategoryOptions,
} from './lib/templateLibraryScreen';

export default function useSavedMealsController() {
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

  const [feedback, setFeedback] = useState(null);
  const resolveFeedback = useCallback(next => setFeedback(next), []);
  const showFeedbackToast = resolveFeedback;
  const clearFeedback = useCallback(() => setFeedback(null), []);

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
  const [voiceLogOpen, setVoiceLogOpen] = useState(false);
  const menuActionRunIdRef = useRef(0);

  const normalizedSearch = searchText.trim().toLowerCase();
  const hasUnlimitedTemplates = templateAccess.allowed;
  const hasAutoLogAccess = useFeatureAllowed(featureKeys.autoLog);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('templates');

  function openLockedTemplatePrompt(template) {
    openPremiumPrompt(
      featureKeys.unlimitedTemplates,
      getTemplatePremiumLockPromptCopy(template)
    );
  }

  const [templateManagementUsage, setTemplateManagementUsage] = useState(() =>
    getTemplateManagementUsageState(undefined, undefined, getDevicePreferenceStorage())
  );

  const templateUsage = useUsageState(
    featureKeys.unlimitedTemplates,
    templates.length
  );
  const templateLimit = templateUsage.limit;
  const atTemplateLimit = !templateUsage.hasCapacity;
  const hasTemplateManagementCapacity = hasUnlimitedTemplates || templateManagementUsage.hasCapacity;

  function openTemplateManagementLimitPrompt() {
    openPremiumPrompt(
      featureKeys.unlimitedTemplates,
      getTemplateManagementLimitPromptCopy(templateManagementUsage.limit)
    );
  }

  function consumeTemplateManagementCapacity() {
    if (hasUnlimitedTemplates) {
      return;
    }

    setTemplateManagementUsage(consumeTemplateManagementUsage(undefined, undefined, getDevicePreferenceStorage()));
  }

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


  const isBuilderBusy = templateSaving || templateDeleting || entryLogging;
  const backgroundDisabled = builderOpen || Boolean(scannerProcessingMode) || barcodeScannerOpen || mealScannerOpen || voiceLogOpen;

  function showError(text) {
    showFeedbackToast({ variant: 'error', message: text });
  }

  function resetMenuActionState() {
    setMenuActionTemplateId('');
    setMenuActionKind('idle');
    setMenuActionState('idle');
  }

  function cancelMenuActionState() {
    menuActionRunIdRef.current += 1;
    resetMenuActionState();
  }

  function beginMenuAction(templateId, actionKind) {
    menuActionRunIdRef.current += 1;
    const runId = menuActionRunIdRef.current;
    setMenuActionTemplateId(templateId);
    setMenuActionKind(actionKind);
    setMenuActionState('loading');
    return runId;
  }

  function finishMenuAction({ runId, state, variant, message, delay = 320, afterReset }) {
    setMenuActionState(state);
    setTimeout(() => {
      if (runId && runId !== menuActionRunIdRef.current) {
        return;
      }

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
    cancelMenuActionState();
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


    setMealScannerOpen(true);
  }

  function handleMealScannerResult(result) {
    setMealScannerOpen(false);
    const scannerForm = buildMealFormFromScannerResult(result, 'template');
    openBuilderForCreate(scannerForm, {
      title: getMealComposerTitleFromScannerResult(result),
    });
  }


  function openBuilderForEdit(template) {
    if (!template) {
      return;
    }

    if (!hasTemplateManagementCapacity) {
      openTemplateManagementLimitPrompt();
      return;
    }

    setForm(buildTemplateFormFromTemplate(template));
    setBuilderDraftSource(mealComposerDraftSources.template);
    setCaloriesManuallyEdited(true);
    setEditingTemplateId(template.id);
    setLogNowChecked(false);
    closeRecurringSettings();
    setActiveMenuTemplateId('');
    cancelMenuActionState();
    clearFeedback();
    clearTemplateError();
    setBuilderOpen(true);
  }

  function closeBuilder() {
    resetBuilder();
    cancelMenuActionState();
    clearFeedback();
    setBuilderSubmitState('idle');
    setBuilderOpen(false);
  }

  async function checkMealPhotoEditQuota() {
    if (!editingTemplateId) {
      return { allowed: true };
    }

    const quota = await checkUsageQuota(usageQuotaTypes.mealPhotoEditChange);
    if (quota.allowed) {
      return quota;
    }

    const message = quota.error || 'Meal photo change limit reached. Try again tomorrow.';
    resolveFeedback({
      variant: 'info',
      message,
    });
    return quota;
  }

  async function resolveTemplateFoodImagePayload() {
    if (hasFoodImageUploadBlob(form.pendingFoodImage) && editingTemplateId) {
      const quota = await reserveUsageQuota(usageQuotaTypes.mealPhotoEditChange);
      if (!quota.allowed) {
        throw new Error(quota.error || 'Meal photo change limit reached. Try again tomorrow.');
      }
    }

    return resolveFoodImageForSave({
      uid: user?.uid,
      foodImage: form.foodImage,
      pendingFoodImage: form.pendingFoodImage,
      uploadOptions: {
        purpose: 'meal_image',
        source: 'template_library',
      },
    });
  }

  async function handleCreateOrUpdate() {
    if (!user?.uid || isBuilderBusy || builderSubmitState === 'loading') return;
    clearFeedback();

    if (!editingTemplateId && atTemplateLimit) {
      openPremiumPrompt(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      return;
    }

    if (editingTemplateId && !hasTemplateManagementCapacity) {
      openTemplateManagementLimitPrompt();
      return;
    }

    if (!hasRequiredMealComposerDetails(form)) {
      showError(feedbackToastMaster.mealDetailsRequired.message);
      return;
    }

    setBuilderSubmitState('loading');

    let foodImage = null;
    let uploadedFoodImageForThisSave = false;

    try {
      const resolvedFoodImage = await resolveTemplateFoodImagePayload();
      foodImage = resolvedFoodImage.foodImage;
      uploadedFoodImageForThisSave = resolvedFoodImage.uploaded;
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
    const shouldLogAfterSave = shouldLogTemplateAfterSave({
      isEditing,
      logNowChecked,
    });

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

    if (!recordHasPersistedFoodImage(saved, foodImage)) {
      setBuilderSubmitState('idle');
      const error = createFoodImagePersistenceError();
      resolveFeedback({
        variant: 'error',
        message: error.message,
      });
      return;
    }

    if (shouldLogAfterSave) {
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

      if (!recordHasPersistedFoodImage(createdEntry, foodImage)) {
        setBuilderSubmitState('idle');
        const error = createFoodImagePersistenceError();
        resolveFeedback({
          variant: 'error',
          message: error.message,
        });
        return;
      }
    }

    if (isEditing) {
      consumeTemplateManagementCapacity();
    }

    setBuilderSubmitState('success');
    setTimeout(() => {
      resetBuilder();
      setBuilderOpen(false);
      setBuilderSubmitState('idle');
      resolveFeedback({
        variant: 'success',
        message: getTemplateSaveSuccessMessage({
          isEditing,
          logNowChecked: shouldLogAfterSave,
        }),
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
    const menuRunId = beginMenuAction(template.id, 'log');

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
        runId: menuRunId,
        state: 'success',
        variant: 'success',
        message: feedbackToastMaster.foodLogged.message,
      });
      return;
    }

    finishMenuAction({
      runId: menuRunId,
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

    const menuRunId = animateMenu ? beginMenuAction(template.id, 'favorite') : 0;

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
          runId: menuRunId,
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
        runId: menuRunId,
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
      openTemplateManagementLimitPrompt();
      return;
    }

    const template = filteredTemplates[index];
    const started = deleteAction.begin(template, index);
    if (!started) {
      return;
    }

    const menuRunId = beginMenuAction(templateId, 'delete');

    const removed = await removeTemplate(user?.uid, templateId);

    if (!removed) {
      finishMenuAction({
        runId: menuRunId,
        state: 'error',
        variant: 'error',
        message:
          selectTemplateError() ||
          feedbackToastMaster.templateDeleteFailed.message,
        afterReset: deleteAction.fail,
      });
      return;
    }

    consumeTemplateManagementCapacity();

    setMenuActionState('success');
    deleteAction.succeed(() => {
      if (menuRunId !== menuActionRunIdRef.current) {
        return;
      }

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
    if (!hasAutoLogAccess || isTemplatePremiumLocked(template)) { openPremiumPrompt(featureKeys.autoLog); return; }
    if (templateSaving || recurringSubmitState === 'loading') return;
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
    setTimeout(() => {
      closeRecurringSettings();
      resolveFeedback({
        variant: 'success',
        message: recurringLog.enabled
          ? feedbackToastMaster.recurringSetupSaved.message
          : feedbackToastMaster.recurringSetupDisabled.message,
      });
    }, 340);
  }

  return { user, templates, filteredTemplates: deleteAction.visibleItems, templatesLoading, templateSaving, templateLimit, hasUnlimitedTemplates, templateManagementUsage, overview, searchText, setSearchText, activeCategory, setActiveCategory, openBuilderForCreate, openBuilderForEdit, closeBuilder, builderOpen, builderTitleOverride, builderSubmitState, editingTemplateId, form, updateField, computedBuilderCalories, logNowChecked, setLogNowChecked, checkMealPhotoEditQuota, handleCreateOrUpdate, isBuilderBusy, handleTemplateLog, handleFavoriteToggle, handleDelete, menuActionTemplateId, menuActionState, openRecurringSettings, closeRecurringSettings, recurringTemplateId, recurringForm, updateRecurringField, recurringSubmitState, handleRecurringSave, barcodeScannerOpen, setBarcodeScannerOpen, mealScannerOpen, setMealScannerOpen, voiceLogOpen, setVoiceLogOpen, openScanner, handleMealScannerResult, premiumPromptModal, feedback };
}
