import PublicSection from './PublicSection';
import PublicButton from './PublicButton';

export default function PublicCtaBand({ title, description, primaryLabel, onPrimary, secondaryLabel = '', onSecondary = null }) {
  return (
    <PublicSection divider density="tight" tone="soft">
      <div style={wrapStyle}>
        <div style={{ display: 'grid', gap: 8, maxWidth: 620 }}>
          <h2 style={titleStyle}>{title}</h2>
          <p style={descriptionStyle}>{description}</p>
        </div>
        <div style={buttonRowStyle}>
          {secondaryLabel ? <PublicButton variant="secondary" onClick={onSecondary}>{secondaryLabel}</PublicButton> : null}
          <PublicButton onClick={onPrimary}>{primaryLabel}</PublicButton>
        </div>
      </div>
    </PublicSection>
  );
}

const wrapStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' };
const titleStyle = { margin: 0, fontSize: 'clamp(24px, 3vw, 36px)', lineHeight: 1.1, letterSpacing: '-0.03em', color: 'var(--type-color-page-title)', fontWeight: 700 };
const descriptionStyle = { margin: 0, fontSize: 16, lineHeight: 1.7, color: 'var(--type-color-page-description)' };
const buttonRowStyle = { display: 'flex', gap: 12, flexWrap: 'wrap' };
