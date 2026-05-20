import {
  Bell,
  Crown,
  History,
  LayoutDashboard,
  NotebookPen,
  SquareMenu,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';

export const appTabs = [
  {
    key: 'dashboard',
    label: 'Today',
    icon: LayoutDashboard,
  },
  {
    key: 'history',
    label: 'History',
    icon: History,
  },
  {
    key: 'quickLog',
    label: 'Quick Log',
    icon: NotebookPen,
  },
  {
    key: 'insights',
    label: 'Insights',
    icon: TrendingUp,
  },
  {
    key: 'templates',
    label: 'Meals',
    icon: UtensilsCrossed,
  },
];

export const topActionTabs = {
  profile: 'profile',
  premium: 'premium',
  notifications: 'notifications',
};

export const hiddenAppDestinations = [
  {
    key: 'premium',
    label: 'Premium',
    icon: Crown,
  },
  {
    key: 'notifications',
    label: 'Notifications',
    icon: Bell,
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


// FILE: /src/app/navigation.js