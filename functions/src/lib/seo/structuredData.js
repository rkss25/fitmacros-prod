const JSONLD_SCRIPT_ID = 'fitmacros-jsonld';
const SITE_URL = 'https://fitmacros.app';

function getOrCreateScriptElement() {
  if (typeof document === 'undefined') {
    return null;
  }

  let script = document.getElementById(JSONLD_SCRIPT_ID);

  if (!script) {
    script = document.createElement('script');
    script.id = JSONLD_SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  return script;
}

function clearStructuredData() {
  const script = typeof document !== 'undefined'
    ? document.getElementById(JSONLD_SCRIPT_ID)
    : null;

  if (script) {
    script.textContent = '';
  }
}

function setStructuredData(data) {
  const script = getOrCreateScriptElement();

  if (!script) {
    return;
  }

  try {
    script.textContent = JSON.stringify(data);
  } catch {
    script.textContent = '';
  }
}

function buildBreadcrumbList(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildHomeStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'fitmacros',
        applicationCategory: 'HealthApplication',
        operatingSystem: 'Web',
        url: `${SITE_URL}/`,
        description:
          'Track calories and macros with a cleaner daily workflow, practical targets, reusable meals, and insights that keep consistency easier to maintain.',
        offers: [
          {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            description: 'Free plan with core macro tracking features',
          },
        ],
        publisher: {
          '@type': 'Organization',
          name: 'fitmacros',
          url: `${SITE_URL}/`,
        },
      },
      buildBreadcrumbList([
        { name: 'Home', url: `${SITE_URL}/` },
      ]),
    ],
  };
}

function buildAboutStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'fitmacros',
        url: `${SITE_URL}/`,
        description:
          'fitmacros is a macro and calorie tracking app built for clear daily logging, practical targets, and repeatable nutrition consistency.',
      },
      buildBreadcrumbList([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'About', url: `${SITE_URL}/about` },
      ]),
    ],
  };
}

function buildFeaturesStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbList([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Features', url: `${SITE_URL}/features` },
      ]),
    ],
  };
}

function buildPricingStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbList([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Pricing', url: `${SITE_URL}/pricing` },
      ]),
    ],
  };
}

function buildGenericPageStructuredData(pathname, pageName) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbList([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: pageName, url: `${SITE_URL}${pathname}` },
      ]),
    ],
  };
}

const STRUCTURED_DATA_BY_PATH = {
  '/': buildHomeStructuredData,
  '/about': buildAboutStructuredData,
  '/features': buildFeaturesStructuredData,
  '/pricing': buildPricingStructuredData,
  '/contact': () => buildGenericPageStructuredData('/contact', 'Contact'),
  '/support': () => buildGenericPageStructuredData('/support', 'Support'),
  '/careers': () => buildGenericPageStructuredData('/careers', 'Careers'),
  '/feedback': () => buildGenericPageStructuredData('/feedback', 'Feedback'),
  '/terms': () => buildGenericPageStructuredData('/terms', 'Terms of Service'),
  '/privacy': () => buildGenericPageStructuredData('/privacy', 'Privacy Policy'),
  '/cookies': () => buildGenericPageStructuredData('/cookies', 'Cookies'),
};

export function applyStructuredData(pathname = '/') {
  const builder = STRUCTURED_DATA_BY_PATH[pathname];

  if (!builder) {
    clearStructuredData();
    return;
  }

  setStructuredData(builder());
}

export function removeStructuredData() {
  clearStructuredData();
}

// FILE: /src/lib/seo/structuredData.js
