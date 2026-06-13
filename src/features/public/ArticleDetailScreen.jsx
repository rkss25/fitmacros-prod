import Button from '../../components/ui/Button';
import PublicDocumentShell from './components/layout/PublicDocumentShell';
import PublicArticleShell from './components/layout/PublicArticleShell';
import { articleRegistry } from './articles/articleRegistry';

export default function ArticleDetailScreen({ slug, onBack = null }) {
  const article = articleRegistry.find((a) => a.slug === slug);

  if (!article) {
    return (
      <PublicDocumentShell
        eyebrow="Articles"
        title="Article not found"
        description="The article you're looking for doesn't exist or may have been moved."
        sections={[
          {
            title: 'Back to Articles',
            body: 'Return to the articles hub to continue reading practical guides for fitmacros users.',
          },
        ]}
        footer={<Button variant="publicSecondary" onClick={onBack}>← Back to Articles</Button>}
      />
    );
  }

  return <PublicArticleShell article={article} onBack={onBack} />;
}
