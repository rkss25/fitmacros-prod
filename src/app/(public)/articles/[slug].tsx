import { useLocalSearchParams } from 'expo-router';

import PublicRouteScreen from '@/features/public/universal/PublicRouteScreen';

export async function generateStaticParams() {
  const { getArticleStaticParams } = await import('@/web/seo/articleStaticParams');
  return getArticleStaticParams();
}

export default function ArticleRoute() {
  const { slug } = useLocalSearchParams<{ slug?: string | string[] }>();
  const resolvedSlug = Array.isArray(slug) ? slug[0] : slug;
  const path = resolvedSlug ? `/articles/${resolvedSlug}` : '/articles/[slug]';

  return <PublicRouteScreen path={path} />;
}
