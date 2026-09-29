import { router } from 'expo-router';
import { Platform } from 'react-native';

import PreviewRoot from './PreviewRoot';

function closePreview() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.assign('/admin');
    return;
  }

  router.replace('/admin');
}

export default function PreviewRouteEntry() {
  return <PreviewRoot onClose={closePreview} />;
}
