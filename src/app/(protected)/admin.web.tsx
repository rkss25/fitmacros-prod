import { router } from 'expo-router';

import AdminScreen from '@/features/admin/AdminScreen';

export default function AdminWebRoute() {
  return <AdminScreen onOpenModernization={() => router.push('/modernization')} />;
}
