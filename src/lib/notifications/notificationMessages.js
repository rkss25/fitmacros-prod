export const notificationMessages = Object.freeze({
  mealDetailsRequired: 'Complete the required meal details.',
  mealDetailsInvalid: 'Check the meal details.',
  mealSaved: 'Meal saved.',
  mealSaveFailed: 'Couldn’t save meal.',
  mealLogFailed: 'Couldn’t log meal.',
  templateSaved: 'Template saved.',
  templateUpdated: 'Template updated.',
  templateDeleted: 'Template deleted.',
  templateSaveFailed: 'Couldn’t save template.',
  templateDeleteFailed: 'Couldn’t delete template.',
  favoriteUpdateFailed: 'Couldn’t update favorite.',
  recurringSetupSaveFailed: 'Couldn’t save auto-log setup.',
  connectionUnstable: 'Connection is unstable. We’ll keep trying.',
});

const MESSAGE_ALIASES = new Map([
  ['complete the meal name, calories, protein, carbs, and fats before saving this template.', notificationMessages.mealDetailsRequired],
  ['unable to save this template right now. please try again.', notificationMessages.templateSaveFailed],
  ['unable to remove this template right now. please try again.', notificationMessages.templateDeleteFailed],
  ['unable to update this favorite right now. please try again.', notificationMessages.favoriteUpdateFailed],
  ['unable to save recurring setup right now. please try again.', notificationMessages.recurringSetupSaveFailed],
  ['unable to save this meal right now.', notificationMessages.mealSaveFailed],
  ['unable to save this meal as a template right now.', notificationMessages.templateSaveFailed],
]);

export function resolveNotificationMessage(message, fallback = '') {
  const normalized = String(message ?? '').trim();
  if (!normalized) return fallback;
  return MESSAGE_ALIASES.get(normalized.toLowerCase()) || normalized;
}
