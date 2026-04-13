import PublicPageShell from './PublicPageShell';

export default function PublicPageHeader({ eyebrow, title, description, utility = null, banner = null, divider = false }) {
  return (
    <section style={{ width: '100%', borderTop: divider ? '1px solid var(--border)' : 'none' }}>
      <PublicPageShell>
        <div style={{ padding: '44px 0 40px', display: 'grid', gap: 14 }}>
          {eyebrow ? <div style={eyebrowStyle}>{eyebrow}</div> : null}
          <h1 style={titleStyle}>{title}</h1>
          {description ? <p style={descriptionStyle}>{description}</p> : null}
          {utility}
          {banner}
        </div>
      </PublicPageShell>
    </section>
  );
}

const eyebrowStyle = { fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const titleStyle = { margin: 0, fontSize: 'clamp(30px, 4vw, 44px)', lineHeight: 1.06, letterSpacing: '-0.04em', color: 'var(--type-color-page-title)', fontWeight: 700, maxWidth: 880 };
const descriptionStyle = { margin: 0, maxWidth: 720, fontSize: 16, lineHeight: 1.7, color: 'var(--type-color-page-description)' };
