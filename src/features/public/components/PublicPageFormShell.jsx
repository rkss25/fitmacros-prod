import Card from '../../../components/ui/Card';

export default function PublicPageFormShell({ title, description, children }) {
  return (
    <Card padding="var(--space-3)" style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <div style={{ display: 'grid', gap: 6 }}>
        <h2 style={{ margin: 0, fontSize: 'var(--type-size-title)', color: 'var(--text)' }}>{title}</h2>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 'var(--type-size-body)', lineHeight: 'var(--line-height-loose)' }}>{description}</p>
      </div>
      {children}
    </Card>
  );
}
