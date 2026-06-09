import { useContext } from 'react';

import PremiumPromptContext from './PremiumPromptContext';
import usePremiumPromptController from './usePremiumPromptController';

export default function usePremiumPrompt(source = 'unknown') {
  const sharedController = useContext(PremiumPromptContext);
  const localController = usePremiumPromptController(source);

  if (!sharedController) {
    return localController;
  }

  return {
    openPremiumPrompt: (featureKey, overrides = {}) => {
      sharedController.openPremiumPrompt(featureKey, overrides, source);
    },
    closePremiumPrompt: sharedController.closePremiumPrompt,
    confirmPremiumPrompt: sharedController.confirmPremiumPrompt,
    premiumPromptModal: null,
    premiumPromptOpen: sharedController.premiumPromptOpen,
  };
}
