import { router } from 'expo-router';

import WebFocusedUtilityNativeScreen from '@/features/native/screens/WebFocusedUtilityNativeScreen';

export default function AdminNativeRoute() {
  return (
    <WebFocusedUtilityNativeScreen
      kind="admin"
      onOpenModernization={(entry) => router.push({ pathname: '/modernization', params: { entry } })}
    />
  );
}
