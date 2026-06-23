import {
  calculateMealComposerCalories,
  createTemplateMealDraft,
  mealComposerCategoryOptions,
} from '../../../lib/forms/mealComposerDraft';

export const initialTemplateForm = createTemplateMealDraft();

export const templateCategoryOptions = mealComposerCategoryOptions;

export const filterOptions = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
  { key: 'all', label: 'All' },
];

export function getTemplateCreatedAtTime(value) {
  const normalizedDate = normalizeTemplateDate(value);
  return normalizedDate ? normalizedDate.getTime() : 0;
}

function normalizeTemplateDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value?.toDate === 'function') {
    const converted = value.toDate();
    return converted instanceof Date && !Number.isNaN(converted.getTime()) ? converted : null;
  }
  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const milliseconds = value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1000000);
    const converted = new Date(milliseconds);
    return Number.isNaN(converted.getTime()) ? null : converted;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const converted = new Date(value);
    return Number.isNaN(converted.getTime()) ? null : converted;
  }
  return null;
}

export function buildTemplateFormFromTemplate(template) {
  const normalizedValue = String(template?.category || '').toLowerCase();
  const category = templateCategoryOptions.some((option) => option.value === normalizedValue)
    ? normalizedValue
    : 'breakfast';

  return {
    name: template?.name || '',
    category,
    foodIconId: template?.foodIconId || '',
    foodImage: template?.foodImage || null,
    pendingFoodImage: null,
    description: template?.description || '',
    defaultServings: String(Number(template?.defaultServings || 1)),
    proteinG: String(template?.proteinG ?? ''),
    carbsG: String(template?.carbsG ?? ''),
    fatG: String(template?.fatG ?? ''),
    kcal: String(template?.kcal ?? 0),
  };
}

export function buildTemplateOverview(allSortedTemplates) {
  if (!allSortedTemplates.length) {
    return { averageCalories: 0, averageProtein: 0, averageCarbs: 0, averageFat: 0 };
  }
  const totals = allSortedTemplates.reduce((accumulator, template) => {
    accumulator.kcal += Number(template.kcal || 0);
    accumulator.protein += Number(template.proteinG || 0);
    accumulator.carbs += Number(template.carbsG || 0);
    accumulator.fat += Number(template.fatG || 0);
    return accumulator;
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });

  return {
    averageCalories: Math.round(totals.kcal / allSortedTemplates.length),
    averageProtein: Math.round(totals.protein / allSortedTemplates.length),
    averageCarbs: Math.round(totals.carbs / allSortedTemplates.length),
    averageFat: Math.round(totals.fat / allSortedTemplates.length),
  };
}

export function calculateTemplateFormCalories(form) {
  return calculateMealComposerCalories(form);
}

export function shouldAllowTemplateLogNow({ isEditing }) {
  return !isEditing;
}

export function shouldLogTemplateAfterSave({ isEditing, logNowChecked }) {
  return shouldAllowTemplateLogNow({ isEditing }) && Boolean(logNowChecked);
}

export function getTemplateSaveSuccessMessage({ isEditing, logNowChecked }) {
  if (shouldLogTemplateAfterSave({ isEditing, logNowChecked })) {
    return 'Template saved and logged.';
  }
  return isEditing ? 'Template updated.' : 'Template saved.';
}

export const inlineErrorStyle = {
  marginBottom: 10,
  padding: '10px 12px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--danger) 14%, var(--main-background))',
  border: '1px solid color-mix(in srgb, var(--danger) 22%, transparent)',
  color: 'var(--text)',
  fontSize: 'var(--font-caption)',
  lineHeight: 1.45,
};
