export const PROFILE_AVATAR_OPTIONS = [
  { id: 'fitmacros-avatar-01', label: 'Runner Flame', src: '/avatars/fitmacros-avatar-01.svg' },
  { id: 'fitmacros-avatar-02', label: 'Cyclist Green', src: '/avatars/fitmacros-avatar-02.svg' },
  { id: 'fitmacros-avatar-03', label: 'Swimmer Aqua', src: '/avatars/fitmacros-avatar-03.svg' },
  { id: 'fitmacros-avatar-04', label: 'Lifter Gold', src: '/avatars/fitmacros-avatar-04.svg' },
  { id: 'fitmacros-avatar-05', label: 'Yoga Violet', src: '/avatars/fitmacros-avatar-05.svg' },
  { id: 'fitmacros-avatar-06', label: 'Walker Blue', src: '/avatars/fitmacros-avatar-06.svg' },
  { id: 'fitmacros-avatar-07', label: 'Hiker Teal', src: '/avatars/fitmacros-avatar-07.svg' },
  { id: 'fitmacros-avatar-08', label: 'Coach Indigo', src: '/avatars/fitmacros-avatar-08.svg' },
  { id: 'fitmacros-avatar-09', label: 'Boxer Rose', src: '/avatars/fitmacros-avatar-09.svg' },
  { id: 'fitmacros-avatar-10', label: 'Skater Cyan', src: '/avatars/fitmacros-avatar-10.svg' },
  { id: 'fitmacros-avatar-11', label: 'Climber Orange', src: '/avatars/fitmacros-avatar-11.svg' },
  { id: 'fitmacros-avatar-12', label: 'Dancer Pink', src: '/avatars/fitmacros-avatar-12.svg' },
  { id: 'fitmacros-avatar-13', label: 'Rower Navy', src: '/avatars/fitmacros-avatar-13.svg' },
  { id: 'fitmacros-avatar-14', label: 'Chef Green', src: '/avatars/fitmacros-avatar-14.svg' },
  { id: 'fitmacros-avatar-15', label: 'Slate Minimal', src: '/avatars/fitmacros-avatar-15.svg' },
];

export function isProfileAvatarSrc(value = '') {
  return PROFILE_AVATAR_OPTIONS.some((option) => option.src === String(value || '').trim());
}
