import { appIcons } from './appIcons';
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
  clearDisabled = false,
  labels = DEFAULT_LABELS,
  className = '',
}) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels };
  const ClearIcon = appIcons.profile.remove;
  const CameraIcon = appIcons.profile.camera;
  const ImageIcon = appIcons.profile.image;

  return (
    <div className={joinClassNames(styles.menu, className)} role="group" aria-label="Image menu">
      <button
        type="button"
        className={styles.menuButton}
        onClick={onClear}
        disabled={disabled || clearDisabled}
        aria-label={mergedLabels.clear}
        title={mergedLabels.clear}
      >
        <ClearIcon size={22} strokeWidth={2.1} aria-hidden="true" />
        <span>{mergedLabels.clear}</span>
      </button>
      <button
        type="button"
        className={styles.menuButton}
        onClick={onCamera}
        disabled={disabled}
        aria-label={mergedLabels.camera}
        title={mergedLabels.camera}
      >
        <CameraIcon size={22} strokeWidth={2.1} aria-hidden="true" />
        <span>{mergedLabels.camera}</span>
      </button>
      <button
        type="button"
        className={styles.menuButton}
        onClick={onImage}
        disabled={disabled}
        aria-label={mergedLabels.image}
        title={mergedLabels.image}
      >
        <ImageIcon size={22} strokeWidth={2.1} aria-hidden="true" />
        <span>{mergedLabels.image}</span>
      </button>
    </div>
  );
}
