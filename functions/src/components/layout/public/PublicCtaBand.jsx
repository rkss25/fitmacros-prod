import PublicSection from './PublicSection';
import PublicButton from './PublicButton';

export default function PublicCtaBand({
  title,
  description,
  primaryLabel,
  onPrimary,
  secondaryLabel = '',
  onSecondary = null,
}) {
  return (
    <PublicSection divider density="tight" tone="soft">
      <div className="fm-public-cta-band">
        <div className="fm-public-cta-band__copy">
          <h2 className="fm-public-cta-band__title">{title}</h2>
          {description ? <p className="fm-public-cta-band__description">{description}</p> : null}
        </div>
        <div className="fm-public-cta-band__actions">
          {secondaryLabel ? <PublicButton variant="secondary" onClick={onSecondary}>{secondaryLabel}</PublicButton> : null}
          <PublicButton onClick={onPrimary}>{primaryLabel}</PublicButton>
        </div>
      </div>
    </PublicSection>
  );
}
