import PublicPageShell from './PublicPageShell';

export default function PublicAuthShell({ children }) {
  return (
    <PublicPageShell>
      <div style={outerStyle}>
        <div style={cardStyle}>{children}</div>
      </div>
    </PublicPageShell>
  );
}

const outerStyle = { minHeight: 'calc(100vh - 230px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 0 72px', boxSizing: 'border-box' };
const cardStyle = { width: '100%', maxWidth: 480, display: 'grid', gap: 20, padding: '32px', border: '1px solid var(--border)', borderRadius: 16, background: 'var(--surface)', boxSizing: 'border-box' };
