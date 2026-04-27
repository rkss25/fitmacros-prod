import { create } from 'zustand';
import { createUiFeedbackActions } from './uiStore.feedbackActions';
import { buildInitialUiState } from './uiStore.helpers';
import { createUiNavigationActions } from './uiStore.navigationActions';
import { createUiPreferencesActions } from './uiStore.preferencesActions';

export const useUiStore = create((set) => ({
  ...buildInitialUiState(),
  ...createUiNavigationActions(set),
  ...createUiPreferencesActions(set),
  ...createUiFeedbackActions(set),
}));

export function resetUiStoreToSafeState() {
  useUiStore.getState().resetUi();
}
