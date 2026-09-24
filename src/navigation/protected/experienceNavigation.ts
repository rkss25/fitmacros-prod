// Capabilities keep their existing deep links. Product groups do not depend on
// viewport width or platform; adapters only perform the navigation.
export const experienceSections = [
  { key: 'today', label: 'Today', icon: 'today', path: '/today', pages: [{ label: 'Today', path: '/today' }, { label: 'Journal', path: '/history' }] },
  { key: 'food', label: 'Food', icon: 'log', path: '/quick-log', pages: [{ label: 'Log food', path: '/quick-log' }, { label: 'Saved meals', path: '/meals' }] },
  { key: 'progress', label: 'Progress', icon: 'insights', path: '/insights', pages: [{ label: 'Trends', path: '/insights' }, { label: 'Plan ahead', path: '/projection-simulator' }] },
  { key: 'you', label: 'You', icon: 'person', path: '/profile', pages: [{ label: 'Profile & targets', path: '/profile' }, { label: 'Premium', path: '/premium' }] },
] as const;

export function getExperienceSection(path: string) {
  return experienceSections.find(section => section.pages.some(page => page.path === path)) || experienceSections[3];
}
