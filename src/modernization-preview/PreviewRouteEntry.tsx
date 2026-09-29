import { router } from 'expo-router';
import { Platform } from 'react-native';

import PreviewRoot from './PreviewRoot';
import type { PreviewPhase } from './state/types';

function closePreview() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.assign('/admin');
    return;
  }

  router.replace('/admin');
}

function resolveInitialPhase(): PreviewPhase {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return 'login';
  const entry = new URLSearchParams(window.location.search).get('entry');
  if (entry === 'onboarding') return 'onboarding';
  if (entry === 'main') return 'authenticated';
  return 'login';
}

export default function PreviewRouteEntry() {
  return <PreviewRoot onClose={closePreview} initialPhase={resolveInitialPhase()} />;
}
