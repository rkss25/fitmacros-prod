import { useCallback, useEffect, useMemo, useState } from 'react';

import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';








import { featureKeys } from '../../domain/features';

import { useAuthUser } from '../../stores/authStore.selectors';
import {
  useFeatureAccess,
  useFeatureAllowed,
} from '../../stores/billingStore.selectors';
import {
  useResolveFeedbackAction,
  useShowFeedbackToastAction,
} from '../../stores/uiStore.selectors';
import { feedbackToastMaster, resolveFeedbackMessage } from '../../stores/uiStore.helpers';
import {
  useClearHistoryErrorAction,
  useHistoryDays,
  useHistoryEntriesByDay,
  useHistoryEntriesLoadingByDay,
  useHistoryError,
  useHistoryLoading,
  useLoadHistoryDaysAction,
  useLoadHistoryEntriesAction,
  useRemoveDayEntryAction,
  useSaveDayAdjustmentAction,
} from '../../stores/dailyLogStore.selectors';
import {
  useSetTemplateFavoriteAction,
  useTemplates,
} from '../../stores/templateStore.selectors';
import { useEngineTargetState } from '../../stores/targetStore.selectors';








import { useHistoryScreenController } from './lib/useHistoryScreenController';

import usePremiumPrompt from '../protected/universal/useExperiencePremiumPrompt';
export default function useJournalController() {
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customRangeAnchorRect, setCustomRangeAnchorRect] = useState(null);

  useEffect(() => {
    trackEvent(analyticsEvents.historyViewed, {
      pathname: '/history',
    });
  }, []);

  const user = useAuthUser();
  const targetState = useEngineTargetState();
  const historyAccess = useFeatureAccess(featureKeys.unlimitedHistory);
  const hasAdjustmentAccess = useFeatureAllowed(featureKeys.historyAdjustment);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('history');

  const historyDays = useHistoryDays();
  const historyLoading = useHistoryLoading();
  const historyError = useHistoryError();
  const historyEntriesByDay = useHistoryEntriesByDay();
  const historyEntriesLoadingByDay = useHistoryEntriesLoadingByDay();

  const clearHistoryError = useClearHistoryErrorAction();
  const loadHistoryDays = useLoadHistoryDaysAction();
  const loadHistoryEntries = useLoadHistoryEntriesAction();
  const removeDayEntry = useRemoveDayEntryAction();
  const saveDayAdjustment = useSaveDayAdjustmentAction();
  const [feedback, setFeedback] = useState(null);
  const resolveFeedback = useCallback(next => setFeedback(next), []);
  const showFeedbackToast = resolveFeedback;
  const templates = useTemplates();
  const setTemplateFavorite = useSetTemplateFavoriteAction();

  const templatesById = useMemo(
    () =>
      templates.reduce((accumulator, template) => {
        if (template?.id) {
          accumulator[template.id] = template;
        }

        return accumulator;
      }, {}),
    [templates]
  );

  async function handleTemplateFavoriteToggle(template) {
    if (!template?.id || !user?.uid) {
      return;
    }

    const nextFavorite = template.favorite !== true;
    const updated = await setTemplateFavorite(user.uid, template.id, nextFavorite);

    resolveFeedback({
      variant: updated ? 'success' : 'error',
      message: updated
        ? nextFavorite
          ? feedbackToastMaster.favoriteAdded.message
          : feedbackToastMaster.favoriteRemoved.message
        : feedbackToastMaster.favoriteUpdateFailed.message,
    });
  }

  const controller = useHistoryScreenController({
    user,
    targetState,
    historyAccess,
    hasAdjustmentAccess,
    historyDays,
    historyLoading,
    historyError,
    historyEntriesByDay,
    historyEntriesLoadingByDay,
    clearHistoryError,
    loadHistoryDays,
    loadHistoryEntries,
    removeDayEntry,
    saveDayAdjustment,
    resolveFeedback,
    openPremiumPrompt,
  });
  const {
    historyError: controllerHistoryError,
    clearHistoryError: clearControllerHistoryError,
  } = controller;

  useEffect(() => {
    if (!controllerHistoryError) return;

    const normalizedHistoryError = resolveFeedbackMessage(controllerHistoryError);
    if (normalizedHistoryError === feedbackToastMaster.offline.message) {
      clearControllerHistoryError();
      return;
    }

    showFeedbackToast({
      variant: 'error',
      message: normalizedHistoryError,
      persistent: true,
      dismissible: true,
      onDismiss: clearControllerHistoryError,
    });
  }, [clearControllerHistoryError, controllerHistoryError, showFeedbackToast]);

  return { ...controller, feedback, templatesById, handleTemplateFavoriteToggle, premiumPromptModal, customRangeOpen, setCustomRangeOpen };
}
