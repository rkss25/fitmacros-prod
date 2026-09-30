import { router, useLocalSearchParams } from 'expo-router';
import { Platform } from 'react-native';

import PreviewRoot from './PreviewRoot';
import type { PreviewEntryPoint } from './state/types';

function closePreview() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.assign('/admin');
    return;
  }

  router.replace('/admin');
}

function resolvePreviewEntry(value: string | string[] | undefined): PreviewEntryPoint {
  const entry = Array.isArray(value) ? value[0] : value;
  return entry === 'onboarding' || entry === 'main' ? entry : 'login';
}

export default function PreviewRouteEntry() {
  const params = useLocalSearchParams<{ entry?: string | string[] }>();
  return <PreviewRoot onClose={closePreview} entry={resolvePreviewEntry(params.entry)} />;
}
