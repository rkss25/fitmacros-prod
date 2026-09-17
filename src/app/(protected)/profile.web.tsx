import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import ProfileScreen from '@/features/profile/ProfileScreen';

export default function ProfileWebRoute() {
  return <MobileWebScreenFrame screen="profile"><ProfileScreen /></MobileWebScreenFrame>;
}
