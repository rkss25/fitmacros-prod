import { useMemo } from 'react';

import PremiumPromptContext from './PremiumPromptContext';
import usePremiumPromptController from './usePremiumPromptController';

export default function PremiumPromptProvider({ children }) {
  const controller = usePremiumPromptController('app');

  const value = useMemo(
    () => ({
      openPremiumPrompt: controller.openPremiumPrompt,
      closePremiumPrompt: controller.closePremiumPrompt,
      confirmPremiumPrompt: controller.confirmPremiumPrompt,
      premiumPromptOpen: controller.premiumPromptOpen,
    }),
    [
      controller.closePremiumPrompt,
      controller.confirmPremiumPrompt,
      controller.openPremiumPrompt,
      controller.premiumPromptOpen,
    ]
  );

  return (
    <PremiumPromptContext.Provider value={value}>
      {children}
      {controller.premiumPromptModal}
    </PremiumPromptContext.Provider>
  );
}
