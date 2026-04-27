import PublicPageShell from './PublicPageShell';

export default function PublicPageHeader({
  eyebrow,
  title,
  description,
  utility = null,
  banner = null,
  divider = false,
}) {
  const className = divider ? 'fm-public-page-header fm-public-page-header--divider' : 'fm-public-page-header';

  return (
    <header className={className}>
      <PublicPageShell>
        <div className="fm-public-page-header__content">
          {eyebrow ? <div className="fm-public-page-header__eyebrow">{eyebrow}</div> : null}
          <h1 className="fm-public-page-header__title">{title}</h1>
          {description ? <p className="fm-public-page-header__description">{description}</p> : null}
          {utility}
        </div>
        {banner}
      </PublicPageShell>
    </header>
  );
}
