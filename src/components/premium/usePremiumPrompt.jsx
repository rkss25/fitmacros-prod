import { useState } from 'react';

import { getUpgradePromptCopy } from '../../domain/features';
import {
  useTrackPremiumGateViewAction,
  useTrackPremiumUpgradeClickAction,
} from '../../stores/billingStore.selectors';
import { useSetActiveTabAction } from '../../stores/uiStore.selectors';
import GoPremiumModal from './GoPremiumModal';

export default function usePremiumPrompt(source = 'unknown') {
  const setActiveTab = useSetActiveTabAction();
  const trackPremiumGateView = useTrackPremiumGateViewAction();
  const trackPremiumUpgradeClick = useTrackPremiumUpgradeClickAction();
  const [promptState, setPromptState] = useState(null);

  function openPremiumPrompt(featureKey, overrides = {}) {
    const copy = getUpgradePromptCopy(featureKey);

    trackPremiumGateView(featureKey, source);
    setPromptState({
      featureKey,
      title: overrides.title || copy.title || 'Premium Feature',
      description:
        overrides.description ||
        copy.description ||
        'This feature is available for Premium users.',
    });
  }

  function closePremiumPrompt() {
    setPromptState(null);
  }

  function confirmPremiumPrompt() {
    if (promptState?.featureKey) {
      trackPremiumUpgradeClick(promptState.featureKey, source);
    }

    setPromptState(null);
    setActiveTab('premium');
  }

  const premiumPromptModal = (
    <GoPremiumModal
      open={Boolean(promptState)}
      title={promptState?.title || 'Premium Feature'}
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
