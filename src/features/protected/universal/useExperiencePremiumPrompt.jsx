import { useCallback, useState } from 'react';
import { router } from 'expo-router';
import { getUpgradePromptCopy } from '@/domain/features';
import { useTrackPremiumGateViewAction, useTrackPremiumUpgradeClickAction } from '@/stores/billingStore.selectors';
import { Action, Copy, Sheet } from './ExperiencePrimitives';

export default function useExperiencePremiumPrompt(source = 'unknown') {
  const [prompt, setPrompt] = useState(null);
  const trackView = useTrackPremiumGateViewAction();
  const trackClick = useTrackPremiumUpgradeClickAction();
  const openPremiumPrompt = useCallback((featureKey, overrides = {}) => {
    trackView(featureKey, source);
    const copy = getUpgradePromptCopy(featureKey);
    setPrompt({ featureKey, title: overrides.title || (copy.title ? `Unlock ${copy.title} with Premium` : 'Unlock Premium'), description: overrides.description || copy.description || 'This feature is available with Premium.' });
  }, [source, trackView]);
  return { openPremiumPrompt, premiumPromptModal: <Sheet open={Boolean(prompt)} title={prompt?.title || 'Premium'} onClose={() => setPrompt(null)}><Copy>{prompt?.description}</Copy><Action primary label="Explore Premium" onPress={() => { trackClick(prompt?.featureKey, source); setPrompt(null); router.navigate('/premium'); }} /><Action label="Maybe later" onPress={() => setPrompt(null)} /></Sheet> };
}
