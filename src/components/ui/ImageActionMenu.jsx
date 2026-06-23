import { appIcons } from './appIcons';
import Button from './Button';
import styles from './ImageActionMenu.module.css';

const DEFAULT_LABELS = {
  clear: 'Remove image',
  camera: 'Take photo',
  image: 'Choose image',
};

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function ImageActionMenu({
  onClear,
  onCamera,
  onImage,
  disabled = false,
  labels = DEFAULT_LABELS,
  className = '',
}) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels };
  const items = [
    { key: 'clear', icon: appIcons.profile.remove, onClick: onClear },
    { key: 'camera', icon: appIcons.profile.camera, onClick: onCamera },
    { key: 'image', icon: appIcons.profile.image, onClick: onImage },
  ];

  return (
    <div className={joinClassNames(styles.menu, className)} role="group" aria-label="Image menu">
      {items.map((item) => {
        const Icon = item.icon;
        const label = mergedLabels[item.key];
        return (
          <Button
            key={item.key}
            variant="secondary"
            size="compact"
            className={styles.menuButton}
            onClick={item.onClick}
            disabled={disabled}
            aria-label={label}
            title={label}
            accentBorderOnInteraction
          >
            <Icon className={styles.menuIcon} size={18} strokeWidth={2.1} aria-hidden="true" />
            <span>{label}</span>
          </Button>
        );
      })}
    </div>
  );
}
