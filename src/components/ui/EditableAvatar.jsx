import { useRef, useState } from 'react';

import DialogOverlay from './overlays/DialogOverlay';
import { appIcons } from './appIcons';
import styles from './EditableAvatar.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const normalizedGender = String(fallbackGender || '').trim().toLowerCase();
  const CameraIcon = appIcons.profile.camera;

  function handleFileInputChange(event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';
    if (file && typeof onFileSelected === 'function') {
      onFileSelected(file);
    }
    setMenuOpen(false);
  }

  function openPhotoMenu() {
    if (disabled || uploading) {
      return;
    }

    const coarsePointer = typeof window !== 'undefined'
      ? window.matchMedia?.('(pointer: coarse)')?.matches
      : false;
    const narrowViewport = typeof window !== 'undefined'
      ? window.matchMedia?.('(max-width: 640px)')?.matches
      : false;

    setMobileMenu(Boolean(coarsePointer || narrowViewport));
    setMenuOpen(true);
  }

  function choosePhoto() {
    libraryInputRef.current?.click();
  }

  function takePhoto() {
    cameraInputRef.current?.click();
  }

  const menuActions = mobileMenu
    ? [
        {
          key: 'camera',
          label: 'Take photo',
          description: 'Use your camera',
          icon: CameraIcon,
          action: 'camera',
        },
        {
          key: 'library',
          label: 'Choose photo',
          description: 'Pick from your photos',
          icon: appIcons.profile.current,
          action: 'library',
        },
      ]
    : [
        {
          key: 'library',
          label: 'Choose photo',
          description: 'Select an image file',
          icon: appIcons.profile.current,
          action: 'library',
        },
        {
          key: 'camera',
          label: 'Take photo',
          description: 'Use your camera',
          icon: CameraIcon,
          action: 'camera',
        },
      ];

  return (
    <div className={styles.avatarEditor}>
      <div className={styles.avatarShell}>
        <div className={styles.avatarFrame} aria-label={label} role="img">
          {imageSrc ? (
            <img className={styles.avatarImage} src={imageSrc} alt="" />
          ) : (
            <FallbackAvatarIcon gender={normalizedGender} />
          )}
          {uploading ? <span className={styles.uploadingOverlay}>Saving…</span> : null}
        </div>

        <button
          type="button"
          className={styles.cameraButton}
          disabled={disabled || uploading}
          aria-label="Edit profile photo"
          title="Edit profile photo"
          onClick={openPhotoMenu}
        >
          <CameraIcon size={15} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>

      <DialogOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        className={styles.menuOverlayRoot}
        backdropClassName={styles.menuBackdrop}
        panelLayerClassName={styles.menuPanelLayer}
        panelClassName={joinClassNames(styles.menuPanel, mobileMenu ? styles.mobileMenuPanel : '')}
        ariaLabel="Edit profile photo"
        backdropAs="button"
        closeOnBackdrop
        closeOnEscape
        lockBodyScroll={mobileMenu}
        trapFocus
      >
        <div className={styles.menuHeader}>
          <span className={styles.menuTitle}>Profile photo</span>
          <span className={styles.menuHelper}>Choose how to update your photo.</span>
        </div>
        <div className={styles.menuActions}>
          {menuActions.map((action) => {
            const ActionIcon = action.icon;
            return (
              <button
                key={action.key}
                type="button"
                className={styles.menuAction}
                onClick={() => {
                  if (action.action === 'camera') {
                    takePhoto();
                    return;
                  }
                  choosePhoto();
                }}
                disabled={disabled || uploading}
              >
                <span className={styles.menuActionIcon} aria-hidden="true">
                  <ActionIcon size={18} strokeWidth={2.35} />
                </span>
                <span className={styles.menuActionCopy}>
                  <span className={styles.menuActionLabel}>{action.label}</span>
                  <span className={styles.menuActionDescription}>{action.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </DialogOverlay>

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
    return <appIcons.onboarding.gender.female className={styles.avatarFallbackIcon} size={38} strokeWidth={2.2} aria-hidden="true" />;
  }

  if (gender === 'male') {
    return <appIcons.onboarding.gender.male className={styles.avatarFallbackIcon} size={38} strokeWidth={2.2} aria-hidden="true" />;
  }

  return <appIcons.profile.current className={styles.avatarFallbackIcon} size={38} strokeWidth={2.2} aria-hidden="true" />;
}
