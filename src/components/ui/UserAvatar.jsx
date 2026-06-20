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
  imageFocus = null,
}) {
  const normalizedGender = String(fallbackGender || '').trim().toLowerCase();
  const safeImageSrc = resolveProfileAvatarDisplaySrc(imageSrc);
  const objectPosition = getAvatarObjectPosition(imageFocus);

  return (
    <div className={joinClassNames(styles.avatarFrame, className)} aria-label={label} role="img">
      {safeImageSrc ? (
        <img
          className={joinClassNames(styles.avatarImage, imageClassName)}
          src={safeImageSrc}
          alt=""
          style={objectPosition ? { objectPosition } : undefined}
        />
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

function getAvatarObjectPosition(focus) {
  if (!focus || typeof focus !== 'object') return '';
  const x = clampPercent(focus.x ?? focus.focusX ?? 50);
  const y = clampPercent(focus.y ?? focus.focusY ?? 50);
  return `${x}% ${y}%`;
}

function clampPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.min(100, Math.max(0, Math.round(number)));
}
