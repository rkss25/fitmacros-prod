import {
  Activity,
  BookOpen,
  CircleHelp,
  Crown,
  FileText,
  Gauge,
  Info,
  LifeBuoy,
  Mail,
  Map,
  MessageSquare,
  Moon,
  Scale,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  UtensilsCrossed,
  Wrench,
  Zap,
} from 'lucide-react';
import { featureKeys } from '../../../domain/features';

export function buildMoreMenuSections({
  theme,
  hasSimulatorAccess,
  onSetActiveTab,
  onOpenPremiumPrompt,
  onToggleTheme,
  onOpenMoreContextScreen,
  onOpenConsentPreferences,
}) {
  return [
    {
      key: 'app',
      title: 'APP',
      items: [
        {
          key: 'profile',
          icon: <UserRound size={15} strokeWidth={2.1} />,
          label: 'Profile',
          onClick: () => onSetActiveTab('profile'),
        },
        {
          key: 'meals',
          icon: <UtensilsCrossed size={15} strokeWidth={2.1} />,
          label: 'Meals',
          onClick: () => onSetActiveTab('templates'),
        },
        {
          key: 'simulator',
          icon: hasSimulatorAccess
            ? <Gauge size={15} strokeWidth={2.1} />
            : <Crown size={15} strokeWidth={2.1} color="#D4AF37" />,
          label: 'Simulator',
          premium: !hasSimulatorAccess,
          onClick: () => {
            if (hasSimulatorAccess) {
              onSetActiveTab('projectionSimulator');
              return;
            }

            onOpenPremiumPrompt(featureKeys.simulator);
          },
        },
        {
          key: 'theme',
          icon:
            theme === 'dark' ? (
              <Sun size={15} strokeWidth={2.1} />
            ) : (
              <Moon size={15} strokeWidth={2.1} />
            ),
          label: theme === 'dark' ? 'Light mode' : 'Dark mode',
          onClick: onToggleTheme,
        },
      ],
    },
    {
      key: 'product',
      title: 'PRODUCT',
      items: [
        {
          key: 'features',
          icon: <Zap size={15} strokeWidth={2.1} />,
          label: 'Features',
          onClick: () => onOpenMoreContextScreen('features'),
        },
        {
          key: 'pricing',
          icon: <Scale size={15} strokeWidth={2.1} />,
          label: 'Pricing',
          onClick: () => onOpenMoreContextScreen('pricing'),
        },
        {
          key: 'articles',
          icon: <BookOpen size={15} strokeWidth={2.1} />,
          label: 'Articles',
          onClick: () => onOpenMoreContextScreen('articles'),
        },
        {
          key: 'roadmap',
          icon: <Map size={15} strokeWidth={2.1} />,
          label: 'Roadmap',
          onClick: () => onOpenMoreContextScreen('roadmap'),
        },
      ],
    },
    {
      key: 'help',
      title: 'HELP',
      items: [
        {
          key: 'support',
          icon: <LifeBuoy size={15} strokeWidth={2.1} />,
          label: 'Support Center',
          onClick: () => onOpenMoreContextScreen('support'),
        },
        {
          key: 'faq',
          icon: <CircleHelp size={15} strokeWidth={2.1} />,
          label: 'FAQ',
          onClick: () => onOpenMoreContextScreen('faq'),
        },
        {
          key: 'troubleshooting',
          icon: <Wrench size={15} strokeWidth={2.1} />,
          label: 'Troubleshooting',
          onClick: () => onOpenMoreContextScreen('troubleshooting'),
        },
        {
          key: 'status',
          icon: <Activity size={15} strokeWidth={2.1} />,
          label: 'Status',
          onClick: () => onOpenMoreContextScreen('status'),
        },
      ],
    },
    {
      key: 'company',
      title: 'COMPANY',
      items: [
        {
          key: 'about',
          icon: <Info size={15} strokeWidth={2.1} />,
          label: 'About',
          onClick: () => onOpenMoreContextScreen('about'),
        },
        {
          key: 'contact',
          icon: <Mail size={15} strokeWidth={2.1} />,
          label: 'Contact',
          onClick: () => onOpenMoreContextScreen('contact'),
        },
        {
          key: 'feedback',
          icon: <MessageSquare size={15} strokeWidth={2.1} />,
          label: 'Feedback',
          onClick: () => onOpenMoreContextScreen('feedback'),
        },
        {
          key: 'careers',
          icon: <Sparkles size={15} strokeWidth={2.1} />,
          label: 'Careers',
          onClick: () => onOpenMoreContextScreen('careers'),
        },
      ],
    },
    {
      key: 'legal',
      title: 'LEGAL',
      items: [
        {
          key: 'terms',
          icon: <FileText size={15} strokeWidth={2.1} />,
          label: 'Terms of Service',
          onClick: () => onOpenMoreContextScreen('terms'),
        },
        {
          key: 'privacy',
          icon: <Shield size={15} strokeWidth={2.1} />,
          label: 'Privacy Policy',
          onClick: () => onOpenMoreContextScreen('privacy'),
        },
        {
          key: 'cookies',
          icon: <Shield size={15} strokeWidth={2.1} />,
          label: 'Cookie Preferences',
          onClick: onOpenConsentPreferences,
        },
        {
          key: 'delete-account',
          icon: <Trash2 size={15} strokeWidth={2.1} />,
          label: 'Delete Account',
          onClick: () => onOpenMoreContextScreen('delete-account'),
        },
      ],
    },
  ];
}
