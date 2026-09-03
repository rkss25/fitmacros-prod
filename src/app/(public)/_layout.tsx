import { Slot } from 'expo-router';

import RouteGroupShell from '@/navigation/shells/RouteGroupShell';

export default function PublicLayout() {
  return (
    <RouteGroupShell kind="public">
      <Slot />
    </RouteGroupShell>
  );
}
