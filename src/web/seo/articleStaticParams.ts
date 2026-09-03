import { articleRegistry } from '@/features/public/articles/articleRegistry';

export function getArticleStaticParams(): Array<{ slug: string }> {
  return articleRegistry.map((article) => ({ slug: article.slug }));
}
