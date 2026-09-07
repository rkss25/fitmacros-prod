export const PROFILE_AVATAR_OPTIONS = [
  { id: 'fitmacros-runner-001', label: 'Runner', src: '/avatars/fitmacros-runner-001.svg', legacySrc: '/avatars/fitmacros-avatar-01.svg', displaySrc: '/avatars/fitmacros-runner-001.svg' },
  { id: 'fitmacros-strength-002', label: 'Strength', src: '/avatars/fitmacros-strength-002.svg', legacySrc: '/avatars/fitmacros-avatar-02.svg', displaySrc: '/avatars/fitmacros-strength-002.svg' },
  { id: 'fitmacros-cyclist-003', label: 'Cyclist', src: '/avatars/fitmacros-cyclist-003.svg', legacySrc: '/avatars/fitmacros-avatar-03.svg', displaySrc: '/avatars/fitmacros-cyclist-003.svg' },
  { id: 'fitmacros-swimmer-004', label: 'Swimmer', src: '/avatars/fitmacros-swimmer-004.svg', legacySrc: '/avatars/fitmacros-avatar-04.svg', displaySrc: '/avatars/fitmacros-swimmer-004.svg' },
  { id: 'fitmacros-yoga-005', label: 'Yoga', src: '/avatars/fitmacros-yoga-005.svg', legacySrc: '/avatars/fitmacros-avatar-05.svg', displaySrc: '/avatars/fitmacros-yoga-005.svg' },
  { id: 'fitmacros-walker-006', label: 'Walker', src: '/avatars/fitmacros-walker-006.svg', legacySrc: '/avatars/fitmacros-avatar-06.svg', displaySrc: '/avatars/fitmacros-walker-006.svg' },
  { id: 'fitmacros-hiker-007', label: 'Hiker', src: '/avatars/fitmacros-hiker-007.svg', legacySrc: '/avatars/fitmacros-avatar-07.svg', displaySrc: '/avatars/fitmacros-hiker-007.svg' },
  { id: 'fitmacros-rower-008', label: 'Rower', src: '/avatars/fitmacros-rower-008.svg', legacySrc: '/avatars/fitmacros-avatar-08.svg', displaySrc: '/avatars/fitmacros-rower-008.svg' },
  { id: 'fitmacros-boxing-009', label: 'Boxing', src: '/avatars/fitmacros-boxing-009.svg', legacySrc: '/avatars/fitmacros-avatar-09.svg', displaySrc: '/avatars/fitmacros-boxing-009.svg' },
  { id: 'fitmacros-jump-rope-010', label: 'Jump Rope', src: '/avatars/fitmacros-jump-rope-010.svg', legacySrc: '/avatars/fitmacros-avatar-10.svg', displaySrc: '/avatars/fitmacros-jump-rope-010.svg' },
  { id: 'fitmacros-mobility-011', label: 'Mobility', src: '/avatars/fitmacros-mobility-011.svg', legacySrc: '/avatars/fitmacros-avatar-11.svg', displaySrc: '/avatars/fitmacros-mobility-011.svg' },
  { id: 'fitmacros-balance-012', label: 'Balance', src: '/avatars/fitmacros-balance-012.svg', legacySrc: '/avatars/fitmacros-avatar-12.svg', displaySrc: '/avatars/fitmacros-balance-012.svg' },
  { id: 'fitmacros-training-013', label: 'Training', src: '/avatars/fitmacros-training-013.svg', legacySrc: '/avatars/fitmacros-avatar-13.svg', displaySrc: '/avatars/fitmacros-training-013.svg' },
  { id: 'fitmacros-stretch-014', label: 'Stretch', src: '/avatars/fitmacros-stretch-014.svg', legacySrc: '/avatars/fitmacros-avatar-14.svg', displaySrc: '/avatars/fitmacros-stretch-014.svg' },
  { id: 'fitmacros-trail-rider-015', label: 'Trail Rider', src: '/avatars/fitmacros-trail-rider-015.svg', legacySrc: '/avatars/fitmacros-avatar-15.svg', displaySrc: '/avatars/fitmacros-trail-rider-015.svg' },
];

export function isProfileAvatarSrc(value = '') {
  const normalizedValue = String(value || '').trim();
  return PROFILE_AVATAR_OPTIONS.some((option) => option.src === normalizedValue || option.legacySrc === normalizedValue || option.displaySrc === normalizedValue);
}

export function resolveProfileAvatarDisplaySrc(value = '') {
  const normalizedValue = String(value || '').trim();
  const option = PROFILE_AVATAR_OPTIONS.find((candidate) => candidate.src === normalizedValue || candidate.legacySrc === normalizedValue || candidate.displaySrc === normalizedValue);
  return option?.displaySrc || normalizedValue;
}
