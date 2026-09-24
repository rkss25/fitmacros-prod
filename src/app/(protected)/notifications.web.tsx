import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import NotificationsScreen from '@/features/notifications/NotificationsScreen';

export default function NotificationsWebRoute() {
  return <MobileWebScreenFrame screen="notifications"><NotificationsScreen /></MobileWebScreenFrame>;
}
