export const PROFILE_AVATAR_OPTIONS = [
  { id: 'fitmacros-avatar-01', label: 'Green flow', src: '/avatars/fitmacros-avatar-01.svg' },
  { id: 'fitmacros-avatar-02', label: 'Blue flow', src: '/avatars/fitmacros-avatar-02.svg' },
  { id: 'fitmacros-avatar-03', label: 'Pink flow', src: '/avatars/fitmacros-avatar-03.svg' },
  { id: 'fitmacros-avatar-04', label: 'Orange flow', src: '/avatars/fitmacros-avatar-04.svg' },
  { id: 'fitmacros-avatar-05', label: 'Purple flow', src: '/avatars/fitmacros-avatar-05.svg' },
  { id: 'fitmacros-avatar-06', label: 'Teal flow', src: '/avatars/fitmacros-avatar-06.svg' },
  { id: 'fitmacros-avatar-07', label: 'Lime flow', src: '/avatars/fitmacros-avatar-07.svg' },
  { id: 'fitmacros-avatar-08', label: 'Sky flow', src: '/avatars/fitmacros-avatar-08.svg' },
  { id: 'fitmacros-avatar-09', label: 'Rose flow', src: '/avatars/fitmacros-avatar-09.svg' },
  { id: 'fitmacros-avatar-10', label: 'Gold flow', src: '/avatars/fitmacros-avatar-10.svg' },
];

export function isProfileAvatarSrc(value = '') {
  return PROFILE_AVATAR_OPTIONS.some((option) => option.src === String(value || '').trim());
}
