import PublicSection from './PublicSection';
import Button from '../../ui/Button';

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
          {secondaryLabel ? <Button variant="secondary" onClick={onSecondary} size="medium" shape="rounded">{secondaryLabel}</Button> : null}
          <Button variant="primary" onClick={onPrimary} size="medium" shape="rounded">{primaryLabel}</Button>
        </div>
      </div>
    </PublicSection>
  );
}
