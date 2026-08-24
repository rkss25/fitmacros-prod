import Button from '../../components/ui/Button';
import PublicDocumentShell from './components/layout/PublicDocumentShell';
import PublicArticleShell from './components/layout/PublicArticleShell';
import { getArticleBySlug } from './articles/articleRegistry';

export default function ArticleDetailScreen({ slug, onBack = null, onNavigate = null }) {
  const article = getArticleBySlug(slug);

  if (!article) {
    return (
      <PublicDocumentShell
        eyebrow="Articles"
        title="Article not found"
        description="The article you're looking for doesn't exist or may have been moved."
        sections={[
          {
            title: 'Back to articles',
            body: 'Return to the articles hub to continue reading practical guides for fitmacros users.',
          },
        ]}
        footer={<Button variant="secondary" onClick={onBack} size="medium" shape="rounded">← Back to articles</Button>}
      />
    );
  }

  return <PublicArticleShell article={article} onBack={onBack} onNavigate={onNavigate} />;
}
