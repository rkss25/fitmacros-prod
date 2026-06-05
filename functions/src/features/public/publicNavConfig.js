const primaryNavLinks = [
  { label: 'Features', href: '/features' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
  { label: 'Articles', href: '/articles' },
  { label: 'Roadmap', href: '/roadmap' },
];

// Keep desktop and mobile navigation in sync.
export const topNavLinks = primaryNavLinks;
export const mobileNavLinks = primaryNavLinks;

// Footer columns — comprehensive navigation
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
      { label: 'Contact', href: '/contact' },
      { label: 'Feedback', href: '/feedback' },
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
