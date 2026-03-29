const MANAGED_ATTRIBUTE = 'data-fitmacros-managed';

function getHead() {
  return typeof document === 'undefined' ? null : document.head;
}

function getDocumentTitle(title) {
  return String(title || 'fitmacros').trim() || 'fitmacros';
}

function upsertMeta({ name, property, content }) {
  if (typeof document === 'undefined') {
    return;
  }

  const selector = name ? `meta[name="${name}"]` : `meta[property="${property}"]`;
  let element = document.head.querySelector(selector);

  if (!content) {
    if (element?.hasAttribute(MANAGED_ATTRIBUTE)) {
      element.remove();
    }
    return;
  }

  if (!element) {
    element = document.createElement('meta');
    if (name) {
      element.setAttribute('name', name);
    }
    if (property) {
      element.setAttribute('property', property);
    }
    document.head.appendChild(element);
  }

  element.setAttribute(MANAGED_ATTRIBUTE, 'true');
  element.setAttribute('content', content);
}

function upsertLink({ rel, href }) {
  if (typeof document === 'undefined') {
    return;
  }

  const selector = `link[rel="${rel}"]`;
  let element = document.head.querySelector(selector);

  if (!href) {
    if (element?.hasAttribute(MANAGED_ATTRIBUTE)) {
      element.remove();
    }
    return;
  }

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }

  element.setAttribute(MANAGED_ATTRIBUTE, 'true');
  element.setAttribute('href', href);
}

function clearSocialMetadata() {
  upsertMeta({ name: 'twitter:card', content: '' });
  upsertMeta({ name: 'twitter:title', content: '' });
  upsertMeta({ name: 'twitter:description', content: '' });
  upsertMeta({ name: 'twitter:image', content: '' });
  upsertMeta({ property: 'og:type', content: '' });
  upsertMeta({ property: 'og:site_name', content: '' });
  upsertMeta({ property: 'og:title', content: '' });
  upsertMeta({ property: 'og:description', content: '' });
  upsertMeta({ property: 'og:url', content: '' });
  upsertMeta({ property: 'og:image', content: '' });
}

export function applyDocumentMetadata(metadata) {
  const head = getHead();
  if (!head || !metadata) {
    return;
  }

  const title = getDocumentTitle(metadata.title);
  document.title = title;

  upsertMeta({ name: 'description', content: metadata.description || '' });
  upsertMeta({ name: 'robots', content: metadata.robots || '' });
  upsertMeta({ name: 'googlebot', content: metadata.robots || '' });

  const shouldRenderSocial = Boolean(metadata.social && metadata.canonicalUrl);

  if (!shouldRenderSocial) {
    clearSocialMetadata();
    upsertLink({ rel: 'canonical', href: '' });
    return;
  }

  upsertMeta({ name: 'twitter:card', content: metadata.social.card || 'summary' });
  upsertMeta({ name: 'twitter:title', content: title });
  upsertMeta({ name: 'twitter:description', content: metadata.description || '' });
  upsertMeta({ name: 'twitter:image', content: metadata.social.ogImageUrl || '' });

  upsertMeta({ property: 'og:type', content: metadata.social.ogType || 'website' });
  upsertMeta({ property: 'og:site_name', content: 'fitmacros' });
  upsertMeta({ property: 'og:title', content: title });
  upsertMeta({ property: 'og:description', content: metadata.description || '' });
  upsertMeta({ property: 'og:url', content: metadata.canonicalUrl || '' });
  upsertMeta({ property: 'og:image', content: metadata.social.ogImageUrl || '' });

  upsertLink({ rel: 'canonical', href: metadata.canonicalUrl || '' });
}
