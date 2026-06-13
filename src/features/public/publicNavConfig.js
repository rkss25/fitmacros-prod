const topNavigationLinks = [
  { label: 'About', href: '/about', icon: 'about' },
  { label: 'Features', href: '/features', icon: 'features' },
  { label: 'Pricing', href: '/pricing', icon: 'pricing' },
];

export const topNavLinks = topNavigationLinks;

export const mobileNavLinks = [
  { label: 'Home', href: '/', icon: 'home' },
  ...topNavigationLinks,
];

// Footer columns — simplified public navigation inspired by lean product footers.
export const footerColumns = [
  {
    heading: 'Learn More',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Articles', href: '/articles' },
      { label: 'Roadmap', href: '/roadmap' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Support Center', href: '/support' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Troubleshooting', href: '/troubleshooting' },
      { label: 'Status', href: '/status' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Careers', href: '/careers' },
    ],
  },
];

export const footerLegalLinks = [
  { label: 'Terms', href: '/terms' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Cookies', href: '/cookies' },
];
