import { formatPublicContentDate } from '../../../features/public/contentTrust.js';

function handleInternalNavigation(event, href, onNavigate) {
  if (
    typeof onNavigate !== 'function'
    || event.defaultPrevented
    || event.button !== 0
    || event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
  ) {
    return;
  }

  event.preventDefault();
  onNavigate(href);
}

export default function PublicContentMeta({
  publisher = 'fitmacros',
  publishedAt = '',
  updatedAt = '',
  disclaimer = '',
  methodologyHref = '',
  methodologyLabel = 'Read the fitmacros methodology',
  onNavigate = null,
}) {
  const publishedLabel = formatPublicContentDate(publishedAt);
  const updatedLabel = formatPublicContentDate(updatedAt);

  return (
    <section className="fm-public-content-meta" aria-label="Content information">
      <dl className="fm-public-content-meta__list">
        <div className="fm-public-content-meta__item">
          <dt>Published by</dt>
          <dd>{publisher}</dd>
        </div>
        {publishedLabel ? (
          <div className="fm-public-content-meta__item">
            <dt>Published</dt>
            <dd>{publishedLabel}</dd>
          </div>
        ) : null}
        {updatedLabel ? (
          <div className="fm-public-content-meta__item">
            <dt>Last updated</dt>
            <dd>{updatedLabel}</dd>
          </div>
        ) : null}
      </dl>

      {disclaimer ? <p className="fm-public-content-meta__disclaimer">{disclaimer}</p> : null}

      {methodologyHref ? (
        <a
          className="fm-public-inline-link"
          href={methodologyHref}
          onClick={(event) => handleInternalNavigation(event, methodologyHref, onNavigate)}
        >
          {methodologyLabel} →
        </a>
      ) : null}
    </section>
  );
}
