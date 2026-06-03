import { appIcons } from './appIcons';
import { resolveProfileAvatarDisplaySrc } from './profileAvatarOptions';
import styles from './UserAvatar.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function UserAvatar({
  imageSrc = '',
  fallbackGender = '',
  label = 'Profile photo',
  className = '',
  imageClassName = '',
  iconSize = 38,
}) {
  const normalizedGender = String(fallbackGender || '').trim().toLowerCase();
  const safeImageSrc = resolveProfileAvatarDisplaySrc(imageSrc);

  return (
    <div className={joinClassNames(styles.avatarFrame, className)} aria-label={label} role="img">
      {safeImageSrc ? (
        <img className={joinClassNames(styles.avatarImage, imageClassName)} src={safeImageSrc} alt="" />
      ) : (
        <FallbackAvatarIcon gender={normalizedGender} size={iconSize} />
      )}
    </div>
  );
}

export function FallbackAvatarIcon({ gender = '', size = 38 }) {
  if (gender === 'female') {
    return <appIcons.onboarding.gender.female className={styles.avatarFallbackIcon} size={size} strokeWidth={2.2} aria-hidden="true" />;
  }

  if (gender === 'male') {
    return <appIcons.onboarding.gender.male className={styles.avatarFallbackIcon} size={size} strokeWidth={2.2} aria-hidden="true" />;
  }

  return <appIcons.profile.current className={styles.avatarFallbackIcon} size={size} strokeWidth={2.2} aria-hidden="true" />;
}
