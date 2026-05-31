import { create } from 'zustand';
import {
  getLatestOnboardingReport,
  getOnboardingReport,
} from '../lib/firebase/onboardingRepo';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import {
  buildInitialOnboardingState,
  readStoredDraft,
} from './onboardingStore.helpers';
import { createOnboardingActions } from './onboardingStore.actions';

const persistedDraft = readStoredDraft();

const onboardingStoreDeps = {
  getLatestOnboardingReport,
  getOnboardingReport,
  getUserFacingNetworkMessage,
  reportError,
  safeSetStoreState,
};

export const useOnboardingStore = create((set, get) => ({
  ...buildInitialOnboardingState(persistedDraft),

  ...createOnboardingActions({
    set,
    get,
    deps: onboardingStoreDeps,
  }),
}));

export function resetOnboardingStoreToSafeState() {
  useOnboardingStore.getState().resetOnboardingDraft();
}
