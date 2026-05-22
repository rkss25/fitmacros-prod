import { appIcons } from '../components/ui/appIcons';

export const appTabs = [
  {
    key: 'dashboard',
    label: 'Today',
    icon: appIcons.navigation.dashboard,
  },
  {
    key: 'history',
    label: 'History',
    icon: appIcons.navigation.history,
  },
  {
    key: 'quickLog',
    label: 'Quick Log',
    icon: appIcons.navigation.quickLog,
  },
  {
    key: 'insights',
    label: 'Insights',
    icon: appIcons.navigation.insights,
  },
  {
    key: 'templates',
    label: 'Meals',
    icon: appIcons.navigation.templates,
  },
];

export const topActionTabs = {
  more: 'more',
  premium: 'premium',
  notifications: 'notifications',
};

export const hiddenAppDestinations = [
  {
    key: 'more',
    label: 'More',
    icon: appIcons.navigation.more,
  },
  {
    key: 'premium',
    label: 'Premium',
    icon: appIcons.navigation.premium,
  },
  {
    key: 'notifications',
    label: 'Notifications',
    icon: appIcons.navigation.notifications,
  },
];

export const contentRouteTabs = {
  '/about': 'about',
  '/careers': 'careers',
  '/contact': 'contact',
  '/faq': 'faq',
  '/support': 'support',
  '/troubleshooting': 'troubleshooting',
  '/delete-account': 'deleteAccount',
  '/status': 'status',
  '/terms': 'terms',
  '/privacy': 'privacy',
};
