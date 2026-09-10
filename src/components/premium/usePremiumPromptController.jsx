import { useCallback, useState } from 'react';

import { getUpgradePromptCopy } from '../../domain/features';
import {
  useTrackPremiumGateViewAction,
  useTrackPremiumUpgradeClickAction,
} from '../../stores/billingStore.selectors';
import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';
import GoPremiumModal from './GoPremiumModal';

function buildPromptState(featureKey, overrides = {}, source = 'unknown') {
  const copy = getUpgradePromptCopy(featureKey);

  return {
    source,
    featureKey,
    title: overrides.title || (copy.title ? `Unlock ${copy.title} with Premium` : 'Unlock Premium'),
    description:
      overrides.description ||
      copy.description ||
      'This feature is available for Premium users.',
  };
}

export default function usePremiumPromptController(defaultSource = 'unknown') {
  const { navigateToTab } = useProtectedNavigation();
  const trackPremiumGateView = useTrackPremiumGateViewAction();
  const trackPremiumUpgradeClick = useTrackPremiumUpgradeClickAction();
  const [promptState, setPromptState] = useState(null);

  const openPremiumPrompt = useCallback(
    (featureKey, overrides = {}, source = defaultSource) => {
      const resolvedSource = source || defaultSource || 'unknown';
      trackPremiumGateView(featureKey, resolvedSource);
      setPromptState(buildPromptState(featureKey, overrides, resolvedSource));
    },
    [defaultSource, trackPremiumGateView]
  );

  const closePremiumPrompt = useCallback(() => {
    setPromptState(null);
  }, []);

  const confirmPremiumPrompt = useCallback(() => {
    if (promptState?.featureKey) {
      trackPremiumUpgradeClick(promptState.featureKey, promptState.source || defaultSource);
    }

    setPromptState(null);
    navigateToTab('premium');
  }, [defaultSource, navigateToTab, promptState, trackPremiumUpgradeClick]);

  const premiumPromptModal = (
    <GoPremiumModal
      open={Boolean(promptState)}
      title={promptState?.title || 'Unlock Premium'}
      description={
        promptState?.description ||
        'This feature is available for Premium users.'
      }
      onClose={closePremiumPrompt}
      onConfirm={confirmPremiumPrompt}
    />
  );

  return {
    openPremiumPrompt,
    closePremiumPrompt,
    confirmPremiumPrompt,
    premiumPromptModal,
    premiumPromptOpen: Boolean(promptState),
  };
}
