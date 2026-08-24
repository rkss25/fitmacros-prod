const topNavigationLinks = [
  { label: 'About', href: '/about' },
  { label: 'Features', href: '/features' },
  { label: 'Pricing', href: '/pricing' },
];

export const topNavLinks = topNavigationLinks;

export const mobileNavLinks = [
  { label: 'Home', href: '/' },
  ...topNavigationLinks,
];

// Footer columns — comprehensive public navigation kept out of the primary header.
export const footerColumns = [
  {
    heading: 'Product',
    links: [
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Articles', href: '/articles' },
      { label: 'Roadmap', href: '/roadmap' },
    ],
  },
  {
    heading: 'Help',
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
      { label: 'Methodology', href: '/methodology' },
      { label: 'Contact', href: '/contact' },
      { label: 'Careers', href: '/careers' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Cookie Preferences', href: '/cookies' },
    ],
  },
];
