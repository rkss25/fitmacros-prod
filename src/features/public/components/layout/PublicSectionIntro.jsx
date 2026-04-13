export default function PublicSectionIntro({ eyebrow, title, description, align = 'left' }) {
  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: align === 'center' ? 760 : 680, textAlign: align }}>
      {eyebrow ? <div style={eyebrowStyle}>{eyebrow}</div> : null}
      {title ? <h2 style={titleStyle}>{title}</h2> : null}
      {description ? <p style={descriptionStyle}>{description}</p> : null}
    </div>
  );
}

const eyebrowStyle = { fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const titleStyle = { margin: 0, fontSize: 'clamp(22px, 2.6vw, 30px)', lineHeight: 1.16, letterSpacing: '-0.03em', color: 'var(--type-color-page-title)', fontWeight: 700 };
const descriptionStyle = { margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--type-color-page-description)' };
