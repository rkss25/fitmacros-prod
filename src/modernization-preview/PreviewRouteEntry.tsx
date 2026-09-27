import { router } from 'expo-router';

import PreviewRoot from './PreviewRoot';

export default function PreviewRouteEntry() {
  return <PreviewRoot onClose={() => router.replace('/admin')} />;
}
