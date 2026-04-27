export default function PublicSectionIntro({ eyebrow, title, description, align = 'left' }) {
  const alignClass = align === 'center' ? ' fm-public-section-intro--center' : '';

  return (
    <div className={`fm-public-section-intro${alignClass}`}>
      {eyebrow ? <div className="fm-public-section-intro__eyebrow">{eyebrow}</div> : null}
      {title ? <h2 className="fm-public-section-intro__title">{title}</h2> : null}
      {description ? <p className="fm-public-section-intro__description">{description}</p> : null}
    </div>
  );
}
