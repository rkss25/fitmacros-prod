import avatar01 from '../../assets/profile-avatars/fitmacros-avatar-01.svg?url';
import avatar02 from '../../assets/profile-avatars/fitmacros-avatar-02.svg?url';
import avatar03 from '../../assets/profile-avatars/fitmacros-avatar-03.svg?url';
import avatar04 from '../../assets/profile-avatars/fitmacros-avatar-04.svg?url';
import avatar05 from '../../assets/profile-avatars/fitmacros-avatar-05.svg?url';
import avatar06 from '../../assets/profile-avatars/fitmacros-avatar-06.svg?url';
import avatar07 from '../../assets/profile-avatars/fitmacros-avatar-07.svg?url';
import avatar08 from '../../assets/profile-avatars/fitmacros-avatar-08.svg?url';
import avatar09 from '../../assets/profile-avatars/fitmacros-avatar-09.svg?url';
import avatar10 from '../../assets/profile-avatars/fitmacros-avatar-10.svg?url';
import avatar11 from '../../assets/profile-avatars/fitmacros-avatar-11.svg?url';
import avatar12 from '../../assets/profile-avatars/fitmacros-avatar-12.svg?url';
import avatar13 from '../../assets/profile-avatars/fitmacros-avatar-13.svg?url';
import avatar14 from '../../assets/profile-avatars/fitmacros-avatar-14.svg?url';
import avatar15 from '../../assets/profile-avatars/fitmacros-avatar-15.svg?url';

export const PROFILE_AVATAR_OPTIONS = [
  { id: 'fitmacros-avatar-01', label: 'Runner Flame', src: '/avatars/fitmacros-avatar-01.svg', displaySrc: avatar01 },
  { id: 'fitmacros-avatar-02', label: 'Cyclist Green', src: '/avatars/fitmacros-avatar-02.svg', displaySrc: avatar02 },
  { id: 'fitmacros-avatar-03', label: 'Swimmer Aqua', src: '/avatars/fitmacros-avatar-03.svg', displaySrc: avatar03 },
  { id: 'fitmacros-avatar-04', label: 'Lifter Gold', src: '/avatars/fitmacros-avatar-04.svg', displaySrc: avatar04 },
  { id: 'fitmacros-avatar-05', label: 'Yoga Violet', src: '/avatars/fitmacros-avatar-05.svg', displaySrc: avatar05 },
  { id: 'fitmacros-avatar-06', label: 'Walker Blue', src: '/avatars/fitmacros-avatar-06.svg', displaySrc: avatar06 },
  { id: 'fitmacros-avatar-07', label: 'Hiker Teal', src: '/avatars/fitmacros-avatar-07.svg', displaySrc: avatar07 },
  { id: 'fitmacros-avatar-08', label: 'Coach Indigo', src: '/avatars/fitmacros-avatar-08.svg', displaySrc: avatar08 },
  { id: 'fitmacros-avatar-09', label: 'Boxer Rose', src: '/avatars/fitmacros-avatar-09.svg', displaySrc: avatar09 },
  { id: 'fitmacros-avatar-10', label: 'Skater Cyan', src: '/avatars/fitmacros-avatar-10.svg', displaySrc: avatar10 },
  { id: 'fitmacros-avatar-11', label: 'Climber Orange', src: '/avatars/fitmacros-avatar-11.svg', displaySrc: avatar11 },
  { id: 'fitmacros-avatar-12', label: 'Dancer Pink', src: '/avatars/fitmacros-avatar-12.svg', displaySrc: avatar12 },
  { id: 'fitmacros-avatar-13', label: 'Rower Navy', src: '/avatars/fitmacros-avatar-13.svg', displaySrc: avatar13 },
  { id: 'fitmacros-avatar-14', label: 'Chef Green', src: '/avatars/fitmacros-avatar-14.svg', displaySrc: avatar14 },
  { id: 'fitmacros-avatar-15', label: 'Slate Minimal', src: '/avatars/fitmacros-avatar-15.svg', displaySrc: avatar15 },
];

export function isProfileAvatarSrc(value = '') {
  const normalizedValue = String(value || '').trim();
  return PROFILE_AVATAR_OPTIONS.some((option) => option.src === normalizedValue || option.displaySrc === normalizedValue);
}

export function resolveProfileAvatarDisplaySrc(value = '') {
  const normalizedValue = String(value || '').trim();
  const option = PROFILE_AVATAR_OPTIONS.find((candidate) => candidate.src === normalizedValue || candidate.displaySrc === normalizedValue);
  return option?.displaySrc || normalizedValue;
}
