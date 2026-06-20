import { useEffect, useMemo, useState } from 'react';

import BottomComposer from '../../../components/ui/BottomComposer';
import MealComposerForm from '../../../components/ui/MealComposerForm';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import { ENTRY_SOURCE_TYPES } from '../../../domain/dailyLogs';
import { featureKeys } from '../../../domain/features';
import { feedbackToastMaster } from '../../../stores/uiStore.helpers';
import { getTodayKey } from '../../../lib/utils/date';
import { hasRequiredMealComposerDetails } from '../../../lib/forms/mealComposerValidation';
import {
  getTemplateLibraryLimitPromptCopy,
  getTemplateLibraryUsageHelperText,
} from '../../../domain/templateUsageLimits';

const quickAddCategoryOptions = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const initialQuickAddForm = {
  category: 'breakfast',
  name: '',
  foodIconId: '',
  description: '',
  servings: '1',
  proteinG: '',
  carbsG: '',
  fatG: '',
  kcal: '',
  saveAsTemplate: false,
};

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
}) {
  const [submitState, setSubmitState] = useState('idle');
  const [form, setForm] = useState(initialQuickAddForm);
  const [caloriesManuallyEdited, setCaloriesManuallyEdited] = useState(false);

  const recommendedCalories = useMemo(() => {
    const protein = Number(form.proteinG || 0);
    const carbs = Number(form.carbsG || 0);
    const fat = Number(form.fatG || 0);

    return protein * 4 + carbs * 4 + fat * 9;
  }, [form.carbsG, form.fatG, form.proteinG]);

  useEffect(() => {
    if (!open || caloriesManuallyEdited) {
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
  }, [caloriesManuallyEdited, open, recommendedCalories]);

  function resetFormState() {
    setCaloriesManuallyEdited(false);
    setSubmitState('idle');
    setForm(initialQuickAddForm);
  }


  useEffect(() => {
    if (open) {
      return undefined;
    }

    const resetTimer = window.setTimeout(() => {
      resetFormState();
    }, 0);

    return () => window.clearTimeout(resetTimer);
  }, [open]);

  function updateField(key, value) {
    if (key === 'kcal') {
      setCaloriesManuallyEdited(true);
    }

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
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

  async function maybeSaveTemplate() {
    if (!form.saveAsTemplate || atTemplateLimit || !userId) {
      return null;
    }

    const templatePayload = {
      name: form.name.trim(),
      category: form.category,
      foodIconId: form.foodIconId || '',
      description: form.description || '',
      defaultServings: form.servings || '1',
      proteinG: form.proteinG || '0',
      carbsG: form.carbsG || '0',
      fatG: form.fatG || '0',
      kcal: String(form.kcal || recommendedCalories),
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

    if (form.saveAsTemplate && !atTemplateLimit) {
      const createdTemplate = await maybeSaveTemplate();

      if (!createdTemplate?.id) {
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
      foodIconId: form.foodIconId || '',
      description: form.description || '',
      servings,
      proteinG: form.proteinG || '0',
      carbsG: form.carbsG || '0',
      fatG: form.fatG || '0',
      kcal: String(form.kcal || recommendedCalories),
      source: ENTRY_SOURCE_TYPES.QUICK_ADD,
    };

    const createdEntry = await logCustomEntry?.(userId, payload, todayKey);

    if (!createdEntry) {
      setSubmitState('idle');
      resolveFeedback?.({
        variant: 'error',
        message: feedbackToastMaster.mealSaveFailed.message,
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
      title="Quick add"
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
        categoryOptions={quickAddCategoryOptions}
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
