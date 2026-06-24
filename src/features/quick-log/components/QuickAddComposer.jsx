import { useCallback, useEffect, useMemo, useState } from 'react';

import BottomComposer from '../../../components/ui/BottomComposer';
import MealComposerForm from '../../../components/ui/MealComposerForm';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import { ENTRY_SOURCE_TYPES } from '../../../domain/dailyLogs';
import { featureKeys } from '../../../domain/features';
import { feedbackToastMaster } from '../../../stores/uiStore.helpers';
import { getTodayKey } from '../../../lib/utils/date';
import { hasRequiredMealComposerDetails } from '../../../lib/forms/mealComposerValidation';
import {
  calculateMealComposerCalories,
  createQuickLogMealDraft,
  hasAuthoritativeMealComposerCalories,
  mealComposerDraftSources,
  mealComposerCategoryOptions,
  shouldAutofillMealComposerCalories,
} from '../../../lib/forms/mealComposerDraft';
import {
  createFoodImagePersistenceError,
  deleteFoodImage,
  recordHasPersistedFoodImage,
  resolveFoodImageForSave,
} from '../../../lib/firebase/foodImageRepo';
import {
  getTemplateLibraryLimitPromptCopy,
  getTemplateLibraryUsageHelperText,
} from '../../../domain/templateUsageLimits';

const initialQuickAddForm = createQuickLogMealDraft();

function revokePreviewUrl(foodImage = null) {
  const previewUrl = foodImage?.previewUrl;
  if (previewUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(previewUrl);
  }
}

export default function QuickAddComposer({
  open,
  onClose,
  userId,
  isBusy = false,
  templatesCount = 0,
  templateLimit = 0,
  atTemplateLimit = false,
  addTemplate,
  logFromTemplate,
  logCustomEntry,
  resolveFeedback,
  openPremiumPrompt,
  initialForm = null,
  initialFormKey = '',
  composerTitle = 'Quick add',
}) {
  const [submitState, setSubmitState] = useState('idle');
  const [form, setForm] = useState(initialQuickAddForm);
  const [caloriesManuallyEdited, setCaloriesManuallyEdited] = useState(false);
  const [draftSource, setDraftSource] = useState(mealComposerDraftSources.manual);

  useEffect(() => {
    if (!open || !initialForm || !initialFormKey) {
      return;
    }

    setSubmitState('idle');
    setDraftSource(mealComposerDraftSources.scanner);
    setCaloriesManuallyEdited(hasAuthoritativeMealComposerCalories(initialForm));
    setForm(createQuickLogMealDraft(initialForm));
  }, [initialForm, initialFormKey, open]);

  const recommendedCalories = useMemo(
    () => calculateMealComposerCalories({
      proteinG: form.proteinG,
      carbsG: form.carbsG,
      fatG: form.fatG,
    }),
    [form.carbsG, form.fatG, form.proteinG]
  );

  const hasExternalInitialForm = Boolean(initialForm && initialFormKey);

  useEffect(() => {
    if (!shouldAutofillMealComposerCalories({
      open,
      caloriesManuallyEdited,
      draftSource,
      hasExternalDraft: hasExternalInitialForm,
    })) {
      return;
    }

    const nextCalories = String(recommendedCalories);

    setForm((previous) => {
      if (previous.kcal === nextCalories) {
        return previous;
      }

      return {
        ...previous,
        kcal: nextCalories,
      };
    });
  }, [caloriesManuallyEdited, draftSource, hasExternalInitialForm, open, recommendedCalories]);


  const resetFormState = useCallback(() => {
    revokePreviewUrl(form.foodImage);
    setCaloriesManuallyEdited(false);
    setDraftSource(mealComposerDraftSources.manual);
    setSubmitState('idle');
    setForm(initialQuickAddForm);
  }, [form.foodImage]);

  useEffect(() => {
    if (open) {
      return undefined;
    }

    const resetTimer = window.setTimeout(() => {
      resetFormState();
    }, 0);

    return () => window.clearTimeout(resetTimer);
  }, [open, resetFormState]);

  useEffect(() => {
    return () => revokePreviewUrl(form.foodImage);
  }, [form.foodImage]);

  function updateField(key, value) {
    if (key === 'kcal') {
      setCaloriesManuallyEdited(true);
    }

    setForm((previous) => {
      if (key === 'foodImage' && previous.foodImage?.previewUrl && previous.foodImage.previewUrl !== value?.previewUrl) {
        revokePreviewUrl(previous.foodImage);
      }

      return {
        ...previous,
        [key]: value,
      };
    });
  }

  function handleClose() {
    if (submitState === 'loading') {
      return;
    }

    onClose?.();
  }

  function handleSaveAsTemplateToggle(checked) {
    if (checked && atTemplateLimit) {
      openPremiumPrompt?.(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      return;
    }

    updateField('saveAsTemplate', checked);
  }

  function validateForm() {
    if (!hasRequiredMealComposerDetails(form)) {
      return feedbackToastMaster.mealDetailsRequired.message;
    }

    return '';
  }

  async function resolveFoodImagePayload() {
    return resolveFoodImageForSave({
      uid: userId,
      foodImage: form.foodImage,
      pendingFoodImage: form.pendingFoodImage,
      uploadOptions: {
        purpose: 'meal_image',
        source: 'quick_add',
      },
    });
  }

  async function maybeSaveTemplate(foodImage = null) {
    if (!form.saveAsTemplate || atTemplateLimit || !userId) {
      return null;
    }

    const templatePayload = {
      name: form.name.trim(),
      category: form.category,
      foodIconId: foodImage ? '' : form.foodIconId || '',
      foodImage,
      description: form.description || '',
      defaultServings: form.servings || '1',
      proteinG: form.proteinG || '0',
      carbsG: form.carbsG || '0',
      fatG: form.fatG || '0',
      kcal: form.kcal || recommendedCalories,
    };

    const createdTemplate = await addTemplate?.(userId, templatePayload);

    if (!createdTemplate?.id) {
      return null;
    }

    return createdTemplate;
  }

  async function handleSave() {
    const validationMessage = validateForm();

    if (validationMessage) {
      resolveFeedback?.({
        variant: 'error',
        message: validationMessage,
      });
      return;
    }

    const todayKey = getTodayKey();
    const servings = Number(form.servings || '1');
    setSubmitState('loading');

    if (form.saveAsTemplate && atTemplateLimit) {
      openPremiumPrompt?.(
        featureKeys.unlimitedTemplates,
        getTemplateLibraryLimitPromptCopy(templateLimit)
      );
      setSubmitState('idle');
      resolveFeedback?.({
        variant: 'info',
        message: feedbackToastMaster.upgradeToSaveTemplates.message,
      });
      return;
    }

    let foodImage = null;
    let uploadedFoodImageForThisSave = false;

    try {
      const resolvedFoodImage = await resolveFoodImagePayload();
      foodImage = resolvedFoodImage.foodImage;
      uploadedFoodImageForThisSave = resolvedFoodImage.uploaded;
    } catch (error) {
      setSubmitState('idle');
      resolveFeedback?.({
        variant: 'error',
        message: error?.message || 'Unable to save this food photo.',
      });
      return;
    }

    if (form.saveAsTemplate && !atTemplateLimit) {
      const createdTemplate = await maybeSaveTemplate(foodImage);

      if (!createdTemplate?.id) {
        if (uploadedFoodImageForThisSave && foodImage) {
          deleteFoodImage(foodImage).catch(() => {});
        }
        setSubmitState('idle');
        resolveFeedback?.({
          variant: 'error',
          message: feedbackToastMaster.templateSaveFailed.message,
        });
        return;
      }

      const createdEntry = await logFromTemplate?.(
        userId,
        createdTemplate,
        servings,
        todayKey,
        {
          source: ENTRY_SOURCE_TYPES.QUICK_ADD,
        }
      );

      if (!createdEntry) {
        setSubmitState('idle');
        resolveFeedback?.({
          variant: 'error',
          message: feedbackToastMaster.mealSaveFailed.message,
        });
        return;
      }

      if (!recordHasPersistedFoodImage(createdEntry, foodImage)) {
        setSubmitState('idle');
        const error = createFoodImagePersistenceError();
        resolveFeedback?.({
          variant: 'error',
          message: error.message,
        });
        return;
      }

      setSubmitState('success');
      window.setTimeout(() => {
        resolveFeedback?.({
          variant: 'success',
          message: feedbackToastMaster.mealSavedAndLogged.message,
        });
        onClose?.();
      }, 340);
      return;
    }

    const payload = {
      category: form.category,
      templateName: form.name.trim(),
      foodIconId: foodImage ? '' : form.foodIconId || '',
      foodImage,
      description: form.description || '',
      servings,
      proteinG: form.proteinG || '0',
      carbsG: form.carbsG || '0',
      fatG: form.fatG || '0',
      kcal: form.kcal || recommendedCalories,
      source: ENTRY_SOURCE_TYPES.QUICK_ADD,
    };

    const createdEntry = await logCustomEntry?.(userId, payload, todayKey);

    if (!createdEntry) {
      if (uploadedFoodImageForThisSave && foodImage) {
        deleteFoodImage(foodImage).catch(() => {});
      }
      setSubmitState('idle');
      resolveFeedback?.({
        variant: 'error',
        message: feedbackToastMaster.mealSaveFailed.message,
      });
      return;
    }

    if (!recordHasPersistedFoodImage(createdEntry, foodImage)) {
      setSubmitState('idle');
      const error = createFoodImagePersistenceError();
      resolveFeedback?.({
        variant: 'error',
        message: error.message,
      });
      return;
    }

    setSubmitState('success');
    window.setTimeout(() => {
      resolveFeedback?.({
        variant: 'success',
        message: feedbackToastMaster.mealSaved.message,
      });
      onClose?.();
    }, 340);
  }

  if (!open) {
    return null;
  }

  return (
    <BottomComposer
      open={open}
      onClose={handleClose}
      title={composerTitle}
      subtitle="Quick add a one-off meal now. Turn on Save as template to reuse it later."
      width="460px"
      showCloseButton={false}
      closeOnBackdrop={false}
      headerAlign="center"
      surface="card"
      footer={
        <ComposerActionBar
          onCancel={handleClose}
          onConfirm={handleSave}
          cancelTitle="Cancel"
          confirmTitle="Log food"
          loadingTitle="Logging…"
          successTitle="Logged"
          disabled={isBusy}
          confirmState={submitState}
        />
      }
    >
      <MealComposerForm
        form={form}
        onFieldChange={updateField}
        categoryOptions={mealComposerCategoryOptions}
        onCancel={handleClose}
        onSave={handleSave}
        disabled={isBusy}
        submitState={submitState}
        saveTitle="Log food"
        savingTitle="Logging…"
        successTitle="Logged"
        recommendedCalories={recommendedCalories}
        showSaveAsTemplate
        saveAsTemplateChecked={form.saveAsTemplate && !atTemplateLimit}
        onToggleSaveAsTemplate={handleSaveAsTemplateToggle}
        saveAsTemplateDisabled={isBusy}
        saveAsTemplateInfoText={getTemplateLibraryUsageHelperText(
          templatesCount,
          templateLimit
        )}
        description=""
        showActionBar={false}
      />
    </BottomComposer>
  );
}
