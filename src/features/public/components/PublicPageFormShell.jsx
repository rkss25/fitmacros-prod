export default function PublicPageFormShell({ title, description, children }) {
  return (
    <section style={cardStyle}>
      <div style={{ display: 'grid', gap: 6 }}>
        <h2 style={titleStyle}>{title}</h2>
        <p style={descriptionStyle}>{description}</p>
      </div>
      {children}
    </section>
  );
}

const cardStyle = {
  display: 'grid',
  gap: 18,
  padding: '24px 26px',
  border: '1px solid var(--border)',
  borderRadius: 14,
  background: 'var(--surface)',
};
const titleStyle = { margin: 0, fontSize: 'clamp(18px, 2vw, 24px)', lineHeight: 1.2, letterSpacing: '-0.02em', color: 'var(--text)', fontWeight: 700 };
const descriptionStyle = { margin: 0, color: 'var(--text-muted)', fontSize: 15, lineHeight: 'var(--line-height-loose)' };
