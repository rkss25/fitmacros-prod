import avatar01 from '../../assets/profile-avatars/fitmacros-runner-001.svg?url';
import avatar02 from '../../assets/profile-avatars/fitmacros-strength-002.svg?url';
import avatar03 from '../../assets/profile-avatars/fitmacros-cyclist-003.svg?url';
import avatar04 from '../../assets/profile-avatars/fitmacros-swimmer-004.svg?url';
import avatar05 from '../../assets/profile-avatars/fitmacros-yoga-005.svg?url';
import avatar06 from '../../assets/profile-avatars/fitmacros-walker-006.svg?url';
import avatar07 from '../../assets/profile-avatars/fitmacros-hiker-007.svg?url';
import avatar08 from '../../assets/profile-avatars/fitmacros-rower-008.svg?url';
import avatar09 from '../../assets/profile-avatars/fitmacros-boxing-009.svg?url';
import avatar10 from '../../assets/profile-avatars/fitmacros-jump-rope-010.svg?url';
import avatar11 from '../../assets/profile-avatars/fitmacros-mobility-011.svg?url';
import avatar12 from '../../assets/profile-avatars/fitmacros-balance-012.svg?url';
import avatar13 from '../../assets/profile-avatars/fitmacros-training-013.svg?url';
import avatar14 from '../../assets/profile-avatars/fitmacros-stretch-014.svg?url';
import avatar15 from '../../assets/profile-avatars/fitmacros-trail-rider-015.svg?url';

export const PROFILE_AVATAR_OPTIONS = [
  { id: 'fitmacros-runner-001', label: 'Runner', src: '/avatars/fitmacros-runner-001.svg', legacySrc: '/avatars/fitmacros-avatar-01.svg', displaySrc: avatar01 },
  { id: 'fitmacros-strength-002', label: 'Strength', src: '/avatars/fitmacros-strength-002.svg', legacySrc: '/avatars/fitmacros-avatar-02.svg', displaySrc: avatar02 },
  { id: 'fitmacros-cyclist-003', label: 'Cyclist', src: '/avatars/fitmacros-cyclist-003.svg', legacySrc: '/avatars/fitmacros-avatar-03.svg', displaySrc: avatar03 },
  { id: 'fitmacros-swimmer-004', label: 'Swimmer', src: '/avatars/fitmacros-swimmer-004.svg', legacySrc: '/avatars/fitmacros-avatar-04.svg', displaySrc: avatar04 },
  { id: 'fitmacros-yoga-005', label: 'Yoga', src: '/avatars/fitmacros-yoga-005.svg', legacySrc: '/avatars/fitmacros-avatar-05.svg', displaySrc: avatar05 },
  { id: 'fitmacros-walker-006', label: 'Walker', src: '/avatars/fitmacros-walker-006.svg', legacySrc: '/avatars/fitmacros-avatar-06.svg', displaySrc: avatar06 },
  { id: 'fitmacros-hiker-007', label: 'Hiker', src: '/avatars/fitmacros-hiker-007.svg', legacySrc: '/avatars/fitmacros-avatar-07.svg', displaySrc: avatar07 },
  { id: 'fitmacros-rower-008', label: 'Rower', src: '/avatars/fitmacros-rower-008.svg', legacySrc: '/avatars/fitmacros-avatar-08.svg', displaySrc: avatar08 },
  { id: 'fitmacros-boxing-009', label: 'Boxing', src: '/avatars/fitmacros-boxing-009.svg', legacySrc: '/avatars/fitmacros-avatar-09.svg', displaySrc: avatar09 },
  { id: 'fitmacros-jump-rope-010', label: 'Jump Rope', src: '/avatars/fitmacros-jump-rope-010.svg', legacySrc: '/avatars/fitmacros-avatar-10.svg', displaySrc: avatar10 },
  { id: 'fitmacros-mobility-011', label: 'Mobility', src: '/avatars/fitmacros-mobility-011.svg', legacySrc: '/avatars/fitmacros-avatar-11.svg', displaySrc: avatar11 },
  { id: 'fitmacros-balance-012', label: 'Balance', src: '/avatars/fitmacros-balance-012.svg', legacySrc: '/avatars/fitmacros-avatar-12.svg', displaySrc: avatar12 },
  { id: 'fitmacros-training-013', label: 'Training', src: '/avatars/fitmacros-training-013.svg', legacySrc: '/avatars/fitmacros-avatar-13.svg', displaySrc: avatar13 },
  { id: 'fitmacros-stretch-014', label: 'Stretch', src: '/avatars/fitmacros-stretch-014.svg', legacySrc: '/avatars/fitmacros-avatar-14.svg', displaySrc: avatar14 },
  { id: 'fitmacros-trail-rider-015', label: 'Trail Rider', src: '/avatars/fitmacros-trail-rider-015.svg', legacySrc: '/avatars/fitmacros-avatar-15.svg', displaySrc: avatar15 },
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
