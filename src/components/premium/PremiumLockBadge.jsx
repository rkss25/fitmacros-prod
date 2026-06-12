import { appIcons } from '../ui/appIcons';
import styles from './PremiumLockBadge.module.css';

export default function PremiumLockBadge({ className = '', size = 13, title = 'Premium feature' }) {
  const LockIcon = appIcons.premium.lock;
  return (
    <span
      className={[styles.badge, className].filter(Boolean).join(' ')}
      title={title}
      aria-label={title}
    >
      <LockIcon size={size} strokeWidth={2.65} aria-hidden="true" />
    </span>
  );
}
