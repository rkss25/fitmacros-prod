import { router } from 'expo-router';
import DashboardScreen from '@/features/dashboard/DashboardScreen';

export default function TodayWebRoute() {
  return <DashboardScreen onAddFood={() => router.navigate('/quick-log')} />;
}
