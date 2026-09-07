import { Slot } from 'expo-router';

import RouteGroupShell from '@/navigation/shells/RouteGroupShell';

export default function PublicNativeLayout() {
  return (
    <RouteGroupShell kind="public">
      <Slot />
    </RouteGroupShell>
  );
}
