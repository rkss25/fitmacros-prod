import { useRouter } from 'expo-router';

import PublicBackButton from '@/components/layout/PublicBackButton';
import InfoPageScreen from '@/features/public/InfoPageScreen';
import { getPublicInfoPage } from '@/features/public/publicContentRuntime';
import type { StaticRoutePath } from '@/navigation/routes/routeContract';

export default function FeedbackWebRoute() {
  const router = useRouter();
  const page = getPublicInfoPage('feedback');

  return (
    <>
      <PublicBackButton
        onNavigate={() => router.back()}
        fallbackHref="/today"
        currentPath="/feedback"
      />
      <InfoPageScreen
        page={page}
        pathname="/feedback"
        onNavigate={(href: StaticRoutePath) => router.push(href as never)}
      />
    </>
  );
}
