import { useRef } from 'react';
import { appIcons } from './appIcons';
import styles from './EditableAvatar.module.css';

export default function EditableAvatar({
  imageSrc = '',
  fallbackGender = '',
  label = 'Profile photo',
  disabled = false,
  uploading = false,
  onFileSelected,
}) {
  const libraryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const normalizedGender = String(fallbackGender || '').trim().toLowerCase();

  function handleFileInputChange(event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';
    if (file && typeof onFileSelected === 'function') {
      onFileSelected(file);
    }
  }

  return (
    <div className={styles.avatarEditor}>
      <div className={styles.avatarFrame} aria-label={label} role="img">
        {imageSrc ? (
          <img className={styles.avatarImage} src={imageSrc} alt="" />
        ) : (
          <FallbackAvatarIcon gender={normalizedGender} />
        )}
        {uploading ? <span className={styles.uploadingOverlay}>Saving…</span> : null}
      </div>

      <div className={styles.actions} aria-label="Profile photo actions">
        <button
          type="button"
          className={styles.actionButton}
          disabled={disabled || uploading}
          onClick={() => libraryInputRef.current?.click()}
        >
          Choose photo
        </button>
        <button
          type="button"
          className={styles.actionButton}
          disabled={disabled || uploading}
          onClick={() => cameraInputRef.current?.click()}
        >
          Take photo
        </button>
      </div>

      <input
        ref={libraryInputRef}
        className={styles.fileInput}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        disabled={disabled || uploading}
      />
      <input
        ref={cameraInputRef}
        className={styles.fileInput}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileInputChange}
        disabled={disabled || uploading}
      />
    </div>
  );
}

function FallbackAvatarIcon({ gender }) {
  if (gender === 'female') {
    return <appIcons.onboarding.gender.female className={styles.avatarFallbackIcon} size={36} strokeWidth={2.2} aria-hidden="true" />;
  }

  if (gender === 'male') {
    return <appIcons.onboarding.gender.male className={styles.avatarFallbackIcon} size={36} strokeWidth={2.2} aria-hidden="true" />;
  }

  return <appIcons.profile.current className={styles.avatarFallbackIcon} size={36} strokeWidth={2.2} aria-hidden="true" />;
}
