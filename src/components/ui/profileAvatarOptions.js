export const PROFILE_AVATAR_OPTIONS = [
  { id: 'fitmacros-avatar-01', label: 'Momentum Blue', src: '/avatars/fitmacros-avatar-01.svg' },
  { id: 'fitmacros-avatar-02', label: 'Calm Green', src: '/avatars/fitmacros-avatar-02.svg' },
  { id: 'fitmacros-avatar-03', label: 'Sunrise Orange', src: '/avatars/fitmacros-avatar-03.svg' },
  { id: 'fitmacros-avatar-04', label: 'Violet Lift', src: '/avatars/fitmacros-avatar-04.svg' },
  { id: 'fitmacros-avatar-05', label: 'Rose Focus', src: '/avatars/fitmacros-avatar-05.svg' },
  { id: 'fitmacros-avatar-06', label: 'Aqua Runner', src: '/avatars/fitmacros-avatar-06.svg' },
  { id: 'fitmacros-avatar-07', label: 'Gold Tempo', src: '/avatars/fitmacros-avatar-07.svg' },
  { id: 'fitmacros-avatar-08', label: 'Indigo Flow', src: '/avatars/fitmacros-avatar-08.svg' },
  { id: 'fitmacros-avatar-09', label: 'Slate Minimal', src: '/avatars/fitmacros-avatar-09.svg' },
];

export function isProfileAvatarSrc(value = '') {
  return PROFILE_AVATAR_OPTIONS.some((option) => option.src === String(value || '').trim());
}
